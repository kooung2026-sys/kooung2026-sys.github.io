/* ============================================================
   쿠웅이 Kuwoong — PWA 공용 스크립트
   1) Service Worker 등록 (/sw.js)
   2) 「📱 앱으로 설치하기」: Android/Chrome은 설치 프롬프트,
      iPhone/iPad Safari 등은 2단계 안내 모달
   3) 이미 앱 모드(standalone)로 실행 중이면 설치 버튼 자동 숨김
   ============================================================ */
(function () {
  'use strict';

  var docEl = document.documentElement;
  var APP_ICON = '/assets/icons/apple-touch-icon.png';
  var APP_URL = 'https://kooung2026-sys.github.io/';
  var FLOAT_KEY = 'kuwoongPwaFloatClosed';

  var ua = navigator.userAgent || '';
  var isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isAndroid = /Android/i.test(ua);
  var isInApp = /KAKAOTALK|NAVER\(|NAVER_|Instagram|FBAN|FBAV|FB_IAB|Line\/|MicroMessenger|DaumApps|EveryTimeApp|TikTok|musical_ly|Snapchat/i.test(ua);

  var deferredPrompt = null;
  var floatEl = null;
  var toastEl = null;
  var dialogEl = null;
  var backdropEl = null;
  var toastTimer = null;
  var floatTimer = null;

  /* ---------- 1. Service Worker ---------- */
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      try {
        navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(function (err) {
          if (window.console && console.warn) { console.warn('[Kuwoong PWA] Service Worker registration failed:', err); }
        });
      } catch (err) {}
    });
  }

  /* ---------- 2. 앱 모드(standalone) 감지 ---------- */
  function isStandaloneMode() {
    if (navigator.standalone === true) { return true; }
    if (!window.matchMedia) { return false; }
    try {
      return window.matchMedia('(display-mode: standalone)').matches ||
             window.matchMedia('(display-mode: fullscreen)').matches;
    } catch (err) { return false; }
  }

  function syncStandalone() {
    var sa = isStandaloneMode();
    docEl.classList.toggle('pwa-standalone', sa);
    if (sa) {
      window.clearTimeout(floatTimer);
      removeFloat();
    } else if (!docEl.classList.contains('pwa-installed')) {
      scheduleFloat();
    }
  }

  /* ---------- 3. Android/Chrome 설치 프롬프트 ---------- */
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    docEl.classList.add('pwa-prompt-ready');
  });

  window.addEventListener('appinstalled', function () {
    deferredPrompt = null;
    docEl.classList.add('pwa-installed');
    window.clearTimeout(floatTimer);
    removeFloat();
    showToast('홈 화면에 쿠웅이가 추가되었어요!');
  });

  /* ---------- 4. 「앱으로 설치하기」 클릭 처리 ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var trigger = null;
    while (t && t !== document) {
      if (t.nodeType === 1 && t.getAttribute && t.getAttribute('data-pwa-install') !== null) { trigger = t; break; }
      t = t.parentNode;
    }
    if (!trigger) { return; }
    e.preventDefault();
    requestInstall();
  });

  function requestInstall() {
    if (isStandaloneMode() || docEl.classList.contains('pwa-installed')) { return; }
    if (deferredPrompt) {
      var ev = deferredPrompt;
      deferredPrompt = null;
      try {
        ev.prompt();
      } catch (err) {
        openGuide();
        return;
      }
      var popped = ev.userChoice;
      if (popped && popped.then) {
        popped.then(function (choice) {
          if (choice && choice.outcome === 'accepted') {
            docEl.classList.add('pwa-installed');
            removeFloat();
          } else {
            // 설치 창을 그냥 닫았더라도 수동 설치 방법을 알려 줌
            openGuide();
          }
        }, function () { openGuide(); });
      } else {
        openGuide();
      }
      return;
    }
    openGuide();
  }

  /* ---------- 5. 화면 아래 고정 설치 배너 ---------- */
  function scheduleFloat() {
    if (floatEl || floatTimer) { return; }
    if (isStandaloneMode() || docEl.classList.contains('pwa-installed')) { return; }
    if (docEl.hasAttribute('data-pwa-nofloat')) { return; }  // 페이지 안 버튼으로만 안내하는 페이지 (story.html)
    var closed = false;
    try { closed = window.sessionStorage.getItem(FLOAT_KEY) === '1'; } catch (err) {}
    if (closed) { docEl.classList.add('pwa-float-off'); return; }
    floatTimer = window.setTimeout(function () {
      floatTimer = null;
      createFloat();
    }, 700);
  }

  function createFloat() {
    if (floatEl || isStandaloneMode() || docEl.classList.contains('pwa-installed')) { return; }
    if (docEl.classList.contains('pwa-float-off')) { return; }
    floatEl = document.createElement('div');
    floatEl.className = 'pwa-float';
    floatEl.innerHTML =
      '<button type="button" class="pwa-float-btn" data-pwa-install aria-label="쿠웅이를 휴대폰 홈 화면에 앱으로 설치하기">' +
        '<img src="' + APP_ICON + '" alt="" width="38" height="38">' +
        '<span class="pwa-float-text"><strong>📱 앱으로 설치하기</strong><small>홈 화면에 쿠웅이 담기</small></span>' +
      '</button>' +
      '<button type="button" class="pwa-float-close" aria-label="설치 안내 닫기">×</button>';
    document.body.appendChild(floatEl);
    floatEl.querySelector('.pwa-float-close').addEventListener('click', function () {
      try { window.sessionStorage.setItem(FLOAT_KEY, '1'); } catch (err) {}
      docEl.classList.add('pwa-float-off');
      removeFloat();
    });
    docEl.classList.add('pwa-ready');
    window.requestAnimationFrame(function () {
      if (floatEl) { floatEl.classList.add('pwa-ready'); }
    });
  }

  function removeFloat() {
    if (floatEl && floatEl.parentNode) { floatEl.parentNode.removeChild(floatEl); }
    floatEl = null;
    docEl.classList.remove('pwa-ready');
  }

  /* ---------- 6. 설치 안내 모달 ---------- */
  function svgShare() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v11"/><path d="m8 6.5 4-4 4 4"/><path d="M5 11.5v7.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7.5"/></svg>';
  }
  function svgBook() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5Z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/></svg>';
  }
  function svgTabs() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="7" width="13" height="13" rx="2.5"/><path d="M4 16V6a2 2 0 0 1 2-2h10"/></svg>';
  }

  function guideHTML() {
    var head, steps;

    if (isIOS) {
      head =
        '<span class="pwa-badge">iPhone · iPad</span>' +
        '<h3 id="pwaDlgTitle">쿠웅이를 홈 화면에<br>앱처럼 담아요</h3>' +
        '<p>사파리에서 두 단계면 끝나요.</p>';
      steps =
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">1</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">화면 <strong>아래쪽</strong>의 <span class="pwa-kbd">□↑ 공유</span> 버튼을 눌러요</p>' +
            '<div class="pwa-mock" aria-hidden="true"><div class="pwa-mock-bar">' +
              '<span class="pwa-mock-ic">‹</span>' +
              '<span class="pwa-mock-ic">›</span>' +
              '<span class="pwa-mock-ic pwa-mock-hl">' + svgShare() + '<em>공유</em></span>' +
              '<span class="pwa-mock-ic">' + svgBook() + '</span>' +
              '<span class="pwa-mock-ic">' + svgTabs() + '</span>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">2</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">아래로 내려 <span class="pwa-kbd">홈 화면에 추가</span>를 누르고, 오른쪽 위 <span class="pwa-kbd">추가</span>를 눌러요</p>' +
            '<div class="pwa-mock pwa-mock-sheet" aria-hidden="true">' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">🔗</span>링크 복사</div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">☆</span>즐겨찾기 추가</div>' +
              '<div class="pwa-sheet-row pwa-mock-hl"><span class="pwa-sheet-ic">＋</span>홈 화면에 추가<span class="pwa-tap">👆</span></div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">✉️</span>메시지 보내기</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      head =
        '<span class="pwa-badge">홈 화면에 앱 설치</span>' +
        '<h3 id="pwaDlgTitle">쿠웅이를 홈 화면에<br>앱처럼 담아요</h3>' +
        '<p>' + (isAndroid ? '크롬·삼성 인터넷에서 두 단계면 끝나요.' : '크롬 브라우저에서 두 단계면 끝나요.') + '</p>';
      steps =
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">1</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">브라우저 오른쪽 위 <span class="pwa-kbd">⋮</span> 메뉴 버튼을 눌러요</p>' +
            '<div class="pwa-mock" aria-hidden="true"><div class="pwa-mock-chrome">' +
              '<span class="pwa-mock-urlbar"><span>kooung2026-sys.github.io</span></span>' +
              '<span class="pwa-mock-ic pwa-mock-hl">⋮<em>메뉴</em></span>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">2</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title"><span class="pwa-kbd">앱 설치</span> 또는 <span class="pwa-kbd">홈 화면에 추가</span>를 선택해요</p>' +
            '<div class="pwa-mock pwa-mock-sheet" aria-hidden="true">' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">↗</span>새 탭에서 열기</div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">☆</span>북마크</div>' +
              '<div class="pwa-sheet-row pwa-mock-hl"><span class="pwa-sheet-ic">＋</span>앱 설치 · 홈 화면에 추가<span class="pwa-tap">👆</span></div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">⇪</span>공유</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    var inapp = isInApp
      ? '<div class="pwa-inapp-note">지금은 카카오톡 같은 앱 안의 브라우저에서 열려 있어요. 오른쪽 위 <strong>⋮ ···</strong> → <strong>다른 브라우저로 열기(사파리/크롬)</strong>를 누른 뒤 다시 설치해 주세요.<br>' +
        '<button type="button" class="pwa-copy-url">🔗 주소 복사하기</button></div>'
      : '';

    return '' +
      '<div class="pwa-dlg-head">' +
        '<button type="button" class="pwa-dlg-close" aria-label="닫기">×</button>' +
        '<img class="pwa-dlg-icon" src="' + APP_ICON + '" alt="쿠웅이 앱 아이콘" width="76" height="76">' +
        head +
      '</div>' +
      inapp +
      '<div class="pwa-steps">' + steps + '</div>' +
      '<div class="pwa-dlg-foot">' +
        '<button type="button" class="pwa-dlg-ok">알겠어요</button>' +
        '<p class="pwa-dlg-tip">설치하면 홈 화면에 쿠웅이 아이콘이 생기고, 주소창 없이 앱처럼 열려요.</p>' +
      '</div>';
  }

  function ensureDialog() {
    if (dialogEl) { return; }
    dialogEl = document.createElement('dialog');
    dialogEl.className = 'pwa-dialog';
    dialogEl.id = 'pwaInstallDialog';
    dialogEl.setAttribute('aria-labelledby', 'pwaDlgTitle');
    dialogEl.setAttribute('aria-modal', 'true');
    document.body.appendChild(dialogEl);

    dialogEl.addEventListener('click', function (e) {
      var t = e.target;
      if (t && t.closest) {
        if (t.closest('.pwa-dlg-close') || t.closest('.pwa-dlg-ok')) { closeGuide(); return; }
        if (t.closest('.pwa-copy-url')) { copyUrl(); return; }
      }
      if (t === dialogEl) { closeGuide(); } // 바깥(백드롭) 클릭
    });
    dialogEl.addEventListener('cancel', function (e) {
      e.preventDefault();
      closeGuide();
    });
  }

  function openGuide() {
    ensureDialog();
    dialogEl.innerHTML = guideHTML();
    document.body.appendChild(dialogEl);
    docEl.classList.add('pwa-dialog-open');

    if (typeof dialogEl.showModal === 'function') {
      if (!dialogEl.open) {
        try { dialogEl.showModal(); } catch (err) { dialogEl.setAttribute('open', ''); }
      }
    } else {
      dialogEl.classList.add('is-fallback');
      dialogEl.setAttribute('open', '');
      if (!backdropEl) {
        backdropEl = document.createElement('div');
        backdropEl.className = 'pwa-backdrop';
        document.body.appendChild(backdropEl);
        backdropEl.addEventListener('click', closeGuide);
      }
      backdropEl.style.display = 'block';
    }
    var ok = dialogEl.querySelector('.pwa-dlg-ok');
    dialogEl.scrollTop = 0;
    if (ok) { try { ok.focus({ preventScroll: true }); } catch (err) { try { ok.blur(); } catch (e2) {} } }
  }

  function closeGuide() {
    docEl.classList.remove('pwa-dialog-open');
    if (dialogEl) {
      if (typeof dialogEl.close === 'function' && dialogEl.open) {
        try { dialogEl.close(); } catch (err) {}
      }
      dialogEl.classList.remove('is-fallback');
      dialogEl.removeAttribute('open');
    }
    if (backdropEl) { backdropEl.style.display = 'none'; }
  }

  function copyUrl() {
    var done = function () {
      showToast('주소를 복사했어요. 사파리·크롬 주소창에 붙여넣어 열어 주세요');
    };
    var legacy = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = APP_URL;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-9999px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, APP_URL.length);
        document.execCommand('copy');
        document.body.removeChild(ta);
      } catch (err) {}
      done();
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(APP_URL).then(done, legacy);
    } else {
      legacy();
    }
  }

  /* ---------- 7. 토스트 ---------- */
  function showToast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'pwa-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toastEl.classList.remove('show'); }, 3200);
  }

  /* ---------- 초기화 ---------- */
  function init() {
    docEl.classList.toggle('pwa-standalone', isStandaloneMode());
    if (!isStandaloneMode()) { scheduleFloat(); }

    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(display-mode: standalone)');
        if (mq.addEventListener) { mq.addEventListener('change', syncStandalone); }
        else if (mq.addListener) { mq.addListener(syncStandalone); }
      } catch (err) {}
    }
  }

  window.KuwoongPWA = {
    version: '1.0.0',
    isStandalone: isStandaloneMode,
    openGuide: openGuide,
    closeGuide: closeGuide
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
