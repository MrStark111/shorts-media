import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('lightning_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(["LIGHTNING", 'FLASH', 'THUNDER', "DON'T", 'FLAT', 'TREE', 'CROUCH', 'TUCKED', 'EARS', 'RUN', 'CAR', 'SMALL', 'STANDS', 'RING']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
const GY = -90, X = 300;
// éclairs : instants de flash
const FL = [P(2) + 0.3, P(3) - 0.2, P(6) + 0.1, P(8) + 0.6, P(10) + 0.2, P(15) + 0.4, P(18) + 0.5];
const flashK = t => { let k = 0; for (const f of FL) { const d = t - f; if (d >= 0 && d < 0.5) k = Math.max(k, (1 - d / 0.5) * (d < 0.08 ? 1 : 0.6)); } return k; };
function sky(n = 0, t = 0) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const f = flashK(t);
  g.addColorStop(0, mixc(mixc('#10142a', '#1c2540', n), '#c9d4ff', f * 0.8)); g.addColorStop(0.5, mixc(mixc('#2a3150', '#3b4668', n), '#e8eeff', f * 0.8)); g.addColorStop(1, mixc('#1a2030', '#242c40', n)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(8,10,22,.55)'; for (let i = 0; i < 7; i++) { const x = ((i * 260 + t * 30 * (1 + hash(i))) % 1700) - 300; c.beginPath(); c.ellipse(x, 300 + hash(i + 2) * 500, 340, 110, 0, 0, 7); c.fill(); } }
function bolt(x, t, k) { if (k <= 0.02) return; layer(1, 1); const pts = [{ x, y: -1400 }]; let px = x; for (let i = 1; i <= 12; i++) { px += (hash(i + Math.floor(t * 5)) - 0.5) * 120; pts.push({ x: px, y: -1400 + i * (1400 + GY) / 12 }); }
  c.save(); c.globalAlpha = k; stroke(pts, 18, 'rgba(180,200,255,.6)', false); stroke(pts, 8, '#ffffff', false); c.restore(); glow(px, GY, 420, '200,215,255', 0.55 * k); }
function field(t, n = 0) { layer(1, 1); const x0 = cam.x - 2400, x1 = cam.x + 2400; c.fillStyle = mixc('#26342a', '#1a2420', n); c.beginPath(); c.moveTo(x0, 3000); c.lineTo(x0, GY); c.lineTo(x1, GY); c.lineTo(x1, 3000); c.fill();
  c.strokeStyle = 'rgba(120,160,120,.5)'; c.lineWidth = 3; for (let i = 0; i < 70; i++) { const gx = x0 + hash(i) * 4800, sw = Math.sin(t * 3 + i) * 10; c.beginPath(); c.moveTo(gx, GY); c.lineTo(gx + sw, GY - 24 - hash(i + 3) * 24); c.stroke(); }
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, GY); c.lineTo(x1, GY); c.stroke(); }
function tree(x, glowing) { layer(1, 1); c.fillStyle = '#3b2a1a'; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(x - 24, GY - 360, 48, 360); c.strokeRect(x - 24, GY - 360, 48, 360); c.fillStyle = '#1f3a28'; c.beginPath(); c.arc(x, GY - 440, 150, 0, 7); c.fill(); c.stroke(); if (glowing) glow(x, GY - 300, 380, '200,215,255', 0.5 * glowing); }
function ring(t, k) { layer(1, 1); for (let i = 0; i < 3; i++) { const q = (k * 1.2 + i / 3) % 1; c.strokeStyle = `rgba(190,210,255,${0.8 * (1 - q)})`; c.lineWidth = 7; c.beginPath(); c.ellipse(X, GY + 2, 40 + q * 520, 8 + q * 40, 0, 0, 7); c.stroke(); } }
function car(x, t) { layer(1, 1); c.fillStyle = '#b34a3a'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(x - 190, GY - 120, 380, 90, 20); c.fill(); c.stroke(); c.beginPath(); c.roundRect(x - 110, GY - 210, 220, 100, 28); c.fill(); c.stroke(); c.fillStyle = '#9fd3ff'; c.fillRect(x - 90, GY - 195, 80, 70); c.fillRect(x + 10, GY - 195, 80, 70); c.fillStyle = '#111'; for (const dx of [-110, 110]) { c.beginPath(); c.arc(x + dx, GY - 28, 38, 0, 7); c.fill(); c.stroke(); } }
const man = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: 1, face: 'scared', arms: 'hang' }, COL, o));
function scene(tt, t, o = {}) { const x = o.x ?? X; camAt(o.cx ?? x + 60, o.cy ?? GY - 170, o.z ?? 0.9, t, { hand: o.hand ?? 6 }); sky(o.n, t); layer(1, 1);
  if (o.tree) tree(o.tree, o.treeGlow); field(t, o.n); if (o.car) car(o.car, t); if (o.ring) ring(t, o.ring); const fl = flashK(t); if (o.bolt !== undefined) bolt(o.bolt, t, fl); layer(1, 1);
  man(x, GY, t, { face: o.face, arms: o.arms, crouch: o.crouch || 0, walk: o.walk, amp: o.walk !== undefined ? 1 : 0, lean: o.lean || 0, sweat: o.sweat, dir: o.dir || 1 }); if (o.hairs) { layer(1, 1); c.strokeStyle = '#e9f0f7'; c.lineWidth = 4; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + 20 + i * 8, GY - 300); c.lineTo(x + 20 + i * 10 + Math.sin(t * 20 + i) * 4, GY - 335 - hash(i + 9) * 18); c.stroke(); } }
  return { bloom: 0.4 + fl * 0.5, glitch: fl * 0.3 }; }
function hook(tt, t) { return scene(tt, t, { x: -200 + Math.min(1, t / 1.8) * 440 * 0 + t * 120, walk: t * 9, face: 'calm', arms: 'swing', cx: t * 120 + 320, bolt: 700, z: 0.8 }); }
function sizeCmp(tt, t) { screen(); c.fillStyle = '#10142a'; c.fillRect(0, 0, W, H); const k = ease(tt / 1.2); c.fillStyle = '#e9f0f7'; c.font = '52px IE'; c.textAlign = 'center'; c.fillText('GROUND CONTACT', 540, 560);
  const bars = [[300, 'LYING', 'BIG', 520, '#ff6a50'], [680, 'CROUCH', 'SMALL', 170, '#35e08a']]; const base = 1130;
  for (const [x, lab, val, hh, col] of bars) { const h = hh * k; c.fillStyle = INK; c.fillRect(x - 105, base - h - 5, 210, h + 10); c.fillStyle = col; c.fillRect(x - 100, base - h, 200, h); c.fillStyle = '#fff'; c.font = '46px IE'; c.fillText(lab, x, base + 52); c.font = '70px IB'; c.fillStyle = INK; c.fillText(val, x, base - h / 2 + 24); } return { bloom: 0.3, vig: 0.7 }; }
function lying(tt, t) { camAt(330, GY - 100, 0.95, t, { hand: 5 }); sky(0, t); layer(1, 1); field(t); ring(t, t * 0.8); layer(1, 1); c.save(); c.translate(X, GY - 24); c.rotate(-1.52); stick(0, 0, Object.assign({ t, dir: 1, face: 'scared', arms: 'hang', amp: 0 }, COL)); c.restore(); bolt(X + 80, t, flashK(t)); return { bloom: 0.5, glitch: 0.2 }; }

// ---------- HUD ----------
const DIST = [[0, 9], [P(2), 9], [P(3), 1.0], [P(10), 0.8], [P(15), 0.6], [P(18), 0.4], [P(19), 6], [61, 9]];
const RISK = [[0, 10], [P(2), 20], [P(4), 55], [P(7), 90], [P(11), 85], [P(12), 40], [P(15), 20], [P(16), 15], [P(19), 5], [61, 5]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(pw(t, [[P(2), 0], [P(18), 25], [P(19), 30], [61, 30]]))).padStart(2, '0')}:00 MIN`;
  const d = pw(t, DIST), r = pw(t, RISK), crit = r > 60;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${crit ? 'DANGER  ⚠' : 'SAFE      '}</span><br>STORM ${d.toFixed(1).padStart(5)} KM<br><span class="${crit ? 'crit' : ''}">RISK  ${String(Math.round(r)).padStart(5)} %</span>`;
}
const CHAPS = [[P(2), 'FLASH', 'COUNT'], [P(6), 'MYTH', 'DON\'T LIE FLAT'], [P(11), 'WHAT WORKS', 'CROUCH'], [P(19), 'SILENCE', 'SAFE']];
const BADGES = [[1.0, P(2), 'r', '[!] OPEN FIELD'], [P(3), P(5), 'r', '[!] 1 KM AWAY'], [P(6), P(8), 'r', "[!] DON'T LIE FLAT"], [P(9), P(11), 'r', '[!] NO LONE TREE'], [P(12), P(14), 'g', '[✓] CROUCH LOW'], [P(13), P(15), 'g', '[✓] FEET TOGETHER'], [P(15), P(16), 'g', '[✓] TOUCH LESS'], [P(16), P(18), 'a', '[!] GET INSIDE A CAR'], [P(18), P(19), 'a', '[!] WAIT 30 MIN'], [P(19), P(21), 'g', '[✓] SAFE']];
const PUNCH = [P(2), P(6), P(7), P(11), P(12), P(16), P(19)];

function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => fx = hook(tt, t)],
    [P(1), tt => fx = scene(tt, t, { z: 0.85, cx: 440, face: 'scared', arms: 'hang', bolt: 800 })],
    [P(2), tt => fx = scene(tt, t, { z: 1.6, cy: GY - 220, face: 'scared', arms: 'up', bolt: 600 })],
    [P(3), tt => fx = scene(tt, t, { z: 0.8, cx: 420, face: 'scared', bolt: 760, ring: 0.1 })],
    [P(4), tt => fx = scene(tt, t, { z: 2.0, cy: GY - 250, face: 'scared', hairs: 1, sweat: 1, bolt: 400 })],
    [P(5), tt => { fx = scene(tt, t, { z: 1.0, face: 'pain', lean: 0.2, bolt: 500, sweat: 1 }); red = 0.4; }],
    [P(6), tt => { fx = scene(tt, t, { z: 2.3, cy: GY - 190, face: 'pain', bolt: 360, sweat: 1 }); red = 0.5 * clamp(1 - tt / 1); }],
    [P(7), tt => fx = lying(tt, t)],
    [P(8), tt => { fx = scene(tt, t, { z: 0.9, face: 'scared', ring: tt * 0.6 + 0.2, bolt: 420 }); }],
    [P(9), tt => fx = sizeCmp(tt, t)],
    [P(10), tt => fx = scene(tt, t, { x: 430, z: 0.75, cx: 420, tree: 160, treeGlow: 0.2, face: 'scared', bolt: 160 })],
    [P(11), tt => fx = scene(tt, t, { x: 430, z: 0.75, cx: 420, tree: 160, treeGlow: 1, face: 'scared', bolt: 160 })],
    [P(12), tt => fx = scene(tt, t, { z: 1.0, face: 'calm', crouch: ease(tt / 0.8), bolt: 640 })],
    [P(13), tt => fx = scene(tt, t, { z: 1.6, cy: GY - 110, face: 'calm', crouch: 1, arms: 'shade' })],
    [P(14), tt => fx = scene(tt, t, { z: 2.0, cy: GY - 130, face: 'tired', crouch: 1, arms: 'up' })],
    [P(15), tt => fx = scene(tt, t, { z: 1.2, cy: GY - 110, face: 'calm', crouch: 1, ring: tt * 0.5, bolt: 700 })],
    [P(16), tt => fx = scene(tt, t, { x: X + tt * 110, cx: X + tt * 110 + 120, z: 0.8, walk: t * 11, arms: 'swing', face: 'scared', car: 900, bolt: 180, lean: 0.12 })],
    [P(17), tt => fx = scene(tt, t, { x: 700 + tt * 20, cx: 760, z: 0.9, car: 900, face: 'calm', walk: 0, bolt: 200, arms: 'hang' })],
    [P(18), tt => fx = scene(tt, t, { x: 700, cx: 760, z: 0.85, car: 900, n: 0.3, face: 'tired', bolt: 120 })],
    [P(19), tt => fx = scene(tt, t, { x: 700, cx: 760, z: 0.85, car: 900, n: 1, face: 'relief', arms: 'up' })],
    [P(20), tt => { fx = scene(tt, t, { x: 700, cx: 700, z: 1.5, cy: GY - 170, n: 1, face: 'relief', arms: 'up' }); glow(540, 200, 520, '255,240,200', 0.3); }],
    [P(21), tt => { fx = scene(tt, t, { x: 700, cx: 760, z: 0.85, car: 900, n: 1, face: 'relief' }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(23), tt => fx = hook(tt, t)],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = flashK(t) * 0.35; $('end').style.opacity = end;
  hud(t); const ck = chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
