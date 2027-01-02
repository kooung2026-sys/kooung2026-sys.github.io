/* 쿠웅이 Kuwoong 공식 홈페이지 — Service Worker
 * 오프라인/빠른 실행 지원. 정적 자산을 업데이트할 때는 아래 VERSION을 올려 주세요.
 * (버전이 바뀌면 install에서 새 캐시를 만들고, activate에서 이전 캐시를 지웁니다.)
 */
const VERSION = 'v1.13.0';
const CACHE_PREFIX = 'kuwoong-pwa-';
const CACHE_NAME = CACHE_PREFIX + VERSION;

// 앱처럼 바로 열리도록 미리 받아 두는 핵심 파일들 (사이트 루트 기준 경로)
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/story.html',
  '/play.html',
  '/world.html',
  '/market.html',
  '/traffic.html',
  '/hospital.html',
  '/recycle.html',
  '/experience.html',
  '/songs.html',
  '/goods.html',
  '/manifest.webmanifest',
  '/assets/pwa.css',
  '/assets/pwa.js',

  // 4개국어(KR/EN/JP/ES) 전환 엔진·사전
  '/assets/js/i18n.js',
  '/assets/js/i18n-common.js',
  '/assets/js/i18n-index.js',
  '/assets/js/i18n-songs.js',
  '/assets/js/i18n-goods.js',
  '/assets/js/i18n-play.js',
  '/assets/js/i18n-world.js',
  '/assets/js/i18n-story.js',
  '/assets/js/i18n-market.js',
  '/assets/js/i18n-traffic.js',
  '/assets/js/i18n-hospital.js',
  '/assets/js/i18n-recycle.js',
  '/assets/js/i18n-experience.js',

  // 비노출 조회수 카운터 (통계 페이지는 프리캐시 제외 — 항상 네트워크 우선)
  '/assets/js/kw-counter.js',

  // 앱 아이콘
  '/assets/icons/apple-touch-icon.png',
  '/assets/icons/icon-192.png',
  '/assets/icons/icon-512.png',
  '/assets/icons/icon-maskable-512.png',
  '/assets/icons/favicon-32.png',

  // 홈 화면 이미지
  '/assets/img/favicon.webp',
  '/assets/img/logo_face.webp',
  '/assets/img/master_single.webp',
  '/assets/img/master_group.webp',
  '/assets/img/master_sheet.webp',
  '/assets/img/plush.webp',
  '/assets/img/meal.webp',
  '/assets/img/keyring.webp',
  '/assets/img/tote.webp',

  // 무료 콘텐츠 미리보기
  '/assets/free/preview/coloring_1_hello.webp',
  '/assets/free/preview/coloring_2_picnic.webp',
  '/assets/free/preview/coloring_3_star_pajama.webp',
  '/assets/free/preview/coloring_4_egg.webp',
  '/assets/free/preview/coloring_5_snack.webp',
  '/assets/free/preview/coloring_6_snowman.webp',
  '/assets/free/preview/coloring_7_umbrella.webp',
  '/assets/free/preview/wallpaper_day.webp',
  '/assets/free/preview/wallpaper_night.webp',
  '/assets/free/preview/wallpaper_cloudnap.webp',
  '/assets/free/preview/wallpaper_winter.webp',
  '/assets/free/preview/wallpaper_picnic.webp',
  '/assets/free/preview/wallpaper_dreamland.webp',

  // 그림동화 1편 — 그림 7장면 (원본 + 800px)
  '/assets/story/story1/scene1.webp',
  '/assets/story/story1/scene1_800.webp',
  '/assets/story/story1/scene2.webp',
  '/assets/story/story1/scene2_800.webp',
  '/assets/story/story1/scene3.webp',
  '/assets/story/story1/scene3_800.webp',
  '/assets/story/story1/scene4.webp',
  '/assets/story/story1/scene4_800.webp',
  '/assets/story/story1/scene5.webp',
  '/assets/story/story1/scene5_800.webp',
  '/assets/story/story1/scene6.webp',
  '/assets/story/story1/scene6_800.webp',
  '/assets/story/story1/scene7.webp',
  '/assets/story/story1/scene7_800.webp',

  // 그림동화 1편 — 쿠웅이 목소리 오디오 7장면
  '/assets/audio/story1/scene1.mp3',
  '/assets/audio/story1/scene2.mp3',
  '/assets/audio/story1/scene3.mp3',
  '/assets/audio/story1/scene4.mp3',
  '/assets/audio/story1/scene5.mp3',
  '/assets/audio/story1/scene6.mp3',
  '/assets/audio/story1/scene7.mp3',

  // 그림동화 2편 — 그림 7장면 (원본 + 800px)
  '/assets/story/story2/scene1.webp',
  '/assets/story/story2/scene1_800.webp',
  '/assets/story/story2/scene2.webp',
  '/assets/story/story2/scene2_800.webp',
  '/assets/story/story2/scene3.webp',
  '/assets/story/story2/scene3_800.webp',
  '/assets/story/story2/scene4.webp',
  '/assets/story/story2/scene4_800.webp',
  '/assets/story/story2/scene5.webp',
  '/assets/story/story2/scene5_800.webp',
  '/assets/story/story2/scene6.webp',
  '/assets/story/story2/scene6_800.webp',
  '/assets/story/story2/scene7.webp',
  '/assets/story/story2/scene7_800.webp',

  // 그림동화 2편 — 쿠웅이 목소리 오디오 7장면
  '/assets/audio/story2/scene1.mp3',
  '/assets/audio/story2/scene2.mp3',
  '/assets/audio/story2/scene3.mp3',
  '/assets/audio/story2/scene4.mp3',
  '/assets/audio/story2/scene5.mp3',
  '/assets/audio/story2/scene6.mp3',
  '/assets/audio/story2/scene7.mp3',

  // 그림동화 3편 — 그림 7장면 (원본 + 800px)
  '/assets/story/story3/scene1.webp',
  '/assets/story/story3/scene1_800.webp',
  '/assets/story/story3/scene2.webp',
  '/assets/story/story3/scene2_800.webp',
  '/assets/story/story3/scene3.webp',
  '/assets/story/story3/scene3_800.webp',
  '/assets/story/story3/scene4.webp',
  '/assets/story/story3/scene4_800.webp',
  '/assets/story/story3/scene5.webp',
  '/assets/story/story3/scene5_800.webp',
  '/assets/story/story3/scene6.webp',
  '/assets/story/story3/scene6_800.webp',
  '/assets/story/story3/scene7.webp',
  '/assets/story/story3/scene7_800.webp',

  // 그림동화 3편 — 쿠웅이 목소리 오디오 7장면
  '/assets/audio/story3/scene1.mp3',
  '/assets/audio/story3/scene2.mp3',
  '/assets/audio/story3/scene3.mp3',
  '/assets/audio/story3/scene4.mp3',
  '/assets/audio/story3/scene5.mp3',
  '/assets/audio/story3/scene6.mp3',
  '/assets/audio/story3/scene7.mp3',

  // 키즈 놀이터(play.html) — 틀린그림 찾기 3스테이지 (원본/다른 그림)
  '/assets/games/spot/stage1-a.webp',
  '/assets/games/spot/stage1-b.webp',
  '/assets/games/spot/stage2-a.webp',
  '/assets/games/spot/stage2-b.webp',
  '/assets/games/spot/stage3-a.webp',
  '/assets/games/spot/stage3-b.webp',

  // 키즈 놀이터(play.html) — 도안·친구·배경화면
  '/assets/kids/logo_face.webp',
  '/assets/kids/coloring_egg.png',
  '/assets/kids/coloring_snack.png',
  '/assets/kids/coloring_snowman.png',
  '/assets/kids/coloring_umbrella.png',
  '/assets/kids/thumb_egg.webp',
  '/assets/kids/thumb_snack.webp',
  '/assets/kids/thumb_snowman.webp',
  '/assets/kids/thumb_umbrella.webp',
  '/assets/kids/friend_kuwoong.webp',
  '/assets/kids/friend_ttori.webp',
  '/assets/kids/friend_rongi.webp',
  '/assets/kids/friend_padagi.webp',
  '/assets/kids/wp_cloudnap.jpg',
  '/assets/kids/wp_winter.jpg',
  '/assets/kids/wp_picnic.jpg',
  '/assets/kids/wp_dreamland.jpg',
  '/assets/kids/wp_day.jpg',
  '/assets/kids/wp_night.jpg',
  '/assets/kids/hub_color.webp',
  '/assets/kids/hub_quiz.webp',
  '/assets/kids/hub_word.webp',
  '/assets/kids/hub_diff.webp',
  '/assets/kids/hub_wall.webp',
  '/assets/kids/hub_habit.webp',

  // 세계여행(world.html) — 나라별 쿠웅이 이미지·국기·데이터,
  '/assets/world/kr.webp',
  '/assets/world/kr_t.webp',
  '/assets/world/jp.webp',
  '/assets/world/jp_t.webp',
  '/assets/world/us.webp',
  '/assets/world/us_t.webp',
  '/assets/world/fr.webp',
  '/assets/world/fr_t.webp',
  '/assets/world/it.webp',
  '/assets/world/it_t.webp',
  '/assets/world/gb.webp',
  '/assets/world/gb_t.webp',
  '/assets/world/au.webp',
  '/assets/world/au_t.webp',
  '/assets/world/eg.webp',
  '/assets/world/eg_t.webp',
  '/assets/world/br.webp',
  '/assets/world/br_t.webp',
  '/assets/world/th.webp',
  '/assets/world/th_t.webp',
  '/assets/world/flag_kr.webp',
  '/assets/world/flag_jp.webp',
  '/assets/world/flag_us.webp',
  '/assets/world/flag_fr.webp',
  '/assets/world/flag_it.webp',
  '/assets/world/flag_gb.webp',
  '/assets/world/flag_au.webp',
  '/assets/world/flag_eg.webp',
  '/assets/world/flag_br.webp',
  '/assets/world/flag_th.webp',
  '/assets/world/countries.js',

  // 동요방(songs.html) — 곡 커버 7장 (MP3 7곡은 용량이 커서 재생할 때 런타임 캐시로 받아요)
  '/assets/songs/cover-hello.webp',
  '/assets/songs/cover-brush.webp',
  '/assets/songs/cover-numbers.webp',
  '/assets/songs/cover-colors.webp',
  '/assets/songs/cover-lullaby.webp',
  '/assets/songs/cover-rap.webp',
  '/assets/songs/cover-melody-rap.webp',

  // 체험학습 — 쿠웅이 과자 가게(market.html) 과자·가게 주인·대표 이미지
  '/assets/market/cookie.webp',
  '/assets/market/candy.webp',
  '/assets/market/milk.webp',
  '/assets/market/chips.webp',
  '/assets/market/donut.webp',
  '/assets/market/juice.webp',
  '/assets/market/shopkeeper.webp',
  '/assets/market/shopkeeper_t.webp',
  '/assets/img/og_market.png',

  // 체험학습 — 쿠웅이 신호등 체험(traffic.html) 일러스트
  '/assets/traffic/cover.webp',
  '/assets/traffic/cover_640.webp',
  '/assets/traffic/look.webp',
  '/assets/traffic/look_640.webp',
  '/assets/traffic/walk.webp',
  '/assets/traffic/walk_640.webp',
  '/assets/img/og_traffic.png',

  // 체험학습 — 쿠웅이 아기 병원(hospital.html) 일러스트
  '/assets/hospital/cover.webp',
  '/assets/hospital/cover_640.webp',
  '/assets/hospital/treat.webp',
  '/assets/hospital/treat_640.webp',
  '/assets/hospital/happy.webp',
  '/assets/hospital/happy_640.webp',
  '/assets/img/og_hospital.png',

  // 체험학습 — 쿠웅이 분리수거 대작전(recycle.html) 일러스트
  '/assets/recycle/cover.webp',
  '/assets/recycle/cover_640.webp',
  '/assets/recycle/sort.webp',
  '/assets/recycle/sort_640.webp',
  '/assets/recycle/earth.webp',
  '/assets/recycle/earth_640.webp',
  '/assets/img/og_recycle.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    // 한 파일이 실패해도 설치가 통째로 막히지 않게 파일별로 받아 둡니다.
    await Promise.all(PRECACHE_URLS.map(async (url) => {
      try {
        const res = await fetch(new Request(url, { cache: 'reload' }));
        if (res && res.ok && res.status === 200) {
          await cache.put(url, res);
        }
      } catch (err) {
        // 오프라인 설치 등으로 일부를 못 받아도 설치는 계속 진행
      }
    }));
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
        .map((key) => caches.delete(key))
    );
    if (self.registration && self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.disable(); } catch (err) {}
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') { return; }

  let url;
  try { url = new URL(req.url); } catch (err) { return; }
  if (url.origin !== self.location.origin) { return; }   // 유튜브·틱톡 등 외부 링크는 브라우저에 맡김
  if (url.pathname === '/sw.js') { return; }

  // 페이지 이동: 네트워크 우선 → 최신 HTML을 받고, 오프라인이면 캐시로
  if (req.mode === 'navigate') {
    event.respondWith(networkFirstPage(req));
    return;
  }

  // 이미지·오디오·CSS·JS 등: 캐시 우선 + 백그라운드 갱신
  event.respondWith(cacheFirstAsset(req));
});

async function networkFirstPage(req) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const res = await fetch(req);
    if (res && res.ok && !res.redirected && res.type === 'basic') {
      const copy = res.clone();
      cache.put(req, copy).catch(() => {});
    }
    return res;
  } catch (err) {
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) { return cached; }
    const home = (await cache.match('/index.html')) || (await cache.match('/'));
    if (home) { return home; }
    return new Response(
      '<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>오프라인 | 쿠웅이</title><body style="margin:0;font-family:sans-serif;background:#FDF9F1;color:#2F4038;display:grid;place-items:center;min-height:100vh;text-align:center;padding:24px"><div><div style="font-size:44px">🦕</div><h1 style="font-size:20px">지금은 오프라인이에요</h1><p style="color:#62736A">인터넷에 연결한 뒤 다시 열어 주세요.</p></div></body></html>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

async function cacheFirstAsset(req) {
  const cache = await caches.open(CACHE_NAME);
  const isRange = req.headers.has('range');  // 오디오 탐색(Range) 요청은 캐시본(전체)으로 바로 응답

  // 버전 쿼리(?v=2 등)가 붙은 동요 MP3는 정확한 URL로만 매칭해, 이전 캐시본이 대신 응답하지 않게 합니다.
  const assetUrl = new URL(req.url);
  const isSongsAudio = /^\/assets\/audio\/songs\/[^/]+\.mp3$/.test(assetUrl.pathname);
  let cached = null;
  try { cached = await cache.match(req); } catch (err) {}
  if (!cached && !isSongsAudio) {
    try { cached = await cache.match(req, { ignoreSearch: true }); } catch (err) {}
  }

  if (cached) {
    if (!isRange) {
      // 백그라운드에서 최신본을 받아 캐시를 갱신 (다음에 열 때 반영)
      fetch(req).then((res) => {
        if (res && res.ok && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          cache.put(req.url, copy).catch(() => {});
        }
      }).catch(() => {});
    }
    return cached;
  }

  try {
    const res = await fetch(req);
    if (res && res.ok && res.status === 200 && res.type === 'basic' && !isRange) {
      const copy = res.clone();
      cache.put(req, copy).catch(() => {});
    }
    return res;
  } catch (err) {
    if (cached) { return cached; }
    return new Response('', { status: 504, statusText: 'Offline' });
  }
}
