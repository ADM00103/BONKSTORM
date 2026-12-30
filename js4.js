'use strict';
/* BONKSTORM v5.0 — js4: РЕНДЕР + UI + главный цикл */
(() => {
const D = B.DATA, BAL = D.BAL, G = B.game;
const $ = id => document.getElementById(id);

/* ============================ РЕНДЕР ============================ */
const R = B.render = {
  tile: null, decoSprites: [], decos: [], arenaDecos: [], arena: null, vign: null,
  onResize() {
    const v = B.view;
    this.vign = B.makeCanvas(Math.max(2, v.w), Math.max(2, v.h), (c, w, h) => {
      const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.hypot(w, h) * .62);
      g.addColorStop(0, 'rgba(5,3,12,0)'); g.addColorStop(1, 'rgba(5,3,12,.62)');
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
  },
  onLocation(loc) {
    const g = loc.ground, rng = B.rng(loc.name.length * 777 + 13);
    this.tile = B.makeCanvas(256, 256, c => {
      c.fillStyle = g.tile; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 24; i++) {
        const x = 16 + rng() * 224, y = 16 + rng() * 224, s = 4 + rng() * 12;
        c.fillStyle = g.stone; B.rr(c, x - s / 2, y - s / 2, s, s * .7, 3); c.fill();
      }
      c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 1.5;
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        let x = 24 + rng() * 208, y = 24 + rng() * 208;
        c.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += (rng() - .5) * 30; y += (rng() - .5) * 30; c.lineTo(B.clamp(x, 14, 242), B.clamp(y, 14, 242)); }
        c.stroke();
      }
      c.strokeStyle = g.rune; c.globalAlpha = .14; c.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const x = 28 + rng() * 200, y = 28 + rng() * 200;
        c.beginPath(); c.arc(x, y, 7, 0, B.TAU); c.moveTo(x - 5, y); c.lineTo(x + 5, y); c.moveTo(x, y - 5); c.lineTo(x, y + 5); c.stroke();
      }
      c.globalAlpha = 1;
    });
    const mk = fn => B.makeCanvas(96, 120, c => fn(c));
    const glowUnder = (c, color, r) => {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5;
      c.drawImage(B.glow(color), 48 - r, 92 - r, r * 2, r * 2);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    };
    const S = [];
    if (loc.decor === 'ruins') {
      S.push(mk(c => { c.fillStyle = '#2a4433'; B.rr(c, 34, 26, 28, 74, 5); c.fill(); c.fillStyle = '#37543f'; B.rr(c, 28, 18, 40, 12, 4); c.fill(); B.rr(c, 28, 96, 40, 10, 4); c.fill(); }));
      S.push(mk(c => { glowUnder(c, g.accent, 30); c.fillStyle = g.accent; c.beginPath(); c.moveTo(48, 34); c.lineTo(62, 92); c.lineTo(34, 92); c.closePath(); c.fill(); }));
      S.push(mk(c => { c.fillStyle = '#22392b'; B.rr(c, 24, 70, 48, 32, 12); c.fill(); }));
    } else if (loc.decor === 'ash') {
      S.push(mk(c => { glowUnder(c, '#fb923c', 32); c.fillStyle = '#3a2020'; B.rr(c, 22, 62, 52, 40, 10); c.fill(); c.strokeStyle = '#fb923c'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 84); c.lineTo(46, 74); c.lineTo(60, 88); c.stroke(); }));
      S.push(mk(c => { c.strokeStyle = '#d8cfc0'; c.lineWidth = 5; c.beginPath(); c.arc(48, 84, 16, .2, Math.PI - .2); c.stroke(); }));
      S.push(mk(c => { c.fillStyle = '#2c1717'; B.rr(c, 24, 68, 48, 34, 12); c.fill(); }));
    } else if (loc.decor === 'ice') {
      S.push(mk(c => { glowUnder(c, '#38bdf8', 32); c.fillStyle = 'rgba(56,189,248,.85)'; c.beginPath(); c.moveTo(48, 26); c.lineTo(64, 96); c.lineTo(32, 96); c.closePath(); c.fill(); }));
      S.push(mk(c => { glowUnder(c, '#7dd3fc', 24); c.fillStyle = '#7dd3fc'; c.beginPath(); c.moveTo(38, 58); c.lineTo(48, 96); c.lineTo(28, 96); c.closePath(); c.fill(); }));
      S.push(mk(c => { c.fillStyle = '#1b2c47'; B.rr(c, 24, 70, 48, 32, 12); c.fill(); }));
    } else if (loc.decor === 'tech') {
      S.push(mk(c => { c.strokeStyle = '#d97706'; c.lineWidth = 5; c.beginPath(); c.arc(48, 62, 22, 0, B.TAU); c.stroke(); c.beginPath(); c.moveTo(48, 36); c.lineTo(48, 88); c.moveTo(22, 62); c.lineTo(74, 62); c.stroke(); }));
      S.push(mk(c => { c.fillStyle = '#44403c'; B.rr(c, 20, 52, 56, 44, 5); c.fill(); c.fillStyle = '#f59e0b'; c.fillRect(30, 64, 36, 5); c.fillRect(30, 78, 22, 5); }));
      S.push(mk(c => { glowUnder(c, '#f59e0b', 22); c.fillStyle = '#292524'; B.rr(c, 32, 56, 32, 40, 8); c.fill(); c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(48, 68, 6, 0, B.TAU); c.fill(); }));
    } else if (loc.decor === 'void') {
      S.push(mk(c => { glowUnder(c, '#a855f7', 30); c.fillStyle = '#4c1d95'; c.beginPath(); c.moveTo(48, 22); c.lineTo(70, 92); c.lineTo(26, 92); c.closePath(); c.fill(); }));
      S.push(mk(c => { c.fillStyle = '#1e1b4b'; c.beginPath(); c.arc(48, 72, 24, 0, B.TAU); c.fill(); c.fillStyle = '#a855f7'; c.beginPath(); c.arc(48, 72, 8, 0, B.TAU); c.fill(); }));
      S.push(mk(c => { c.strokeStyle = '#818cf8'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, 92); c.quadraticCurveTo(48, 40, 76, 92); c.stroke(); }));
    } else {
      S.push(mk(c => { glowUnder(c, '#fde047', 32); c.fillStyle = '#fef08a'; c.beginPath(); c.moveTo(48, 12); c.lineTo(64, 92); c.lineTo(32, 92); c.closePath(); c.fill(); }));
      S.push(mk(c => { c.fillStyle = '#f8fafc'; B.rr(c, 30, 50, 36, 44, 6); c.fill(); c.fillStyle = '#fde047'; c.beginPath(); c.arc(48, 50, 12, 0, B.TAU); c.fill(); }));
      S.push(mk(c => { c.fillStyle = '#a16207'; B.rr(c, 24, 72, 48, 26, 5); c.fill(); }));
    }
    this.decoSprites = S;
    const rng2 = B.rng(loc.name.length * 331 + 7);
    this.decos = [];
    for (let i = 0; i < 90; i++) this.decos.push({
      x: (rng2() * 2 - 1) * (BAL.worldR - 80), y: (rng2() * 2 - 1) * (BAL.worldR - 80),
      s: (rng2() * S.length) | 0, sc: .7 + rng2() * .7
    });
    this.arena = null; this.arenaDecos = [];
    this.onResize();
  },
  buildArena(loc) {
    const g = loc.ground, RR = BAL.arenaR;
    this.arena = B.makeCanvas(1200, 1200, c => {
      const gr = c.createRadialGradient(600, 600, 60, 600, 600, RR + 40);
      gr.addColorStop(0, g.tile); gr.addColorStop(.8, g.stone); gr.addColorStop(1, g.base);
      c.fillStyle = gr; c.beginPath(); c.arc(600, 600, RR + 30, 0, B.TAU); c.fill();
      c.strokeStyle = g.accent; c.globalAlpha = .5; c.lineWidth = 12;
      c.beginPath(); c.arc(600, 600, RR, 0, B.TAU); c.stroke();
      c.globalAlpha = .22; c.lineWidth = 3;
      for (const r of [RR * .55, RR * .3]) { c.beginPath(); c.arc(600, 600, r, 0, B.TAU); c.stroke(); }
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * B.TAU;
        c.beginPath(); c.arc(600 + Math.cos(a) * RR * .42, 600 + Math.sin(a) * RR * .42, 12, 0, B.TAU); c.stroke();
      }
      c.globalAlpha = 1;
    });
    this.arenaDecos = [];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * B.TAU + .39;
      this.arenaDecos.push({ x: Math.cos(a) * (RR - 26), y: Math.sin(a) * (RR - 26), s: 0, sc: 1 });
    }
  },
  hero(c, id, x, y, sc, t, face, moving) {
    const bob = moving ? Math.sin(t * 10) * 2.2 : Math.sin(t * 3) * 1.2;
    c.save(); c.translate(x, y - bob); c.scale(sc * face, sc);
    if (id === 'knight') {
      c.fillStyle = '#6d84a3'; B.rr(c, -11, -26, 22, 25, 7); c.fill();
      c.fillStyle = '#8fa8c8'; B.rr(c, -11, -26, 22, 14, 7); c.fill();
      c.fillStyle = '#ffb02e'; c.fillRect(-11, -12, 22, 3);
      c.fillStyle = '#9db4d2'; c.beginPath(); c.arc(0, -31, 10, 0, B.TAU); c.fill();
      c.fillStyle = '#101726'; B.rr(c, -7, -34, 14, 6, 3); c.fill();
      c.fillStyle = '#3fd9ff'; c.fillRect(-5, -32, 10, 2);
      c.fillStyle = '#ffb02e';
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(-2 + i * 3, -43 - Math.sin(i) * 3, 3.4 - i * .5, 0, B.TAU); c.fill(); }
      c.strokeStyle = '#d7e3f2'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(13, -12); c.lineTo(21, -27); c.stroke();
      c.fillStyle = '#5b7192'; B.rr(c, -17, -20, 6, 13, 3); c.fill();
    } else if (id === 'mage') {
      c.fillStyle = '#6d3fd0'; c.beginPath(); c.moveTo(-13, 0); c.quadraticCurveTo(-6, -26, 0, -28); c.quadraticCurveTo(6, -26, 13, 0); c.closePath(); c.fill();
      c.strokeStyle = '#3fd9ff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -2); c.lineTo(12, -2); c.stroke();
      c.fillStyle = '#ffd9b3'; c.beginPath(); c.arc(0, -31, 7, 0, B.TAU); c.fill();
      c.fillStyle = '#241448'; c.beginPath(); c.arc(-2.5, -32, 1.3, 0, B.TAU); c.arc(2.5, -32, 1.3, 0, B.TAU); c.fill();
      c.fillStyle = '#5b2fb8'; c.beginPath(); c.ellipse(0, -37, 14, 4.5, 0, 0, B.TAU); c.fill();
      c.beginPath(); c.moveTo(-8, -38); c.quadraticCurveTo(0, -60, 2, -58); c.quadraticCurveTo(6, -46, 8, -38); c.closePath(); c.fill();
      c.strokeStyle = '#7a5230'; c.lineWidth = 3; c.beginPath(); c.moveTo(15, -4); c.lineTo(15, -36); c.stroke();
      c.globalCompositeOperation = 'lighter'; c.drawImage(B.glow('#3fd9ff'), 3, -52, 24, 24); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#bff1ff'; c.beginPath(); c.arc(15, -40, 4 + Math.sin(t * 5) * .8, 0, B.TAU); c.fill();
    } else if (id === 'archer') {
      c.fillStyle = '#2f8a52'; B.rr(c, -10, -24, 20, 24, 7); c.fill();
      c.fillStyle = '#3fae6a'; B.rr(c, -10, -24, 20, 13, 7); c.fill();
      c.fillStyle = '#256e42'; c.beginPath(); c.arc(0, -29, 9.5, 0, B.TAU); c.fill();
      c.fillStyle = '#ffd9b3'; c.beginPath(); c.arc(2.5, -28, 6, 0, B.TAU); c.fill();
      c.fillStyle = '#241448'; c.beginPath(); c.arc(4.5, -29, 1.3, 0, B.TAU); c.fill();
      c.fillStyle = '#7a5230'; B.rr(c, -16, -26, 6, 15, 3); c.fill();
      c.strokeStyle = '#ffb02e'; c.lineWidth = 3; c.beginPath(); c.arc(14, -15, 12, -1.25, 1.25); c.stroke();
    } else if (id === 'shadow') {
      c.fillStyle = '#1e1b4b'; B.rr(c, -10, -26, 20, 26, 6); c.fill();
      c.fillStyle = '#a855f7'; B.rr(c, -10, -30, 20, 10, 5); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-6, -25, 12, 3);
      c.fillStyle = '#c4b5fd'; c.beginPath(); c.moveTo(8, -18); c.lineTo(22, -10 + Math.sin(t * 10) * 4); c.lineTo(8, -12); c.closePath(); c.fill();
      c.strokeStyle = '#e9d5ff'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(12, -10); c.lineTo(23, -21); c.stroke();
    } else if (id === 'engineer') {
      c.fillStyle = '#78350f'; B.rr(c, -12, -24, 24, 24, 4); c.fill();
      c.fillStyle = '#f59e0b'; c.fillRect(-12, -11, 24, 4);
      c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(0, -30, 9, 0, B.TAU); c.fill();
      c.fillStyle = '#3fd9ff'; c.fillRect(-6, -32, 12, 4);
      c.fillStyle = '#4b5563'; B.rr(c, 10, -22, 9, 20, 3); c.fill();
      c.fillStyle = '#fbbf24'; c.beginPath(); c.arc(14.5, -24, 3, 0, B.TAU); c.fill();
    } else {
      c.fillStyle = '#1f2937'; B.rr(c, -11, -26, 22, 26, 6); c.fill();
      c.fillStyle = '#10b981'; c.beginPath(); c.moveTo(-12, -25); c.lineTo(0, -42); c.lineTo(12, -25); c.closePath(); c.fill();
      c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(0, -27, 6.5, 0, B.TAU); c.fill();
      c.fillStyle = '#10b981'; c.beginPath(); c.arc(-2.6, -28, 1.8, 0, B.TAU); c.arc(2.6, -28, 1.8, 0, B.TAU); c.fill();
      c.strokeStyle = '#9ca3af'; c.lineWidth = 3; c.beginPath(); c.moveTo(14, -4); c.lineTo(14, -34); c.stroke();
      c.globalCompositeOperation = 'lighter'; c.drawImage(B.glow('#10b981'), 4, -48, 20, 20); c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#6ee7b7'; c.beginPath(); c.arc(14, -38, 4, 0, B.TAU); c.fill();
    }
    c.restore();
  },
  bot(c, b, t) {
    c.save();
    c.strokeStyle = b.color; c.globalAlpha = b.down ? .3 : .55; c.lineWidth = 2;
    c.beginPath(); c.ellipse(b.x, b.y + 8, 17, 7, 0, 0, B.TAU); c.stroke();
    c.globalAlpha = 1;
    if (b.down) {
      c.globalAlpha = .5;
      this.hero(c, b.hero, b.x, b.y + 6, .85, t, b.face, false);
      c.globalAlpha = 1;
      c.strokeStyle = '#ff4655'; c.lineWidth = 3;
      c.beginPath(); c.arc(b.x, b.y - 8, 20, 0, B.TAU); c.stroke();
      if (b.revive > 0) {
        c.strokeStyle = '#7dff3f'; c.lineWidth = 4;
        c.beginPath(); c.arc(b.x, b.y - 8, 20, -Math.PI / 2, -Math.PI / 2 + B.TAU * B.clamp(b.revive / BAL.botReviveTime, 0, 1)); c.stroke();
      }
      c.fillStyle = '#ffb3bc'; c.font = '900 10px Rubik,sans-serif'; c.textAlign = 'center';
      c.fillText('ПОДНИМИ', b.x, b.y - 34);
    } else {
      if (b.iframe > 0 && Math.sin(t * 26) > 0) c.globalAlpha = .6;
      this.hero(c, b.hero, b.x, b.y, 1.0, b.bob, b.face, true);
      c.globalAlpha = 1;
      if (b.flash > 0) {
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = b.flash * .6;
        c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x, b.y - 18, 17, 0, B.TAU); c.fill();
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      }
      c.fillStyle = 'rgba(8,5,16,.85)'; c.fillRect(b.x - 15, b.y - 48, 30, 4);
      c.fillStyle = b.color; c.fillRect(b.x - 15, b.y - 48, 30 * B.clamp(b.hp / b.maxhp, 0, 1), 4);
      c.fillStyle = b.color; c.font = '700 9px Rubik,sans-serif'; c.textAlign = 'center';
      c.fillText(b.name, b.x, b.y - 52);
    }
    c.restore();
  },
  enemy(c, e, t) {
    const col = G.loc.ecol[e.type] || '#fff';
    const p = G.player || { x: e.x + 1, y: e.y };
    const look = p.x < e.x ? -1 : 1, r = e.r;
    c.save(); c.translate(e.x, e.y);
    if (e.elite || e.mini) {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4 + .2 * Math.sin(t * 6);
      c.drawImage(B.glow(e.mini ? '#ffb02e' : '#ff3fa4'), -r * 2, -r * 2.4, r * 4, r * 4);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    if (e.type === 'slime') {
      const w = Math.sin(t * 5 + e.seed) * .1;
      c.fillStyle = col; c.beginPath(); c.ellipse(0, -r * .45, r * (1 + w), r * .95 * (1 - w), 0, 0, B.TAU); c.fill();
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(0, -r * .18, r * .9, r * .32, 0, 0, B.TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * .32 + look * 2, -r * .6, r * .22, 0, B.TAU); c.arc(r * .32 + look * 2, -r * .6, r * .22, 0, B.TAU); c.fill();
      c.fillStyle = '#10131f'; c.beginPath(); c.arc(-r * .32 + look * 3.4, -r * .6, r * .1, 0, B.TAU); c.arc(r * .32 + look * 3.4, -r * .6, r * .1, 0, B.TAU); c.fill();
    } else if (e.type === 'imp') {
      const fly = Math.sin(t * 7 + e.seed) * 4, flap = Math.sin(t * 18 + e.seed) * .6;
      c.translate(0, -r * .8 - fly);
      c.fillStyle = col;
      c.save(); c.rotate(-.5 - flap); c.beginPath(); c.moveTo(-r * .4, 0); c.lineTo(-r * 1.7, -r * .5); c.lineTo(-r * .5, r * .5); c.closePath(); c.fill(); c.restore();
      c.save(); c.rotate(.5 + flap); c.beginPath(); c.moveTo(r * .4, 0); c.lineTo(r * 1.7, -r * .5); c.lineTo(r * .5, r * .5); c.closePath(); c.fill(); c.restore();
      c.beginPath(); c.arc(0, 0, r * .85, 0, B.TAU); c.fill();
      c.fillStyle = '#ffe066'; c.beginPath(); c.arc(-r * .3 + look, 0, r * .16, 0, B.TAU); c.arc(r * .3 + look, 0, r * .16, 0, B.TAU); c.fill();
    } else if (e.type === 'brute') {
      c.translate(0, Math.sin(t * 3 + e.seed) * 1.5);
      c.fillStyle = col; B.rr(c, -r, -r * 1.6, r * 2, r * 1.7, r * .4); c.fill();
      c.fillStyle = 'rgba(255,255,255,.12)'; B.rr(c, -r, -r * 1.6, r * 2, r * .6, r * .4); c.fill();
      c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-r * .5, -r * 1.2); c.lineTo(-r * .2, -r * .8); c.lineTo(-r * .5, -r * .4); c.stroke();
      c.fillStyle = e.mini ? '#ffb02e' : '#ffe066';
      c.fillRect(-r * .55 + look * 2, -r * 1.25, r * .34, r * .2);
      c.fillRect(r * .2 + look * 2, -r * 1.25, r * .34, r * .2);
      if (e.mini) {
        c.fillStyle = '#ffb02e';
        for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * r * .5 - r * .16, -r * 1.6); c.lineTo(i * r * .5, -r * 2.05); c.lineTo(i * r * .5 + r * .16, -r * 1.6); c.closePath(); c.fill(); }
      }
    } else {
      c.translate(0, Math.sin(t * 4 + e.seed) * 2);
      c.fillStyle = col; c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(-r * .5, -r * 2.1, 0, -r * 2.2); c.quadraticCurveTo(r * .5, -r * 2.1, r, 0); c.closePath(); c.fill();
      c.fillStyle = '#10131f'; c.beginPath(); c.arc(0, -r * 1.25, r * .5, 0, B.TAU); c.fill();
      c.fillStyle = '#ffe066'; c.beginPath(); c.arc(-r * .2 + look, -r * 1.3, r * .11, 0, B.TAU); c.arc(r * .2 + look, -r * 1.3, r * .11, 0, B.TAU); c.fill();
      c.strokeStyle = '#7a5230'; c.lineWidth = 3; c.beginPath(); c.moveTo(r * 1.1, 0); c.lineTo(r * 1.1, -r * 1.9); c.stroke();
      const charge = e.shootT !== undefined ? B.clamp(1 - e.shootT / .5, 0, 1) : 0;
      c.globalCompositeOperation = 'lighter';
      c.drawImage(B.glow(charge > .3 ? '#ff4655' : col), r * 1.1 - 10 - charge * 8, -r * 1.9 - 10 - charge * 8, 20 + charge * 16, 20 + charge * 16);
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = charge > .3 ? '#ffb3bc' : '#fff'; c.beginPath(); c.arc(r * 1.1, -r * 1.9, 3.4 + charge * 2.4, 0, B.TAU); c.fill();
    }
    if (e.flash > 0) {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = e.flash * .8;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -r * .7, r * 1.05, 0, B.TAU); c.fill();
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    if (e.hp < e.maxhp && !e.mini) {
      const w = r * 2;
      c.fillStyle = 'rgba(8,5,16,.8)'; c.fillRect(-w / 2, -r * 2.2 - 8, w, 4);
      c.fillStyle = e.elite ? '#ff3fa4' : '#7dff3f'; c.fillRect(-w / 2, -r * 2.2 - 8, w * B.clamp(e.hp / e.maxhp, 0, 1), 4);
    }
    c.restore();
  },
  boss(c, b, t) {
    const col = b.def.color, col2 = b.def.color2, r = b.r, kind = b.def.kind;
    const bob = Math.sin(b.bob * 2.4) * (kind === 'queen' || kind === 'void' ? 7 : 3);
    const p = G.player || { x: 0, y: 200 }, look = p.x < b.x ? -1 : 1;
    c.save(); c.translate(b.x, b.y - bob);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3 + (b.phase > 0 ? .2 : 0) + .12 * Math.sin(t * (4 + b.phase * 3));
    c.drawImage(B.glow(b.phase > 0 ? '#ff3fa4' : col), -r * 2, -r * 2.2, r * 4, r * 4);
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    if (kind === 'root') {
      c.strokeStyle = '#2f855a'; c.lineWidth = r * .26; c.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * B.TAU + Math.sin(t * 1.6 + i) * .2;
        c.beginPath(); c.moveTo(Math.cos(a) * r * .6, Math.sin(a) * r * .5);
        c.quadraticCurveTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.2 + Math.sin(t * 2 + i) * 12, Math.cos(a) * r * 1.9, Math.sin(a) * r * 1.5);
        c.stroke();
      }
    } else if (kind === 'titan' || kind === 'mech') {
      c.fillStyle = kind === 'mech' ? '#57534e' : '#7f1d1d';
      B.rr(c, -r * 1.25, -r * .5, r * .4, r * .9, 6); c.fill();
      B.rr(c, r * .85, -r * .5, r * .4, r * .9, 6); c.fill();
    } else if (kind === 'sun') {
      c.strokeStyle = col; c.lineWidth = 4;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * B.TAU + t * .6;
        c.beginPath(); c.moveTo(Math.cos(a) * r * 1.1, -r * .4 + Math.sin(a) * r * 1.1);
        c.lineTo(Math.cos(a) * r * 1.45, -r * .4 + Math.sin(a) * r * 1.45); c.stroke();
      }
    }
    c.fillStyle = col; c.beginPath(); c.arc(0, -r * .4, r, 0, B.TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, r * .1, r * .9, r * .35, 0, 0, B.TAU); c.fill();
    if (kind === 'mech') {
      c.strokeStyle = col2; c.lineWidth = 5; c.beginPath(); c.arc(0, -r * .4, r * .62, t * 1.2, t * 1.2 + 4.4); c.stroke();
      c.fillStyle = '#292524'; c.beginPath(); c.arc(0, -r * .4, r * .34, 0, B.TAU); c.fill();
    } else if (kind === 'queen' || kind === 'void') {
      c.fillStyle = col2;
      for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * r * .24 - r * .08, -r * 1.25); c.lineTo(i * r * .24, -r * (1.6 + (2 - Math.abs(i)) * .12)); c.lineTo(i * r * .24 + r * .08, -r * 1.25); c.closePath(); c.fill(); }
    } else {
      c.fillStyle = col2;
      c.beginPath(); c.moveTo(-r * .7, -r * 1.1); c.lineTo(-r * 1, -r * 1.8); c.lineTo(-r * .3, -r * 1.25); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(r * .7, -r * 1.1); c.lineTo(r * 1, -r * 1.8); c.lineTo(r * .3, -r * 1.25); c.closePath(); c.fill();
    }
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(look * 6, -r * .5, r * .3, r * .34, 0, 0, B.TAU); c.fill();
    c.fillStyle = '#10131f'; c.beginPath(); c.arc(look * 12, -r * .5, r * .14, 0, B.TAU); c.fill();
    if (b.flash > 0) {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = b.flash * .7;
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -r * .4, r * 1.15, 0, B.TAU); c.fill();
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    c.restore();
  },
  draw(t) {
    const v = B.view, c = v.ctx, loc = G.loc, cam = G.cam;
    if (!c || !loc) return;
    c.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
    c.fillStyle = loc.ground.base; c.fillRect(0, 0, v.w, v.h);
    const sx = cam.shake > .3 ? B.rand(-cam.shake, cam.shake) : 0;
    const sy = cam.shake > .3 ? B.rand(-cam.shake, cam.shake) : 0;
    c.save();
    c.translate(v.w / 2, v.h / 2); c.scale(cam.z, cam.z); c.translate(-cam.x + sx, -cam.y + sy);
    const vw = v.w / cam.z, vh = v.h / cam.z;
    const x0 = cam.x - vw / 2 - 60, x1 = cam.x + vw / 2 + 60, y0 = cam.y - vh / 2 - 60, y1 = cam.y + vh / 2 + 140;
    const inBoss = G.phase === 'boss' || G.phase === 'won';
    if (inBoss && this.arena) {
      c.fillStyle = '#07050f'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
      c.drawImage(this.arena, -600, -600);
    } else if (this.tile) {
      const tx0 = Math.floor(x0 / 256), tx1 = Math.floor(x1 / 256), ty0 = Math.floor(y0 / 256), ty1 = Math.floor(y1 / 256);
      for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) c.drawImage(this.tile, tx * 256, ty * 256);
      c.strokeStyle = loc.ground.accent; c.globalAlpha = .4; c.lineWidth = 10;
      c.strokeRect(-BAL.worldR, -BAL.worldR, BAL.worldR * 2, BAL.worldR * 2);
      c.globalAlpha = 1;
    }
    /* приманка эхо-волны — только земля, без новой геометрии существ */
    if (G.echo) {
      c.strokeStyle = '#8b5cf6'; c.globalAlpha = .28 + .12 * Math.sin(t * 8); c.lineWidth = 3;
      c.setLineDash([10, 8]); c.lineDashOffset = -t * 50;
      c.beginPath(); c.arc(G.echo.x, G.echo.y, BAL.echoR, 0, B.TAU); c.stroke();
      c.setLineDash([]); c.globalAlpha = 1;
    }
    for (const tg of G.telegraphs) {
      const k = B.clamp(tg.t / tg.dur, 0, 1), pulse = .14 + .09 * Math.sin(t * 20);
      c.save();
      if (tg.shape === 'circle') {
        c.fillStyle = 'rgba(255,70,85,' + pulse + ')'; c.beginPath(); c.arc(tg.x, tg.y, tg.r, 0, B.TAU); c.fill();
        c.strokeStyle = tg.color; c.lineWidth = 2.5; c.setLineDash([8, 6]); c.lineDashOffset = -t * 40;
        c.beginPath(); c.arc(tg.x, tg.y, tg.r, 0, B.TAU); c.stroke(); c.setLineDash([]);
        c.strokeStyle = '#ffb02e'; c.lineWidth = 4;
        c.beginPath(); c.arc(tg.x, tg.y, tg.r - 5, -Math.PI / 2, -Math.PI / 2 + B.TAU * k); c.stroke();
      } else {
        c.translate(tg.x, tg.y); c.rotate(tg.ang);
        c.fillStyle = 'rgba(255,176,46,' + (pulse + .06) + ')'; c.fillRect(0, -tg.w / 2, tg.len, tg.w);
        c.fillStyle = 'rgba(255,176,46,.35)'; c.fillRect(0, -tg.w / 2, tg.len * k, tg.w);
        c.strokeStyle = tg.color; c.lineWidth = 2; c.strokeRect(0, -tg.w / 2, tg.len, tg.w);
      }
      c.restore();
    }
    if (G.portal) {
      const po = G.portal;
      c.strokeStyle = '#3fd9ff'; c.globalAlpha = .5 + .2 * Math.sin(po.t * 3); c.lineWidth = 5;
      c.beginPath(); c.arc(po.x, po.y, 44 + Math.sin(po.t * 2) * 5, 0, B.TAU); c.stroke(); c.globalAlpha = 1;
    }
    for (const g of G.gems) {
      const s = g.v >= 8 ? 9 : g.v >= 3 ? 7 : 5;
      const col = g.v >= 8 ? '#ff3fa4' : g.v >= 3 ? '#3fd9ff' : '#7dff3f';
      const bob = Math.sin(g.t * 4) * 2;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .55;
      c.drawImage(B.glow(col), g.x - s * 2.4, g.y - s * 2.4 + bob, s * 4.8, s * 4.8);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      c.save(); c.translate(g.x, g.y + bob); c.rotate(Math.PI / 4);
      c.fillStyle = col; c.fillRect(-s, -s, s * 2, s * 2);
      c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(-s * .4, -s * .4, s * .8, s * .8);
      c.restore();
    }
    for (const co of G.coins) {
      const sp = Math.abs(Math.sin(co.t * 6)) * .75 + .25;
      c.save(); c.translate(co.x, co.y + Math.sin(co.t * 4) * 2); c.scale(sp, 1);
      c.fillStyle = '#ffd166'; c.beginPath(); c.arc(0, 0, 6, 0, B.TAU); c.fill();
      c.strokeStyle = '#b45309'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 3.6, 0, B.TAU); c.stroke();
      c.restore();
    }
    for (const d of G.drops) if (d.kind === 'heart') {
      const b = 1 + Math.sin(d.t * 5) * .12;
      c.save(); c.translate(d.x, d.y - 6); c.scale(b, b);
      c.fillStyle = '#ff4d6d';
      c.beginPath(); c.arc(-4, -3, 5, 0, B.TAU); c.arc(4, -3, 5, 0, B.TAU); c.fill();
      c.beginPath(); c.moveTo(-8.6, -1); c.lineTo(0, 9); c.lineTo(8.6, -1); c.closePath(); c.fill();
      c.restore();
    }
    c.fillStyle = 'rgba(0,0,0,.32)';
    const shadow = (x, y, r) => { c.beginPath(); c.ellipse(x, y + r * .55, r * .95, r * .38, 0, 0, B.TAU); c.fill(); };
    const ents = G.mode === 'menu' && G.demo ? G.demo.critters : G.enemies;
    for (const e of ents) shadow(e.x, e.y, e.r);
    for (const tr of G.turrets) shadow(tr.x, tr.y, 12);
    for (const mn of G.minions) shadow(mn.x, mn.y, 10);
    for (const bo of G.bots) shadow(bo.x, bo.y, 12);
    if (G.player && G.mode !== 'menu') shadow(G.player.x, G.player.y, 15);
    if (G.boss) shadow(G.boss.x, G.boss.y, G.boss.r);
    const list = [];
    const decos = inBoss ? this.arenaDecos : this.decos;
    for (const d of decos) if (d.x > x0 - 60 && d.x < x1 + 60 && d.y > y0 - 120 && d.y < y1 + 40) list.push({ y: d.y, k: 0, o: d });
    for (const e of ents) list.push({ y: e.y, k: 1, o: e });
    for (const d of G.drops) if (d.kind === 'chest') list.push({ y: d.y, k: 4, o: d });
    for (const tr of G.turrets) list.push({ y: tr.y, k: 6, o: tr });
    for (const mn of G.minions) list.push({ y: mn.y, k: 7, o: mn });
    for (const bo of G.bots) list.push({ y: bo.y, k: 8, o: bo });
    if (G.player && G.mode !== 'menu') list.push({ y: G.player.y, k: 2, o: G.player });
    if (G.boss) list.push({ y: G.boss.y, k: 3, o: G.boss });
    if (G.portal) list.push({ y: G.portal.y + 20, k: 5, o: G.portal });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      if (it.k === 0) {
        const d = it.o, spr = this.decoSprites[d.s];
        if (spr) c.drawImage(spr, d.x - 48 * d.sc, d.y - 104 * d.sc, 96 * d.sc, 120 * d.sc);
      } else if (it.k === 1) this.enemy(c, it.o, t);
      else if (it.k === 2) {
        const p = it.o, h = D.HEROES.find(x => x.id === G.heroId) || D.HEROES[0];
        if (G.dying > 0) c.globalAlpha = B.clamp(G.dying / 1.5, 0, 1);
        else if (p.iframe > 0 && Math.sin(t * 30) > 0) c.globalAlpha = .55;
        this.hero(c, h.id, p.x, p.y, 1.15, p.bob, p.face, p.moving);
        if (p.flash > 0) {
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = p.flash * .7;
          c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x, p.y - 20, 20, 0, B.TAU); c.fill();
          c.globalCompositeOperation = 'source-over';
        }
        c.globalAlpha = 1;
        if (G.combo >= 5) {
          c.globalCompositeOperation = 'lighter'; c.globalAlpha = .18 + .1 * Math.sin(t * 9);
          const s = 60 + Math.min(60, G.combo);
          c.drawImage(B.glow('#ffb02e'), p.x - s / 2, p.y - 20 - s / 2, s, s);
          c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
        }
      }
      else if (it.k === 3) this.boss(c, it.o, t);
      else if (it.k === 4) {
        const d = it.o, b = 1 + Math.max(0, .4 - d.t) * 1.4;
        c.save(); c.translate(d.x, d.y); c.scale(b, b);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5 + .2 * Math.sin(t * 4);
        c.drawImage(B.glow('#ffb02e'), -26, -30, 52, 52);
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#b45309'; B.rr(c, -14, -18, 28, 20, 4); c.fill();
        c.fillStyle = '#d97706'; B.rr(c, -14, -18, 28, 9, 4); c.fill();
        c.fillStyle = '#ffd166'; c.fillRect(-2.5, -14, 5, 8);
        c.restore();
      }
      else if (it.k === 5) {
        const po = it.o;
        c.save(); c.translate(po.x, po.y);
        c.globalCompositeOperation = 'lighter';
        const beam = c.createLinearGradient(0, -170, 0, 0);
        beam.addColorStop(0, 'rgba(63,217,255,0)'); beam.addColorStop(1, 'rgba(63,217,255,.3)');
        c.fillStyle = beam; c.fillRect(-16, -170, 32, 170);
        c.globalAlpha = .8; c.drawImage(B.glow('#3fd9ff'), -55, -75, 110, 110);
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 3; i++) {
          c.strokeStyle = i === 1 ? '#8b5cf6' : '#3fd9ff'; c.lineWidth = 4 - i;
          c.beginPath(); c.arc(0, -22, 26 - i * 6, po.t * (2 + i) + i, po.t * (2 + i) + i + 4.2); c.stroke();
        }
        c.fillStyle = '#bff1ff'; c.font = '700 11px Rubik,sans-serif'; c.textAlign = 'center';
        c.fillText('ПОРТАЛ', 0, -64);
        c.restore();
      }
      else if (it.k === 6) {
        const tr = it.o;
        c.save(); c.translate(tr.x, tr.y);
        c.fillStyle = '#4b5563'; B.rr(c, -11, -14, 22, 14, 3); c.fill();
        c.fillStyle = '#f59e0b'; c.beginPath(); c.arc(0, -15, 8, 0, B.TAU); c.fill();
        c.fillStyle = '#3fd9ff'; c.fillRect(-2.5, -24, 5, 10);
        c.fillStyle = 'rgba(8,5,16,.8)'; c.fillRect(-11, -30, 22, 4);
        c.fillStyle = '#7dff3f'; c.fillRect(-11, -30, 22 * B.clamp(tr.hp / tr.maxhp, 0, 1), 4);
        c.restore();
      }
      else if (it.k === 7) {
        const m = it.o, bob = Math.sin(t * 9 + m.seed) * 1.6;
        c.save(); c.translate(m.x, m.y - bob);
        c.fillStyle = '#4b5563'; B.rr(c, -6, -6, 12, 12, 3); c.fill();
        c.fillStyle = '#d1d5db'; c.beginPath(); c.arc(0, -12, 7, 0, B.TAU); c.fill();
        c.fillStyle = '#10b981'; c.beginPath(); c.arc(-2.6, -13, 1.9, 0, B.TAU); c.arc(2.6, -13, 1.9, 0, B.TAU); c.fill();
        c.strokeStyle = '#9ca3af'; c.lineWidth = 2; c.beginPath(); c.moveTo(6, -4); c.lineTo(13, -12); c.stroke();
        c.fillStyle = 'rgba(8,5,16,.8)'; c.fillRect(-8, -24, 16, 3);
        c.fillStyle = '#10b981'; c.fillRect(-8, -24, 16 * B.clamp(m.hp / m.maxhp, 0, 1), 3);
        c.restore();
      }
      else if (it.k === 8) this.bot(c, it.o, t);
    }
    for (const sl of G.slashes) {
      const k = B.clamp(sl.t / sl.ttl, 0, 1);
      const cur = sl.ang - sl.arc / 2 + sl.arc * Math.min(1, k * 1.4);
      const a0 = Math.max(sl.ang - sl.arc / 2, cur - sl.arc * .5);
      c.save(); c.globalAlpha = 1 - k;
      c.fillStyle = sl.ally ? 'rgba(160,255,200,.45)' : (sl.wide ? 'rgba(190,240,255,.5)' : 'rgba(255,214,140,.55)');
      c.beginPath(); c.arc(sl.x, sl.y - 14, sl.range, a0, cur); c.arc(sl.x, sl.y - 14, sl.range - 30, cur, a0, true); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 3;
      c.beginPath(); c.arc(sl.x, sl.y - 14, sl.range - 3, Math.max(a0, cur - .5), cur); c.stroke();
      c.restore();
    }
    if (G.mode !== 'menu') for (const w of G.weapons) {
      if (w.id !== 'orbit' || !w.blades) continue;
      for (const b of w.blades) {
        c.save(); c.translate(b.x, b.y); c.rotate(b.a + Math.PI / 2);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6;
        c.drawImage(B.glow('#3fd9ff'), -16, -16, 32, 32);
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#bff1ff';
        c.beginPath(); c.arc(0, 0, 13, -.4, Math.PI + .4); c.arc(0, 4, 13, Math.PI + .4, -.4, true); c.closePath(); c.fill();
        c.restore();
      }
    }
    for (const n of G.novas) {
      const k = B.clamp(n.t / n.ttl, 0, 1), r = n.max * (1 - Math.pow(1 - k, 3));
      const col = n.toxic ? '#10b981' : n.hostile ? '#ff4d6d' : '#7dd3fc';
      c.strokeStyle = col; c.globalAlpha = 1 - k; c.lineWidth = 6;
      c.beginPath(); c.arc(n.x, n.y, r, 0, B.TAU); c.stroke();
      c.globalAlpha = (1 - k) * .12; c.fillStyle = col;
      c.beginPath(); c.arc(n.x, n.y, r, 0, B.TAU); c.fill();
      c.globalAlpha = 1;
    }
    for (const z of G.zaps) {
      const a = 1 - z.t / z.ttl;
      c.globalAlpha = a;
      for (let pass = 0; pass < 2; pass++) {
        c.strokeStyle = pass ? '#fff' : '#ffe066'; c.lineWidth = pass ? 1.6 : 4;
        c.beginPath();
        for (let i = 0; i < z.pts.length - 1; i++) {
          const p0 = z.pts[i], p1 = z.pts[i + 1];
          c.moveTo(p0.x, p0.y);
          for (let k = 1; k <= 3; k++) {
            const f = k / 3;
            c.lineTo(B.lerp(p0.x, p1.x, f) + (k < 3 ? B.rand(-8, 8) : 0), B.lerp(p0.y, p1.y, f) + (k < 3 ? B.rand(-8, 8) : 0));
          }
        }
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    for (const s of G.shots) {
      if (s.type === 'fire') {
        c.globalCompositeOperation = 'lighter';
        c.drawImage(B.glow('#ff9f43'), s.x - 20, s.y - 20, 40, 40);
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(s.x, s.y, 5.5, 0, B.TAU); c.fill();
      } else {
        const a = Math.atan2(s.vy, s.vx);
        c.save(); c.translate(s.x, s.y); c.rotate(a);
        if (s.type === 'dagger') {
          c.fillStyle = '#e9d5ff'; c.beginPath(); c.moveTo(9, 0); c.lineTo(-4, -3.4); c.lineTo(-4, 3.4); c.closePath(); c.fill();
          c.strokeStyle = '#a855f7'; c.lineWidth = 2; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-4, 0); c.stroke();
        } else {
          c.strokeStyle = s.ally ? '#c8ffd8' : '#e8faff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-11, 0); c.lineTo(8, 0); c.stroke();
          c.fillStyle = s.ally ? '#7dff3f' : '#3fd9ff'; c.beginPath(); c.moveTo(12, 0); c.lineTo(4, -4); c.lineTo(4, 4); c.closePath(); c.fill();
        }
        c.restore();
      }
    }
    for (const b of G.bullets) {
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .75;
      c.drawImage(B.glow(b.color), b.x - 15, b.y - 15, 30, 30);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#fff0f3'; c.beginPath(); c.arc(b.x, b.y, 4, 0, B.TAU); c.fill();
      c.strokeStyle = b.color; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y, 6, 0, B.TAU); c.stroke();
    }
    for (const q of B.fx.p) {
      const k = B.clamp(q.t / q.ttl, 0, 1);
      if (q.type === 'ring') {
        c.strokeStyle = q.color; c.globalAlpha = 1 - k; c.lineWidth = 3.5 * (1 - k) + 1;
        c.beginPath(); c.arc(q.x, q.y, q.size * (1 - Math.pow(1 - k, 3)), 0, B.TAU); c.stroke();
      } else if (q.type === 'glow') {
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - k) * .8;
        const s = q.size * 3;
        c.drawImage(B.glow(q.color), q.x - s / 2, q.y - s / 2, s, s);
        c.globalCompositeOperation = 'source-over';
      } else {
        c.fillStyle = q.color; c.globalAlpha = 1 - k;
        c.beginPath(); c.arc(q.x, q.y, Math.max(.5, q.size * (1 - k * .7)), 0, B.TAU); c.fill();
      }
      c.globalAlpha = 1;
    }
    c.textAlign = 'center';
    for (const f of B.fx.f) {
      const k = B.clamp(f.t / f.ttl, 0, 1);
      const size = (f.big ? 21 : 15) * (k < .15 ? 1 + (.15 - k) * 3 : 1);
      c.font = '900 ' + size.toFixed(1) + 'px Rubik,sans-serif';
      c.globalAlpha = 1 - k * k;
      c.strokeStyle = '#0a0614'; c.lineWidth = 4; c.strokeText(f.str, f.x, f.y);
      c.fillStyle = f.color; c.fillText(f.str, f.x, f.y);
    }
    c.globalAlpha = 1;
    c.restore();
    if (this.vign) c.drawImage(this.vign, 0, 0, v.w, v.h);
    if (G.hurtFlash > 0) { c.fillStyle = 'rgba(255,40,60,' + (G.hurtFlash * .22) + ')'; c.fillRect(0, 0, v.w, v.h); }
    if (G.player && G.mode === 'run' && G.player.hp < G.stats.maxhp * .3 && G.dying <= 0) {
      c.fillStyle = 'rgba(255,40,60,' + (.07 + .05 * Math.sin(t * 6)) + ')'; c.fillRect(0, 0, v.w, v.h);
    }
    if (G.player && (G.mode === 'run' || G.mode === 'levelup' || G.mode === 'pause')) {
      const targets = [];
      if (G.portal) targets.push({ x: G.portal.x, y: G.portal.y, c: '#ffb02e', label: 'ПОРТАЛ' });
      for (const e of G.enemies) if (e.elite || e.mini) targets.push({ x: e.x, y: e.y, c: '#ff3fa4', label: e.mini ? 'СТРАЖ' : 'ЭЛИТА' });
      for (const bo of G.bots) if (bo.down) targets.push({ x: bo.x, y: bo.y, c: '#7dff3f', label: bo.name });
      for (const tg of targets) {
        const px = (tg.x - cam.x) * cam.z + v.w / 2, py = (tg.y - cam.y) * cam.z + v.h / 2;
        if (px > 40 && px < v.w - 40 && py > 70 && py < v.h - 40) continue;
        const cx = B.clamp(px, 46, v.w - 46), cy = B.clamp(py, 86, v.h - 66);
        const a = Math.atan2(py - v.h / 2, px - v.w / 2);
        c.save(); c.translate(cx, cy);
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = .6 + .3 * Math.sin(t * 5);
        c.drawImage(B.glow(tg.c), -20, -20, 40, 40);
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        c.rotate(a);
        c.fillStyle = tg.c; c.beginPath(); c.moveTo(16, 0); c.lineTo(-6, -9); c.lineTo(-6, 9); c.closePath(); c.fill();
        c.rotate(-a);
        c.font = '900 10px Rubik,sans-serif'; c.textAlign = 'center';
        const dist = Math.round(Math.sqrt(B.d2(tg.x, tg.y, G.player.x, G.player.y)) / 10) + 'м';
        c.strokeStyle = '#0a0614'; c.lineWidth = 3; c.strokeText(tg.label + ' ' + dist, 0, 24);
        c.fillStyle = tg.c; c.fillText(tg.label + ' ' + dist, 0, 24);
        c.restore();
      }
    }
  }
};

/* ============================ UI ============================ */
const U = B.ui = {
  el: {}, acc: 0, portraits: [], achQ: [], achT: 0,
  init() {
    const ids = ['hud','xpfill','lvlbadge','heroicon','heroname','hpfill','hptext','locname','timer','phasechip','goldv','killv','speedbtn','sndbtn','pausebtn','bossbar','bossname','bossfill','bosspips','buildrow','dashui','dashring','announce','joybase','joyknob','dashbtn','menu','menusnd','records','copybuild','achbtn','achmodal','achgrid','achclose','achcount','achfill','achtoast','achtoasticon','achtoastname','heroes','locs','diffs','dailybtn','dailyinfo','cursebtn','botminus','botplus','botcount','botinfo','startbtn','buildchip','buildclear','campgold','camp','resetbtn','levelup','lutitle','lusub','cards','rerollbtn','pause','pausebuild','pausespeed','pausesnd','resumebtn','restartbtn','menubtn','end','endicon','endtitle','endsub','endstats','endmemory','endbtns','fade','cheatstoggle','cheats','closecheats','cheatslist','cheatbadge','curse','curseicon','cursename','cursedesc','cursereward','curseaccept','cursedecline','cursereroll'];
    for (const id of ids) this.el[id] = $(id);
    if (window.matchMedia && matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
    try {
      const m = location.hash.match(/b=([^&]+)/);
      if (m) {
        const p = G.parseCode(decodeURIComponent(m[1]));
        if (p) { G.sel.hero = p.hero; G.sel.loc = Math.min(p.loc, Math.max(0, B.save.unlocked - 1)); G.pendingBuild = p.build; }
      }
    } catch (e) {}
    this.buildHeroes(); this.buildLocs(); this.buildDiffs(); this.buildCamp(); this.buildRecords();
    this.buildPauseSpeed(); this.buildCheats(); this.buildAch(); this.syncBots();
    this.el.startbtn.onclick = () => this.startGame();
    this.el.pausebtn.onclick = () => { B.audio.play('ui'); G.pause(); };
    this.el.resumebtn.onclick = () => { B.audio.play('ui'); G.resume(); };
    this.el.restartbtn.onclick = () => { B.audio.play('ui'); G.restart(); };
    this.el.menubtn.onclick = () => { B.audio.play('ui'); G.toMenu(); };
    this.el.rerollbtn.onclick = () => G.reroll();
    const toggleSnd = () => { B.audio.ensure(); B.audio.setMuted(!B.audio.muted); B.audio.play('ui'); };
    this.el.sndbtn.onclick = toggleSnd; this.el.menusnd.onclick = toggleSnd; this.el.pausesnd.onclick = toggleSnd;
    this.el.speedbtn.onclick = () => {
      const arr = [1, 1.5, 2];
      G.speed = arr[(arr.indexOf(G.speed) + 1) % arr.length];
      B.save.speed = G.speed; B.persist(); this.syncSpeed(); B.audio.play('ui');
    };
    this.el.resetbtn.onclick = () => {
      if (!confirm('Сбросить весь прогресс: золото, лагерь, кузню, локации, достижения и рекорды?')) return;
      const muted = B.audio.muted;
      try { localStorage.removeItem('bonkstorm_v1'); } catch (e) {}
      B.save = B.defaults(); B.save.muted = muted; B.persist();
      G.sel.diff = 1; G.sel.loc = 0; G.sel.bots = 0; G.speed = 1;
      this.buildLocs(); this.buildDiffs(); this.buildCamp(); this.buildRecords(); this.buildAch();
      this.syncSpeed(); this.syncSound(); this.syncBots();
      B.audio.play('ui');
    };
    this.el.dashbtn.addEventListener('pointerdown', e => { e.stopPropagation(); B.input.dash = true; });
    this.el.cheatstoggle.onclick = () => { this.buildCheats(); this.el.cheats.classList.remove('hidden'); B.audio.play('ui'); };
    this.el.closecheats.onclick = () => { this.el.cheats.classList.add('hidden'); B.audio.play('ui'); };
    this.el.achbtn.onclick = () => { this.buildAch(); this.el.achmodal.classList.remove('hidden'); B.audio.play('ui'); };
    this.el.achclose.onclick = () => { this.el.achmodal.classList.add('hidden'); B.audio.play('ui'); };
    this.el.curseaccept.onclick = () => G.acceptCurse();
    this.el.cursedecline.onclick = () => G.declineCurse();
    this.el.cursereroll.onclick = () => G.rerollCurse();
    this.el.dailybtn.onclick = () => {
      G.sel.daily = !G.sel.daily;
      if (G.sel.daily) { G.sel.loc = 0; G.sel.diff = 1; }
      B.audio.play('ui'); this.syncDaily(); this.buildLocs(); this.buildDiffs(); this.syncBuildChip(); this.syncBots();
    };
    this.el.cursebtn.onclick = () => { G.sel.curse = !G.sel.curse; B.audio.play('ui'); this.syncDaily(); };
    this.el.botminus.onclick = () => { G.sel.bots = B.clamp(G.sel.bots - 1, 0, 4); B.save.bots = G.sel.bots; B.persist(); B.audio.play('ui'); this.syncBots(); };
    this.el.botplus.onclick = () => { G.sel.bots = B.clamp(G.sel.bots + 1, 0, 4); B.save.bots = G.sel.bots; B.persist(); B.audio.play('ui'); this.syncBots(); };
    this.el.copybuild.onclick = () => {
      const code = G.lastCode || (G.sel.hero + '|' + (D.HEROES.find(h => h.id === G.sel.hero) || D.HEROES[0]).weapon + ':1||' + G.sel.loc);
      this.copyText(this.shareUrl(code));
    };
    this.el.buildclear.onclick = () => {
      G.pendingBuild = null;
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
      this.syncBuildChip(); B.audio.play('ui');
    };
    this.syncSound(); this.syncSpeed(); this.syncDaily(); this.syncBuildChip(); this.syncAchCount();
    B.input.onAction = code => {
      const cheatsOpen = !this.el.cheats.classList.contains('hidden');
      const achOpen = !this.el.achmodal.classList.contains('hidden');
      if (code === 'Escape' || code === 'KeyP') {
        if (cheatsOpen) { this.el.cheats.classList.add('hidden'); return; }
        if (achOpen) { this.el.achmodal.classList.add('hidden'); return; }
        if (G.mode === 'run') G.pause(); else if (G.mode === 'pause') G.resume();
      } else if (code === 'KeyM') { B.audio.ensure(); B.audio.setMuted(!B.audio.muted); }
      else if ((G.mode === 'levelup' || G.mode === 'rune') && ['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].includes(code)) {
        G.applyCard(parseInt(code.slice(-1), 10) - 1);
      } else if (code === 'Enter' && !cheatsOpen && !achOpen) {
        B.audio.ensure();
        if (G.mode === 'menu') this.startGame();
        else if (G.mode === 'curse') G.acceptCurse();
        else if (G.mode === 'over') G.restart();
        else if (G.mode === 'win') G.nextLocation();
      }
    };
    document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'run') G.pause(); });
  },
  startGame() {
    B.audio.ensure(); B.audio.play('ui');
    const opts = { daily: G.sel.daily };
    if (!G.sel.daily && G.pendingBuild) { opts.build = G.pendingBuild; G.pendingBuild = null; }
    G.startRun(G.sel.hero, G.sel.loc, G.sel.diff, opts);
    this.syncBuildChip();
  },
  shareUrl(code) {
    try { if (location.protocol.indexOf('http') === 0) return location.origin + location.pathname + '#b=' + code; } catch (e) {}
    return '#b=' + code;
  },
  copyText(txt) {
    const done = () => this.announce('📋 Код билда скопирован<small>вставь в пост или другу — ссылка повторит сборку</small>', 'good');
    const fallback = () => {
      try {
        const ta = document.createElement('textarea');
        ta.value = txt; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); ta.remove(); done();
      } catch (e) { this.announce('Не удалось скопировать 😔', 'danger'); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, fallback);
    else fallback();
  },
  syncBots() {
    const n = G.sel.daily ? 0 : G.sel.bots;
    this.el.botcount.textContent = String(n);
    this.el.botminus.disabled = G.sel.daily || G.sel.bots <= 0;
    this.el.botplus.disabled = G.sel.daily || G.sel.bots >= 4;
    if (G.sel.daily) { this.el.botinfo.innerHTML = 'В ежедневном забеге отряд отключён — все условия равны.'; return; }
    if (!n) { this.el.botinfo.innerHTML = 'Одиночный забег. Добавь до <b>4 помощников</b> — они сами бьют врагов, а павших можно поднять, встав рядом.'; return; }
    const names = D.BOTS.slice(0, n).map(b => b.name).join(', ');
    this.el.botinfo.innerHTML = 'Отряд: <b>' + names + '</b><br>Павшего подними, встав рядом на ' + BAL.botReviveTime.toFixed(1) + ' с (или сам встанет через ' + BAL.botDownTime + ' с).';
  },
  syncDaily() {
    const t = B.dailyToday(), d = B.dailyLoad();
    this.el.dailybtn.textContent = G.sel.daily ? '🗓️ Ежедневный: ВКЛ' : '🗓️ Ежедневный: ВЫКЛ';
    this.el.dailybtn.classList.toggle('daily-on', G.sel.daily);
    this.el.cursebtn.classList.toggle('curse-on', G.sel.curse);
    this.el.cursebtn.textContent = G.sel.curse ? '🕯️ Проклятие: гарантировано' : '🕯️ Рискнуть проклятием';
    this.el.cursebtn.disabled = G.sel.daily;
    const best = (d.seed === t.seed && d.best.lvl)
      ? 'лучший сегодня: ур.' + d.best.lvl + ' • ' + d.best.kills + ' 💀 • ' + d.best.locs + ' 🗺️'
      : 'сегодня ещё никто не играл — будь первым';
    const E = D.ECHOES[t.seed % D.ECHOES.length];
    this.el.dailyinfo.innerHTML = 'Сид дня <b>#' + t.seed + '</b> (' + t.label + ', МСК) • ' + best +
      '<br>Эхо дня: <b>' + E.icon + ' ' + E.name + '</b> — ' + E.desc + ' (только обычные забеги).' +
      '<br>Ежедневный: Руины, Обычный, без лагеря/кузни/читов/отряда. Рекорд дня — в отдельном слоте.';
  },
  syncBuildChip() {
    const show = !!G.pendingBuild && !G.sel.daily && G.mode === 'menu';
    this.el.buildchip.classList.toggle('hidden', !show);
  },
  buildCheats() {
    const wrap = this.el.cheatslist; wrap.innerHTML = '';
    for (const ch of D.CHEATS) {
      const row = document.createElement('div'); row.className = 'cheat-row';
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox'; input.checked = !!G.cheats[ch.id];
      input.onchange = () => { G.cheats[ch.id] = input.checked; B.audio.play('ui'); this.syncCheatBadge(); };
      const box = document.createElement('div');
      box.innerHTML = '<b>' + ch.name + '</b><br><small style="color:var(--muted)">' + ch.desc + '</small>';
      label.appendChild(input); label.appendChild(box);
      row.appendChild(label); wrap.appendChild(row);
    }
  },
  syncCheatBadge() {
    const on = !G.daily && Object.keys(G.cheats).some(k => G.cheats[k]);
    this.el.cheatbadge.classList.toggle('hidden', !on);
  },
  buildAch() {
    const wrap = this.el.achgrid; wrap.innerHTML = '';
    let n = 0;
    for (const a of D.ACHIEVEMENTS) {
      const on = !!B.save.ach[a.id]; if (on) n++;
      const div = document.createElement('div');
      div.className = 'achit' + (on ? ' on' : '');
      div.innerHTML = '<div class="ai">' + (on ? a.icon : '🔒') + '</div><div><div class="an">' + a.name + '</div><div class="ad">' + a.desc + '</div></div>';
      wrap.appendChild(div);
    }
    this.el.achcount.textContent = n + ' / ' + D.ACHIEVEMENTS.length;
    this.el.achfill.style.width = (n / D.ACHIEVEMENTS.length * 100) + '%';
  },
  syncAchCount() {
    let n = 0;
    for (const a of D.ACHIEVEMENTS) if (B.save.ach[a.id]) n++;
    this.el.achbtn.textContent = '🏅 Достижения ' + n + '/' + D.ACHIEVEMENTS.length;
    if (!this.el.achmodal.classList.contains('hidden')) this.buildAch();
  },
  achToast(a) { this.achQ.push(a); },
  buildHeroes() {
    const wrap = this.el.heroes; wrap.innerHTML = ''; this.portraits = [];
    for (const h of D.HEROES) {
      const div = document.createElement('div');
      div.className = 'hero' + (G.sel.hero === h.id ? ' on' : '');
      const w = D.WEAPONS[h.weapon];
      div.innerHTML = '<canvas width="110" height="110"></canvas>' +
        '<div class="hname">' + h.name + '</div><div class="htag">' + h.tag + '</div>' +
        '<div class="hwep">' + w.icon + ' ' + w.name + '</div>' +
        '<div class="hpas"><b style="color:' + h.color + '">' + h.passiveName + ':</b> ' + h.passiveDesc + '</div>' +
        '<div class="hstats">' +
        '<div class="hstat"><b>HP</b><div class="hbar"><i style="width:' + Math.round(h.hp / 130 * 100) + '%;background:linear-gradient(90deg,#39d353,#7dff3f)"></i></div></div>' +
        '<div class="hstat"><b>Бег</b><div class="hbar"><i style="width:' + Math.round(h.spd / 260 * 100) + '%;background:linear-gradient(90deg,#3fd9ff,#8b5cf6)"></i></div></div>' +
        '</div>';
      div.onclick = () => { G.sel.hero = h.id; B.audio.play('ui'); this.buildHeroes(); };
      wrap.appendChild(div);
      this.portraits.push({ ctx: div.querySelector('canvas').getContext('2d'), id: h.id, color: h.color });
    }
  },
  buildLocs() {
    const wrap = this.el.locs; wrap.innerHTML = '';
    D.LOCATIONS.forEach((l, i) => {
      const dailyLock = G.sel.daily && i > 0;
      const locked = (i + 1 > B.save.unlocked) || dailyLock;
      if (locked && G.sel.loc === i && !dailyLock) G.sel.loc = 0;
      const div = document.createElement('div');
      div.className = 'loc' + (G.sel.loc === i && !dailyLock ? ' on' : '') + (locked ? ' lock' : '');
      const note = dailyLock ? 'ежедневный старт — только Руины' : (i + 1 > B.save.unlocked ? 'победите босса предыдущей' : l.boss.name + ' • ' + B.fmt(l.dur));
      div.innerHTML = '<div class="li">' + (locked ? '🔒' : l.icon) + '</div><div><div class="ln">' + l.name + '</div><div class="ld">' + note + '</div></div>';
      if (!locked) div.onclick = () => { G.sel.loc = i; B.audio.play('ui'); this.buildLocs(); };
      wrap.appendChild(div);
    });
  },
  buildDiffs() {
    const wrap = this.el.diffs; wrap.innerHTML = '';
    D.DIFFS.forEach((d, i) => {
      const b = document.createElement('button'); b.type = 'button';
      b.className = G.sel.diff === i ? 'on' : '';
      b.textContent = d.icon + ' ' + d.n;
      b.disabled = G.sel.daily && i !== 1;
      b.onclick = () => { G.sel.diff = i; B.save.diff = i; B.persist(); B.audio.play('ui'); this.buildDiffs(); };
      wrap.appendChild(b);
    });
  },
  buildCamp() {
    this.el.campgold.textContent = '🪙 ' + B.save.gold;
    const wrap = this.el.camp; wrap.innerHTML = '';
    const mkRow = (icon, name, desc, lvl, max, cost, onBuy) => {
      const div = document.createElement('div'); div.className = 'camp-it';
      let pips = '';
      for (let i = 0; i < max; i++) pips += '<i class="' + (i < lvl ? 'on' : '') + '"></i>';
      div.innerHTML = '<div class="ci">' + icon + '</div><div class="cb"><div class="cn">' + name + '</div><div class="cd">' + desc + '</div><div class="pips">' + pips + '</div></div>';
      const btn = document.createElement('button'); btn.type = 'button';
      const maxed = lvl >= max;
      btn.className = 'buy' + (maxed ? ' max' : '');
      btn.textContent = maxed ? 'МАКС' : '🪙 ' + cost;
      btn.disabled = maxed || B.save.gold < cost;
      btn.onclick = () => { if (maxed || B.save.gold < cost) return; B.save.gold -= cost; onBuy(); B.persist(); B.audio.play('coin'); this.buildCamp(); };
      div.appendChild(btn); wrap.appendChild(div);
    };
    for (const m of D.META) {
      const lvl = B.save.meta[m.id] | 0;
      mkRow(m.icon, m.n, m.d, lvl, m.max, D.META_COST(lvl), () => { B.save.meta[m.id] = lvl + 1; });
    }
    const head = document.createElement('div'); head.className = 'forgehead';
    head.textContent = '⚒️ Кузня — вечная заточка оружия (+5% урона за уровень)';
    wrap.appendChild(head);
    for (const id in D.WEAPONS) {
      const w = D.WEAPONS[id], lvl = B.save.forge[id] | 0;
      mkRow(w.icon, w.name, '+5% урона за уровень (сейчас +' + Math.round(lvl * D.FORGE_STEP * 100) + '%)', lvl, D.FORGE_MAX, D.META_COST(lvl), () => { B.save.forge[id] = lvl + 1; });
    }
  },
  buildRecords() {
    const b = B.save.best;
    this.el.records.textContent = b.lvl ? '🏆 Рекорд: ур. ' + b.lvl + ' • ' + b.kills + ' убийств • ' + b.locs + ' локаций' : '🏆 Рекордов пока нет — первый забег ждёт!';
  },
  buildPauseSpeed() {
    const wrap = this.el.pausespeed; wrap.innerHTML = '';
    for (const s of [1, 1.5, 2]) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = G.speed === s ? 'on' : ''; b.textContent = s + '×';
      b.onclick = () => { G.speed = s; B.save.speed = s; B.persist(); this.syncSpeed(); B.audio.play('ui'); };
      wrap.appendChild(b);
    }
  },
  syncSpeed() { this.el.speedbtn.textContent = G.speed + '×'; this.buildPauseSpeed(); },
  syncSound() {
    const on = !B.audio.muted;
    this.el.sndbtn.textContent = on ? '🔊' : '🔇';
    this.el.menusnd.textContent = on ? '🔊 Звук: ВКЛ' : '🔇 Звук: ВЫКЛ';
    this.el.pausesnd.textContent = on ? '🔊 ВКЛ' : '🔇 ВЫКЛ';
  },
  showMenu() {
    this.el.menu.classList.remove('hidden');
    for (const id of ['hud','levelup','pause','end','dashbtn','cheats','curse','achmodal']) this.el[id].classList.add('hidden');
    this.hideBossBar(); this.joyHide();
    this.buildCamp(); this.buildLocs(); this.buildDiffs(); this.buildRecords(); this.buildAch();
    this.syncDaily(); this.syncBuildChip(); this.syncBots(); this.syncAchCount();
  },
  showRun() {
    this.el.menu.classList.add('hidden');
    for (const id of ['levelup','pause','end','cheats','achmodal']) this.el[id].classList.add('hidden');
    this.el.hud.classList.remove('hidden');
    if (document.body.classList.contains('touch')) this.el.dashbtn.classList.remove('hidden');
    const h = D.HEROES.find(x => x.id === G.heroId) || D.HEROES[0];
    this.el.heroicon.textContent = h.icon; this.el.heroname.textContent = h.name;
    this.syncCheatBadge(); this.updateBuildRow(); this.syncSpeed();
  },
  showCurse() {
    const c = G.curseOffer; if (!c) return;
    this.el.curseicon.textContent = c.icon;
    this.el.cursename.textContent = c.name;
    this.el.cursedesc.textContent = c.desc;
    this.el.cursereward.textContent = 'Награда: ' + c.rt;
    this.el.cursereroll.textContent = '🎲 Другое (−1 реролл) · ' + G.rerolls;
    this.el.cursereroll.disabled = G.rerolls <= 0;
    this.el.curse.classList.remove('hidden');
  },
  hideCurse() { this.el.curse.classList.add('hidden'); },
  showPause() {
    this.el.pause.classList.remove('hidden');
    const rows = [];
    if (G.combo > 0) rows.push('<div>⚡ Жар <span>×' + G.combo + ' — золото и опыт +' + Math.round(G.combo * BAL.comboMul * 100) + '%</span></div>');
    if (G.echoDay) rows.push('<div>' + G.echoDay.icon + ' Эхо дня: ' + G.echoDay.name + ' <span>' + G.echoDay.desc + '</span></div>');
    if (G.curse) rows.push('<div>' + G.curse.icon + ' Проклятие: ' + G.curse.name + ' <span><b class="minus">' + G.curse.desc + '</b> • ' + G.curse.rt + '</span></div>');
    if (G.rune) rows.push('<div>' + G.rune.icon + ' Руна: ' + G.rune.name + ' <span><b class="plus">' + G.rune.desc + '</b></span></div>');
    for (const w of G.weapons) {
      const d = D.WEAPONS[w.id];
      rows.push('<div>' + (w.evolved ? '🌟' : d.icon) + ' ' + (w.evolved ? d.evoName : d.name) + ' <span>— ур. ' + w.lvl + (w.bonus ? ' (+' + Math.round(w.bonus * 100) + '% урона)' : '') + '</span></div>');
    }
    for (const p of D.PASSIVES) {
      const st = G.pass[p.id];
      if (st) rows.push('<div>' + p.icon + ' ' + p.n + ' <span>×' + st.n + ' — ' + p.d(st.v) + '</span></div>');
    }
    for (const r of G.relics) rows.push('<div>' + r.icon + ' ' + r.name + ' <span><b class="plus">' + r.plus + '</b> • <b class="minus">' + r.minus + '</b></span></div>');
    if (G.minions.length) rows.push('<div>💀 Скелеты <span>×' + G.minions.length + '</span></div>');
    for (const b of G.bots) rows.push('<div>🤝 ' + b.name + ' <span>' + (b.down ? 'пал — подними его' : Math.ceil(b.hp) + '/' + b.maxhp + ' HP') + '</span></div>');
    this.el.pausebuild.innerHTML = rows.join('') || '<div><span>Сборка пока пуста</span></div>';
    this.buildPauseSpeed();
  },
  hidePause() { this.el.pause.classList.add('hidden'); },
  showLevelUp() {
    this.el.levelup.classList.remove('hidden');
    const rune = G.cardMode === 'rune';
    this.el.lutitle.textContent = rune ? '🪬 РУНА ЛОКАЦИИ' : (G.chestMode ? '🎁 СУНДУК ЭЛИТЫ' : '⬆️ УРОВЕНЬ ' + G.level + '!');
    this.el.lusub.textContent = rune ? G.loc.icon + ' ' + G.loc.name + ' — дар действует до конца локации'
      : (G.chestMode ? 'Эпическая добыча — выберите одно улучшение' : 'Сферы опыта шепчут… выберите одно улучшение');
    const wrap = this.el.cards; wrap.innerHTML = '';
    G.cards.forEach((card, i) => {
      const Rr = D.RARITIES[card.rar] || D.RARITIES[0];
      const div = document.createElement('div');
      div.className = 'card r' + card.rar + (card.t === 'relic' ? ' relic' : '') + (card.t === 'rune' ? ' rune' : '');
      div.innerHTML = '<span class="ckey">' + (i + 1) + '</span><div class="cicon">' + card.icon + '</div>' +
        '<div class="cname">' + card.name + '</div><div class="clvl">' + card.lvlText + '</div>' +
        '<div class="cdesc">' + card.desc + '</div><span class="crar">' + (card.rarName || Rr.name) + '</span>';
      div.onclick = () => G.applyCard(i);
      wrap.appendChild(div);
    });
    this.el.rerollbtn.classList.toggle('hidden', rune);
    this.el.rerollbtn.textContent = '🎲 Реролл ×' + G.rerolls;
    this.el.rerollbtn.disabled = G.rerolls <= 0;
  },
  hideLevelUp() { this.el.levelup.classList.add('hidden'); this.updateBuildRow(); },
  showEnd(win) {
    this.el.end.classList.remove('hidden');
    this.el.hud.classList.add('hidden'); this.el.dashbtn.classList.add('hidden');
    this.hideBossBar(); this.joyHide();
    const cheated = G.cheatRun;
    this.el.endicon.textContent = win ? '🏆' : '💀';
    this.el.endtitle.textContent = win ? 'ЛОКАЦИЯ ПРОЙДЕНА!' : 'ЗАБЕГ ОКОНЧЕН';
    this.el.endtitle.style.color = win ? 'var(--acid)' : 'var(--red)';
    if (G.daily) {
      const d = B.dailyLoad();
      this.el.endsub.innerHTML = '🗓️ Ежедневный #' + G.dailySeed + ' • попыток сегодня: ' + d.plays +
        '<br>Лучший сегодня: ур.' + d.best.lvl + ' • ' + d.best.kills + ' убийств • ' + d.best.locs + ' локаций';
    } else {
      this.el.endsub.textContent = cheated ? '👾 Режим читов: золото и рекорды не сохраняются'
        : (win ? D.WIN_LINES[Math.min(G.locIdx, D.WIN_LINES.length - 1)] : B.pick(D.DEATH_LINES));
    }
    const st = [
      ['⏱️', B.fmt(G.totalTime), 'время забега', ''],
      ['⬆️', G.level, 'уровень', ''],
      ['💀', G.kills, 'убийств', ''],
      ['🪙', G.gold, cheated ? 'золота (не в банк)' : 'золота → в лагерь', 'gold'],
      ['🗺️', G.locsDone, 'локаций пройдено', ''],
      ['🔁', G.loop, 'петля', ''],
      ['⚡', '×' + G.bestCombo, 'лучший Жар', 'heat'],
      [G.bots.length ? '🤝' : '👤', G.bots.length ? G.bots.length : 'соло', 'отряд', ''],
      G.daily ? ['🗓️', '#' + G.dailySeed, 'сид дня', ''] : [D.DIFFS[G.diff].icon, D.DIFFS[G.diff].n, 'сложность', '']
    ];
    this.el.endstats.innerHTML = st.map(s => '<div class="est ' + s[3] + '"><b>' + s[0] + ' ' + s[1] + '</b><span>' + s[2] + '</span></div>').join('');
    const mem = ['⚔️ сломано клинков: <b>' + G.swordsBroken + '</b>',
      '🧲 серия подборов: <b>' + G.longestPick + '</b>',
      '👑 первый удар по боссу: <b>' + G.firstHitBoss + '%</b>'];
    if (G.relics.length) mem.push('🎭 реликвий: <b>' + G.relics.length + '</b>');
    this.el.endmemory.innerHTML = 'Память забега — ' + mem.join(' · ');
    const btns = this.el.endbtns; btns.innerHTML = '';
    const mk = (label, cls, fn) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + cls;
      b.textContent = label; b.onclick = () => { B.audio.play('ui'); fn(); }; btns.appendChild(b);
    };
    if (win) mk(G.locIdx < D.LOCATIONS.length - 1 ? '➡️ Следующая локация' : '🔁 Петля +1 (сложнее, ×золото)', 'primary', () => G.nextLocation());
    else mk('🔁 Ещё раз', 'primary', () => G.restart());
    mk('📋 Скопировать код билда', 'ghost', () => this.copyText(this.shareUrl(G.lastCode)));
    mk('🏕️ В меню', 'ghost', () => G.toMenu());
  },
  showBossBar(bd) {
    this.el.bossbar.classList.remove('hidden');
    this.el.bossname.innerHTML = bd.name + ' <small>' + bd.title + '</small>';
    this.bossPhase(0);
  },
  hideBossBar() { this.el.bossbar.classList.add('hidden'); },
  bossPhase(ph) { Array.prototype.forEach.call(this.el.bosspips.children, (p, i) => p.classList.toggle('on', i <= ph)); },
  updateBuildRow() {
    let html = '';
    if (G.combo >= 2) html += '<div class="bitem heat" title="Жар: множитель золота и опыта">⚡×' + G.combo + '</div>';
    for (const w of G.weapons) {
      const d = D.WEAPONS[w.id];
      html += '<div class="bitem" title="' + (w.evolved ? d.evoName : d.name) + ' — ур. ' + w.lvl + '">' + (w.evolved ? '🌟' : d.icon) + '<i>' + w.lvl + '</i></div>';
    }
    for (const p of D.PASSIVES) {
      const st = G.pass[p.id];
      if (st) html += '<div class="bitem pas" title="' + p.n + ' ×' + st.n + '">' + p.icon + '<i>' + st.n + '</i></div>';
    }
    if (G.relics.length) html += '<div class="bitem relicitem" title="Реликвии: ' + G.relics.map(r => r.name).join(', ') + '">🎭<i>' + G.relics.length + '</i></div>';
    if (G.curse) html += '<div class="bitem curseitem" title="' + G.curse.name + ': ' + G.curse.desc + '">' + G.curse.icon + '</div>';
    if (G.rune) html += '<div class="bitem runeitem" title="' + G.rune.name + ': ' + G.rune.desc + '">' + G.rune.icon + '</div>';
    this.el.buildrow.innerHTML = html;
    G.buildDirty = false;
  },
  announce(html, cls) {
    const a = this.el.announce;
    a.className = cls || ''; a.innerHTML = html;
    void a.offsetWidth;
    a.classList.add('show');
  },
  joyShow(x, y) {
    const j = this.el.joybase;
    j.classList.remove('hidden'); j.style.left = x + 'px'; j.style.top = y + 'px';
    this.el.joyknob.style.transform = 'translate(-50%,-50%)';
  },
  joyMove(x, y) {
    const j = this.el.joybase;
    const bx = parseFloat(j.style.left) || 0, by = parseFloat(j.style.top) || 0;
    this.el.joyknob.style.transform = 'translate(calc(-50% + ' + (x - bx) + 'px), calc(-50% + ' + (y - by) + 'px))';
  },
  joyHide() { this.el.joybase.classList.add('hidden'); },
  tick(dt, t) {
    if (G.mode === 'menu') for (const p of this.portraits) {
      const c = p.ctx;
      c.clearRect(0, 0, 110, 110);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = .3;
      c.drawImage(B.glow(p.color), 5, 14, 100, 100);
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(55, 92, 24, 8, 0, 0, B.TAU); c.fill();
      R.hero(c, p.id, 55, 90, 1.5, t, 1, true);
    }
    /* очередь тостов достижений */
    this.achT -= dt;
    if (this.achT <= 0) {
      if (this.achQ.length) {
        const a = this.achQ.shift();
        this.el.achtoasticon.textContent = a.icon;
        this.el.achtoastname.textContent = a.name;
        this.el.achtoast.classList.remove('hidden');
        this.achT = 3.2;
      } else if (!this.el.achtoast.classList.contains('hidden')) {
        this.el.achtoast.classList.add('hidden');
      }
    }
    this.el.fade.style.opacity = G.transition ? String(1 - Math.abs(G.transition.t / G.transition.dur - .5) * 2) : '0';
    if (!G.player || G.mode === 'menu') return;
    const p = G.player, S = G.stats;
    this.el.xpfill.style.transform = 'scaleX(' + B.clamp(G.xp / G.xpNext, 0, 1) + ')';
    const hpr = B.clamp(p.hp / S.maxhp, 0, 1);
    this.el.hpfill.style.transform = 'scaleX(' + hpr + ')';
    this.el.hpfill.parentElement.classList.toggle('low', hpr < .3);
    const ready = B.clamp(1 - p.dashCd / BAL.dashCd, 0, 1);
    const ring = 'conic-gradient(var(--acid) ' + (ready * 360) + 'deg, rgba(125,255,63,.12) 0)';
    this.el.dashring.style.background = ring;
    this.el.dashui.classList.toggle('ready', ready >= 1);
    if (document.body.classList.contains('touch')) this.el.dashbtn.style.background = ring;
    if (G.boss) this.el.bossfill.style.transform = 'scaleX(' + B.clamp(G.boss.hp / G.boss.maxhp, 0, 1) + ')';
    this.acc += dt;
    if (this.acc < .12) return;
    this.acc = 0;
    this.el.lvlbadge.textContent = 'УР. ' + G.level;
    this.el.hptext.textContent = Math.ceil(p.hp) + '/' + S.maxhp;
    this.el.goldv.textContent = G.gold;
    this.el.killv.textContent = G.kills;
    this.el.locname.textContent = G.loc.name + (G.daily ? ' • 🗓️ #' + G.dailySeed : '') + (G.loop ? ' • Петля +' + G.loop : '');
    const tm = this.el.timer;
    if (G.phase === 'field') {
      const left = ((!G.daily && G.cheats.fastportal) ? 5 : G.loc.dur) - G.time;
      tm.textContent = '🌀 портал через ' + B.fmt(left); tm.classList.remove('hot');
    } else if (G.phase === 'portal') { tm.textContent = '🌀 ПОРТАЛ ОТКРЫТ — найдите его!'; tm.classList.add('hot'); }
    else if (G.phase === 'boss') { tm.textContent = '👑 ФИНАЛЬНЫЙ БОСС'; tm.classList.add('hot'); }
    else { tm.textContent = '🏆 ПОБЕДА!'; tm.classList.remove('hot'); }
    const bits = [G.phase === 'boss' ? 'фаза ' + ((G.boss ? G.boss.phase : 2) + 1) : 'Волна ' + (G.dir.waveIdx + 1)];
    if (G.combo > 1) bits.push('⚡ Жар ×' + G.combo);
    if (G.echoDay) bits.push(G.echoDay.icon);
    if (G.curse) bits.push(G.curse.icon);
    if (G.rune) bits.push(G.rune.icon);
    if (G.echo) bits.push('🌊');
    if (G.bots.length) bits.push('🤝' + G.bots.filter(b => !b.down).length + '/' + G.bots.length);
    bits.push(D.DIFFS[G.diff].n);
    this.el.phasechip.textContent = bits.join(' · ');
    if (G.buildDirty || G.combo > 1) this.updateBuildRow();
  }
};

/* ============================ ЗАПУСК ============================ */
B.view.init();
B.input.init();
U.init();
G.loc = D.LOCATIONS[0];
R.onLocation(G.loc);
G.demoInit();
B.audio.setMode('menu');
U.showMenu();

let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (G.mode === 'run') {
    if (G.daily) B.seedOn();
    G.acc = Math.min(.25, G.acc + dt * G.speed);
    let guard = 0;
    while (G.acc >= 1 / 60 && G.mode === 'run' && guard++ < 8) {
      G.update(1 / 60);
      G.acc -= 1 / 60;
    }
    if (G.daily) B.seedOff();
  } else if (G.mode === 'menu') G.updateDemo(dt);
  else B.fx.update(dt);
  G.hurtFlash = Math.max(0, G.hurtFlash - dt * 2.2);
  R.draw(now / 1000);
  U.tick(dt, now / 1000);
}
requestAnimationFrame(frame);
})();