/* ============================================================
   HIGH-FANTASY ARTWORK & SVG ICON SYSTEM (js/art.js)
   Zero emojis — all artwork is generated raster assets + crisp SVG icons
   ============================================================ */
const ART_PATHS = {
  bg1: 'assets/bg/act1_drivethru.jpg',
  bg2: 'assets/bg/act2_cathedral.jpg',
  bg3: 'assets/bg/act3_vault.jpg',
  bg4: 'assets/bg/act4_citadel.jpg',
  titleDesktop: 'assets/bg/title_desktop.jpg',
  titleMobile: 'assets/bg/title_mobile.jpg',
  baron: 'assets/boss/baron_malfeasance.jpg',
  karen: 'assets/boss/karen_sovereign.jpg',
  machine: 'assets/boss/la_marzocco.jpg',
  inquisitor: 'assets/boss/decaf_inquisitor.jpg',
  ticketGremlin: 'assets/enemies/ticket_gremlin.jpg',
  rushedCommuter: 'assets/enemies/rushed_commuter.jpg',
  damien: 'assets/heroes/damien.jpg',
  shon: 'assets/heroes/shon.jpg',
  gwen: 'assets/heroes/gwen.jpg',
  duy: 'assets/heroes/duy.jpg',
  joel: 'assets/npc/joel.jpg',
  frap: 'assets/cards/caramel_frappuccino.jpg',
  panini: 'assets/cards/chicken_caprese_panini.jpg',
  matcha: 'assets/cards/iced_matcha.jpg',
  blade: 'assets/cards/espresso_blade.jpg',
  croissant: 'assets/cards/croissant_storm.jpg',
  nitroShield: 'assets/cards/nitro_shield.jpg'
};

/* Crisp inline SVG icons (zero emojis) */
const ICO = {
  svg(body, cls = 'ui-ico', size = 14) {
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  },
  sword: (s=14) => ICO.svg('<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/>', 'ui-ico', s),
  shield: (s=14) => ICO.svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', 'ui-ico', s),
  hp: (s=14) => ICO.svg('<path fill="currentColor" stroke="none" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>', 'ui-ico', s),
  star: (s=14) => ICO.svg('<polygon fill="currentColor" stroke="none" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>', 'ui-ico', s),
  bolt: (s=14) => ICO.svg('<polygon fill="currentColor" stroke="none" points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>', 'ui-ico', s),
  flame: (s=14) => ICO.svg('<path d="M12 22c4 0 7-3 7-7 0-4-3-7-5-11-1 3-3 5-4 5-1-2-1-4-1-4-3 3-4 6-4 10 0 4 3 7 7 7z"/>', 'ui-ico', s),
  frost: (s=14) => ICO.svg('<path d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"/>', 'ui-ico', s),
  steam: (s=14) => ICO.svg('<path d="M8 18c0-3 2-4 2-7s-2-4-2-7M14 18c0-3 2-4 2-7s-2-4-2-7"/>', 'ui-ico', s),
  drop: (s=14) => ICO.svg('<path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>', 'ui-ico', s),
  cup: (s=14) => ICO.svg('<path d="M18 8h1a4 4 0 0 1 0 8h-1"/><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>', 'ui-ico', s),
  deck: (s=14) => ICO.svg('<rect x="3" y="4" width="12" height="16" rx="2"/><path d="M19 6v14a2 2 0 0 1-2 2H7"/>', 'ui-ico', s),
  map: (s=14) => ICO.svg('<polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/>', 'ui-ico', s),
  sound: (s=14) => ICO.svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>', 'ui-ico', s),
  mute: (s=14) => ICO.svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>', 'ui-ico', s),
  menu: (s=14) => ICO.svg('<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>', 'ui-ico', s),
  skull: (s=16) => ICO.svg('<circle cx="12" cy="11" r="7"/><path d="M9 18v3h6v-3"/><circle cx="9.5" cy="10.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="10.5" r="1.2" fill="currentColor"/>', 'ui-ico', s),
  crown: (s=18) => ICO.svg('<path fill="currentColor" stroke="none" d="M3 18h18l-2-10-4.5 4L12 5l-2.5 7L5 8l-2 10z"/>', 'ui-ico', s),
  shop: (s=15) => ICO.svg('<path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/>', 'ui-ico', s),
  question: (s=15) => ICO.svg('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>', 'ui-ico', s),
  chest: (s=16) => ICO.svg('<rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12h18"/><path d="M12 8v8"/>', 'ui-ico', s),
  rest: (s=15) => ICO.svg('<path d="M12 2c2 4 6 6 6 11a6 6 0 1 1-12 0c0-3 2-5 3-7 0 2 1 3 1 3s2-4 2-7z"/>', 'ui-ico', s),
  book: (s=14) => ICO.svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', 'ui-ico', s),
  trophy: (s=18) => ICO.svg('<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/>', 'ui-ico', s),
  flask: (s=15) => ICO.svg('<path d="M10 2v6l-5.5 9.5A2 2 0 0 0 6.2 21h11.6a2 2 0 0 0 1.7-3.5L14 8V2"/><line x1="8" y1="2" x2="16" y2="2"/>', 'ui-ico', s),
  gem: (s=14) => ICO.svg('<polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/>', 'ui-ico', s),
  target: (s=14) => ICO.svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/>', 'ui-ico', s),
  up: (s=14) => ICO.svg('<polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/>', 'ui-ico', s),
  debuff: (s=14) => ICO.svg('<polyline points="7 13 12 18 17 13"/><polyline points="7 6 12 11 17 6"/>', 'ui-ico', s),
  close: (s=13) => ICO.svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', 'ui-ico', s),
  play: (s=14) => ICO.svg('<polygon fill="currentColor" stroke="none" points="6 4 20 12 6 20 6 4"/>', 'ui-ico', s),
  moon: (s=14) => ICO.svg('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>', 'ui-ico', s),
  receipt: (s=14) => ICO.svg('<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><line x1="8" y1="8" x2="16" y2="8"/><line x1="8" y1="12" x2="16" y2="12"/>', 'ui-ico', s),
  hammer: (s=15) => ICO.svg('<path d="M14 4l6 6-2 2-6-6 2-2z"/><path d="M12 6L3 15l3 3 9-9"/>', 'ui-ico', s),
  fullscreen: (s=14) => ICO.svg('<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/>', 'ui-ico', s),
  exitfs: (s=14) => ICO.svg('<polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="3" y1="21" x2="10" y2="14"/>', 'ui-ico', s)
};

/* Maps card IDs/types to real generated artwork + distinct fantasy color-grade filter */
const FANTASY_ART = {
  titleBackdrop() {
    return `<img src="${ART_PATHS.titleDesktop}" alt="Siren's Spire" class="title-bg-img title-bg-desktop" loading="eager" decoding="sync" />
      <img src="${ART_PATHS.titleMobile}" alt="Siren's Spire" class="title-bg-img title-bg-mobile" loading="eager" decoding="sync" />`;
  },

  cardArtSpec(cardId, type, name) {
    const id = (cardId || '').toLowerCase();
    const nm = (name || '').toLowerCase();

    // 1. Iced Matcha / Frost / Herbal / Alchemist / Refresher
    if (nm.includes('matcha') || nm.includes('green') || nm.includes('chai') || nm.includes('mint')) {
      return { src: ART_PATHS.matcha, filter: 'saturate(1.18) contrast(1.06)', pos: 'center 44%', tint: 'rgba(0,168,107,0.18)' };
    }
    if (id.includes('frost') || id.includes('ice') || id.includes('glacial') || id.includes('chilled') || nm.includes('lavender') || nm.includes('strawberry') || nm.includes('pink')) {
      const f = nm.includes('strawberry') || nm.includes('pink') ? 'hue-rotate(-135deg) saturate(1.3)'
              : nm.includes('lavender') ? 'hue-rotate(140deg) saturate(1.2)'
              : 'hue-rotate(70deg) saturate(1.15) brightness(1.05)';
      return { src: ART_PATHS.matcha, filter: f, pos: 'center 44%', tint: 'rgba(52,152,219,0.2)' };
    }

    // 2. Fiery Espresso Blade / High-Damage Attacks / Combos / Lifesteal
    if (id.includes('excalibur') || id.includes('cataclysm') || id.includes('espresso') || id.includes('ristretto') || id.includes('doppio') || id.includes('cortado') || id.includes('pull') || id.includes('quad') || id.includes('turbo') || id.includes('macchiato') || id.includes('strike') || id.includes('roaster')) {
      const f = id.includes('cataclysm') ? 'hue-rotate(-18deg) saturate(1.4) contrast(1.14)'
              : id.includes('excalibur') ? 'brightness(1.1) saturate(1.25)'
              : 'saturate(1.14) contrast(1.06)';
      return { src: ART_PATHS.blade, filter: f, pos: 'center 45%', tint: 'rgba(217,119,6,0.16)' };
    }

    // 3. Croissant Storm / Bakery / Multi-hit / Exhaust / Discover / Summon
    if (nm.includes('croissant') || nm.includes('storm') || nm.includes('cake') || nm.includes('crumb') || nm.includes('sprinkle') || nm.includes('bake') || nm.includes('sugar') || nm.includes('discover') || nm.includes('tasting') || nm.includes('mystery') || nm.includes('dozens') || nm.includes('cinnamon') || nm.includes('glazed') || nm.includes('liquidation') || nm.includes('sentinel') || nm.includes('barista')) {
      const f = nm.includes('cake') ? 'hue-rotate(-25deg) saturate(1.25)'
              : nm.includes('storm') ? 'saturate(1.28) contrast(1.1)'
              : 'saturate(1.12) contrast(1.06)';
      return { src: ART_PATHS.croissant, filter: f, pos: 'center 50%', tint: 'rgba(203,162,88,0.14)' };
    }

    // 4. Nitro Shield / Block / Divine Shield / Foam / Secret / Fortress
    if (type === 'Skill' && (nm.includes('shield') || nm.includes('nitro') || nm.includes('foam') || nm.includes('guard') || nm.includes('block') || nm.includes('wall') || nm.includes('bastion') || nm.includes('barricade') || nm.includes('sanctuary') || nm.includes('fortress') || nm.includes('secret') || nm.includes('defend') || nm.includes('oatmilk') || nm.includes('tamp') || nm.includes('blessing'))) {
      const f = nm.includes('secret') ? 'hue-rotate(65deg) saturate(1.28) contrast(1.1)'
              : nm.includes('divine') || nm.includes('sanctuary') ? 'brightness(1.12) saturate(1.2)'
              : 'saturate(1.15) contrast(1.06)';
      return { src: ART_PATHS.nitroShield, filter: f, pos: 'center 50%', tint: 'rgba(47,122,192,0.18)' };
    }

    // 5. Paninis & Sandwiches & Savory Bakery
    if (nm.includes('panini') || nm.includes('bacon') || nm.includes('egg') || nm.includes('wrap') || nm.includes('sausage') || nm.includes('turkey') || nm.includes('danish') || nm.includes('muffin') || nm.includes('loaf') || nm.includes('lemon')) {
      return { src: ART_PATHS.panini, filter: nm.includes('lemon') ? 'hue-rotate(20deg) brightness(1.08)' : 'saturate(1.14) contrast(1.06)', pos: 'center 55%', tint: 'rgba(203,162,88,0.14)' };
    }

    // 6. Frappuccinos / Cold Brew / Refreshers / Syrups
    if (nm.includes('frap') || nm.includes('refresher') || nm.includes('dragon') || nm.includes('pineapple') || nm.includes('paradise') || id.includes('cold_brew') || id.includes('blender') || id.includes('shaken') || nm.includes('caramel') || nm.includes('mocha') || nm.includes('java') || nm.includes('vanilla')) {
      const f = nm.includes('mocha') || nm.includes('java') ? 'brightness(0.88) contrast(1.16) saturate(1.12)'
              : nm.includes('dragon') || nm.includes('pineapple') ? 'hue-rotate(-22deg) saturate(1.3)'
              : 'saturate(1.16) contrast(1.06)';
      return { src: ART_PATHS.frap, filter: f, pos: 'center 42%', tint: 'rgba(203,162,88,0.16)' };
    }

    // Fallback variety by type
    if (type === 'Power') return { src: ART_PATHS.nitroShield, filter: 'hue-rotate(75deg) saturate(1.3)', pos: 'center 50%', tint: 'rgba(124,77,255,0.24)' };
    if (type === 'Status') return { src: ART_PATHS.bg3, filter: 'grayscale(0.8) brightness(0.7)', pos: 'center 50%', tint: 'rgba(44,62,80,0.45)' };
    if (type === 'Attack') return { src: ART_PATHS.blade, filter: 'saturate(1.15)', pos: 'center 45%', tint: 'rgba(192,57,43,0.16)' };
    return { src: ART_PATHS.frap, filter: 'saturate(1.08)', pos: 'center 42%', tint: 'rgba(0,112,74,0.16)' };
  },

  cardIllustration(cardId, icon, type, name) {
    const spec = this.cardArtSpec(cardId, type, name);
    return `<div class="card-art-img-wrap">
      <img src="${spec.src}" alt="${name || type}" loading="eager" decoding="sync" style="object-position:${spec.pos};filter:${spec.filter};" />
      <div class="card-art-tint" style="background:linear-gradient(180deg, transparent 35%, ${spec.tint} 100%)"></div>
      <div class="card-art-vignette"></div>
    </div>`;
  }
};

/* In-memory preloaded & decoded image cache for zero pop-in */
const _ART_CACHE = {};
function preloadAllArt(onProgress, onDone) {
  const urls = Object.values(ART_PATHS);
  const total = urls.length;
  let loaded = 0;
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    if (onDone) onDone();
  };
  const safetyTimer = setTimeout(finish, 4500);
  if (!total) { clearTimeout(safetyTimer); finish(); return; }
  urls.forEach(src => {
    const img = new Image();
    img.decoding = 'sync';
    img.loading = 'eager';
    const doneOne = () => {
      loaded++;
      if (onProgress) onProgress(loaded, total);
      if (loaded >= total) { clearTimeout(safetyTimer); finish(); }
    };
    img.onload = () => {
      if (img.decode) {
        img.decode().catch(() => {}).finally(doneOne);
      } else {
        doneOne();
      }
    };
    img.onerror = doneOne;
    img.src = src;
    _ART_CACHE[src] = img;
  });
}
