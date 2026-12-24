
(() => {
'use strict';

/* ============================================================
   1. AUDIO ENGINE (Web Audio API — zero external assets)
   ============================================================ */
const Sound = {
  ctx: null,
  muted: false,
  init() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  },
  toggle() {
    this.muted = !this.muted;
    const b = document.getElementById('btn-mute');
    if (b) b.innerHTML = this.muted ? ICO.mute(13) : ICO.sound(13);
  },
  tone(freq, dur, type = 'sine', vol = 0.12, endFreq = null, delay = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    } catch (e) {}
  },
  noise(dur, vol = 0.08, cutoff = 1800) {
    if (this.muted || !this.ctx) return;
    try {
      const bufSize = Math.floor(this.ctx.sampleRate * dur);
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filt = this.ctx.createBiquadFilter();
      filt.type = 'bandpass';
      filt.frequency.value = cutoff;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      src.connect(filt); filt.connect(gain); gain.connect(this.ctx.destination);
      src.start();
    } catch (e) {}
  },
  play(name) {
    this.init();
    switch (name) {
      case 'card': this.noise(0.07, 0.05, 2600); this.tone(520, 0.05, 'triangle', 0.05, 680); break;
      case 'attack': this.tone(180, 0.12, 'sawtooth', 0.13, 62); this.noise(0.09, 0.09, 900); break;
      case 'heavy': this.tone(120, 0.22, 'sawtooth', 0.18, 38); this.noise(0.18, 0.13, 600); break;
      case 'block': this.tone(360, 0.1, 'triangle', 0.1, 520); this.tone(540, 0.14, 'sine', 0.08, 620, 0.04); break;
      case 'buff': this.tone(440, 0.1, 'sine', 0.09, 660); this.tone(660, 0.14, 'sine', 0.09, 880, 0.07); break;
      case 'debuff': this.tone(320, 0.14, 'sawtooth', 0.08, 170); break;
      case 'heal': this.tone(523, 0.15, 'sine', 0.09); this.tone(659, 0.18, 'sine', 0.09, null, 0.08); this.tone(784, 0.25, 'sine', 0.09, null, 0.16); break;
      case 'steam': this.noise(0.28, 0.07, 3400); break;
      case 'coin': this.tone(1046, 0.09, 'sine', 0.1); this.tone(1397, 0.22, 'sine', 0.1, null, 0.07); break;
      case 'overExtract': this.noise(0.22, 0.1, 2400); this.tone(392, 0.16, 'triangle', 0.12, 784); this.tone(784, 0.28, 'sine', 0.12, 1046, 0.1); break;
      case 'phase': this.tone(110, 0.5, 'sawtooth', 0.14, 55); this.tone(220, 0.45, 'square', 0.08, 165, 0.05); break;
      case 'victory': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.1, null, i * 0.11)); break;
      case 'defeat': [330, 294, 247, 196].forEach((f, i) => this.tone(f, 0.28, 'sawtooth', 0.09, null, i * 0.16)); break;
    }
  }
};

/* ============================================================
   2. INLINE SVG ART LIBRARY (100% self-contained)
   ============================================================ */
const SVG = {
  sirenLogo: () => `<svg viewBox="0 0 120 120" width="100%" height="100%">
    <defs><radialGradient id="sg" cx="50%" cy="35%" r="65%"><stop offset="0%" stop-color="#00a86b"/><stop offset="100%" stop-color="#004d33"/></radialGradient></defs>
    <circle cx="60" cy="60" r="56" fill="url(#sg)" stroke="#cba258" stroke-width="4"/>
    <circle cx="60" cy="60" r="46" fill="none" stroke="#f2f0eb" stroke-width="2" stroke-dasharray="4 3"/>
    <path d="M60 22 L66 36 L81 36 L69 45 L73 59 L60 50 L47 59 L51 45 L39 36 L54 36 Z" fill="#efd08a"/>
    <path d="M35 80 Q60 54 85 80 Q76 96 60 96 Q44 96 35 80Z" fill="#f2f0eb"/>
    <path d="M44 78 Q60 66 76 78" fill="none" stroke="#00704a" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M51 64 Q49 56 53 50 M60 61 Q58 53 62 47 M69 64 Q67 56 71 50" fill="none" stroke="#efd08a" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`,

  hero(id) {
    if (ART_PATHS[id]) {
      return `<img src="${ART_PATHS[id]}" alt="${id}" class="unit-portrait" loading="eager" decoding="sync" />`;
    }
    return `<svg viewBox="0 0 100 100" width="100%" height="100%">
      <circle cx="50" cy="50" r="48" fill="#1d2b24" stroke="#cba258" stroke-width="3"/>
      <path d="M22 92 Q50 64 78 92 Z" fill="#00704a" stroke="#cba258" stroke-width="2"/>
      <circle cx="50" cy="42" r="18" fill="#d49b76"/>
      <path d="M30 38 Q34 14 50 14 Q66 14 70 38 Q60 26 50 26 Q40 26 30 38Z" fill="#2c1d18"/>
      <circle cx="43" cy="41" r="2.2" fill="#1a120e"/><circle cx="57" cy="41" r="2.2" fill="#1a120e"/>
      <path d="M44 50 Q50 55 56 50" fill="none" stroke="#6e3c28" stroke-width="2" stroke-linecap="round"/>
    </svg>`;
  },

  joel: () => `<img loading="eager" decoding="sync" src="${ART_PATHS.joel}" alt="Merchant Joel" loading="eager" decoding="sync" />`,

  cardArt(icon, type) {
    const bg = {
      Attack: ['#e74c3c', '#7b241c'],
      Skill: ['#00a86b', '#0b4a33'],
      Power: ['#8e44ad', '#3b1c4a'],
      Status: ['#7f8c8d', '#2c3e50']
    }[type] || ['#cba258', '#4a2e22'];
    return `<svg viewBox="0 0 120 62" width="100%" height="100%">
      <defs><linearGradient id="cg${type}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg[0]}" stop-opacity="0.32"/><stop offset="100%" stop-color="${bg[1]}" stop-opacity="0.48"/></linearGradient></defs>
      <rect width="120" height="62" rx="6" fill="url(#cg${type})"/>
      <circle cx="60" cy="31" r="24" fill="rgba(255,255,255,0.22)" stroke="${bg[0]}" stroke-width="1.5"/>
      <text x="60" y="39" text-anchor="middle" font-size="28">${icon}</text>
    </svg>`;
  },

  enemy(kind, phase = 1) {
    const img = (src, alt, style = '', cls = '') =>
      `<img loading="eager" decoding="sync" src="${src}" alt="${alt}" class="unit-portrait ${cls}" style="${style}" />`;
    switch (kind) {
      case 'printer':
        return img(ART_PATHS.ticketGremlin, 'Ticket Printer Gremlin', 'object-position:center 18%;');
      case 'commuter':
        return img(ART_PATHS.rushedCommuter, 'Rushed Commuter', 'object-position:center 18%;');
      case 'cup':
        return img(ART_PATHS.machine, 'Rogue Grande', 'object-position:center 30%;filter:sepia(0.18) saturate(1.22) brightness(1.06);');
      case 'bean':
        return img(ART_PATHS.ticketGremlin, 'Burnt Espresso Imp', 'object-position:center 16%;filter:hue-rotate(-95deg) saturate(1.5) brightness(0.86) contrast(1.16);');
      case 'stampede':
        return img(ART_PATHS.ticketGremlin, 'Mobile Order Stampede', 'object-position:center 22%;filter:hue-rotate(138deg) saturate(1.32) contrast(1.14);');
      case 'vance':
        return img(ART_PATHS.inquisitor, 'Regional Manager Vance', 'object-position:center 16%;filter:sepia(0.36) hue-rotate(-24deg) saturate(1.18) brightness(1.08);');
      case 'karen':
        return img(ART_PATHS.karen, 'Karen, Sovereign of Complaints', 'object-position:center 16%;');
      case 'machine':
        return img(ART_PATHS.machine, 'Overheated La Marzocco', 'object-position:center 20%;');
      case 'inquisitor':
        return img(ART_PATHS.inquisitor, 'The Decaf Inquisitor', 'object-position:center 16%;');
      case 'baron':
        return img(ART_PATHS.baron, 'Baron Corporate Malfeasance', `object-position:center 14%;${phase >= 3 ? 'filter:saturate(1.45) contrast(1.16);' : phase === 2 ? 'filter:saturate(1.28) contrast(1.08);' : ''}`);
      default:
        return img(ART_PATHS.rushedCommuter, 'Coffeehouse Foe', 'object-position:center 18%;filter:hue-rotate(30deg) saturate(1.15);');
    }
  }
};

/* ============================================================
   3. GAME DATA: HEROES, RELICS, POTIONS, CARDS (95+)
   ============================================================ */
const STATUS_INFO = {
  roast: { label: 'Roast', icon: 'TRAIN', cls: 'pos', desc: 'Adds +{v} damage to Attacks.' },
  precision: { label: 'Precision', icon: '🎯', cls: 'pos', desc: 'Adds +{v} Block gained from cards.' },
  uncaffeinated: { label: 'Uncaff', icon: '😵', cls: 'neg', desc: 'Takes +50% damage from Attacks ({v}t).' },
  decaf: { label: 'Decaf', icon: '💤', cls: 'neg', desc: 'Deals -25% Attack damage ({v}t).' },
  caffeineRush: { label: 'Rush', icon: '⚡', cls: 'pos', desc: '+{v} dmg to Attacks; at 3+ stacks draw +1 card/turn.' },
  scald: { label: 'Scald', icon: '♨️', cls: 'scald', desc: 'Takes {v} damage at start of turn, then -1.' },
  frost: { label: 'Frost', icon: '❄️', cls: 'frost', desc: 'Deals -20% dmg & takes +3 dmg per hit ({v}t).' },
  foam: { label: 'Foam', icon: '🥛', cls: 'pos', desc: 'Retains up to {v} Block at end of turn.' },
  thorns: { label: 'Hot Spill', icon: '🫗', cls: 'pos', desc: 'Deals {v} dmg back when hit by an Attack.' },
  sugarCrash: { label: 'Crash', icon: '🍬', cls: 'neg', desc: 'Takes {v} damage at end of turn, then -1.' },
  plated: { label: 'Armored', icon: 'BLK', cls: 'pos', desc: 'Gains {v} Block at end of turn.' },
  ritual: { label: 'Brewing', icon: 'BREW', cls: 'pos', desc: 'Gains +{v} Roast each turn.' },
  enrage: { label: 'Karen Mode', icon: '📢', cls: 'pos', desc: 'Gains +{v} Roast whenever you play a Skill.' }
};

const RELICS = {
  double_wall: { id: 'double_wall', name: 'Double-Wall Shot Glass', icon: '🥃', rarity: 'Starter', desc: 'Start combat with +1 Espresso Charge. Every 3rd Attack each turn deals +4 dmg.' },
  insulated_tumbler: { id: 'insulated_tumbler', name: 'Insulated Tumbler', icon: '🧊', rarity: 'Starter', desc: 'Retain up to 8 Block at the end of your turn.' },
  golden_shaker: { id: 'golden_shaker', name: 'Golden Shaker', icon: '🍸', rarity: 'Starter', desc: 'Drinks are +30% stronger. Start each Act with a random Drink.' },
  display_tongs: { id: 'display_tongs', name: 'Display Case Tongs', icon: '🥐', rarity: 'Starter', desc: 'Whenever a card is Exhausted, gain 4 Block and deal 3 dmg to a random enemy.' },
  syphon_filter: { id: 'syphon_filter', name: 'Syphon Filter', icon: '', rarity: 'Uncommon', desc: 'Draw 2 extra cards on Turn 1. Playing 2 Skills in a turn grants +1 Roast.' },

  reusable_tumbler: { id: 'reusable_tumbler', name: 'Reusable Tumbler', icon: '🥤', rarity: 'Common', desc: 'Start each combat with +6 Block.' },
  gold_card: { id: 'gold_card', name: 'Starbucks Gold Card', icon: '💳', rarity: 'Uncommon', desc: 'Earn +25% bonus Stars from combats and 10% off at Joel\'s Shop.' },
  broken_blender: { id: 'broken_blender', name: 'Broken Blender', icon: '🌪️', rarity: 'Common', desc: 'On Turn 1 of combat, deal 7 damage to all enemies.' },
  apron_pin: { id: 'apron_pin', name: 'Green Apron Pin', icon: '📍', rarity: 'Common', desc: 'Start each combat with +1 Roast.' },
  receipt_roll: { id: 'receipt_roll', name: 'Infinite Receipt Roll', icon: '🧾', rarity: 'Uncommon', desc: 'Whenever you shuffle your draw pile, gain 5 Block.' },
  tip_jar: { id: 'tip_jar', name: 'Overflowing Tip Jar', icon: '🫙', rarity: 'Common', desc: 'After each combat, heal 5 HP.' },
  french_press: { id: 'french_press', name: 'French Press', icon: '🫖', rarity: 'Uncommon', desc: 'Start each combat with +2 Caffeine Rush.' },
  digital_scale: { id: 'digital_scale', name: 'Precision Scale', icon: '⚖️', rarity: 'Common', desc: 'Start each combat with +1 Precision.' },
  milk_pitcher: { id: 'milk_pitcher', name: 'Steaming Pitcher', icon: '🥛', rarity: 'Uncommon', desc: 'Start each combat with 6 Steamed Foam.' },
  loyalty_stamp: { id: 'loyalty_stamp', name: 'Loyalty Stamp Card', icon: '🎟️', rarity: 'Common', desc: 'Every 4th card you play each combat grants +1 Energy.' },
  barista_whistle: { id: 'barista_whistle', name: 'Barista Whistle', icon: '📣', rarity: 'Uncommon', desc: 'Start each combat by applying 1 Uncaffeinated to all enemies.' },
  espresso_tamper: { id: 'espresso_tamper', name: 'Brass Tamper', icon: '🔨', rarity: 'Uncommon', desc: 'Attacks that cost 2+ deal +5 extra damage.' },
  extra_hot_sleeve: { id: 'extra_hot_sleeve', name: 'Extra-Hot Sleeve', icon: '🧤', rarity: 'Common', desc: 'Start each combat with 2 Hot Spill (thorns).' },
  drive_thru_headset: { id: 'drive_thru_headset', name: 'Drive-Thru Headset', icon: '🎧', rarity: 'Rare', desc: 'Draw +1 card every turn.' },
  golden_portafilter: { id: 'golden_portafilter', name: 'Golden Portafilter', icon: 'VICTORY', rarity: 'Boss', desc: '+1 Max Energy every turn. Gain 1 less card reward choice? No — pure Reserve Power!' },
  reserve_key: { id: 'reserve_key', name: 'Reserve Roastery Key', icon: '🗝️', rarity: 'Rare', desc: 'Gain +1 Drink slot and +15 Max HP on pickup.' },
  caramel_bottle: { id: 'caramel_bottle', name: 'Caramel Drizzle Bottle', icon: '🍯', rarity: 'Uncommon', desc: 'Whenever you play a Power card, heal 6 HP and gain +1 Charge.' },
  oatmilk_carton: { id: 'oatmilk_carton', name: 'Barista Oatmilk', icon: '🌾', rarity: 'Common', desc: 'At the start of Turn 2, gain 10 Block and +1 Precision.' },
  black_card: { id: 'black_card', name: 'Corporate Black Card', icon: '🖤', rarity: 'Rare', desc: 'Voiding a Receipt at Joel\'s Shop is 50% off. Earn +30 Stars after Bosses.' },
  ceramic_mug: { id: 'ceramic_mug', name: 'Been There Mug', icon: '🏺', rarity: 'Common', desc: 'Start each combat with +4 Block and +1 Espresso Charge.' },
  cold_foam_whisk: { id: 'cold_foam_whisk', name: 'Cold Foam Whisk', icon: '🌀', rarity: 'Uncommon', desc: 'Start each combat with +5 Steamed Foam and +1 Precision.' },
  mocha_spoon: { id: 'mocha_spoon', name: 'Silver Mocha Spoon', icon: '🥄', rarity: 'Common', desc: 'On Turn 1, heal 4 HP and gain +1 Caffeine Rush.' },
  nitro_tap: { id: 'nitro_tap', name: 'Reserve Nitro Tap', icon: '🚰', rarity: 'Rare', desc: 'On Turn 1 of each combat, gain +1 Energy.' },
  barista_badge: { id: 'barista_badge', name: 'Shift Lead Badge', icon: '🎖️', rarity: 'Uncommon', desc: 'Start each combat with +1 Roast and +1 Precision.' }
};

const POTIONS = {
  double_espresso: { id: 'double_espresso', name: 'Double Espresso Shot', icon: 'BREW', color: '#4a2e22', desc: 'Gain +2 Energy and draw 1 card.' },
  iced_matcha: { id: 'iced_matcha', name: 'Iced Matcha Latte', icon: '🍵', color: '#27ae60', desc: 'Gain 14 Block and +2 Precision.' },
  caramel_frap: { id: 'caramel_frap', name: 'Caramel Frappuccino', icon: '🥤', color: '#d4ac0d', desc: 'Deal 18 dmg to ALL enemies & apply 2 Scald.' },
  pink_drink: { id: 'pink_drink', name: 'Pink Drink', icon: '💗', color: '#e84393', desc: 'Heal 18 HP.' },
  cold_brew_conc: { id: 'cold_brew_conc', name: 'Cold Brew Concentrate', icon: 'BREW', color: '#1b2631', desc: 'Gain +3 Roast and +2 Caffeine Rush.' },
  java_chip: { id: 'java_chip', name: 'Java Chip Brew', icon: '🍫', color: '#5d4037', desc: 'Deal 28 dmg to target & apply 2 Uncaffeinated.' },
  sweet_cream: { id: 'sweet_cream', name: 'Vanilla Sweet Cream', icon: '🥛', color: '#f2f0eb', desc: 'Gain 8 Steamed Foam and 10 Block.' },
  psl_tonic: { id: 'psl_tonic', name: 'Pumpkin Spice Tonic', icon: '🎃', color: '#d35400', desc: 'Draw 4 cards. Reduce their cost by 1 this turn.' },
  chai_calm: { id: 'chai_calm', name: 'Chai Calm Tea', icon: '🫖', color: '#a0522d', desc: 'Clear your debuffs & apply 2 Decaf to ALL.' },
  dragon_drink: { id: 'dragon_drink', name: 'Mango Dragon Drink', icon: '🐉', color: '#c0392b', desc: 'Gain 3 Charge & deal 10 dmg twice to random.' },
  strawberry_acai: { id: 'strawberry_acai', name: 'Strawberry Açaí Refresher', icon: '🍓', color: '#e74c3c', desc: 'Gain +2 Caffeine Rush, +1 Energy, and draw 2 cards.' },
  london_fog: { id: 'london_fog', name: 'London Fog Latte', icon: '🌫️', color: '#7f8c8d', desc: 'Gain 18 Block and apply 2 Frost to ALL enemies.' }
};

/* Helper to build cards concisely */
function defCard(c) {
  return Object.assign({
    hero: 'shared', rarity: 'Common', type: 'Attack', cost: 1, target: 'enemy', icon: 'BREW',
    exhaust: false, ethereal: false, retain: false, upDesc: null
  }, c);
}

const CARDS = {
  // === STARTER BASICS ===
  strike: defCard({ id: 'strike', name: 'Espresso Shot', hero: 'basic', rarity: 'Starter', type: 'Attack', cost: 1, icon: 'BREW', dmg: 6, up: { dmg: 9 }, desc: d => `Deal ${d.dmg} damage.` }),
  defend: defCard({ id: 'defend', name: 'Napkin Block', hero: 'basic', rarity: 'Starter', type: 'Skill', cost: 1, target: 'self', icon: '', block: 4, up: { block: 7 }, desc: d => `Gain ${d.block} Block.` }),

  // === DAMIEN (Espresso Striker) ===
  ristretto_rush: defCard({ id: 'ristretto_rush', name: 'Ristretto Rush', hero: 'damien', rarity: 'Starter', type: 'Attack', cost: 1, icon: '⚡', dmg: 7, charge: 1, up: { dmg: 10, charge: 2 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.charge} Charge.` }),
  quick_pull: defCard({ id: 'quick_pull', name: 'Quick Pull', hero: 'damien', rarity: 'Starter', type: 'Skill', cost: 0, target: 'self', icon: '⏱️', charge: 1, draw: 1, up: { charge: 2, draw: 1 }, desc: d => `Gain ${d.charge} Charge. Draw ${d.draw}.` }),
  doppio_flurry: defCard({ id: 'doppio_flurry', name: 'Doppio Flurry', hero: 'damien', rarity: 'Common', type: 'Attack', cost: 1, icon: '⚔️', dmg: 4, hits: 2, up: { dmg: 6, hits: 2 }, desc: d => `Deal ${d.dmg} dmg ${d.hits} times.` }),
  combo_pour: defCard({ id: 'combo_pour', name: 'Combo Pour', hero: 'damien', rarity: 'Common', type: 'Attack', cost: 1, icon: '🫗', dmg: 8, comboDmg: 6, up: { dmg: 10, comboDmg: 9 }, desc: d => `Deal ${d.dmg} dmg. Combo (3rd+ card): +${d.comboDmg} dmg.` }),
  cortado_snap: defCard({ id: 'cortado_snap', name: 'Cortado Snap', hero: 'damien', rarity: 'Common', type: 'Attack', cost: 1, icon: '💥', dmg: 7, rush: 1, up: { dmg: 10, rush: 1 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.rush} Caffeine Rush.` }),
  double_shot_dash: defCard({ id: 'double_shot_dash', name: 'Double Shot Dash', hero: 'damien', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🏃', block: 6, charge: 2, up: { block: 9, charge: 2 }, desc: d => `Gain ${d.block} Block and ${d.charge} Charge.` }),
  flat_white_precision: defCard({ id: 'flat_white_precision', name: 'Flat White Focus', hero: 'damien', rarity: 'Uncommon', type: 'Attack', cost: 1, icon: '🎯', dmg: 10, uncaff: 2, up: { dmg: 14, uncaff: 2 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.uncaff} Uncaffeinated.` }),
  triple_pull_volley: defCard({ id: 'triple_pull_volley', name: 'Triple-Pull Volley', hero: 'damien', rarity: 'Uncommon', type: 'Attack', cost: 2, icon: '🏹', dmg: 6, hits: 3, up: { dmg: 8, hits: 3 }, desc: d => `Deal ${d.dmg} dmg ${d.hits} times.` }),
  pull_the_shot: defCard({ id: 'pull_the_shot', name: 'Pull the Shot', hero: 'damien', rarity: 'Uncommon', type: 'Skill', cost: 0, target: 'self', icon: '🔧', energy: 2, exhaust: true, up: { energy: 2, draw: 1 }, desc: d => `Gain ${d.energy} Energy.${d.draw ? ` Draw ${d.draw}.` : ''} Exhaust.` }),
  caffeine_overdrive: defCard({ id: 'caffeine_overdrive', name: 'Caffeine Overdrive', hero: 'damien', rarity: 'Uncommon', type: 'Power', cost: 1, target: 'self', icon: '⚙️', rush: 2, roast: 1, up: { rush: 3, roast: 2 }, desc: d => `Gain ${d.rush} Caffeine Rush & ${d.roast} Roast.` }),
  quad_shot_barrage: defCard({ id: 'quad_shot_barrage', name: 'Quad Shot Barrage', hero: 'damien', rarity: 'Rare', type: 'Attack', cost: 2, icon: 'TRAIN', dmg: 8, hits: 4, exhaust: true, up: { dmg: 10, hits: 4 }, desc: d => `Deal ${d.dmg} dmg ${d.hits} times. Exhaust.` }),
  turbo_extraction: defCard({ id: 'turbo_extraction', name: 'Turbo Extraction', hero: 'damien', rarity: 'Rare', type: 'Attack', cost: 2, target: 'all', icon: '⚡', dmg: 18, charge: 3, up: { dmg: 24, charge: 3 }, desc: d => `Deal ${d.dmg} dmg to ALL. Gain ${d.charge} Charge.` }),
  macchiato_execute: defCard({ id: 'macchiato_execute', name: 'Macchiato Execute', hero: 'damien', rarity: 'Rare', type: 'Attack', cost: 1, icon: '🗡️', dmg: 14, consumeChargeDmg: 6, up: { dmg: 18, consumeChargeDmg: 9 }, desc: d => `Deal ${d.dmg} dmg + ${d.consumeChargeDmg} per Charge (consumes all).` }),
  morning_rush_blitz: defCard({ id: 'morning_rush_blitz', name: 'Morning Rush Blitz', hero: 'damien', rarity: 'Rare', type: 'Power', cost: 2, target: 'self', icon: '🌅', rush: 3, roast: 2, up: { cost: 1, rush: 3, roast: 2 }, desc: d => `Gain ${d.rush} Caffeine Rush & ${d.roast} Roast.` }),

  // === SHON (Cold Brew Tank) ===
  foam_guard: defCard({ id: 'foam_guard', name: 'Foam Guard', hero: 'shon', rarity: 'Starter', type: 'Skill', cost: 1, target: 'self', icon: 'BLK', block: 7, foam: 4, up: { block: 10, foam: 6 }, desc: d => `Gain ${d.block} Block & ${d.foam} Foam.` }),
  tumbler_bash: defCard({ id: 'tumbler_bash', name: 'Tumbler Bash', hero: 'shon', rarity: 'Starter', type: 'Attack', cost: 2, icon: '🔨', dmg: 9, uncaff: 2, up: { dmg: 12, uncaff: 3 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.uncaff} Uncaffeinated.` }),
  cold_brew_wall: defCard({ id: 'cold_brew_wall', name: 'Cold Brew Wall', hero: 'shon', rarity: 'Common', type: 'Skill', cost: 2, target: 'self', icon: '🧱', block: 16, up: { block: 22 }, desc: d => `Gain ${d.block} Block.` }),
  tamping_stance: defCard({ id: 'tamping_stance', name: 'Tamping Stance', hero: 'shon', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🏋️', block: 8, precision: 1, up: { block: 10, precision: 2 }, desc: d => `Gain ${d.block} Block & ${d.precision} Precision.` }),
  thermos_slam: defCard({ id: 'thermos_slam', name: 'Thermos Slam', hero: 'shon', rarity: 'Common', type: 'Attack', cost: 1, icon: 'BLK', dmg: 5, blockAsDmg: true, up: { cost: 0, dmg: 5, blockAsDmg: true }, desc: d => `Deal ${d.dmg} + your current Block as dmg.` }),
  hot_spill: defCard({ id: 'hot_spill', name: 'Hot Spill', hero: 'shon', rarity: 'Common', type: 'Power', cost: 1, target: 'self', icon: '🫗', thorns: 4, block: 5, up: { thorns: 6, block: 7 }, desc: d => `Gain ${d.thorns} Hot Spill & ${d.block} Block.` }),
  panini_press: defCard({ id: 'panini_press', name: 'Panini Press', hero: 'shon', rarity: 'Uncommon', type: 'Attack', cost: 2, icon: '🥪', dmg: 16, decaf: 2, block: 8, up: { dmg: 22, decaf: 2, block: 11 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.decaf} Decaf. Gain ${d.block} Block.` }),
  steel_apron: defCard({ id: 'steel_apron', name: 'Steel Apron', hero: 'shon', rarity: 'Uncommon', type: 'Power', cost: 1, target: 'self', icon: '🦺', plated: 4, up: { plated: 6 }, desc: d => `Gain ${d.plated} Armored (Block every turn).` }),
  heavy_cream_shield: defCard({ id: 'heavy_cream_shield', name: 'Heavy Cream Shield', hero: 'shon', rarity: 'Uncommon', type: 'Skill', cost: 2, target: 'self', icon: '🥛', block: 12, foam: 10, up: { block: 16, foam: 14 }, desc: d => `Gain ${d.block} Block & ${d.foam} Steamed Foam.` }),
  slow_drip_defense: defCard({ id: 'slow_drip_defense', name: 'Slow Drip Defense', hero: 'shon', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '💧', block: 9, draw: 1, up: { block: 12, draw: 2 }, desc: d => `Gain ${d.block} Block. Draw ${d.draw}.` }),
  nitro_bastion: defCard({ id: 'nitro_bastion', name: 'Nitro Bastion', hero: 'shon', rarity: 'Rare', type: 'Skill', cost: 2, target: 'self', icon: '🏰', block: 26, foam: 12, up: { block: 34, foam: 16 }, desc: d => `Gain ${d.block} Block & ${d.foam} Steamed Foam.` }),
  iron_brew: defCard({ id: 'iron_brew', name: 'Iron Brew Counter', hero: 'shon', rarity: 'Rare', type: 'Power', cost: 2, target: 'self', icon: '⚙️', thorns: 7, precision: 2, up: { thorns: 10, precision: 3 }, desc: d => `Gain ${d.thorns} Hot Spill & ${d.precision} Precision.` }),
  barricade_counter: defCard({ id: 'barricade_counter', name: 'Double-Barricade', hero: 'shon', rarity: 'Rare', type: 'Skill', cost: 1, target: 'self', icon: 'BLK', doubleBlock: true, exhaust: true, up: { cost: 0, doubleBlock: true }, desc: d => `Double your current Block. Exhaust.` }),

  // === GWEN (Frappuccino Alchemist) ===
  frost_blend: defCard({ id: 'frost_blend', name: 'Frost Blend', hero: 'gwen', rarity: 'Starter', type: 'Attack', cost: 1, icon: '❄️', dmg: 6, frost: 2, up: { dmg: 9, frost: 3 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.frost} Frost.` }),
  scalding_pour: defCard({ id: 'scalding_pour', name: 'Scalding Pour', hero: 'gwen', rarity: 'Starter', type: 'Skill', cost: 1, icon: '♨️', scald: 4, draw: 1, up: { scald: 6, draw: 1 }, desc: d => `Apply ${d.scald} Scald. Draw ${d.draw}.` }),
  steam_wand_blast: defCard({ id: 'steam_wand_blast', name: 'Steam Wand Blast', hero: 'gwen', rarity: 'Common', type: 'Attack', cost: 1, target: 'all', icon: '💨', dmg: 5, scald: 3, up: { dmg: 7, scald: 5 }, desc: d => `Deal ${d.dmg} dmg & ${d.scald} Scald to ALL.` }),
  ice_cube_volley: defCard({ id: 'ice_cube_volley', name: 'Ice Cube Volley', hero: 'gwen', rarity: 'Common', type: 'Attack', cost: 1, icon: '🧊', dmg: 4, hits: 2, frost: 1, up: { dmg: 5, hits: 2, frost: 2 }, desc: d => `Deal ${d.dmg}x${d.hits} dmg. Apply ${d.frost} Frost.` }),
  chilled_drizzle: defCard({ id: 'chilled_drizzle', name: 'Chilled Drizzle', hero: 'gwen', rarity: 'Common', type: 'Skill', cost: 1, target: 'all', icon: '🌨️', block: 6, frost: 1, up: { block: 9, frost: 2 }, desc: d => `Gain ${d.block} Block. Apply ${d.frost} Frost to ALL.` }),
  syrup_alchemist: defCard({ id: 'syrup_alchemist', name: 'Syrup Alchemist', hero: 'gwen', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: 'BREW', draw: 3, up: { draw: 4 }, desc: d => `Draw ${d.draw} cards.` }),
  blender_vortex: defCard({ id: 'blender_vortex', name: 'Blender Vortex', hero: 'gwen', rarity: 'Uncommon', type: 'Attack', cost: 2, target: 'all', icon: '🌪️', dmg: 12, frost: 2, scald: 3, up: { dmg: 16, frost: 2, scald: 5 }, desc: d => `Deal ${d.dmg} dmg, ${d.frost} Frost & ${d.scald} Scald to ALL.` }),
  thermal_shock: defCard({ id: 'thermal_shock', name: 'Thermal Shock', hero: 'gwen', rarity: 'Uncommon', type: 'Attack', cost: 1, icon: '⚡', dmg: 9, scald: 5, up: { dmg: 13, scald: 7 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.scald} Scald.` }),
  shaker_refill: defCard({ id: 'shaker_refill', name: 'Shaker Refill', hero: 'gwen', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '🍸', block: 8, makePotion: true, exhaust: true, up: { cost: 0, block: 10, makePotion: true }, desc: d => `Gain ${d.block} Block. Brew a random Drink. Exhaust.` }),
  glacial_foam: defCard({ id: 'glacial_foam', name: 'Glacial Cold Foam', hero: 'gwen', rarity: 'Rare', type: 'Power', cost: 1, target: 'self', icon: '❄️', foam: 8, precision: 2, up: { foam: 12, precision: 3 }, desc: d => `Gain ${d.foam} Foam & ${d.precision} Precision.` }),
  boiling_over: defCard({ id: 'boiling_over', name: 'Boiling Over', hero: 'gwen', rarity: 'Rare', type: 'Skill', cost: 2, target: 'all', icon: '🌋', scald: 9, uncaff: 2, up: { scald: 13, uncaff: 2 }, desc: d => `Apply ${d.scald} Scald & ${d.uncaff} Uncaffeinated to ALL.` }),
  elixir_reserve: defCard({ id: 'elixir_reserve', name: 'Elixir of Reserve', hero: 'gwen', rarity: 'Rare', type: 'Skill', cost: 1, target: 'self', icon: '💎', heal: 8, energy: 2, exhaust: true, up: { heal: 12, energy: 2 }, desc: d => `Heal ${d.heal} HP. Gain ${d.energy} Energy. Exhaust.` }),

  // === DUY (Bakery Tactician) ===
  crumb_toss: defCard({ id: 'crumb_toss', name: 'Crumb Toss', hero: 'duy', rarity: 'Starter', type: 'Attack', cost: 0, icon: '🥐', dmg: 4, exhaust: true, up: { dmg: 7 }, desc: d => `Deal ${d.dmg} dmg. Exhaust.` }),
  bake_fresh: defCard({ id: 'bake_fresh', name: 'Bake Fresh', hero: 'duy', rarity: 'Starter', type: 'Skill', cost: 1, target: 'self', icon: '🧁', block: 5, makeCrumbs: 2, up: { block: 8, makeCrumbs: 2 }, desc: d => `Gain ${d.block} Block. Add ${d.makeCrumbs} Cake Pops to hand.` }),
  cake_pop_token: defCard({ id: 'cake_pop_token', name: 'Mini Cake Pop', hero: 'token', rarity: 'Common', type: 'Attack', cost: 0, icon: '🍭', dmg: 5, exhaust: true, up: { dmg: 8 }, desc: d => `Deal ${d.dmg} dmg. Exhaust.` }),
  sprinkle_storm: defCard({ id: 'sprinkle_storm', name: 'Sprinkle Storm', hero: 'duy', rarity: 'Common', type: 'Attack', cost: 1, target: 'all', icon: '✨', dmg: 5, hits: 2, up: { dmg: 7, hits: 2 }, desc: d => `Deal ${d.dmg}x${d.hits} dmg to ALL.` }),
  clear_the_case: defCard({ id: 'clear_the_case', name: 'Clear the Case', hero: 'duy', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🧹', block: 6, makeCrumbs: 2, exhaust: true, up: { block: 9, makeCrumbs: 3 }, desc: d => `Gain ${d.block} Block. Add ${d.makeCrumbs} Cake Pops. Exhaust.` }),
  sugar_rush: defCard({ id: 'sugar_rush', name: 'Sugar Rush', hero: 'duy', rarity: 'Common', type: 'Skill', cost: 0, target: 'self', icon: '🍬', energy: 1, draw: 2, crash: 2, up: { energy: 2, draw: 2, crash: 2 }, desc: d => `Gain ${d.energy} Energy, draw ${d.draw}. Take ${d.crash} Crash.` }),
  cinnamon_twist: defCard({ id: 'cinnamon_twist', name: 'Cinnamon Twist', hero: 'duy', rarity: 'Uncommon', type: 'Attack', cost: 1, icon: '🌀', dmg: 8, block: 5, charge: 1, up: { dmg: 11, block: 7, charge: 1 }, desc: d => `Deal ${d.dmg} dmg, ${d.block} Block, +${d.charge} Charge.` }),
  box_of_dozens: defCard({ id: 'box_of_dozens', name: 'Box of Dozens', hero: 'duy', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '📦', makeCrumbs: 3, exhaust: true, up: { cost: 0, makeCrumbs: 3 }, desc: d => `Add ${d.makeCrumbs} Cake Pops to your hand. Exhaust.` }),
  trash_receipt: defCard({ id: 'trash_receipt', name: 'Trash the Receipt', hero: 'duy', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '🗑️', block: 12, draw: 1, exhaust: true, up: { block: 16, draw: 2 }, desc: d => `Gain ${d.block} Block. Draw ${d.draw}. Exhaust.` }),
  warm_the_oven: defCard({ id: 'warm_the_oven', name: 'Warm the Oven', hero: 'duy', rarity: 'Uncommon', type: 'Power', cost: 1, target: 'self', icon: 'TRAIN', roast: 2, scaldSelfOff: true, up: { roast: 3 }, desc: d => `Gain ${d.roast} Roast.` }),
  end_of_day_liq: defCard({ id: 'end_of_day_liq', name: 'End-of-Day Sale', hero: 'duy', rarity: 'Rare', type: 'Attack', cost: 2, target: 'all', icon: '🏷️', dmg: 20, makeCrumbs: 3, exhaust: true, up: { dmg: 26, makeCrumbs: 4 }, desc: d => `Deal ${d.dmg} dmg to ALL. Add ${d.makeCrumbs} Cake Pops. Exhaust.` }),
  glazed_over: defCard({ id: 'glazed_over', name: 'Glazed Over', hero: 'duy', rarity: 'Rare', type: 'Skill', cost: 1, target: 'all', icon: '🍩', decaf: 2, uncaff: 2, exhaust: true, up: { cost: 0, decaf: 2, uncaff: 2 }, desc: d => `Apply ${d.decaf} Decaf & ${d.uncaff} Uncaffeinated to ALL. Exhaust.` }),


  // === EXTRA SHARED STARBUCKS MENU (Refreshers, Sandwiches, Bakery) ===
  pineapple_refresher: defCard({ id: 'pineapple_refresher', name: 'Pineapple Passionfruit', rarity: 'Common', type: 'Attack', cost: 1, icon: '🍍', dmg: 8, rush: 1, draw: 1, up: { dmg: 11, rush: 1, draw: 1 }, desc: d => `Deal ${d.dmg} dmg. +${d.rush} Rush. Draw ${d.draw}.` }),
  paradise_drink: defCard({ id: 'paradise_drink', name: 'Paradise Drink', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '🏝️', block: 8, heal: 5, up: { block: 12, heal: 7 }, desc: d => `Gain ${d.block} Block. Heal ${d.heal} HP.` }),
  dragonfruit_refresher: defCard({ id: 'dragonfruit_refresher', name: 'Dragonfruit Refresher', rarity: 'Uncommon', type: 'Attack', cost: 1, target: 'all', icon: '🐉', dmg: 9, uncaff: 1, up: { dmg: 13, uncaff: 2 }, desc: d => `Deal ${d.dmg} dmg & ${d.uncaff} Uncaffeinated to ALL.` }),
  spinach_feta_wrap: defCard({ id: 'spinach_feta_wrap', name: 'Spinach Feta Wrap', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🌯', block: 10, cleanse: true, up: { block: 14, cleanse: true }, desc: d => `Gain ${d.block} Block. Clear Weak/Vulnerable.` }),
  sausage_cheddar: defCard({ id: 'sausage_cheddar', name: 'Sausage & Cheddar', rarity: 'Common', type: 'Attack', cost: 1, icon: '🍳', dmg: 10, block: 4, up: { dmg: 14, block: 6 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.block} Block.` }),
  turkey_pesto: defCard({ id: 'turkey_pesto', name: 'Turkey Pesto Panini', rarity: 'Uncommon', type: 'Attack', cost: 2, icon: '🦃', dmg: 16, decaf: 2, up: { dmg: 22, decaf: 2 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.decaf} Decaf.` }),
  chocolate_croissant: defCard({ id: 'chocolate_croissant', name: 'Chocolate Croissant', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🥐', block: 7, charge: 2, up: { block: 10, charge: 2 }, desc: d => `Gain ${d.block} Block & ${d.charge} Charge.` }),
  cheese_danish: defCard({ id: 'cheese_danish', name: 'Cheese Danish', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🧁', block: 8, heal: 4, exhaust: true, up: { block: 12, heal: 6 }, desc: d => `Gain ${d.block} Block. Heal ${d.heal} HP. Exhaust.` }),
  blueberry_muffin: defCard({ id: 'blueberry_muffin', name: 'Blueberry Muffin', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🫐', block: 6, draw: 2, up: { block: 9, draw: 2 }, desc: d => `Gain ${d.block} Block. Draw ${d.draw}.` }),
  lavender_cold_foam: defCard({ id: 'lavender_cold_foam', name: 'Lavender Oatmilk Chill', rarity: 'Rare', type: 'Skill', cost: 1, target: 'all', icon: '💜', foam: 10, frost: 2, up: { foam: 14, frost: 3 }, desc: d => `Gain ${d.foam} Foam. Apply ${d.frost} Frost to ALL.` }),
  oleato_latte: defCard({ id: 'oleato_latte', name: 'Oleato Golden Foam', rarity: 'Rare', type: 'Power', cost: 1, target: 'self', icon: '🫒', plated: 5, rush: 2, up: { plated: 7, rush: 3 }, desc: d => `Gain ${d.plated} Armored & ${d.rush} Caffeine Rush.` }),
  iced_shaken_espresso: defCard({ id: 'iced_shaken_espresso', name: 'Iced Shaken Espresso', rarity: 'Common', type: 'Attack', cost: 1, icon: '🧊', dmg: 6, hits: 2, up: { dmg: 8, hits: 2 }, desc: d => `Deal ${d.dmg} dmg ${d.hits} times.` }),

  // === SHARED REAL STARBUCKS MENU CARDS ===
  // Paninis & Sandwiches
  caprese_panini: defCard({ id: 'caprese_panini', name: 'Chicken Caprese Panini', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🥪', block: 9, heal: 3, up: { block: 12, heal: 4 }, desc: d => `Gain ${d.block} Block. Heal ${d.heal} HP.` }),
  tomato_mozz_panini: defCard({ id: 'tomato_mozz_panini', name: 'Tomato & Mozz Panini', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🍅', block: 8, foam: 4, up: { block: 11, foam: 6 }, desc: d => `Gain ${d.block} Block & ${d.foam} Foam.` }),
  ham_swiss_panini: defCard({ id: 'ham_swiss_panini', name: 'Ham & Swiss Panini', rarity: 'Uncommon', type: 'Attack', cost: 2, icon: '🧀', dmg: 14, block: 10, up: { dmg: 18, block: 13 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.block} Block.` }),
  double_smoked_bacon: defCard({ id: 'double_smoked_bacon', name: 'Double-Smoked Bacon', rarity: 'Uncommon', type: 'Power', cost: 1, target: 'self', icon: '🥓', roast: 2, block: 6, up: { roast: 3, block: 8 }, desc: d => `Gain ${d.roast} Roast & ${d.block} Block.` }),
  egg_bites: defCard({ id: 'egg_bites', name: 'Sous Vide Egg Bites', rarity: 'Common', type: 'Skill', cost: 0, target: 'self', icon: '🍳', block: 4, draw: 1, up: { block: 7, draw: 1 }, desc: d => `Gain ${d.block} Block. Draw ${d.draw}.` }),

  // Frappuccinos
  caramel_frap: defCard({ id: 'caramel_frap', name: 'Caramel Frappuccino', rarity: 'Common', type: 'Attack', cost: 1, icon: '🥤', dmg: 10, rush: 1, up: { dmg: 14, rush: 1 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.rush} Caffeine Rush.` }),
  mocha_cookie: defCard({ id: 'mocha_cookie', name: 'Mocha Cookie Crumble', rarity: 'Uncommon', type: 'Attack', cost: 2, icon: '🍪', dmg: 11, hits: 2, up: { dmg: 14, hits: 2 }, desc: d => `Deal ${d.dmg} dmg ${d.hits} times.` }),
  java_chip: defCard({ id: 'java_chip', name: 'Java Chip Frappuccino', rarity: 'Common', type: 'Attack', cost: 1, icon: '🍫', dmg: 8, scald: 2, up: { dmg: 11, scald: 4 }, desc: d => `Deal ${d.dmg} dmg. Apply ${d.scald} Scald.` }),
  matcha_creme: defCard({ id: 'matcha_creme', name: 'Matcha Crème Frap', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '🍵', block: 10, precision: 1, up: { block: 13, precision: 2 }, desc: d => `Gain ${d.block} Block & ${d.precision} Precision.` }),
  strawberry_creme: defCard({ id: 'strawberry_creme', name: 'Strawberry Crème Frap', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🍓', heal: 6, block: 5, exhaust: true, up: { heal: 9, block: 7 }, desc: d => `Heal ${d.heal} HP. Gain ${d.block} Block. Exhaust.` }),

  // Hot & Iced Drinks
  blonde_vanilla: defCard({ id: 'blonde_vanilla', name: 'Blonde Vanilla Latte', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: 'BREW', draw: 2, charge: 1, up: { draw: 3, charge: 1 }, desc: d => `Draw ${d.draw}. Gain ${d.charge} Charge.` }),
  nitro_cold_brew: defCard({ id: 'nitro_cold_brew', name: 'Nitro Cold Brew', rarity: 'Rare', type: 'Skill', cost: 0, target: 'self', icon: '🍺', energy: 2, draw: 2, exhaust: true, up: { energy: 2, draw: 3 }, desc: d => `Gain ${d.energy} Energy, draw ${d.draw}. Exhaust.` }),
  brown_sugar_oat: defCard({ id: 'brown_sugar_oat', name: 'Brown Sugar Shaken', rarity: 'Uncommon', type: 'Attack', cost: 1, icon: '🧊', dmg: 7, hits: 2, rush: 1, up: { dmg: 9, hits: 2, rush: 1 }, desc: d => `Deal ${d.dmg}x${d.hits} dmg. +${d.rush} Caffeine Rush.` }),
  pink_drink_card: defCard({ id: 'pink_drink_card', name: 'Pink Drink', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', icon: '💗', heal: 10, exhaust: true, up: { cost: 0, heal: 12 }, desc: d => `Heal ${d.heal} HP. Exhaust.` }),
  chai_tea_latte: defCard({ id: 'chai_tea_latte', name: 'Chai Tea Latte', rarity: 'Common', type: 'Skill', cost: 1, target: 'all', icon: '🫖', decaf: 2, block: 6, up: { decaf: 2, block: 9 }, desc: d => `Apply ${d.decaf} Decaf to ALL. Gain ${d.block} Block.` }),
  caramel_macchiato: defCard({ id: 'caramel_macchiato', name: 'Caramel Macchiato', rarity: 'Common', type: 'Attack', cost: 1, icon: '🍮', dmg: 9, charge: 1, up: { dmg: 13, charge: 1 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.charge} Charge.` }),
  espresso_con_panna: defCard({ id: 'espresso_con_panna', name: 'Espresso Con Panna', rarity: 'Common', type: 'Attack', cost: 0, icon: 'BREW', dmg: 5, rush: 1, up: { dmg: 8, rush: 1 }, desc: d => `Deal ${d.dmg} dmg. Gain ${d.rush} Caffeine Rush.` }),

  // Bakery & Extras
  birthday_cake_pop: defCard({ id: 'birthday_cake_pop', name: 'Birthday Cake Pop', rarity: 'Common', type: 'Attack', cost: 0, icon: '🍭', dmg: 6, draw: 1, exhaust: true, up: { dmg: 9, draw: 1 }, desc: d => `Deal ${d.dmg} dmg. Draw ${d.draw}. Exhaust.` }),
  butter_croissant: defCard({ id: 'butter_croissant', name: 'Butter Croissant', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🥐', block: 8, exhaust: false, up: { block: 12 }, desc: d => `Gain ${d.block} Block.` }),
  lemon_loaf: defCard({ id: 'lemon_loaf', name: 'Iced Lemon Loaf', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🍋', block: 6, cleanse: true, up: { block: 10, cleanse: true }, desc: d => `Gain ${d.block} Block. Clear Weak/Vulnerable.` }),
  almond_croissant: defCard({ id: 'almond_croissant', name: 'Almond Croissant', rarity: 'Uncommon', type: 'Power', cost: 1, target: 'self', icon: '🥖', precision: 2, up: { precision: 3 }, desc: d => `Gain ${d.precision} Precision.` }),
  pumpkin_spice: defCard({ id: 'pumpkin_spice', name: 'Pumpkin Spice Syrup', rarity: 'Rare', type: 'Power', cost: 1, target: 'self', icon: '🎃', roast: 2, rush: 2, up: { roast: 3, rush: 3 }, desc: d => `Gain ${d.roast} Roast & ${d.rush} Caffeine Rush.` }),
  oatmilk_splash: defCard({ id: 'oatmilk_splash', name: 'Oatmilk Splash', rarity: 'Common', type: 'Skill', cost: 0, target: 'self', icon: '🌾', block: 5, up: { block: 8 }, desc: d => `Gain ${d.block} Block.` }),
  whipped_cream_shield: defCard({ id: 'whipped_cream_shield', name: 'Whipped Cream Shield', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', icon: '🍦', block: 9, foam: 5, up: { block: 12, foam: 8 }, desc: d => `Gain ${d.block} Block & ${d.foam} Foam.` }),
  extra_shot: defCard({ id: 'extra_shot', name: 'Extra Shot', rarity: 'Uncommon', type: 'Skill', cost: 0, target: 'self', icon: '➕', energy: 1, charge: 2, exhaust: true, up: { energy: 1, charge: 3 }, desc: d => `Gain ${d.energy} Energy & ${d.charge} Charge. Exhaust.` }),


  // === V4 HIGH-ENERGY (2-5 COST) & HEARTHSTONE MECHANIC CARDS ===
  creamy_blessing: defCard({ id: 'creamy_blessing', name: 'Creamy Divine Blessing', rarity: 'Common', type: 'Skill', cost: 1, target: 'self', block: 8, divineShield: true, up: { block: 12, divineShield: true }, desc: d => `<span class="kw-tag divine">Divine Shield</span> Gain ${d.block} Block.` }),
  mystery_tasting: defCard({ id: 'mystery_tasting', name: 'Mystery Tasting Menu', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', discover: 'menu', up: { cost: 0, discover: 'menu' }, desc: () => `<span class="kw-tag discover">Discover</span> Pick 1 of 3 Menu cards to add to hand.` }),
  secret_decaf_trap: defCard({ id: 'secret_decaf_trap', name: 'Secret: Decaf Trap', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', secret: 'decaf_trap', up: { cost: 0, secret: 'decaf_trap' }, desc: () => `<span class="kw-tag secret">Secret</span> When hit, cut dmg in half & apply 2 Decaf.` }),
  secret_hot_splash: defCard({ id: 'secret_hot_splash', name: 'Secret: Hot Splash', rarity: 'Uncommon', type: 'Skill', cost: 1, target: 'self', secret: 'hot_splash', up: { cost: 0, secret: 'hot_splash' }, desc: () => `<span class="kw-tag secret">Secret</span> When hit, deal 14 dmg & 3 Scald back.` }),
  secret_tip_ward: defCard({ id: 'secret_tip_ward', name: 'Secret: Tip Jar Ward', rarity: 'Uncommon', type: 'Skill', cost: 2, target: 'self', secret: 'tip_ward', up: { cost: 1, secret: 'tip_ward' }, desc: () => `<span class="kw-tag secret">Secret</span> When hit, gain 14 Block & Divine Shield.` }),
  junior_barista: defCard({ id: 'junior_barista', name: 'Summon Junior Barista', rarity: 'Uncommon', type: 'Skill', cost: 2, target: 'self', summon: { name: 'Junior Barista', hp: 18, atk: 6, taunt: false }, up: { summon: { name: 'Senior Barista', hp: 24, atk: 9, taunt: false } }, desc: d => `<span class="kw-tag">Battlecry</span> Summon ${d.summon.name} (${d.summon.hp} HP, ${d.summon.atk} dmg/turn).` }),
  matcha_grove_tempest: defCard({ id: 'matcha_grove_tempest', name: 'Matcha Grove Tempest', rarity: 'Rare', type: 'Skill', cost: 3, target: 'all', block: 16, frost: 2, discover: 'drink', up: { block: 22, frost: 3, discover: 'drink' }, desc: d => `<span class="kw-tag discover">Discover</span> Gain ${d.block} Block, ${d.frost} Frost to ALL, Discover a Drink.` }),
  divine_foam_sanctuary: defCard({ id: 'divine_foam_sanctuary', name: 'Divine Foam Sanctuary', rarity: 'Rare', type: 'Skill', cost: 3, target: 'self', block: 20, divineShield: true, summon: { name: 'Foam Sentinel', hp: 22, atk: 0, taunt: true }, up: { block: 26, divineShield: true, summon: { name: 'Foam Sentinel', hp: 30, atk: 4, taunt: true } }, desc: d => `<span class="kw-tag divine">Divine Shield</span> <span class="kw-tag taunt">Taunt</span> ${d.block} Block + Summon Sentinel.` }),
  grand_roaster_decree: defCard({ id: 'grand_roaster_decree', name: 'Grand Roaster Decree', rarity: 'Rare', type: 'Attack', cost: 3, target: 'all', dmg: 22, scald: 2, up: { dmg: 28, scald: 4 }, desc: d => `<span class="kw-tag">Battlecry</span> Deal ${d.dmg} dmg & ${d.scald} Scald to ALL.` }),
  espresso_excalibur: defCard({ id: 'espresso_excalibur', name: 'Espresso Excalibur', rarity: 'Rare', type: 'Attack', cost: 4, icon: '', dmg: 32, comboDmg: 14, lifesteal: true, up: { dmg: 40, comboDmg: 18, lifesteal: true }, desc: d => `<span class="kw-tag lifesteal">Lifesteal</span> Deal ${d.dmg} dmg. Combo: +${d.comboDmg} dmg.` }),
  croissant_hundred_storm: defCard({ id: 'croissant_hundred_storm', name: 'Croissant Storm', rarity: 'Rare', type: 'Attack', cost: 4, target: 'all', dmg: 10, hits: 4, exhaust: true, up: { dmg: 13, hits: 4 }, desc: d => `<span class="kw-tag">Battlecry</span> Deal ${d.dmg}x${d.hits} dmg to ALL. Exhaust.` }),
  reserve_guardian_golem: defCard({ id: 'reserve_guardian_golem', name: 'Reserve Guardian Golem', rarity: 'Rare', type: 'Skill', cost: 4, target: 'self', divineShield: true, summon: { name: 'Croissant Golem', hp: 36, atk: 8, taunt: true }, up: { divineShield: true, summon: { name: 'Croissant Golem', hp: 46, atk: 11, taunt: true } }, desc: d => `<span class="kw-tag taunt">Taunt</span> <span class="kw-tag divine">Divine Shield</span> Summon ${d.summon.hp} HP Golem (${d.summon.atk} atk).` }),
  sirens_cataclysm: defCard({ id: 'sirens_cataclysm', name: 'Siren Cataclysm', rarity: 'Rare', type: 'Attack', cost: 5, target: 'all', dmg: 46, uncaff: 3, scald: 3, lifesteal: true, exhaust: true, up: { dmg: 58, uncaff: 3, scald: 4, lifesteal: true }, desc: d => `<span class="kw-tag lifesteal">Lifesteal</span> Deal ${d.dmg} dmg, ${d.uncaff} Uncaff & ${d.scald} Scald to ALL. Exhaust.` }),
  apex_citadel_fortress: defCard({ id: 'apex_citadel_fortress', name: 'Apex Citadel Fortress', rarity: 'Rare', type: 'Skill', cost: 5, target: 'self', block: 40, foam: 12, divineShield: true, summon: { name: 'Espresso Totem', hp: 26, atk: 10, taunt: true }, up: { block: 50, foam: 16, divineShield: true, summon: { name: 'Espresso Totem', hp: 34, atk: 13, taunt: true } }, desc: d => `<span class="kw-tag divine">Divine Shield</span> <span class="kw-tag taunt">Taunt</span> ${d.block} Block, ${d.foam} Foam + Totem.` }),

  // === STATUS / CURSES ===
  decaf_slump: defCard({ id: 'decaf_slump', name: 'Decaf Slump', rarity: 'Starter', type: 'Status', cost: 1, target: 'self', icon: '😴', exhaust: true, desc: () => 'Unplayable mood. Spend 1 Energy to Exhaust.' }),
  burnt_grounds: defCard({ id: 'burnt_grounds', name: 'Burnt Grounds', rarity: 'Starter', type: 'Status', cost: -1, target: 'self', icon: '🪨', unplayable: true, desc: () => 'Unplayable. Clogs your hand.' }),
  spilled_milk: defCard({ id: 'spilled_milk', name: 'Spilled Milk', rarity: 'Starter', type: 'Status', cost: 1, target: 'self', icon: '🫗', exhaust: true, desc: () => '1 Energy to clean up (Exhaust).' })
};

function getCardData(cardObj) {
  const base = CARDS[cardObj.id] || CARDS.strike;
  const merged = Object.assign({}, base, cardObj.upgraded && base.up ? base.up : {});
  merged.upgraded = !!cardObj.upgraded;
  merged.uid = cardObj.uid;
  merged.costOverride = cardObj.costOverride;
  merged.effCost = cardObj.costOverride !== undefined ? cardObj.costOverride : merged.cost;
  merged.displayName = base.name + (merged.upgraded ? '+' : '');
  return merged;
}

function makeCard(id, upgraded = false) {
  return { id, upgraded, uid: 'c_' + Math.random().toString(36).slice(2, 9) };
}

const HEROES = [
  {
    id: 'damien', name: 'Damien', title: 'The Espresso Striker', maxHp: 74, stars: 90, relic: 'double_wall',
    desc: 'High-tempo attacks, Caffeine Rush scaling, and Espresso Charge combos.',
    starter: ['strike', 'strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'ristretto_rush', 'quick_pull']
  },
  {
    id: 'shon', name: 'Shon', title: 'The Cold Brew Tank', maxHp: 84, stars: 90, relic: 'insulated_tumbler',
    desc: 'Block-stacking, Steamed Foam retain, Panini power scaling, and Hot Spill.',
    starter: ['strike', 'strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'foam_guard', 'tumbler_bash']
  },
  {
    id: 'gwen', name: 'Gwen', title: 'The Frappuccino Alchemist', maxHp: 66, stars: 105, relic: 'golden_shaker',
    desc: 'Frost & Scald debuffs, Drink/Potion synergy, and smooth deck cycling.',
    starter: ['strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'frost_blend', 'scalding_pour', 'egg_bites']
  },
  {
    id: 'duy', name: 'Duy', title: 'The Bakery Tactician', maxHp: 68, stars: 95, relic: 'display_tongs',
    desc: 'Exhaust synergies, Sugar Rush tempo, and Cake Pop barrage generation.',
    starter: ['strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'crumb_toss', 'bake_fresh', 'butter_croissant']
  }
];

/* ============================================================
   4. ENEMIES & 4-ACT CAMPAIGN
   ============================================================ */
const ACTS = [
  { id: 1, name: 'The Morning Rush', subtitle: 'Suburban Drive-Thru', floors: 13, bossPool: ['karen', 'karen', 'stampede'] },
  { id: 2, name: 'The Midday Grind', subtitle: 'Downtown Flagship', floors: 13, bossPool: ['machine', 'machine', 'vance'] },
  { id: 3, name: 'The Reserve Roastery', subtitle: 'Night Shift Vault', floors: 13, bossPool: ['inquisitor'] },
  { id: 4, name: 'The Burnt Bean Citadel', subtitle: 'Final Floor', floors: 5, bossPool: ['baron'] }
];

function createEnemy(templateId, actScale = 1, shift = 0) {
  const hpMult = (1 + shift * 0.11) * actScale * 1.15;
  const dmgMult = 1.18 + shift * 0.09;
  const defs = {
    commuter: { name: 'Rushed Commuter', kind: 'commuter', hp: 38, moves: [
      { type: 'attack', dmg: 8 }, { type: 'attack', dmg: 5, hits: 2 }, { type: 'buff', roast: 2, block: 6 }
    ]},
    angry_cup: { name: 'Misspelled Cup', kind: 'cup', hp: 28, moves: [
      { type: 'attack', dmg: 6 }, { type: 'debuff', uncaff: 1, status: 'decaf_slump' }, { type: 'block', block: 9 }
    ]},
    printer_gremlin: { name: 'Ticket Printer Gremlin', kind: 'printer', hp: 32, moves: [
      { type: 'debuff', status: 'burnt_grounds', dmg: 5 }, { type: 'attack', dmg: 7 }, { type: 'buff', block: 8, roast: 1 }
    ]},
    bean_brute: { name: 'Dark Roast Brute', kind: 'bean', hp: 52, moves: [
      { type: 'attack', dmg: 12 }, { type: 'block', block: 12 }, { type: 'attack', dmg: 6, hits: 2 }
    ]},
    // Elites
    drive_thru_van: { name: '12-Drink Minivan', kind: 'commuter', hp: 82, elite: true, moves: [
      { type: 'attack', dmg: 9, hits: 2 }, { type: 'buff', roast: 3, block: 12 }, { type: 'debuff', decaf: 2, status: 'spilled_milk' }
    ]},
    rogue_blender: { name: 'Unplugged Vitamix', kind: 'machine', hp: 88, elite: true, moves: [
      { type: 'attack', dmg: 14 }, { type: 'attack', dmg: 5, hits: 3 }, { type: 'block', block: 16, roast: 2 }
    ]},
    inspector_k: { name: 'Health Inspector', kind: 'vance', hp: 108, elite: true, moves: [
      { type: 'debuff', uncaff: 2, decaf: 2 }, { type: 'attack', dmg: 16 }, { type: 'buff', plated: 6, roast: 2 }
    ]},
    burnt_knight: { name: 'Citadel Roast Guard', kind: 'inquisitor', hp: 138, elite: true, moves: [
      { type: 'attack', dmg: 18 }, { type: 'attack', dmg: 8, hits: 3 }, { type: 'buff', roast: 3, block: 18 }
    ]},
    // Act 1 Bosses
    stampede: { name: '7:59 AM Mobile Stampede', kind: 'stampede', hp: 155, boss: true, moves: [
      { type: 'debuff', status: 'burnt_grounds', block: 12 },
      { type: 'attack', dmg: 7, hits: 3 },
      { type: 'buff', roast: 3, block: 14 },
      { type: 'attack', dmg: 20 }
    ]},
    karen: { name: 'Karen, Sovereign of Complaints', kind: 'karen', hp: 148, boss: true, startStatus: { enrage: 2 }, moves: [
      { type: 'debuff', uncaff: 2, dmg: 10 },
      { type: 'attack', dmg: 16 },
      { type: 'buff', block: 14, roast: 2 },
      { type: 'attack', dmg: 8, hits: 2 }
    ]},
    // Act 2 Bosses
    machine: { name: 'Overheated La Marzocco', kind: 'machine', hp: 215, boss: true, startStatus: { thorns: 3 }, moves: [
      { type: 'attack', dmg: 10, hits: 2 },
      { type: 'debuff', status: 'burnt_grounds', scaldSelf: 0, dmg: 12 },
      { type: 'buff', roast: 3, block: 18 },
      { type: 'attack', dmg: 26 }
    ]},
    vance: { name: 'Regional Manager Vance', kind: 'vance', hp: 205, boss: true, startStatus: { plated: 6 }, moves: [
      { type: 'debuff', decaf: 2, status: 'decaf_slump' },
      { type: 'attack', dmg: 18 },
      { type: 'buff', roast: 3, block: 16 },
      { type: 'attack', dmg: 9, hits: 3 }
    ]},
    // Act 3 Boss
    inquisitor: { name: 'The Decaf Inquisitor', kind: 'inquisitor', hp: 270, boss: true, startStatus: { ritual: 2 }, moves: [
      { type: 'debuff', decaf: 2, uncaff: 1, dmg: 14 },
      { type: 'attack', dmg: 12, hits: 2 },
      { type: 'buff', block: 22, roast: 2 },
      { type: 'attack', dmg: 30 }
    ]},
    // Act 4 Ultimate Evil Final Boss (3-Phase!)
    baron: { name: 'Baron Corporate Malfeasance', kind: 'baron', hp: 360, boss: true, isFinal: true, phase: 1, startStatus: { plated: 8 }, moves: [
      { type: 'attack', dmg: 16 },
      { type: 'debuff', status: 'burnt_grounds', dmg: 12 },
      { type: 'buff', roast: 3, block: 22 },
      { type: 'attack', dmg: 9, hits: 3 }
    ]},
    minion_cup: { name: 'Burnt Espresso Imp', kind: 'cup', hp: 36, moves: [
      { type: 'attack', dmg: 9 }, { type: 'debuff', status: 'decaf_slump' }
    ]}
  };

  const base = defs[templateId] || defs.commuter;
  const maxHp = Math.round(base.hp * hpMult);
  return {
    id: templateId,
    uid: 'e_' + Math.random().toString(36).slice(2, 9),
    name: base.name,
    kind: base.kind,
    hp: maxHp,
    maxHp,
    block: 0,
    elite: !!base.elite,
    boss: !!base.boss,
    isFinal: !!base.isFinal,
    phase: base.phase || 1,
    dead: false,
    moves: base.moves.map(m => Object.assign({}, m, m.dmg ? { dmg: Math.max(1, Math.round(m.dmg * dmgMult)) } : {})),
    moveIdx: 0,
    intent: null,
    status: Object.assign({}, base.startStatus || {})
  };
}

function getEncounterForAct(act, type, shift) {
  const scale = act === 1 ? 1.0 : act === 2 ? 1.38 : act === 3 ? 1.72 : 2.05;
  if (type === 'boss') {
    const pool = ACTS[act - 1].bossPool;
    const bossId = pool[Math.floor(Math.random() * pool.length)];
    return [createEnemy(bossId, 1, shift)];
  }
  if (type === 'elite') {
    const elites = { 1: 'drive_thru_van', 2: 'rogue_blender', 3: 'inspector_k', 4: 'burnt_knight' };
    return [createEnemy(elites[act] || 'drive_thru_van', 1, shift)];
  }
  const pools = {
    1: [['commuter', 'angry_cup'], ['angry_cup', 'angry_cup'], ['printer_gremlin', 'commuter'], ['bean_brute']],
    2: [['bean_brute', 'printer_gremlin'], ['commuter', 'commuter', 'angry_cup'], ['bean_brute', 'angry_cup']],
    3: [['bean_brute', 'bean_brute'], ['printer_gremlin', 'bean_brute', 'angry_cup'], ['commuter', 'printer_gremlin', 'bean_brute']],
    4: [['burnt_knight']]
  };
  const choices = pools[act] || pools[1];
  const pick = choices[Math.floor(Math.random() * choices.length)];
  return pick.map(id => createEnemy(id, scale, shift));
}

/* ============================================================
   5. MYSTERY EVENTS (12 branching encounters)
   ============================================================ */
const EVENTS = [
  {
    title: 'The Dropped Tray',
    text: 'A rookie barista trips and sends a tray of hot Caramel Macchiatos flying toward the espresso bar. You have half a second to react.',
    choices: [
      { label: 'Dive and catch the tray', sub: 'Gain a random Drink Potion & 35 Stars. Lose 9 HP.', act: () => { changeHp(-9); addStars(35); giveRandomPotion(); return 'You saved two drinks and earned a massive tip! (-9 HP, +35 Stars, +1 Drink)'; } },
      { label: 'Step back calmly', sub: 'Gain 10 Block? No — receive a Spilled Milk card & 60 Stars.', act: () => { addCardToDeck('spilled_milk'); addStars(60); return 'Corporate credited your "hazard pay" (+60 Stars, +Spilled Milk).'; } },
      { label: 'Help clean up together', sub: 'Heal 10 HP.', act: () => { changeHp(10); return 'Kindness boosts morale! (+10 HP)'; } }
    ]
  },
  {
    title: 'Broken Espresso Machine',
    text: 'The main La Marzocco is hissing violently and throwing sparks. A shiny brass gasket is rattling loose inside.',
    choices: [
      { label: 'Kick it firmly', sub: 'Upgrade a random card in your deck. 35% chance to take 12 dmg.', act: () => { upgradeRandomCard(); if (Math.random() < 0.35) { changeHp(-12); return 'It roared back to life — scorching your hand! (Upgraded 1 card, -12 HP)'; } return 'Percussive maintenance worked! (Upgraded 1 card)'; } },
      { label: 'Salvage the parts', sub: 'Gain a random Common Relic. Take 8 HP.', act: () => { giveRandomRelic('Common'); changeHp(-8); return 'You pulled a working relic from the steam box (-8 HP).'; } },
      { label: 'Put up an "Out of Order" sign', sub: 'Leave safely.', act: () => 'Sometimes wisdom is letting the ticket pile wait.' }
    ]
  },
  {
    title: 'Corporate Mystery Shopper',
    text: 'Someone in a trench coat is silently timing your pour with a stopwatch. Every second counts.',
    choices: [
      { label: 'Deliver a flawless Reserve pour', sub: 'Pay 45 Stars to gain +10 Max HP & heal 10.', disabled: () => state.stars < 45, act: () => { state.stars -= 45; state.maxHp += 10; changeHp(10); return '5-star review! (+10 Max HP, +10 HP)'; } },
      { label: 'Slip them a free Cake Pop', sub: 'Gain 55 Stars.', act: () => { addStars(55); return 'They winked and logged a glowing bonus (+55 Stars).'; } },
      { label: 'Ignore them completely', sub: 'Gain a rare card.', act: () => { const r = randomCardFromPool('Rare'); addCardToDeck(r); return `A rebellious barista handed you ${CARDS[r].name}!`; } }
    ]
  },
  {
    title: 'The Stray Siren Cat',
    text: 'A sleek black cat with a tiny green collar sneaks through the drive-thru window and stares intently at your apron.',
    choices: [
      { label: 'Share a bit of whipped cream', sub: 'Heal 16 HP.', act: () => { changeHp(16); return 'The cat purred loudly, restoring your spirit (+16 HP).'; } },
      { label: 'Adopt it as shop mascot', sub: 'Gain a random Uncommon Relic.', act: () => { giveRandomRelic('Uncommon'); return 'It batted a lucky charm right into your pocket!'; } }
    ]
  },
  {
    title: 'Expired Syrup Crate',
    text: 'In the back storeroom you find a dusty crate marked "Pumpkin Spice 2019 — DO NOT OPEN".',
    choices: [
      { label: 'Open it & brew a batch', sub: 'Gain Pumpkin Spice Syrup card & take 10 dmg.', act: () => { addCardToDeck('pumpkin_spice'); changeHp(-10); return 'Intense aroma! You learned Pumpkin Spice Syrup (-10 HP).'; } },
      { label: 'Sell it to collectors', sub: 'Gain 85 Stars.', act: () => { addStars(85); return 'Vintage syrup sold instantly (+85 Stars).'; } },
      { label: 'Toss it in the dumpster', sub: 'Remove a random Status/Starter card.', act: () => { removeOneWeakCard(); return 'Cleaned up the storeroom and streamlined your deck.'; } }
    ]
  },
  {
    title: 'Mobile Order Glitch',
    text: 'The tablet chimes 40 times in a row — every order says "1x Water, extra ice, no cup".',
    choices: [
      { label: 'Reboot the router', sub: 'Gain 50 Stars & 1 Drink Potion.', act: () => { addStars(50); giveRandomPotion(); return 'System restored! (+50 Stars, +1 Drink)'; } },
      { label: 'Exploit the glitch', sub: 'Gain 100 Stars, add Burnt Grounds.', act: () => { addStars(100); addCardToDeck('burnt_grounds'); return 'Profit acquired, but the tablet cursed you (+100 Stars, +Burnt Grounds).'; } }
    ]
  },
  {
    title: 'Late-Night Regular',
    text: 'An exhausted programmer offers you a strange golden flash drive in exchange for a strong Nitro Cold Brew.',
    choices: [
      { label: 'Brew the Nitro', sub: 'Lose 12 HP, gain a random Rare Relic.', act: () => { changeHp(-12); giveRandomRelic('Rare'); return 'They handed over rare gear and vanished into the rain (-12 HP).'; } },
      { label: 'Just give decaf & chat', sub: 'Heal 14 HP.', act: () => { changeHp(14); return 'A warm conversation leaves you refreshed (+14 HP).'; } }
    ]
  },
  {
    title: 'Free Sample Station',
    text: 'Joel left an unattended platter of warm Almond Croissants and Cake Pops with a note: "Take wisely!"',
    choices: [
      { label: 'Grab an Almond Croissant', sub: 'Add Almond Croissant to your deck.', act: () => { addCardToDeck('almond_croissant'); return 'Flaky, nutty, and powerful (+Almond Croissant).'; } },
      { label: 'Stuff pockets with Cake Pops', sub: 'Add Birthday Cake Pop & heal 8 HP.', act: () => { addCardToDeck('birthday_cake_pop'); changeHp(8); return 'Sugar levels peaking (+Birthday Cake Pop, +8 HP).'; } },
      { label: 'Leave a tip instead', sub: 'Pay 25 Stars, upgrade a random card.', disabled: () => state.stars < 25, act: () => { state.stars -= 25; upgradeRandomCard(); return 'Joel noticed your generosity and sharpened your technique!'; } }
    ]
  },
  {
    title: 'Double-Shift Proposal',
    text: 'The shift supervisor is short-staffed and offers double pay if you cover the evening close right after opening.',
    choices: [
      { label: 'Accept the double shift', sub: 'Gain 110 Stars & lose 14 HP.', act: () => { addStars(110); changeHp(-14); return 'Exhausted, but your wallet is overflowing (+110 Stars, -14 HP).'; } },
      { label: 'Decline politely & stretch', sub: 'Heal 12 HP.', act: () => { changeHp(12); return 'You stayed fresh and rested (+12 HP).'; } }
    ]
  },
  {
    title: 'Tip Jar Dispute',
    text: 'Two baristas are arguing loudly over who gets credit for a $100 unicorn tip left during the rush.',
    choices: [
      { label: 'Split it fairly three ways', sub: 'Gain 40 Stars & heal 8 HP.', act: () => { addStars(40); changeHp(8); return 'Peace restored and everyone cheered (+40 Stars, +8 HP).'; } },
      { label: 'Claim it for "equipment"', sub: 'Gain a random Common Relic.', act: () => { giveRandomRelic('Common'); return 'You bought a shiny upgrade for the crew!'; } }
    ]
  },
  {
    title: 'Hidden Roastery Recipe',
    text: 'Behind a loose brick near the roaster, you discover a yellowing notebook titled "Lost Reserve Blends".',
    choices: [
      { label: 'Study the extraction notes', sub: 'Upgrade 2 random cards.', act: () => { upgradeRandomCard(); upgradeRandomCard(); return 'Your technique evolved dramatically (2 cards upgraded)!'; } },
      { label: 'Brew the secret recipe', sub: 'Gain Nitro Cold Brew card.', act: () => { addCardToDeck('nitro_cold_brew'); return 'Pure liquid lightning (+Nitro Cold Brew).'; } }
    ]
  },
  {
    title: 'Lost Gold Card',
    text: 'You spot a gleaming Starbucks Gold Card wedged beneath a patio chair with no name on the back.',
    choices: [
      { label: 'Turn it in to Lost & Found', sub: 'The grateful owner returns and grants +15 Max HP.', act: () => { state.maxHp += 15; changeHp(15); return 'Karma pays back huge (+15 Max HP)!'; } },
      { label: 'Scan it for a quick drink', sub: 'Gain 1 random Drink Potion & 30 Stars.', act: () => { giveRandomPotion(); addStars(30); return 'Free beverage secured (+1 Drink, +30 Stars).'; } }
    ]
  },
  {
    title: 'The Great Ice Shortage',
    text: 'The ice maker died right as temperatures hit 38°C. Every customer is ordering Trenta Iced Drinks.',
    choices: [
      { label: 'Run to the store for bags', sub: 'Pay 30 Stars, gain +1 Drink slot.', disabled: () => state.stars < 30, act: () => { state.stars -= 30; state.maxPotions += 1; state.potions.push(null); updateHUD(); return 'Hero of the rush! (+1 Drink Slot)'; } },
      { label: 'Pivot to hot espresso', sub: 'Gain Extra Shot card.', act: () => { addCardToDeck('extra_shot'); return 'Hot pours saved the day (+Extra Shot).'; } }
    ]
  },
  {
    title: 'Drive-Thru Karaoke',
    text: 'A car full of regulars challenges you to sing the siren jingle through the headset for a prize.',
    choices: [
      { label: 'Belt it out proudly', sub: 'Gain 65 Stars & +1 Drink Potion.', act: () => { addStars(65); giveRandomPotion(); return 'Standing ovation in the drive-thru lane (+65 Stars, +1 Drink)!'; } },
      { label: 'Just smile and hand the drinks', sub: 'Upgrade 1 random card.', act: () => { upgradeRandomCard(); return 'Smooth professionalism honed your skills.'; } }
    ]
  },
  {
    title: 'The Whispering Milk Fridge',
    text: 'Opening the walk-in cooler reveals a frosted crate radiating an eerie blue aura.',
    choices: [
      { label: 'Reach into the frost', sub: 'Lose 10 HP, gain Lavender Oatmilk Chill.', act: () => { changeHp(-10); addCardToDeck('lavender_cold_foam'); return 'Chilled to the bone, yet empowered (-10 HP, +Lavender Oatmilk Chill).'; } },
      { label: 'Grab an extra Oatmilk', sub: 'Gain 10 HP & Oatmilk Splash card.', act: () => { changeHp(10); addCardToDeck('oatmilk_splash'); return 'Smooth and refreshing (+10 HP, +Oatmilk Splash).'; } }
    ]
  },
  {
    title: 'Midnight Inventory Audit',
    text: 'You stay late counting syrups and discover three forgotten boxes of Reserve beans.',
    choices: [
      { label: 'Stash a bag for the road', sub: 'Gain a random Uncommon Relic.', act: () => { giveRandomRelic('Uncommon'); return 'A prized addition to your apron!'; } },
      { label: 'Organize & discard junk', sub: 'Remove a weak/Status card from your deck.', act: () => { removeOneWeakCard(); return 'Deck trimmed and crisp!'; } }
    ]
  }
];

const JOEL_LINES = [
  "Welcome to Joel's! Fresh beans, sharp knives, no judgment on 14-pump syrups.",
  "If you void a receipt, the corporate printers won't know a thing.",
  "See anything glowing? That's the good stuff from behind the Reserve vault.",
  "Careful up ahead — the District Manager hates oatmilk.",
  "Buy one card, save your shift. Simple math, friend.",
  "My secret reserve? High risk, high roast. You've got the eyes for it."
];

/* ============================================================
   6. PERSISTENT STORAGE & STATE
   ============================================================ */
const SAVE_KEY = 'siren_spire_save_v1';
const META_KEY = 'siren_spire_meta_v1';

let meta = { maxShift: 0, wins: 0, runs: 0, history: [], ownedCards: [] };
try {
  const raw = localStorage.getItem(META_KEY);
  if (raw) meta = Object.assign(meta, JSON.parse(raw));
} catch (e) {}
if (!Array.isArray(meta.ownedCards) || meta.ownedCards.length === 0) {
  const seed = new Set();
  if (typeof HEROES !== 'undefined') {
    HEROES.forEach(h => (h.starter || []).forEach(id => seed.add(id)));
  }
  meta.ownedCards = Array.from(seed);
}

function saveMeta() {
  try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) {}
}

function recordOwnedCard(cardId) {
  if (!cardId || !CARDS[cardId]) return;
  if (!Array.isArray(meta.ownedCards)) meta.ownedCards = [];
  if (!meta.ownedCards.includes(cardId)) {
    meta.ownedCards.push(cardId);
    saveMeta();
  }
}

function isCardOwned(cardId) {
  if (Array.isArray(meta.ownedCards) && meta.ownedCards.includes(cardId)) return true;
  if (state && Array.isArray(state.deck) && state.deck.some(c => c.id === cardId)) return true;
  return false;
}

let state = null; // Current run state
let combat = null; // Active combat transient state
let selectedHeroId = 'damien';
let selectedShift = 0;
let pendingCardTarget = null; // For selecting enemy target on mobile

function saveRun() {
  if (!state) return;
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) {}
}
function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
}
function hasSave() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; }
}
function loadRun() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    state = JSON.parse(raw);
    return !!state;
  } catch (e) { return false; }
}

/* ============================================================
   7. MAP GENERATION (Branching DAG per Act)
   ============================================================ */
function generateActMap(actNum) {
  const actDef = ACTS[actNum - 1];
  const floors = actDef.floors; // e.g., 13 (0..12, where 12 is boss)
  const nodes = [];

  if (actNum === 4) {
    // Act 4 Citadel: focused epic gauntlet
    const layout = [
      [{ type: 'rest', col: 50 }],
      [{ type: 'shop', col: 50 }],
      [{ type: 'elite', col: 50 }],
      [{ type: 'rest', col: 50 }],
      [{ type: 'boss', col: 50 }]
    ];
    layout.forEach((row, f) => {
      row.forEach((item, i) => {
        const id = `a${actNum}_f${f}_${i}`;
        nodes.push({ id, act: actNum, floor: f, x: item.col, type: item.type, next: [], visited: false });
      });
    });
    for (let f = 0; f < layout.length - 1; f++) {
      const a = nodes.find(n => n.floor === f);
      const b = nodes.find(n => n.floor === f + 1);
      a.next.push(b.id);
    }
    return nodes;
  }

  for (let f = 0; f < floors; f++) {
    const isBoss = f === floors - 1;
    const isFirst = f === 0;
    const isPreBoss = f === floors - 2;
    const isMidTreasure = f === Math.floor(floors / 2);

    const count = isBoss ? 1 : (isFirst ? 3 : (Math.random() < 0.55 ? 4 : 3));
    const xs = count === 1 ? [50] : count === 3 ? [22, 50, 78] : [16, 39, 61, 84];

    for (let i = 0; i < count; i++) {
      let type = 'combat';
      if (isBoss) type = 'boss';
      else if (isFirst) type = 'combat';
      else if (isPreBoss) type = 'rest';
      else if (isMidTreasure && i === Math.floor(count / 2)) type = 'treasure';
      else {
        const r = Math.random();
        if (f >= 3 && r < 0.14) type = 'elite';
        else if (r < 0.30) type = 'event';
        else if (r < 0.44 && f >= 2) type = 'rest';
        else if (r < 0.56 && f >= 2) type = 'shop';
        else type = 'combat';
      }
      const jitter = isBoss ? 0 : (Math.random() - 0.5) * 6;
      nodes.push({
        id: `a${actNum}_f${f}_${i}`,
        act: actNum,
        floor: f,
        x: Math.max(11, Math.min(89, xs[i] + jitter)),
        type,
        next: [],
        visited: false
      });
    }
  }

  // Connect adjacent floors cleanly
  for (let f = 0; f < floors - 1; f++) {
    const cur = nodes.filter(n => n.floor === f).sort((a, b) => a.x - b.x);
    const nxt = nodes.filter(n => n.floor === f + 1).sort((a, b) => a.x - b.x);
    cur.forEach((n, idx) => {
      if (nxt.length === 1) { n.next.push(nxt[0].id); return; }
      const closest = nxt.reduce((best, cand) => Math.abs(cand.x - n.x) < Math.abs(best.x - n.x) ? cand : best, nxt[0]);
      if (!n.next.includes(closest.id)) n.next.push(closest.id);
      // Optional branch
      const nearby = nxt.filter(c => Math.abs(c.x - n.x) < 32 && c.id !== closest.id);
      if (nearby.length && Math.random() < 0.6) {
        const extra = nearby[Math.floor(Math.random() * nearby.length)];
        if (!n.next.includes(extra.id)) n.next.push(extra.id);
      }
    });
    // Guarantee every node in next floor has at least 1 parent
    nxt.forEach(target => {
      const hasParent = cur.some(p => p.next.includes(target.id));
      if (!hasParent) {
        const closestParent = cur.reduce((best, cand) => Math.abs(cand.x - target.x) < Math.abs(best.x - target.x) ? cand : best, cur[0]);
        closestParent.next.push(target.id);
      }
    });
  }

  return nodes;
}

/* ============================================================
   8. RUN HELPERS & REWARD POOLS
   ============================================================ */
function hasRelic(id) {
  return state && state.relics.includes(id);
}
function addRelic(id) {
  if (!RELICS[id] || state.relics.includes(id)) return false;
  state.relics.push(id);
  if (id === 'reserve_key') { state.maxPotions += 1; state.maxHp += 15; state.hp += 15; }
  toast(`Obtained Relic: ${RELICS[id].name}`);
  Sound.play('buff');
  updateHUD();
  return true;
}
function giveRandomRelic(rarityFilter = null) {
  const pool = Object.values(RELICS).filter(r =>
    r.rarity !== 'Starter' && r.rarity !== 'Boss' && !state.relics.includes(r.id) && (!rarityFilter || r.rarity === rarityFilter)
  );
  if (!pool.length) { addStars(50); return null; }
  const pick = pool[Math.floor(Math.random() * pool.length)];
  addRelic(pick.id);
  return pick.id;
}
function giveRandomPotion() {
  const idx = state.potions.findIndex(p => !p);
  if (idx === -1) { toast('Drink belt is full!'); return false; }
  const ids = Object.keys(POTIONS);
  const pick = ids[Math.floor(Math.random() * ids.length)];
  state.potions[idx] = pick;
  toast(`Brewed: ${POTIONS[pick].name}`);
  Sound.play('steam');
  updateHUD();
  return true;
}
function addStars(n) {
  const bonus = hasRelic('gold_card') ? Math.round(n * 0.25) : 0;
  state.stars += n + bonus;
  updateHUD();
}
function changeHp(delta) {
  state.hp = Math.max(0, Math.min(state.maxHp, state.hp + delta));
  if (delta > 0) Sound.play('heal');
  updateHUD();
  if (state.hp <= 0 && state.screen !== 'gameover') {
    finishRun(false);
  }
}
function addCardToDeck(cardId, upgraded = false) {
  state.deck.push(makeCard(cardId, upgraded)); recordOwnedCard(cardId);
  updateHUD();
}
function upgradeRandomCard() {
  const eligible = state.deck.filter(c => !c.upgraded && CARDS[c.id]?.up);
  if (!eligible.length) return;
  const pick = eligible[Math.floor(Math.random() * eligible.length)];
  pick.upgraded = true;
  toast(`Upgraded: ${CARDS[pick.id].name}+`);
  Sound.play('buff');
}
function removeOneWeakCard() {
  const idx = state.deck.findIndex(c => CARDS[c.id]?.type === 'Status');
  if (idx >= 0) { state.deck.splice(idx, 1); return; }
  const sIdx = state.deck.findIndex(c => c.id === 'strike' || c.id === 'defend');
  if (sIdx >= 0) state.deck.splice(sIdx, 1);
  updateHUD();
}
function randomCardFromPool(rarity = null, includeShared = true) {
  const pool = Object.values(CARDS).filter(c => {
    if (c.rarity === 'Starter' || c.type === 'Status' || c.hero === 'token') return false;
    if (rarity && c.rarity !== rarity) return false;
    return c.hero === state.heroId || (includeShared && c.hero === 'shared');
  });
  if (!pool.length) return 'caramel_frap';
  return pool[Math.floor(Math.random() * pool.length)].id;
}
function rollCardChoices(count = 3, isElite = false, isBoss = false) {
  const picks = [];
  let guard = 0;
  while (picks.length < count && guard++ < 40) {
    const r = Math.random();
    let rarity = 'Common';
    if (isBoss) rarity = r < 0.7 ? 'Rare' : 'Uncommon';
    else if (isElite) rarity = r < 0.25 ? 'Rare' : r < 0.65 ? 'Uncommon' : 'Common';
    else rarity = r < 0.08 ? 'Rare' : r < 0.36 ? 'Uncommon' : 'Common';
    const cid = randomCardFromPool(rarity, true);
    if (!picks.includes(cid)) picks.push(cid);
  }
  return picks.map(id => makeCard(id, state.act >= 3 && Math.random() < 0.18));
}

/* ============================================================
   9. START RUN / FINISH RUN
   ============================================================ */
function startNewRun(heroId, shift = 0) {
  const safeHeroId = HEROES.some(h => h.id === heroId) ? heroId : 'damien';
  const hero = HEROES.find(h => h.id === safeHeroId) || HEROES[0];
  state = {
    heroId: hero.id,
    heroName: hero.name,
    shift,
    act: 1,
    hp: hero.maxHp,
    maxHp: hero.maxHp,
    stars: hero.stars,
    relics: [hero.relic],
    maxPotions: 3,
    potions: [null, null, null],
    deck: hero.starter.map(id => makeCard(id, false)),
    map: generateActMap(1),
    currentNodeId: null,
    removeCost: 85,
    screen: 'map',
    stats: { enemiesKilled: 0, cardsPlayed: 0, floorsCleared: 0, bossesSlain: 0 },
    shop: null,
    event: null,
    rewards: null,
    startedAt: Date.now()
  };
  if (hero.id === 'gwen') giveRandomPotion();
  meta.runs += 1;
  saveMeta();
  saveRun();
  Sound.play('buff');
  showScreen('map');
}

function finishRun(victory) {
  Sound.play(victory ? 'victory' : 'defeat');
  state.screen = victory ? 'victory' : 'gameover';
  if (victory) {
    meta.wins += 1;
    if (state.shift >= meta.maxShift && meta.maxShift < 5) meta.maxShift = state.shift + 1;
  }
  meta.history.unshift({
    hero: state.heroName,
    act: state.act,
    floor: state.stats.floorsCleared,
    victory,
    shift: state.shift,
    date: new Date().toLocaleDateString()
  });
  meta.history = meta.history.slice(0, 12);
  saveMeta();
  clearSave();
  renderCurrentScreen();
}

/* ============================================================
   10. COMBAT ENGINE
   ============================================================ */
function startCombat(type) {
  const enemies = getEncounterForAct(state.act, type, state.shift);
  enemies.forEach(e => rollEnemyIntent(e));

  combat = {
    type,
    enemies,
    targetIdx: 0,
    turn: 1,
    energy: 3 + (hasRelic('golden_portafilter') ? 1 : 0),
    maxEnergy: 6,
    energyPerTurn: 3 + (hasRelic('golden_portafilter') ? 1 : 0),
    secrets: [],
    allies: [],
    block: 0,
    charge: hasRelic('double_wall') ? 1 : 0,
    cardsPlayedThisTurn: 0,
    attacksPlayedThisTurn: 0,
    skillsPlayedThisTurn: 0,
    totalCardsThisCombat: 0,
    draw: shuffle(state.deck.map(c => Object.assign({}, c))),
    hand: [],
    discard: [],
    exhaust: [],
    playerStatus: {},
    busy: false
  };

  // Relic combat-start triggers
  if (hasRelic('reusable_tumbler')) combat.block += 6;
  if (hasRelic('apron_pin')) addStatus(combat.playerStatus, 'roast', 1);
  if (hasRelic('french_press')) addStatus(combat.playerStatus, 'caffeineRush', 2);
  if (hasRelic('digital_scale')) addStatus(combat.playerStatus, 'precision', 1);
  if (hasRelic('milk_pitcher')) addStatus(combat.playerStatus, 'foam', 6);
  if (hasRelic('extra_hot_sleeve')) addStatus(combat.playerStatus, 'thorns', 2);
  if (hasRelic('barista_whistle')) enemies.forEach(e => addStatus(e.status, 'uncaffeinated', 1));
  if (hasRelic('broken_blender')) enemies.forEach(e => dealDamageToEnemy(e, 7, false));
  if (hasRelic('ceramic_mug')) { combat.block += 4; combat.charge = Math.min(4, combat.charge + 1); }
  if (hasRelic('cold_foam_whisk')) { addStatus(combat.playerStatus, 'foam', 5); addStatus(combat.playerStatus, 'precision', 1); }
  if (hasRelic('mocha_spoon')) { changeHp(4); addStatus(combat.playerStatus, 'caffeineRush', 1); }
  if (hasRelic('nitro_tap')) { combat.energy += 1; }
  if (hasRelic('barista_badge')) { addStatus(combat.playerStatus, 'roast', 1); addStatus(combat.playerStatus, 'precision', 1); }

  const startDraw = 5 + (hasRelic('syphon_filter') ? 2 : 0) + (hasRelic('drive_thru_headset') ? 1 : 0);
  drawCards(startDraw);
  combat.dealAnim = true;
  state.screen = 'combat';
  renderCurrentScreen();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function addStatus(obj, key, amt) {
  obj[key] = (obj[key] || 0) + amt;
  if (obj[key] <= 0) delete obj[key];
}

function drawCards(count) {
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) break;
    if (combat.draw.length === 0) {
      if (combat.discard.length === 0) break;
      combat.draw = shuffle(combat.discard);
      combat.discard = [];
      combat.justShuffled = true;
      Sound.play('card');
      setTimeout(() => {
        const dp = document.getElementById('btn-draw-pile');
        const dsp = document.getElementById('btn-discard-pile');
        dp?.classList.remove('pile-shuffling'); dsp?.classList.remove('pile-shuffling');
        void dp?.offsetWidth;
        dp?.classList.add('pile-shuffling'); dsp?.classList.add('pile-shuffling');
      }, 20);
      toast('Shuffling Discard into Draw Pile');
      if (hasRelic('receipt_roll')) {
        combat.block += 5;
        spawnFloat('player', '+5 BLK', 'block');
      }
    }
    const c = combat.draw.pop();
    delete c.costOverride;
    combat.hand.push(c);
  }
  Sound.play('card');
}

function gainCharge(amt) {
  combat.charge += amt;
  if (combat.charge >= 5) {
    combat.charge -= 5;
    combat.energy += 1;
    Sound.play('overExtract');
    shakeScreen(true);
    toast('OVER-EXTRACT! 10 dmg to ALL & +1 Energy!');
    spawnFloat('player', 'OVER-EXTRACT!', 'special');
    combat.enemies.forEach(e => { if (!e.dead) dealDamageToEnemy(e, 10, false); });
    checkVictory();
  }
}

function calcAttackDmg(baseDmg, attackerStatus, targetStatus) {
  let d = baseDmg + (attackerStatus.roast || 0) + (attackerStatus.caffeineRush || 0);
  if (attackerStatus.decaf > 0) d *= 0.75;
  if (attackerStatus.frost > 0) d *= 0.80;
  if (targetStatus.frost > 0) d += 3;
  if (targetStatus.uncaffeinated > 0) d *= 1.5;
  return Math.max(0, Math.round(d));
}

function calcBlockGain(baseBlock) {
  let b = baseBlock + (combat.playerStatus.precision || 0);
  return Math.max(0, b);
}

function dealDamageToEnemy(enemy, rawDmg, isAttack = true) {
  if (!enemy || enemy.dead) return;
  let dmg = rawDmg;
  if (isAttack && enemy.block > 0) {
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    dmg -= blocked;
  }
  enemy.hp = Math.max(0, enemy.hp - dmg);
  spawnFloat(enemy.uid, `-${rawDmg}`, isAttack && rawDmg >= 15 ? 'special' : 'dmg');
  const el = document.querySelector(`[data-euid="${enemy.uid}"] .combatant-art`);
  if (el) { el.classList.remove('hit-flash'); void el.offsetWidth; el.classList.add('hit-flash'); }

  // Final Boss Phase Transitions!
  if (enemy.isFinal && enemy.hp > 0) {
    if (enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.66) {
      enemy.phase = 2;
      enemy.block += 24;
      addStatus(enemy.status, 'roast', 3);
      Sound.play('phase');
      shakeScreen(true);
      toast('TRAIN PHASE 2: Over-Extracted Rage! Minion summoned!'); showPhaseBanner('PHASE 2: OVER-EXTRACTED RAGE');
      if (combat.enemies.filter(x => !x.dead).length < 3) {
        const imp = createEnemy('minion_cup', 1, state.shift);
        rollEnemyIntent(imp);
        combat.enemies.push(imp);
      }
    } else if (enemy.phase === 2 && enemy.hp <= enemy.maxHp * 0.33) {
      enemy.phase = 3;
      enemy.block += 32;
      addStatus(enemy.status, 'roast', 4);
      addStatus(enemy.status, 'thorns', 4);
      enemy.moves = [
        { type: 'attack', dmg: 12, hits: 3 },
        { type: 'debuff', uncaff: 2, status: 'burnt_grounds', dmg: 14 },
        { type: 'attack', dmg: 32 }
      ];
      enemy.moveIdx = 0;
      rollEnemyIntent(enemy);
      Sound.play('phase');
      shakeScreen(true);
      toast('PHASE 3: THE LORD OF BURNT ESPRESSO!'); showPhaseBanner('PHASE 3: LORD OF BURNT ESPRESSO');
    }
  }

  if (enemy.hp <= 0) {
    enemy.dead = true;
    state.stats.enemiesKilled += 1;
    // retarget alive
    const aliveIdx = combat.enemies.findIndex(e => !e.dead);
    combat.targetIdx = aliveIdx >= 0 ? aliveIdx : 0;
  }
}

function dealDamageToPlayer(rawDmg) {
  let dmg = rawDmg;
  // Trigger Secrets on incoming attack!
  if (combat.secrets && combat.secrets.length) {
    const sec = combat.secrets.shift();
    if (sec === 'decaf_trap') {
      dmg = Math.round(dmg * 0.5);
      combat.enemies.forEach(e => { if (!e.dead) addStatus(e.status, 'decaf', 2); });
      toast('SECRET: Decaf Trap! Damage halved & Decaf applied!');
      spawnFloat('player', 'DECAF TRAP!', 'special');
    } else if (sec === 'hot_splash') {
      combat.enemies.forEach(e => { if (!e.dead) { dealDamageToEnemy(e, 14, false); addStatus(e.status, 'scald', 3); } });
      toast('SECRET: Hot Splash! 14 dmg & 3 Scald to enemies!');
      spawnFloat('player', 'HOT SPLASH!', 'special');
    } else if (sec === 'tip_ward') {
      combat.block += 14;
      combat.playerStatus.divineShield = 1;
      toast('SECRET: Tip Jar Ward! Hit negated, +14 Block & Divine Shield!');
      spawnFloat('player', 'TIP JAR WARD!', 'special');
      Sound.play('block');
      return;
    }
    Sound.play('buff');
  }
  // Divine Shield absorbs entire hit!
  if (dmg > 0 && combat.playerStatus.divineShield) {
    delete combat.playerStatus.divineShield;
    const pEl = document.querySelector('.combatant.player .combatant-art');
    if (pEl) { const r = pEl.getBoundingClientRect(); FX.ring(r.left + r.width/2, r.top + r.height/2, '#ffe082', 92); }
    spawnFloat('player', 'SHIELD BROKEN!', 'special');
    Sound.play('block');
    return;
  }
  // Taunt Allies absorb hits before the Hero!
  const tauntAlly = combat.allies ? combat.allies.find(a => a.taunt && a.hp > 0) : null;
  if (dmg > 0 && tauntAlly) {
    const absorbed = Math.min(tauntAlly.hp, dmg);
    tauntAlly.hp -= absorbed;
    dmg -= absorbed;
    spawnFloat('player', `${tauntAlly.name} -${absorbed}`, 'block');
    if (tauntAlly.hp <= 0) {
      combat.allies = combat.allies.filter(a => a.hp > 0);
      toast(`${tauntAlly.name} was defeated!`);
    }
    if (dmg <= 0) return;
  }
  if (combat.block > 0) {
    const blocked = Math.min(combat.block, dmg);
    combat.block -= blocked;
    dmg -= blocked;
  }
  if (dmg > 0) {
    state.hp = Math.max(0, state.hp - dmg);
    spawnFloat('player', `-${dmg}`, 'dmg');
    shakeScreen(dmg >= 14);
    Sound.play(dmg >= 14 ? 'heavy' : 'attack');
  } else {
    spawnFloat('player', 'BLOCKED!', 'block');
    Sound.play('block');
  }
  updateHUD();
  if (state.hp <= 0) {
    combat.busy = true;
    setTimeout(() => finishRun(false), 450);
  }
}

function animateFlyingCard(handIndex, targetEl, isAttack) {
  const srcWrap = document.querySelector(`[data-hidx="${handIndex}"]`);
  const cardEl = srcWrap ? srcWrap.querySelector('.card') : null;
  if (!cardEl) return;
  const r = cardEl.getBoundingClientRect();
  const clone = cardEl.cloneNode(true);
  clone.classList.add('flying-card-clone');
  clone.style.left = r.left + 'px';
  clone.style.top = r.top + 'px';
  clone.style.width = r.width + 'px';
  clone.style.height = r.height + 'px';
  clone.style.transform = 'translate(0, 0) scale(1) rotate(0deg)';
  document.body.appendChild(clone);
  const tr = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth * 0.5, top: window.innerHeight * 0.35, width: 0, height: 0 };
  const dx = (tr.left + tr.width / 2) - (r.left + r.width / 2);
  const dy = (tr.top + tr.height / 2) - (r.top + r.height / 2);
  requestAnimationFrame(() => {
    clone.style.transform = `translate(${dx * 0.72}px, ${dy * 0.72}px) scale(0.55) rotate(${isAttack ? 14 : -10}deg)`;
    clone.style.opacity = '0';
  });
  setTimeout(() => clone.remove(), 360);
}

function playCard(handIndex) {
  if (!combat || combat.busy) return;
  const rawCard = combat.hand[handIndex];
  if (!rawCard) return;
  const c = getCardData(rawCard);
  if (c.unplayable || c.effCost < 0 || c.effCost > combat.energy) {
    toast(c.unplayable ? 'Card is unplayable!' : 'Not enough Energy!');
    return;
  }

  let target = combat.enemies[combat.targetIdx];
  if (!target || target.dead) {
    const idx = combat.enemies.findIndex(e => !e.dead);
    if (idx === -1) return;
    combat.targetIdx = idx;
    target = combat.enemies[idx];
  }

  animateFlyingCard(handIndex, c.target === 'self' ? document.querySelector('.combatant.player') : document.querySelector(`[data-euid="${target.uid}"]`), c.type === 'Attack');
  combat.energy -= c.effCost;
  combat.hand.splice(handIndex, 1);
  combat.cardsPlayedThisTurn += 1;
  combat.totalCardsThisCombat += 1;
  state.stats.cardsPlayed += 1;

  if (c.type === 'Attack') combat.attacksPlayedThisTurn += 1;
  if (c.type === 'Skill') combat.skillsPlayedThisTurn += 1;

  // Loyalty Stamp relic
  if (hasRelic('loyalty_stamp') && combat.totalCardsThisCombat % 4 === 0) {
    combat.energy += 1;
    spawnFloat('player', '+1 ⚡', 'buff');
  }
  // Syphon Filter relic
  if (hasRelic('syphon_filter') && c.type === 'Skill' && combat.skillsPlayedThisTurn === 2) {
    addStatus(combat.playerStatus, 'roast', 1);
    spawnFloat('player', '+1 Roast', 'buff');
  }
  // Caramel Drizzle Bottle relic
  if (hasRelic('caramel_bottle') && c.type === 'Power') {
    changeHp(6);
    gainCharge(1);
    spawnFloat('player', '+6 HP', 'heal');
  }

  // Trigger Karen Mode (enrage) on enemies when playing a Skill
  if (c.type === 'Skill') {
    combat.enemies.forEach(e => {
      if (!e.dead && e.status.enrage) addStatus(e.status, 'roast', e.status.enrage);
    });
  }

  // Damage
  if (c.dmg || c.blockAsDmg) {
    let base = (c.dmg || 0) + (c.blockAsDmg ? combat.block : 0);
    if (c.comboDmg && combat.cardsPlayedThisTurn >= 3) base += c.comboDmg;
    if (c.consumeChargeDmg) { base += combat.charge * c.consumeChargeDmg; combat.charge = 0; }
    if (hasRelic('espresso_tamper') && c.effCost >= 2) base += 5;
    if (hasRelic('double_wall') && c.type === 'Attack' && combat.attacksPlayedThisTurn % 3 === 0) base += 4;

    const hits = c.hits || 1;
    const pArt = document.querySelector('.combatant.player .combatant-art');
    if (pArt) { pArt.classList.remove('lunge-right'); void pArt.offsetWidth; pArt.classList.add('lunge-right'); }

    const targets = c.target === 'all' ? combat.enemies.filter(e => !e.dead) : [target];
    FX.playCardVFX(c, targets);
    for (let h = 0; h < hits; h++) {
      targets.forEach(t => {
        if (!t.dead) {
          const prevHp = t.hp;
          const d = calcAttackDmg(base, combat.playerStatus, t.status);
          dealDamageToEnemy(t, d, true);
          if (c.lifesteal) {
            const dealt = Math.max(0, prevHp - t.hp);
            if (dealt > 0) { changeHp(dealt); spawnFloat('player', `+${dealt} LIFESTEAL`, 'heal'); }
          }
        }
      });
    }
    Sound.play(base >= 14 ? 'heavy' : 'attack');
  }

  // Block
  if (c.doubleBlock) {
    const gain = combat.block;
    combat.block *= 2;
    spawnFloat('player', `+${gain} BLK`, 'block');
    Sound.play('block');
  } else if (c.block) {
    const b = calcBlockGain(c.block);
    combat.block += b;
    const pEl = document.querySelector('.combatant.player .combatant-art');
    if (pEl) { const r = pEl.getBoundingClientRect(); FX.ring(r.left + r.width/2, r.top + r.height/2, '#5dade2', 78); }
    spawnFloat('player', `+${b} BLK`, 'block');
    Sound.play('block');
  }

  // Heal
  if (c.heal) {
    changeHp(c.heal);
    spawnFloat('player', `+${c.heal} HP`, 'heal');
  }
  // Energy & Draw
  if (c.energy) { combat.energy += c.energy; spawnFloat('player', `+${c.energy} ⚡`, 'buff'); }
  if (c.charge) { gainCharge(c.charge); }
  if (c.draw) drawCards(c.draw);

  // Player buffs
  if (c.roast) { addStatus(combat.playerStatus, 'roast', c.roast); spawnFloat('player', `+${c.roast} Roast`, 'buff'); Sound.play('buff'); }
  if (c.precision) { addStatus(combat.playerStatus, 'precision', c.precision); spawnFloat('player', `+${c.precision} Prec`, 'buff'); Sound.play('buff'); }
  if (c.rush) { addStatus(combat.playerStatus, 'caffeineRush', c.rush); spawnFloat('player', `+${c.rush} Rush`, 'buff'); Sound.play('buff'); }
  if (c.foam) { addStatus(combat.playerStatus, 'foam', c.foam); spawnFloat('player', `+${c.foam} Foam`, 'block'); }
  if (c.thorns) { addStatus(combat.playerStatus, 'thorns', c.thorns); Sound.play('buff'); }
  if (c.plated) { addStatus(combat.playerStatus, 'plated', c.plated); Sound.play('buff'); }
  if (c.crash) addStatus(combat.playerStatus, 'sugarCrash', c.crash);
  if (c.cleanse) { delete combat.playerStatus.decaf; delete combat.playerStatus.uncaffeinated; delete combat.playerStatus.sugarCrash; }
  if (c.divineShield) { combat.playerStatus.divineShield = 1; spawnFloat('player', 'DIVINE SHIELD', 'special'); Sound.play('buff'); if (!c.dmg && !c.consumeChargeDmg) FX.playCardVFX(c, []); }
  if (c.secret) { combat.secrets.push(c.secret); spawnFloat('player', 'SECRET SET', 'buff'); Sound.play('buff'); if (!c.dmg && !c.consumeChargeDmg) FX.playCardVFX(c, []); }
  if (c.summon) {
    if (combat.allies.length >= 3) combat.allies.shift();
    combat.allies.push(Object.assign({ uid: 'al_' + Math.random().toString(36).slice(2,8), maxHp: c.summon.hp }, c.summon));
    spawnFloat('player', 'SUMMONED ' + c.summon.name.toUpperCase(), 'special');
    Sound.play('buff');
  }
  if (c.discover) { openDiscoverModal(c.discover); }

  // Debuffs on enemies
  const debuffTargets = c.target === 'all' ? combat.enemies.filter(e => !e.dead) : [target];
  debuffTargets.forEach(t => {
    if (!t || t.dead) return;
    if (c.uncaff) { addStatus(t.status, 'uncaffeinated', c.uncaff); Sound.play('debuff'); }
    if (c.decaf) { addStatus(t.status, 'decaf', c.decaf); Sound.play('debuff'); }
    if (c.scald) { addStatus(t.status, 'scald', c.scald); Sound.play('steam'); }
    if (c.frost) { addStatus(t.status, 'frost', c.frost); Sound.play('debuff'); }
  });

  // Generators
  if (c.makeCrumbs) {
    for (let i = 0; i < c.makeCrumbs; i++) {
      if (combat.hand.length < 10) combat.hand.push(makeCard('cake_pop_token', false));
    }
  }
  if (c.makePotion) giveRandomPotion();

  // Send card to Exhaust or Discard (Powers vanish from deck for combat)
  if (c.type === 'Power') {
    // stays in play
  } else if (c.exhaust) {
    combat.exhaust.push(rawCard);
    if (hasRelic('display_tongs')) {
      combat.block += 4;
      const alive = combat.enemies.filter(e => !e.dead);
      if (alive.length) dealDamageToEnemy(alive[Math.floor(Math.random() * alive.length)], 3, false);
    }
  } else {
    combat.discard.push(rawCard);
  }

  if (!checkVictory()) renderCombat();
}

function usePotion(slotIdx) {
  if (!combat || combat.busy) return;
  const pid = state.potions[slotIdx];
  if (!pid) return;
  const mult = hasRelic('golden_shaker') ? 1.3 : 1.0;
  state.potions[slotIdx] = null;
  let target = combat.enemies[combat.targetIdx];
  if (!target || target.dead) target = combat.enemies.find(e => !e.dead);

  Sound.play('steam');
  switch (pid) {
    case 'double_espresso': combat.energy += 2; drawCards(1); toast('Double Espresso! +2 Energy, Draw 1'); break;
    case 'iced_matcha': combat.block += Math.round(14 * mult); addStatus(combat.playerStatus, 'precision', 2); break;
    case 'caramel_frap': combat.enemies.forEach(e => { if (!e.dead) { dealDamageToEnemy(e, Math.round(18 * mult), false); addStatus(e.status, 'scald', 2); } }); break;
    case 'pink_drink': changeHp(Math.round(18 * mult)); spawnFloat('player', `+${Math.round(18 * mult)} HP`, 'heal'); break;
    case 'cold_brew_conc': addStatus(combat.playerStatus, 'roast', 3); addStatus(combat.playerStatus, 'caffeineRush', 2); break;
    case 'java_chip': if (target) { dealDamageToEnemy(target, Math.round(28 * mult), false); addStatus(target.status, 'uncaffeinated', 2); } break;
    case 'sweet_cream': addStatus(combat.playerStatus, 'foam', Math.round(8 * mult)); combat.block += Math.round(10 * mult); break;
    case 'psl_tonic': drawCards(4); combat.hand.forEach(c => { if (getCardData(c).effCost > 0) c.costOverride = Math.max(0, getCardData(c).effCost - 1); }); break;
    case 'chai_calm': delete combat.playerStatus.decaf; delete combat.playerStatus.uncaffeinated; delete combat.playerStatus.sugarCrash; combat.enemies.forEach(e => { if (!e.dead) addStatus(e.status, 'decaf', 2); }); break;
    case 'dragon_drink': gainCharge(3); for (let i = 0; i < 2; i++) { const a = combat.enemies.filter(e => !e.dead); if (a.length) dealDamageToEnemy(a[Math.floor(Math.random() * a.length)], Math.round(10 * mult), false); } break;
    case 'strawberry_acai': addStatus(combat.playerStatus, 'caffeineRush', 2); combat.energy += 1; drawCards(2); break;
    case 'london_fog': combat.block += Math.round(18 * mult); combat.enemies.forEach(e => { if (!e.dead) addStatus(e.status, 'frost', 2); }); break;
  }
  updateHUD();
  if (!checkVictory()) renderCombat();
}

function rollEnemyIntent(enemy) {
  const m = enemy.moves[enemy.moveIdx % enemy.moves.length];
  enemy.moveIdx += 1;
  enemy.intent = Object.assign({}, m);
}

function endTurn() {
  if (!combat || combat.busy) return;
  combat.busy = true;

  // Summoned Allies attack at end of turn!
  if (combat.allies && combat.allies.length) {
    combat.allies.forEach(a => {
      if (a.atk > 0) {
        const aliveE = combat.enemies.filter(e => !e.dead);
        if (aliveE.length) {
          const tgt = aliveE[Math.floor(Math.random() * aliveE.length)];
          dealDamageToEnemy(tgt, a.atk, false);
          spawnFloat(tgt.uid, `${a.name} -${a.atk}`, 'dmg');
        }
      }
    });
    if (checkVictory()) return;
  }
  // Player end-of-turn effects
  if (combat.playerStatus.plated) combat.block += combat.playerStatus.plated;
  if (combat.playerStatus.sugarCrash) {
    dealDamageToPlayer(combat.playerStatus.sugarCrash);
    addStatus(combat.playerStatus, 'sugarCrash', -1);
  }
  if (state.hp <= 0) return;

  // Animate hand sweeping into Discard Pile
  document.querySelectorAll('#hand-zone [data-hidx] .card').forEach((el, idx) => {
    el.style.animationDelay = `${idx * 28}ms`;
    el.classList.add('card-discard-out');
  });
  combat.discard.push(...combat.hand);
  combat.hand = [];

  // Enemy turns sequentially
  const alive = combat.enemies.filter(e => !e.dead);
  let delay = 220;

  alive.forEach(enemy => {
    setTimeout(() => {
      if (enemy.dead || state.hp <= 0) return;
      enemy.block = 0;

      // Scald DoT
      if (enemy.status.scald) {
        dealDamageToEnemy(enemy, enemy.status.scald, false);
        addStatus(enemy.status, 'scald', -1);
        Sound.play('steam');
      }
      if (enemy.dead) { checkVictory(); return; }
      if (enemy.status.ritual) addStatus(enemy.status, 'roast', enemy.status.ritual);
      if (enemy.status.plated) enemy.block += enemy.status.plated;

      const mv = enemy.intent;
      if (mv) {
        const el = document.querySelector(`[data-euid="${enemy.uid}"] .combatant-art`);
        if (mv.dmg) {
          if (el) { el.classList.remove('lunge-left'); void el.offsetWidth; el.classList.add('lunge-left'); FX.projectile(el, '.combatant.player .combatant-art', 'enemy'); }
          const hits = mv.hits || 1;
          for (let h = 0; h < hits; h++) {
            const d = calcAttackDmg(mv.dmg, enemy.status, combat.playerStatus);
            dealDamageToPlayer(d);
            if (combat.playerStatus.thorns && !enemy.dead) {
              dealDamageToEnemy(enemy, combat.playerStatus.thorns, false);
            }
          }
        }
        if (mv.block) enemy.block += mv.block;
        if (mv.roast) addStatus(enemy.status, 'roast', mv.roast);
        if (mv.plated) addStatus(enemy.status, 'plated', mv.plated);
        if (mv.uncaff) addStatus(combat.playerStatus, 'uncaffeinated', mv.uncaff);
        if (mv.decaf) addStatus(combat.playerStatus, 'decaf', mv.decaf);
        if (mv.status) combat.discard.push(makeCard(mv.status, false));
      }

      // Decay enemy debuffs
      if (enemy.status.uncaffeinated) addStatus(enemy.status, 'uncaffeinated', -1);
      if (enemy.status.decaf) addStatus(enemy.status, 'decaf', -1);
      if (enemy.status.frost) addStatus(enemy.status, 'frost', -1);

      rollEnemyIntent(enemy);
      if (!checkVictory()) renderCombat();
    }, delay);
    delay += 380;
  });

  // Next Player Turn
  setTimeout(() => {
    if (state.hp <= 0 || checkVictory()) return;
    combat.turn += 1;
    // Block retain logic
    let retainCap = (combat.playerStatus.foam || 0) + (hasRelic('insulated_tumbler') ? 8 : 0);
    combat.block = Math.min(combat.block, retainCap);

    // Oatmilk Carton Turn 2
    if (combat.turn === 2 && hasRelic('oatmilk_carton')) {
      combat.block += 10;
      addStatus(combat.playerStatus, 'precision', 1);
      spawnFloat('player', '+10 BLK', 'block');
    }

    // Decay player debuffs
    if (combat.playerStatus.uncaffeinated) addStatus(combat.playerStatus, 'uncaffeinated', -1);
    if (combat.playerStatus.decaf) addStatus(combat.playerStatus, 'decaf', -1);

    combat.energy = Math.min(combat.maxEnergy, combat.energy + combat.energyPerTurn);
    combat.cardsPlayedThisTurn = 0;
    combat.attacksPlayedThisTurn = 0;
    combat.skillsPlayedThisTurn = 0;

    const bonusDraw = ((combat.playerStatus.caffeineRush || 0) >= 3 ? 1 : 0) + (hasRelic('drive_thru_headset') ? 1 : 0);
    drawCards(5 + bonusDraw);
    combat.dealAnim = true;
    combat.busy = false;
    renderCombat();
  }, delay + 180);
}

function checkVictory() {
  if (!combat) return false;
  if (combat.enemies.every(e => e.dead)) {
    combat.busy = true;
    if (hasRelic('tip_jar')) changeHp(5);
    const isBoss = combat.type === 'boss';
    const isElite = combat.type === 'elite';

    if (isBoss) {
      state.stats.bossesSlain += 1;
      if (hasRelic('black_card')) addStars(30);
      if (state.act === 4) {
        setTimeout(() => finishRun(true), 600);
        return true;
      }
    }

    const baseStars = isBoss ? 95 : isElite ? 52 : 22;
    const starsReward = baseStars + Math.floor(Math.random() * 14);
    const rewards = {
      stars: starsReward,
      cards: rollCardChoices(3, isElite, isBoss),
      relic: (isElite || isBoss) ? (isBoss ? 'golden_portafilter' : null) : null,
      randomRelic: isElite,
      potion: Math.random() < (isElite ? 0.8 : 0.42) ? Object.keys(POTIONS)[Math.floor(Math.random() * Object.keys(POTIONS).length)] : null,
      isBoss
    };
    if (isBoss && state.relics.includes('golden_portafilter')) rewards.relic = null;

    state.rewards = rewards;
    state.screen = 'reward';
    Sound.play('victory');
    saveRun();
    setTimeout(() => renderCurrentScreen(), 420);
    return true;
  }
  return false;
}

/* ============================================================
   11. UI RENDERING HELPERS
   ============================================================ */
function toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2200);
}

const FX = {
  canvas: null, ctx: null, parts: [], projs: [], rings: [], raf: null,
  init() {
    this.canvas = document.getElementById('fx-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    window.addEventListener('resize', () => this.resize());
  },
  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },
  burst(x, y, color = '#ffd54f', count = 16, speed = 5) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.95) * speed;
      this.parts.push({
        x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.5,
        r: 2 + Math.random() * 4.5, life: 1, decay: 0.022 + Math.random() * 0.028, color
      });
    }
    this.ensureLoop();
  },
  slashes: [],
  slash(x, y, color = '#ffd54f', angle = -0.55, len = 128) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    this.slashes.push({ x, y, color, angle, len, life: 1 });
    this.ensureLoop();
  },
  runeCircle(x, y, color = '#2ecc71', maxR = 66) {
    this.ring(x, y, color, maxR);
    this.ring(x, y, '#efd08a', maxR * 0.65);
    this.burst(x, y, color, 16, 3.8);
  },
  secretSigil(x, y) {
    this.ring(x, y, '#00c98d', 58);
    this.burst(x, y, '#7dcea0', 14, 3.2);
  },
  finisherFlash(color = 'rgba(239,208,138,0.38)') {
    const app = document.getElementById('app');
    if (!app) return;
    const fl = document.createElement('div');
    fl.className = 'vfx-screen-flash';
    fl.style.background = `radial-gradient(circle at 50% 45%, ${color}, transparent 72%)`;
    app.appendChild(fl);
    setTimeout(() => fl.remove(), 420);
    app.classList.remove('screen-shake-heavy');
    void app.offsetWidth;
    app.classList.add('screen-shake-heavy');
  },
  playCardVFX(c, targets) {
    const pEl = document.querySelector('.combatant.player .combatant-art');
    const pr = pEl ? pEl.getBoundingClientRect() : null;
    const px = pr ? pr.left + pr.width / 2 : window.innerWidth * 0.25;
    const py = pr ? pr.top + pr.height / 2 : window.innerHeight * 0.35;
    const nm = (c.name || '').toLowerCase();
    const id = (c.id || '').toLowerCase();

    // High-cost 4-5 Energy Finishers: cinematic vignette flash + heavy shake + dual shockwaves
    if ((c.effCost || 0) >= 4) {
      FX.finisherFlash(c.frost ? 'rgba(93,173,226,0.42)' : 'rgba(239,208,138,0.45)');
      targets.forEach(t => {
        const tEl = document.querySelector(`[data-euid="${t.uid}"] .combatant-art`);
        if (tEl) {
          const tr = tEl.getBoundingClientRect();
          FX.ring(tr.left + tr.width/2, tr.top + tr.height/2, '#efd08a', 118);
          FX.ring(tr.left + tr.width/2, tr.top + tr.height/2, '#ff6b35', 86);
        }
      });
    }

    // Attack-specific themes
    if (c.dmg || c.consumeChargeDmg) {
      const isFrost = !!(c.frost || nm.includes('frap') || nm.includes('matcha') || nm.includes('ice') || nm.includes('frost'));
      const isFire = !!(c.scald || nm.includes('caramel') || nm.includes('scald') || nm.includes('burn') || nm.includes('hot'));
      const isBakery = !!(c.makeCrumbs || nm.includes('croissant') || nm.includes('cake') || (c.hits && c.hits > 1) || (typeof state !== 'undefined' && state && state.heroId === 'duy'));
      const isBlade = nm.includes('blade') || nm.includes('strike') || nm.includes('espresso') || nm.includes('ristretto') || id.includes('excalibur');
      const pStyle = isFrost ? 'frost' : (isFire ? 'fire' : (isBakery ? 'blade' : 'espresso'));

      targets.forEach(t => {
        const tEl = document.querySelector(`[data-euid="${t.uid}"] .combatant-art`);
        const tr = tEl ? tEl.getBoundingClientRect() : null;
        const tx = tr ? tr.left + tr.width / 2 : window.innerWidth * 0.72;
        const ty = tr ? tr.top + tr.height / 2 : window.innerHeight * 0.35;

        FX.projectile('.combatant.player .combatant-art', `[data-euid="${t.uid}"] .combatant-art`, pStyle);

        if (isFrost) {
          FX.ring(tx, ty, '#5dade2', 82);
          FX.burst(tx, ty, '#a9dfbf', 14, 5.2);
          FX.burst(tx, ty, '#85c1e9', 10, 4.4);
        } else if (isFire) {
          FX.ring(tx, ty, '#ff6b35', 76);
          FX.burst(tx, ty, '#ff9f43', 16, 5.8);
        } else if (isBakery) {
          const hitCount = Math.min(4, c.hits || 2);
          for (let h = 0; h < hitCount; h++) {
            setTimeout(() => {
              FX.slash(tx + (Math.random()-0.5)*28, ty + (Math.random()-0.5)*24, '#efd08a', -0.9 + h * 0.65, 92);
              FX.burst(tx, ty, '#f5cba7', 8, 4.5);
            }, h * 65);
          }
        } else if (isBlade) {
          FX.slash(tx, ty, '#ffd54f', -0.55, 128);
          FX.burst(tx, ty, '#ffbe55', 14, 5.6);
        } else {
          FX.slash(tx, ty, '#efd08a', -0.35, 108);
          FX.burst(tx, ty, '#ffd54f', 10, 4.6);
        }

        // Lifesteal siphon orbs returning to hero
        if (c.lifesteal) {
          setTimeout(() => {
            FX.projectile(`[data-euid="${t.uid}"] .combatant-art`, '.combatant.player .combatant-art', 'lifesteal');
            FX.burst(px, py, '#ff6b81', 10, 3.6);
          }, 120);
        }
      });
    }

    // Defensive / Utility VFX
    if (c.block || c.doubleBlock || c.foam) {
      FX.ring(px, py, '#5dade2', 88);
      FX.ring(px, py, '#efd08a', 60);
      FX.burst(px, py, '#85c1e9', 10, 3.2);
    }
    if (c.divineShield) {
      FX.ring(px, py, '#ffeaa7', 96);
      FX.burst(px, py, '#ffffff', 16, 3.5);
    }
    if (c.secret) {
      FX.secretSigil(px, py - 36);
    }
    if (c.summon) {
      FX.runeCircle(px + 84, py + 28, '#2ecc71', 64);
    }
  },

  ring(x, y, color = '#5dade2', maxR = 72) {
    if (!this.ctx) this.init();
    if (!this.ctx) return;
    this.rings.push({ x, y, r: 10, maxR, life: 1, color });
    this.ensureLoop();
  },
  projectile(fromSel, toSel, style = 'espresso', onHit = null) {
    if (!this.ctx) this.init();
    const fEl = typeof fromSel === 'string' ? document.querySelector(fromSel) : fromSel;
    const tEl = typeof toSel === 'string' ? document.querySelector(toSel) : toSel;
    if (!this.ctx || !fEl || !tEl) { if (onHit) onHit(); return; }
    const fr = fEl.getBoundingClientRect(), tr = tEl.getBoundingClientRect();
    const sx = fr.left + fr.width / 2, sy = fr.top + fr.height * 0.42;
    const ex = tr.left + tr.width / 2, ey = tr.top + tr.height * 0.42;
    const palette = {
      espresso: '#ffd54f',
      frost: '#5dade2',
      fire: '#ff6b35',
      blade: '#efd08a',
      lifesteal: '#ff5277',
      enemy: '#ff4757'
    };
    this.projs.push({
      sx, sy, ex, ey, t: 0, dur: 0.22, color: palette[style] || '#ffd54f', style, onHit, arc: style === 'enemy' ? -38 : -54
    });
    this.ensureLoop();
  },
  ensureLoop() {
    if (!this.raf) this.raf = requestAnimationFrame(() => this.loop());
  },
  loop() {
    if (!this.ctx) return;
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Diagonal blade / crescent slashes
    if (this.slashes) {
      for (let i = this.slashes.length - 1; i >= 0; i--) {
        const sl = this.slashes[i];
        sl.life -= 0.085;
        if (sl.life <= 0) { this.slashes.splice(i, 1); continue; }
        this.ctx.save();
        this.ctx.translate(sl.x, sl.y);
        this.ctx.rotate(sl.angle);
        this.ctx.globalAlpha = Math.max(0, sl.life);
        this.ctx.strokeStyle = sl.color;
        this.ctx.lineWidth = 7 * sl.life + 1;
        this.ctx.lineCap = 'round';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, sl.len * 0.45, -Math.PI * 0.35, Math.PI * 0.35);
        this.ctx.stroke();
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2.4 * sl.life;
        this.ctx.beginPath();
        this.ctx.arc(0, 0, sl.len * 0.45, -Math.PI * 0.28, Math.PI * 0.28);
        this.ctx.stroke();
        this.ctx.restore();
      }
    }

    // Expanding shockwave rings
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const rg = this.rings[i];
      rg.r += (rg.maxR - rg.r) * 0.16 + 1.5;
      rg.life -= 0.045;
      if (rg.life <= 0) { this.rings.splice(i, 1); continue; }
      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, rg.life);
      this.ctx.strokeStyle = rg.color;
      this.ctx.lineWidth = 4 * rg.life;
      this.ctx.beginPath();
      this.ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();
    }

    // Glowing projectile arcs
    for (let i = this.projs.length - 1; i >= 0; i--) {
      const p = this.projs[i];
      p.t += 0.055;
      const u = Math.min(1, p.t / p.dur);
      const x = p.sx + (p.ex - p.sx) * u;
      const y = p.sy + (p.ey - p.sy) * u + Math.sin(u * Math.PI) * p.arc;
      // Trail spark
      this.parts.push({ x, y, vx: (Math.random() - 0.5) * 1.4, vy: (Math.random() - 0.5) * 1.4, r: 3.5, life: 0.7, decay: 0.07, color: p.color });
      this.ctx.save();
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = 18;
      this.ctx.fillStyle = '#fff';
      this.ctx.beginPath();
      this.ctx.arc(x, y, p.style === 'blade' ? 9 : 7, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(x, y, p.style === 'blade' ? 14 : 11, 0, Math.PI * 2);
      this.ctx.globalAlpha = 0.55;
      this.ctx.fill();
      this.ctx.restore();
      if (u >= 1) {
        this.ring(p.ex, p.ey, p.color, 64);
        this.burst(p.ex, p.ey, p.color, 18, 6.2);
        if (p.onHit) p.onHit();
        this.projs.splice(i, 1);
      }
    }

    // Particles
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      p.x += p.vx; p.y += p.vy; p.vy += 0.13; p.life -= p.decay;
      if (p.life <= 0) { this.parts.splice(i, 1); continue; }
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.globalAlpha = 1;
    if (this.parts.length || this.projs.length || this.rings.length || (this.slashes && this.slashes.length)) this.raf = requestAnimationFrame(() => this.loop());
    else this.raf = null;
  }
};

function showPhaseBanner(text) {
  const b = document.createElement('div');
  b.className = 'phase-banner';
  b.textContent = text;
  document.body.appendChild(b);
  setTimeout(() => b.remove(), 2200);
}

function shakeScreen(big = false) {
  const app = document.getElementById('app');
  if (!app) return;
  app.classList.remove('shake-sm', 'shake-lg');
  void app.offsetWidth;
  app.classList.add(big ? 'shake-lg' : 'shake-sm');
}

function spawnFloat(anchorId, text, cls = 'dmg') {
  let targetEl = anchorId === 'player'
    ? document.querySelector('.combatant.player')
    : document.querySelector(`[data-euid="${anchorId}"]`);
  const rect = targetEl ? targetEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
  const div = document.createElement('div');
  div.className = `float-num ${cls}`;
  div.textContent = text;
  div.style.left = (rect.left + rect.width / 2 + (Math.random() - 0.5) * 30) + 'px';
  div.style.top = (rect.top + 18) + 'px';
  document.body.appendChild(div);
  setTimeout(() => div.remove(), 980);
  const fxCol = cls === 'block' ? '#5dade2' : cls === 'heal' ? '#58d68d' : cls === 'special' ? '#ffd54f' : cls === 'buff' ? '#f7dc6f' : '#ff6b6b';
  FX.burst(rect.left + rect.width / 2, rect.top + 38, fxCol, cls === 'special' ? 22 : 10, cls === 'special' ? 7 : 4.2);
}

function openModal(title, htmlContent) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = htmlContent;
  document.getElementById('modal').classList.add('open');
}
function closeModal() {
  document.getElementById('modal').classList.remove('open');
}


function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      const p = document.documentElement.requestFullscreen?.();
      if (p && p.catch) p.catch(() => toast('Fullscreen blocked by browser preview'));
    } else {
      document.exitFullscreen?.();
    }
  } catch (e) {
    toast('Fullscreen unavailable here');
  }
}
function syncFullscreenLabels() {
  const active = !!document.fullscreenElement;
  const b = document.getElementById('btn-fullscreen');
  if (b) b.innerHTML = active ? `${ICO.exitfs(13)} Exit` : `${ICO.fullscreen(13)} Full`;
  const tb = document.getElementById('t-fullscreen');
  if (tb) tb.textContent = active ? 'Exit Fullscreen' : 'Fullscreen';
}
document.addEventListener('fullscreenchange', syncFullscreenLabels);

function updateHUD() {
  const top = document.getElementById('topbar');
  const sub = document.getElementById('hud-bar-sub');
  const show = state && state.screen !== 'title' && state.screen !== 'select';
  top.classList.toggle('active', !!show);
  sub.classList.toggle('active', !!show);
  if (!show) return;

  document.getElementById('hud-hero-name').textContent = state.heroName;
  document.getElementById('hud-hp').innerHTML = `${ICO.hp(12)} ${state.hp}/${state.maxHp}`;
  document.getElementById('hud-stars').innerHTML = `${ICO.star(12)} ${state.stars}`;
  const node = state.map.find(n => n.id === state.currentNodeId);
  const fl = node ? node.floor + 1 : 0;
  document.getElementById('hud-floor').textContent = `Act ${state.act} · Fl ${fl}/${ACTS[state.act - 1].floors}`;
  document.getElementById('hud-deck-cnt').textContent = state.deck.length;

  const sh = document.getElementById('hud-shift');
  if (state.shift > 0) { sh.style.display = 'inline-flex'; sh.textContent = `Shift ${state.shift}`; }
  else sh.style.display = 'none';

  // Relics
  const rStrip = document.getElementById('relics-strip');
  rStrip.innerHTML = state.relics.map(id => {
    const r = RELICS[id];
    return r ? `<div class="relic-chip" title="${r.name}: ${r.desc}" data-relic="${id}">${ICO.gem(13)}</div>` : '';
  }).join('');
  rStrip.querySelectorAll('.relic-chip').forEach(el => {
    el.addEventListener('click', () => {
      const r = RELICS[el.dataset.relic];
      if (r) openModal(`${r.icon} ${r.name}`, `<p style="font-size:15px;line-height:1.5">${r.desc}</p><p style="color:var(--sb-gold-bright);font-size:12px">Rarity: ${r.rarity}</p>`);
    });
  });

  // Potions
  const pStrip = document.getElementById('potions-strip');
  pStrip.innerHTML = state.potions.map((pid, idx) => {
    if (!pid) return `<div class="potion-slot" title="Empty Drink Slot"></div>`;
    const p = POTIONS[pid];
    return `<div class="potion-slot filled" data-pidx="${idx}" title="${p.name}: ${p.desc}">${ICO.flask(14)}</div>`;
  }).join('');
  pStrip.querySelectorAll('.potion-slot.filled').forEach(el => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.pidx);
      const pid = state.potions[idx];
      const p = POTIONS[pid];
      if (!p) return;
      if (state.screen === 'combat') {
        usePotion(idx);
      } else {
        openModal(`${p.icon} ${p.name}`, `<p>${p.desc}</p><p style="color:var(--sb-muted);font-size:12px">Drink slots can be used during combat.</p><button class="btn-danger" id="discard-pot">Discard Drink</button>`);
        document.getElementById('discard-pot')?.addEventListener('click', () => {
          state.potions[idx] = null; closeModal(); updateHUD(); saveRun();
        });
      }
    });
  });
}

function renderCardHTML(cardObj, extraClass = '') {
  const c = getCardData(cardObj);
  const inCombat = !!(state && state.screen === 'combat');
  const canAfford = !combat || !inCombat || (!c.unplayable && c.effCost >= 0 && c.effCost <= combat.energy);
  const costText = c.effCost < 0 ? 'X' : c.effCost;
  const costCls = c.costOverride !== undefined && c.costOverride < c.cost ? 'reduced' : (c.unplayable ? 'unplayable-cost' : '');
  const stateCls = inCombat && !extraClass ? (canAfford ? 'playable' : 'unplayable') : '';
  return `<div class="card type-${c.type} rarity-${c.rarity} ${c.upgraded ? 'upgraded' : ''} ${stateCls} ${extraClass}">
    <div class="card-cost ${costCls}">${costText}</div>
    <div class="card-name">${c.displayName}</div>
    <div class="card-art">${FANTASY_ART.cardIllustration(c.id, c.icon, c.type, c.name)}</div>
    <div class="card-type-pill">${c.type}</div>
    <div class="card-desc">${c.desc(c)}</div>
    <div class="card-rarity-dot"></div>
  </div>`;
}

function showScreen(scr) {
  if (state) state.screen = scr;
  updateHUD();
  renderCurrentScreen();
}

function renderCurrentScreen() {
  updateHUD();
  const v = document.getElementById('main-view');
  if (!state) { renderTitle(v); return; }
  switch (state.screen) {
    case 'title': renderTitle(v); break;
    case 'select': renderSelect(v); break;
    case 'map': renderMap(v); break;
    case 'combat': renderCombat(v); break;
    case 'reward': renderReward(v); break;
    case 'rest': renderRest(v); break;
    case 'shop': renderShop(v); break;
    case 'event': renderEvent(v); break;
    case 'treasure': renderTreasure(v); break;
    case 'victory': renderEndScreen(v, true); break;
    case 'gameover': renderEndScreen(v, false); break;
    default: renderMap(v);
  }
}

/* ============================================================
   12. SCREEN RENDERERS
   ============================================================ */
function renderTitle(v) {
  const canCont = hasSave();
  v.innerHTML = `<div class="title-hero-bg">${FANTASY_ART.titleBackdrop()}</div>
  <div class="title-vignette"></div>
  <div class="screen-title graphical-title">
    <div class="title-crest-top">
      <div class="title-filigree"></div>
      <h1 class="title-h1 title-gold-bevel">Siren's Spire</h1>
      <div class="title-sub title-sub-fantasy">A Fantasy Coffeehouse Deck-Builder</div>
      <div class="title-filigree"></div>
    </div>

    <div class="title-bottom-dock">
      <div class="title-actions">
        ${canCont ? `<button class="btn-gold btn-ornate" id="btn-continue">Continue Run</button>` : ''}
        <button class="btn-primary btn-ornate" id="btn-new-run">New Campaign</button>
      </div>
      <div class="title-secondary-row">
        <button class="btn-ghost-gold" id="btn-compendium">Compendium</button>
        <button class="btn-ghost-gold" id="btn-howto">How to Play</button>
        <button class="btn-ghost-gold" id="btn-stats">Run History</button>
      </div>
      <div class="title-meta-row">
        <span class="title-shift-pill">
          <span>Shift ${selectedShift}</span>
          <button class="hud-btn" id="t-shift-dec" ${selectedShift <= 0 ? 'disabled' : ''} style="padding:1px 7px">−</button>
          <button class="hud-btn" id="t-shift-inc" ${selectedShift >= meta.maxShift ? 'disabled' : ''} style="padding:1px 7px">+</button>
        </span>
        <button class="hud-btn" id="t-audio-toggle">${Sound.muted ? 'Muted' : 'Sound On'}</button>
        <button class="hud-btn" id="t-fullscreen">${document.fullscreenElement ? 'Exit Full' : 'Fullscreen'}</button>
      </div>
      <div class="title-stats-strip">
        Wins: ${meta.wins} · Runs: ${meta.runs} · ${Object.keys(CARDS).length} Cards · ${Object.keys(RELICS).length} Relics
      </div>
    </div>
  </div>`;

  // Ambient rising golden ember particles
  FX.burst(window.innerWidth * 0.5, window.innerHeight * 0.72, '#efd08a', 18, 2.5);

  document.getElementById('t-shift-dec').addEventListener('click', () => { if (selectedShift > 0) { selectedShift--; renderTitle(v); } });
  document.getElementById('t-shift-inc').addEventListener('click', () => { if (selectedShift < meta.maxShift) { selectedShift++; renderTitle(v); } });
  document.getElementById('t-audio-toggle').addEventListener('click', () => { Sound.toggle(); renderTitle(v); });
  document.getElementById('t-fullscreen').addEventListener('click', toggleFullscreen);
  document.getElementById('btn-new-run').addEventListener('click', () => {
    Sound.init();
    state = { screen: 'select' };
    renderSelect(v);
  });
  document.getElementById('btn-continue')?.addEventListener('click', () => {
    Sound.init();
    if (loadRun()) {
      if (state.heroId === 'dewy') state.heroId = 'duy';
      if (state.heroName === 'Dewy') state.heroName = 'Duy';
      if (state.screen === 'combat') state.screen = 'map';
      renderCurrentScreen();
    }
  });
  document.getElementById('btn-compendium').addEventListener('click', () => openCompendiumModal('cards'));
  document.getElementById('btn-howto').addEventListener('click', () => {
    openModal('How to Play — Siren\'s Spire', `<div style="display:flex;flex-direction:column;gap:10px;font-size:14.5px;line-height:1.5;color:#e5efe9">
      <p><strong>1. Stacking Energy (Max 6):</strong> You start with <strong>3 Energy</strong> and gain <strong>+3 every turn</strong> — unused Energy <strong>banks up to 6</strong> so you can unleash huge 4 & 5-cost finishers!</p>
      <p><strong>2. Watch Enemy Intents:</strong> Floating tags above enemies telegraph their next move. Click an enemy to target it before playing single-target cards.</p>
      <p><strong>3. Espresso Charge & Combos:</strong> Filling all 5 Charge pips triggers <strong>Over-Extract!</strong> (auto-deals 10 damage to ALL enemies and grants +1 Energy).</p>
      <p><strong>4. Hearthstone Keywords:</strong> <em>Battlecry</em> (instant effect), <em>Combo</em> (bonus if another card was played this turn), <em>Discover</em> (pick 1 of 3 cards to hand), <em>Divine Shield</em> (negates next hit completely), <em>Secret</em> (hidden trap triggered on hit), <em>Lifesteal</em> (heal equal to damage dealt), and <em>Summon / Taunt</em> (helper units).</p>
      <div style="border-top:1px solid rgba(203,162,88,0.3);padding-top:8px;margin-top:2px;font-size:13.5px">
        <p style="margin-bottom:6px"><strong>5. Controls — Desktop, Controller & Mobile:</strong></p>
        <p style="margin:3px 0"><strong>Mouse:</strong> Click cards, enemies, buttons, and top-bar Drinks directly.</p>
        <p style="margin:3px 0"><strong>Keyboard:</strong> <strong>1–9/0</strong> play cards · <strong>A/D</strong> or <strong>←/→</strong> navigate · <strong>↑/↓</strong> or <strong>Tab</strong> cycle enemy target · <strong>Enter/Space</strong> confirm · <strong>E</strong> End Turn · <strong>Z/X/C</strong> Drinks · <strong>V</strong> Deck · <strong>M</strong> Map · <strong>F</strong> Fullscreen · <strong>Esc</strong> Back/Menu.</p>
        <p style="margin:3px 0"><strong>Controller (Xbox / PlayStation):</strong> <strong>D-Pad / Left Stick</strong> navigate · <strong>LB/RB</strong> target enemy · <strong>A/✕</strong> confirm/play · <strong>B/○</strong> back · <strong>X/□</strong> End Turn · <strong>Y/△</strong> Deck · <strong>Start</strong> Menu · <strong>Select</strong> Map.</p>
        <p style="margin:3px 0"><strong>Mobile Touch:</strong> Tap cards to play, tap enemies to target, swipe across relics or hand tray, and tap <strong>Full</strong> for immersive mode. Progress auto-saves!</p>
      </div>
    </div>`);
  });
  document.getElementById('btn-stats').addEventListener('click', () => {
    const rows = meta.history.length
      ? meta.history.map(h => `<div style="display:flex;justify-content:space-between;padding:7px 10px;border-bottom:1px solid rgba(255,255,255,0.08);font-size:13px">
          <span><strong>${h.hero}</strong> · Shift ${h.shift}</span>
          <span>Act ${h.act} · Fl ${h.floor}</span>
          <span style="color:${h.victory ? '#58d68d' : '#ff8a80'};font-weight:800">${h.victory ? 'VICTORY' : 'DEFEAT'}</span>
        </div>`).join('')
      : `<p style="color:var(--sb-muted)">No completed runs yet. Clock in for your first shift!</p>`;
    openModal('Run History & Stats', `<div style="display:flex;gap:14px;margin-bottom:12px;font-weight:700"><span>Wins: ${meta.wins}</span><span>Runs: ${meta.runs}</span><span>Max Shift: ${meta.maxShift}</span></div>${rows}`);
  });
}

function detectCardKeywords(c, descText) {
  const kws = [];
  const d = (descText || '').toLowerCase();
  if (d.includes('battlecry')) kws.push('Battlecry');
  if (d.includes('combo')) kws.push('Combo');
  if (d.includes('discover')) kws.push('Discover');
  if (d.includes('divine shield')) kws.push('Divine Shield');
  if (d.includes('secret')) kws.push('Secret');
  if (d.includes('lifesteal')) kws.push('Lifesteal');
  if (d.includes('summon') || d.includes('taunt')) kws.push('Summon / Taunt');
  if (c.exhaust || d.includes('exhaust')) kws.push('Exhaust');
  if (c.retain || d.includes('retain')) kws.push('Retain');
  return kws;
}

function getCardPoolLabel(c) {
  const h = c.hero || 'shared';
  if (h === 'damien') return 'Damien';
  if (h === 'shon') return 'Shon';
  if (h === 'gwen') return 'Gwen';
  if (h === 'duy') return 'Duy';
  if (h === 'basic') return 'Starter';
  if (h === 'token') return 'Token';
  if (c.type === 'Status') return 'Status';
  return 'Shared Menu';
}

function openCompendiumModal(tab = 'cards') {
  const filters = {
    own: 'all',    // all | owned | unowned
    hero: 'all',   // all | damien | shon | gwen | duy | shared
    cost: 'all',   // all | 0 | 1 | 2 | 3 | 4 | 5
    type: 'all',   // all | Attack | Skill | Power | Status
    upgraded: false
  };

  const renderTab = t => {
    const allCards = Object.values(CARDS);
    const totalOwned = allCards.filter(c => isCardOwned(c.id)).length;
    const totalUnowned = allCards.length - totalOwned;
    let body = '';

    if (t === 'cards') {
      const filtered = allCards.filter(c => {
        const owned = isCardOwned(c.id);
        if (filters.own === 'owned' && !owned) return false;
        if (filters.own === 'unowned' && owned) return false;
        const pool = (c.hero || 'shared').toLowerCase();
        if (filters.hero !== 'all') {
          if (filters.hero === 'shared') {
            if (['damien', 'shon', 'gwen', 'duy'].includes(pool)) return false;
          } else if (pool !== filters.hero) return false;
        }
        const costVal = c.cost;
        if (filters.cost !== 'all') {
          if (String(costVal) !== String(filters.cost)) return false;
        }
        if (filters.type !== 'all' && c.type !== filters.type) return false;
        return true;
      });

      const cardsHtml = filtered.length
        ? filtered.map(c => {
            const owned = isCardOwned(c.id);
            const cardObj = makeCard(c.id, filters.upgraded && !!c.up);
            const data = getCardData(cardObj);
            const desc = data.desc(data);
            const kws = detectCardKeywords(data, desc);
            const poolLbl = getCardPoolLabel(c);
            return `<div class="comp-card-slot ${owned ? 'is-owned' : 'is-unowned'}">
              <div class="comp-own-badge ${owned ? 'owned' : 'locked'}">${owned ? 'OWNED' : 'NOT OWNED'}</div>
              ${renderCardHTML(cardObj, 'comp-card-preview')}
              <div class="comp-card-meta">
                <span class="comp-pool-tag">${poolLbl}</span>
                <span class="comp-rarity-tag">${c.rarity || 'Common'}</span>
                ${kws.map(k => `<span class="comp-kw-tag">${k}</span>`).join('')}
              </div>
            </div>`;
          }).join('')
        : `<p class="comp-empty">No cards match the selected filters.</p>`;

      body = `
        <div class="comp-summary-bar">
          Showing <strong>${filtered.length}</strong> of <strong>${allCards.length}</strong> Cards
          · <span class="comp-sum-owned">${totalOwned} Owned</span>
          · <span class="comp-sum-locked">${totalUnowned} Not Owned</span>
        </div>
        <div class="comp-filter-panel">
          <div class="comp-filter-row">
            <span class="comp-flbl">Status</span>
            ${[['all','All'],['owned','Owned'],['unowned','Not Owned']].map(([v,lbl]) =>
              `<button class="comp-chip ${filters.own===v?'active':''}" data-fown="${v}">${lbl}</button>`
            ).join('')}
            <button class="comp-chip comp-up-toggle ${filters.upgraded?'active':''}" id="comp-up-btn">+ Upgraded</button>
          </div>
          <div class="comp-filter-row">
            <span class="comp-flbl">Hero</span>
            ${[['all','All'],['damien','Damien'],['shon','Shon'],['gwen','Gwen'],['duy','Duy'],['shared','Shared Menu']].map(([v,lbl]) =>
              `<button class="comp-chip ${filters.hero===v?'active':''}" data-fhero="${v}">${lbl}</button>`
            ).join('')}
          </div>
          <div class="comp-filter-row">
            <span class="comp-flbl">Cost</span>
            ${['all','0','1','2','3','4','5'].map(v =>
              `<button class="comp-chip ${filters.cost===v?'active':''}" data-fcost="${v}">${v==='all'?'All':v}</button>`
            ).join('')}
          </div>
          <div class="comp-filter-row">
            <span class="comp-flbl">Type</span>
            ${[['all','All'],['Attack','Attack'],['Skill','Skill'],['Power','Power'],['Status','Status']].map(([v,lbl]) =>
              `<button class="comp-chip ${filters.type===v?'active':''}" data-ftype="${v}">${lbl}</button>`
            ).join('')}
          </div>
        </div>
        <div class="comp-cards-grid">${cardsHtml}</div>
      `;
    } else if (t === 'relics') {
      body = `<div class="comp-grid">${Object.values(RELICS).map(r => `<div class="comp-item"><strong>${r.icon} ${r.name}</strong> <span style="opacity:0.7;font-size:11px">(${r.rarity})</span><br>${r.desc}</div>`).join('')}</div>`;
    } else {
      body = `<div class="comp-grid">${Object.values(POTIONS).map(p => `<div class="comp-item"><strong>${p.icon} ${p.name}</strong><br>${p.desc}</div>`).join('')}</div>`;
    }

    openModal('Card, Relic & Drink Compendium', `
      <div class="comp-tabs">
        <button class="comp-tab ${t === 'cards' ? 'active' : ''}" data-ct="cards">Cards (${allCards.length})</button>
        <button class="comp-tab ${t === 'relics' ? 'active' : ''}" data-ct="relics">Relics (${Object.keys(RELICS).length})</button>
        <button class="comp-tab ${t === 'potions' ? 'active' : ''}" data-ct="potions">Drinks (${Object.keys(POTIONS).length})</button>
      </div>
      ${body}
    `);

    const mb = document.getElementById('modal-body');
    if (mb) mb.scrollTop = 0;

    document.querySelectorAll('[data-ct]').forEach(b => b.addEventListener('click', () => renderTab(b.dataset.ct)));
    document.querySelectorAll('[data-fown]').forEach(b => b.addEventListener('click', () => { filters.own = b.dataset.fown; renderTab('cards'); }));
    document.querySelectorAll('[data-fhero]').forEach(b => b.addEventListener('click', () => { filters.hero = b.dataset.fhero; renderTab('cards'); }));
    document.querySelectorAll('[data-fcost]').forEach(b => b.addEventListener('click', () => { filters.cost = b.dataset.fcost; renderTab('cards'); }));
    document.querySelectorAll('[data-ftype]').forEach(b => b.addEventListener('click', () => { filters.type = b.dataset.ftype; renderTab('cards'); }));
    const upBtn = document.getElementById('comp-up-btn');
    if (upBtn) upBtn.addEventListener('click', () => { filters.upgraded = !filters.upgraded; renderTab('cards'); });
  };
  renderTab(tab);
}

function renderSelect(v) {
  v.innerHTML = `<div class="screen-select">
    <h2 class="section-heading">Clock In — Choose Your Barista</h2>
    <p class="section-sub">Each hero starts with a unique 10-card deck, signature Relic, and custom card pool.</p>
    <div class="hero-grid">
      ${HEROES.map(h => `
        <div class="hero-card ${selectedHeroId === h.id ? 'selected' : ''}" data-hid="${h.id}">
          <div class="hero-avatar">${SVG.hero(h.id)}</div>
          <h3 class="hero-name">${h.name}</h3>
          <div class="hero-title">${h.title}</div>
          <div class="hero-stats">
            <span style="color:#ff8a80">HP ${h.maxHp}</span>
            <span style="color:var(--sb-gold-bright)">STARS ${h.stars}</span>
          </div>
          <div class="hero-desc">${h.desc}</div>
          <div class="hero-relic-tag">${RELICS[h.relic].icon} <strong>${RELICS[h.relic].name}</strong><br><span style="opacity:0.85">${RELICS[h.relic].desc}</span></div>
        </div>
      `).join('')}
    </div>
    <div class="shift-bar">
      <div>
        <strong style="color:var(--sb-gold-bright)">Shift Difficulty: ${selectedShift}</strong>
        <div style="font-size:11px;color:var(--sb-muted)">${selectedShift === 0 ? 'Standard Run' : `+${selectedShift * 8}% Enemy HP, +${selectedShift * 6}% Damage`}</div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="hud-btn" id="shift-dec" ${selectedShift <= 0 ? 'disabled' : ''}>−</button>
        <button class="hud-btn" id="shift-inc" ${selectedShift >= meta.maxShift ? 'disabled' : ''}>+</button>
        <button class="btn-secondary" id="btn-back-title">Back</button>
        <button class="btn-primary" id="btn-embark">Start Shift →</button>
      </div>
    </div>
  </div>`;

  v.querySelectorAll('.hero-card').forEach(el => {
    el.addEventListener('click', () => {
      selectedHeroId = el.dataset.hid;
      Sound.play('card');
      renderSelect(v);
    });
  });
  document.getElementById('shift-dec').addEventListener('click', () => { if (selectedShift > 0) { selectedShift--; renderSelect(v); } });
  document.getElementById('shift-inc').addEventListener('click', () => { if (selectedShift < meta.maxShift) { selectedShift++; renderSelect(v); } });
  document.getElementById('btn-back-title').addEventListener('click', () => { state = null; renderTitle(v); });
  document.getElementById('btn-embark').addEventListener('click', () => startNewRun(selectedHeroId, selectedShift));
}

function renderMap(v) {
  const actDef = ACTS[state.act - 1];
  const nodes = state.map;
  const maxFloor = actDef.floors - 1;
  const rowH = 66;
  const totalH = (maxFloor + 1) * rowH + 34;

  const curNode = nodes.find(n => n.id === state.currentNodeId);
  const reachableIds = curNode ? curNode.next : nodes.filter(n => n.floor === 0).map(n => n.id);

  const iconFor = { combat: ICO.sword(18), elite: ICO.skull(18), rest: ICO.rest(18), shop: ICO.shop(18), event: ICO.question(18), treasure: ICO.chest(18), boss: ICO.crown(26) };
  const labelFor = { combat: 'Encounter', elite: 'Elite', rest: 'Breakroom', shop: "Joel's Shop", event: 'Event', treasure: 'Supply Closet', boss: 'Boss' };

  const yOf = f => totalH - 36 - f * rowH;

  let linesSvg = '';
  nodes.forEach(n => {
    n.next.forEach(nid => {
      const target = nodes.find(x => x.id === nid);
      if (!target) return;
      const isActive = (curNode && curNode.id === n.id) || (n.visited && target.visited);
      const color = isActive ? '#efd08a' : 'rgba(242,240,235,0.22)';
      const width = isActive ? 3 : 2;
      linesSvg += `<line x1="${n.x}%" y1="${yOf(n.floor)}" x2="${target.x}%" y2="${yOf(target.floor)}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${isActive ? '0' : '5 5'}"/>`;
    });
  });

  let floorLabels = '';
  for (let f = 0; f <= maxFloor; f++) {
    floorLabels += `<div class="node-floor-label" style="top:${yOf(f)}px">F${f + 1}</div>`;
  }

  v.innerHTML = `<div class="screen-map">
    <div class="act-banner">
      <div>
        <h2>Act ${actDef.id}: ${actDef.name}</h2>
        <div style="font-size:12px;color:#cfe0d8">${actDef.subtitle} · ${actDef.floors} Floors</div>
      </div>
      <div class="map-legend">
        <span>${ICO.sword(12)} Battle</span><span>${ICO.skull(12)} Elite</span><span>${ICO.rest(12)} Breakroom</span><span>${ICO.shop(12)} Joel</span><span>${ICO.question(12)} Event</span><span>${ICO.chest(12)} Treasure</span><span>${ICO.crown(12)} Boss</span>
      </div>
    </div>
    <div class="map-container">
      <div class="map-inner" style="height:${totalH}px">
        <svg class="map-svg" viewBox="0 0 100 ${totalH}" preserveAspectRatio="none" style="width:100%;height:${totalH}px">
          ${nodes.map(n => n.next.map(nid => {
            const t = nodes.find(x => x.id === nid);
            if (!t) return '';
            const isActive = (curNode && curNode.id === n.id) || (n.visited && t.visited);
            return `<line x1="${n.x}" y1="${yOf(n.floor)}" x2="${t.x}" y2="${yOf(t.floor)}" stroke="${isActive ? '#efd08a' : 'rgba(242,240,235,0.22)'}" stroke-width="${isActive ? 0.7 : 0.45}" stroke-dasharray="${isActive ? '0' : '1.6 1.2'}"/>`;
          }).join('')).join('')}
        </svg>
        ${floorLabels}
        ${nodes.map(n => {
          const isCur = n.id === state.currentNodeId;
          const isReach = reachableIds.includes(n.id);
          const cls = isCur ? 'current' : n.visited ? 'visited' : isReach ? 'reachable' : 'locked';
          return `<button class="map-node ${n.type} ${cls}" style="left:${n.x}%;top:${yOf(n.floor)}px" data-nid="${n.id}" title="Floor ${n.floor + 1}: ${labelFor[n.type]}">
            <span>${iconFor[n.type]}</span>
          </button>`;
        }).join('')}
      </div>
    </div>
  </div>`;

  v.querySelectorAll('.map-node.reachable').forEach(el => {
    el.addEventListener('click', () => enterNode(el.dataset.nid));
  });
}

function enterNode(nodeId) {
  const node = state.map.find(n => n.id === nodeId);
  if (!node) return;
  node.visited = true;
  state.currentNodeId = node.id;
  state.stats.floorsCleared += 1;
  saveRun();
  Sound.play('card');

  switch (node.type) {
    case 'combat': startCombat('combat'); break;
    case 'elite': startCombat('elite'); break;
    case 'boss': startCombat('boss'); break;
    case 'rest': state.screen = 'rest'; renderCurrentScreen(); break;
    case 'shop': openJoelShop(); break;
    case 'event': openEvent(); break;
    case 'treasure': state.screen = 'treasure'; renderCurrentScreen(); break;
  }
}

function renderCombat(v = document.getElementById('main-view')) {
  if (!combat) return;
  const actDef = ACTS[state.act - 1];
  const chargePips = [0, 1, 2, 3, 4].map(i => `<div class="charge-pip ${i < combat.charge ? 'filled' : ''}"></div>`).join('');

  const pStatuses = Object.entries(combat.playerStatus).map(([k, val]) => {
    const info = STATUS_INFO[k] || { label: k, icon: '•', cls: 'pos', desc: '' };
    return `<span class="status-chip ${info.cls}" title="${info.label}: ${info.desc.replace('{v}', val)}">${info.label.slice(0,3).toUpperCase()} ${val}</span>`;
  }).join('');

  v.innerHTML = `<div class="screen-combat">
    <div class="arena-stage act-bg-${state.act} ${combat.type === 'elite' ? 'is-elite' : ''} ${combat.type === 'boss' ? 'is-boss' : ''} ${state.act === 4 ? 'boss-act4' : ''}" style="background-image:url('${ART_PATHS['bg' + Math.min(4, Math.max(1, state.act))]}')">
      <div class="arena-bg-overlay"></div>
      <div class="arena-title-chip">${actDef.name} · Turn ${combat.turn}</div>
      <div class="arena-counter-line"></div><div class="arena-ambient-fx act-fx-${state.act}" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>

      <!-- Player -->
      ${combat.allies && combat.allies.length ? `<div class="allies-strip">${combat.allies.map(a => `<div class="ally-card ${a.taunt ? 'taunt' : ''}"><div>${a.taunt ? '[TAUNT] ' : ''}${a.name}</div><div style="font-size:9px;color:#cfe0d8">HP ${a.hp}/${a.maxHp}${a.atk ? ` · ATK ${a.atk}` : ''}</div><div class="ally-hp-bar"><div class="ally-hp-fill" style="width:${Math.max(0,(a.hp/a.maxHp)*100)}%"></div></div></div>`).join('')}</div>` : ''}
      <div class="combatant player ${combat.playerStatus.divineShield ? 'has-divine' : ''}">
        <div style="min-height:22px;display:flex;gap:4px;align-items:center">${combat.secrets && combat.secrets.length ? `<span class="secret-badge">SECRET x${combat.secrets.length}</span>` : ''}</div>
        <div class="combatant-art">${SVG.hero(state.heroId)}</div>
        <div class="unit-name">${state.heroName}</div>
        <div class="hp-bar-wrap ${combat.block > 0 ? 'has-block' : ''}">
          ${combat.block > 0 ? `<div class="block-shield">${combat.block}</div>` : ''}
          <div class="hp-bar-fill" style="width:${Math.max(0, (state.hp / state.maxHp) * 100)}%"></div>
          <div class="hp-bar-text">${state.hp} / ${state.maxHp}</div>
        </div>
        <div class="charge-track" title="Espresso Charge (${combat.charge}/5). At 5: Over-Extract! (10 dmg to ALL & +1 Energy)">${chargePips}</div>
        <div class="status-row">${pStatuses}</div>
      </div>

      <!-- Enemies -->
      <div class="enemies-cluster">
        ${combat.enemies.map((e, idx) => {
          const mv = e.intent;
          let intentTxt = '…', intentCls = 'special';
          if (mv && !e.dead) {
            if (mv.type === 'attack') {
              const d = calcAttackDmg(mv.dmg, e.status, combat.playerStatus);
              intentTxt = `${ICO.sword(12)} ${d}${mv.hits > 1 ? `×${mv.hits}` : ''}`;
              intentCls = 'attack';
            } else if (mv.type === 'block') {
              intentTxt = `${ICO.shield(12)} ${mv.block}`;
              intentCls = 'block';
            } else if (mv.type === 'buff') {
              intentTxt = `${ICO.up(12)} Buff${mv.block ? ` +${mv.block}` : ''}`;
              intentCls = 'buff';
            } else if (mv.type === 'debuff') {
              intentTxt = `${ICO.debuff(12)} ${mv.dmg ? `${calcAttackDmg(mv.dmg, e.status, combat.playerStatus)} + ` : ''}Debuff`;
              intentCls = 'debuff';
            }
          }
          const eStatuses = Object.entries(e.status).map(([k, val]) => {
            const info = STATUS_INFO[k] || { label: k, icon: '•', cls: 'pos', desc: '' };
            return `<span class="status-chip ${info.cls}" title="${info.label}: ${info.desc.replace('{v}', val)}">${info.label.slice(0,3).toUpperCase()} ${val}</span>`;
          }).join('');
          return `<div class="combatant enemy ${e.boss ? 'boss-unit' : ''} ${e.isFinal ? 'boss-phase-' + e.phase : ''} ${idx === combat.targetIdx && !e.dead ? 'targeted' : ''} ${e.dead ? 'dead' : ''}" data-eidx="${idx}" data-euid="${e.uid}">
            <div class="intent-badge ${intentCls}">${intentTxt}</div>
            <div class="combatant-art">${SVG.enemy(e.kind, e.phase)}</div>
            <div class="unit-name">${e.name}${e.isFinal ? ` (P${e.phase})` : ''}</div>
            <div class="hp-bar-wrap ${e.block > 0 ? 'has-block' : ''}">
              ${e.block > 0 ? `<div class="block-shield">${e.block}</div>` : ''}
              <div class="hp-bar-fill" style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div>
              <div class="hp-bar-text">${e.hp} / ${e.maxHp}</div>
            </div>
            <div class="status-row">${eStatuses}</div>
          </div>`;
        }).join('')}
      </div>
    </div>

    <div class="combat-controls">
      <div style="display:flex;align-items:center;gap:8px">
        <div class="energy-orb">
          <div class="e-num">${combat.energy}/${combat.maxEnergy}</div>
          <div class="e-lbl">+${combat.energyPerTurn}/turn</div>
        </div>
        <button class="pile-btn" id="btn-draw-pile"><span>Draw</span><span class="p-cnt">${combat.draw.length}</span></button>
        <button class="pile-btn" id="btn-discard-pile"><span>Discard</span><span class="p-cnt">${combat.discard.length}</span></button>
        ${combat.exhaust.length ? `<button class="pile-btn" id="btn-exhaust-pile"><span>Exhaust</span><span class="p-cnt">${combat.exhaust.length}</span></button>` : ''}
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span style="font-size:11px;color:var(--sb-muted);display:none" class="combo-hint">Combo: ${combat.cardsPlayedThisTurn}</span>
        <button class="end-turn-btn" id="btn-end-turn" ${combat.busy ? 'disabled' : ''}>End Turn ↵</button>
      </div>
    </div>

    <div class="hand-zone" id="hand-zone">
      ${combat.hand.map((c, i) => `<div data-hidx="${i}" class="${combat.dealAnim ? 'card-deal-in' : ''}" style="${combat.dealAnim ? `animation-delay:${i * 55}ms` : ''}">${renderCardHTML(c)}</div>`).join('')}
    </div>
  </div>`;

  // Target selection
  v.querySelectorAll('.combatant.enemy').forEach(el => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.eidx);
      if (combat.enemies[idx] && !combat.enemies[idx].dead) {
        combat.targetIdx = idx;
        renderCombat(v);
      }
    });
  });
  // Play card
  v.querySelectorAll('[data-hidx]').forEach(el => {
    el.addEventListener('click', () => playCard(Number(el.dataset.hidx)));
  });
  // Piles
  document.getElementById('btn-draw-pile').addEventListener('click', () => showCardListModal(`Draw Pile (${combat.draw.length})`, combat.draw));
  document.getElementById('btn-discard-pile').addEventListener('click', () => showCardListModal(`Discard Pile (${combat.discard.length})`, combat.discard));
  document.getElementById('btn-exhaust-pile')?.addEventListener('click', () => showCardListModal(`Exhaust Pile (${combat.exhaust.length})`, combat.exhaust));
  document.getElementById('btn-end-turn').addEventListener('click', endTurn);
  combat.dealAnim = false;
}

function renderReward(v) {
  const r = state.rewards;
  if (!r) { showScreen('map'); return; }

  v.innerHTML = `<div class="panel-screen">
    <div class="panel-header">
      <h2>Order Fulfilled!</h2>
      <button class="btn-primary" id="btn-reward-continue">${r.isBoss ? `Advance to Act ${state.act + 1} →` : 'Continue Map →'}</button>
    </div>
    <div class="reward-list">
      ${r.stars ? `<div class="reward-row" id="rw-stars"><span>STARS Collect ${r.stars} Stars${hasRelic('gold_card') ? ' (+25% Gold Card)' : ''}</span><span style="color:var(--sb-gold-bright)">Claim</span></div>` : ''}
      ${r.potion ? `<div class="reward-row" id="rw-potion"><span>${POTIONS[r.potion].icon} ${POTIONS[r.potion].name}</span><span style="color:var(--sb-mint)">Take Drink</span></div>` : ''}
      ${r.randomRelic ? `<div class="reward-row" id="rw-rrelic"><span>🎁 Elite Relic Chest</span><span style="color:var(--sb-gold-bright)">Open</span></div>` : ''}
      ${r.relic ? `<div class="reward-row" id="rw-relic"><span>${RELICS[r.relic].icon} Boss Relic: ${RELICS[r.relic].name}</span><span style="color:var(--sb-gold-bright)">Claim</span></div>` : ''}
    </div>
    ${r.cards && r.cards.length ? `
      <div class="shop-section-title" style="text-align:center">Pick 1 Card to Add to Your Deck</div>
      <div class="cards-row">
        ${r.cards.map((c, i) => `<div data-rci="${i}" style="cursor:pointer">${renderCardHTML(c)}</div>`).join('')}
      </div>
    ` : ''}
  </div>`;

  document.getElementById('rw-stars')?.addEventListener('click', () => { addStars(r.stars); r.stars = 0; Sound.play('coin'); saveRun(); renderReward(v); });
  document.getElementById('rw-potion')?.addEventListener('click', () => {
    const idx = state.potions.findIndex(p => !p);
    if (idx === -1) { toast('Drink belt full!'); return; }
    state.potions[idx] = r.potion; r.potion = null; Sound.play('steam'); updateHUD(); saveRun(); renderReward(v);
  });
  document.getElementById('rw-rrelic')?.addEventListener('click', () => { giveRandomRelic(); r.randomRelic = false; saveRun(); renderReward(v); });
  document.getElementById('rw-relic')?.addEventListener('click', () => { addRelic(r.relic); r.relic = null; saveRun(); renderReward(v); });
  v.querySelectorAll('[data-rci]').forEach(el => {
    el.addEventListener('click', () => {
      const c = r.cards[Number(el.dataset.rci)];
      state.deck.push(c); recordOwnedCard(c.id);
      r.cards = [];
      Sound.play('card');
      toast(`Added ${CARDS[c.id].name} to deck!`);
      saveRun();
      renderReward(v);
    });
  });
  document.getElementById('btn-reward-continue').addEventListener('click', () => {
    const wasBoss = r.isBoss;
    state.rewards = null;
    if (wasBoss && state.act < 4) {
      state.act += 1;
      state.hp = Math.min(state.maxHp, state.hp + Math.round((state.maxHp - state.hp) * 0.75));
      state.map = generateActMap(state.act);
      state.currentNodeId = null;
      if (state.heroId === 'gwen') giveRandomPotion();
      toast(`Welcome to Act ${state.act}: ${ACTS[state.act - 1].name}!`);
    }
    saveRun();
    showScreen('map');
  });
}

function renderRest(v) {
  const healAmt = Math.round(state.maxHp * 0.25);
  v.innerHTML = `<div class="panel-screen">
    <div class="panel-header">
      <h2>The Breakroom</h2>
      <span style="color:var(--sb-muted);font-size:13px">Take a breather before the next rush.</span>
    </div>
    <div class="rest-grid">
      <button class="rest-option" id="rest-heal">
        <div class="ro-icon">${ICO.rest(34)}</div>
        <div class="ro-title">Rest</div>
        <div class="ro-desc">Recover 30% of Max HP (+${healAmt} HP).</div>
      </button>
      <button class="rest-option" id="rest-smith">
        <div class="ro-icon">${ICO.hammer(34)}</div>
        <div class="ro-title">Train / Smith</div>
        <div class="ro-desc">Upgrade any card in your deck to its + version.</div>
      </button>
      <button class="rest-option" id="rest-brew">
        <div class="ro-icon">${ICO.flask(34)}</div>
        <div class="ro-title">Brew a Drink</div>
        <div class="ro-desc">Mix a random Drink Potion for your belt.</div>
      </button>
    </div>
  </div>`;

  document.getElementById('rest-heal').addEventListener('click', () => {
    changeHp(healAmt);
    toast(`Rested! +${healAmt} HP`);
    saveRun();
    showScreen('map');
  });
  document.getElementById('rest-smith').addEventListener('click', () => {
    const elig = state.deck.filter(c => !c.upgraded && CARDS[c.id]?.up);
    if (!elig.length) { toast('All cards are already upgraded!'); return; }
    openModal('Choose a Card to Upgrade (+)', `<div class="cards-row">${elig.map(c => `<div data-upuid="${c.uid}" style="cursor:pointer">${renderCardHTML(c)}</div>`).join('')}</div>`);
    document.querySelectorAll('[data-upuid]').forEach(el => {
      el.addEventListener('click', () => {
        const card = state.deck.find(c => c.uid === el.dataset.upuid);
        if (card) { card.upgraded = true; Sound.play('buff'); toast(`Upgraded ${CARDS[card.id].name}+!`); }
        closeModal();
        saveRun();
        showScreen('map');
      });
    });
  });
  document.getElementById('rest-brew').addEventListener('click', () => {
    giveRandomPotion();
    saveRun();
    showScreen('map');
  });
}

function openJoelShop() {
  const disc = hasRelic('gold_card') ? 0.9 : 1;
  const cardItems = [];
  const used = new Set();
  for (let i = 0; i < 5; i++) {
    let id = randomCardFromPool(i === 4 ? 'Rare' : i >= 2 ? 'Uncommon' : 'Common', true);
    while (used.has(id)) id = randomCardFromPool(null, true);
    used.add(id);
    const rarity = CARDS[id].rarity;
    const base = rarity === 'Rare' ? 160 : rarity === 'Uncommon' ? 90 : 55;
    const sale = i === 1;
    cardItems.push({ card: makeCard(id, false), price: Math.round(base * (sale ? 0.5 : 1) * disc), sale, sold: false });
  }
  const relicPool = Object.values(RELICS).filter(r => r.rarity !== 'Starter' && r.rarity !== 'Boss' && !state.relics.includes(r.id));
  const relicItems = shuffle(relicPool).slice(0, 3).map(r => ({ id: r.id, price: Math.round((r.rarity === 'Rare' ? 240 : 155) * disc), sold: false }));
  const potIds = shuffle(Object.keys(POTIONS)).slice(0, 3);
  const potionItems = potIds.map(id => ({ id, price: Math.round(55 * disc), sold: false }));

  state.shop = {
    line: JOEL_LINES[Math.floor(Math.random() * JOEL_LINES.length)],
    cards: cardItems,
    relics: relicItems,
    potions: potionItems,
    secretUsed: false
  };
  state.screen = 'shop';
  saveRun();
  renderCurrentScreen();
}

function renderShop(v) {
  const sh = state.shop;
  if (!sh) { openJoelShop(); return; }
  const remCost = Math.round(state.removeCost * (hasRelic('black_card') ? 0.5 : 1));

  v.innerHTML = `<div class="panel-screen">
    <div class="panel-header">
      <h2>Joel's Coffee & Gear Shop</h2>
      <button class="btn-primary" id="btn-leave-shop">Leave Shop →</button>
    </div>
    <div class="joel-banner">
      <div class="joel-portrait">${SVG.joel()}</div>
      <div class="joel-bubble">"${sh.line}"</div>
    </div>

    <div class="shop-section-title">Featured Cards</div>
    <div class="cards-row">
      ${sh.cards.map((it, i) => `
        <div class="shop-item-wrap" style="${it.sold ? 'opacity:0.25;pointer-events:none' : 'cursor:pointer'}" data-sci="${i}">
          ${renderCardHTML(it.card)}
          <div class="price-tag ${it.sale ? 'sale' : ''} ${state.stars < it.price ? 'too-expensive' : ''}">${it.sale ? 'SALE ' : ''}STARS ${it.price}</div>
        </div>
      `).join('')}
    </div>

    <div class="shop-section-title">Relics</div>
    <div class="shop-relic-grid">
      ${sh.relics.map((it, i) => {
        const r = RELICS[it.id];
        return `<div class="shop-box ${it.sold ? 'sold' : ''}" data-sri="${i}">
          <div><strong>${r.icon} ${r.name}</strong><div style="font-size:11px;color:#cfe0d8;margin-top:3px">${r.desc}</div></div>
          <div class="price-tag ${state.stars < it.price ? 'too-expensive' : ''}" style="align-self:flex-start">STARS ${it.price}</div>
        </div>`;
      }).join('')}
    </div>

    <div class="shop-section-title">Drink Potions</div>
    <div class="shop-relic-grid">
      ${sh.potions.map((it, i) => {
        const p = POTIONS[it.id];
        return `<div class="shop-box ${it.sold ? 'sold' : ''}" data-spi="${i}">
          <div><strong>${p.icon} ${p.name}</strong><div style="font-size:11px;color:#cfe0d8;margin-top:3px">${p.desc}</div></div>
          <div class="price-tag ${state.stars < it.price ? 'too-expensive' : ''}" style="align-self:flex-start">STARS ${it.price}</div>
        </div>`;
      }).join('')}
    </div>

    <div class="shop-relic-grid" style="margin-top:6px">
      <div class="shop-box" id="shop-remove">
        <div><strong>Void a Receipt (Remove Card)</strong><div style="font-size:11px;color:#cfe0d8;margin-top:3px">Permanently remove 1 card from your deck.</div></div>
        <div class="price-tag ${state.stars < remCost ? 'too-expensive' : ''}" style="align-self:flex-start">STARS ${remCost}</div>
      </div>
      <div class="shop-box ${sh.secretUsed ? 'sold' : ''}" id="shop-secret">
        <div><strong>Joel's Secret Reserve</strong><div style="font-size:11px;color:#cfe0d8;margin-top:3px">Mystery bargain: upgrade 2 random cards or gain a random Rare Card!</div></div>
        <div class="price-tag ${state.stars < 90 ? 'too-expensive' : ''}" style="align-self:flex-start">STARS 90</div>
      </div>
    </div>
  </div>`;

  v.querySelectorAll('[data-sci]').forEach(el => {
    el.addEventListener('click', () => {
      const it = sh.cards[Number(el.dataset.sci)];
      if (it.sold || state.stars < it.price) { toast('Not enough Stars!'); return; }
      state.stars -= it.price; it.sold = true; state.deck.push(it.card); recordOwnedCard(it.card.id);
      sh.line = "Pleasure doing business with you!";
      Sound.play('coin'); saveRun(); renderShop(v);
    });
  });
  v.querySelectorAll('[data-sri]').forEach(el => {
    el.addEventListener('click', () => {
      const it = sh.relics[Number(el.dataset.sri)];
      if (it.sold || state.stars < it.price) { toast('Not enough Stars!'); return; }
      state.stars -= it.price; it.sold = true; addRelic(it.id);
      sh.line = "That relic has seen some wild morning rushes.";
      Sound.play('coin'); saveRun(); renderShop(v);
    });
  });
  v.querySelectorAll('[data-spi]').forEach(el => {
    el.addEventListener('click', () => {
      const it = sh.potions[Number(el.dataset.spi)];
      if (it.sold || state.stars < it.price) { toast('Not enough Stars!'); return; }
      const slot = state.potions.findIndex(p => !p);
      if (slot === -1) { toast('Drink belt is full!'); return; }
      state.stars -= it.price; it.sold = true; state.potions[slot] = it.id;
      sh.line = "Sip responsibly — or don't!";
      Sound.play('coin'); updateHUD(); saveRun(); renderShop(v);
    });
  });
  document.getElementById('shop-remove').addEventListener('click', () => {
    if (state.stars < remCost) { toast('Not enough Stars!'); return; }
    openModal('Void a Receipt — Remove 1 Card', `<div class="cards-row">${state.deck.map(c => `<div data-rmuid="${c.uid}" style="cursor:pointer">${renderCardHTML(c)}</div>`).join('')}</div>`);
    document.querySelectorAll('[data-rmuid]').forEach(el => {
      el.addEventListener('click', () => {
        const idx = state.deck.findIndex(c => c.uid === el.dataset.rmuid);
        if (idx >= 0) {
          state.deck.splice(idx, 1);
          state.stars -= remCost;
          state.removeCost += 30;
          sh.line = "Shredded. What receipt?";
          Sound.play('coin');
        }
        closeModal(); saveRun(); renderShop(v);
      });
    });
  });
  document.getElementById('shop-secret').addEventListener('click', () => {
    if (sh.secretUsed || state.stars < 90) { toast('Not enough Stars!'); return; }
    state.stars -= 90; sh.secretUsed = true;
    if (Math.random() < 0.5) {
      upgradeRandomCard(); upgradeRandomCard();
      sh.line = "Freshly calibrated! Two upgrades straight from the back.";
    } else {
      const r = randomCardFromPool('Rare');
      addCardToDeck(r, true);
      sh.line = `Don't tell corporate I gave you ${CARDS[r].name}+.`;
    }
    Sound.play('coin'); saveRun(); renderShop(v);
  });
  document.getElementById('btn-leave-shop').addEventListener('click', () => showScreen('map'));
}

function openEvent() {
  const idx = Math.floor(Math.random() * EVENTS.length);
  state.event = { idx, result: null };
  state.screen = 'event';
  saveRun();
  renderCurrentScreen();
}

function renderEvent(v) {
  const ev = EVENTS[state.event.idx] || EVENTS[0];
  v.innerHTML = `<div class="panel-screen">
    <div class="panel-header">
      <h2>${ev.title}</h2>
    </div>
    <div class="event-text">${state.event.result || ev.text}</div>
    ${state.event.result
      ? `<button class="btn-primary" id="btn-ev-done" style="align-self:flex-start">Continue Map →</button>`
      : `<div class="event-choices">${ev.choices.map((ch, i) => `
          <button class="event-choice-btn" data-eci="${i}" ${ch.disabled && ch.disabled() ? 'disabled' : ''}>
            ${ch.label}
            <small>${ch.sub}</small>
          </button>
        `).join('')}</div>`}
  </div>`;

  v.querySelectorAll('[data-eci]').forEach(el => {
    el.addEventListener('click', () => {
      const ch = ev.choices[Number(el.dataset.eci)];
      if (ch.disabled && ch.disabled()) return;
      const res = ch.act();
      if (state.hp > 0) {
        state.event.result = res;
        saveRun();
        renderEvent(v);
      }
    });
  });
  document.getElementById('btn-ev-done')?.addEventListener('click', () => showScreen('map'));
}

function renderTreasure(v) {
  v.innerHTML = `<div class="panel-screen" style="text-align:center;align-items:center">
    <div style="color:var(--sb-gold-bright)">${ICO.chest(64)}</div>
    <h2 style="font-family:var(--font-serif);color:var(--sb-gold-bright);margin:0">Supply Closet</h2>
    <p style="max-width:440px;color:#cfe0d8">You found an unlocked Reserve Supply Closet stacked with unclaimed gear and Stars!</p>
    <button class="btn-gold" id="btn-open-chest">Open Supply Chest</button>
  </div>`;
  document.getElementById('btn-open-chest').addEventListener('click', () => {
    addStars(45 + Math.floor(Math.random() * 25));
    giveRandomRelic();
    Sound.play('victory');
    saveRun();
    showScreen('map');
  });
}

function renderEndScreen(v, victory) {
  v.innerHTML = `<div class="screen-title">
    <div style="color:${victory ? 'var(--sb-gold-bright)' : '#ff8a80'}">${victory ? ICO.trophy(64) : ICO.cup(64)}</div>
    <h1 class="title-h1" style="color:${victory ? 'var(--sb-gold-bright)' : '#ff8a80'}">${victory ? 'CITADEL CLEARED!' : 'Shift Ended Early'}</h1>
    <div class="title-sub">${victory ? 'Baron Corporate Malfeasance Has Been Overthrown!' : `Defeated on Act ${state.act} · Floor ${state.stats.floorsCleared}`}</div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;justify-content:center;background:rgba(0,0,0,0.3);padding:12px 20px;border-radius:14px;border:1px solid rgba(203,162,88,0.35);font-size:13px">
      <span>Hero: <strong>${state.heroName}</strong></span>
      <span>Cards Played: <strong>${state.stats.cardsPlayed}</strong></span>
      <span>Enemies Served: <strong>${state.stats.enemiesKilled}</strong></span>
      <span>Bosses Slain: <strong>${state.stats.bossesSlain}</strong></span>
    </div>
    <div class="title-actions">
      <button class="btn-primary" id="btn-play-again">BREW Clock In Again</button>
    </div>
  </div>`;
  document.getElementById('btn-play-again').addEventListener('click', () => {
    state = null;
    renderTitle(v);
  });
}


function openDiscoverModal(poolType = 'menu') {
  const pool = Object.values(CARDS).filter(c => {
    if (c.rarity === 'Starter' || c.type === 'Status' || c.hero === 'token') return false;
    if (poolType === 'drink') return c.name.toLowerCase().includes('latte') || c.name.toLowerCase().includes('brew') || c.name.toLowerCase().includes('frap') || c.name.toLowerCase().includes('tea') || c.name.toLowerCase().includes('drink') || c.name.toLowerCase().includes('refresher');
    return true;
  });
  const picks = shuffle(pool).slice(0, 3).map(c => makeCard(c.id, false));
  openModal('Discover — Pick 1 Card to Add to Hand', `<div class="cards-row">${picks.map((c, i) => `<div data-disc="${i}" style="cursor:pointer">${renderCardHTML(c)}</div>`).join('')}</div>`);
  document.querySelectorAll('[data-disc]').forEach(el => {
    el.addEventListener('click', () => {
      const card = picks[Number(el.dataset.disc)];
      if (combat && combat.hand.length < 10) {
        combat.hand.push(card);
        toast(`Discovered ${CARDS[card.id].name}!`);
        Sound.play('card');
      }
      closeModal();
      renderCombat();
    });
  });
}

function showCardListModal(title, list) {
  if (!list || !list.length) {
    openModal(title, `<p style="color:var(--sb-muted)">Empty.</p>`);
    return;
  }
  openModal(title, `<div class="cards-row">${list.map(c => renderCardHTML(c)).join('')}</div>`);
}

/* ============================================================
   13. GLOBAL HUD & KEYBOARD BINDINGS
   ============================================================ */
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.getElementById('btn-mute').addEventListener('click', () => Sound.toggle());
document.getElementById('btn-fullscreen')?.addEventListener('click', toggleFullscreen);
document.getElementById('btn-fullscreen') && (document.getElementById('btn-fullscreen').innerHTML = `${ICO.fullscreen(13)} Full`);
document.getElementById('btn-view-deck').addEventListener('click', () => {
  if (state && state.deck) showCardListModal(`Your Deck (${state.deck.length} Cards)`, state.deck);
});
document.getElementById('btn-view-map').addEventListener('click', () => {
  if (!state) return;
  if (state.screen === 'combat') { toast('Finish the battle first!'); return; }
  showScreen('map');
});
document.getElementById('btn-menu').addEventListener('click', () => {
  openModal('Shift Menu', `<div style="display:flex;flex-direction:column;gap:10px;max-width:300px;margin:0 auto">
    <button class="btn-primary" id="m-resume">Resume Shift</button>
    <button class="btn-secondary" id="m-save-exit">Save & Return to Title</button>
    <button class="btn-danger" id="m-abandon">Abandon Shift</button>
  </div>`);
  document.getElementById('m-resume').addEventListener('click', closeModal);
  document.getElementById('m-save-exit').addEventListener('click', () => { saveRun(); closeModal(); state = null; updateHUD(); renderTitle(document.getElementById('main-view')); });
  document.getElementById('m-abandon').addEventListener('click', () => { clearSave(); closeModal(); state = null; updateHUD(); renderTitle(document.getElementById('main-view')); });
});

/* ============================================================
   13b. UNIFIED KEYBOARD, FOCUS & GAMEPAD CONTROLLER SUPPORT (v0.12)
   ============================================================ */
let _focusIdx = -1;

function getFocusableItems() {
  const modal = document.getElementById('modal');
  if (modal && modal.classList.contains('open')) {
    return Array.from(modal.querySelectorAll('button:not([disabled]), [data-ct], [data-fown], [data-fhero], [data-fcost], [data-ftype], [data-disc], [data-upuid], [data-rmuid]'));
  }
  if (combat && state?.screen === 'combat') {
    const cards = Array.from(document.querySelectorAll('#hand-zone [data-hidx]'));
    if (cards.length) return cards;
    const endBtn = document.getElementById('btn-end-turn');
    return endBtn && !endBtn.disabled ? [endBtn] : [];
  }
  return Array.from(document.querySelectorAll('#main-view button:not([disabled]), #main-view .hero-card, #main-view .map-node.available, #main-view .shop-item:not(.sold), #main-view .event-choice, #main-view .reward-opt, #main-view [data-rci], #main-view [data-hid], #main-view .rest-option'));
}

function clearFocusRing() {
  document.querySelectorAll('.pad-focused').forEach(el => el.classList.remove('pad-focused'));
}

function setFocusIndex(idx) {
  const items = getFocusableItems();
  if (!items.length) { _focusIdx = -1; clearFocusRing(); return; }
  _focusIdx = ((idx % items.length) + items.length) % items.length;
  clearFocusRing();
  const el = items[_focusIdx];
  el.classList.add('pad-focused');
  if (el.scrollIntoView) {
    try { el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' }); } catch (e) {}
  }
}

function moveFocus(delta) {
  const items = getFocusableItems();
  if (!items.length) return;
  if (_focusIdx < 0 || _focusIdx >= items.length) setFocusIndex(delta > 0 ? 0 : items.length - 1);
  else setFocusIndex(_focusIdx + delta);
}

function activateFocused() {
  const items = getFocusableItems();
  if (!items.length) return;
  if (_focusIdx < 0 || _focusIdx >= items.length) { setFocusIndex(0); return; }
  const el = items[_focusIdx];
  if (!el) return;
  if (el.dataset && el.dataset.hidx !== undefined && combat && state?.screen === 'combat') {
    playCard(Number(el.dataset.hidx));
    return;
  }
  el.click();
}

function cycleEnemyTarget(delta = 1) {
  if (!combat || state?.screen !== 'combat') return;
  const alive = combat.enemies.map((e, i) => (!e.dead ? i : -1)).filter(i => i >= 0);
  if (!alive.length) return;
  const cur = alive.indexOf(combat.targetIdx);
  const nextPos = cur === -1 ? 0 : ((cur + delta) % alive.length + alive.length) % alive.length;
  combat.targetIdx = alive[nextPos];
  Sound.play('click');
  renderCombat();
}

function handleBackAction() {
  const modal = document.getElementById('modal');
  if (modal && modal.classList.contains('open')) { closeModal(); _focusIdx = -1; clearFocusRing(); return; }
  if (document.querySelector('.pad-focused')) { _focusIdx = -1; clearFocusRing(); return; }
  if (state && state.screen !== 'title') {
    document.getElementById('btn-menu')?.click();
  }
}

function isTypingInField(target) {
  if (!target || !target.tagName) return false;
  const tag = target.tagName.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || !!target.isContentEditable;
}

window.addEventListener('keydown', e => {
  if (isTypingInField(e.target)) return;
  const key = (e.key || '').toLowerCase();

  if (key === 'escape') { e.preventDefault(); handleBackAction(); return; }
  if (key === 'f' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); toggleFullscreen(); return; }
  if (key === 'v' && state && state.deck) { e.preventDefault(); document.getElementById('btn-view-deck')?.click(); return; }
  if (key === 'm' && state && state.screen !== 'title' && state.screen !== 'select') { e.preventDefault(); document.getElementById('btn-view-map')?.click(); return; }

  if (key === 'arrowleft' || key === 'a') { e.preventDefault(); moveFocus(-1); return; }
  if (key === 'arrowright' || key === 'd') { e.preventDefault(); moveFocus(1); return; }
  if (key === 'arrowup' || key === 'arrowdown' || key === 'tab') {
    e.preventDefault();
    if (combat && state?.screen === 'combat' && !(document.getElementById('modal')?.classList.contains('open'))) {
      cycleEnemyTarget(key === 'arrowup' ? -1 : 1);
    } else {
      moveFocus(key === 'arrowup' ? -1 : 1);
    }
    return;
  }
  if (key === 'enter' || key === ' ') {
    if (document.activeElement && document.activeElement.tagName === 'BUTTON' && document.activeElement.classList.contains('pad-focused')) {
      e.preventDefault(); activateFocused(); return;
    }
    if (_focusIdx >= 0) { e.preventDefault(); activateFocused(); return; }
    return;
  }

  // Combat-only hotkeys
  if (!combat || state?.screen !== 'combat') return;
  if (key === 'e') { e.preventDefault(); endTurn(); return; }
  if (key === 'z') { e.preventDefault(); usePotion(0); return; }
  if (key === 'x') { e.preventDefault(); usePotion(1); return; }
  if (key === 'c') { e.preventDefault(); usePotion(2); return; }
  if (key === '0' && combat.hand[9]) { e.preventDefault(); playCard(9); return; }
  const n = parseInt(key, 10);
  if (n >= 1 && n <= 9 && combat.hand[n - 1]) { e.preventDefault(); playCard(n - 1); }
});

// Web Gamepad API controller polling module
const ControllerInput = {
  DEADZONE: 0.35,
  REPEAT_MS: 220,
  lastMoveTs: 0,
  prevButtons: {},
  rafId: null,
  started: false,

  init() {
    if (this.started) return;
    this.started = true;
    window.addEventListener('gamepadconnected', e => {
      const name = e.gamepad && e.gamepad.id ? e.gamepad.id.split('(')[0].trim() : 'Controller';
      toast(`Controller connected: ${name}`);
      this.startLoop();
    });
    window.addEventListener('gamepaddisconnected', () => {
      toast('Controller disconnected');
      clearFocusRing();
    });
    this.startLoop();
  },

  startLoop() {
    if (this.rafId) return;
    const step = ts => {
      this.poll(ts);
      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  },

  btnPressed(gp, idx) {
    const cur = !!(gp.buttons[idx] && gp.buttons[idx].pressed);
    const key = `${gp.index}_${idx}`;
    const was = !!this.prevButtons[key];
    this.prevButtons[key] = cur;
    return cur && !was;
  },

  poll(ts) {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    let gp = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) { gp = pads[i]; break; }
    }
    if (!gp) return;

    // Navigation: D-pad or Left Stick with deadzone & repeat throttle
    const axX = gp.axes[0] || 0;
    const axY = gp.axes[1] || 0;
    const left = (gp.buttons[14] && gp.buttons[14].pressed) || axX < -this.DEADZONE;
    const right = (gp.buttons[15] && gp.buttons[15].pressed) || axX > this.DEADZONE;
    const up = (gp.buttons[12] && gp.buttons[12].pressed) || axY < -this.DEADZONE;
    const down = (gp.buttons[13] && gp.buttons[13].pressed) || axY > this.DEADZONE;

    if ((left || right || up || down) && (ts - this.lastMoveTs >= this.REPEAT_MS)) {
      this.lastMoveTs = ts;
      if (left) moveFocus(-1);
      else if (right) moveFocus(1);
      else if (up || down) {
        if (combat && state?.screen === 'combat' && !(document.getElementById('modal')?.classList.contains('open'))) {
          cycleEnemyTarget(up ? -1 : 1);
        } else {
          moveFocus(up ? -1 : 1);
        }
      }
    }

    // Face & Shoulder buttons (edge-triggered)
    if (this.btnPressed(gp, 0)) activateFocused();                           // A / Cross
    if (this.btnPressed(gp, 1)) handleBackAction();                          // B / Circle
    if (this.btnPressed(gp, 2) && combat && state?.screen === 'combat') endTurn(); // X / Square
    if (this.btnPressed(gp, 3) && state && state.deck) document.getElementById('btn-view-deck')?.click(); // Y / Triangle
    if (this.btnPressed(gp, 4)) cycleEnemyTarget(-1);                        // LB / L1
    if (this.btnPressed(gp, 5)) cycleEnemyTarget(1);                         // RB / R1
    if (this.btnPressed(gp, 8) && state && state.screen !== 'title' && state.screen !== 'select') document.getElementById('btn-view-map')?.click(); // Select / Back
    if (this.btnPressed(gp, 9)) document.getElementById('btn-menu')?.click(); // Start
  }
};

// Init on load (with immediate readyState guard & Skip button)
let _booted = false;
function bootApp() {
  if (_booted) return;
  _booted = true;
  FX.init();
  ControllerInput.init();
  renderTitle(document.getElementById('main-view'));
  const pre = document.getElementById('asset-preloader');
  const lbl = document.getElementById('preloader-label');
  const fill = document.getElementById('preloader-fill');
  const skip = document.getElementById('preloader-skip');
  const dismiss = () => { if (pre) pre.classList.add('done'); };
  if (skip) skip.addEventListener('click', dismiss);
  // Hard 4-second safety timeout so preloader can NEVER hang
  setTimeout(dismiss, 4000);
  if (typeof preloadAllArt === 'function') {
    preloadAllArt(
      (done, total) => {
        if (lbl) lbl.textContent = `Brewing Assets... ${done}/${total}`;
        if (fill) fill.style.width = `${Math.round((done / total) * 100)}%`;
      },
      dismiss
    );
  } else {
    dismiss();
  }
}
window.addEventListener('load', bootApp);
document.addEventListener('DOMContentLoaded', bootApp);
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  bootApp();
}
})();
