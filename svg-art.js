(function (global) {
  'use strict';

  let uidCounter = 0;
  function nextUid(prefix) {
    uidCounter += 1;
    return `${prefix}_${uidCounter}`;
  }

  function renderProductArt(artKey, options) {
    const opts = options || {};
    const dark = opts.theme === 'dark';
    const id = nextUid('art');

    const bg1 = dark ? '#0F172A' : '#F3EFE8';
    const bg2 = dark ? '#1E1B4B' : '#E5DDD0';
    const floor = dark ? 'rgba(59,130,246,0.18)' : 'rgba(120,104,84,0.16)';
    const rim = dark ? '#60A5FA' : 'rgba(255,255,255,0.65)';
    const frameStroke = dark ? 'rgba(96,165,250,0.22)' : 'rgba(120,104,84,0.16)';

    const defs = `
      <defs>
      <linearGradient id="bg_${id}" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
      <radialGradient id="glow_${id}" cx="50%" cy="38%" r="55%">
        <stop offset="0%" stop-color="${dark ? '#6366F1' : '#FFFFFF'}" stop-opacity="${dark ? '0.32' : '0.68'}"/>
        <stop offset="100%" stop-color="${dark ? '#0F172A' : '#E5DDD0'}" stop-opacity="0"/>
      </radialGradient>
      </defs>`;

    const chrome = dark
      ? `<g stroke="${frameStroke}" stroke-width="1" fill="none">
           <path d="M16 32V16h16M224 16h16v16M240 288v16h-16M32 304H16v-16"/>
         </g>`
      : '';

    const pedestal = `<ellipse cx="128" cy="248" rx="68" ry="12" fill="${floor}"/>`;

    const scenes = {
      vase: `
        <path d="M112 78h32l4 28c22 18 32 45 30 78-2 32-18 52-50 54-32-2-48-22-50-54-2-33 8-60 30-78l4-28z" fill="#9A8C7C"/>
        <path d="M112 78h32l3 28c19 16 28 42 26 70-18-8-38-10-46-4-20-6-36-4-44 6-2-28 7-56 26-72l3-28z" fill="#C4B8A8"/>
        <ellipse cx="128" cy="78" rx="16" ry="5" fill="#5D5144"/>
        <path d="M128 78c-2-22-14-38-28-46M128 78c5-28 18-42 30-48" stroke="#4D664B" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="96" cy="34" r="5" fill="#E8DCC4"/><circle cx="160" cy="32" r="6" fill="#F2E7D5"/><circle cx="144" cy="48" r="4" fill="#E8DCC4"/>
        <path d="M98 134c-6 22-4 54 6 72" stroke="${rim}" stroke-width="3" opacity="0.55" fill="none" stroke-linecap="round"/>`,
      mug: `
        <g transform="translate(-26,18)">
        <rect x="86" y="136" width="68" height="72" rx="14" fill="#D8CFC2"/>
        <path d="M154 150h14c12 0 18 9 18 22s-6 22-18 22h-14" stroke="#B7A896" stroke-width="10" fill="none" stroke-linecap="round"/>
        <ellipse cx="120" cy="136" rx="34" ry="8" fill="#6F4E37"/>
        <ellipse cx="120" cy="136" rx="28" ry="5.5" fill="#4A3222"/>
        <circle cx="102" cy="166" r="2.2" fill="#7C6D5E"/><circle cx="118" cy="182" r="1.8" fill="#7C6D5E"/><circle cx="136" cy="162" r="2" fill="#7C6D5E"/><circle cx="108" cy="194" r="1.6" fill="#7C6D5E"/>
        </g>
        <g transform="translate(36,-10)">
        <rect x="86" y="136" width="64" height="68" rx="13" fill="#B8A99A"/>
        <path d="M150 150h12c10 0 16 8 16 20s-6 20-16 20h-12" stroke="#968574" stroke-width="9" fill="none" stroke-linecap="round"/>
        <ellipse cx="118" cy="136" rx="32" ry="7.5" fill="#5B3D28"/>
        <path d="M110 116c-5-10 4-16 0-24M124 114c-4-9 5-14 2-22" stroke="${dark ? '#93C5FD' : '#A89F94'}" stroke-width="2.5" fill="none" stroke-linecap="round" opacity="0.7"/>
        </g>`,
      denim: `
        <path d="M84 82l24-12h40l24 12 34 26-22 30-20-14v108H92V124l-20 14-22-30 34-26z" fill="#2A4D7C"/>
        <path d="M108 70l20 26 20-26" fill="#1D3557"/>
        <path d="M128 96v136" stroke="#1E3A5F" stroke-width="2.5"/>
        <rect x="102" y="128" width="20" height="22" rx="2" fill="#23426B" stroke="#7DA2CE" stroke-width="1.2"/>
        <rect x="134" y="128" width="20" height="22" rx="2" fill="#23426B" stroke="#7DA2CE" stroke-width="1.2"/>
        <path d="M106 106v126M150 106v126" stroke="#7DA2CE" stroke-width="1.2" stroke-dasharray="4 4" opacity="0.65"/>
        <circle cx="128" cy="116" r="2.6" fill="#D9A05B"/><circle cx="128" cy="144" r="2.6" fill="#D9A05B"/><circle cx="128" cy="172" r="2.6" fill="#D9A05B"/><circle cx="128" cy="200" r="2.6" fill="#D9A05B"/>`,
      lamp: `
        <ellipse cx="128" cy="236" rx="34" ry="8" fill="#5B3A29"/>
        <rect x="122" y="124" width="12" height="110" rx="4" fill="#6F4730"/>
        <path d="M90 132L108 66h40l18 66H90z" fill="#F6E9D0"/>
        <ellipse cx="128" cy="132" rx="38" ry="8" fill="#E3CEAA"/>
        <ellipse cx="128" cy="66" rx="20" ry="5" fill="#DFC7A0"/>
        <ellipse cx="128" cy="156" rx="52" ry="30" fill="#FBBF24" opacity="${dark ? '0.26' : '0.18'}"/>
        <circle cx="139" cy="214" r="4" fill="#D4AF37"/>`,
      tote: `
        <path d="M100 108V76c0-18 12-30 28-30s28 12 28 30v32" stroke="#C6B59C" stroke-width="10" fill="none" stroke-linecap="round"/>
        <path d="M74 106h108l12 132c0 6-5 11-11 11H73c-6 0-11-5-11-11l12-132z" fill="#E8DFCE"/>
        <path d="M74 106h108l2 14H72l2-14z" fill="#D5C8B2"/>
        <g transform="translate(128,176)">
        <circle cx="0" cy="-14" r="7" fill="#FFFFFF"/><circle cx="13" cy="-4" r="7" fill="#FFFFFF"/><circle cx="8" cy="11" r="7" fill="#FFFFFF"/><circle cx="-8" cy="11" r="7" fill="#FFFFFF"/><circle cx="-13" cy="-4" r="7" fill="#FFFFFF"/>
        <circle cx="0" cy="0" r="8" fill="#EAB308"/>
        <path d="M0 18v26M0 28c-12-2-18 4-20 8M0 32c10-2 16 2 20 8" stroke="#4D7C52" stroke-width="3" fill="none" stroke-linecap="round"/>
        </g>`,
      wallet: `
        <g transform="rotate(-7 128 168)">
        <rect x="64" y="114" width="128" height="96" rx="14" fill="#6E3B23"/>
        <rect x="70" y="120" width="116" height="84" rx="10" fill="#8B4C2E" stroke="#C9966E" stroke-width="1.5" stroke-dasharray="4 3"/>
        <path d="M128 114v96" stroke="#532B18" stroke-width="2" opacity="0.5"/>
        <rect x="140" y="148" width="56" height="28" rx="6" fill="#743E24" stroke="#C9966E" stroke-width="1.2"/>
        <circle cx="154" cy="162" r="5" fill="#D4AF37"/>
        <path d="M78 134l28 0M78 148l20 0" stroke="#C9966E" stroke-width="1.4" opacity="0.55" stroke-linecap="round"/>
        </g>`,
      vinyl: `
        <circle cx="144" cy="164" r="70" fill="#111827"/>
        <circle cx="144" cy="164" r="58" fill="none" stroke="#334155" stroke-width="1"/>
        <circle cx="144" cy="164" r="46" fill="none" stroke="#334155" stroke-width="1"/>
        <circle cx="144" cy="164" r="34" fill="none" stroke="#334155" stroke-width="1"/>
        <circle cx="144" cy="164" r="24" fill="#6366F1"/>
        <circle cx="144" cy="164" r="4" fill="#0F172A"/>
        <rect x="44" y="96" width="112" height="136" rx="6" fill="#1E293B" stroke="${dark ? '#60A5FA' : '#475569'}" stroke-width="1"/>
        <rect x="56" y="110" width="88" height="68" rx="4" fill="url(#glow_${id})"/>
        <circle cx="100" cy="152" r="20" fill="#F472B6" opacity="0.85"/>
        <rect x="56" y="186" width="88" height="12" rx="3" fill="#3B82F6"/>
        <rect x="56" y="204" width="60" height="7" rx="3" fill="#94A3B8" opacity="0.7"/>`,
      camera: `
        <rect x="58" y="118" width="140" height="92" rx="12" fill="#27272A"/>
        <rect x="58" y="106" width="140" height="28" rx="8" fill="#D4D4D8"/>
        <rect x="86" y="94" width="46" height="14" rx="4" fill="#A1A1AA"/>
        <circle cx="176" cy="119" r="6" fill="#71717A"/>
        <circle cx="78" cy="119" r="7" fill="#52525B"/>
        <rect x="164" y="136" width="18" height="10" rx="2" fill="#3F3F46"/>
        <circle cx="128" cy="166" r="36" fill="#E4E4E7"/>
        <circle cx="128" cy="166" r="28" fill="#18181B"/>
        <circle cx="128" cy="166" r="19" fill="#1E3A8A"/>
        <circle cx="128" cy="166" r="11" fill="#0F172A"/>
        <circle cx="120" cy="158" r="5" fill="#93C5FD" opacity="0.75"/>
        <circle cx="136" cy="174" r="2.5" fill="#A78BFA" opacity="0.75"/>`,
      tray: `
        <g transform="translate(0,12)">
        <path d="M44 176L88 124h100l24 52-18 42H62l-18-42z" fill="#593524"/>
        <path d="M52 174l36-42h94l20 42H52z" fill="#7B4B33"/>
        <path d="M68 164c24-8 62-12 108-4M78 148c28-6 58-4 86 2" stroke="#462819" stroke-width="2" fill="none" opacity="0.55"/>
        <ellipse cx="116" cy="150" rx="18" ry="12" fill="#D6CFC2"/>
        <ellipse cx="116" cy="144" rx="12" ry="4" fill="#5E4632"/>
        <rect x="148" y="140" width="22" height="16" rx="5" fill="#C9C0B1"/>
        </g>`,
      blazer: `
        <path d="M84 74l26-14h36l26 14 28 32-18 118h-22l-10-66v78H86v-78l-10 66H54L36 106l48-32z" fill="#64748B"/>
        <path d="M110 60l18 68 18-68-18-6-18 6z" fill="#1E293B"/>
        <path d="M104 64l24 68-18-16-14-34 8-18zM152 64l-24 68 18-16 14-34-8-18z" fill="#475569"/>
        <circle cx="128" cy="150" r="3.4" fill="#0F172A"/><circle cx="128" cy="176" r="3.4" fill="#0F172A"/>
        <rect x="144" y="114" width="18" height="4" rx="1" fill="#334155"/>`,
      candle: `
        <rect x="86" y="128" width="84" height="94" rx="18" fill="#E6DDD0"/>
        <ellipse cx="128" cy="128" rx="42" ry="11" fill="#F8F4EC"/>
        <rect x="125" y="112" width="6" height="18" rx="2" fill="#573E26"/>
        <path d="M128 68c12 18 16 32 0 46-16-14-12-28 0-46z" fill="#F59E0B"/>
        <path d="M128 84c6 9 8 16 0 23-8-7-6-14 0-23z" fill="#FEF08A"/>
        <ellipse cx="128" cy="96" rx="34" ry="30" fill="#FBBF24" opacity="${dark ? '0.25' : '0.16'}"/>
        <rect x="102" y="156" width="52" height="32" rx="4" fill="#FFFFFF" stroke="#CFC4B2" stroke-width="1"/>
        <line x1="112" y1="168" x2="144" y2="168" stroke="#64748B" stroke-width="2"/>
        <line x1="116" y1="176" x2="140" y2="176" stroke="#94A3B8" stroke-width="1.5"/>`,
      clock: `
        <circle cx="96" cy="96" r="18" fill="#B48636"/>
        <circle cx="160" cy="96" r="18" fill="#B48636"/>
        <path d="M92 222l-12 20M164 222l12 20" stroke="#8F6724" stroke-width="8" stroke-linecap="round"/>
        <circle cx="128" cy="166" r="64" fill="#C49642"/>
        <circle cx="128" cy="166" r="54" fill="#FBF7EE"/>
        <circle cx="128" cy="166" r="48" fill="none" stroke="#D1C3A7" stroke-width="1"/>
        <g stroke="#334155" stroke-width="3" stroke-linecap="round">
        <line x1="128" y1="122" x2="128" y2="130"/><line x1="128" y1="202" x2="128" y2="210"/>
        <line x1="84" y1="166" x2="92" y2="166"/><line x1="164" y1="166" x2="172" y2="166"/>
        </g>
        <line x1="128" y1="166" x2="108" y2="146" stroke="#1E293B" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="128" y1="166" x2="152" y2="142" stroke="#1E293B" stroke-width="3" stroke-linecap="round"/>
        <line x1="128" y1="166" x2="144" y2="196" stroke="#DC2626" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="128" cy="166" r="5" fill="#B48636"/>`,
    };

    const body = scenes[artKey] || scenes.vase;

    return `<svg viewBox="0 0 256 320" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Minh họa sản phẩm ${artKey}">
      ${defs}
      <rect width="256" height="320" fill="url(#bg_${id})"/>
      <rect width="256" height="320" fill="url(#glow_${id})"/>
      ${chrome}
      ${pedestal}
      ${body}
    </svg>`;
  }

  const ICONS = {
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
    cart: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    heart: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    heartFill: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    user: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    bolt: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
    plus: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    store: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>',
    chart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
    db: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>',
    shield: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
    brand: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>',
    download: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
  };

  global.TMC_ART = { renderProductArt, ICONS };
})(window);
