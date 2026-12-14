import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('ice_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(['ICE', 'DON\'T', 'PANIC', 'DROWN', 'COLD', 'SHOCK', 'CALM', 'FLAT', 'CRAWL', 'ROLL', 'STAND', 'NEVER', 'WEAK', 'LOW', 'BREATHING', 'SHELTER']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
const GY = -90, HX = 700, TH = 46, WL = GY + TH;
function sky(n, t) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#0a1226', '#3a4a70', n)); g.addColorStop(0.55, mixc('#1c2c4a', '#7a8aa0', n)); g.addColorStop(1, mixc('#2a3e5a', '#a8b8c8', n)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.globalAlpha = (0.3 + 0.7 * hash(i + 3)) * (1 - n); c.fillStyle = '#dfe8ff'; c.fillRect(hash(i) * W, hash(i + 50) * 700, 3, 3); } c.globalAlpha = 1;
  glow(840, 300, 280, '190,215,255', 0.25 * (1 - n)); c.fillStyle = '#e8eef8'; c.globalAlpha = 1 - n * 0.6; c.beginPath(); c.arc(840, 300, 54, 0, 7); c.fill(); c.globalAlpha = 1; }
function pines(n) { layer(0.45, 0.6); c.fillStyle = mixc('#060c14', '#1a2432', n); for (let i = -8; i < 9; i++) { const h = 260 + hash(i + 7) * 260, x = i * 230; c.beginPath(); c.moveTo(x - 90, GY - 60); c.lineTo(x, GY - 60 - h); c.lineTo(x + 90, GY - 60); c.fill(); c.beginPath(); c.moveTo(x - 70, GY - 60 - h * 0.45); c.lineTo(x, GY - 60 - h * 1.1); c.lineTo(x + 70, GY - 60 - h * 0.45); c.fill(); } }
function lake(t, o = {}) { layer(1, 1); const x0 = cam.x - 2600, x1 = cam.x + 2600, hw = (o.hole === undefined ? 1 : o.hole) * 130;
  c.fillStyle = '#071c2e'; c.fillRect(x0, WL, x1 - x0, 3000);
  c.fillStyle = 'rgba(80,140,180,.25)'; for (let i = 0; i < 14; i++) c.fillRect(x0 + hash(i) * (x1 - x0), WL + 40 + hash(i + 4) * 500, 160, 6);
  const slab = (a, b) => { c.fillStyle = INK; c.fillRect(a - 6, GY - 6, b - a + 12, TH + 12); c.fillStyle = '#c4e3f0'; c.fillRect(a, GY, b - a, TH); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(a, GY, b - a, 8); };
  if (hw > 2) { slab(x0, HX - hw); slab(HX + hw, x1); } else slab(x0, x1);
  // cracks
  const ck = o.crack || 0; if (ck > 0) { c.strokeStyle = INK; c.lineWidth = 5; for (let j = 0; j < 7; j++) { const bx = (o.cx0 ?? HX) + (hash(j) - 0.5) * 520 * ck; c.beginPath(); c.moveTo(bx, GY + 3); let px = bx, py = GY + 3; for (let i = 0; i < 5; i++) { px += (hash(j * 9 + i) - 0.5) * 70; py += 8; c.lineTo(px, py); } c.stroke(); } c.lineWidth = 4; for (let j = 0; j < 5; j++) { c.beginPath(); c.moveTo((o.cx0 ?? HX) - 300 * ck + j * 140 * ck, GY - 2); c.lineTo((o.cx0 ?? HX) - 260 * ck + j * 140 * ck + 60, GY - 2 + 6); c.stroke(); } }
  if (o.trail) { c.fillStyle = '#6bffa8'; c.shadowColor = '#6bffa8'; c.shadowBlur = 20; for (let i = 0; i < 14; i++) { c.globalAlpha = 0.55 + 0.4 * Math.sin(t * 5 - i); c.beginPath(); c.ellipse(-620 + i * 78, GY - 6, 22, 7, 0, 0, 7); c.fill(); } c.globalAlpha = 1; c.shadowBlur = 0; }
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, WL + 3); c.lineTo(x1, WL + 3); c.stroke(); }
function cabin(x) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 170, GY - 250, 340, 250); c.fillStyle = '#5a3a24'; c.fillRect(x - 160, GY - 240, 320, 240); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 210, GY - 240); c.lineTo(x, GY - 380); c.lineTo(x + 210, GY - 240); c.fill(); c.fillStyle = '#ffcf7a'; c.fillRect(x - 40, GY - 190, 80, 90); glow(x, GY - 150, 420, '255,190,100', 0.35); }
function water(o = {}) { layer(1, 1); const x0 = cam.x - 2600, x1 = cam.x + 2600; c.fillStyle = 'rgba(7,40,66,.8)'; c.fillRect(x0, WL + 2, x1 - x0, 3000); }
function steam(x, y, t, k = 1) { if (k <= 0) return; for (let i = 0; i < 5; i++) { const q = (t * 0.9 + i * 0.2) % 1; c.fillStyle = `rgba(230,240,250,${0.55 * (1 - q) * k})`; c.beginPath(); c.arc(x + 40 + q * 70, y - q * 60, 10 + q * 22, 0, 7); c.fill(); } }
function splash(x, t0, t) { const d = t - t0; if (d < 0 || d > 1.4) return; layer(1, 1); for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (hash(i) - 0.5) * 1.8, v = 520 + hash(i + 8) * 480; const px = x + Math.cos(a) * v * d, py = WL - 20 + Math.sin(a) * v * d + 900 * d * d; c.fillStyle = 'rgba(210,235,255,.9)'; c.beginPath(); c.arc(px, py, 9 - d * 4, 0, 7); c.fill(); } }
const man = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: 1, face: 'calm', arms: 'hang' }, COL, o));
// o : mx, mode 'stand'|'walk'|'water'|'fall'|'lie'
function scene(tt, t, o = {}) {
  camAt(o.cx ?? 400, o.cy ?? GY - 220, o.z ?? 0.7, t, { hand: o.hand ?? 6 }); sky(o.n || 0, t); pines(o.n || 0);
  if (o.cabin !== undefined) { layer(1, 1); cabin(o.cabin); }
  lake(t, { hole: o.hole, crack: o.crack, trail: o.trail, cx0: o.cx0 });
  layer(1, 1); const mx = o.mx ?? 400, m = o.mode || 'stand';
  if (m === 'stand') man(mx, GY + 4, t, { face: o.face, arms: o.arms, sweat: o.sweat, dir: o.dir || 1, crouch: o.crouch || 0, lean: o.lean || 0 });
  else if (m === 'walk') man(mx, GY + 4, t, { face: o.face, walk: t * 8, arms: 'swing', amp: 1, dir: o.dir || 1, lean: o.lean || 0, sweat: o.sweat });
  else if (m === 'fall') { const k = clamp(o.k); const y = GY + 4 + ease(k) * 190; man(mx, y, t, { face: 'scared', arms: 'up', dir: 1 }); }
  else if (m === 'water') { man(mx, WL + 150 + (o.sink || 0), t, { face: o.face || 'scared', arms: o.arms || 'up', sweat: o.sweat, walk: o.kick ? t * 16 : undefined, amp: o.kick ? 1 : 0, dir: o.dir || 1 }); steam(mx, GY - 120, t, o.steam ?? 1); }
  else if (m === 'lie') { c.save(); c.translate(mx, GY - 6); c.rotate(o.rot ?? -1.52); stick(0, 0, Object.assign({ t, dir: 1, face: o.face || 'tired', arms: o.arms || 'reach', walk: o.walk, amp: o.walk !== undefined ? 0.6 : 0 }, COL)); c.restore(); }
  if (m === 'water' || o.wet) water();
  if (o.splash !== undefined) splash(HX, o.splash, t);
  return { bloom: 0.35, glitch: 0 }; }
function card(tt, t) { screen(); c.fillStyle = '#0a1520'; c.fillRect(0, 0, W, H); const k = ease(tt / 1.2); c.fillStyle = '#e9f0f7'; c.font = '48px IE'; c.textAlign = 'center'; c.fillText('THE 1 · 10 · 1 RULE', 540, 470);
  const bars = [[220, '1 MIN', 'COLD SHOCK', 300, '#ff6a50'], [540, '10 MIN', 'USE YOUR ARMS', 560, '#ffd04a'], [860, '1 HOUR', 'HYPOTHERMIA', 760, '#8fd6ff']]; const base = 1170;
  for (const [x, lab, sub, hh, col] of bars) { const h = hh * k; c.fillStyle = INK; c.fillRect(x - 105, base - h - 5, 210, h + 10); c.fillStyle = col; c.fillRect(x - 100, base - h, 200, h); c.fillStyle = '#fff'; c.font = '46px IE'; c.fillText(lab, x, base + 52); c.font = '26px MO'; c.fillStyle = 'rgba(232,238,240,.75)'; c.fillText(sub, x, base + 92); }
  return { bloom: 0.3, vig: 0.7 }; }
const RISK = [[0, 8], [P(1), 30], [P(2), 70], [P(4), 90], [P(6), 95], [P(8), 60], [P(13), 40], [P(17), 20], [P(21), 6], [61, 5]];
const TEMP = [[0, 12], [P(1), 12], [P(2), 1], [P(21), 1], [P(21) + 2, 20], [61, 20]];
function hud(t) { const r = pw(t, RISK), crit = r > 60;
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(pw(t, [[P(1), 0], [P(19), 10], [61, 10]]))).padStart(2, '0')}:00 MIN`;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${crit ? 'DANGER  ⚠' : 'SAFE      '}</span><br>WATER ${pw(t, TEMP).toFixed(0).padStart(3)} °C<br><span class="${crit ? 'crit' : ''}">RISK  ${String(Math.round(r)).padStart(5)} %</span>`; }
const CHAPS = [[P(1), 'BREAK', 'THIN ICE'], [P(4), 'DON\'T CLIMB', 'NOT YET'], [P(7), 'WHAT WORKS', 'STAY CALM'], [P(21), 'SURVIVED', 'SHELTER']];
const BADGES = [[1.0, P(1), 'r', '[!] THIN ICE'], [P(1), P(3), 'r', '[!] WATER ~0 °C'], [P(3), P(5), 'r', '[!] DON\'T CLIMB OUT FAST'], [P(5), P(7), 'r', '[!] COLD SHOCK 1 MIN'], [P(8), P(9), 'g', '[✓] SLOW BREATHING'], [P(9), P(11), 'g', '[✓] TURN BACK TO YOUR PATH'], [P(11), P(12), 'g', '[✓] ARMS FLAT ON ICE'], [P(12), P(13), 'g', '[✓] KICK LEGS FLAT'], [P(13), P(14), 'g', '[✓] CHEST OUT'], [P(14), P(15), 'r', "[✗] DON'T STAND"], [P(15), P(16), 'g', '[✓] ROLL AWAY'], [P(16), P(18), 'g', '[✓] CRAWL BACK  ·  STAY LOW'], [P(18), P(19), 'r', '[✗] NEVER STAND ON WEAK ICE'], [P(20), P(22), 'g', '[✓] SHELTER']];
const PUNCH = [P(1), P(2), P(4), P(5), P(7), P(13), P(14), P(18), P(21)];

function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => fx = scene(tt, t, { mode: 'walk', mx: 260 + tt * 70, cx: 560, z: 0.62, crack: 0.8 + 0.2 * Math.sin(t * 9), face: 'scared' })],
    [P(1), tt => { fx = scene(tt, t, { mode: 'fall', k: tt / 0.7, mx: HX, hole: clamp(tt / 0.3), crack: 1, cx: 620, z: 0.9, splash: P(1) + 0.55 }); red = 0.25 * clamp(1 - tt); }],
    [P(2), tt => { fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY - 120, z: 1.9, face: 'scared', sweat: 1, arms: 'up', hand: 14, wet: 1 }); red = 0.15; }],
    [P(3), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX - 300, cy: GY - 160, z: 1.0, face: 'scared', arms: 'reach', dir: 1, kick: 1 })],
    [P(4), tt => { fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY - 140, z: 2.3, face: 'pain', sweat: 1, hand: 20 }); red = 0.4; }],
    [P(5), tt => { fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY - 130, z: 2.0, face: 'pain', sweat: 1, hand: 26, steam: 1.5 }); red = 0.3; }],
    [P(6), tt => { fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY - 20, z: 0.9, face: 'scared', kick: 1, sink: 20 + tt * 25, hand: 22 }); red = 0.45; dark = 0.1; }],
    [P(7), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY - 140, z: 1.1, face: 'calm', arms: 'hang' })],
    [P(8), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY - 140, z: 2.2, face: 'calm', arms: 'hang', steam: 1, hand: 3 })],
    [P(9), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX - 400, cy: GY - 170, z: 1.0, face: 'calm', arms: 'reach', dir: -1, trail: 1 })],
    [P(10), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: 80, cy: GY - 120, z: 0.55, face: 'calm', arms: 'reach', dir: -1, trail: 1 })],
    [P(11), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX - 120, cy: GY - 120, z: 1.7, face: 'calm', arms: 'reach', dir: -1 })],
    [P(12), tt => fx = scene(tt, t, { mode: 'water', mx: HX, hole: 1, cx: HX, cy: GY + 60, z: 1.5, face: 'calm', arms: 'reach', dir: -1, kick: 1, hand: 10 })],
    [P(13), tt => fx = scene(tt, t, { mode: 'lie', mx: HX - 150 - tt * 90, hole: 1, cx: HX - 220, cy: GY - 140, z: 1.3, face: 'tired', arms: 'reach', wet: 0 })],
    [P(14), tt => { fx = scene(tt, t, { mode: 'stand', mx: HX - 330, hole: 1, cx: HX - 250, cy: GY - 200, z: 1.0, face: 'scared', crack: 1, cx0: HX - 330, hand: 18, dir: 1, arms: 'up' }); red = 0.4; }],
    [P(15), tt => fx = scene(tt, t, { mode: 'lie', mx: HX - 330 - tt * 120, rot: -1.52 + Math.sin(tt * 5) * 0.3, hole: 1, cx: HX - 400, cy: GY - 150, z: 1.1, face: 'tired' })],
    [P(16), tt => fx = scene(tt, t, { mode: 'lie', mx: HX - 450 - tt * 110, walk: t * 5, hole: 1, cx: HX - 520 - tt * 110, cy: GY - 150, z: 1.2, face: 'tired', trail: 1 })],
    [P(17), tt => fx = scene(tt, t, { mode: 'lie', mx: 0 - tt * 60, walk: t * 5, hole: 1, cx: 200, cy: GY - 260, z: 0.5, face: 'calm', trail: 1 })],
    [P(18), tt => { fx = scene(tt, t, { mode: 'stand', mx: 300, hole: 1, cx: 300, cy: GY - 230, z: 1.2, face: 'scared', crack: 1, cx0: 300, hand: 22, arms: 'up' }); red = 0.45; }],
    [P(19), tt => fx = card(tt, t)],
    [P(20), tt => fx = scene(tt, t, { mode: 'walk', mx: -300 - tt * 160, dir: -1, hole: 1, cabin: -1000, cx: -450 - tt * 160, z: 0.75, face: 'tired', n: 0.2 })],
    [P(21), tt => fx = scene(tt, t, { mode: 'stand', mx: -760, dir: -1, hole: 1, cabin: -1000, cx: -780, cy: GY - 190, z: 1.5, face: 'relief', arms: 'up', n: 0.6 })],
    [P(22), tt => { fx = scene(tt, t, { mode: 'stand', mx: -760, dir: -1, hole: 1, cabin: -1000, cx: -800, z: 0.9, face: 'relief', n: 0.6 }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(24), tt => fx = scene(tt, t, { mode: 'walk', mx: 260, cx: 560, z: 0.62, crack: 0.8 + 0.2 * Math.sin(t * 9), face: 'scared' })],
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
