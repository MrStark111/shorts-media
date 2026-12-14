import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('tornado_timing.json')).json();
const P = i => TM.phrases[i].start;

const captions = makeCaptions(TM, new Set(['TORNADO','DON\'T','OVERPASS','BRIDGE','DEBRIS','LOW','FLAT','SEATBELT','WINDOWS','GLASS','DITCH','COVER','NEVER','OUTRUN','HOLD']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
const GY = -90, X = 300;
function sky(n, t, fl = 0) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#18221c', '#0d1418', n)); g.addColorStop(0.5, mixc('#3b5a45', '#27384a', n)); g.addColorStop(1, mixc('#566a4a', '#2c3b34', n)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = mixc('#0f1814', '#1a2530', n); for (let i = 0; i < 7; i++) { c.beginPath(); c.ellipse(80 + i * 160 + Math.sin(t * 0.3 + i) * 30, 260 + hash(i) * 90, 190, 90, 0, 0, 7); c.fill(); }
  if (fl > 0) { c.fillStyle = `rgba(220,235,255,${fl * 0.45})`; c.fillRect(0, 0, W, H); } }
function ground(t, n) { layer(1, 1); const x0 = cam.x - 2600, x1 = cam.x + 2600; c.fillStyle = mixc('#3d4a2a', '#26301f', n); c.beginPath(); c.moveTo(x0, 3000); c.lineTo(x0, GY); c.lineTo(x1, GY); c.lineTo(x1, 3000); c.fill();
  c.fillStyle = '#23262b'; c.fillRect(x0, GY, x1 - x0, 70); c.fillStyle = '#d9c24a'; for (let x = Math.floor(x0 / 160) * 160; x < x1; x += 160) c.fillRect(x, GY + 32, 80, 7);
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, GY); c.lineTo(x1, GY); c.stroke(); }
function tornado(x, t, k = 1, s = 1, o = {}) { if (k <= 0) return; layer(0.7, 0.7); c.save(); c.translate(x - 380, GY); c.scale(s, s); const top = -1300, hgt = -top * Math.min(1, k * 1.2);
  const sw = y => Math.sin(y * 0.012 - t * 5) * 22 + Math.sin(y * 0.005 + t * 1.2) * 60 * (1 - k * 0.2);
  const wd = y => 40 + Math.pow((y - GY * 0 + 0) / top, 1.6) * 340 + 0;
  c.fillStyle = '#16191a'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath();
  for (let i = 0; i <= 30; i++) { const y = -i / 30 * hgt, r = 30 + Math.pow(i / 30, 1.7) * 330; const xx = sw(y) - r; i ? c.lineTo(xx, y) : c.moveTo(xx, y); }
  for (let i = 30; i >= 0; i--) { const y = -i / 30 * hgt, r = 30 + Math.pow(i / 30, 1.7) * 330; c.lineTo(sw(y) + r, y); }
  c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(150,165,160,.35)'; c.lineWidth = 6; for (let j = 0; j < 9; j++) { c.beginPath(); for (let i = 0; i <= 24; i++) { const y = -i / 24 * hgt, r = (30 + Math.pow(i / 24, 1.7) * 330) * Math.sin(t * 3 + j * 0.7 + i * 0.5); i ? c.lineTo(sw(y) + r * 0.85, y) : c.moveTo(sw(y) + r * 0.85, y); } c.stroke(); }
  c.fillStyle = '#6a5a44'; for (let i = 0; i < 40; i++) { const q = (t * 0.8 + hash(i)) % 1, a = t * 4 + i, r = 60 + q * 330; c.beginPath(); c.arc(sw(-q * 300) + Math.cos(a) * r, -q * 420 + Math.sin(a) * 20, 8 + hash(i + 3) * 10, 0, 7); c.fill(); }
  c.restore(); }
function car(x, t, o = {}) { layer(1, 1); c.save(); c.translate(x, GY + 10 + (o.dy || 0)); c.rotate((o.rot || 0)); c.lineWidth = 7; c.strokeStyle = INK; c.fillStyle = o.col || '#b53a2e';
  c.beginPath(); c.roundRect(-190, -110, 380, 80, 18); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-110, -110); c.lineTo(-70, -190); c.lineTo(80, -190); c.lineTo(130, -110); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = '#9fc0d6'; c.beginPath(); c.moveTo(-90, -116); c.lineTo(-60, -176); c.lineTo(70, -176); c.lineTo(100, -116); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = INK; for (const wx of [-110, 110]) { c.beginPath(); c.arc(wx, -28, 38, 0, 7); c.fill(); c.fillStyle = '#7a8088'; c.beginPath(); c.arc(wx, -28, 16, 0, 7); c.fill(); c.fillStyle = INK; } c.restore(); }
function bridge(x, t) { layer(1, 1); c.lineWidth = 7; c.strokeStyle = INK; c.fillStyle = '#6d727a'; c.fillRect(x - 380, GY - 330, 760, 70); c.strokeRect(x - 380, GY - 330, 760, 70); c.fillStyle = '#5a5f66'; for (const px of [-300, 300]) { c.fillRect(x + px - 40, GY - 260, 80, 260); c.strokeRect(x + px - 40, GY - 260, 80, 260); } }
function debris(t, k, x) { if (k <= 0) return; layer(1, 1); for (let i = 0; i < 34; i++) { const q = (t * 1.8 + hash(i)) % 1, px = x - 500 + q * 1400, py = GY - 40 - hash(i + 9) * 260 + Math.sin(t * 20 + i) * 8; c.fillStyle = i % 3 ? '#8a6a45' : '#cfd6d2'; c.save(); c.translate(px, py); c.rotate(t * 12 + i); c.fillRect(-12, -5, 24 * (0.6 + hash(i)), 10); c.restore(); } }
const man = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: 1, face: 'scared', arms: 'hang' }, COL, o));
function scene(tt, t, o = {}) { const x = o.x ?? X; camAt(o.cx ?? x + 260, o.cy ?? GY - 220, o.z ?? 0.7, t, { hand: o.hand ?? 6 }); sky(o.n || 0, t, o.fl || 0);
  if (o.tx !== undefined) tornado(o.tx, t, o.k ?? 1, o.ts ?? 1); ground(t, o.n || 0); if (o.br) bridge(o.br, t); if (o.car !== undefined) car(o.car, t, { rot: o.crot, dy: o.cdy });
  if (o.deb) debris(t, o.deb, o.debx ?? x); layer(1, 1);
  if (!o.noman) man(x, GY + 6, t, { face: o.face, arms: o.arms, crouch: o.crouch || 0, walk: o.walk, amp: o.walk !== undefined ? 1 : 0, lean: o.lean || 0, sweat: o.sweat, dir: o.dir || 1 }); return { bloom: 0.35, glitch: 0 }; }
function lying(tt, t) { camAt(450, GY - 150, 0.9, t, { hand: 5 }); sky(0, t, 0); tornado(1700, t, 1, 0.8); ground(t, 0); layer(1, 1); c.fillStyle = '#2b3220'; c.beginPath(); c.ellipse(X + 60, GY + 20, 420, 40, 0, 0, 7); c.fill(); c.save(); c.translate(X, GY - 6); c.rotate(-1.52); stick(0, 0, Object.assign({ t, dir: 1, face: 'pain', arms: 'up', amp: 0 }, COL)); c.restore(); debris(t, 1, X); return { bloom: 0.35, glitch: 0.05 }; }
function speedCmp(tt, t) { screen(); c.fillStyle = '#0e1618'; c.fillRect(0, 0, W, H); const k = ease(tt / 1.2); c.fillStyle = '#e9f0f7'; c.font = '48px IE'; c.textAlign = 'center'; c.fillText('MAX WIND  KM/H', 540, 470);
  const bars = [[300, 'CAT 5', '252+', 520, '#35e08a'], [680, 'EF5', '322+', 660, '#ff6a50']]; const base = 1070;
  for (const [x, lab, val, hh, col] of bars) { const h = hh * k; c.fillStyle = INK; c.fillRect(x - 105, base - h - 5, 210, h + 10); c.fillStyle = col; c.fillRect(x - 100, base - h, 200, h); c.fillStyle = '#fff'; c.font = '46px IE'; c.fillText(lab, x, base + 52); c.font = '58px IB'; c.fillStyle = INK; c.fillText(val, x, base - h / 2 + 20); }
  c.fillStyle = 'rgba(232,238,240,.6)'; c.font = '30px MO'; c.fillText('HURRICANE   VS   TORNADO', 540, base + 120); return { bloom: 0.3, vig: 0.7 }; }

const DIST = [[0, 4], [P(1), 2.0], [P(3), 1.6], [P(5), 1.2], [P(12), 1.0], [P(14), 0.4], [P(15), 0.3], [P(19), 0.5], [P(20), 6], [61, 8]];
const RISK = [[0, 10], [P(1), 30], [P(3), 55], [P(4), 90], [P(7), 80], [P(8), 50], [P(12), 40], [P(14), 55], [P(16), 35], [P(18), 85], [P(20), 8], [61, 5]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(pw(t, [[P(1), 0], [P(19), 4], [P(20), 9], [61, 9]]))).padStart(2, '0')}:00 MIN`;
  const d = pw(t, DIST), r = pw(t, RISK), crit = r > 60;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${crit ? 'DANGER  ⚠' : 'SAFE      '}</span><br>TORNADO ${d.toFixed(1).padStart(4)} KM<br><span class="${crit ? 'crit' : ''}">RISK  ${String(Math.round(r)).padStart(5)} %</span>`;
}
const CHAPS = [[P(1), 'TOUCHDOWN', '2 KM AWAY'], [P(4), 'MYTH', 'NOT THE BRIDGE'], [P(7), 'WHAT WORKS', 'GET LOW'], [P(20), 'SILENCE', 'SAFE']];
const BADGES = [[1.0, P(1), 'r', '[!] OPEN ROAD'], [P(1), P(3), 'r', '[!] TORNADO 2 KM'], [P(4), P(7), 'r', "[!] NOT UNDER A BRIDGE"], [P(8), P(9), 'g', '[✓] PULL OVER'], [P(9), P(10), 'g', '[✓] SEATBELT ON'], [P(10), P(11), 'g', '[✓] HEAD BELOW WINDOWS'], [P(11), P(12), 'g', '[✓] COVER HEAD'], [P(12), P(13), 'a', '[!] AWAY FROM GLASS'], [P(15), P(16), 'a', '[?] DITCH LOWER THAN ROAD'], [P(16), P(18), 'g', '[✓] LIE FLAT  ·  COVER NECK'], [P(18), P(19), 'r', '[✗] NEVER UNDER A BRIDGE'], [P(19), P(20), 'r', "[✗] DON'T OUTRUN IT"], [P(20), P(22), 'g', '[✓] SAFE']];
const PUNCH = [P(1), P(4), P(5), P(7), P(13), P(15), P(18), P(20)];

function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const fl = Math.max(0, Math.sin(t * 2.7) * Math.sin(t * 9.1) > 0.93 ? 1 : 0);
  const S = [
    [0, tt => fx = scene(tt, t, { x: X, cx: 560, tx: 1100, k: 0.85, ts: 0.8, car: 120, face: 'calm', fl: 0, z: 0.62 })],
    [P(1), tt => fx = scene(tt, t, { z: 0.6, cx: 640, tx: 1000, k: tt / 1.0 + 0.2, ts: 1, car: 120, face: 'scared', fl })],
    [P(2), tt => fx = scene(tt, t, { z: 1.7, cy: GY - 240, face: 'scared', sweat: 1, cx: 420, tx: 900, ts: 1.2, fl })],
    [P(3), tt => fx = scene(tt, t, { z: 0.8, cx: 700, tx: 1300, ts: 1.1, br: 700, car: 120, face: 'scared', lean: 0.15, fl })],
    [P(4), tt => { fx = scene(tt, t, { z: 2.2, cy: GY - 200, face: 'pain', tx: 1000, sweat: 1, cx: 420, fl }); red = 0.4; }],
    [P(5), tt => fx = speedCmp(tt, t)],
    [P(6), tt => { fx = scene(tt, t, { x: 700, br: 700, z: 0.85, cx: 760, tx: 1500, ts: 1.2, face: 'scared', crouch: 0.3, deb: 1, debx: 700, fl }); red = 0.35; }],
    [P(7), tt => { fx = scene(tt, t, { z: 1.0, tx: 1150, face: 'tired', sweat: 1, car: 120 }); }],
    [P(8), tt => fx = scene(tt, t, { z: 1.0, cx: 360, cy: GY - 180, face: 'calm', x: 430, car: 120, tx: 1300, k: 1 })],
    [P(9), tt => fx = scene(tt, t, { z: 1.9, cx: 420, cy: GY - 240, face: 'calm', x: 430, car: 120, tx: 1200, noman: 0 })],
    [P(10), tt => fx = scene(tt, t, { z: 1.4, cx: 420, cy: GY - 140, face: 'calm', x: 330, crouch: 1, car: 120, tx: 1100 })],
    [P(11), tt => fx = scene(tt, t, { z: 1.8, cx: 330, cy: GY - 110, face: 'calm', x: 330, crouch: 1, arms: 'up', car: 120, tx: 1000 })],
    [P(12), tt => fx = scene(tt, t, { z: 1.6, cx: 380, cy: GY - 200, face: 'calm', x: 330, crouch: 1, arms: 'up', car: 120, tx: 900, fl })],
    [P(13), tt => { fx = scene(tt, t, { z: 0.8, cx: 400, tx: 760, ts: 1.5, face: 'scared', crouch: 1, arms: 'up', car: 120, hand: 14, deb: 1, fl }); red = 0.25; }],
    [P(14), tt => { fx = scene(tt, t, { z: 1.0, cx: 360, tx: 600, ts: 1.6, face: 'scared', crouch: 1, arms: 'up', car: 120, crot: Math.sin(t * 40) * 0.03, cdy: Math.sin(t * 55) * 6, hand: 26, deb: 1 }); red = 0.35; }],
    [P(15), tt => fx = scene(tt, t, { z: 0.9, cx: 520, face: 'calm', tx: 1250, ts: 1.1, car: 120 })],
    [P(16), tt => fx = scene(tt, t, { x: X + tt * 260, cx: 600 + tt * 260, z: 0.8, walk: t * 14, arms: 'swing', face: 'scared', lean: 0.2, tx: 1300, car: 120, noman: 0 })],
    [P(17), tt => fx = lying(tt, t)],
    [P(18), tt => { fx = scene(tt, t, { x: 700, br: 700, z: 0.9, cx: 760, tx: 1500, ts: 1.2, face: 'pain', deb: 1, debx: 700 }); red = 0.45; }],
    [P(19), tt => { fx = scene(tt, t, { z: 0.75, cx: 600, tx: 1300, ts: 1.2, face: 'scared', car: 120 + tt * 200, lean: 0.1 }); red = 0.3; }],
    [P(20), tt => { fx = scene(tt, t, { x: 300, z: 0.8, cx: 520, tx: 2200 - tt * 300, k: 1 - tt * 0.15, face: 'relief', arms: 'up', n: 0.4 }); }],
    [P(21), tt => { fx = scene(tt, t, { z: 1.5, cy: GY - 170, face: 'relief', arms: 'up', n: 0.6, tx: 2600, k: 0 }); }],
    [P(22), tt => { fx = scene(tt, t, { z: 0.85, face: 'relief', n: 0.6, tx: 2600, k: 0 }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(24), tt => fx = scene(tt, t, { x: X, cx: 560, tx: 1100, k: 0.85, ts: 0.8, car: 120, face: 'calm', z: 0.62 })],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = 0; $('end').style.opacity = end;
  hud(t); chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
