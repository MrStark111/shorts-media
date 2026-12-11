import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('rip_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(["DON'T", 'RIP', 'DROWN', 'EXHAUSTED', 'SIDEWAYS', 'PARALLEL', 'FLOAT', 'PANIC', 'FAST']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
const SURF = -90;

// ---------- décor ----------
function sky(n = 0) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#2d6fae', '#050a18', n)); g.addColorStop(0.42, mixc('#7fc1e8', '#10203a', n)); g.addColorStop(0.55, mixc('#d4eefa', '#1b2e4e', n)); g.addColorStop(1, mixc('#2a86b0', '#0a2038', n)); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(800, 300, 420, '255,244,200', 0.55 * (1 - n)); }
function farSea(n = 0) { screen(); const g = c.createLinearGradient(0, 820, 0, 1100); g.addColorStop(0, mixc('#3b95c4', '#0b2440', n)); g.addColorStop(1, mixc('#1d6f9d', '#071a30', n)); c.fillStyle = g; c.fillRect(0, 820, W, 400); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 820); c.lineTo(W, 820); c.stroke(); }
const camSurf = (x, z, t, o = {}) => camAt(x, SURF - 130 / z + 20, z, t, o);
function sand(shoreX) { layer(1, 1); const x0 = cam.x - 2400; c.fillStyle = '#d9c28d'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, 3000); c.lineTo(x0, -170); c.lineTo(shoreX - 500, -150); c.lineTo(shoreX - 120, -95); c.lineTo(shoreX, SURF + 6); c.lineTo(shoreX + 160, 140); c.lineTo(shoreX + 200, 3000); c.closePath(); c.fill(); c.stroke();
  // petit parasol
  const px = shoreX - 520; c.fillStyle = INK; c.fillRect(px - 3, -330, 6, 190); c.fillStyle = '#e8573a'; c.beginPath(); c.moveTo(px - 110, -320); c.quadraticCurveTo(px, -430, px + 110, -320); c.fill(); }
function water(t, a = 0.82, surf = SURF) { layer(1, 1); const x0 = cam.x - 2400, x1 = cam.x + 2400; const g = c.createLinearGradient(0, surf, 0, surf + 900); g.addColorStop(0, `rgba(40,150,196,${a})`); g.addColorStop(1, `rgba(8,40,76,${Math.min(1, a + 0.1)})`); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 3000); for (let x = x0; x <= x1; x += 30) c.lineTo(x, surf + Math.sin(x * 0.012 + t * 2.2) * 9 + Math.sin(x * 0.027 - t * 3.1) * 5); c.lineTo(x1, 3000); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5; c.beginPath(); for (let x = x0; x <= x1; x += 30) { const y = surf + Math.sin(x * 0.012 + t * 2.2) * 9 + Math.sin(x * 0.027 - t * 3.1) * 5; x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
function foamStreaks(t, spd = 1, a = 0.6) { layer(1, 1); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 14; i++) { const k = ((t * 0.9 * spd + hash(i) * 3) % 1), x = cam.x + (hash(i + 2) - 0.5) * 1700 + k * 500 * spd, y = SURF + 30 + hash(i + 5) * 260; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 120 + 120 * hash(i + 7), y + Math.sin(i) * 4); c.stroke(); } }
function pullArrows(t, x, a = 1) { layer(1, 1); for (let i = 0; i < 3; i++) { const k = (t * 1.2 + i / 3) % 1, ax = x + 120 + k * 520, ay = SURF + 90 + i * 70; c.fillStyle = `rgba(255,70,50,${a * Math.sin(Math.PI * k) * 0.9})`; c.beginPath(); c.moveTo(ax, ay - 22); c.lineTo(ax + 70, ay); c.lineTo(ax, ay + 22); c.closePath(); c.fill(); c.fillRect(ax - 80, ay - 8, 80, 16); } }
function spray(t, x, a = 0.7) { layer(1, 1); for (let i = 0; i < 18; i++) { const k = (t * 1.5 + hash(i)) % 1; c.fillStyle = `rgba(255,255,255,${a * (1 - k)})`; c.beginPath(); c.arc(x + (hash(i + 3) - 0.5) * 260, SURF - k * 130, 3 + hash(i + 9) * 6, 0, 7); c.fill(); } }
const swimmer = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: -1, lean: 0.15, arms: 'reach', face: 'scared' }, COL, o));
function tiny(x, t) { layer(1, 1); stick(x, -150, Object.assign({ t, s: 0.3, arms: 'wave', face: 'calm' }, COL)); }

// ---------- plans ----------
function hook(tt, t) { const x = tt * 55; camSurf(x - 40, lerp(1.0, 0.9, tt / 2), t, { hand: 6 }); sky(); farSea(); sand(-420); swimmer(x, SURF + 6, t, { dir: -1, face: 'scared', sweat: 1 }); water(t); pullArrows(t, x, 1); foamStreaks(t, 1.4); spray(t, x); return { bloom: 0.45 }; }
function drag(tt, t, o = {}) { const x = (o.x0 || 0) + tt * 210; camSurf(x + 220, 0.72, t, { hand: 10 }); sky(); farSea(); sand(-520 - tt * 140); swimmer(x, SURF + 6, t, { dir: -1, face: 'pain', walk: t * 10, arms: 'reach' }); water(t); pullArrows(t, x, 1); foamStreaks(t, 2.4, 0.8); spray(t, x, 0.9); return { bloom: 0.5, glitch: o.g || 0 }; }
function faceShot(tt, t, o = {}) { camAt(50, -170, 2.3 + tt * 0.06, t, { hand: 7 }); sky(o.n || 0); farSea(o.n || 0); layer(1, 1); swimmer(0, SURF + 20, t, { dir: -1, face: o.face || 'scared', lean: 0.08, sweat: o.sweat || 0, arms: 'hang' }); water(t, 0.85, SURF + 6); spray(t, 0, 0.8); return { bloom: 0.3 }; }
function swimBack(tt, t) { const x = 380 + tt * 60; camSurf(x - 120, 0.78, t, { hand: 9 }); sky(); farSea(); sand(-900); layer(1, 1); c.save(); c.translate(x, SURF + 40); c.rotate(-0.1); stick(0, 0, Object.assign({ t, dir: -1, walk: t * 13, arms: 'up', face: 'pain', lean: 0.55, amp: 0.4 }, COL)); c.restore(); water(t, 0.88); foamStreaks(t, 2.8, 0.9); pullArrows(t, x - 300, 0.8); spray(t, x, 0.9); return { bloom: 0.4, glitch: 0.15 }; }
function tire(tt, t) { camAt(30, -150, 2.0 - tt * 0.05, t, { hand: 8 }); sky(0.1); farSea(0.1); layer(1, 1); c.save(); c.translate(0, SURF + 50 + tt * 25); stick(0, 0, Object.assign({ t, dir: -1, face: 'tired', lean: 0.35, arms: 'up', amp: 0, sweat: 1 }, COL)); c.restore(); water(t, 0.9, SURF + 6); spray(t, 0, 0.8); return { bloom: 0.3, tint: 'rgba(0,20,60,.12)' }; }
function sink(tt, t) { const k = ease(tt / 2.0); camAt(0, -250, 0.95, t, { hand: 6, rot: Math.sin(t * 2) * 0.03 }); sky(0.35 * k); farSea(0.3 * k); layer(1, 1); stick(60, SURF + 40 + 150 * k, Object.assign({ t, dir: -1, face: 'pain', arms: 'up', lean: 0.3, amp: 0 }, COL)); water(t, 0.92); for (let i = 0; i < 8; i++) { const q = (t * 0.8 + i / 8) % 1; c.fillStyle = `rgba(255,255,255,${0.7 * (1 - q)})`; c.beginPath(); c.arc(40 + hash(i) * 60, SURF + 140 + 150 * k - q * 200, 6 + hash(i + 2) * 8, 0, 7); c.fill(); } return { tint: `rgba(0,20,70,${0.35 * k})`, bloom: 0.2, glitch: 0.3 * k }; }
function heart(tt, t) { camAt(30, -180, 2.1, t, { hand: 4 }); sky(0.1); farSea(0.1); layer(1, 1); const p = 1 + 0.06 * Math.max(0, Math.sin(t * 12)); stick(0, SURF + 30, Object.assign({ t, dir: -1, face: 'scared', arms: 'hang', lean: 0.1, s: p, sweat: 1 }, COL)); water(t, 0.9, SURF + 6); screen(); const r = 380 + 40 * Math.sin(t * 12); c.strokeStyle = `rgba(255,50,40,${0.25 + 0.25 * Math.sin(t * 12)})`; c.lineWidth = 18; c.beginPath(); c.arc(540, 780, r, 0, 7); c.stroke(); return { bloom: 0.4, glitch: 0.1 }; }
function floatShot(tt, t, o = {}) { camSurf(o.cx ?? 100, o.z || 0.85, t, { hand: 3 }); sky(); farSea(); sand(-760 - (o.drift ? 0 : 0)); layer(1, 1); const bob = Math.sin(t * 1.6) * 7; c.save(); c.translate(120 + (o.dx || 0) + tt * (o.drift ? 40 : 0), SURF + 36 + bob); c.rotate(-1.52 + Math.sin(t * 1.3) * 0.03); stick(0, 0, Object.assign({ t, dir: 1, face: o.face || 'calm', arms: 'hang', amp: 0, lean: 0 }, COL)); c.restore(); water(t, 0.62); foamStreaks(t, o.drift ? 1.2 : 0.4, 0.5); return { bloom: 0.4 }; }
// vue du dessus : le schéma
function top(tt, t, o = {}) {
  camAt(540, 960, 1, t, { hand: 0 }); screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d4f7c'); g.addColorStop(1, '#2f9cc6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = '#d9c28d'; c.fillRect(0, 1560, W, 360); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 1560); c.lineTo(W, 1560); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 12; c.beginPath(); for (let x = 0; x <= W; x += 20) c.lineTo(x, 1545 + Math.sin(x * 0.03 + t * 2) * 6); c.stroke();
  // vagues qui déferlent de chaque côté du courant
  for (let r = 0; r < 4; r++) { const y = 1380 - r * 150 + Math.sin(t * 1.4 + r) * 8; c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 8; c.setLineDash([46, 26]); c.beginPath(); c.moveTo(0, y); c.lineTo(400, y); c.moveTo(680, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]); }
  // le courant (rip)
  const pulse = o.pulse ? 0.3 + 0.2 * Math.sin(t * 5) : 0; const rg = c.createLinearGradient(0, 1560, 0, 330); rg.addColorStop(0, `rgba(10,30,60,${0.7 + pulse})`); rg.addColorStop(1, `rgba(10,30,60,${0.15 + pulse})`); c.fillStyle = rg; c.beginPath(); c.moveTo(430, 1545); c.lineTo(430, 700); c.quadraticCurveTo(300, 560, 400, 400); c.quadraticCurveTo(540, 300, 680, 400); c.quadraticCurveTo(780, 560, 650, 700); c.lineTo(650, 1545); c.closePath(); c.fill();
  for (let i = 0; i < 6; i++) { const k = ((t * 0.55 + i / 6) % 1), y = lerp(1500, 420, k); c.fillStyle = `rgba(255,90,60,${Math.sin(Math.PI * k) * 0.95})`; c.beginPath(); c.moveTo(540, y - 70); c.lineTo(600, y); c.lineTo(572, y); c.lineTo(572, y + 50); c.lineTo(508, y + 50); c.lineTo(508, y); c.lineTo(480, y); c.closePath(); c.fill(); }
  c.fillStyle = '#ff6a50'; c.font = '54px IE'; c.textAlign = 'center'; c.fillText('RIP CURRENT', 540, 300 + 0);
  if (o.width) { const k = ease(o.width); c.strokeStyle = '#ffe14d'; c.lineWidth = 8; c.beginPath(); c.moveTo(430, 1000); c.lineTo(650, 1000); c.moveTo(430, 980); c.lineTo(430, 1020); c.moveTo(650, 980); c.lineTo(650, 1020); c.stroke(); c.fillStyle = '#ffe14d'; c.font = '46px IE'; c.fillText('~ 30 FT WIDE', 540, 960 - 6 * k); }
  c.fillStyle = '#5b4a22'; c.font = '44px IE'; c.fillText('BEACH', 540, 1740);
  // trajet du nageur
  const PTS = [[540, 1380], [540, 780], [150, 780], [150, 1500]];
  const u = clamp(o.upto ?? 0, 0, 3), i = Math.min(2, Math.floor(u)), f = u - i; const pos = { x: lerp(PTS[i][0], PTS[i + 1][0], f), y: lerp(PTS[i][1], PTS[i + 1][1], f) };
  if (o.upto !== undefined || o.dot) { c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(PTS[0][0], PTS[0][1]); for (let k = 1; k <= i; k++) c.lineTo(PTS[k][0], PTS[k][1]); c.lineTo(pos.x, pos.y); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); c.strokeStyle = o.bad ? '#ff4a3a' : '#35e08a'; c.lineWidth = 9; c.setLineDash([22, 16]); c.stroke(); c.setLineDash([]);
    c.fillStyle = INK; c.beginPath(); c.arc(pos.x, pos.y, 34, 0, 7); c.fill(); c.fillStyle = '#f4f6f7'; c.beginPath(); c.arc(pos.x, pos.y, 26, 0, 7); c.fill(); c.fillStyle = INK; c.font = '30px IE'; c.fillText('YOU', pos.x, pos.y + 11); }
  if (o.badSwim) { c.strokeStyle = '#ff4a3a'; c.lineWidth = 12; c.setLineDash([18, 12]); c.beginPath(); c.moveTo(540, 1260); c.lineTo(540, 1000); c.stroke(); c.setLineDash([]); c.fillStyle = '#ff4a3a'; c.font = '120px IB'; c.fillText('✕', 540, 1200); }
  return { bloom: 0.3, vig: 0.6 };
}
function waveArm(tt, t) { camSurf(150, 1.05, t, { hand: 4 }); sky(); farSea(); sand(-700); tiny(-640, t); layer(1, 1); stick(150, SURF + 10, Object.assign({ t, dir: -1, arms: 'wave', face: 'calm', lean: 0.04 }, COL)); water(t, 0.82); foamStreaks(t, 0.8, 0.5); return { bloom: 0.4 }; }
function sidePull(tt, t) { camSurf(300, 0.8, t, { hand: 4 }); sky(); farSea(); sand(-760); layer(1, 1); const x = lerp(520, 40, ease(tt / 2.2)); c.save(); c.translate(x, SURF + 36); c.rotate(-0.12); stick(0, 0, Object.assign({ t, dir: -1, walk: t * 8, arms: 'up', face: 'calm', lean: 0.5, amp: 0.4 }, COL)); c.restore(); water(t, 0.82); foamStreaks(t, 1, 0.6); return { bloom: 0.4 }; }
function wavesIn(tt, t) { const x = lerp(-120, -500, ease(tt / 2.4)); camSurf(x + 200, 0.8, t, { hand: 4 }); sky(); farSea(); sand(-760); layer(1, 1); stick(x, SURF + 34, Object.assign({ t, dir: -1, walk: t * 7, arms: 'swing', face: 'tired', lean: 0.3, amp: 0.2 }, COL)); water(t, 0.82); foamStreaks(t, -1.2, 0.8); for (let i = 0; i < 6; i++) { const k = (t * 0.5 + i / 6) % 1; layer(1, 1); c.strokeStyle = `rgba(255,255,255,${0.6 * Math.sin(Math.PI * k)})`; c.lineWidth = 7; c.beginPath(); c.arc(x + 600 - k * 800, SURF + 120, 80, Math.PI, 0); c.stroke(); } return { bloom: 0.4 }; }
function shallows(tt, t, o = {}) { const x = lerp(-420, -620, ease(tt / 2.4)); camAt(x + 80, -110, o.z || 1.1, t, { hand: 4 }); sky(); farSea(); sand(-900); layer(1, 1); stick(x, 0, Object.assign({ t, dir: -1, walk: t * 5, arms: 'swing', face: o.face || 'tired', lean: 0.2, amp: 0.6 }, COL)); water(t, 0.7, -52); foamStreaks(t, -1, 0.7); return { bloom: 0.4 }; }
function endShot(tt, t) { camAt(-740, -230, 0.8, t, { hand: 3 }); sky(); farSea(); sand(-900); layer(1, 1); stick(-1020, -150, Object.assign({ t, dir: 1, face: 'relief', arms: 'up', amp: 0 }, COL)); water(t, 0.8, -52); glow(540, 120, 500, '255,240,200', 0.25); return { bloom: 0.6 }; }

// ---------- HUD ----------
const DIST = [[0, 20], [P(2), 20], [P(4), 55], [P(7), 70], [P(11), 90], [P(17), 90], [P(19), 40], [P(22), 0], [61, 0]];
const ENER = [[0, 100], [P(3), 100], [P(7), 30], [P(9), 30], [P(11), 55], [P(17), 50], [P(21), 20], [P(22), 20], [P(24), 80], [61, 100]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  const m = t < P(2) ? 0 : pw(t, [[P(2), 0], [P(20), 10], [P(22), 10], [61, 10]]); $('tc').textContent = `T+${String(Math.floor(m)).padStart(2, '0')}:00 MIN`;
  const d = pw(t, DIST), e = pw(t, ENER), inRip = t > P(2) && t < P(17);
  $('data').innerHTML = `<span class="${inRip ? 'crit' : ''}">CURRENT  ${inRip ? ' 2.4 M/S ⚠' : '    0 M/S'}</span><br>SHORE    ${String(Math.round(d)).padStart(5)} M<br><span class="${e < 40 ? 'crit' : ''}">ENERGY   ${String(Math.round(e)).padStart(5)} %</span>`;
}
const CHAPS = [[P(1), 'RIP', 'IT PULLS'], [P(9), 'FLOAT', 'STAY CALM'], [P(14), 'SIDEWAYS', 'ESCAPE'], [P(20), 'MIN 10', 'SAFE']];
const BADGES = [[1.0, P(1), 'r', '[!] RIP CURRENT'], [P(3), P(5), 'r', "[!] DON'T SWIM BACK"], [P(5), P(7), 'r', '[!] 8 FT/S · TOO FAST'], [P(9), P(12), 'g', '[✓] FLOAT ON YOUR BACK'],
  [P(14), P(16), 'g', '[✓] SWIM PARALLEL'], [P(16), P(17), 'a', '[!] WAVE FOR HELP'], [P(18), P(20), 'g', '[✓] ANGLE TO SHORE'], [P(22), P(24), 'g', '[✓] SAFE']];
const PUNCH = [P(1), P(4), P(7), P(9), P(14), P(18), P(22)];

// ================= montage =================
function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => fx = hook(tt, t)],
    [P(1), tt => fx = drag(tt, t, { x0: 100 })],
    [P(2), tt => fx = drag(tt + 1.5, t, { g: 0.3 })],
    [P(3), tt => fx = faceShot(tt, t, { face: 'scared', sweat: 1 })],
    [P(4), tt => { fx = swimBack(tt, t); red = 0.45 * clamp(1 - tt / 1); }],
    [P(5), tt => fx = top(tt, t, { upto: clamp(tt / 3.5) * 1, bad: 1, badSwim: 1, dot: 1 })],
    [P(6), tt => fx = tire(tt, t)],
    [P(7), tt => fx = sink(tt, t)],
    [P(8), tt => fx = heart(tt, t)],
    [P(9), tt => fx = floatShot(tt, t, { cx: 80 })],
    [P(10), tt => fx = floatShot(tt, t, { cx: 150, drift: 1, z: 0.8 })],
    [P(11), tt => fx = faceShot(tt, t, { face: 'calm', n: 0 })],
    [P(12), tt => fx = top(tt, t, { pulse: 1, dot: 1, upto: 0.2 })],
    [P(13), tt => fx = top(tt, t, { pulse: 1, width: clamp(tt / 1.2), dot: 1, upto: 0.9 })],
    [P(14), tt => fx = top(tt, t, { upto: 1 + clamp(tt / 3.2) * 1, dot: 1 })],
    [P(15), tt => fx = sidePull(tt, t)],
    [P(16), tt => fx = waveArm(tt, t)],
    [P(17), tt => fx = top(tt, t, { upto: 2, dot: 1 })],
    [P(18), tt => fx = top(tt, t, { upto: 2 + clamp(tt / 3.2), dot: 1 })],
    [P(19), tt => fx = wavesIn(tt, t)],
    [P(20), tt => fx = wavesIn(tt + 2, t)],
    [P(21), tt => fx = shallows(tt, t, { z: 1.5 })],
    [P(22), tt => fx = shallows(tt + 1, t, { z: 1.9, face: 'relief' })],
    [P(23), tt => fx = endShot(tt, t)],
    [P(24), tt => { fx = endShot(tt + 1, t); end = clamp(tt / 0.3); dark = 0.45; }],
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
