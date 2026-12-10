/* 나의 가계부 — vanilla PWA */
(function () {
  'use strict';

  /* ---------------- constants ---------------- */
  const LS_KEY = 'cute-budget-v1';
  const LS_LEGACY = 'minchae-budget-v1';
  const APP_VERSION = '2.0.0';
  const APP_TITLE = '나의 가계부';
  const THEMES = ['pink', 'butter', 'lavender'];
  const MASCOT_IDS = ['rabbit', 'bear', 'cat', 'pickle'];
  const THEME_META = { pink: '#FFE4EC', butter: '#FFF0CE', lavender: '#EFE5FF' };

  const TONE = {
    peach: '#FFE6D3',
    butter: '#FFF1CF',
    pink: '#FFE1EC',
    sky: '#DDEEFB',
    lav: '#E9E1FA',
    mint: '#DFF3E3'
  };

  const CATS = [
    { id: 'food', name: '식비·배달', emoji: '🍽️', tone: 'peach', art: 'food', budget: 180000 },
    { id: 'cafe', name: '카페·간식', emoji: '☕', tone: 'butter', art: 'cafe', budget: 60000 },
    { id: 'beauty', name: '쇼핑·뷰티', emoji: '🛍️', tone: 'pink', art: 'shop', budget: 80000 },
    { id: 'transit', name: '교통·이동', emoji: '🚇', tone: 'sky', art: 'bus', budget: 60000 },
    { id: 'hobby', name: '취미·모임', emoji: '💃', tone: 'lav', art: 'dance', budget: 70000 },
    { id: 'living', name: '기타·생활', emoji: '🏠', tone: 'mint', art: 'home', budget: 50000 }
  ];

  const INCOME_CATS = [
    { id: 'salary', name: '급여', emoji: '💗' },
    { id: 'side', name: '부업·알바', emoji: '🧺' },
    { id: 'etc', name: '기타 수입', emoji: '🎀' }
  ];

  const METHODS = [
    { id: 'card', short: '체크카드', name: '체크카드', dot: '#7FB2E5' },
    { id: 'credit', short: '신용카드', name: '신용카드', dot: '#F3B37E' },
    { id: 'pay', short: '간편결제', name: '간편결제', dot: '#7C8CFF' },
    { id: 'bank', short: '계좌이체', name: '계좌이체', dot: '#8FD46B' },
    { id: 'cash', short: '현금', name: '현금', dot: '#C9B7E8' }
  ];
  const LEGACY_METHODS = { toss: 'card', tosspay: 'pay', naver: 'pay' };

  const DEFAULT_FIXED = [
    { id: 'f_rent', name: '월세·관리비', amount: 450000, memo: '매월 25일' },
    { id: 'f_tel', name: '통신비', amount: 66000, memo: '매월 15일' },
    { id: 'f_transit', name: '교통 정기', amount: 55000, memo: '교통카드 충전' },
    { id: 'f_util', name: '가스·전기', amount: 48000, memo: '매월 20일' },
    { id: 'f_ins', name: '보험', amount: 80000, memo: '매월 10일' },
    { id: 'f_sub', name: '구독 서비스', amount: 17900, memo: '넷플릭스·음악' }
  ];

  const DOW = ['일', '월', '화', '수', '목', '금', '토'];
  const nf = new Intl.NumberFormat('ko-KR');
  const fmt = n => nf.format(Math.round(n || 0));
  const pad = n => String(n).padStart(2, '0');
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  const ymOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const NOW = new Date();
  const THIS_MONTH = ymOf(NOW);
  const TODAY = isoOf(NOW);

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));

  /* ---------------- artwork ---------------- */
  const FACE = (x, y, gap, r) => `
    <circle cx="${x - gap}" cy="${y}" r="${r || 2.1}" fill="#4A3B40"/>
    <circle cx="${x + gap}" cy="${y}" r="${r || 2.1}" fill="#4A3B40"/>
    <ellipse cx="${x - gap - 7}" cy="${y + 3.4}" rx="3.2" ry="2.1" fill="#FFAFC4" opacity=".85"/>
    <ellipse cx="${x + gap + 7}" cy="${y + 3.4}" rx="3.2" ry="2.1" fill="#FFAFC4" opacity=".85"/>
    <path d="M${x - 2.6} ${y + 5} q2.6 3 5.2 0" stroke="#4A3B40" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;

  const ART = (bg, inner) => `<svg viewBox="0 0 260 116" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="260" height="116" fill="${bg}"/>${inner}</svg>`;

  const ARTWORK = {
    food: ART(TONE.peach, `
      <ellipse cx="130" cy="103" rx="88" ry="6.5" fill="#F0C3A4" opacity=".55"/>
      <path d="M40 28v9M35.5 32.5h9" stroke="#E7A57E" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>
      <path d="M228 22v7M224.5 25.5h7" stroke="#E7A57E" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>
      <path d="M148 44c5-6 0-10 4-15" stroke="#E9B295" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <path d="M163 42c5-6 0-10 4-15" stroke="#E9B295" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      <g transform="translate(56,0)">
        <path d="M32 44c1.6-3 4.4-3 6 0l15 33c1.4 3-.4 6-3.6 6H20.6c-3.2 0-5-3-3.6-6z" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M24 66h22v17H24z" fill="#52705A" stroke="#4A3B40" stroke-width="2.2" stroke-linejoin="round"/>
        <circle cx="27" cy="56" r="1.9" fill="#4A3B40"/>
        <circle cx="39" cy="56" r="1.9" fill="#4A3B40"/>
        <path d="M31 60q2.5 2.6 5 0" stroke="#4A3B40" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        <ellipse cx="22.5" cy="61" rx="2.8" ry="1.9" fill="#FFAFC4" opacity=".9"/>
        <ellipse cx="43.5" cy="61" rx="2.8" ry="1.9" fill="#FFAFC4" opacity=".9"/>
      </g>
      <g transform="translate(172,0)">
        <path d="M-30 58h60c-2 25-13 35-30 35S-28 83-30 58z" fill="#FFD3B8" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
        <ellipse cx="0" cy="58" rx="30" ry="7.5" fill="#FFF3E6" stroke="#4A3B40" stroke-width="2.6"/>
        <path d="M-17 58q2-10 17-10t17 10z" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.2" stroke-linejoin="round"/>
        ${FACE(0, 71, 8, 2)}
        <path d="M22 26l16 30M31 22l14 33" stroke="#4A3B40" stroke-width="2.4" stroke-linecap="round"/>
      </g>`),

    cafe: ART(TONE.butter, `
      <ellipse cx="130" cy="102" rx="74" ry="6" fill="#EFD79F" opacity=".6"/>
      <ellipse cx="128" cy="94" rx="52" ry="7" fill="#F8E6BC" stroke="#4A3B40" stroke-width="2.4"/>
      <path d="M160 62c12 0 17 6 15 14-2 8-10 10-17 7" fill="none" stroke="#4A3B40" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M96 54h64l-7 30c-.8 4-4 7-8 7h-34c-4 0-7.2-3-8-7z" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
      <ellipse cx="128" cy="54" rx="32" ry="8" fill="#FFF6E8" stroke="#4A3B40" stroke-width="2.6"/>
      <ellipse cx="128" cy="54" rx="25" ry="5.4" fill="#D9A87F" opacity=".5"/>
      ${FACE(128, 72, 12, 2.2)}
      <path d="M128 34c-4-6-13-3-13 3 0 6 13 12 13 12s13-6 13-12c0-6-9-9-13-3z" fill="#FFC0D3" stroke="#4A3B40" stroke-width="2.2" stroke-linejoin="round" transform="translate(0,-2) scale(1)"/>
      <g transform="translate(206,74)">
        <circle r="15" fill="#F3CFA0" stroke="#4A3B40" stroke-width="2.4"/>
        <circle cx="-5" cy="-4" r="2.3" fill="#8A5A3B"/>
        <circle cx="5" cy="1" r="2.1" fill="#8A5A3B"/>
        <circle cx="-2" cy="7" r="2.2" fill="#8A5A3B"/>
        <circle cx="8" cy="-8" r="2" fill="#8A5A3B"/>
      </g>
      <path d="M36 44v8M32 48h8" stroke="#E4C07A" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M58 74v6M55 77h6" stroke="#E4C07A" stroke-width="2" stroke-linecap="round" opacity=".8"/>`),

    shop: ART(TONE.pink, `
      <ellipse cx="128" cy="103" rx="76" ry="6" fill="#EBB6C9" opacity=".5"/>
      <path d="M42 34v10M37 39h10" stroke="#E39CB6" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M222 66v8M218 70h8" stroke="#E39CB6" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      <path d="M96 52h60v40c0 5-4 8-9 8h-42c-5 0-9-3-9-8z" fill="#FFC7D8" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M96 52h60" stroke="#4A3B40" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M112 52v-6c0-9 6-14 14-14s14 5 14 14v6" fill="none" stroke="#4A3B40" stroke-width="2.6" stroke-linecap="round"/>
      ${FACE(126, 72, 10, 2.1)}
      <g transform="translate(200,50)">
        <rect x="-9" y="20" width="18" height="32" rx="4" fill="#E8C7D8" stroke="#4A3B40" stroke-width="2.4"/>
        <rect x="-6" y="2" width="12" height="20" rx="4" fill="#FF8FB0" stroke="#4A3B40" stroke-width="2.4"/>
        <rect x="-10" y="16" width="20" height="6" rx="2" fill="#C9A3B8" stroke="#4A3B40" stroke-width="2"/>
      </g>
      <g transform="translate(64,88)">
        <path d="M0 0c-3-4-9-2-9 2 0 4 9 8 9 8s9-4 9-8c0-4-6-6-9-2z" fill="#FF9EBC" stroke="#4A3B40" stroke-width="1.9" stroke-linejoin="round" transform="scale(.9)"/>
      </g>`),

    bus: ART(TONE.sky, `
      <ellipse cx="130" cy="103" rx="78" ry="6" fill="#B2D3EA" opacity=".55"/>
      <path d="M24 58h16M18 72h22M28 86h14" stroke="#9CC4DF" stroke-width="3" stroke-linecap="round" opacity=".9"/>
      <g transform="translate(0,0)">
        <rect x="92" y="34" width="78" height="58" rx="15" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.7"/>
        <path d="M92 66h78" stroke="#4A3B40" stroke-width="2.2"/>
        <rect x="101" y="42" width="60" height="18" rx="7" fill="#CBE6F7" stroke="#4A3B40" stroke-width="2.2"/>
        <path d="M116 42v18M132 42v18M148 42v18" stroke="#8FBEDC" stroke-width="1.6"/>
        ${FACE(131, 76, 9, 2)}
        <circle cx="108" cy="94" r="8" fill="#4A3B40"/>
        <circle cx="154" cy="94" r="8" fill="#4A3B40"/>
        <circle cx="108" cy="94" r="3" fill="#FFF6EC"/>
        <circle cx="154" cy="94" r="3" fill="#FFF6EC"/>
        <circle cx="100" cy="58" r="3" fill="#FFD98A" stroke="#4A3B40" stroke-width="1.6"/>
        <circle cx="162" cy="58" r="3" fill="#FFD98A" stroke="#4A3B40" stroke-width="1.6"/>
      </g>
      <g transform="translate(212,26)">
        <path d="M0 12a10 10 0 0 1 20 0z" fill="#FFFFFF" stroke="#9CC4DF" stroke-width="2" stroke-linejoin="round"/>
        <path d="M8 12a6 6 0 0 1 12 0z" fill="#FFFFFF" stroke="#9CC4DF" stroke-width="2" stroke-linejoin="round"/>
      </g>`),

    dance: ART(TONE.lav, `
      <ellipse cx="130" cy="104" rx="70" ry="6" fill="#C6B6E6" opacity=".5"/>
      <path d="M60 30v8M56 34h8" stroke="#B7A2E0" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M198 44v8M194 48h8" stroke="#B7A2E0" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="78" cy="62" r="3" fill="#FFB0C4"/>
      <circle cx="188" cy="88" r="2.6" fill="#8FD4C4"/>
      <circle cx="70" cy="86" r="2.2" fill="#FFD98A"/>
      <g transform="translate(0,0)">
        <path d="M114 60c-9-4-14-12-13-21" stroke="#4A3B40" stroke-width="2.7" fill="none" stroke-linecap="round"/>
        <path d="M146 60c9-4 14-12 13-21" stroke="#4A3B40" stroke-width="2.7" fill="none" stroke-linecap="round"/>
        <circle cx="100" cy="38" r="4.2" fill="#FFF6EC" stroke="#4A3B40" stroke-width="2.2"/>
        <circle cx="160" cy="38" r="4.2" fill="#FFF6EC" stroke="#4A3B40" stroke-width="2.2"/>
        <path d="M108 62c0-7 9-11 22-11s22 4 22 11l7 24c-19 7-39 7-58 0z" fill="#FFD3E1" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="130" cy="40" r="16" fill="#FFF6EC" stroke="#4A3B40" stroke-width="2.6"/>
        <path d="M130 24c-3-4-1-8 3-9 1 4 0 7-3 9z" fill="#C6B6E6" stroke="#4A3B40" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="124" cy="40" r="2.2" fill="#4A3B40"/>
        <circle cx="136" cy="40" r="2.2" fill="#4A3B40"/>
        <path d="M127 45q3 3 6 0" stroke="#4A3B40" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <ellipse cx="117" cy="45" rx="3" ry="2" fill="#FFAFC4" opacity=".9"/>
        <ellipse cx="143" cy="45" rx="3" ry="2" fill="#FFAFC4" opacity=".9"/>
        <path d="M120 88v9M140 88v9" stroke="#4A3B40" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="118" cy="99" rx="6" ry="3.4" fill="#FF9EBC" stroke="#4A3B40" stroke-width="2"/>
        <ellipse cx="142" cy="99" rx="6" ry="3.4" fill="#FF9EBC" stroke="#4A3B40" stroke-width="2"/>
      </g>
      <g fill="#4A3B40">
        <path d="M72 44l4-12 3 1-4 12z"/><circle cx="70" cy="45" r="3.4"/>
        <path d="M188 34l4-12 3 1-4 12z"/><circle cx="186" cy="35" r="3.2"/>
      </g>`),

    home: ART(TONE.mint, `
      <ellipse cx="130" cy="104" rx="80" ry="6" fill="#A9D8B7" opacity=".5"/>
      <g transform="translate(214,26)">
        <circle r="9" fill="#FFDF9E" stroke="#4A3B40" stroke-width="2.2"/>
        <path d="M0-15v-5M0 15v5M-15 0h-5M15 0h5M-11-11l-3-3M11 11l3 3M11-11l3-3M-11 11l-3 3" stroke="#4A3B40" stroke-width="2" stroke-linecap="round"/>
      </g>
      <path d="M97 58l33-26 33 26" fill="#FFC7D8" stroke="#4A3B40" stroke-width="2.7" stroke-linejoin="round"/>
      <path d="M106 58h48v31c0 5-3 8-8 8h-32c-5 0-8-3-8-8z" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.7" stroke-linejoin="round"/>
      <rect x="120" y="34" width="9" height="14" rx="3" fill="#FFC7D8" stroke="#4A3B40" stroke-width="2.2"/>
      ${FACE(130, 72, 9, 2)}
      <path d="M118 88h24" stroke="#E3C9D3" stroke-width="2.4" stroke-linecap="round"/>
      <g transform="translate(62,72)">
        <path d="M0 20c-3-8 0-14 3-16 4 3 4 11-3 16z" fill="#A9D8B7" stroke="#4A3B40" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M9 20c4-7 1-13-2-15-3 4-2 11 2 15z" fill="#C8E7A8" stroke="#4A3B40" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M-4 20h18l-2 12c-.3 2-2 3-4 3h-6c-2 0-3.7-1-4-3z" fill="#FFD3B8" stroke="#4A3B40" stroke-width="2.2" stroke-linejoin="round"/>
      </g>`)
  };

  /* ---------------- mascots (4종) ---------------- */
  const svg100 = inner => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
  const svg64 = inner => `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
  const COIN = `
      <circle cx="73" cy="78" r="9.5" fill="#FFDF9E" stroke="#4A3B40" stroke-width="2.4"/>
      <path d="M73 73v10M69.5 76.5h7M69.5 80h7" stroke="#B98A3E" stroke-width="1.6" stroke-linecap="round"/>`;
  const SPARKLE = `
      <path d="M19 25v7M15.5 28.5h7" stroke="#F1B4C7" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M84 20v6M81 23h6" stroke="#F1B4C7" stroke-width="2" stroke-linecap="round"/>`;

  const MASCOTS = {
    rabbit: {
      label: '토끼',
      full: svg100(`
      <circle cx="50" cy="50" r="50" fill="var(--soft, #FFF3F8)"/>
      ${SPARKLE}
      <ellipse cx="50" cy="88" rx="24" ry="4" fill="var(--hair-strong, #EFC5D4)" opacity=".55"/>
      <rect x="31.5" y="6" width="13" height="32" rx="6.5" transform="rotate(-10 38 22)" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.6"/>
      <rect x="35.5" y="11" width="5" height="21" rx="2.5" transform="rotate(-10 38 22)" fill="#FFC7D8"/>
      <rect x="55.5" y="6" width="13" height="32" rx="6.5" transform="rotate(10 62 22)" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.6"/>
      <rect x="59.5" y="11" width="5" height="21" rx="2.5" transform="rotate(10 62 22)" fill="#FFC7D8"/>
      <path d="M50 31c13.2 0 20 8.2 20 21.5V69c0 13-7.6 21-20 21s-20-8-20-21V52.5C30 39.2 36.8 31 50 31z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="42.6" cy="55" r="2.6" fill="#3D2E33"/>
      <circle cx="57.4" cy="55" r="2.6" fill="#3D2E33"/>
      <path d="M46 61q4 4 8 0" stroke="#3D2E33" stroke-width="2.1" fill="none" stroke-linecap="round"/>
      <ellipse cx="35.5" cy="59.5" rx="4.2" ry="2.8" fill="#FFAFC4" opacity=".9"/>
      <ellipse cx="64.5" cy="59.5" rx="4.2" ry="2.8" fill="#FFAFC4" opacity=".9"/>
      ${COIN}`),
      face: svg64(`
      <rect x="16" y="0" width="10.5" height="26" rx="5.25" transform="rotate(-9 21 13)" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.8"/>
      <rect x="19.2" y="5" width="4.2" height="15" rx="2.1" transform="rotate(-9 21 13)" fill="#FFC7D8"/>
      <rect x="37.5" y="0" width="10.5" height="26" rx="5.25" transform="rotate(9 43 13)" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.8"/>
      <rect x="40.7" y="5" width="4.2" height="15" rx="2.1" transform="rotate(9 43 13)" fill="#FFC7D8"/>
      <path d="M32 20c9 0 14 6 14 15v7c0 9-6 15-14 15s-14-6-14-15v-7c0-9 5-15 14-15z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="26" cy="38" r="2.2" fill="#3D2E33"/><circle cx="38" cy="38" r="2.2" fill="#3D2E33"/>
      <path d="M29.3 43.5q2.7 3 5.4 0" stroke="#3D2E33" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="21" cy="42.5" rx="3.2" ry="2.2" fill="#FFAFC4"/>
      <ellipse cx="43" cy="42.5" rx="3.2" ry="2.2" fill="#FFAFC4"/>`)
    },

    bear: {
      label: '곰돌이',
      full: svg100(`
      <circle cx="50" cy="50" r="50" fill="var(--soft, #FFF3F8)"/>
      ${SPARKLE}
      <ellipse cx="50" cy="88" rx="24" ry="4" fill="var(--hair-strong, #EFC5D4)" opacity=".55"/>
      <circle cx="32" cy="33" r="10.5" fill="#EFC9A3" stroke="#4A3B40" stroke-width="2.6"/>
      <circle cx="32" cy="33" r="5" fill="#E3AC83"/>
      <circle cx="68" cy="33" r="10.5" fill="#EFC9A3" stroke="#4A3B40" stroke-width="2.6"/>
      <circle cx="68" cy="33" r="5" fill="#E3AC83"/>
      <path d="M50 29c14 0 21 9 21 22v15c0 13-9 22-21 22s-21-9-21-22V51c0-13 7-22 21-22z" fill="#F7DDBF" stroke="#4A3B40" stroke-width="2.8" stroke-linejoin="round"/>
      <ellipse cx="50" cy="64" rx="12.5" ry="9.5" fill="#FFF6E8" stroke="#4A3B40" stroke-width="2.2"/>
      <ellipse cx="50" cy="60" rx="3.4" ry="2.5" fill="#4A3B40"/>
      <path d="M50 62.4v3M46.4 65.4q3.6 3.6 7.2 0" stroke="#4A3B40" stroke-width="1.8" fill="none" stroke-linecap="round"/>
      <circle cx="40.5" cy="51" r="2.6" fill="#3D2E33"/>
      <circle cx="59.5" cy="51" r="2.6" fill="#3D2E33"/>
      <ellipse cx="31.5" cy="57.5" rx="3.6" ry="2.4" fill="#FFAFC4" opacity=".85"/>
      <ellipse cx="68.5" cy="57.5" rx="3.6" ry="2.4" fill="#FFAFC4" opacity=".85"/>
      ${COIN}`),
      face: svg64(`
      <circle cx="15" cy="17" r="8.5" fill="#EFC9A3" stroke="#4A3B40" stroke-width="2.8"/>
      <circle cx="15" cy="17" r="4" fill="#E3AC83"/>
      <circle cx="49" cy="17" r="8.5" fill="#EFC9A3" stroke="#4A3B40" stroke-width="2.8"/>
      <circle cx="49" cy="17" r="4" fill="#E3AC83"/>
      <path d="M32 16c9.5 0 15 6.5 15 16v6c0 9.5-6.5 16-15 16s-15-6.5-15-16v-6c0-9.5 5.5-16 15-16z" fill="#F7DDBF" stroke="#4A3B40" stroke-width="3" stroke-linejoin="round"/>
      <ellipse cx="32" cy="42" rx="9.5" ry="7" fill="#FFF6E8" stroke="#4A3B40" stroke-width="2"/>
      <ellipse cx="32" cy="38.6" rx="2.6" ry="1.9" fill="#4A3B40"/>
      <path d="M32 40.4v2.4M29.4 42.8q2.6 2.6 5.2 0" stroke="#4A3B40" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="32" r="2.1" fill="#3D2E33"/><circle cx="40" cy="32" r="2.1" fill="#3D2E33"/>
      <ellipse cx="18" cy="38" rx="3" ry="2" fill="#FFAFC4"/>
      <ellipse cx="46" cy="38" rx="3" ry="2" fill="#FFAFC4"/>`)
    },

    cat: {
      label: '고양이',
      full: svg100(`
      <circle cx="50" cy="50" r="50" fill="var(--soft, #FFF3F8)"/>
      ${SPARKLE}
      <ellipse cx="50" cy="88" rx="24" ry="4" fill="var(--hair-strong, #EFC5D4)" opacity=".55"/>
      <path d="M32 40l-2.5-17 15.5 7.5z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M35.6 34.5l-1.2-8 7 3.6z" fill="#FFC7D8"/>
      <path d="M68 40l2.5-17L55 30.5z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M64.4 34.5l1.2-8-7 3.6z" fill="#FFC7D8"/>
      <path d="M50 31c13.2 0 20 8.2 20 21.5V69c0 13-7.6 21-20 21s-20-8-20-21V52.5C30 39.2 36.8 31 50 31z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="43" cy="54" r="2.6" fill="#3D2E33"/>
      <circle cx="57" cy="54" r="2.6" fill="#3D2E33"/>
      <path d="M47.6 58.8h4.8L50 61.6z" fill="#FF9EBC" stroke="#4A3B40" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M50 61.6v1.4M46.6 63q3.4 3.4 6.8 0" stroke="#4A3B40" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      <path d="M33 54.5h6.5M33 60h6.5M60.5 54.5H67M60.5 60H67" stroke="#D9AEC0" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="36.5" cy="58.5" rx="3.4" ry="2.3" fill="#FFAFC4" opacity=".9"/>
      <ellipse cx="63.5" cy="58.5" rx="3.4" ry="2.3" fill="#FFAFC4" opacity=".9"/>
      ${COIN}`),
      face: svg64(`
      <path d="M18 26l-2-13 11.5 5.5z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M20.5 21.5l-.8-6 5 2.6z" fill="#FFC7D8"/>
      <path d="M46 26l2-13-11.5 5.5z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="2.8" stroke-linejoin="round"/>
      <path d="M43.5 21.5l.8-6-5 2.6z" fill="#FFC7D8"/>
      <path d="M32 20c9 0 14 6 14 15v7c0 9-6 15-14 15s-14-6-14-15v-7c0-9 5-15 14-15z" fill="#FFF8F1" stroke="#4A3B40" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="26" cy="37" r="2.1" fill="#3D2E33"/><circle cx="38" cy="37" r="2.1" fill="#3D2E33"/>
      <path d="M29.9 40.6h4.2L32 43z" fill="#FF9EBC" stroke="#4A3B40" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M32 43v1.2M29.2 44.4q2.8 2.8 5.6 0" stroke="#4A3B40" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <path d="M14 37.5h4.5M14 42h4.5M45.5 37.5H50M45.5 42H50" stroke="#D9AEC0" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="20" cy="41" rx="2.8" ry="1.9" fill="#FFAFC4"/>
      <ellipse cx="44" cy="41" rx="2.8" ry="1.9" fill="#FFAFC4"/>`)
    },

    pickle: {
      label: '오이',
      full: svg100(`
      <circle cx="50" cy="50" r="50" fill="var(--soft, #FFF3F8)"/>
      ${SPARKLE}
      <ellipse cx="50" cy="88" rx="25" ry="4" fill="var(--hair-strong, #EFC5D4)" opacity=".55"/>
      <path d="M50 20c13 0 19 8 19 21v16c0 14-8 23-19 23s-19-9-19-23V41c0-13 6-21 19-21z" fill="#C8E7A8" stroke="#4A3B40" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="37" cy="34" r="2" fill="#AFD68C"/>
      <circle cx="61" cy="30" r="1.8" fill="#AFD68C"/>
      <circle cx="56" cy="52" r="1.6" fill="#AFD68C"/>
      <circle cx="43" cy="45" r="2.5" fill="#3D2E33"/>
      <circle cx="57" cy="45" r="2.5" fill="#3D2E33"/>
      <path d="M46 51q4 4 8 0" stroke="#3D2E33" stroke-width="2.1" fill="none" stroke-linecap="round"/>
      <ellipse cx="35" cy="50" rx="4" ry="2.7" fill="#FFAFC4" opacity=".9"/>
      <ellipse cx="65" cy="50" rx="4" ry="2.7" fill="#FFAFC4" opacity=".9"/>
      <circle cx="72" cy="76" r="9" fill="#FFDF9E" stroke="#4A3B40" stroke-width="2.4"/>
      <path d="M72 71v10M68.5 74h7M68.5 78h7" stroke="#B98A3E" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M50 20c0-5 3-8 7-8" stroke="#4A3B40" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M56 11c4-3 9-1 9 4-4 2-8 1-9-4z" fill="#A8D98B" stroke="#4A3B40" stroke-width="2"/>`),
      face: svg64(`
      <path d="M32 9c9 0 13.5 5.5 13.5 14.5V34c0 9.5-5.5 15.5-13.5 15.5S18.5 43.5 18.5 34V23.5C18.5 14.5 23 9 32 9z" fill="#C8E7A8" stroke="#4A3B40" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="27" cy="26" r="2.2" fill="#3D2E33"/><circle cx="37" cy="26" r="2.2" fill="#3D2E33"/>
      <path d="M28.6 31q3.4 3.4 6.8 0" stroke="#3D2E33" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="21.5" cy="31" rx="3.2" ry="2.2" fill="#FFAFC4"/>
      <ellipse cx="42.5" cy="31" rx="3.2" ry="2.2" fill="#FFAFC4"/>
      <path d="M32 9c0-4 2.4-6.4 5.6-6.4" stroke="#4A3B40" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)
    }
  };
  const mascot = () => MASCOTS[state.profile.mascot] || MASCOTS.rabbit;

  const ART_EMPTY = `<svg class="e-art" viewBox="0 0 100 76" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <ellipse cx="50" cy="68" rx="24" ry="3.6" fill="#EFC5D4" opacity=".6"/>
      <path d="M38 16h24v40l-4-3.2-4 3.2-4-3.2-4 3.2-4-3.2-4 3.2z" fill="#FFFDF6" stroke="#4A3B40" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M43 25h14M43 31h14" stroke="#EFC5D4" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="45" cy="40" r="1.9" fill="#4A3B40"/><circle cx="55" cy="40" r="1.9" fill="#4A3B40"/>
      <path d="M47 45q3 3 6 0" stroke="#4A3B40" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      <ellipse cx="40" cy="44" rx="2.6" ry="1.8" fill="#FFAFC4" opacity=".9"/>
      <ellipse cx="60" cy="44" rx="2.6" ry="1.8" fill="#FFAFC4" opacity=".9"/>
      <path d="M22 14v7M18.5 17.5h7" stroke="#F1B4C7" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M76 26v6M73 29h6" stroke="#F1B4C7" stroke-width="2" stroke-linecap="round"/>
    </svg>`;

  /* ---------------- state ---------------- */
  function seedEntries(month) {
    const d = day => `${month}-${pad(day)}`;
    const list = [
      { type: 'expense', amount: 32000, category: 'food', method: 'card', date: d(1), memo: '마트 장보기' },
      { type: 'expense', amount: 12500, category: 'food', method: 'card', date: d(2), memo: '김밥·떡볶이' },
      { type: 'expense', amount: 4800, category: 'cafe', method: 'pay', date: d(2), memo: '아메리카노' },
      { type: 'expense', amount: 68000, category: 'beauty', method: 'credit', date: d(3), memo: '겨울 니트' },
      { type: 'expense', amount: 55000, category: 'transit', method: 'bank', date: d(4), memo: '교통카드 충전' },
      { type: 'expense', amount: 24000, category: 'food', method: 'bank', date: d(5), memo: '친구랑 파스타' },
      { type: 'expense', amount: 30000, category: 'hobby', method: 'cash', date: d(6), memo: '요가 클래스' },
      { type: 'expense', amount: 15800, category: 'cafe', method: 'pay', date: d(7), memo: '케이크·라떼' },
      { type: 'expense', amount: 45000, category: 'beauty', method: 'card', date: d(8), memo: '립밤·핸드크림' },
      { type: 'expense', amount: 9900, category: 'living', method: 'bank', date: d(9), memo: '세탁세제' },
      { type: 'expense', amount: 21000, category: 'food', method: 'pay', date: d(9), memo: '배달 치킨' },
      { type: 'expense', amount: 8000, category: 'living', method: 'cash', date: d(10), memo: '화장지' }
    ];
    return list.map((e, i) => Object.assign({ id: 'seed' + i, t: 1000 + i, sample: true }, e));
  }

  function emptyState() {
    const catBudget = {};
    CATS.forEach(c => (catBudget[c.id] = c.budget));
    return {
      version: 2,
      monthlyBudget: 500000,
      catBudget: catBudget,
      entries: [],
      fixed: DEFAULT_FIXED.map(f => Object.assign({}, f)),
      fixedPaid: {},
      profile: { name: APP_TITLE, mascot: 'rabbit', theme: 'pink' }
    };
  }

  function defaultState() {
    const s = emptyState();
    s.entries = seedEntries(THIS_MONTH);
    s.fixedPaid[THIS_MONTH] = ['f_rent', 'f_tel'];
    return s;
  }

  function normalize(raw) {
    const base = emptyState();
    const s = Object.assign({}, base);
    s.monthlyBudget = Math.max(0, Math.round(Number(raw.monthlyBudget) || base.monthlyBudget));
    s.catBudget = Object.assign({}, base.catBudget);
    if (raw.catBudget && typeof raw.catBudget === 'object') {
      CATS.forEach(c => {
        const v = Number(raw.catBudget[c.id]);
        if (isFinite(v) && v >= 0) s.catBudget[c.id] = Math.round(v);
      });
    }
    s.entries = (Array.isArray(raw.entries) ? raw.entries : [])
      .filter(e => e && typeof e === 'object')
      .map(e => {
        const type = e.type === 'income' ? 'income' : 'expense';
        const amount = Math.max(0, Math.round(Number(e.amount) || 0));
        const validCat = (type === 'income' ? INCOME_CATS : CATS).some(c => c.id === e.category);
        const methodId = LEGACY_METHODS[e.method] || e.method;
        return {
          id: String(e.id || uid()),
          t: Number(e.t) || 0,
          type: type,
          amount: amount,
          category: validCat ? e.category : type === 'income' ? 'etc' : 'living',
          method: METHODS.some(m => m.id === methodId) ? methodId : 'card',
          date: /^\d{4}-\d{2}-\d{2}$/.test(e.date) ? e.date : TODAY,
          memo: String(e.memo || '').slice(0, 30),
          sample: !!e.sample
        };
      });
    s.fixed = (Array.isArray(raw.fixed) ? raw.fixed : base.fixed)
      .filter(f => f && typeof f === 'object')
      .map(f => ({
        id: String(f.id || uid()),
        name: String(f.name || '고정지출').slice(0, 16),
        amount: Math.max(0, Math.round(Number(f.amount) || 0)),
        memo: String(f.memo || '').slice(0, 22)
      }));
    s.fixedPaid = {};
    if (raw.fixedPaid && typeof raw.fixedPaid === 'object') {
      Object.keys(raw.fixedPaid).forEach(k => {
        if (/^\d{4}-\d{2}$/.test(k) && Array.isArray(raw.fixedPaid[k])) {
          s.fixedPaid[k] = raw.fixedPaid[k].map(String);
        }
      });
    }
    const prof = raw.profile && typeof raw.profile === 'object' ? raw.profile : {};
    const name = String(prof.name || '').trim().slice(0, 16);
    s.profile = {
      name: name || APP_TITLE,
      mascot: MASCOT_IDS.indexOf(prof.mascot) > -1 ? prof.mascot : 'rabbit',
      theme: THEMES.indexOf(prof.theme) > -1 ? prof.theme : 'pink'
    };
    return s;
  }

  function load() {
    try {
      let str = localStorage.getItem(LS_KEY);
      if (!str) str = localStorage.getItem(LS_LEGACY);
      const raw = JSON.parse(str || 'null');
      if (!raw || typeof raw !== 'object') return defaultState();
      return normalize(raw);
    } catch (e) {
      return defaultState();
    }
  }

  let state = load();
  const ui = { tab: 'overview', month: THIS_MONTH, recordFilter: 'all', sheet: null, draft: null, catId: null, fixedId: null };
  let draft = null;

  function save() {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (e) {
      toast('저장 공간이 가득 찼어요. 백업을 받아두세요');
    }
  }

  /* ---------------- helpers ---------------- */
  const byDateDesc = (a, b) => (a.date === b.date ? (b.t || 0) - (a.t || 0) : a.date < b.date ? 1 : -1);

  function entriesIn(month, type) {
    return state.entries
      .filter(e => e.date.slice(0, 7) === month && (!type || e.type === type))
      .sort(byDateDesc);
  }
  const sumOf = list => list.reduce((s, e) => s + e.amount, 0);
  const catOf = id => CATS.find(c => c.id === id) || INCOME_CATS.find(c => c.id === id) || CATS[5];
  const methodOf = id => METHODS.find(m => m.id === id) || METHODS[0];

  const livingSpent = month => sumOf(entriesIn(month, 'expense'));
  const paidIds = month => (Array.isArray(state.fixedPaid[month]) ? state.fixedPaid[month] : []);
  const paidFixedTotal = month => {
    const ids = paidIds(month);
    return state.fixed.filter(f => ids.indexOf(f.id) > -1).reduce((s, f) => s + f.amount, 0);
  };
  const fixedTotal = () => state.fixed.reduce((s, f) => s + f.amount, 0);
  const monthExpense = month => livingSpent(month) + paidFixedTotal(month);
  const catSpent = (month, cat) => sumOf(entriesIn(month, 'expense').filter(e => e.category === cat));
  const catEntries = (month, cat) => entriesIn(month, 'expense').filter(e => e.category === cat);
  const hasSample = () => state.entries.some(e => e.sample);

  const monthLabel = m => m.replace('-', '.');
  const dateLabel = iso => {
    const [y, m, d] = iso.split('-').map(Number);
    const w = DOW[new Date(y, m - 1, d).getDay()];
    const head = iso === TODAY ? '오늘' : `${m}월 ${d}일`;
    return `${head} (${w})`;
  };

  /* ---------------- look & feel ---------------- */
  function applyTheme(theme) {
    const t = THEMES.indexOf(theme) > -1 ? theme : 'pink';
    document.documentElement.setAttribute('data-theme', t);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META[t]);
  }

  function paintMascots() {
    const art = mascot();
    ['brandAvatar', 'monthMascot', 'summaryMascot'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = art.full;
    });
  }

  /* ---------------- render: shell ---------------- */
  function renderHeader() {
    const name = state.profile.name || APP_TITLE;
    $('#monthLabel').textContent = monthLabel(ui.month);
    const titleEl = $('#titleName');
    if (titleEl) titleEl.textContent = name;
    const foot = $('#footNote');
    if (foot) foot.textContent = `${name} · 홈 화면에 추가해서 쓰면 더 편해요`;
    if (document.title !== name) document.title = name;
    const spent = monthExpense(ui.month);
    const left = state.monthlyBudget - livingSpent(ui.month);
    const spentEl = $('#sumSpent');
    const spentText = fmt(spent) + '원';
    spentEl.textContent = spentText;
    spentEl.style.fontSize = spentText.length >= 11 ? '13.5px' : spentText.length >= 10 ? '15px' : '';
    const leftEl = $('#sumLeft');
    const leftText = fmt(left) + '원';
    leftEl.textContent = leftText;
    leftEl.style.fontSize = leftText.length >= 11 ? '12.5px' : leftText.length >= 10 ? '13px' : '';
    leftEl.classList.toggle('is-over', left < 0);
    const done = paidIds(ui.month).filter(id => state.fixed.some(f => f.id === id)).length;
    $('#sumFixed').textContent = `${done} / ${state.fixed.length}건`;

    const exp = entriesIn(ui.month, 'expense');
    const chips = METHODS.map(m => ({ m, total: sumOf(exp.filter(e => e.method === m.id)) })).filter(x => x.total > 0);
    const box = $('#sumMethods');
    if (!chips.length) {
      box.innerHTML = `<span class="m-method">아직 결제 기록이 없어요</span>`;
    } else {
      box.innerHTML = chips
        .map(
          (x, i) =>
            `${i ? '<span class="m-dot">·</span>' : ''}<span class="m-method"><i style="background:${x.m.dot}"></i>${x.m.short} <b>${fmt(x.total)}</b></span>`
        )
        .join('');
    }
    $('#sumCount').textContent = `${exp.length}건`;
  }

  function renderTabs() {
    $$('#tabs .tab').forEach(b => b.classList.toggle('is-active', b.dataset.tab === ui.tab));
  }

  function render(opts) {
    const keep = opts && opts.keepScroll;
    const y = window.scrollY;
    renderHeader();
    renderTabs();
    const view = $('#view');
    view.innerHTML = VIEWS[ui.tab]();
    if (keep) window.scrollTo(0, y);
  }

  function setTab(tab) {
    if (!VIEWS[tab]) return;
    ui.tab = tab;
    render();
    const tabs = $('#tabs');
    const btn = $(`#tabs .tab[data-tab="${tab}"]`);
    if (btn && tabs) tabs.scrollTo({ left: Math.max(0, btn.offsetLeft - 14), behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function shiftMonth(delta) {
    const [y, m] = ui.month.split('-').map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    ui.month = ymOf(d);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /* ---------------- render: pieces ---------------- */
  function sampleBanner() {
    return `<div class="sample-banner"><span>🌱</span><span>지금은 <b>예시 기록</b>이 채워져 있어요</span><button data-clear-sample>예시 지우기</button></div>`;
  }

  function tipBanner() {
    const budget = state.monthlyBudget;
    const spent = livingSpent(ui.month);
    const left = budget - spent;
    const ratio = budget > 0 ? spent / budget : 0;
    let line;
    if (left < 0) line = `이번 달 변동 예산보다 <b>${fmt(-left)}원</b> 더 썼어요! 다음 달엔 더 귀엽게 아껴봐요 🌈`;
    else if (ratio >= 0.8) line = `이번 달 변동 예산 <b>${fmt(budget)}원</b> 중 <b>${fmt(left)}원</b> 남았어요! 조금만 아껴볼까요? 🍀`;
    else line = `이번 달 변동 예산 <b>${fmt(budget)}원</b> 중 <b>${fmt(left)}원</b> 남았어요! 오늘도 반짝반짝 ✨`;
    return `<div class="tip">
      <span class="tip-face">${mascot().face}</span>
      <p>${line}</p>
    </div>`;
  }

  function catCard(c) {
    const spent = catSpent(ui.month, c.id);
    const target = state.catBudget[c.id] || 0;
    const pct = target > 0 ? Math.round((spent / target) * 100) : spent > 0 ? 100 : 0;
    const over = spent > target;
    const last = catEntries(ui.month, c.id)[0];
    return `<button class="cat-card" data-cat="${c.id}" aria-label="${esc(c.name)} 기록 보기">
      <span class="cat-thumb" style="background:${TONE[c.tone]}">${ARTWORK[c.art]}</span>
      <span class="cat-body">
        <span class="cat-name-row">
          <i class="cat-dot" style="background:${TONE[c.tone]}"></i>
          <span class="cat-name">${esc(c.name)}</span>
          <span class="cat-pct">${pct}%</span>
        </span>
        <span class="cat-pcts">
          <span class="cat-amount">${fmt(spent)}원</span>
          <span class="cat-of">/ ${fmt(target)}</span>
        </span>
        <span class="bar ${over ? 'is-over' : ''}"><i style="width:${Math.min(100, pct)}%"></i></span>
        <span class="cat-foot">
          <span>${last ? esc(last.memo || c.name) : '아직 기록 없음'}</span>
          <b>${over ? '+' + fmt(spent - target) : fmt(target - spent) + ' 남음'}</b>
        </span>
      </span>
    </button>`;
  }

  function entryRow(e) {
    const c = catOf(e.category);
    const m = methodOf(e.method);
    const isIncome = e.type === 'income';
    return `<button class="row" data-entry="${e.id}">
      <span class="row-ico" style="background:${isIncome ? '#EAF7EE' : TONE[c.tone] || '#FFF1F6'}">${c.emoji || '🧾'}</span>
      <span class="row-main">
        <span class="row-title">${esc(e.memo || c.name)}</span>
        <span class="row-sub">${esc(c.name)} · ${esc(m.short)}</span>
      </span>
      <span class="row-amt ${isIncome ? 'plus' : 'minus'}">${isIncome ? '+' : '-'}${fmt(e.amount)}</span>
    </button>`;
  }

  function entryGroups(list) {
    const map = new Map();
    list.forEach(e => {
      if (!map.has(e.date)) map.set(e.date, []);
      map.get(e.date).push(e);
    });
    return Array.from(map.entries()).map(([date, items]) => {
      const daySum = sumOf(items.filter(e => e.type === 'expense'));
      return `<div class="day-group"><div class="date-head"><b>${dateLabel(date)}</b><span class="date-sum">${daySum ? '-' + fmt(daySum) : ''}</span></div>
        <div class="card list">${items.map(entryRow).join('')}</div></div>`;
    });
  }

  function emptyStateHTML(title, sub, cta) {
    return `<div class="card empty">${ART_EMPTY}<p><b>${title}</b>${sub}</p>${
      cta ? `<button class="pill-btn" style="margin-top:8px" data-add>${cta}</button>` : ''
    }</div>`;
  }

  /* ---------------- views ---------------- */
  const VIEWS = {
    overview() {
      const month = ui.month;
      const spent = livingSpent(month);
      const recent = entriesIn(month).slice(0, 5);
      return `
        ${hasSample() ? sampleBanner() : ''}
        ${tipBanner()}
        <div class="section-head"><h2>이번 달 생활비 <span class="h-emo">🧺</span></h2><span class="link">${fmt(spent)}원 썼어요</span></div>
        <div class="cat-grid">${CATS.map(catCard).join('')}</div>
        <div class="section-head" style="margin-top:6px"><h2>최근 기록 <span class="h-emo">📖</span></h2><button class="link" data-tab="records">전체 보기 ›</button></div>
        ${recent.length ? entryGroups(recent).slice(0, 3).join('') : emptyStateHTML('아직 텅 비어 있어요', '첫 기록을 남기면 여기에 차곡차곡 모여요', '+ 기록하기')}
      `;
    },

    living() {
      const month = ui.month;
      const spent = livingSpent(month);
      const budget = state.monthlyBudget;
      const left = budget - spent;
      const pct = budget > 0 ? Math.round((spent / budget) * 100) : 0;
      const over = left < 0;
      return `
        ${hasSample() ? sampleBanner() : ''}
        <div class="card budget-card">
          <div class="budget-head">
            <div>
              <div class="k">이번 달 변동 예산</div>
              <div class="v">${fmt(left < 0 ? -left : left)}원 <small>${left < 0 ? '초과' : '남음'}</small></div>
            </div>
            <button class="budget-edit" data-edit-budget>예산 고치기</button>
          </div>
          <div class="budget-bar ${over ? 'is-over' : ''}"><i style="width:${Math.min(100, pct)}%"></i></div>
          <div class="budget-foot"><span>쓴 돈 <b>${fmt(spent)}원</b></span><span>예산 <b>${fmt(budget)}원</b></span></div>
        </div>
        <div class="cat-grid">${CATS.map(catCard).join('')}</div>
        <p class="set-note" style="text-align:center;padding:2px 10px 6px">카드를 누르면 그 카테고리 기록을 모아 볼 수 있어요 🌷</p>
      `;
    },

    fixed() {
      const month = ui.month;
      const ids = paidIds(month);
      const total = fixedTotal();
      const paidSum = paidFixedTotal(month);
      const doneCount = state.fixed.filter(f => ids.indexOf(f.id) > -1).length;
      const pct = total > 0 ? Math.round((paidSum / total) * 100) : 0;
      const allPaid = state.fixed.length > 0 && doneCount === state.fixed.length;
      return `
        <div class="card fixed-sum">
          <div class="k">이번 달 고정지출</div>
          <div class="v">${fmt(total)}원 <small>· ${doneCount}/${state.fixed.length}건 냈어요</small></div>
          <div class="bar ${paidSum > total ? 'is-over' : ''}"><i style="width:${Math.min(100, pct)}%"></i></div>
          <div class="budget-foot"><span>낸 금액 <b>${fmt(paidSum)}원</b></span><span>${fmt(total - paidSum)}원 남음</span></div>
        </div>
        ${allPaid ? `<div class="yay"><span class="yay-emo">🎉</span><p>이번 달 고정지출 <b>${state.fixed.length}건</b> 모두 냈어요! 완전 칭찬해요</p></div>` : ''}
        <div class="section-head"><h2>고정지출 목록 <span class="h-emo">📌</span></h2><span class="link">체크하면 납부 완료</span></div>
        <div class="card">
          <div class="list">
            ${state.fixed
              .map(f => {
                const done = ids.indexOf(f.id) > -1;
                return `<div class="fixed-row ${done ? 'is-done' : ''}">
                  <button class="check" data-toggle-fixed="${f.id}" role="checkbox" aria-checked="${done}" aria-label="${esc(f.name)} 납부 완료">
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" fill="none" stroke="#2F5A3D" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
                  </button>
                  <span class="row-main">
                    <span class="fixed-name">${esc(f.name)}</span>
                    <span class="fixed-sub">${esc(f.memo || '매월 고정')}</span>
                  </span>
                  <button class="fixed-amt" data-edit-fixed="${f.id}" aria-label="${esc(f.name)} 금액 고치기">${fmt(f.amount)}원</button>
                  <button class="fixed-del" data-del-fixed="${f.id}" aria-label="${esc(f.name)} 삭제">✕</button>
                </div>`;
              })
              .join('')}
          </div>
          <button class="add-inline" data-add-fixed>＋ 고정지출 추가</button>
        </div>
        <p class="set-note" style="text-align:center;padding:0 10px 4px">납부한 항목은 이번 달 지출에 자동으로 더해져요</p>
      `;
    },

    income() {
      const list = entriesIn(ui.month, 'income');
      const total = sumOf(list);
      return `
        <div class="card income-hero">
          <div class="k">이번 달 수입</div>
          <div class="v">${fmt(total)}원</div>
          <div class="s">${list.length ? `${list.length}건 들어왔어요` : '아직 들어온 수입이 없어요'}</div>
        </div>
        <div class="section-head"><h2>수입 기록 <span class="h-emo">💗</span></h2><button class="link" data-add-income>+ 수입 추가</button></div>
        ${
          list.length
            ? `<div class="card list">${list.map(entryRow).join('')}</div>`
            : emptyStateHTML('수입을 적어볼까요?', '월급·부업 수입을 적으면 달마다 모아볼 수 있어요', '+ 수입 기록')
        }
      `;
    },

    records() {
      const month = ui.month;
      const filter = ui.recordFilter;
      const all = entriesIn(month);
      const list = filter === 'all' ? all : all.filter(e => e.type === filter);
      const exp = sumOf(entriesIn(month, 'expense'));
      const inc = sumOf(entriesIn(month, 'income'));
      return `
        <div class="card" style="padding:12px 14px;display:flex;align-items:center;gap:8px">
          <div class="seg" id="recordSeg">
            <button data-filter="all" class="${filter === 'all' ? 'is-on' : ''}">전체</button>
            <button data-filter="expense" class="${filter === 'expense' ? 'is-on' : ''}">지출</button>
            <button data-filter="income" class="${filter === 'income' ? 'is-on' : ''}">수입</button>
          </div>
          <span style="margin-left:auto;font-size:11px;color:#A38E96;font-weight:600">지출 ${fmt(exp)} · 수입 ${fmt(inc)}</span>
        </div>
        ${
          list.length
            ? entryGroups(list).join('')
            : emptyStateHTML('이 달은 아직 조용해요', '하나씩 남겨보면 달마다 귀엽게 모여요', '+ 기록하기')
        }
      `;
    }
  };

  /* ---------------- sheets ---------------- */
  const sheetRoot = () => document.getElementById('sheetRoot');

  function closeSheet() {
    const was = ui.sheet;
    sheetRoot().innerHTML = '';
    ui.sheet = null;
    draft = null;
    document.documentElement.style.overflow = '';
    document.body.style.overflow = '';
    if (was === 'settings') render({ keepScroll: true });
  }

  function openSheetShell(html) {
    const root = sheetRoot();
    root.innerHTML = `<div class="sheet-back">${html}</div>`;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';
    const back = $('.sheet-back', root);
    const closeBtn = $('[data-close]', root);
    if (closeBtn) closeBtn.addEventListener('click', closeSheet);
  }

  function defaultDate() {
    return ui.month === THIS_MONTH ? TODAY : `${ui.month}-01`;
  }

  function openRecord(entry, presetCat) {
    ui.sheet = 'record';
    if (entry) {
      draft = {
        id: entry.id,
        type: entry.type,
        amount: entry.amount,
        category: entry.category,
        method: entry.method,
        date: entry.date,
        memo: entry.memo || ''
      };
    } else {
      draft = {
        id: null,
        type: 'expense',
        amount: 0,
        category: presetCat || (ui.tab === 'income' ? 'salary' : 'food'),
        method: 'toss',
        date: defaultDate(),
        memo: ''
      };
      if (ui.tab === 'income') draft.type = 'income';
    }
    renderRecordSheet();
  }

  function renderRecordSheet() {
    const isIncome = draft.type === 'income';
    const cats = isIncome ? INCOME_CATS : CATS;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="기록 입력">
      <div class="grip"></div>
      <h2>${draft.id ? '기록 고치기' : '기록하기'}<span class="h2-emoji">${isIncome ? '💗' : '🧾'}</span>
        <button class="close-x" data-close aria-label="닫기">✕</button>
      </h2>
      <div class="sheet-sub">${isIncome ? '들어온 돈을 적어 주세요' : '오늘 쓴 돈을 가볍게 적어 주세요'}</div>

      <div class="type-seg">
        <button data-rtype="expense" class="${!isIncome ? 'is-on' : ''}">지출</button>
        <button data-rtype="income" class="${isIncome ? 'is-on income' : ''}">수입</button>
      </div>

      <div class="amount-box" id="amtBox">
        <input id="amt" inputmode="numeric" autocomplete="off" placeholder="0" value="${draft.amount ? fmt(draft.amount) : ''}" aria-label="금액">
        <span class="won">원</span>
      </div>
      <div class="quick">
        <button data-quick="1000">+1천</button>
        <button data-quick="5000">+5천</button>
        <button data-quick="10000">+1만</button>
        <button data-quick="50000">+5만</button>
      </div>

      <div class="field">
        <span class="field-label">카테고리</span>
        <div class="chips" id="catChips">
          ${cats
            .map(
              c => `<button class="chip ${draft.category === c.id ? 'is-on' + (isIncome ? ' income' : '') : ''}" data-rcat="${c.id}">
                <span>${c.emoji}</span>${esc(c.name)}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="field">
        <span class="field-label">${isIncome ? '받은 수단' : '결제수단'}</span>
        <div class="chips" id="methodChips">
          ${METHODS.map(
            m => `<button class="chip ${draft.method === m.id ? 'is-on' + (isIncome ? ' income' : '') : ''}" data-rmethod="${m.id}">
              <i class="cdot" style="background:${m.dot}"></i>${esc(m.name)}</button>`
          ).join('')}
        </div>
      </div>

      <div class="field two">
        <div>
          <span class="field-label">날짜</span>
          <input class="input" type="date" id="dateInp" value="${draft.date}">
        </div>
        <div>
          <span class="field-label">메모</span>
          <input class="input" id="memoInp" maxlength="24" placeholder="예: 김밥" value="${esc(draft.memo)}">
        </div>
      </div>

      <div class="sheet-actions">
        ${draft.id ? '<button class="btn btn-ghost" data-rdel>삭제</button>' : ''}
        <button class="btn btn-primary" data-rsave>저장</button>
      </div>
    </div>`;

    openSheetShell(html);
    const sheet = $('.sheet');
    const amt = $('#amt');
    if (amt) {
      if (draft.amount) setTimeout(() => { try { amt.setSelectionRange(amt.value.length, amt.value.length); } catch (e) {} }, 50);
      amt.addEventListener('input', () => {
        const digits = amt.value.replace(/[^0-9]/g, '').slice(0, 9);
        amt.value = digits ? fmt(Number(digits)) : '';
        draft.amount = digits ? Number(digits) : 0;
      });
      amt.addEventListener('keydown', e => {
        if (e.key === 'Enter') e.preventDefault();
      });
    }

    sheet.addEventListener('click', ev => {
      const t = ev.target.closest('[data-rtype]');
      if (t) {
        readForm();
        const next = t.dataset.rtype;
        if (next !== draft.type) {
          draft.type = next;
          const pool = next === 'income' ? INCOME_CATS : CATS;
          if (!pool.some(c => c.id === draft.category)) draft.category = pool[0].id;
          renderRecordSheet();
        }
        return;
      }
      const q = ev.target.closest('[data-quick]');
      if (q) {
        draft.amount = Math.min(999999999, (draft.amount || 0) + Number(q.dataset.quick));
        if (amt) amt.value = fmt(draft.amount);
        return;
      }
      const c = ev.target.closest('[data-rcat]');
      if (c) {
        readForm(false);
        draft.category = c.dataset.rcat;
        $$('#catChips .chip').forEach(b => b.classList.toggle('is-on', b.dataset.rcat === draft.category));
        return;
      }
      const m = ev.target.closest('[data-rmethod]');
      if (m) {
        readForm(false);
        draft.method = m.dataset.rmethod;
        $$('#methodChips .chip').forEach(b => b.classList.toggle('is-on', b.dataset.rmethod === draft.method));
        return;
      }
      if (ev.target.closest('[data-rsave]')) {
        readForm(false);
        if (!draft.amount || draft.amount <= 0) {
          const box = $('#amtBox');
          box.classList.remove('shake');
          void box.offsetWidth;
          box.classList.add('shake');
          if (amt) amt.focus();
          toast('금액을 먼저 적어 주세요');
          return;
        }
        saveEntry();
        return;
      }
      if (ev.target.closest('[data-rdel]')) {
        const target = state.entries.find(e => e.id === draft.id);
        if (!target) return;
        askConfirm({
          emoji: '🧾',
          title: '이 기록을 지울까요?',
          message: `${esc(target.memo || catOf(target.category).name)} ${fmt(target.amount)}원 기록이 사라져요.`,
          ok: '지우기',
          onOk: () => {
            state.entries = state.entries.filter(e => e.id !== target.id);
            save();
            closeSheet();
            render({ keepScroll: true });
            toast('기록을 지웠어요 🫧');
          }
        });
      }
    });

    function readForm(updateChips) {
      if (amt) draft.amount = Number(amt.value.replace(/[^0-9]/g, '')) || 0;
      const d = $('#dateInp');
      if (d && d.value) draft.date = d.value;
      const memo = $('#memoInp');
      if (memo) draft.memo = memo.value.trim();
    }
  }

  function saveEntry() {
    if (!draft) return;
    const isNew = !draft.id;
    const entry = {
      id: draft.id || uid(),
      t: Date.now(),
      type: draft.type,
      amount: draft.amount,
      category: draft.category,
      method: draft.method,
      date: draft.date,
      memo: draft.memo,
      sample: false
    };
    if (isNew) state.entries.push(entry);
    else {
      const i = state.entries.findIndex(e => e.id === draft.id);
      if (i > -1) state.entries[i] = Object.assign({}, state.entries[i], entry);
    }
    // 기록한 달로 이동해서 결과가 바로 보이게
    ui.month = entry.date.slice(0, 7);
    save();
    closeSheet();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    toast(isNew ? '기록 완료! 오늘도 수고했어요 🌷' : '고쳤어요 ✨');
  }

  function openCategory(catId) {
    const c = CATS.find(x => x.id === catId);
    if (!c) return;
    ui.sheet = 'cat';
    ui.catId = catId;
    renderCategorySheet();
  }

  function renderCategorySheet() {
    const c = CATS.find(x => x.id === ui.catId);
    const list = catEntries(ui.month, c.id);
    const spent = sumOf(list);
    const target = state.catBudget[c.id] || 0;
    const pct = target > 0 ? Math.round((spent / target) * 100) : spent > 0 ? 100 : 0;
    const over = spent > target;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(c.name)} 기록">
      <div class="grip"></div>
      <h2>${esc(c.name)}<span class="h2-emoji">${c.emoji}</span>
        <button class="close-x" data-close aria-label="닫기">✕</button>
      </h2>
      <div class="cat-sheet-head">
        <div class="cat-sheet-art" style="background:${TONE[c.tone]}">${ARTWORK[c.art]}</div>
      </div>
      <div class="cat-sheet-sum">
        <div class="cat-sheet-total">${fmt(spent)}원</div>
        <div class="cat-sheet-target">${monthLabel(ui.month)} · 예산 ${fmt(target)}원 · ${over ? '+' + fmt(spent - target) + '원 초과' : fmt(target - spent) + '원 남음'}</div>
      </div>
      <div class="mini-bar ${over ? 'is-over' : ''}"><i style="width:${Math.min(100, pct)}%"></i></div>
      <div class="field">
        <span class="field-label">이 달 기록 ${list.length}건</span>
        ${list.length ? `<div class="card list">${list.map(entryRow).join('')}</div>` : `<p class="set-note">아직 이 카테고리 기록이 없어요. 첫 기록을 남겨볼까요?</p>`}
      </div>
      <div class="sheet-actions">
        <button class="btn btn-primary" data-cat-add>＋ 이 카테고리에 기록</button>
      </div>
    </div>`;
    openSheetShell(html);
    $('.sheet').addEventListener('click', ev => {
      if (ev.target.closest('[data-cat-add]')) {
        const cat = ui.catId;
        closeSheet();
        setTimeout(() => openRecord(null, cat), 60);
      }
    });
  }

  function openFixedItem(id) {
    ui.sheet = 'fixedItem';
    ui.fixedId = id || null;
    const item = id ? state.fixed.find(f => f.id === id) : null;
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="고정지출">
      <div class="grip"></div>
      <h2>${item ? '고정지출 고치기' : '고정지출 추가'}<span class="h2-emoji">📌</span>
        <button class="close-x" data-close aria-label="닫기">✕</button>
      </h2>
      <div class="sheet-sub">매달 나가는 돈을 적어두면 체크만 하면 돼요</div>
      <div class="field">
        <span class="field-label">이름</span>
        <input class="input" id="fxName" maxlength="16" placeholder="예: 월세" value="${esc(item ? item.name : '')}">
      </div>
      <div class="field">
        <span class="field-label">금액</span>
        <input class="input" id="fxAmt" inputmode="numeric" placeholder="0" value="${item ? fmt(item.amount) : ''}">
      </div>
      <div class="field">
        <span class="field-label">메모 (선택)</span>
        <input class="input" id="fxMemo" maxlength="22" placeholder="예: 매월 25일" value="${esc(item ? item.memo : '')}">
      </div>
      <div class="sheet-actions">
        <button class="btn btn-primary" data-fx-save>저장</button>
      </div>
    </div>`;
    openSheetShell(html);
    const amt = $('#fxAmt');
    amt.addEventListener('input', () => {
      const digits = amt.value.replace(/[^0-9]/g, '').slice(0, 9);
      amt.value = digits ? fmt(Number(digits)) : '';
    });
    $('.sheet').addEventListener('click', ev => {
      if (!ev.target.closest('[data-fx-save]')) return;
      const name = $('#fxName').value.trim();
      const amount = Number($('#fxAmt').value.replace(/[^0-9]/g, '')) || 0;
      const memo = $('#fxMemo').value.trim();
      if (!name) {
        $('#fxName').classList.add('shake');
        toast('이름을 적어 주세요');
        return;
      }
      if (item) {
        item.name = name;
        item.amount = amount;
        item.memo = memo;
      } else {
        state.fixed.push({ id: uid(), name: name, amount: amount, memo: memo });
      }
      save();
      closeSheet();
      render({ keepScroll: true });
      toast(item ? '고쳤어요' : '고정지출을 추가했어요');
    });
  }

  function openSettings() {
    ui.sheet = 'settings';
    const catTotal = CATS.reduce((s, c) => s + (state.catBudget[c.id] || 0), 0);
    const html = `<div class="sheet" role="dialog" aria-modal="true" aria-label="설정과 백업">
      <div class="grip"></div>
      <h2>설정 · 백업<span class="h2-emoji">⚙️</span>
        <button class="close-x" data-close aria-label="닫기">✕</button>
      </h2>

      <div class="set-block">
        <div class="set-title">🎀 꾸미기</div>
        <div class="set-row wide">
          <span class="n"><span>가계부 이름</span></span>
          <input class="input" id="setName" maxlength="16" autocomplete="off" value="${esc(state.profile.name)}" placeholder="예: 수진의 가계부">
        </div>
        <div class="field-label" style="margin-top:12px">마스코트</div>
        <div class="mascot-pick" id="mascotPick">
          ${MASCOT_IDS.map(
            id => `<button class="m-pick ${state.profile.mascot === id ? 'is-on' : ''}" data-mascot="${id}" aria-pressed="${state.profile.mascot === id}">
              <span class="m-pick-art">${MASCOTS[id].full}</span><span>${MASCOTS[id].label}</span></button>`
          ).join('')}
        </div>
        <div class="field-label" style="margin-top:13px">테마</div>
        <div class="theme-pick" id="themePick">
          <button class="th-pick ${state.profile.theme === 'pink' ? 'is-on' : ''}" data-set-theme="pink">
            <span class="sw" style="background:linear-gradient(150deg,#FFF3F7,#FFC0D3)"></span>딸기우유</button>
          <button class="th-pick ${state.profile.theme === 'butter' ? 'is-on' : ''}" data-set-theme="butter">
            <span class="sw" style="background:linear-gradient(150deg,#FFF8E6,#FFD98A)"></span>버터크림</button>
          <button class="th-pick ${state.profile.theme === 'lavender' ? 'is-on' : ''}" data-set-theme="lavender">
            <span class="sw" style="background:linear-gradient(150deg,#F6F0FF,#D0BEF6)"></span>라벤더소다</button>
        </div>
        <p class="set-note">이름·마스코트·테마는 바로 저장되고, 홈 화면 아이콘 이름은 추가할 때 정해져요.</p>
      </div>

      <div class="set-block">
        <div class="set-title">💰 이번 달 예산</div>
        <div class="set-row">
          <span class="n"><span>생활비 예산</span></span>
          <input class="input" id="setBudget" inputmode="numeric" value="${fmt(state.monthlyBudget)}">
          <span class="unit">원</span>
        </div>
        <p class="set-note">고정지출을 뺀, 변동 생활비로 쓸 수 있는 금액이에요.</p>
      </div>

      <div class="set-block">
        <div class="set-title">🧺 카테고리별 예산</div>
        ${CATS.map(
          c => `<div class="set-row">
            <span class="n"><span>${c.emoji} ${esc(c.name)}</span></span>
            <input class="input" data-catbudget="${c.id}" inputmode="numeric" value="${fmt(state.catBudget[c.id] || 0)}">
            <span class="unit">원</span>
          </div>`
        ).join('')}
        <div class="kv" style="margin-top:6px"><span>카테고리 예산 합계</span><b id="catSum">${fmt(catTotal)}원</b></div>
      </div>

      <div class="set-block">
        <div class="set-title">💾 데이터</div>
        <div class="set-list">
          <button class="set-btn" data-export><span class="ico">📤</span>JSON으로 백업 내보내기<span class="chev">›</span></button>
          <button class="set-btn" data-import-btn><span class="ico">📥</span>백업 불러오기<span class="chev">›</span></button>
          ${hasSample() ? '<button class="set-btn" data-clear-sample><span class="ico">🌱</span>예시 기록 지우기<span class="chev">›</span></button>' : ''}
          <button class="set-btn danger" data-reset><span class="ico">🧹</span>전체 초기화<span class="chev">›</span></button>
        </div>
        <input type="file" id="importFile" accept="application/json,.json" hidden>
        <p class="set-note">백업 파일은 아이폰 '파일' 앱에 저장돼요. 기기를 바꿀 때 불러오면 그대로 이어 쓸 수 있어요.</p>
      </div>

      <div class="set-block">
        <div class="set-title">📱 홈 화면에 추가</div>
        <div class="ios-tip">Safari로 이 페이지를 연 뒤 <b>공유(□↑)</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 열려요.</div>
        <div class="kv" style="margin-top:10px"><span>${esc(state.profile.name)}</span><b>v${APP_VERSION}</b></div>
      </div>
      <div class="sheet-actions">
        <button class="btn btn-primary" data-close>확인</button>
      </div>
    </div>`;
    openSheetShell(html);

    const bindMoney = (el, apply) => {
      el.addEventListener('input', () => {
        const digits = el.value.replace(/[^0-9]/g, '').slice(0, 9);
        el.value = digits ? fmt(Number(digits)) : '';
        apply(Number(digits) || 0);
      });
    };
    bindMoney($('#setBudget'), v => {
      state.monthlyBudget = v;
      save();
      renderHeader();
    });
    $$('[data-catbudget]').forEach(el => {
      bindMoney(el, v => {
        state.catBudget[el.dataset.catbudget] = v;
        $('#catSum').textContent = fmt(CATS.reduce((s, c) => s + (state.catBudget[c.id] || 0), 0)) + '원';
        save();
      });
    });

    const nameInp = $('#setName');
    if (nameInp) {
      nameInp.addEventListener('input', () => {
        const v = nameInp.value.trim().slice(0, 16);
        state.profile.name = v || APP_TITLE;
        save();
        renderHeader();
      });
    }
    $$('#mascotPick [data-mascot]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.profile.mascot === btn.dataset.mascot) return;
        state.profile.mascot = btn.dataset.mascot;
        save();
        paintMascots();
        $$('#mascotPick [data-mascot]').forEach(b => {
          const on = b.dataset.mascot === state.profile.mascot;
          b.classList.toggle('is-on', on);
          b.setAttribute('aria-pressed', String(on));
        });
      });
    });
    $$('#themePick [data-set-theme]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (state.profile.theme === btn.dataset.setTheme) return;
        state.profile.theme = btn.dataset.setTheme;
        applyTheme(state.profile.theme);
        save();
        $$('#themePick [data-set-theme]').forEach(b => b.classList.toggle('is-on', b.dataset.setTheme === state.profile.theme));
      });
    });

    $('.sheet').addEventListener('click', ev => {
      if (ev.target.closest('[data-export]')) {
        exportBackup();
        return;
      }
      if (ev.target.closest('[data-import-btn]')) {
        $('#importFile').click();
        return;
      }
      if (ev.target.closest('[data-clear-sample]')) {
        askConfirm({
          emoji: '🌱',
          title: '예시 기록을 지울까요?',
          message: '예시로 채워둔 기록만 사라지고, 직접 적은 기록은 그대로 남아요.',
          ok: '지우기',
          onOk: () => {
            state.entries = state.entries.filter(e => !e.sample);
            save();
            closeSheet();
            render();
            toast('예시 기록을 지웠어요. 이제 내 기록만 남았어요');
          }
        });
        return;
      }
      if (ev.target.closest('[data-reset]')) {
        askConfirm({
          emoji: '🧹',
          title: '전부 처음으로 돌릴까요?',
          message: '기록·예산·고정지출이 모두 지워지고 기본값으로 돌아가요. 되돌릴 수 없어요.',
          ok: '초기화',
          onOk: () => {
            const prof = state.profile;
            state = emptyState();
            state.profile = prof;
            save();
            closeSheet();
            render();
            toast('처음 상태로 돌아갔어요');
          }
        });
      }
    });

    $('#importFile').addEventListener('change', ev => {
      const file = ev.target.files && ev.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const raw = JSON.parse(String(reader.result));
          if (!raw || !Array.isArray(raw.entries)) throw new Error('bad');
          state = normalize(raw);
          save();
          closeSheet();
          render();
          toast('백업을 불러왔어요 ✨');
        } catch (err) {
          toast('이 파일은 백업 파일이 아니에요');
        }
      };
      reader.readAsText(file);
    });
  }

  function exportBackup() {
    const payload = JSON.stringify(Object.assign({}, state, { exportedAt: new Date().toISOString(), app: 'cute-budget' }), null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `가계부-백업-${TODAY}.json`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1500);
    toast('백업 파일을 만들었어요');
  }

  /* ---------------- fixed actions ---------------- */
  function toggleFixed(id) {
    const month = ui.month;
    const arr = paidIds(month).slice();
    const i = arr.indexOf(id);
    if (i > -1) arr.splice(i, 1);
    else arr.push(id);
    state.fixedPaid[month] = arr;
    save();
    render({ keepScroll: true });
    const f = state.fixed.find(x => x.id === id);
    if (f && i === -1) toast(`${f.name} 납부 완료! 🎉`);
  }

  function confirmDeleteFixed(id) {
    const f = state.fixed.find(x => x.id === id);
    if (!f) return;
    askConfirm({
      emoji: '📌',
      title: `${f.name}을(를) 지울까요?`,
      message: '고정지출 목록에서 사라져요. 납부 체크 기록도 함께 없어져요.',
      ok: '지우기',
      onOk: () => {
        state.fixed = state.fixed.filter(x => x.id !== id);
        Object.keys(state.fixedPaid).forEach(k => {
          state.fixedPaid[k] = state.fixedPaid[k].filter(x => x !== id);
        });
        save();
        render({ keepScroll: true });
        toast('지웠어요');
      }
    });
  }

  /* ---------------- confirm & toast ---------------- */
  function askConfirm(o) {
    const layer = document.createElement('div');
    layer.className = 'sheet-back';
    layer.style.zIndex = '120';
    layer.style.alignItems = 'center';
    layer.style.justifyContent = 'center';
    layer.innerHTML = `<div class="confirm" role="dialog" aria-modal="true">
      <div class="c-emoji">${o.emoji || '🌷'}</div>
      <h3>${esc(o.title)}</h3>
      <p>${o.message}</p>
      <div class="sheet-actions">
        <button class="btn btn-ghost" data-cancel>취소</button>
        <button class="btn ${o.danger === false ? 'btn-primary' : 'btn-danger'}" data-ok>${esc(o.ok || '확인')}</button>
      </div>
    </div>`;
    sheetRoot().appendChild(layer);
    layer.addEventListener('click', ev => {
      if (ev.target === layer) layer.remove();
    });
    $('[data-cancel]', layer).addEventListener('click', () => layer.remove());
    $('[data-ok]', layer).addEventListener('click', () => {
      layer.remove();
      if (o.onOk) o.onOk();
    });
  }

  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2000);
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', ev => {
    const back = ev.target.closest('.sheet-back');
    if (back) {
      if (ev.target === back) {
        if (back.querySelector('.confirm')) back.remove();
        else closeSheet();
      }
      return;
    }

    const monthBtn = ev.target.closest('[data-month]');
    if (monthBtn) {
      shiftMonth(Number(monthBtn.dataset.month));
      return;
    }
    const tabBtn = ev.target.closest('.tab[data-tab]');
    if (tabBtn) {
      setTab(tabBtn.dataset.tab);
      return;
    }
    if (ev.target.closest('[data-add]') || ev.target.closest('#btnAdd')) {
      openRecord(null);
      return;
    }
    if (ev.target.closest('[data-add-income]')) {
      ui.tab = 'income';
      renderTabs();
      openRecord(null);
      return;
    }
    const entryEl = ev.target.closest('[data-entry]');
    if (entryEl) {
      const e = state.entries.find(x => x.id === entryEl.dataset.entry);
      if (e) openRecord(e);
      return;
    }
    const catEl = ev.target.closest('[data-cat]');
    if (catEl) {
      openCategory(catEl.dataset.cat);
      return;
    }
    const tf = ev.target.closest('[data-toggle-fixed]');
    if (tf) {
      toggleFixed(tf.dataset.toggleFixed);
      return;
    }
    const ef = ev.target.closest('[data-edit-fixed]');
    if (ef) {
      openFixedItem(ef.dataset.editFixed);
      return;
    }
    const df = ev.target.closest('[data-del-fixed]');
    if (df) {
      confirmDeleteFixed(df.dataset.delFixed);
      return;
    }
    if (ev.target.closest('[data-add-fixed]')) {
      openFixedItem(null);
      return;
    }
    if (ev.target.closest('[data-edit-budget]')) {
      openSettings();
      return;
    }
    if (ev.target.closest('[data-clear-sample]')) {
      askConfirm({
        emoji: '🌱',
        title: '예시 기록을 지울까요?',
        message: '예시로 채워둔 기록만 사라지고, 직접 적은 기록은 그대로 남아요.',
        ok: '지우기',
        onOk: () => {
          state.entries = state.entries.filter(e => !e.sample);
          save();
          render();
          toast('예시 기록을 지웠어요');
        }
      });
      return;
    }
    const filterBtn = ev.target.closest('[data-filter]');
    if (filterBtn) {
      ui.recordFilter = filterBtn.dataset.filter;
      render({ keepScroll: true });
      return;
    }
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      const confirms = $$('#sheetRoot .confirm');
      if (confirms.length) {
        confirms[confirms.length - 1].closest('.sheet-back').remove();
        return;
      }
      if (ui.sheet) closeSheet();
    }
  });

  $('#btnSettings').addEventListener('click', openSettings);
  $('#btnMore').addEventListener('click', openSettings);

  /* ---------------- boot ---------------- */
  function boot() {
    applyTheme(state.profile.theme);
    paintMascots();
    try {
      if (!localStorage.getItem(LS_KEY)) save();
    } catch (e) {}
    render();
    if (hasSample()) {
      setTimeout(() => toast('예시 기록으로 채워뒀어요. 설정에서 지울 수 있어요 🍓'), 900);
    }
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && window.isSecureContext) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
