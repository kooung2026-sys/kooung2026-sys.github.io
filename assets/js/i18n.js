/* ============================================================
   쿠웅이 Kuwoong 공식 홈페이지 — 4개국어 전환 엔진 (KR / EN / JP / ES)
   ------------------------------------------------------------
   · 언어 상태: ?lang=ko|en|ja|es  >  localStorage(kuwoong_lang_v1)
                  >  navigator.language (ja→ja, es→es, en→en, 그 외 ko)
   · 페이지별 번역 사전(assets/js/i18n-*.js)이 아래 API로 등록합니다.
       KWI18N.addDict({ "한국어 원문": ["English", "日本語", "Español"], ... });
       KWI18N.addRules([ { re: /^스테이지 (\d+)$/, t: ["Stage $1", "ステージ $1", "Nivel $1"] }, ... ]);
       KWI18N.addHtml({ heroTitle: ["<b>..</b>", "..", ".."] });   // [data-i18n-html] 요소
       KWI18N.addKeys({ logoSub: ["Official", "公式サイト", "Oficial"] }); // [data-i18n-key] 요소
       KWI18N.setTitles({ ko: "...", en: "...", ja: "...", es: "..." });
   · 화면 문구: body의 텍스트 노드 + alt/aria-label/title/placeholder 속성을
     "한국어 원문 → 현재 언어" 사전으로 바꿔 줍니다. 페이지 스크립트가 나중에
     채워 넣는 문구(동요 목록·퀴즈·나라 카드 등)도 MutationObserver로 자동 번역.
   · [data-i18n-skip] 요소 안(예: 동요 가사 원문)은 번역하지 않습니다.
   · 번역할 때마다 document에서 CustomEvent 'kw:lang'(detail = 언어코드)을 보냅니다.
   ============================================================ */
(function () {
  'use strict';

  var LANGS = ['ko', 'en', 'ja', 'es'];
  var CODE = { ko: 'KR', en: 'EN', ja: 'JP', es: 'ES' };
  var LS_KEY = 'kuwoong_lang_v1';
  var ATTRS = ['alt', 'aria-label', 'title', 'placeholder'];

  var dict = {};       // ko -> [en, ja, es]
  var rules = [];      // [{ re, t:[en,ja,es] }]
  var htmlDict = {};   // key -> [en, ja, es]
  var keyDict = {};    // key -> [en, ja, es]
  var titles = null;   // { ko, en, ja, es }
  var lang = 'ko';
  var started = false;
  var applying = false;

  var textRec = typeof WeakMap === 'function' ? new WeakMap() : null;
  var attrRec = typeof WeakMap === 'function' ? new WeakMap() : null;
  var htmlRec = typeof WeakMap === 'function' ? new WeakMap() : null;
  var keyRec = typeof WeakMap === 'function' ? new WeakMap() : null;

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  function idx(l) { return l === 'en' ? 0 : (l === 'ja' ? 1 : (l === 'es' ? 2 : -1)); }
  function normLang(v) {
    if (!v) { return null; }
    v = String(v).toLowerCase();
    if (v === 'kr') { v = 'ko'; }
    if (v === 'jp') { v = 'ja'; }
    return LANGS.indexOf(v) >= 0 ? v : null;
  }
  function queryLang() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      return normLang(q);
    } catch (e) { return null; }
  }
  function detectLang() {
    var q = queryLang();
    if (q) { return q; }
    try {
      var s = normLang(window.localStorage.getItem(LS_KEY));
      if (s) { return s; }
    } catch (e) {}
    var n = '';
    try { n = String(navigator.language || navigator.userLanguage || '').toLowerCase(); } catch (e) {}
    if (n.indexOf('ja') === 0) { return 'ja'; }
    if (n.indexOf('es') === 0) { return 'es'; }
    if (n.indexOf('en') === 0) { return 'en'; }
    return 'ko';
  }

  /* 한국어 원문 → 현재 언어 문자열 (번역이 없으면 null) */
  function translate(core, l) {
    if (!l) { l = lang; }
    var i = idx(l);
    if (i < 0) { return core; }
    if (has(dict, core)) {
      var v = dict[core];
      if (v && v[i]) { return v[i]; }
      if (v && v[0]) { return v[0]; }
    }
    for (var k = 0; k < rules.length; k++) {
      var r = rules[k];
      if (r.re.test(core)) {
        var tpl = r.t && (r.t[i] || r.t[0]);
        if (tpl) {
          var s = core.replace(r.re, tpl);
          if (s !== core) { return s; }
        }
      }
    }
    return null;
  }

  /* 문자열 하나를 현재 언어로 (API) */
  function t(str, l) {
    if (l === 'ko' || (l === undefined && lang === 'ko')) { return str; }
    var out = translate(str, l);
    return out === null ? str : out;
  }
  /* {name} 자리표시자가 있는 문장 틀 번역 */
  function fmt(key, vars, l) {
    var out = t(key, l);
    if (vars) {
      for (var k in vars) {
        if (has(vars, k)) { out = out.split('{' + k + '}').join(String(vars[k])); }
      }
    }
    return out;
  }

  /* ---------- DOM 번역 ---------- */
  function skipped(el) {
    if (!el || !el.closest) { return false; }
    try { return !!(el.closest('[data-i18n-skip]') || el.closest('[data-i18n-html]') || el.closest('[data-i18n-key]')); } catch (e) { return false; }
  }
  function badParent(node) {
    var p = node && node.parentNode;
    if (!p || !p.nodeName) { return true; }
    var tag = p.nodeName.toUpperCase();
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') { return true; }
    return skipped(p);
  }

  function applyTextNode(n) {
    if (!n || n.nodeType !== 3 || badParent(n)) { return; }
    var raw = n.nodeValue;
    if (!raw) { return; }
    var m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
    var core = m[2];
    if (!core) { return; }
    var r = textRec.get(n);
    var src = core, lead = m[1], trail = m[3];
    if (r) {
      var cur = r.lead + r.last + r.trail;
      if (raw === cur) {
        if (r.lang === lang) { return; }        // 현재 언어로 이미 적용됨
        src = r.ko; lead = r.lead; trail = r.trail;   // 언어가 바뀜 → 원문에서 다시 번역
      } else {
        // 페이지 스크립트가 문구를 새로 바꿈 → 새 원문으로 기록
        r.ko = core; r.lead = m[1]; r.trail = m[3];
        src = core;
      }
    }
    if (lang === 'ko') {
      if (!r) { return; }
      r.last = r.ko; r.lang = 'ko';
      var wantKo = r.lead + r.ko + r.trail;
      if (n.nodeValue !== wantKo) { n.nodeValue = wantKo; }
      return;
    }
    var out = translate(src, lang);
    if (out === null) {
      if (r) { r.last = core; r.lang = lang; }
      return;
    }
    if (!r) { r = { ko: src, lead: lead, trail: trail, last: src, lang: 'ko' }; textRec.set(n, r); }
    r.last = out; r.lang = lang;
    var val = lead + out + trail;
    if (n.nodeValue !== val) { n.nodeValue = val; }
  }

  function applyAttr(el, a) {
    if (!el || el.nodeType !== 1 || skipped(el)) { return; }
    var v = el.getAttribute(a);
    if (!v) { return; }
    var core = v.trim();
    if (!core) { return; }
    var rec = attrRec.get(el);
    if (!rec) { rec = {}; attrRec.set(el, rec); }
    var r = rec[a];
    var src = core;
    if (r) {
      if (v === r.last) {
        if (r.lang === lang) { return; }
        src = r.ko;
      } else {
        r.ko = core;  // 스크립트가 새 값으로 바꿈
      }
    }
    if (lang === 'ko') {
      if (!r) { return; }
      r.last = r.ko; r.lang = 'ko';
      if (el.getAttribute(a) !== r.ko) { el.setAttribute(a, r.ko); }
      return;
    }
    var out = translate(src, lang);
    if (out === null) { if (r) { r.last = core; r.lang = lang; } return; }
    if (!r) { r = rec[a] = { ko: src, last: src, lang: 'ko' }; }
    r.last = out; r.lang = lang;
    el.setAttribute(a, out);
  }

  function applyHtml(el) {
    var key = el.getAttribute('data-i18n-html');
    if (!key) { return; }
    var r = htmlRec.get(el);
    if (!r) { r = { ko: el.innerHTML, key: key }; htmlRec.set(el, r); }
    var v = htmlDict[key];
    var out = null;
    if (lang !== 'ko' && v) { out = v[idx(lang)] || v[0] || null; }
    el.innerHTML = (out === null) ? r.ko : out;
  }

  function applyKey(el) {
    var key = el.getAttribute('data-i18n-key');
    if (!key) { return; }
    var r = keyRec.get(el);
    if (!r) { r = { ko: el.textContent, key: key }; keyRec.set(el, r); }
    var v = keyDict[key];
    var out = null;
    if (lang !== 'ko' && v) { out = v[idx(lang)] || v[0] || null; }
    el.textContent = (out === null) ? r.ko : out;
  }

  function walk(root) {
    if (!root) { return; }
    if (root.nodeType === 3) { applyTextNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9) { return; }
    if (root.nodeType === 1 && root.hasAttribute && root.hasAttribute('data-i18n-html')) { applyHtml(root); }
    if (root.nodeType === 1 && root.hasAttribute && root.hasAttribute('data-i18n-key')) { applyKey(root); }
    if (root.nodeType === 1) {
      for (var ai = 0; ai < ATTRS.length; ai++) { if (root.hasAttribute(ATTRS[ai])) { applyAttr(root, ATTRS[ai]); } }
    }
    var doc = root.ownerDocument || root;
    var walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null, false);
    var n;
    while ((n = walker.nextNode())) {
      if (n.nodeType === 3) { applyTextNode(n); continue; }
      if (n.hasAttribute && n.hasAttribute('data-i18n-html')) { applyHtml(n); continue; }
      if (n.hasAttribute && n.hasAttribute('data-i18n-key')) { applyKey(n); continue; }
      for (var i = 0; i < ATTRS.length; i++) { if (n.hasAttribute(ATTRS[i])) { applyAttr(n, ATTRS[i]); } }
    }
  }

  function refreshAll() {
    if (!document.body) { return; }
    applying = true;
    try {
      walk(document.body);
      var hs = document.querySelectorAll('[data-i18n-html]');
      for (var i = 0; i < hs.length; i++) { applyHtml(hs[i]); }
      var ks = document.querySelectorAll('[data-i18n-key]');
      for (var j = 0; j < ks.length; j++) { applyKey(ks[j]); }
      var sw = document.querySelectorAll('[data-lang-toggle]');
      for (var s = 0; s < sw.length; s++) {
        var lbl = keyDict.langSwitch;
        sw[s].setAttribute('aria-label', lang === 'ko' ? '언어 선택' : (lbl ? (lbl[idx(lang)] || lbl[0]) : 'Language'));
      }
      var opts = document.querySelectorAll('[data-lang-toggle] [data-lang]');
      for (var o = 0; o < opts.length; o++) {
        opts[o].setAttribute('aria-pressed', opts[o].getAttribute('data-lang') === lang ? 'true' : 'false');
      }
      var el = document.documentElement;
      el.lang = lang;
      el.setAttribute('data-lang', lang);
      if (titles && titles[lang]) { document.title = titles[lang]; }
    } finally { applying = false; }
  }

  function setLang(next, opts) {
    var l = normLang(next) || 'ko';
    lang = l;
    if (!opts || opts.save !== false) {
      try { window.localStorage.setItem(LS_KEY, l); } catch (e) {}
    }
    refreshAll();
    try { document.dispatchEvent(new CustomEvent('kw:lang', { detail: l })); } catch (e) {}
    return l;
  }

  function start() {
    if (started) { return; }
    started = true;
    lang = detectLang();
    if (queryLang()) { try { window.localStorage.setItem(LS_KEY, lang); } catch (e) {} }
    refreshAll();
    // 버튼 연결
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-lang-toggle] [data-lang]') : null;
      if (!b) { return; }
      var l = normLang(b.getAttribute('data-lang'));
      if (l) { setLang(l); }
    });
    // 동적으로 생기는 문구 자동 번역
    if (window.MutationObserver && document.body) {
      var mo = new MutationObserver(function (muts) {
        if (applying) { return; }
        applying = true;
        try {
          for (var i = 0; i < muts.length; i++) {
            var mu = muts[i];
            if (mu.type === 'characterData') { applyTextNode(mu.target); }
            else if (mu.type === 'attributes') {
              if (!mu.target || mu.target.nodeType !== 1) { continue; }
              if (mu.attributeName === 'data-i18n-html') { applyHtml(mu.target); }
              else if (mu.attributeName === 'data-i18n-key') { applyKey(mu.target); }
              else if (ATTRS.indexOf(mu.attributeName) >= 0) { applyAttr(mu.target, mu.attributeName); }
            } else if (mu.type === 'childList') {
              for (var a = 0; a < mu.addedNodes.length; a++) {
                var nd = mu.addedNodes[a];
                if (nd.nodeType === 3) { applyTextNode(nd); }
                else if (nd.nodeType === 1) { walk(nd); }
              }
            }
          }
        } finally { applying = false; }
      });
      mo.observe(document.body, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ['alt', 'aria-label', 'title', 'placeholder', 'data-i18n-html', 'data-i18n-key']
      });
    }
    try { document.dispatchEvent(new CustomEvent('kw:lang', { detail: lang })); } catch (e) {}
  }

  window.KWI18N = {
    langs: LANGS,
    code: CODE,
    lang: function () { return lang; },
    detect: detectLang,
    t: t,
    fmt: fmt,
    setLang: setLang,
    refresh: refreshAll,
    addDict: function (d) { for (var k in d) { if (has(d, k)) { dict[k] = d[k]; } } },
    addRules: function (r) { for (var i = 0; i < r.length; i++) { rules.push(r[i]); } },
    addHtml: function (d) { for (var k in d) { if (has(d, k)) { htmlDict[k] = d[k]; } } },
    addKeys: function (d) { for (var k in d) { if (has(d, k)) { keyDict[k] = d[k]; } } },
    setTitles: function (o) { titles = o; if (o && o[lang] && document.title) { document.title = o[lang]; } }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();
