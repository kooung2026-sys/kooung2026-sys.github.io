# Kuwoong 공식 홈페이지

`index.html` 과 `assets/` 만으로 동작하는 순수 정적 사이트입니다. 별도 서버·빌드 과정·외부 CDN 없이 어디서든 열립니다.

- 공개 주소: https://kooung2026-sys.github.io/
- 저장소: https://github.com/kooung2026-sys/kooung2026-sys.github.io

## 구성
- `index.html` — 홈페이지 본체 (본문·스타일·스크립트 포함, SEO 메타태그·Open Graph·구조화 데이터(JSON-LD)·공유 버튼 포함)
- `songs.html` — 「쿠웅이 동요방」: 오리지널 동요 7곡 플레이리스트·전곡 연속재생·큰 글씨 가사지·오늘 들은 동요 스티커 (음원 `assets/audio/songs/`, 곡 커버 `assets/songs/`)
- `robots.txt` — 검색엔진 크롤링 허용 + 사이트맵 주소
- `sitemap.xml` — 홈페이지·무료 PDF·배경화면 이미지 사이트맵
- `assets/img/og_cover.png` — 카카오톡·SNS 공유 미리보기 이미지 (1200×630)
- `assets/img/` — 캐릭터·굿즈 이미지 (webp)
- `assets/free/kuwoong_coloring_book.pdf` — 무료 색칠공부 도안 7종 중 Vol.1 3종 (A4, 표지 포함 4쪽)
- `assets/free/kuwoong_coloring_book_vol2.pdf` — 무료 색칠공부 도안 7종 중 Vol.2 새 도안 4종 (A4, 표지 포함 5쪽)
- `assets/free/coloring/` — 색칠공부 도안 7종 개별 고화질 PNG (coloring_1_hello ~ coloring_7_umbrella)
- `assets/games/spot/` — 「틀린그림 찾기」 3스테이지 비교 이미지 (`stage1-a/b.webp` ~ `stage3-a/b.webp`, 1152×864)와 정답 좌표(`spots.json`)
- `assets/free/wallpaper/` — 휴대폰 배경화면 4종 (1080×1920 PNG) + PC·태블릿 배경화면 2종 (1920×1080 PNG)
- `assets/free/preview/` — 홈페이지 미리보기용 썸네일 (webp)
- `manifest.webmanifest` — PWA(홈 화면 앱 설치) 매니페스트 — 이름·아이콘·바로가기(그림동화 `/story.html?start=1`, 무료 색칠공부 `/#free`)
- `play.html`(키즈 놀이터)의 「틀린그림 찾기」는 공식 그림동화 일러스트(1편 scene2·scene7, 2편 scene6)에 색 바꾸기·그림 합성으로 스테이지마다 4곳의 차이를 만든 뒤, 이미지 폭 기준 % 좌표(`DIFF_STAGES`)로 클릭 판정합니다. 그림을 바꾸면 `work-kuwoong-polish/build_spot.py`로 다시 만들 수 있습니다.
- `sw.js` — Service Worker (핵심 페이지·아이콘·그림동화 그림/오디오를 미리 캐시해 빠른 실행·오프라인 지원). 정적 자산을 바꿨을 때는 파일 맨 위 `VERSION`을 올려 주세요.
- `assets/pwa.css`, `assets/pwa.js` — 「📱 앱으로 설치하기」 버튼·안내 모달·설치 배너(아이폰은 공유 → 홈 화면에 추가 2단계 안내, 안드로이드는 설치 프롬프트)
- `assets/js/i18n.js`, `assets/js/i18n-*.js` — **4개국어(KR·EN·JP·ES) 전환 엔진과 페이지별 번역 사전**. `?lang=ko|en|ja|es` 쿼리, `localStorage(kuwoong_lang_v1)` 저장, 첫 방문은 브라우저 언어(ja→JP, es→ES, en→EN, 그 외 KR) 자동 감지. 문구를 고칠 때는 각 페이지의 `i18n-<page>.js` 사전에서 한국어 원문 키를 찾아 [영어, 일본어, 스페인어]를 함께 고칩니다. `data-i18n-skip` 요소(동요 가사 원문 등)는 번역하지 않습니다.
- `assets/icons/` — 앱 아이콘 (`apple-touch-icon.png` 180×180, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `favicon-32.png`, iOS 실행 화면 `splash/`)
- `.nojekyll` — GitHub Pages 의 Jekyll 처리 건너뛰기

## 수정 방법
`index.html` 한 파일에서 본문·스타일·스크립트를 모두 고칠 수 있습니다.
무료 파일을 바꿀 때는 `assets/free/` 의 파일을 교체하면 됩니다.

## PWA(앱처럼 설치) 메모
- 앱 아이콘은 저장소 상위 `work-kuwoong-seo/make_pwa_icons.py`, iOS 실행 화면은 `work-kuwoong-seo/make_pwa_splash.py`로 다시 만들 수 있습니다(새 마스터 이미지가 바뀌면 `CROP` 조정).
- `sw.js`의 캐시 버전(`VERSION`)을 올리면 다음 방문 때 새 자산으로 자동 갱신됩니다.
- 이미 홈 화면 앱(standalone)으로 실행 중이면 설치 버튼과 설치 배너는 자동으로 숨습니다.

## 다른 웹 호스팅
Netlify, Cloudflare Pages, Vercel, 가비아·카페24 등 정적 호스팅의 문서 루트에 이 폴더 내용을 업로드하면 됩니다.
