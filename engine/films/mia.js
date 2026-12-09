import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('mia_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const KAI = '#8fd6ff';
const captions = makeCaptions(TM, new Set(['HACKED', 'STOPPED', 'BANNED']), { 9: KAI, 12: KAI, 21: KAI, 24: KAI, 25: KAI });

const MIA = { shirt: '#b04a8f', pants: '#2a2236', hair: '#2a1712', long: 1, skin: '#d8b04a', name: 'Mia_xo', tagCol: '#ffb3e0' };
const KAIO = { shirt: '#2d6fd8', pants: '#1f2a3d', hair: '#1a1410', skin: '#d8b04a', logo: '#f2c230', name: 'Kai_AU', tagCol: KAI };

// ---------------- mosaïque (le mur de blocs) ----------------
const COLS = 40, ROWS = 24, CS = 28, MX = -COLS * CS / 2, MY = -960;
const FONT = { A: ['010', '101', '111', '101', '101'], B: ['110', '101', '110', '101', '110'], N: ['1001', '1101', '1011', '1001', '1001'], E: ['111', '100', '110', '100', '111'], D: ['110', '101', '101', '101', '110'], M: ['10001', '11011', '10101', '10001', '10001'], I: ['111', '010', '010', '010', '111'] };
const GRID = []; for (let r = 0; r < ROWS; r++) { GRID.push([]); for (let q = 0; q < COLS; q++) GRID[r].push(['#2a3550', '#3b2a48', '#24403a', '#4a3a26', '#33283c'][Math.floor(hash(r * 97 + q) * 5)]); }
const put = (q, r, col) => { if (r >= 0 && r < ROWS && q >= 0 && q < COLS) GRID[r][q] = col; };
const word = (s, q0, r0, col, sc = 1) => { let q = q0; for (const ch of s) { const g = FONT[ch]; g.forEach((row, y) => [...row].forEach((v, x) => { if (v === '1') for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) put(q + x * sc + a, r0 + y * sc + b, col); })); q += (g[0].length + 1) * sc; } };
// obby (haut gauche) : escalier de plateformes + petit perso
[[1, 9, 4], [5, 7, 3], [8, 5, 3], [11, 3, 3]].forEach(([q, r, w]) => { for (let i = 0; i < w; i++) put(q + i, r, ['#e84a3a', '#f2c230', '#3ac36b', '#3a8ce8'][q % 4]); });
put(12, 1, '#f2c230'); put(12, 2, '#2d6fd8'); put(11, 2, '#d8b04a'); put(13, 2, '#d8b04a');
word('BANNED', 14, 1, '#ff3b2e');
// boss : crâne
['0111110', '1111111', '1001001', '1001001', '1111111', '0110110', '0101010'].forEach((row, y) => [...row].forEach((v, x) => v === '1' && put(29 + x, 9 + y, '#e9e4d8')));
put(30, 11, '#ff3b2e'); put(33, 11, '#ff3b2e');
// MIA + cœur
word('MIA', 2, 12, '#ff8fd0', 2);
['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'].forEach((row, y) => [...row].forEach((v, x) => v === '1' && put(19 + x, 15 + y, '#ff4f8a')));
const cellPos = (q, r) => ({ x: MX + q * CS + CS / 2, y: MY + r * CS + CS / 2 });
const ZONES = { obby: cellPos(7, 5), banned: cellPos(26, 3), boss: cellPos(32, 12), mia: cellPos(11, 16) };
function mosaic(t, lit, o = {}) {
  const wave = o.wave === undefined ? 1 : o.wave;
  if (lit > 0.05) glow(0, MY + ROWS * CS / 2, 900, '255,170,220', 0.22 * lit);
  for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) {
    if (o.upto !== undefined && r * COLS + q > o.upto) continue;
    const p = cellPos(q, r), d = Math.hypot(q - COLS / 2, r - ROWS / 2) / 24, L = clamp((wave * 1.6 - d) * 2.5) * lit;
    const base = GRID[r][q], col = mixc('#0d0a08', base, 0.05 + 0.95 * L);
    c.fillStyle = INK; c.fillRect(p.x - CS / 2, p.y - CS / 2, CS, CS);
    c.fillStyle = col; c.fillRect(p.x - CS / 2 + 3, p.y - CS / 2 + 3, CS - 6, CS - 6);
    if (L > 0.5) { c.fillStyle = `rgba(255,255,255,${0.18 * L})`; c.fillRect(p.x - CS / 2 + 3, p.y - CS / 2 + 3, CS - 6, 5); }
  }
}

// ---------------- décors ----------------
function planks(x0, y0, x1, y1, col, h = 58, ang = 0) { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; for (let y = y0; y < y1; y += h) { c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); const k = Math.floor((y - y0) / h); for (let x = x0 + (k % 2) * 160; x < x1; x += 320) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + h); c.stroke(); } } }
function treehouseIn(t, o = {}) {
  screen(); c.fillStyle = '#05070c'; c.fillRect(0, 0, W, H);
  layer(1, 1);
  planks(-1100, -1500, 1100, 0, '#2b1c12');
  mosaic(t, o.lit || 0, o);
  planks(-1100, 0, 1100, 900, '#1d130c', 70);
  // lumière de lune (fenêtre hors champ à gauche)
  const g = c.createLinearGradient(-1100, -1200, 400, 300); g.addColorStop(0, 'rgba(110,150,255,.28)'); g.addColorStop(1, 'rgba(110,150,255,0)'); c.fillStyle = g; c.fillRect(-1100, -1500, 2200, 2400);
  c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(-1100, -1500, 160, 2400); c.fillRect(940, -1500, 160, 2400);
  if (o.last) { const p = cellPos(o.last.q, o.last.r); glow(p.x, p.y, 120, '255,200,240', o.last.k); }
}
function moonSky(t, o = {}) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#02030a'); g.addColorStop(0.6, '#0a1430'); g.addColorStop(1, '#101c3a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 200; i++) { c.globalAlpha = 0.3 + 0.7 * hash(i + 3) * (0.7 + 0.3 * Math.sin(t * 2 + i)); c.fillStyle = '#dfe8ff'; c.fillRect(hash(i) * W, hash(i + 50) * 1200, 3, 3); } c.globalAlpha = 1;
  glow(800, 360, 300, '170,200,255', 0.22); c.fillStyle = '#e6ecf8'; c.fillRect(740, 300, 120, 120); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(760, 330, 30, 30); c.fillRect(810, 370, 22, 22); }
function treehouseOut(t, o = {}) {
  moonSky(t); layer(0.4, 0.5); c.fillStyle = '#060b14'; for (let i = -6; i < 7; i++) { const h = 200 + hash(i + 20) * 260; c.fillRect(i * 300, -h, 260, h + 2000); }
  layer(1, 1); c.fillStyle = '#0b1610'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = '#10201a'; for (let i = -20; i < 20; i++) c.fillRect(i * 150, 0, 140, 24);
  // arbre
  c.fillStyle = INK; c.fillRect(-78, -760, 156, 770); c.fillStyle = '#3a2516'; c.fillRect(-64, -760, 128, 760); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(0, -760, 64, 760);
  for (let i = 0; i < 6; i++) { c.fillStyle = INK; c.fillRect(-20, -120 - i * 100, 40, 12); }
  const leaf = (x, y, s) => { c.fillStyle = INK; c.fillRect(x - s / 2 - 8, y - s / 2 - 8, s + 16, s + 16); c.fillStyle = '#123018'; c.fillRect(x - s / 2, y - s / 2, s, s); c.fillStyle = 'rgba(120,160,255,.08)'; c.fillRect(x - s / 2, y - s / 2, s, s / 3); };
  leaf(-330, -1350, 260); leaf(330, -1380, 280); leaf(0, -1500, 320); leaf(-180, -1620, 220); leaf(200, -1600, 200);
  // cabane
  c.fillStyle = INK; c.fillRect(-330, -1180, 660, 430); c.fillStyle = '#3b2617'; c.fillRect(-318, -1168, 636, 406);
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 5; for (let y = -1168; y < -762; y += 50) { c.beginPath(); c.moveTo(-318, y); c.lineTo(318, y); c.stroke(); }
  c.fillStyle = INK; c.fillRect(-380, -770, 760, 40); c.fillStyle = '#4a3020'; c.fillRect(-372, -766, 744, 30);
  const wl = o.lit || 0; c.fillStyle = INK; c.fillRect(-150, -1110, 300, 220);
  for (let r = 0; r < 6; r++) for (let q = 0; q < 9; q++) { c.fillStyle = mixc('#0a0d14', GRID[r * 4][q * 4 + 2], 0.15 + 0.85 * wl); c.fillRect(-140 + q * 31.5, -1100 + r * 33.5, 29, 31); }
  if (wl > 0) glow(0, -1000, 520, '255,170,220', 0.3 * wl);
  if (o.lamp) glow(0, -1000, 300, '255,210,140', 0.25);
}
function bedroom(t, o = {}) {
  screen(); c.fillStyle = '#04050a'; c.fillRect(0, 0, W, H); layer(1, 1);
  c.fillStyle = '#0b0d16'; c.fillRect(-1400, -1600, 2800, 1600);
  // fenêtre
  c.fillStyle = INK; c.fillRect(380, -1250, 420, 520); c.fillStyle = '#0d1a38'; c.fillRect(395, -1235, 390, 490); c.fillStyle = '#e6ecf8'; c.fillRect(640, -1180, 60, 60); c.fillStyle = INK; c.fillRect(582, -1250, 16, 520); c.fillRect(380, -998, 420, 16);
  c.fillStyle = '#120d0a'; c.fillRect(-1400, 0, 2800, 900);
  // bureau + écran
  c.fillStyle = INK; c.fillRect(-640, -330, 1000, 40); c.fillStyle = '#2a1d14'; c.fillRect(-630, -326, 980, 28);
  monitor(-140, -620, 1, t, o.ui || {});
  glow(-140, -470, 760, '120,200,255', 0.25 + (o.ui && o.ui.green ? 0.1 : 0));
}
function monitor(x, y, s, t, ui) {
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = INK; c.fillRect(-290, -190, 580, 360); c.fillRect(-30, 170, 60, 110); c.fillRect(-120, 270, 240, 20);
  c.fillStyle = '#0f1420'; c.fillRect(-270, -172, 540, 324);
  c.fillStyle = '#1b2233'; c.fillRect(-270, -172, 540, 44); c.fillStyle = '#e9eef2'; c.font = '26px IE'; c.textAlign = 'left'; c.fillText('Friends', -250, -141);
  c.textAlign = 'right'; c.font = '24px MO'; c.fillStyle = '#ffd36b'; c.fillText(ui.clock || '3:07 AM', 255, -141);
  const rows = [['Kai_AU', ui.kai], ['noobmaster', 'off'], ['lilybloxx', 'off']];
  rows.forEach(([n, st], i) => { const yy = -90 + i * 80; c.fillStyle = i === 0 && st === 'on' ? 'rgba(60,220,120,.12)' : 'rgba(255,255,255,.03)'; c.fillRect(-255, yy - 30, 510, 66);
    c.fillStyle = '#d8b04a'; c.fillRect(-240, yy - 20, 44, 44); c.fillStyle = INK; c.fillRect(-228, yy - 8, 6, 8); c.fillRect(-214, yy - 8, 6, 8);
    c.textAlign = 'left'; c.font = '28px IE'; c.fillStyle = '#e9eef2'; c.fillText(n, -180, yy + 4);
    c.font = '22px IBo'; const on = st === 'on'; const blink = on && (Math.floor(t * 3) % 2 === 0);
    c.fillStyle = on ? '#3be07a' : '#7d8794'; c.fillText(on ? 'ONLINE · in Treehouse' : (i === 0 && ui.kai === 'off2' ? 'Last online: 2 years ago' : 'Offline'), -180, yy + 30);
    c.beginPath(); c.arc(225, yy, 11, 0, 7); c.fillStyle = on ? (blink ? '#3be07a' : '#1f8a4a') : '#4a525e'; c.fill(); if (on) glow(225, yy, 50, '60,230,120', 0.5); });
  c.restore();
}
function sydney(t, o = {}) {
  screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6b8fb0'); g.addColorStop(1, '#c9b89a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  layer(0.5, 0.6); c.fillStyle = '#7a6a58'; c.fillRect(-1400, -700, 2800, 700); c.fillStyle = '#5c4f42'; for (let i = -6; i < 6; i++) c.fillRect(i * 230 + 30, -600, 140, 160);
  layer(1, 1); c.fillStyle = '#8a7a5c'; c.fillRect(-2000, 0, 4000, 1500);
  glow(500, -900, 600, '255,240,200', 0.5);
  // banc
  c.fillStyle = INK; c.fillRect(-300, -170, 600, 40); c.fillRect(-270, -130, 26, 130); c.fillRect(244, -130, 26, 130); c.fillStyle = '#6a4a2a'; c.fillRect(-292, -164, 584, 26);
  // boîte à lunch fermée
  c.fillStyle = INK; c.fillRect(150, -236, 120, 70); c.fillStyle = '#d84a3a'; c.fillRect(158, -228, 104, 54); c.fillStyle = INK; c.fillRect(190, -250, 40, 16);
  blocky(-420, 0, Object.assign({}, KAIO, { s: 1.1, t, armR: 0.9, face: 'flat', look: 2, name: '' }));
  c.fillStyle = INK; c.fillRect(-400, -200, 46, 70); c.fillStyle = '#8fd6ff'; c.fillRect(-395, -195, 36, 60); glow(-377, -165, 80, '140,210,255', 0.35);
}
function flashback(t, tt, fade) { // jour, obby, deux amis
  screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a6e86'); g.addColorStop(1, '#b8a68a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  layer(1, 1); [[-520, 80, 260, '#c84a3a'], [-120, -120, 220, '#d8a83a'], [260, -300, 220, '#3aa860'], [620, -460, 240, '#3a7ad8']].forEach(([x, y, w, col]) => { c.fillStyle = INK; c.fillRect(x - w / 2 - 8, y - 8, w + 16, 66); c.fillStyle = col; c.fillRect(x - w / 2, y, w, 50); });
  const j1 = -Math.abs(Math.sin(tt * 3.2)) * 160, j2 = -Math.abs(Math.sin(tt * 3.2 + 1.3)) * 160;
  blocky(-120, -120 + j2, Object.assign({}, MIA, { s: 0.9, t, armL: 0.6, armR: 0.6, face: 'smile', name: '' }));
  c.globalAlpha = 1 - fade * 0.8; blocky(260, -300 + j1, Object.assign({}, KAIO, { s: 0.9, t, armL: 2.6, armR: 0.3, face: 'smile', name: '' })); c.globalAlpha = 1;
}

// ---------------- chat ----------------
const CHAT = [[P(8) + 0.4, 'Mia_xo', '#ffb3e0', 'who are you?'], [P(9), 'Kai_AU', KAI, "don't look at the wall yet"], [P(21), 'Kai_AU', KAI, 'happy birthday mia 🎂']];
function chat(t) {
  const on = CHAT.filter(m => t >= m[0] && t < m[0] + 6 && t < P(22) + 0.5 && !(t > PE(9) + 4 && t < P(21)));
  const el = $('chat'); el.style.opacity = on.length ? 1 : 0;
  el.innerHTML = on.map(m => { const n = Math.floor(clamp((t - m[0]) / 0.9) * m[3].length); return `<b style="color:${m[2]}">${m[1]}:</b> ${m[3].slice(0, n)}${n < m[3].length ? '|' : ''}`; }).join('<br>');
}
const CHAPS = [[P(5) + 0.05, 'NIGHT 2', '3:07 AM'], [P(5) + 0.55, 'NIGHT 5', '3:07 AM'], [P(5) + 1.0, 'NIGHT 8', '3:07 AM'], [P(7), 'NIGHT 9', '3:07 AM'], [P(22), '93 NIGHTS', '3 MONTHS']];
const BADGES = [[P(2), P(3), 'a', 'LAST ONLINE · 2 YEARS AGO'], [P(6), P(7), 'r', '[!] HACKED?'], [P(17), P(18), 'g', 'MEMORY #1 · FIRST OBBY'], [P(18), P(19), 'r', 'MEMORY #47 · BANNED'], [P(19), P(20), 'a', 'MEMORY #112 · BOSS BEATEN'], [P(20) + 0.6, P(21), 'g', 'BLOCK #2,190 · YOUR NAME']];
const PUNCH = [P(3), P(10), P(14), P(21)];

// ---------------- plans ----------------
const kaiBack = (x, y, t, o = {}) => blocky(x, y, Object.assign({}, KAIO, { view: 'back', s: 1.55, t }, o));
const miaBack = (x, y, t, o = {}) => blocky(x, y, Object.assign({}, MIA, { view: 'back', s: 1.55, t }, o));
function interior(tt, t, o) { camAt(o.cx ?? 0, o.cy ?? -420, o.z ?? 1, t, { hand: o.hand ?? 3 }); treehouseIn(t, o); layer(1, 1); if (o.mia) miaBack(-330, 260, t, o.miaO || {}); if (o.kai !== false) kaiBack(o.kx ?? 40, o.ky ?? 160, t, o.kaiO || {}); return {}; }

function renderAt(t) {
  let fx = {}, dark = 0, black = 0, flash = 0, end = 0, hideCap = false, red = 0, clock = '3:07 AM';
  const S = [
    [0, (tt) => { camAt(-140, -600, 1.65 + tt * 0.1, t, { hand: 3 }); bedroom(t, { ui: { kai: 'on', green: 1 } }); fx = { bloom: 0.55 }; }],
    [2.3, (tt) => { camAt(0, -1000, lerp(0.75, 1.15, tt / 2.6), t, { hand: 2 }); treehouseOut(t, { lamp: 1 }); layer(1, 1); fx = {}; }],
    [P(1), (tt) => { camAt(60, -260, 0.95, t, { hand: 3 }); flashback(t, tt, 0); fx = { tint: 'rgba(80,50,20,.25)' }; }],
    [P(2), (tt) => { camAt(60, -260, 1.0 + tt * 0.05, t, { hand: 3 }); flashback(t, tt + 3, clamp(tt / 1)); fx = { tint: 'rgba(80,50,20,.35)' }; }],
    [P(3), (tt) => { camAt(-140, -600, 1.8, t, { hand: 3 }); bedroom(t, { ui: { kai: tt < 0.35 ? 'off2' : 'on', green: 1 } }); fx = { glitch: clamp(1 - Math.abs(tt - 0.35) * 5), bloom: 0.6 }; }],
    [P(4), (tt) => { fx = interior(tt, t, { z: lerp(0.8, 0.95, tt / 3.8), cy: -470, lit: 0 }); }],
    [P(5), (tt) => { fx = interior(tt, t, { z: 0.85 + (Math.floor(tt / 0.48) % 3) * 0.1, cy: -460, cx: (Math.floor(tt / 0.48) % 2) * 80 - 40, lit: 0 }); }],
    [P(6), (tt) => { camAt(-200, -560, 1.15 + tt * 0.04, t, { hand: 3 }); bedroom(t, { ui: { kai: 'on' } }); layer(1, 1); blocky(-120, 250, Object.assign({}, MIA, { view: 'back', s: 1.8, t, name: '' })); c.fillStyle = INK; c.fillRect(-300, -60, 360, 330); c.fillStyle = '#1d1d26'; c.fillRect(-288, -48, 336, 310); fx = {}; }],
    [P(7), (tt) => { flash = clamp(0.5 - tt * 1.5); fx = interior(tt, t, { z: 0.85, cy: -440, mia: tt > 0.25, lit: 0 }); }],
    [P(8), (tt) => { fx = interior(tt, t, { z: 0.95, cy: -400, cx: -60, mia: 1, lit: 0 }); }],
    [P(9), (tt) => { fx = interior(tt, t, { z: 1.25, cy: -330, cx: 40, mia: 0, lit: 0, kaiO: { tilt: Math.sin(tt * 2) * 0.05 } }); }],
    [P(10), (tt) => { const hb = 1 + 0.05 * Math.max(0, Math.sin(tt * 7.5)) ** 8; camAt(-330, -60, 2.6 * hb, t, { hand: 4 }); treehouseIn(t, {}); layer(1, 1); blocky(-330, 260, Object.assign({}, MIA, { s: 1.55, t, face: 'o' })); fx = { dark: 0.1 }; red = 0.25 * Math.max(0, Math.sin(tt * 7.5)) ** 6; }],
    [P(11), (tt) => { fx = interior(tt, t, { z: 2.3, cy: -190, cx: 40, mia: 0, lit: 0 }); }],
    [P(12), (tt) => { const k = clamp((tt - 0.4) / 0.5); fx = interior(tt, t, { z: 1.0, cy: -480, cx: 60, lit: 0, last: { q: 22, r: 19, k: k * (1 - clamp(tt - 1.5)) }, kaiO: { armR: k * 2.4 } }); }],
    [P(13), (tt) => { fx = interior(tt, t, { z: 0.9, cy: -500, kx: 40 + ease(tt / 1.6) * 900, kaiO: { view: 'front', dir: -1, walk: tt * 9, face: 'flat' }, mia: 1, lit: 0 }); }],
    [P(14), (tt) => { flash = 0.5 * clamp(1 - tt * 2); fx = interior(tt, t, { z: 0.72, cy: -560, kai: false, mia: 1, lit: 1, wave: ease(tt / 1.3) }); fx.bloom = 0.6; }],
    [P(15), (tt) => { fx = interior(tt, t, { z: lerp(0.78, 0.6, tt / 1.8), cy: -560, kai: false, mia: 1, lit: 1 }); fx.bloom = 0.55; }],
    [P(16), (tt) => { const k = tt / 1.8; fx = interior(tt, t, { z: 1.4, cx: lerp(-300, 300, k), cy: -700, kai: false, lit: 1 }); fx.bloom = 0.55; }],
    [P(17), (tt) => { const z = ZONES.obby; fx = interior(tt, t, { z: 2.4 + tt * 0.1, cx: z.x, cy: z.y, kai: false, lit: 1, hand: 2 }); fx.bloom = 0.6; }],
    [P(18), (tt) => { const z = ZONES.banned; fx = interior(tt, t, { z: 2.1 + tt * 0.1, cx: z.x, cy: z.y, kai: false, lit: 1, hand: 2 }); fx.bloom = 0.6; }],
    [P(19), (tt) => { const z = ZONES.boss; fx = interior(tt, t, { z: 2.3 + tt * 0.1, cx: z.x, cy: z.y, kai: false, lit: 1, hand: 2 }); fx.bloom = 0.6; }],
    [P(20), (tt) => { const z = ZONES.mia; fx = interior(tt, t, { z: lerp(2.6, 1.9, tt / 2), cx: z.x + 80, cy: z.y, kai: false, lit: 1, hand: 2 }); fx.bloom = 0.7; }],
    [P(21), (tt) => { camAt(0, -420, 1.0, t, { hand: 3 }); treehouseIn(t, { lit: 1 }); layer(1, 1);
      blocky(-230, 250, Object.assign({}, MIA, { s: 1.55, t, face: 'o', look: 3 })); blocky(230, 250, Object.assign({}, KAIO, { s: 1.55, t, face: 'smile', look: -3, armR: 2.6 + Math.sin(t * 8) * 0.3 }));
      for (let i = 0; i < 40; i++) { const k = (tt * 0.5 + hash(i)) % 1; c.fillStyle = ['#ff4f8a', '#f2c230', '#3ac36b', '#3a8ce8', '#ff8fd0'][i % 5]; c.save(); c.translate(-600 + hash(i + 9) * 1200, -1100 + k * 1500); c.rotate(t * 3 + i); c.fillRect(-10, -10, 20, 20); c.restore(); }
      fx = { bloom: 0.55 }; }],
    [P(22), (tt) => { fx = interior(tt, t, { z: 0.62, cy: -560, kai: false, lit: 1 }); dark = 0.3; }],
    [P(23), (tt) => { // écran partagé
      c.save(); screen(); c.beginPath(); c.rect(0, 0, W, H / 2); c.clip(); camAt(-140, -600 + 480 / 1.0, 1.0, t, { hand: 2 }); bedroom(t, { ui: { kai: 'on' } }); c.restore();
      c.save(); screen(); c.beginPath(); c.rect(0, H / 2, W, H / 2); c.clip(); camAt(-240, -260 - 480 / 1.4, 1.4, t, { hand: 2 }); sydney(t); c.restore();
      screen(); c.fillStyle = INK; c.fillRect(0, H / 2 - 5, W, 10); c.font = '40px MO'; c.textAlign = 'center'; c.fillStyle = '#ffd36b'; c.fillStyle = 'rgba(0,0,0,.7)'; c.fillRect(W / 2 - 230, H / 2 - 95, 460, 70); c.fillRect(W / 2 - 230, H / 2 + 25, 460, 70); c.fillStyle = '#ffd36b'; c.fillText('HER · 3:07 AM', W / 2, H / 2 - 46); c.fillText('HIM · 1:07 PM', W / 2, H / 2 + 74);
      fx = {}; hideCap = false; }],
    [P(24), (tt) => { camAt(-220, -300, 1.4 + tt * 0.05, t, { hand: 3 }); sydney(t); fx = { vig: 0.6 }; clock = '1:07 PM'; }],
    [P(26), (tt) => { camAt(0, -900, lerp(1.25, 0.95, tt / 3.2), t, { hand: 2 }); treehouseOut(t, { lit: 1 }); layer(1, 1); blocky(-70, -770, Object.assign({}, MIA, { view: 'back', s: 0.8, t, name: '' })); blocky(70, -770, Object.assign({}, KAIO, { view: 'back', s: 0.8, t, name: '' })); fx = {}; }],
    [P(28), (tt) => { camAt(0, -900, lerp(0.95, 0.62, tt / 3.3), t, { hand: 2 }); treehouseOut(t, { lit: 1 }); layer(1, 1); blocky(-70, -770, Object.assign({}, MIA, { view: 'back', s: 0.8, t, name: '' })); blocky(70, -770, Object.assign({}, KAIO, { view: 'back', s: 0.8, t, name: '' })); fx = {}; }],
    [P(29), (tt) => { camAt(0, -900, 0.6, t, { hand: 2 }); treehouseOut(t, { lit: 1 }); fx = {}; dark = 0.45; end = clamp(tt / 0.3); }],
    [P(30), (tt) => { camAt(-140, -600, 1.65 + tt * 0.1, t, { hand: 3 }); bedroom(t, { ui: { kai: 'on', green: 1 } }); fx = { bloom: 0.55 }; }],
  ];
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = black; $('flash').style.opacity = flash; $('end').style.opacity = end;
  $('time').textContent = clock;
  chapterIn(t, CHAPS); captions(t, hideCap); badgesIn(t, end > 0 ? [] : BADGES); chat(t);
  return true;
}
await boot(renderAt);
