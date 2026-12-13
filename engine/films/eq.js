import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('eq_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(['SHAKING','RUN',"DON'T",'DOORWAY','MYTH','DROP','COVER','HOLD','TABLE','WINDOWS','GLASS','OUTSIDE','ELEVATOR','STOPS','AFTERSHOCKS','STAIRS']));
const COL = { col: '#e9f0f7', back: '#8795a6' };
const GY = -90, X = 300, CEIL = -1150;
const SHAKE = t => pw(t, [[0, 0.7], [P(1), 0.9], [P(8), 1], [P(19), 1], [P(20) - 0.4, 0.5], [P(20), 0]]);
let K = 0;
function room(t, o = {}) {
  const k = o.k === undefined ? K : o.k; const sx = Math.sin(t * 47) * 14 * k + Math.sin(t * 31.3) * 9 * k, sy = Math.sin(t * 53 + 1) * 10 * k;
  camAt((o.cx ?? 300) + sx * (o.camShake ?? 1), (o.cy ?? -560) + sy, o.z ?? 0.85, t, { hand: o.hand ?? 3 });
  screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2433'); g.addColorStop(1, '#0c1119'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  layer(1, 1); const x0 = -1400, x1 = 2000;
  c.fillStyle = '#243044'; c.fillRect(x0, CEIL, x1 - x0, GY - CEIL); c.fillStyle = '#10151e'; c.fillRect(x0, GY, x1 - x0, 1200); c.fillStyle = '#1a2230'; c.fillRect(x0, CEIL - 60, x1 - x0, 60);
  c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(x0, GY); c.lineTo(x1, GY); c.moveTo(x0, CEIL); c.lineTo(x1, CEIL); c.stroke();
  // plinthe + lames de parquet
  c.fillStyle = '#31405a'; c.fillRect(x0, GY - 24, x1 - x0, 24);
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(x0 + i * 150, GY); c.lineTo(x0 + i * 150 - 90, GY + 300); c.stroke(); }
  // fenêtre
  const wx = 900, wy = GY - 880; c.fillStyle = INK; c.fillRect(wx - 12, wy - 12, 324, 524); c.fillStyle = mixc('#2b4466', '#5d82b0', 0.3); c.fillRect(wx, wy, 300, 500);
  c.fillStyle = INK; c.fillRect(wx + 144, wy, 12, 500); c.fillRect(wx, wy + 240, 300, 12);
  const cr = o.crack || 0; if (cr > 0) { c.strokeStyle = 'rgba(235,245,255,.9)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(wx + 150, wy + 250); const a = i * 0.7 + 0.3, L = 260 * cr * (0.5 + hash(i)); c.lineTo(wx + 150 + Math.cos(a) * L * 0.5 + (hash(i + 3) - 0.5) * 30, wy + 250 + Math.sin(a) * L * 0.5); c.lineTo(wx + 150 + Math.cos(a) * L, wy + 250 + Math.sin(a) * L); c.stroke(); } }
  if (o.shatter) { c.fillStyle = INK; c.fillRect(wx, wy, 300, 500); const q = o.shatter; for (let i = 0; i < 40; i++) { const px = wx + 40 + hash(i) * 220 - (hash(i + 9) - 0.2) * 700 * q, py = wy + 80 + hash(i + 2) * 340 + q * q * 900 * (0.4 + hash(i + 5)); c.save(); c.translate(px, py); c.rotate(q * (hash(i) * 14)); c.fillStyle = 'rgba(210,235,255,.85)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(26 + hash(i + 1) * 20, 8); c.lineTo(6, 30); c.fill(); c.restore(); } }
  // porte
  c.fillStyle = INK; c.fillRect(-352, GY - 920, 244, 920); c.fillStyle = '#0a0d13'; c.fillRect(-340, GY - 908, 220, 908); c.fillStyle = 'rgba(255,200,120,.14)'; c.fillRect(-340, GY - 908, 220, 908);
  // cadres de tableau
  const tilt = Math.sin(t * 40) * 0.08 * k + (o.tilt || 0); c.save(); c.translate(260, GY - 650); c.rotate(tilt); c.fillStyle = INK; c.fillRect(-90, -60, 180, 120); c.fillStyle = '#3d5a7a'; c.fillRect(-78, -48, 156, 96); c.fillStyle = '#e0a458'; c.beginPath(); c.arc(30, -10, 22, 0, 7); c.fill(); c.restore();
  // étagère + livres
  c.fillStyle = INK; c.fillRect(380, GY - 520, 330, 26); c.fillStyle = '#6b4a2f'; c.fillRect(384, GY - 516, 322, 18);
  for (let i = 0; i < 6; i++) { const fall = o.books ? clamp((o.books - i * 0.12) * 2.5) : 0; const bx = 400 + i * 48 + fall * (hash(i) - 0.7) * 300, by = GY - 520 - 90 + fall * fall * 700; c.save(); c.translate(bx, by); c.rotate(fall * (hash(i + 1) - 0.5) * 4); c.fillStyle = INK; c.fillRect(-2, -2, 40, 94); c.fillStyle = ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60', '#8e44ad', '#e67e22'][i]; c.fillRect(2, 2, 32, 86); c.restore(); }
  // lampe suspendue
  const ang = Math.sin(t * 6.2) * 0.5 * k + Math.sin(t * 2.1) * 0.05; const lx = 540 + Math.sin(ang) * 380, ly = CEIL + Math.cos(ang) * 380; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(540, CEIL); c.lineTo(lx, ly); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.arc(lx, ly + 22, 46, Math.PI, 0); c.fill(); c.fillStyle = '#f5c26b'; c.beginPath(); c.arc(lx, ly + 22, 38, Math.PI, 0); c.fill(); glow(lx, ly + 40, 420, '255,190,100', 0.35 * (o.light ?? 1) * (Math.floor(t * 9) % 7 === 0 && k > 0.2 ? 0.2 : 1));
  // table solide
  if (o.table !== false) { const tx = 620, ty = GY - 290; c.fillStyle = INK; c.fillRect(tx - 12, ty - 12, 520 + 24, 40); c.fillRect(tx, ty, 18 + 24, 300); c.fillStyle = '#7a5434'; c.fillRect(tx, ty, 520, 24); c.fillStyle = INK; c.fillRect(tx - 6, ty + 18, 44, 290 - 18 + 10); c.fillRect(tx + 484, ty + 18, 44, 290); c.fillStyle = '#5c3e24'; c.fillRect(tx, ty + 24, 30, 276); c.fillRect(tx + 490, ty + 24, 30, 276); }
}
const man = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: 1, face: 'scared', arms: 'hang' }, COL, o));
function dust(t, d = 1) { layer(1, 1); for (let i = 0; i < 60; i++) { const x = -300 + hash(i) * 1300, y = CEIL + ((t * (30 + hash(i + 3) * 60) + hash(i + 1) * 1000) % (GY - CEIL)); c.fillStyle = `rgba(210,200,185,${0.35 * d * hash(i + 6)})`; c.beginPath(); c.arc(x + Math.sin(t + i) * 12, y, 2 + hash(i + 8) * 3, 0, 7); c.fill(); } }
function scene(tt, t, o = {}) { room(t, o); if (o.d !== 0) dust(t, o.d ?? (K > 0.2 ? 1 : 0.8)); layer(1, 1); const jx = Math.sin(t * 55) * 9 * K;
  if (!o.noman) man((o.x ?? X) + jx, GY, t, { face: o.face, arms: o.arms, crouch: o.crouch || 0, kneel: o.kneel || 0, walk: o.walk, amp: o.walk !== undefined ? 1 : 0, lean: o.lean || 0, sweat: o.sweat, dir: o.dir || 1 });
  if (o.front) o.front(); return { bloom: 0.35, glitch: 0 }; }
function bar(tt, t, a, b, la, lb, ca, cb, title, tag) { screen(); c.fillStyle = '#0e141c'; c.fillRect(0, 0, W, H); const k = ease(tt / 0.9); c.fillStyle = '#e9f0f7'; c.font = '52px IE'; c.textAlign = 'center'; c.fillText(title, 540, 640);
  for (const [x, lab, hh, col] of [[300, la, a, ca], [680, lb, b, cb]]) { const h = hh * k; c.fillStyle = INK; c.fillRect(x - 105, 1060 - h - 5, 210, h + 10); c.fillStyle = col; c.fillRect(x - 100, 1060 - h, 200, h); c.fillStyle = '#fff'; c.font = '46px IE'; c.fillText(lab, x, 1060 + 52); }
  c.fillStyle = '#ffd34d'; c.font = '64px IE'; c.globalAlpha = clamp((tt - 0.9) / 0.2); c.fillText(tag, 540, 800); c.globalAlpha = 1; return { bloom: 0.25 }; }
function outside(tt, t) { camAt(540, -700, 0.85, t, { hand: 4 }); screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1826'); g.addColorStop(1, '#1b2432'); c.fillStyle = g; c.fillRect(0, 0, W, H); layer(1, 1);
  c.fillStyle = '#2b3140'; c.fillRect(-1400, GY, 3400, 1200); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(-1400, GY); c.lineTo(2000, GY); c.stroke();
  c.fillStyle = '#3a2f33'; c.fillRect(500, -1900, 900, 1810); c.strokeStyle = INK; c.strokeRect(500, -1900, 900, 1810); c.fillStyle = 'rgba(255,200,120,.25)'; for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) c.fillRect(540 + i * 170, -1840 + j * 210, 100, 130);
  for (let i = 0; i < 16; i++) { const q = ((t * 0.9 + hash(i)) % 1), x = 470 + hash(i + 2) * 200 - q * 250, y = -1900 + q * q * 1800 + hash(i + 3) * 120; c.save(); c.translate(x, y); c.rotate(q * 8 * (hash(i) - 0.5)); c.fillStyle = INK; c.fillRect(-4, -4, 58, 36); c.fillStyle = '#b5523b'; c.fillRect(0, 0, 50, 28); c.restore(); }
  man(200 + tt * 40 + Math.sin(t * 55) * 9, GY, t, { walk: t * 12, amp: 1, face: 'scared', arms: 'up', lean: 0.2 }); dust(t, 0.6); return { bloom: 0.3 }; }
function elevator(tt, t) { camAt(540, -560, 0.9, t, { hand: 4 }); screen(); c.fillStyle = '#12161d'; c.fillRect(0, 0, W, H); layer(1, 1); c.fillStyle = INK; c.fillRect(150, -1100, 780, 1010); const o = clamp(tt * 0.5) * 0; c.fillStyle = '#8a95a3'; c.fillRect(170, -1080, 380, 970); c.fillRect(550, -1080, 360, 970); c.fillStyle = INK; c.fillRect(548, -1080, 4, 970);
  c.fillStyle = Math.floor(t * 4) % 2 ? '#ff3b2e' : '#4a1410'; c.font = '120px IE'; c.textAlign = 'center'; c.fillText('▼', 540, -1160); const s = Math.sin(t * 50) * 9 * K; c.save(); c.translate(540 + s, -600); c.strokeStyle = '#ff3b2e'; c.lineWidth = 36; c.lineCap = 'round'; c.beginPath(); c.moveTo(-170, -170); c.lineTo(170, 170); c.moveTo(170, -170); c.lineTo(-170, 170); c.stroke(); c.restore(); return { bloom: 0.35 }; }
const DISTK = [[0, 5.5], [P(7), 6.1], [P(19), 6.4], [P(20), 0.0], [62, 0]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(pw(t, [[0, 0], [P(20), 57], [62, 57]]))).padStart(2, '0')} SEC`;
  const m = pw(t, DISTK), r = pw(t, [[0, 40], [P(2), 90], [P(7), 70], [P(9), 25], [P(14), 55], [P(19), 20], [P(20), 5], [62, 5]]), crit = r > 60;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${crit ? 'DANGER  ⚠' : 'SAFE      '}</span><br>QUAKE  ${m.toFixed(1).padStart(4)} M<br><span class="${crit ? 'crit' : ''}">RISK  ${String(Math.round(r)).padStart(5)} %</span>`;
}
const CHAPS = [[P(1), 'EARTHQUAKE', 'IN A BUILDING'], [P(3), 'MYTH', "DON'T RUN"], [P(7), 'WHAT WORKS', 'DROP · COVER · HOLD'], [P(20), 'SILENCE', 'SAFE']];
const BADGES = [[1.0, P(1), 'r', '[!] 6.2 QUAKE'], [P(1), P(3), 'r', '[!] SHAKING'], [P(3), P(5), 'r', "[!] DON'T RUN"], [P(5), P(7), 'a', '[×] DOORWAY MYTH'], [P(8), P(9), 'g', '[✓] DROP'], [P(9), P(10), 'g', '[✓] COVER'], [P(10), P(12), 'g', '[✓] HOLD ON'], [P(13), P(14), 'a', '[!] AWAY FROM GLASS'], [P(16), P(18), 'r', '[×] NOT OUTSIDE'], [P(18), P(19), 'r', '[×] NO ELEVATOR'], [P(21), P(22), 'g', '[✓] STAIRS']];
const PUNCH = [P(1), P(3), P(7), P(8), P(13), P(14), P(16), P(20)];

function renderAt(t) {
  K = SHAKE(t); let fx = {}, dark = 0, end = 0, red = 0, flash = 0;
  const hook = tt => fx = scene(tt, t, { x: 300, z: 0.8, face: 'scared', books: seg(t, 0.4, 2.2), crack: 0.3, table: true });
  const S = [
    [0, tt => { fx = scene(tt, t, { x: 300, z: 0.8, face: 'scared', books: seg(t, 0.4, 2.2), crack: 0.3 }); red = 0.25 * (t < 1.2); }],
    [P(1), tt => fx = scene(tt, t, { z: 1.7, cx: 520, cy: -900, noman: true, crack: 0.5, books: 1 })],
    [P(2), tt => fx = scene(tt, t, { x: 300 - tt * 150, cx: 200 - tt * 120, z: 0.8, walk: t * 13, face: 'scared', arms: 'up', lean: -0.2, dir: -1, books: 1, crack: 0.6 })],
    [P(3), tt => { fx = scene(tt, t, { x: 40, cx: 40, cy: -330, z: 2.3, face: 'pain', dir: -1, sweat: 1, books: 1, crack: 0.6 }); red = 0.4; }],
    [P(4), tt => { fx = scene(tt, t, { x: 40, cx: 20, z: 0.9, face: 'pain', dir: -1, books: 1, crack: 0.7, front: () => { for (let i = 0; i < 10; i++) { const q = (tt * 1.4 + i / 10) % 1; c.fillStyle = 'rgba(160,150,140,.9)'; c.fillRect(-220 + hash(i) * 260, -1050 + q * q * 950, 26 + hash(i + 1) * 26, 20 + hash(i + 2) * 24); } } }); red = 0.3; }],
    [P(5), tt => { fx = scene(tt, t, { x: -20, cx: -60, cy: -520, z: 1.3, face: 'scared', dir: -1, books: 1, crack: 0.7, front: () => { c.save(); c.translate(-230, GY - 470); c.rotate(-0.15); c.strokeStyle = '#ff3b2e'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(-130, -130); c.lineTo(130, 130); c.moveTo(130, -130); c.lineTo(-130, 130); c.stroke(); c.restore(); } }); }],
    [P(6), tt => fx = bar(tt, t, 330, 330, 'WALL', 'DOORWAY', '#6f8cab', '#6f8cab', 'STRENGTH', 'SAME')],
    [P(7), tt => fx = scene(tt, t, { x: 300, z: 0.95, face: 'calm', books: 1, crack: 0.7 })],
    [P(8), tt => fx = scene(tt, t, { x: 300, z: 1.5, cy: -420, face: 'scared', kneel: 1, arms: 'hang', books: 1, crack: 0.7 })],
    [P(9), tt => fx = scene(tt, t, { x: 300, z: 1.9, cy: -420, face: 'scared', kneel: 1, arms: 'up', books: 1, crack: 0.7 })],
    [P(10), tt => fx = scene(tt, t, { x: 300 + ease(tt / 1.6) * 360, cx: 560, z: 0.85, face: 'scared', kneel: 1, arms: 'up', books: 1, crack: 0.8 })],
    [P(11), tt => fx = scene(tt, t, { x: 660, cx: 640, cy: -330, z: 1.9, face: 'calm', kneel: 1, arms: 'reach', books: 1, crack: 0.8 })],
    [P(12), tt => fx = scene(tt, t, { x: 700 - ease(tt / 2) * 520, cx: 420 - tt * 40, z: 0.8, face: 'scared', kneel: 1, arms: 'up', table: false, books: 1, crack: 0.8 })],
    [P(13), tt => fx = scene(tt, t, { x: 180, cx: 760, cy: -650, z: 1.15, face: 'calm', kneel: 1, arms: 'up', books: 1, crack: 0.5 + tt * 0.5 })],
    [P(14), tt => { fx = scene(tt, t, { x: 180, cx: 760, cy: -650, z: 1.15, face: 'scared', kneel: 1, arms: 'up', books: 1, shatter: clamp(tt / 1.5), crack: 0 }); flash = tt < 0.1 ? 0.5 : 0; }],
    [P(15), tt => fx = scene(tt, t, { x: 660, cx: 600, z: 1.0, face: 'tired', kneel: 1, arms: 'reach', books: 1, crack: 1, sweat: 1 })],
    [P(16), tt => fx = scene(tt, t, { x: 660, cx: 360, z: 0.9, face: 'scared', kneel: 1, arms: 'reach', books: 1, crack: 1 })],
    [P(17), tt => { fx = outside(tt, t); red = 0.35; }],
    [P(18), tt => { fx = elevator(tt, t); red = 0.3; }],
    [P(19), tt => fx = scene(tt, t, { x: 660, cx: 560, z: 1.0, face: 'tired', kneel: 1, arms: 'reach', books: 1, crack: 1, sweat: 1 })],
    [P(20), tt => { fx = scene(tt, t, { x: 660, cx: 560, z: 0.9, face: 'relief', kneel: 1, arms: 'reach', books: 1, crack: 1, light: 0.6, tilt: 0.12 }); dark = 0.12; }],
    [P(21), tt => fx = scene(tt, t, { x: 560 - tt * 120, cx: 380 - tt * 90, z: 0.85, walk: t * 5, face: 'calm', arms: 'swing', dir: -1, books: 1, crack: 1, tilt: 0.12 })],
    [P(22), tt => { fx = scene(tt, t, { x: 300, z: 1.2, cy: -520, face: 'relief', arms: 'up', books: 1, crack: 1, tilt: 0.12 }); }],
    [P(23), tt => { fx = scene(tt, t, { x: 300, z: 0.85, face: 'relief', books: 1, crack: 1, tilt: 0.12 }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(25), tt => { fx = scene(tt, t, { x: 300, z: 0.8, face: 'scared', books: seg(t, P(25) + 0.4, P(25) + 2), crack: 0.3 }); K = Math.max(K, 0.7); }],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end;
  hud(t); chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
