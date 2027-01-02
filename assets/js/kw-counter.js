/* ============================================================
   쿠웅이 Kuwoong 공식 홈페이지 — 비노출 조회수 카운터
   ------------------------------------------------------------
   · 공개 11개 페이지(index·songs·story·world·play·experience·
     market·traffic·hospital·recycle·goods)에만 포함됩니다.
   · 화면에는 아무것도 표시하지 않고, 실패해도 조용히 무시합니다.
   · 집계 API: https://abacus.jasoncameron.dev (무료, CORS 허용)
       - +1 증가 : GET /hit/{namespace}/{key}
       - 읽기 전용 : GET /get/{namespace}/{key}  ← stats.html 에서 사용
   · 페이지를 열 때마다 3개 키를 각각 +1 합니다.
       1) total                  전체 누적
       2) day-YYYY-MM-DD (KST)   오늘 조회수
       3) page-{slug}            페이지별 누적
   · 봇/크롤러, stats.html, localhost·127.0.0.1, 공식 도메인 외
     주소에서는 집계하지 않습니다.
   ============================================================ */
(function () {
  'use strict';

  var API = 'https://abacus.jasoncameron.dev';
  var NS = 'kuwoong2026-stats';
  var OFFICIAL_HOST = 'kooung2026-sys.github.io';
  var PAGES = ['index', 'songs', 'story', 'world', 'play', 'experience', 'market', 'traffic', 'hospital', 'recycle', 'goods'];

  // 검색엔진·SNS 미리보기·모니터링·헤드리스 브라우저 등 사람이 아닌 방문
  var BOT_RE = /bot|crawler|crawl|spider|slurp|archiver|facebookexternalhit|embedly|bingpreview|skypeuripreview|headless|lighthouse|pagespeed|gtmetrix|pingdom|uptime|curl\/|wget|python-|axios|node-fetch|go-http-client/i;

  try {
    // 1) 공식 사이트에서 열린 경우에만 집계 (localhost·127.0.0.1·미리보기 서버·file:// 제외)
    if (location.protocol !== 'https:' && location.protocol !== 'http:') { return; }
    if (location.hostname !== OFFICIAL_HOST) { return; }

    // 2) 백그라운드 미리 렌더링 중이면 집계하지 않음
    if (document.prerendering) { return; }

    // 3) 봇·크롤러·자동화 도구 제외
    var ua = (navigator && navigator.userAgent) || '';
    if (!ua || BOT_RE.test(ua)) { return; }

    // 4) 통계 페이지 자신은 집계하지 않음 + 이 11개 페이지만 집계
    var path = location.pathname.replace(/\/+$/, '');
    var file = path.slice(path.lastIndexOf('/') + 1).toLowerCase();
    if (file === 'stats' || file === 'stats.html') { return; }
    var slug = (!file || file === 'index.html' || file === 'index.htm')
      ? 'index'
      : file.replace(/\.html?$/, '');
    if (PAGES.indexOf(slug) === -1) { return; }

    // 5) 오늘 날짜 (한국 시간 KST = UTC+9, 서머타임 없음)
    var kst = new Date(Date.now() + 9 * 60 * 60 * 1000);
    var mm = ('0' + (kst.getUTCMonth() + 1)).slice(-2);
    var dd = ('0' + kst.getUTCDate()).slice(-2);
    var dayKey = 'day-' + kst.getUTCFullYear() + '-' + mm + '-' + dd;

    // 6) 전체 누적 + 오늘 + 이 페이지를 각각 +1 (비동기, 실패는 조용히 무시)
    ['total', dayKey, 'page-' + slug].forEach(function (key) {
      try {
        fetch(API + '/hit/' + NS + '/' + encodeURIComponent(key), {
          method: 'GET',
          mode: 'cors',
          credentials: 'omit',
          cache: 'no-store',
          keepalive: true
        }).catch(function () {});
      } catch (err) {}
    });
  } catch (err) {
    // 어떤 경우에도 사이트 동작·콘솔에 영향을 주지 않습니다.
  }
})();
