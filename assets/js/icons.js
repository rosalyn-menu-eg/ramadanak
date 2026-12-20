// أيقونات SVG بسيطة — كلها 24×24، stroke حالي، من غير أي مكتبة خارجية.
const P = {
  book: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM4 5.5v15',
  quran: 'M3 6a2 2 0 0 1 2-2h5v16H5a2 2 0 0 1-2-2zM21 6a2 2 0 0 0-2-2h-5v16h5a2 2 0 0 0 2-2z',
  pray: 'M12 3v4M8 7h8l-1.5 6h-5zM12 13v5M8 21h8',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  phone: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM11 18h2',
  moon: 'M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z',
  walk: 'M13 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM11 22l1.5-6-3-3 1-5 3 3h3M9 22l2-5',
  home: 'M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z',
  heart: 'M12 20s-7-4.4-7-9a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 4.6-7 9-7 9z',
  star: 'M12 3l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.4l6-.8z',
  work: 'M4 8h16v11a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zM9 8V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3',
  pen: 'M4 20l4-1 10-10-3-3L5 16zM14 6l3 3',
  drop: 'M12 3s6 6.3 6 10a6 6 0 0 1-12 0c0-3.7 6-10 6-10z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3 11v2h6v-2a6 6 0 0 0-3-11z',
  check: 'M5 12.5l4.5 4.5L19 7',
  plus: 'M12 5v14M5 12h14',
  x: 'M6 6l12 12M18 6L6 18',
  chev: 'M9 6l6 6-6 6',
  chevL: 'M15 6l-6 6 6 6',
  cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01',
  quranB: 'M4 4h7v16H4zM13 4h7v16h-7z',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
  leaf: 'M20 4C10 4 4 9 4 16c0 2 .7 4 2 4 7 0 14-6 14-16zM6 20c3-6 7-9 12-11',
  smile: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14s1.3 2 3.5 2 3.5-2 3.5-2M9 9.5h.01M15 9.5h.01',
  battery: 'M3 8h14v8H3zM17 11h3v2h-3zM5 10v4',
  cloud: 'M7 18a4 4 0 0 1 .6-8 5.5 5.5 0 0 1 10.4 1.6A3.2 3.2 0 0 1 18 18z',
  bed: 'M3 18V8M3 12h11a4 4 0 0 1 4 4v2M3 18h18M7.5 9.5h2',
  pin: 'M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  hourglass: 'M7 3h10M7 21h10M8 3v4l4 3 4-3V3M8 21v-4l4-3 4 3v4',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19',
  gear: 'M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15h-.2a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.3-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 9 4.6V4.4a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.6 1z',
  tree: 'M12 21v-6M12 15c-3 0-5-1.8-5-4.2C7 8.3 9 6.5 12 6.5s5 1.8 5 4.3c0 2.4-2 4.2-5 4.2zM12 6.5V4',
  arrowL: 'M19 12H5M11 6l-6 6 6 6',
  arrowR: 'M5 12h14M13 6l6 6-6 6',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  move: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
  clock2: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  down: 'M6 9l6 6 6-6',
  up: 'M6 15l6-6 6 6',
  install: 'M12 3v12M7 11l5 5 5-5M4 21h16',
  wifi: 'M5 12.5a10 10 0 0 1 14 0M8 16a6 6 0 0 1 8 0M12 20h.01',
  lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',
  eye: 'M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  menu: 'M4 7h16M4 12h16M4 17h16',
};

export function icon(name, size = 22, cls = '') {
  const d = P[name] || P.star;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

export function iconFilled(name, size = 22, cls = '') {
  const d = P[name] || P.star;
  return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
}

/** شعار رمضانك: هلال دهبي + نجمة */
export function logoMark(size = 34) {
  return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
    <circle cx="24" cy="24" r="22" fill="#103C30"/>
    <path d="M30.5 13a12.2 12.2 0 1 0 4.6 20.6A13.6 13.6 0 0 1 30.5 13z" fill="#D5B77C"/>
    <path d="M35 15.2l1.5 3.4 3.5.5-2.6 2.5.7 3.6-3.1-1.8-3.1 1.8.7-3.6-2.6-2.5 3.5-.5z" fill="#F8F4E9"/>
  </svg>`;
}

/** شجرة الرحلة — ٦ مراحل، رسم مسطّح هادي على نفس روح المراجع */
export function treeSVG(stage = 0) {
  const soil = `<path d="M10 168h180c-8 12-26 18-52 18H62c-26 0-44-6-52-18z" fill="#E4D6B6"/>
    <path d="M0 186h200v14H0z" fill="#EFE6CE"/>`;
  const stages = [
    // 0 — لسه فاضي
    `<ellipse cx="100" cy="168" rx="9" ry="4" fill="#B79B6A"/>`,
    // 1 — بذرة / برعم
    `<path d="M100 168v-10" stroke="#4B7A5A" stroke-width="3" stroke-linecap="round"/>
     <path d="M100 158c-7 0-11-4-11-9 6 0 11 4 11 9z" fill="#5E9B72"/>`,
    // 2 — شتلة
    `<path d="M100 168v-24" stroke="#4B7A5A" stroke-width="3" stroke-linecap="round"/>
     <path d="M100 150c-10 0-16-5-16-12 9 0 16 5 16 12z" fill="#5E9B72"/>
     <path d="M100 156c9 0 15-5 15-11-8 0-15 4-15 11z" fill="#78B489"/>`,
    // 3 — نبتة صغيرة
    `<path d="M100 168v-40" stroke="#4B7A5A" stroke-width="4" stroke-linecap="round"/>
     <path d="M100 146c-14 0-22-7-22-17 12 0 22 7 22 17z" fill="#5E9B72"/>
     <path d="M100 154c12 0 20-7 20-16-11 0-20 6-20 16z" fill="#78B489"/>
     <circle cx="100" cy="126" r="7" fill="#8FC79B"/>`,
    // 4 — شجرة بتكبر
    `<path d="M100 168v-52" stroke="#6B5A3E" stroke-width="6" stroke-linecap="round"/>
     <path d="M100 140l-14-12M100 130l13-11" stroke="#6B5A3E" stroke-width="4" stroke-linecap="round"/>
     <circle cx="100" cy="104" r="24" fill="#4E8A64"/>
     <circle cx="82" cy="120" r="17" fill="#5E9B72"/>
     <circle cx="118" cy="118" r="16" fill="#6FAE80"/>`,
    // 5 — شجرة وارفة
    `<path d="M100 168v-56" stroke="#6B5A3E" stroke-width="7" stroke-linecap="round"/>
     <path d="M100 138l-18-14M100 128l17-13" stroke="#6B5A3E" stroke-width="5" stroke-linecap="round"/>
     <circle cx="100" cy="96" r="30" fill="#3F7B58"/>
     <circle cx="74" cy="116" r="21" fill="#4E8A64"/>
     <circle cx="126" cy="114" r="20" fill="#5E9B72"/>
     <circle cx="100" cy="76" r="16" fill="#6FAE80"/>`,
    // 6 — مزهرة
    `<path d="M100 168v-60" stroke="#6B5A3E" stroke-width="7" stroke-linecap="round"/>
     <path d="M100 136l-20-15M100 126l19-14" stroke="#6B5A3E" stroke-width="5" stroke-linecap="round"/>
     <circle cx="100" cy="92" r="33" fill="#3F7B58"/>
     <circle cx="70" cy="114" r="23" fill="#4E8A64"/>
     <circle cx="130" cy="112" r="22" fill="#5E9B72"/>
     <circle cx="100" cy="70" r="18" fill="#6FAE80"/>
     <circle cx="84" cy="86" r="4" fill="#D5B77C"/><circle cx="112" cy="80" r="4" fill="#D5B77C"/>
     <circle cx="96" cy="108" r="3.4" fill="#D5B77C"/><circle cx="124" cy="100" r="3.4" fill="#D5B77C"/>
     <circle cx="72" cy="100" r="3" fill="#D5B77C"/>`,
  ];
  return `<svg viewBox="0 0 200 200" role="img" aria-label="شجرة رحلتك — المرحلة ${stage} من ٦">
    <circle cx="100" cy="96" r="86" fill="#F3EAD4"/>
    ${soil}
    ${stages[Math.min(stage, 6)] || stages[0]}
  </svg>`;
}

/** هلال متوهج — بديل «الرفيق» في المرحلة ٢ */
export function crescentOrb(size = 64) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs><radialGradient id="glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#D5B77C" stop-opacity=".55"/>
      <stop offset="100%" stop-color="#D5B77C" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="32" cy="32" r="31" fill="url(#glow)"/>
    <path d="M38 14a19 19 0 1 0 7 32A21 21 0 0 1 38 14z" fill="#D5B77C"/>
  </svg>`;
}
