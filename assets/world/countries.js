/* 쿠웅이랑 세계여행 — 1차 10개국 데이터
 *
 * 나중에 20개국을 더 붙여 30개국으로 늘릴 때는 이 배열에 같은 모양의 항목을 이어서 넣고,
 * world.html 의 지도 핀 좌표(anchor: 실제 위치, pin: 배지 위치 — viewBox 1000×418 기준)만 맞춰 주면 됩니다.
 * (새 대륙·섬이 필요하면 지도 paths 도 조금 손봐야 합니다.)
 */
window.KUWOONG_WORLD = {
  totalGoal: 30,
  mapWidth: 1000,
  mapHeight: 418,
  continents: [
    { id: 'all', name: '전체' },
    { id: 'asia', name: '아시아' },
    { id: 'europe', name: '유럽' },
    { id: 'america', name: '아메리카' },
    { id: 'africa', name: '아프리카' },
    { id: 'oceania', name: '오세아니아' }
  ],
  countries: [
    {
      code: 'kr', flag: '🇰🇷', name: '대한민국', nameEn: 'South Korea',
      continent: 'asia', continentName: '아시아',
      capital: '서울', food: '김치와 비빔밥', landmark: '경복궁과 남산타워',
      greeting: '안녕하세요!', pron: '안녕하세요', meaning: '안녕!',
      speak: '안녕하세요', lang: 'ko-KR',
      intro: '내가 태어난 나라야! 파스텔 한복을 입고 경복궁과 남산타워를 구경했어. 봄에는 벚꽃이 활짝 피어!',
      tip: '한국에서는 윗사람에게 두 손 모아 공손하게 인사해요.',
      accent: '#E4587A', tint: '#FDECF1',
      anchor: [852.8, 141.0], pin: [836, 113]
    },
    {
      code: 'jp', flag: '🇯🇵', name: '일본', nameEn: 'Japan',
      continent: 'asia', continentName: '아시아',
      capital: '도쿄', food: '초밥', landmark: '후지산과 도리이',
      greeting: 'こんにちは!', pron: '콘니치와', meaning: '안녕!',
      speak: 'こんにちは', lang: 'ja-JP',
      intro: '분홍 유카타를 입고 후지산 앞에서 손을 흔들었어. 빨간 도리이 문이 정말 멋졌지!',
      tip: '일본에서는 고개를 숙이며 “오지기요~” 하고 인사해요.',
      accent: '#D75A6E', tint: '#FDECEE',
      anchor: [887.9, 146.2], pin: [910, 170]
    },
    {
      code: 'us', flag: '🇺🇸', name: '미국', nameEn: 'United States',
      continent: 'america', continentName: '아메리카',
      capital: '워싱턴 D.C.', food: '햄버거', landmark: '자유의 여신상',
      greeting: 'Hello!', pron: '헬로', meaning: '안녕!',
      speak: 'Hello', lang: 'en-US',
      intro: '데님 재킷에 빨간 모자를 쓰고 자유의 여신상에게 인사했어. 노란 별 풍선도 같이 떴지!',
      tip: '미국 친구들은 손을 크게 흔들며 “하이!” 하고 인사해요.',
      accent: '#4A82C6', tint: '#EAF2FC',
      anchor: [285.6, 137.3], pin: [285.6, 137.3]
    },
    {
      code: 'fr', flag: '🇫🇷', name: '프랑스', nameEn: 'France',
      continent: 'europe', continentName: '유럽',
      capital: '파리', food: '크루아상', landmark: '에펠탑',
      greeting: 'Bonjour!', pron: '봉주르', meaning: '안녕!',
      speak: 'Bonjour', lang: 'fr-FR',
      intro: '빨간 베레모를 쓰고 에펠탑을 올려다봤어. 꽃밭에서 갓 구운 크루아상 냄새가 솔솔~',
      tip: '프랑스에서는 친한 친구끼리 볼에 뽀뽀를 두 번 해요.',
      accent: '#4568BE', tint: '#ECF0FB',
      anchor: [506.5, 109.6], pin: [497, 152]
    },
    {
      code: 'it', flag: '🇮🇹', name: '이탈리아', nameEn: 'Italy',
      continent: 'europe', continentName: '유럽',
      capital: '로마', food: '피자', landmark: '피사의 사탑과 곤돌라',
      greeting: 'Ciao!', pron: '차오', meaning: '안녕!',
      speak: 'Ciao', lang: 'it-IT',
      intro: '쉐프 모자를 쓰고 커다란 피자를 들었어. 삐딱한 피사의 사탑과 곤돌라도 구경했지!',
      tip: '이탈리아에서는 식사 전에 “부온 아페티토!” 하고 인사해요.',
      accent: '#3F9B66', tint: '#E9F6EE',
      anchor: [534.7, 128.9], pin: [577, 113]
    },
    {
      code: 'gb', flag: '🇬🇧', name: '영국', nameEn: 'United Kingdom',
      continent: 'europe', continentName: '유럽',
      capital: '런던', food: '피시 앤 칩스', landmark: '빅벤과 2층 버스',
      greeting: 'Hello!', pron: '헬로', meaning: '안녕!',
      speak: 'Hello', lang: 'en-GB',
      intro: '체크 코트를 입고 파란 우산을 챙겼어. 빨간 2층 버스가 빅벤 옆을 달렸지!',
      tip: '영국 사람들은 날씨 이야기로 대화를 시작한대요.',
      accent: '#C24C62', tint: '#FBEDEF',
      anchor: [499.7, 102.2], pin: [449, 60]
    },
    {
      code: 'au', flag: '🇦🇺', name: '호주', nameEn: 'Australia',
      continent: 'oceania', continentName: '오세아니아',
      capital: '캔버라', food: '미트파이', landmark: '시드니 오페라하우스',
      greeting: "G'day!", pron: '굿데이', meaning: '안녕!',
      speak: "G'day", lang: 'en-AU',
      intro: '탐험가 모자를 쓰고 오페라하우스 앞으로 갔어. 코알라와 캥거루 친구도 만났지!',
      tip: '호주에는 세상에서 제일 귀여운 동물 친구들이 살아요.',
      accent: '#E08B2E', tint: '#FDF2E4',
      anchor: [920.0, 339.3], pin: [920.0, 339.3]
    },
    {
      code: 'eg', flag: '🇪🇬', name: '이집트', nameEn: 'Egypt',
      continent: 'africa', continentName: '아프리카',
      capital: '카이로', food: '쿠스쿠스', landmark: '피라미드와 스핑크스',
      greeting: 'مرحبًا!', pron: '마르하반', meaning: '안녕!',
      speak: 'مرحباً', lang: 'ar-EG',
      intro: '모험가 모자를 쓰고 피라미드로 출발! 스핑크스와 낙타 친구가 반갑게 맞아 줬어.',
      tip: '이집트는 사막 나라라 낙타가 옛날부터 친구였어요.',
      accent: '#C8952A', tint: '#FCF3DF',
      anchor: [586.8, 161.9], pin: [612, 200]
    },
    {
      code: 'br', flag: '🇧🇷', name: '브라질', nameEn: 'Brazil',
      continent: 'america', continentName: '아메리카',
      capital: '브라질리아', food: '페이조아다', landmark: '리우의 둥근 산과 해변',
      greeting: 'Olá!', pron: '올라', meaning: '안녕!',
      speak: 'Olá', lang: 'pt-BR',
      intro: '알록달록 깃털 모자를 쓰고 공놀이를 했어. 앵무새 친구가 가지에 앉아 노래했지!',
      tip: '브라질 친구들은 축구를 정말 정말 좋아해요.',
      accent: '#2F9E78', tint: '#E7F6EF',
      anchor: [366.9, 289.1], pin: [366.9, 289.1]
    },
    {
      code: 'th', flag: '🇹🇭', name: '태국', nameEn: 'Thailand',
      continent: 'asia', continentName: '아시아',
      capital: '방콕', food: '팟타이와 망고', landmark: '방콕 왕궁',
      greeting: 'สวัสดี!', pron: '싸와디', meaning: '안녕!',
      speak: 'สวัสดี', lang: 'th-TH',
      intro: '반짝반짝 금빛 왕궁 앞에서 아기 코끼리와 만났어. 달콤한 망고 한 바구니도 챙겼지!',
      tip: '태국에서는 두 손을 모아 “와이” 하고 인사해요.',
      accent: '#B566A6', tint: '#F8ECF6',
      anchor: [779.2, 207.1], pin: [779.2, 207.1]
    }
  ]
};
