# Kuwoong 공식 홈페이지

`index.html` 과 `assets/` 만으로 동작하는 순수 정적 사이트입니다. 별도 서버·빌드 과정·외부 CDN 없이 어디서든 열립니다.

- 공개 주소: https://kooung2026-sys.github.io/
- 저장소: https://github.com/kooung2026-sys/kooung2026-sys.github.io

## 구성
- `index.html` — 홈페이지 본체 (본문·스타일·스크립트 포함, SEO 메타태그·Open Graph·구조화 데이터(JSON-LD)·공유 버튼 포함)
- `robots.txt` — 검색엔진 크롤링 허용 + 사이트맵 주소
- `sitemap.xml` — 홈페이지·무료 PDF·배경화면 이미지 사이트맵
- `assets/img/og_cover.png` — 카카오톡·SNS 공유 미리보기 이미지 (1200×630)
- `assets/img/` — 캐릭터·굿즈 이미지 (webp)
- `assets/free/kuwoong_coloring_book.pdf` — 무료 색칠공부 도안 3종 (A4, 표지 포함 4쪽)
- `assets/free/wallpaper/` — 휴대폰 배경화면 2종 (1080×1920 PNG)
- `assets/free/preview/` — 홈페이지 미리보기용 썸네일 (webp)
- `.nojekyll` — GitHub Pages 의 Jekyll 처리 건너뛰기

## 수정 방법
`index.html` 한 파일에서 본문·스타일·스크립트를 모두 고칠 수 있습니다.
무료 파일을 바꿀 때는 `assets/free/` 의 파일을 교체하면 됩니다.

## 다른 웹 호스팅
Netlify, Cloudflare Pages, Vercel, 가비아·카페24 등 정적 호스팅의 문서 루트에 이 폴더 내용을 업로드하면 됩니다.
