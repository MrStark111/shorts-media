import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('quicksand_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(["DON'T", 'QUICKSAND', 'SOUP', 'FASTER', 'PANIC', 'FLOAT', 'BACK', 'WIDE', 'SLOWLY', 'TINY', 'LOOSENS', 'HARDER']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
const GY = -90, PIT0 = -60, PIT1 = 640, X = 300;
// profondeur du pied sous la surface (px)
const DEP = [[0, 0], [P(1) + 1.0, 0], [P(1) + 2.2, 70], [P(3), 76], [P(4), 90], [P(5), 105], [P(6), 125], [P(7), 150], [P(8), 215], [P(9), 222], [P(13), 225], [P(20), 225], [P(21), 110], [P(21) + 1.2, 60]];
const depth = t => pw(t, DEP);

function sky(n = 0) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#e98f4a', '#07091a', n)); g.addColorStop(0.45, mixc('#f7cf8a', '#17203c', n)); g.addColorStop(0.6, mixc('#fbe6b8', '#26304e', n)); g.addColorStop(1, mixc('#d9b878', '#141a2c', n)); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(760, 330, 460, '255,236,180', 0.6 * (1 - n)); }
function dunes(n = 0) { layer(0.25, 1); c.fillStyle = mixc('#d29a5a', '#1b2036', n); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); const x0 = cam.x * 0.25 - 2200; c.moveTo(x0, 1400); for (let x = x0; x <= x0 + 4400; x += 60) c.lineTo(x, -60 + Math.sin(x * 0.0035) * 110 + Math.sin(x * 0.011) * 25); c.lineTo(x0 + 4400, 1400); c.fill(); c.stroke(); }
function ground(t, o = {}) { layer(1, 1); const a = o.a === undefined ? 1 : o.a, x0 = cam.x - 2400, x1 = cam.x + 2400, n = o.n || 0;
  c.globalAlpha = a; c.fillStyle = mixc('#dcbc7c', '#2a2f46', n); c.beginPath(); c.moveTo(x0, 3000); c.lineTo(x0, GY); c.lineTo(x1, GY); c.lineTo(x1, 3000); c.fill();
  c.fillStyle = mixc('#a98450', '#1d2236', n); c.beginPath(); c.moveTo(PIT0, 3000); c.lineTo(PIT0, GY); for (let x = PIT0; x <= PIT1; x += 20) c.lineTo(x, GY + Math.sin(x * 0.05 + t * 2) * 3 * (o.soup || 0.3)); c.lineTo(PIT1, 3000); c.fill();
  c.fillStyle = 'rgba(70,45,20,.35)'; for (let i = 0; i < 50; i++) { const px = PIT0 + 20 + hash(i) * (PIT1 - PIT0 - 40), py = GY + 30 + hash(i + 9) * 520 + (o.soup ? Math.sin(t * 3 + i) * 6 : 0); c.beginPath(); c.arc(px, py, 4 + hash(i + 3) * 5, 0, 7); c.fill(); }
  c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, GY); c.lineTo(x1, GY); c.stroke();
  if (o.ripple !== undefined) for (let i = 0; i < 3; i++) { const k = (t * (o.fast ? 1.6 : 0.8) + i / 3) % 1; c.strokeStyle = `rgba(60,35,10,${0.7 * (1 - k)})`; c.lineWidth = 5; c.beginPath(); c.ellipse(o.ripple, GY + 2, 40 + k * 220, 10 + k * 26, 0, 0, 7); c.stroke(); }
  // bords du piège
  c.fillStyle = INK; for (const bx of [PIT0, PIT1]) { c.fillRect(bx - 3, GY - 2, 6, 40); } }
const man = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: 1, face: 'scared', arms: 'up' }, COL, o));
function inPit(tt, t, o = {}) { const d = depth(t), x = (o.x ?? X) + (o.shake ? wob(t, 40) * 9 : 0); camAt(o.cx ?? x + 40, o.cy ?? GY - 150, o.z ?? 0.85, t, { hand: o.hand ?? 7 });
  sky(o.n); dunes(o.n); layer(1, 1); man(x, GY + d, t, { face: o.face || 'pain', arms: o.arms || 'up', lean: o.lean ?? 0.12, sweat: 1 }); ground(t, { ripple: x, a: o.a ?? 1, soup: o.soup, fast: o.fast, n: o.n }); return { bloom: 0.4, glitch: o.g || 0 }; }
function hook(tt, t) { const walkEnd = P(1) + 1.0, x = tt < 99 ? Math.min(X, -260 + t * 330) : X; const d = depth(t); camAt(x + 120, GY - 150, 0.8, t, { hand: 6 }); sky(); dunes(); layer(1, 1);
  man(x, GY + d, t, { dir: 1, walk: t < walkEnd ? t * 9 : undefined, arms: t < walkEnd ? 'swing' : 'up', face: t < walkEnd ? 'calm' : 'scared', lean: 0.05, amp: t < walkEnd ? 1 : 0 }); ground(t, { ripple: x, fast: 1 }); return { bloom: 0.45, glitch: t > walkEnd ? 0.2 : 0 }; }
function xsec(tt, t, o = {}) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120c06'); g.addColorStop(1, '#2a1c0e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const x0 = 110, y0 = 640, cols = 9, rows = 6, sp = 94, s = o.soup || 0, l = o.loose || 0;
  c.fillStyle = INK; c.fillRect(x0 - 24, y0 - 24, cols * sp + 24, rows * sp + 24); c.fillStyle = `rgba(40,110,170,${0.18 + 0.5 * Math.max(s, l)})`; c.fillRect(x0 - 12, y0 - 12, cols * sp, rows * sp);
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const i = r * cols + q, jx = Math.sin(t * (3 + hash(i) * 4) + i) * 26 * s + Math.sin(t * 1.1 + i) * 18 * l, jy = Math.cos(t * (2.6 + hash(i + 4) * 4) + i) * 26 * s + Math.cos(t * 1.3 + i) * 18 * l;
    const gap = s * 14 + l * 10, px = x0 + sp / 2 + q * sp + (r % 2) * 20 + jx + (q - 4) * gap * 0.3, py = y0 + sp / 2 + r * sp + jy + (r - 2.5) * gap * 0.3; const rad = 40 - gap * 0.4;
    c.fillStyle = INK; c.beginPath(); c.arc(px, py, rad + 4, 0, 7); c.fill(); c.fillStyle = mixc('#d7b574', '#a98450', hash(i + 20)); c.beginPath(); c.arc(px, py, rad, 0, 7); c.fill(); }
  c.fillStyle = '#9fd3ff'; c.font = '54px IE'; c.textAlign = 'center'; c.fillText(o.label || 'SAND + WATER', 540, 600);
  c.font = '40px MO'; c.fillStyle = s > 0.5 ? '#ff6a50' : l > 0.5 ? '#35e08a' : '#e9f0f7'; c.fillText(o.sub || "", 540, 1290);
  return { bloom: 0.3, vig: 0.7 }; }
function density(tt, t) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#120c06'); g.addColorStop(1, '#2a1c0e'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const k = ease(tt / 1.2), base = 1130; const bars = [[300, 'QUICKSAND', '≈ 2', 480, '#c49a5a'], [680, 'YOU', '≈ 1', 240, '#e9eff4']];
  for (const [x, lab, val, hh, col] of bars) { const h = hh * k; c.fillStyle = INK; c.fillRect(x - 100 - 5, base - h - 5, 210, h + 10); c.fillStyle = col; c.fillRect(x - 100, base - h, 200, h); c.fillStyle = '#fff'; c.font = '46px IE'; c.textAlign = 'center'; c.fillText(lab, x, base + 52); c.font = '86px IB'; c.fillStyle = INK; c.fillText(val, x, base - h / 2 + 28); }
  c.fillStyle = '#e9f0f7'; c.font = '34px MO'; c.fillText('DENSITY  g/cm³  (approx.)', 540, 560); return { bloom: 0.35, vig: 0.7 }; }
function heart(tt, t) { const o = inPit(tt, t, { z: 1.7, cy: GY - 170, face: 'scared', a: 1 }); screen(); const r = 380 + 40 * Math.sin(t * 12); c.strokeStyle = `rgba(255,50,40,${0.25 + 0.25 * Math.sin(t * 12)})`; c.lineWidth = 18; c.beginPath(); c.arc(540, 780, r, 0, 7); c.stroke(); return { bloom: 0.4, glitch: 0.1 }; }
function floatP(x, t, th, o = {}) { const bob = Math.sin(t * 1.6) * 5; c.save(); c.translate(x, GY + 34 + bob + (o.dy || 0)); c.rotate(th); stick(0, 0, Object.assign({ t, dir: 1, face: o.face || 'calm', arms: o.arms || 'hang', amp: 0, lean: 0 }, COL)); c.restore(); }
function leanBack(tt, t, o = {}) { camAt(o.cx ?? 330, GY - 120, o.z ?? 0.95, t, { hand: 4 }); sky(o.n); dunes(o.n); layer(1, 1); const th = -1.52 * ease(o.k ?? tt / 1.2); floatP(X, t, th, { arms: o.arms, face: o.face, dy: (1 - ease(o.k ?? tt / 1.2)) * 150 });
  ground(t, { a: o.a ?? 0.8, ripple: X, n: o.n, soup: o.soup }); if (o.pulse) { screen(); c.strokeStyle = `rgba(150,230,255,${0.3 + 0.3 * Math.sin(t * 2.2)})`; c.lineWidth = 10; c.beginPath(); c.arc(540, 790, 330 + 50 * Math.sin(t * 2.2), 0, 7); c.stroke(); } return { bloom: 0.4 }; }
function wiggle(tt, t) { camAt(430, GY + 10, 1.1, t, { hand: 4 }); sky(0.1); dunes(0.1); layer(1, 1); floatP(X, t, -1.52, { face: 'calm', arms: 'up' });
  ground(t, { a: 0.55, soup: 0.4, ripple: X }); layer(1, 1); for (let i = 0; i < 12; i++) { const k = (t * 0.8 + hash(i)) % 1; c.fillStyle = `rgba(160,220,255,${0.8 * Math.sin(Math.PI * k)})`; c.beginPath(); c.arc(X + 120 + hash(i + 3) * 200 + Math.sin(t * 6 + i) * 8, GY + 120 - k * 150, 5 + hash(i + 5) * 6, 0, 7); c.fill(); } return { bloom: 0.4 }; }
function roll(tt, t) { const x = lerp(X, 640, ease(tt / 2.4)); camAt(x + 150, GY - 110, 0.85, t, { hand: 4 }); sky(); dunes(); layer(1, 1); floatP(x, t, -1.52, { face: 'tired', arms: 'up', dy: 0 }); ground(t, { a: 0.8, ripple: x }); return { bloom: 0.4 }; }
function freed(tt, t, o = {}) { const x = 860; camAt(x - 90, GY - 150, o.z ?? 1.0, t, { hand: 4 }); sky(o.n); dunes(o.n); layer(1, 1); man(x, GY, t, { face: 'relief', arms: o.arms || 'up', amp: 0, lean: 0 }); ground(t, { n: o.n }); if (o.glow) glow(540, 120, 500, '255,240,200', 0.25); return { bloom: o.glow ? 0.6 : 0.4 }; }

// ---------- HUD ----------
const CM = [[0, 0], [P(1) + 1, 0], [P(1) + 2.2, 40], [P(4), 50], [P(7), 90], [P(8), 125], [P(20), 130], [P(21), 55], [P(22), 0], [61, 0]];
const ENER = [[0, 100], [P(2), 100], [P(8), 25], [P(9), 25], [P(15), 55], [P(21), 40], [P(22), 20], [P(24), 80], [61, 100]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  const m = t < P(2) ? 0 : pw(t, [[P(2), 0], [P(19), 9], [P(20), 10], [61, 10]]); $('tc').textContent = `T+${String(Math.floor(m)).padStart(2, '0')}:00 MIN`;
  const d = pw(t, CM), e = pw(t, ENER), stuck = t > P(1) + 1 && t < P(22), liq = t > P(5) && t < P(9);
  $('data').innerHTML = `<span class="${stuck ? 'crit' : ''}">${stuck ? 'STUCK   ⚠' : 'FREE      '}</span><br>DEPTH  ${String(Math.round(d)).padStart(5)} CM<br><span class="${e < 40 ? 'crit' : ''}">ENERGY ${String(Math.round(e)).padStart(5)} %</span>${liq ? '<br><span class="crit">GROUND  LIQUID</span>' : ''}`;
}
const CHAPS = [[P(1), 'TRAP', 'IT GIVES'], [P(9), 'FLOAT', 'GOOD NEWS'], [P(13), 'LEAN BACK', 'ESCAPE'], [P(21), 'MIN 10', 'FREE']];
const BADGES = [[1.0, P(1), 'r', '[!] QUICKSAND'], [P(3), P(5), 'r', "[!] DON'T PULL"], [P(6), P(8), 'r', '[!] STRUGGLE = SINK'], [P(10), P(12), 'g', '[✓] YOU CAN\'T GO UNDER'],
  [P(13), P(15), 'g', '[✓] LEAN BACK'], [P(14), P(16), 'g', '[✓] SPREAD ARMS'], [P(16), P(18), 'g', '[✓] WIGGLE SLOWLY'], [P(21), P(22), 'a', '[!] ROLL TO SOLID'], [P(22), P(24), 'g', '[✓] FREE']];
const PUNCH = [P(1), P(4), P(7), P(9), P(13), P(16), P(22)];

function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => fx = hook(tt, t)],
    [P(1), tt => fx = hook(tt, t)],
    [P(2), tt => fx = inPit(tt, t, { z: 1.25, cx: X + 20, cy: GY - 40, face: 'scared' })],
    [P(3), tt => fx = inPit(tt, t, { z: 2.2, cy: GY - 190, shake: 1, face: 'scared', g: 0.1 })],
    [P(4), tt => { fx = inPit(tt, t, { z: 1.0, shake: 1, face: 'pain', fast: 1, g: 0.3 }); red = 0.45 * clamp(1 - tt / 1); }],
    [P(5), tt => fx = xsec(tt, t, { label: 'SAND + WATER', sub: 'LOOKS SOLID' })],
    [P(6), tt => fx = xsec(tt, t, { soup: clamp(tt / 1.2), label: 'STRUGGLE', sub: 'GROUND TURNS LIQUID' })],
    [P(7), tt => fx = inPit(tt, t, { z: 1.0, shake: 1, fast: 1, soup: 1, face: 'pain', g: 0.2 })],
    [P(8), tt => fx = heart(tt, t)],
    [P(9), tt => fx = inPit(tt, t, { z: 1.9, cy: GY - 190, face: 'calm', arms: 'hang', n: 0 })],
    [P(10), tt => fx = inPit(tt, t, { z: 1.0, face: 'calm', arms: 'hang', a: 0.85 })],
    [P(11), tt => fx = density(tt, t)],
    [P(12), tt => fx = leanBack(tt, t, { k: 0.08, a: 0.8, soup: 0 })],
    [P(13), tt => fx = leanBack(tt, t, {})],
    [P(14), tt => fx = leanBack(tt + 1.2, t, { arms: 'up', k: 1 })],
    [P(15), tt => fx = leanBack(tt, t, { arms: 'up', k: 1, pulse: 1 })],
    [P(16), tt => fx = wiggle(tt, t)],
    [P(17), tt => fx = wiggle(tt + 1, t)],
    [P(18), tt => fx = xsec(tt, t, { loose: clamp(tt / 1.5), label: 'WATER FLOWS IN', sub: 'SAND LOOSENS' })],
    [P(19), tt => fx = leanBack(tt, t, { k: 1, arms: 'up', n: 0.3, a: 0.8 })],
    [P(20), tt => fx = wiggle(tt + 2, t)],
    [P(21), tt => fx = roll(tt, t)],
    [P(22), tt => fx = freed(tt, t, { z: 1.7 })],
    [P(23), tt => fx = freed(tt, t, { z: 0.85, glow: 1 })],
    [P(24), tt => { fx = freed(tt + 1, t, { z: 0.85, glow: 1 }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(26), tt => fx = hook(tt, t)],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = 0; $('end').style.opacity = end;
  hud(t); const ck = chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (ck >= 0 && ck < 0.1) $('flash').style.opacity = 0.14;
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
