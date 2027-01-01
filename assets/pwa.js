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
  /* 4개국어(KR/EN/JA/ES) 안내 — <html data-lang> 값을 따라갑니다 */
  function curLang() {
    var l = String(docEl.getAttribute('data-lang') || docEl.lang || 'ko').toLowerCase();
    return (l === 'en' || l === 'ja' || l === 'es') ? l : 'ko';
  }
  function L4(ko, en, ja, es) {
    var l = curLang();
    return l === 'en' ? en : (l === 'ja' ? ja : (l === 'es' ? es : ko));
  }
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
    showToast(L4('홈 화면에 쿠웅이가 추가되었어요!', 'Kuwoong has been added to your home screen!', 'クウンがホーム画面に追加されました！', '¡Kuwoong se añadió a tu pantalla de inicio!'));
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

  function syncFloatLang() {
    if (!floatEl) { return; }
    var btn = floatEl.querySelector('.pwa-float-btn');
    var strong = floatEl.querySelector('.pwa-float-text strong');
    var small = floatEl.querySelector('.pwa-float-text small');
    var close = floatEl.querySelector('.pwa-float-close');
    if (btn) { btn.setAttribute('aria-label', L4('쿠웅이를 휴대폰 홈 화면에 앱으로 설치하기', 'Install Kuwoong on your phone home screen as an app', 'クウンをスマホのホーム画面にアプリとしてインストール', 'Instalar Kuwoong como app en la pantalla de inicio del celular')); }
    if (strong) { strong.textContent = L4('📱 앱으로 설치하기', '📱 Install as an App', '📱 アプリとしてインストール', '📱 Instalar como app'); }
    if (small) { small.textContent = L4('홈 화면에 쿠웅이 담기', 'Add Kuwoong to your home screen', 'ホーム画面にクウンを追加', 'Añadir Kuwoong a tu pantalla de inicio'); }
    if (close) { close.setAttribute('aria-label', L4('설치 안내 닫기', 'Close install guide', 'インストール案内を閉じる', 'Cerrar la guía de instalación')); }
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
    syncFloatLang();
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
        '<h3 id="pwaDlgTitle">' + L4('쿠웅이를 홈 화면에<br>앱처럼 담아요', 'Put Kuwoong on your home screen<br>just like an app', 'クウンをホーム画面に<br>アプリみたいに追加しよう', 'Pon a Kuwoong en tu pantalla de inicio<br>como si fuera una app') + '</h3>' +
        '<p>' + L4('사파리에서 두 단계면 끝나요.', 'Two steps in Safari and you’re done.', 'Safariで2ステップだけだよ。', 'Solo dos pasos en Safari y listo.') + '</p>';
      steps =
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">1</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">' + (L4('화면 <strong>아래쪽</strong>의 <span class="pwa-kbd">□↑ 공유</span> 버튼을 눌러요', 'Tap the <span class="pwa-kbd">□↑ Share</span> button at the <strong>bottom</strong> of the screen', '画面の<strong>下</strong>にある<span class="pwa-kbd">□↑ 共有</span>ボタンをおしてね', 'Toca el botón <span class="pwa-kbd">□↑ Compartir</span> en la parte <strong>de abajo</strong> de la pantalla')) + '</p>' +
            '<div class="pwa-mock" aria-hidden="true"><div class="pwa-mock-bar">' +
              '<span class="pwa-mock-ic">‹</span>' +
              '<span class="pwa-mock-ic">›</span>' +
              '<span class="pwa-mock-ic pwa-mock-hl">' + svgShare() + '<em>' + L4('공유', 'Share', '共有', 'Compartir') + '</em></span>' +
              '<span class="pwa-mock-ic">' + svgBook() + '</span>' +
              '<span class="pwa-mock-ic">' + svgTabs() + '</span>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">2</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">' + (L4('아래로 내려 <span class="pwa-kbd">홈 화면에 추가</span>를 누르고, 오른쪽 위 <span class="pwa-kbd">추가</span>를 눌러요', 'Scroll down and tap <span class="pwa-kbd">Add to Home Screen</span>, then tap <span class="pwa-kbd">Add</span> at the top right', '下にスクロールして<span class="pwa-kbd">ホーム画面に追加</span>をおし、右上の<span class="pwa-kbd">追加</span>をおしてね', 'Baja y toca <span class="pwa-kbd">Añadir a pantalla de inicio</span>, y luego toca <span class="pwa-kbd">Añadir</span> arriba a la derecha')) + '</p>' +
            '<div class="pwa-mock pwa-mock-sheet" aria-hidden="true">' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">🔗</span>' + L4('링크 복사', 'Copy Link', 'リンクをコピー', 'Copiar enlace') + '</div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">☆</span>' + L4('즐겨찾기 추가', 'Add to Favorites', 'お気に入りに追加', 'Añadir a favoritos') + '</div>' +
              '<div class="pwa-sheet-row pwa-mock-hl"><span class="pwa-sheet-ic">＋</span>' + L4('홈 화면에 추가', 'Add to Home Screen', 'ホーム画面に追加', 'Añadir a pantalla de inicio') + '<span class="pwa-tap">👆</span></div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">✉️</span>' + L4('메시지 보내기', 'Send Message', 'メッセージを送る', 'Enviar mensaje') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    } else {
      head =
        '<span class="pwa-badge">' + L4('홈 화면에 앱 설치', 'Install app on home screen', 'ホーム画面にアプリをインストール', 'Instalar app en la pantalla de inicio') + '</span>' +
        '<h3 id="pwaDlgTitle">' + L4('쿠웅이를 홈 화면에<br>앱처럼 담아요', 'Put Kuwoong on your home screen<br>just like an app', 'クウンをホーム画面に<br>アプリみたいに追加しよう', 'Pon a Kuwoong en tu pantalla de inicio<br>como si fuera una app') + '</h3>' +
        '<p>' + (isAndroid ? L4('크롬·삼성 인터넷에서 두 단계면 끝나요.', 'Two steps in Chrome or Samsung Internet.', 'Chrome・Samsung Internetで2ステップだけだよ。', 'Solo dos pasos en Chrome o Samsung Internet.') : L4('크롬 브라우저에서 두 단계면 끝나요.', 'Two steps in the Chrome browser.', 'Chromeブラウザで2ステップだけだよ。', 'Solo dos pasos en el navegador Chrome.')) + '</p>';
      steps =
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">1</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">' + (L4('브라우저 오른쪽 위 <span class="pwa-kbd">⋮</span> 메뉴 버튼을 눌러요', 'Tap the <span class="pwa-kbd">⋮</span> menu button at the top right of the browser', 'ブラウザの右上にある<span class="pwa-kbd">⋮</span>メニューボタンをおしてね', 'Toca el botón de menú <span class="pwa-kbd">⋮</span> arriba a la derecha del navegador')) + '</p>' +
            '<div class="pwa-mock" aria-hidden="true"><div class="pwa-mock-chrome">' +
              '<span class="pwa-mock-urlbar"><span>kooung2026-sys.github.io</span></span>' +
              '<span class="pwa-mock-ic pwa-mock-hl">⋮<em>' + L4('메뉴', 'Menu', 'メニュー', 'Menú') + '</em></span>' +
            '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="pwa-step">' +
          '<span class="pwa-step-num">2</span>' +
          '<div class="pwa-step-body">' +
            '<p class="pwa-step-title">' + (L4('<span class="pwa-kbd">앱 설치</span> 또는 <span class="pwa-kbd">홈 화면에 추가</span>를 선택해요', 'Choose <span class="pwa-kbd">Install app</span> or <span class="pwa-kbd">Add to Home screen</span>', '<span class="pwa-kbd">アプリをインストール</span>または<span class="pwa-kbd">ホーム画面に追加</span>をえらんでね', 'Elige <span class="pwa-kbd">Instalar app</span> o <span class="pwa-kbd">Añadir a pantalla de inicio</span>')) + '</p>' +
            '<div class="pwa-mock pwa-mock-sheet" aria-hidden="true">' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">↗</span>' + L4('새 탭에서 열기', 'Open in new tab', '新しいタブで開く', 'Abrir en una pestaña nueva') + '</div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">☆</span>' + L4('북마크', 'Bookmark', 'ブックマーク', 'Marcador') + '</div>' +
              '<div class="pwa-sheet-row pwa-mock-hl"><span class="pwa-sheet-ic">＋</span>' + L4('앱 설치 · 홈 화면에 추가', 'Install app · Add to Home screen', 'アプリをインストール・ホーム画面に追加', 'Instalar app · Añadir a pantalla de inicio') + '<span class="pwa-tap">👆</span></div>' +
              '<div class="pwa-sheet-row"><span class="pwa-sheet-ic">⇪</span>' + L4('공유', 'Share', '共有', 'Compartir') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    var inapp = isInApp
      ? '<div class="pwa-inapp-note">' + L4(
          '지금은 카카오톡 같은 앱 안의 브라우저에서 열려 있어요. 오른쪽 위 <strong>⋮ ···</strong> → <strong>다른 브라우저로 열기(사파리/크롬)</strong>를 누른 뒤 다시 설치해 주세요.<br><button type="button" class="pwa-copy-url">🔗 주소 복사하기</button></div>',
          'You’re viewing this in an in-app browser such as KakaoTalk. Tap <strong>⋮ ···</strong> at the top right → <strong>Open in browser (Safari/Chrome)</strong>, then try installing again.<br><button type="button" class="pwa-copy-url">🔗 Copy address</button></div>',
          'いまはカカオトークなどのアプリ内ブラウザで開いています。右上の<strong>⋮ ···</strong> → <strong>ほかのブラウザで開く（Safari/Chrome）</strong>をおしてから、もう一度インストールしてね。<br><button type="button" class="pwa-copy-url">🔗 アドレスをコピー</button></div>',
          'Estás viendo esto en el navegador interno de una app como KakaoTalk. Toca <strong>⋮ ···</strong> arriba a la derecha → <strong>Abrir en el navegador (Safari/Chrome)</strong> y vuelve a intentar la instalación.<br><button type="button" class="pwa-copy-url">🔗 Copiar dirección</button></div>'
        )
      : '';

    return '' +
      '<div class="pwa-dlg-head">' +
        '<button type="button" class="pwa-dlg-close" aria-label="' + L4('닫기', 'Close', '閉じる', 'Cerrar') + '">×</button>' +
        '<img class="pwa-dlg-icon" src="' + APP_ICON + '" alt="' + L4('쿠웅이 앱 아이콘', 'Kuwoong app icon', 'クウンのアプリアイコン', 'Icono de la app Kuwoong') + '" width="76" height="76">' +
        head +
      '</div>' +
      inapp +
      '<div class="pwa-steps">' + steps + '</div>' +
      '<div class="pwa-dlg-foot">' +
        '<button type="button" class="pwa-dlg-ok">' + L4('알겠어요', 'Got it', 'わかった', 'Entendido') + '</button>' +
        '<p class="pwa-dlg-tip">' + L4('설치하면 홈 화면에 쿠웅이 아이콘이 생기고, 주소창 없이 앱처럼 열려요.', 'Once installed, a Kuwoong icon appears on your home screen and the site opens like an app, without the address bar.', 'インストールするとホーム画面にクウンのアイコンができて、アドレスバーなしでアプリみたいに開けます。', 'Al instalarla, aparecerá el icono de Kuwoong en tu pantalla de inicio y el sitio se abrirá como una app, sin barra de direcciones.') + '</p>' +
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
      showToast(L4('주소를 복사했어요. 사파리·크롬 주소창에 붙여넣어 열어 주세요', 'Address copied. Paste it into Safari or Chrome to open it.', 'アドレスをコピーしました。SafariやChromeのアドレスバーにはりつけて開いてね', 'Dirección copiada. Pégala en la barra de Safari o Chrome para abrirla'));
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
    document.addEventListener('kw:lang', function () {
      syncFloatLang();
      if (dialogEl && dialogEl.open) {
        dialogEl.innerHTML = guideHTML();
        var ok = dialogEl.querySelector('.pwa-dlg-ok');
        if (ok) { try { ok.focus({ preventScroll: true }); } catch (err) {} }
      }
    });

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
