import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('space_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(['EXPLODE', 'CLOCK', 'PRESSURE', 'BREATHE', 'HOLD', 'TEAR', 'BOIL', 'OXYGEN', 'SECONDS', 'CONSCIOUSNESS', 'MINUTE', 'DARKNESS', 'FOURTEEN', 'SURVIVED', 'FREEZE']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
function space(t, o = {}) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#000208'); g.addColorStop(1, '#050b1c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 220; i++) { c.globalAlpha = (0.25 + 0.75 * hash(i + 3)) * (0.7 + 0.3 * Math.sin(t * 2 + i)); c.fillStyle = '#e6eeff'; const s = hash(i + 9) > 0.93 ? 4 : 2; c.fillRect(((hash(i) * W * 1.4 - cam.x * 0.05 + W * 2) % W), ((hash(i + 50) * H * 1.2 - cam.y * 0.05 + H * 2) % H), s, s); } c.globalAlpha = 1;
  const ey = 1500 - (o.earth ?? 0) * 60; glow(540, ey, 1300, '90,160,255', 0.28); c.fillStyle = '#0a2a5a'; c.beginPath(); c.arc(540, ey + 1300, 1350, 0, 7); c.fill(); c.strokeStyle = 'rgba(140,200,255,.9)'; c.lineWidth = 8; c.beginPath(); c.arc(540, ey + 1300, 1350, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) c.fillRect(((hash(i + 70) * 1400 + t * 6) % 1400) - 150, ey + 30 + hash(i) * 120, 220, 10);
  if (o.sun) glow(900, 260, 420, '255,230,170', 0.5 * o.sun); }
function hatch(x, y, open) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 230, y - 520, 460, 1040); c.fillStyle = '#7a8594'; c.fillRect(x - 220, y - 510, 440, 1020); c.fillStyle = INK; c.fillRect(x - 130, y - 300, 260, 560); c.fillStyle = open ? '#fff3c8' : '#aab4c2'; c.fillRect(x - 122, y - 292, 244, 544); if (open) glow(x, y - 20, 500, '255,235,180', 0.45); c.fillStyle = '#c63a2c'; c.fillRect(x - 210, y - 500, 420, 24); }
function man(x, y, rot, t, o = {}) { layer(1, 1); c.save(); c.translate(x, y); c.rotate(rot); if (o.sc) c.scale(o.sc, o.sc); stick(0, 150, Object.assign({ t, dir: o.dir || 1, face: 'calm', arms: 'hang' }, COL, o.so || {})); if (o.puff) { for (let i = 0; i < 9; i++) { const q = (t * 1.2 + i / 9) % 1; c.fillStyle = `rgba(235,245,255,${0.8 * (1 - q)})`; c.beginPath(); c.arc(30 + q * 190 + Math.sin(i) * 12, -125 - q * 40 + Math.sin(i * 3 + t * 4) * 18, 8 + q * 20, 0, 7); c.fill(); } } if (o.bub) { for (let i = 0; i < 12; i++) { const q = (t * 1.6 + i / 12) % 1; c.strokeStyle = `rgba(200,235,255,${0.9 * (1 - q)})`; c.lineWidth = 4; c.beginPath(); c.arc(34 + Math.sin(i * 5 + t * 6) * 16, -120 - q * 110, 5 + 9 * hash(i + 2) * q, 0, 7); c.stroke(); } } c.restore(); }
function scene(tt, t, o = {}) { camAt(o.cx ?? 0, o.cy ?? 0, o.z ?? 0.8, t, { hand: o.hand ?? 7 }); space(t, o); if (o.hatch !== undefined) hatch(o.hatch, o.hy ?? 0, 1);
  if (o.man !== false) man(o.mx ?? 0, o.my ?? 0, (o.rot ?? 0) + (o.spin ? t * o.spin : 0) + Math.sin(t * 0.6) * 0.08, t, { puff: o.puff, bub: o.bub, sc: o.sc, so: { face: o.face, arms: o.arms, sweat: o.sweat } });
  if (o.rescue) { const k = ease(o.rescue); layer(1, 1); const rx = lerp(o.hatch ?? -700, (o.mx ?? 0) - 230, k); c.save(); c.translate(rx, (o.my ?? 0) - 10); c.rotate(-1.52); stick(0, 150, Object.assign({ t, face: 'scared', arms: 'reach' }, { col: '#ffcf6b', back: '#b08a34', cap: '#2f6fd8' })); c.restore(); }
  return { bloom: 0.35, glitch: 0, vig: o.vig }; }
function card(tt, t, a, b, sub) { screen(); c.fillStyle = '#050b18'; c.fillRect(0, 0, W, H); const k = ease(tt / 0.6); c.textAlign = 'center'; c.fillStyle = '#e9f0f7'; c.font = '54px IE'; c.fillText(a, 540, 640); c.fillStyle = '#ffd04a'; c.font = `${Math.round(190 * (0.8 + 0.2 * k))}px IB`; c.fillText(b, 540, 920); c.fillStyle = 'rgba(232,238,240,.8)'; c.font = '34px MO'; sub.forEach((s, i) => c.fillText(s, 540, 1050 + i * 54)); return { bloom: 0.3, vig: 0.7 }; }
const PRESS = [[0, 101], [P(1), 101], [P(4) - 0.2, 101], [P(4) + 1.2, 0], [70, 0]];
const OX = [[0, 21], [P(4), 21], [P(12), 15], [P(14), 6], [P(15), 0], [P(18), 0], [P(18) + 1, 21], [80, 21]];
function hud(t) { const crit = t > P(5);
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; const el = Math.max(0, t < P(3) ? 0 : t - P(3)); $('tc').textContent = `T+${String(Math.floor(Math.min(el, 40))).padStart(2, '0')} SEC`;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${crit ? 'VACUUM  ⚠' : 'AIRLOCK   '}</span><br>PRESSURE ${pw(t, PRESS).toFixed(0).padStart(3)} kPa<br><span class="${pw(t, OX) < 12 ? 'crit' : ''}">BLOOD O₂ ${pw(t, OX).toFixed(0).padStart(3)} %</span>`; }
const CHAPS = [[P(3), 'T + 0', 'THE CLOCK STARTS'], [P(7), '+ 5 SEC', 'TONGUE BOILS'], [P(14), '+ 10 SEC', 'BLACKOUT'], [P(17), '14 SECONDS', 'REAL CASE']];
const BADGES = [[1.0, P(1), 'r', '[!] NO SUIT'], [P(1), P(3), 'g', '[✓] YOU WON\'T EXPLODE'], [P(4), P(5), 'r', '[!] ~ZERO PRESSURE'], [P(5), P(6), 'g', '[✓] BREATHE OUT'], [P(6), P(7), 'r', '[✗] NEVER HOLD YOUR BREATH'], [P(9), P(10), 'a', 'SWELLS · DOESN\'T BURST'], [P(10), P(12), 'g', '[✓] NOT INSTANT FREEZE'], [P(12), P(14), 'r', '[!] OXYGEN RUNS OUT'], [P(14), P(15), 'r', '[!] BLACKOUT ~10 SEC'], [P(15), P(16), 'a', 'RESCUE < 1 MIN'], [P(18), P(19), 'g', '[✓] HE SURVIVED']];
const PUNCH = [P(1), P(3), P(5), P(7), P(9), P(12), P(14), P(15), P(17), P(19)];
function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => { fx = scene(tt, t, { hatch: -520, mx: 60 + tt * 60, my: -140, cx: 20, z: 1.35 - tt * 0.1, face: 'scared', arms: 'up', spin: 0.8, earth: 0, sun: 1, hand: 14 }); red = 0.2; }],
    [1.3, tt => { fx = scene(tt, t, { hatch: -900, mx: 200 + tt * 50, my: -40, cx: 100, z: 0.6, face: 'scared', arms: 'up', spin: 1.0, earth: 0, hand: 10 }); red = 0.12; }],
    [P(1), tt => fx = scene(tt, t, { hatch: -900, mx: 120, my: -80, cx: -100, z: 0.65, face: 'calm', arms: 'hang', spin: 0.15 })],
    [P(2), tt => fx = scene(tt, t, { hatch: -1100, mx: 200, my: -60, cx: 200, z: 1.9, face: 'calm', hand: 4, sun: 1 })],
    [P(3), tt => fx = scene(tt, t, { hatch: -1000, mx: 260, my: -60, cx: 20, z: 0.55, face: 'scared', spin: 0.25, hand: 10 })],
    [P(4), tt => fx = scene(tt, t, { mx: 0, my: 0, cx: 0, z: 0.7 + tt * 0.03, face: 'scared', arms: 'up', spin: 0.3 })],
    [P(5), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 40, cy: -120, z: 2.0, face: 'pain', puff: 1, hand: 12 }); red = 0.15; }],
    [P(6), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -60, z: 1.3, face: 'pain', arms: 'up', sweat: 1, hand: 20 }); red = 0.4; }],
    [P(7), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 30, cy: -125, z: 2.4, face: 'pain', bub: 1, hand: 16 }); red = 0.3; }],
    [P(8), tt => fx = card(tt, t, 'ARMSTRONG LIMIT', '37 °C', ['BELOW ~6 kPa, WATER BOILS', 'AT BODY TEMPERATURE'])],
    [P(9), tt => fx = scene(tt, t, { mx: 0, my: 0, cx: 0, z: 1.0, face: 'tired', sc: 1.05 + 0.04 * Math.sin(t * 5), spin: 0.2 })],
    [P(10), tt => fx = scene(tt, t, { mx: 0, my: 0, cx: 0, z: 0.9, face: 'calm', sun: 1, spin: 0.2 })],
    [P(11), tt => fx = scene(tt, t, { mx: 0, my: 0, cx: 100, z: 1.3, face: 'calm', sun: 1, hand: 3 })],
    [P(12), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -100, z: 1.8, face: 'tired', hand: 12 }); red = 0.25; }],
    [P(13), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -140, z: 2.3, face: 'tired', hand: 6, vig: 0.97 }); dark = 0.15; red = 0.2; }],
    [P(14), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -100, z: 1.4 - tt * 0.1, face: 'tired', rot: tt * 0.08, hand: 4, vig: 0.97 }); dark = 0.15 + 0.5 * clamp(tt / 4); }],
    [P(15), tt => { fx = scene(tt, t, { hatch: -1000, mx: 200, my: 0, cx: -250, z: 0.55, face: 'tired', rescue: tt / 3.2, spin: 0.1 }); dark = 0.3; }],
    [P(16), tt => fx = card(tt, t, 'NASA TEST · 1966', 'SUIT LEAK', ['PRESSURE LOST IN A VACUUM CHAMBER'])],
    [P(17), tt => fx = card(tt, t, 'HE STAYED AWARE FOR', '14 sec', ['THE LAST THING HE FELT:', 'WATER BOILING ON HIS TONGUE'])],
    [P(18), tt => { fx = scene(tt, t, { hatch: -300, mx: 120, my: 0, cx: -80, z: 0.9, face: 'relief', rescue: 1, rot: 0, arms: 'hang' }); dark = 0.3 * (1 - clamp(tt / 2)); }],
    [P(19), tt => { fx = scene(tt, t, { hatch: -400, mx: 120, my: 0, cx: -120, z: 0.8, face: 'relief', sun: 1 }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(21), tt => { fx = scene(tt, t, { hatch: -600, mx: -300 + tt * 140, my: -60, cx: -150, z: 1.1, face: 'scared', arms: 'up', spin: 0.5 }); red = 0.18; }],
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
