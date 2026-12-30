'use strict';
/* BONKSTORM v5.0 — js1: ядро (утилиты, сохранение, ввод, звук, эффекты, сид дня) */
const B = window.BONK = {};
const MR = Math.random;            /* оригинальный Math.random — звук/визуал, НЕ потребляет сид боя */
B.MR = MR;
B.TAU = Math.PI * 2;
B.rand  = (a, b) => a + Math.random() * (b - a);
B.randi = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
B.pick  = a => a[(Math.random() * a.length) | 0];
B.clamp = (v, a, b) => v < a ? a : (v > b ? b : v);
B.lerp  = (a, b, t) => a + (b - a) * t;
B.d2    = (ax, ay, bx, by) => { const dx = ax - bx, dy = ay - by; return dx * dx + dy * dy; };
B.angTo = (ax, ay, bx, by) => Math.atan2(by - ay, bx - ax);
B.angDiff = (a, b) => { let d = (b - a) % B.TAU; if (d > Math.PI) d -= B.TAU; if (d < -Math.PI) d += B.TAU; return d; };
B.fmt = s => { s = Math.max(0, Math.floor(s)); return ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0'); };
B.rng = seed => { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ t >>> 15, 1 | t); r ^= r + Math.imul(r ^ r >>> 7, 61 | r); return ((r ^ r >>> 14) >>> 0) / 4294967296; }; };
B.rr = (c, x, y, w, h, r) => { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
B.cap = (arr, obj, max) => { if (arr.length >= max) arr.shift(); arr.push(obj); return obj; };

/* ---------- сид боя ---------- */
B._srand = null;
B.seedStart = seed => { B._srand = B.rng((seed >>> 0) || 1); };
B.seedOn  = () => { if (B._srand) Math.random = B._srand; };
B.seedOff = () => { Math.random = MR; };

/* ---------- сохранение ---------- */
const SAVE_KEY = 'bonkstorm_v1';
B.defaults = () => ({
  gold: 0, meta: { hp: 0, dmg: 0, spd: 0, mag: 0, luck: 0, rer: 0 }, forge: {}, unlocked: 1,
  best: { lvl: 0, kills: 0, locs: 0 }, muted: false, diff: 1, speed: 1, bots: 0, ach: {},
  stats: { runs: 0, kills: 0, bosses: 0, gold: 0, heroes: {}, daily: 0, curses: 0, curseWins: 0, runes: 0, flawless: 0, coop4: 0, coopWins: 0, loopMax: 0, comboMax: 0 }
});
B.save = (() => {
  const d = B.defaults();
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (s && typeof s === 'object') {
      Object.assign(d, s);
      d.meta = Object.assign(B.defaults().meta, s.meta || {});
      d.best = Object.assign(B.defaults().best, s.best || {});
      d.stats = Object.assign(B.defaults().stats, s.stats || {});
      d.stats.heroes = Object.assign({}, (s.stats && s.stats.heroes) || {});
      d.forge = Object.assign({}, s.forge || {});
      d.ach = Object.assign({}, s.ach || {});
      d.gold = Math.max(0, d.gold | 0);
      d.unlocked = B.clamp(d.unlocked | 0, 1, 6);
      d.diff = B.clamp(d.diff | 0, 0, 2);
      d.bots = B.clamp(d.bots | 0, 0, 4);
      if (![1, 1.5, 2].includes(d.speed)) d.speed = 1;
    }
  } catch (e) {}
  return d;
})();
B.persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(B.save)); } catch (e) {} };

/* ---------- ежедневный забег: отдельный ключ, календарный день МСК ---------- */
B.DAILY_KEY = 'bonkstorm_daily_v1';
B.dailyToday = () => {
  let label;
  try { label = new Date().toLocaleDateString('ru-RU', { timeZone: 'Europe/Moscow' }); }
  catch (e) { label = new Date().toLocaleDateString('ru-RU'); }
  const p = label.split('.').map(Number);
  const seed = (p[2] || 2026) * 10000 + (p[1] || 1) * 100 + (p[0] || 1);
  return { label, seed };
};
B.daySeed = () => B.dailyToday().seed;
B.dailyLoad = () => {
  try { const s = JSON.parse(localStorage.getItem(B.DAILY_KEY)); if (s && s.best) return s; } catch (e) {}
  return { date: '', seed: 0, plays: 0, best: { lvl: 0, kills: 0, locs: 0, gold: 0 } };
};
B.dailySave = o => { try { localStorage.setItem(B.DAILY_KEY, JSON.stringify(o)); } catch (e) {} };

/* ---------- холст ---------- */
B.view = {
  canvas: null, ctx: null, w: 0, h: 0, dpr: 1,
  init() {
    this.canvas = document.getElementById('game');
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    addEventListener('resize', () => this.resize());
    this.canvas.addEventListener('contextmenu', e => e.preventDefault());
  },
  resize() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(320, innerWidth); this.h = Math.max(240, innerHeight);
    this.canvas.width = Math.round(this.w * this.dpr); this.canvas.height = Math.round(this.h * this.dpr);
    this.canvas.style.width = this.w + 'px'; this.canvas.style.height = this.h + 'px';
    if (B.render && B.render.onResize) B.render.onResize();
  }
};
B.makeCanvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
B.glowCache = {};
B.glow = color => {
  let g = B.glowCache[color];
  if (!g) {
    g = B.makeCanvas(64, 64, x => {
      const gr = x.createRadialGradient(32, 32, 2, 32, 32, 30);
      gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    });
    B.glowCache[color] = g;
  }
  return g;
};

/* ---------- ввод ---------- */
B.input = {
  keys: {}, joy: { on: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 }, dash: false, onAction: null,
  init() {
    addEventListener('keydown', e => {
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code)) e.preventDefault();
      this.keys[e.code] = true;
      if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.dash = true;
      if (this.onAction) this.onAction(e.code);
    });
    addEventListener('keyup', e => { this.keys[e.code] = false; });
    addEventListener('blur', () => { this.keys = {}; this.joy.on = false; if (B.ui) B.ui.joyHide(); });
    const cv = B.view.canvas;
    cv.addEventListener('pointerdown', e => {
      if (B.game && B.game.mode === 'run' && e.clientX < innerWidth * 0.62) {
        this.joy.on = true; this.joy.id = e.pointerId; this.joy.ox = e.clientX; this.joy.oy = e.clientY; this.joy.dx = 0; this.joy.dy = 0;
        if (B.ui) B.ui.joyShow(e.clientX, e.clientY);
      }
    });
    addEventListener('pointermove', e => {
      if (this.joy.on && e.pointerId === this.joy.id) {
        let dx = e.clientX - this.joy.ox, dy = e.clientY - this.joy.oy;
        const l = Math.hypot(dx, dy), m = 52;
        if (l > m) { dx = dx / l * m; dy = dy / l * m; }
        this.joy.dx = dx / m; this.joy.dy = dy / m;
        if (B.ui) B.ui.joyMove(this.joy.ox + dx, this.joy.oy + dy);
      }
    });
    const up = e => { if (this.joy.on && e.pointerId === this.joy.id) { this.joy.on = false; this.joy.dx = this.joy.dy = 0; if (B.ui) B.ui.joyHide(); } };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  },
  axis() {
    let x = 0, y = 0; const k = this.keys;
    if (k.KeyW || k.ArrowUp) y -= 1; if (k.KeyS || k.ArrowDown) y += 1;
    if (k.KeyA || k.ArrowLeft) x -= 1; if (k.KeyD || k.ArrowRight) x += 1;
    if (this.joy.on) { x += this.joy.dx; y += this.joy.dy; }
    const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
    return { x, y, l: Math.min(1, l) };
  },
  takeDash() { const d = this.dash; this.dash = false; return d; }
};

/* ---------- звук ---------- */
B.audio = {
  ctx: null, master: null, sfxG: null, musG: null, muted: !!B.save.muted,
  mode: 'off', step: 0, nextT: 0, timer: null, last: {}, combo: 0, comboT: 0,
  ensure() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 1; this.master.connect(this.ctx.destination);
    this.sfxG = this.ctx.createGain(); this.sfxG.gain.value = .5; this.sfxG.connect(this.master);
    this.musG = this.ctx.createGain(); this.musG.gain.value = .17; this.musG.connect(this.master);
    this.nextT = this.ctx.currentTime + .1;
    this.timer = setInterval(() => this.schedule(), 110);
  },
  setMuted(m) {
    this.muted = m; B.save.muted = m; B.persist();
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, .02);
    if (B.ui) B.ui.syncSound();
  },
  setMode(m) { this.mode = m; this.step = 0; if (this.ctx) this.nextT = this.ctx.currentTime + .08; },
  tone(type, f0, f1, dur, gain, when, dest) {
    if (!this.ctx) return;
    const t = when || this.ctx.currentTime;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t);
    if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(Math.max(.0002, gain), t); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(dest || this.sfxG); o.start(t); o.stop(t + dur + .03);
  },
  noise(dur, gain, f0, f1, type, when) {
    if (!this.ctx) return;
    const t = when || this.ctx.currentTime;
    const n = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (MR() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(); s.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = type || 'lowpass';
    f.frequency.setValueAtTime(Math.max(30, f0 || 1200), t);
    if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = this.ctx.createGain(); g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(this.sfxG); s.start(t);
  },
  play(name) {
    if (!this.ctx || this.muted) return;
    const now = performance.now();
    const min = { hit: 45, pick: 35, coin: 60, shoot: 55, pop: 40, slash: 60 }[name] || 80;
    if (this.last[name] && now - this.last[name] < min) return;
    this.last[name] = now;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'ui':    this.tone('square', 1300, 900, .05, .12); break;
      case 'hit':   this.tone('square', 160 + MR() * 60, 70, .07, .15); this.noise(.05, .09, 2500, 600); break;
      case 'pop':   this.tone('sine', 320, 80, .12, .2); break;
      case 'slash': this.noise(.14, .22, 3200, 500, 'bandpass'); break;
      case 'shoot': this.noise(.08, .13, 4000, 1200, 'highpass'); break;
      case 'fire':  this.tone('sawtooth', 320, 110, .18, .15); this.noise(.15, .11, 900, 300); break;
      case 'boom':  this.noise(.35, .38, 1400, 120); this.tone('sine', 130, 40, .3, .38); break;
      case 'zap':   this.tone('square', 900 + MR() * 500, 200, .1, .13); this.tone('sawtooth', 2400, 300, .08, .07); break;
      case 'frost': this.tone('triangle', 500, 1400, .25, .15); this.noise(.2, .07, 5000, 2000, 'highpass'); break;
      case 'pick': {
        if (now - this.comboT > 450) this.combo = 0;
        this.comboT = now; this.combo = Math.min(14, this.combo + 1);
        const f = 520 * Math.pow(1.06, this.combo);
        this.tone('sine', f, f * 1.5, .08, .13); break;
      }
      case 'coin':  this.tone('square', 900, 900, .05, .11); this.tone('square', 1350, 1350, .09, .11, t + .05); break;
      case 'heal':  this.tone('triangle', 420, 840, .25, .15); break;
      case 'pulse': this.tone('sine', 660, 880, .3, .07); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => this.tone('triangle', f, f, .22, .19, t + i * .07)); this.noise(.4, .09, 6000, 2000, 'highpass', t); break;
      case 'card':  this.tone('triangle', 700, 1050, .15, .19); this.tone('triangle', 1050, 1400, .2, .13, t + .06); break;
      case 'hurt':  this.tone('sawtooth', 220, 70, .2, .28); this.noise(.15, .22, 1000, 200); break;
      case 'dash':  this.noise(.16, .19, 2000, 400, 'bandpass'); break;
      case 'elite': this.tone('sawtooth', 110, 55, .5, .28); this.tone('sawtooth', 165, 82, .5, .18); break;
      case 'roar':  this.tone('sawtooth', 80, 32, .9, .45); this.noise(.8, .35, 500, 80); break;
      case 'portal':[392, 523, 659, 784, 1046].forEach((f, i) => this.tone('sine', f, f * 1.02, .5, .15, t + i * .09)); break;
      case 'chest': [880, 1108, 1318].forEach((f, i) => this.tone('square', f, f, .1, .11, t + i * .06)); break;
      case 'ach':   [784, 988, 1318].forEach((f, i) => this.tone('triangle', f, f, .3, .18, t + i * .08)); break;
      case 'curse': this.tone('sawtooth', 150, 60, .6, .3); this.tone('sine', 90, 45, .7, .2); break;
      case 'rune':  [523, 784, 1046].forEach((f, i) => this.tone('sine', f, f * 1.01, .4, .15, t + i * .07)); break;
      case 'revive':[440, 660, 880].forEach((f, i) => this.tone('triangle', f, f, .2, .16, t + i * .06)); break;
      case 'win':   [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone('triangle', f, f, .35, .2, t + i * .1)); break;
      case 'dead':  [392, 311, 233, 155].forEach((f, i) => this.tone('sawtooth', f, f * .97, .4, .18, t + i * .16)); this.noise(.7, .25, 800, 100, 'lowpass', t); break;
    }
  },
  mhat(t, g) {
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * .04));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (MR() * 2 - 1) * (1 - i / len);
    const n = this.ctx.createBufferSource(); n.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
    const gn = this.ctx.createGain(); gn.gain.value = g;
    n.connect(f); f.connect(gn); gn.connect(this.musG); n.start(t);
  },
  schedule() {
    if (!this.ctx) return;
    const M = this.MUSIC[this.mode];
    if (!M || this.muted) { this.nextT = this.ctx.currentTime + .1; return; }
    const spb = 60 / M.bpm / 2;
    let guard = 0;
    while (this.nextT < this.ctx.currentTime + .28 && guard++ < 32) {
      const s = this.step, t = this.nextT;
      if (s % 4 === 0) {
        const f = M.root * M.bass[(s / 4) % M.bass.length];
        this.tone('triangle', f, f, spb * 3.2, .5, t, this.musG);
        if (M.dark) this.tone('sawtooth', f / 2, f / 2, spb * 3.5, .2, t, this.musG);
      }
      if (M.arp && s % 2 === 1 && MR() < M.arp) {
        const f = M.root * 2 * M.scale[(MR() * M.scale.length) | 0];
        this.tone(M.wave || 'sine', f, f, spb * 1.6, .22, t, this.musG);
      }
      if (M.hat && s % 2 === 0) this.mhat(t, s % 8 === 4 ? .09 : .045);
      this.step = (this.step + 1) % 64; this.nextT += spb;
    }
  },
  MUSIC: {
    menu: { bpm: 84,  root: 110,   bass: [1, 1, 1.5, 1.335],   scale: [1, 1.2, 1.5, 1.8, 2],            arp: .5,  hat: false, wave: 'sine' },
    f0:   { bpm: 112, root: 110,   bass: [1, 1, 1.335, 1.5],   scale: [1, 1.2, 1.335, 1.5, 1.8],        arp: .65, hat: true,  wave: 'triangle' },
    f1:   { bpm: 118, root: 98,    bass: [1, 1.189, 1, 1.498], scale: [1, 1.189, 1.335, 1.498, 1.782],  arp: .7,  hat: true,  wave: 'triangle' },
    f2:   { bpm: 108, root: 82.4,  bass: [1, 1, 1.5, 1.189],   scale: [1, 1.189, 1.498, 1.782, 2],      arp: .6,  hat: true,  wave: 'sine' },
    f3:   { bpm: 124, root: 130.8, bass: [1, 1, 1.25, 1.5],    scale: [1, 1.25, 1.5, 1.75, 2],          arp: .8,  hat: true,  wave: 'square' },
    f4:   { bpm: 96,  root: 73.4,  bass: [1, 1.06, 1, 1.06],   scale: [1, 1.06, 1.12, 1.19, 1.33],      arp: .45, hat: true,  wave: 'sine', dark: true },
    f5:   { bpm: 140, root: 196,   bass: [1, 1.5, 1, 1.25],    scale: [1, 1.25, 1.5, 2, 2.5],           arp: .9,  hat: true,  wave: 'triangle' },
    boss: { bpm: 132, root: 87.3,  bass: [1, 1, 1.0595, 1],    scale: [1, 1.0595, 1.189, 1.414, 1.498], arp: .85, hat: true,  wave: 'sawtooth', dark: true }
  }
};
document.addEventListener('pointerdown', () => { B.audio.ensure(); if (B.audio.ctx && B.audio.ctx.state === 'suspended') B.audio.ctx.resume(); }, { passive: true });

/* ---------- частицы ---------- */
B.fx = {
  p: [], f: [],
  burst(x, y, color, n, sp, o) {
    o = o || {};
    for (let i = 0; i < n; i++) {
      if (this.p.length > 700) this.p.shift();
      const a = B.rand(0, B.TAU), v = B.rand(.3, 1) * (sp || 160);
      this.p.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g || 0, t: 0, ttl: B.rand(.3, .7) * (o.ttl || 1), size: B.rand(2, 5) * (o.size || 1), color, type: o.type || 'spark' });
    }
  },
  ring(x, y, color, r, ttl) { B.cap(this.p, { x, y, vx: 0, vy: 0, g: 0, t: 0, ttl: ttl || .4, size: r, color, type: 'ring' }, 700); },
  glowP(x, y, color, size, ttl, vx, vy) { B.cap(this.p, { x, y, vx: vx || 0, vy: vy || 0, g: 0, t: 0, ttl: ttl || .5, size, color, type: 'glow' }, 700); },
  text(x, y, str, color, big) { B.cap(this.f, { x: x + B.rand(-8, 8), y, t: 0, ttl: .8, str: String(str), color: color || '#fff', big }, 80); },
  update(dt) {
    const p = this.p;
    for (let i = p.length - 1; i >= 0; i--) {
      const q = p[i]; q.t += dt;
      if (q.t >= q.ttl) { p[i] = p[p.length - 1]; p.pop(); continue; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.g * dt;
      const k = Math.exp(-2 * dt); q.vx *= k; q.vy *= k;
    }
    const f = this.f;
    for (let i = f.length - 1; i >= 0; i--) {
      const q = f[i]; q.t += dt; q.y -= 44 * dt;
      if (q.t >= q.ttl) { f[i] = f[f.length - 1]; f.pop(); }
    }
  },
  clear() { this.p.length = 0; this.f.length = 0; }
};