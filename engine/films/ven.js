import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('ven_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(['VENUS', 'MINUTE', 'HEAT', 'PRESSURE', 'LEAD', 'OCEAN', 'OXYGEN', 'ACID', 'SECONDS', 'VENERA', 'SILENCE', 'CLOUDS', 'SURVIVE', 'DEGREES']), { 2: '#ffb36b', 3: '#ffb36b' });
const COL = { col: '#f2e6d8', back: '#9a8a7a', cap: '#d6402f' };
function venus(t, o = {}) { screen(); const hz = o.clouds ? 1 : 0; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, hz ? '#d8c27a' : '#3a1204'); g.addColorStop(0.55, hz ? '#e6d49a' : '#a8501a'); g.addColorStop(1, hz ? '#f0e2b4' : '#d88a3a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) { c.globalAlpha = 0.18; c.fillStyle = hz ? '#fff5d0' : '#ffb868'; const y = 150 + i * 120 + Math.sin(t * 0.3 + i) * 20; c.fillRect(0, y, W, 50 + hash(i) * 40); } c.globalAlpha = 1;
  glow(540, 560, 900, hz ? '255,250,210' : '255,160,60', 0.35);
  if (!hz) { c.fillStyle = '#1a0c06'; c.beginPath(); c.moveTo(0, 1180); for (let x = 0; x <= W; x += 60) c.lineTo(x, 1130 + hash(x * 0.1 + 3) * 90 + Math.sin(x * 0.01) * 30); c.lineTo(W, H); c.lineTo(0, H); c.fill(); c.fillStyle = '#2a1408'; c.fillRect(0, 1240, W, H); c.fillStyle = 'rgba(255,120,30,.12)'; c.fillRect(0, 1240, W, 40);
    for (let i = 0; i < 14; i++) { c.fillStyle = 'rgba(255,140,40,.25)'; c.fillRect(hash(i) * W, 1250 + hash(i + 4) * 500, 90 + hash(i + 2) * 120, 6); } }
  else { c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 7; i++) c.fillRect(((hash(i + 70) * 1400 + t * 18) % 1400) - 150, 1300 + hash(i) * 400, 380, 26); } }
function lander(x, y) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 230, y - 420, 460, 840); c.fillStyle = '#8a8f98'; c.fillRect(x - 220, y - 410, 440, 820); c.fillStyle = INK; c.fillRect(x - 120, y - 250, 240, 520); c.fillStyle = '#1e2a36'; c.fillRect(x - 112, y - 242, 224, 504); c.fillStyle = '#c63a2c'; c.fillRect(x - 210, y - 400, 420, 22); }
function man(x, y, rot, t, o = {}) { layer(1, 1); c.save(); c.translate(x, y); c.rotate(rot); if (o.sc) c.scale(o.sc, o.sc); stick(0, 150, Object.assign({ t, dir: o.dir || 1, face: 'calm', arms: 'hang' }, COL, o.so || {})); if (o.heat) { for (let i = 0; i < 10; i++) { const q = (t * 0.9 + i / 10) % 1; c.fillStyle = `rgba(255,${120 + i * 8},40,${0.7 * (1 - q)})`; c.beginPath(); c.arc(Math.sin(i * 7 + t * 5) * 70, -40 - q * 300, 6 + q * 18, 0, 7); c.fill(); } } c.restore(); }
function scene(tt, t, o = {}) { camAt(o.cx ?? 0, o.cy ?? 0, o.z ?? 0.8, t, { hand: o.hand ?? 7 }); venus(t, o); if (o.lander !== undefined) lander(o.lander, o.ly ?? 0);
  if (o.man !== false) man(o.mx ?? 0, o.my ?? 0, (o.rot ?? 0), t, { heat: o.heat, sc: o.sc, so: { face: o.face, arms: o.arms, sweat: o.sweat } });
  return { bloom: 0.4, glitch: 0, vig: o.vig }; }
function card(tt, t, a, b, sub) { screen(); c.fillStyle = '#12080a'; c.fillRect(0, 0, W, H); const k = ease(tt / 0.6); c.textAlign = 'center'; c.fillStyle = '#f2e6d8'; c.font = '54px IE'; c.fillText(a, 540, 640); c.fillStyle = '#ffb04a'; c.font = `${Math.round(190 * (0.8 + 0.2 * k))}px IB`; c.fillText(b, 540, 920); c.fillStyle = 'rgba(240,230,220,.8)'; c.font = '34px MO'; sub.forEach((s, i) => c.fillText(s, 540, 1050 + i * 54)); return { bloom: 0.3, vig: 0.7 }; }
const TEMP = [[0, 20], [P(2) - 0.2, 20], [P(2) + 3.5, 465], [P(14) - 0.01, 465], [P(14) + 0.5, 22], [P(15) + 3, 20], [90, 20]];
const PRES = [[0, 1], [P(4) - 0.2, 1], [P(4) + 3.5, 92], [P(14) - 0.01, 92], [P(14) + 0.5, 1], [90, 1]];
function hud(t) { const crit = t > P(2) && t < P(14);
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; const el = Math.max(0, t < P(1) ? 0 : t - P(1)); $('tc').textContent = `T+${String(Math.floor(Math.min(el, 59))).padStart(2, '0')} SEC`;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${t > P(14) ? 'CLOUD LAYER 50 km' : 'VENUS SURFACE'}</span><br><span class="${pw(t, TEMP) > 200 ? 'crit' : ''}">TEMP ${pw(t, TEMP).toFixed(0).padStart(3)} °C</span><br><span class="${pw(t, PRES) > 20 ? 'crit' : ''}">PRESSURE ${pw(t, PRES).toFixed(0).padStart(3)} atm</span>`; }
const CHAPS = [[P(2), 'T + 0', 'THE HEAT'], [P(4), '+ 20 SEC', 'THE PRESSURE'], [P(11), '1970', 'VENERA 7'], [P(14), 'ONE EXCEPTION', 'THE CLOUDS']];
const BADGES = [[1.0, P(1), 'r', '[!] VENUS SURFACE'], [P(2), P(3), 'r', '[!] 465 °C'], [P(3), P(4), 'r', '[✗] MELTS LEAD'], [P(4), P(5), 'r', '[!] 92× EARTH PRESSURE'], [P(5), P(6), 'a', '≈ 900 m UNDER THE SEA'], [P(6), P(7), 'r', '[✗] 96% CO₂ · NO OXYGEN'], [P(7), P(8), 'r', '[!] SULFURIC ACID CLOUDS'], [P(9), P(10), 'r', '[✗] SUIT FAILS IN SECONDS'], [P(14), P(15), 'g', '[✓] ONE SAFE ZONE'], [P(15), P(16), 'g', '[✓] 50 km UP ≈ EARTH'], [P(16), P(17), 'a', 'SEALED SUIT + OWN AIR']];
const PUNCH = [P(1), P(2), P(4), P(6), P(7), P(9), P(11), P(13), P(14), P(17)];
function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => { fx = scene(tt, t, { lander: -560, mx: 80 + tt * 20, my: 0, cx: 20, z: 1.5 - tt * 0.1, face: 'scared', arms: 'up', hand: 14, heat: 1 }); red = 0.25; }],
    [1.3, tt => { fx = scene(tt, t, { lander: -700, mx: 200, my: 0, cx: 120, z: 0.65, face: 'scared', arms: 'up', hand: 10, heat: 1 }); red = 0.15; }],
    [P(1), tt => fx = scene(tt, t, { lander: -700, mx: 120, my: 0, cx: -100, z: 0.7, face: 'calm' })],
    [P(2), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -80, z: 1.6, face: 'pain', heat: 1, hand: 12, sweat: 1 }); red = 0.35; }],
    [P(3), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -150, z: 2.4, face: 'pain', heat: 1, hand: 14, sweat: 1 }); red = 0.45; }],
    [P(4), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -20, z: 1.2 + tt * 0.05, face: 'pain', arms: 'up', sc: 1 - 0.04 * tt, heat: 1, hand: 18 }); red = 0.4; }],
    [P(5), tt => fx = card(tt, t, 'SAME PRESSURE AS', '900 m', ['UNDER THE OCEAN', 'ABOUT 92 ATMOSPHERES'])],
    [P(6), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 40, cy: -120, z: 2.0, face: 'tired', heat: 1, hand: 10 }); red = 0.3; }],
    [P(7), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -300, z: 0.8, face: 'scared', arms: 'up', hand: 12 }); red = 0.35; }],
    [P(8), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 100, cy: -80, z: 1.4, face: 'pain', rot: 0.06 + Math.sin(t * 3) * 0.04, heat: 1, hand: 16 }); red = 0.3; }],
    [P(9), tt => { fx = scene(tt, t, { mx: 0, my: 0, cx: 0, cy: -100, z: 2.1, face: 'pain', hand: 18, sweat: 1 }); red = 0.5; dark = 0.2 + 0.4 * clamp(tt / 2.5); }],
    [P(10), tt => { fx = scene(tt, t, { lander: -500, mx: 400, my: 0, cx: -50, z: 0.7, man: false, hand: 6 }); dark = 0.15; }],
    [P(11), tt => fx = card(tt, t, 'SOVIET PROBE · 1970', 'VENERA 7', ['FIRST SIGNAL FROM THE SURFACE'])],
    [P(12), tt => fx = card(tt, t, 'IT TRANSMITTED FOR', '23 min', ['THEN SILENCE'])],
    [P(13), tt => fx = card(tt, t, 'RECORD · VENERA 13', '127 min', ['TWO HOURS. THEN SILENCE.'])],
    [P(14), tt => { fx = scene(tt, t, { clouds: 1, mx: 0, my: 0, cx: 0, cy: -60, z: 0.9, face: 'relief', hand: 5 }); dark = 0.1 * (1 - clamp(tt / 1.5)); }],
    [P(15), tt => { fx = scene(tt, t, { clouds: 1, mx: 0, my: 0, cx: 80, cy: -100, z: 1.3, face: 'calm', hand: 4 }); }],
    [P(16), tt => { fx = scene(tt, t, { clouds: 1, mx: 0, my: 0, cx: 0, cy: -100, z: 1.8, face: 'calm', arms: 'hang', hand: 4 }); }],
    [P(17), tt => { fx = scene(tt, t, { clouds: 1, mx: 0, my: 0, cx: 0, cy: -100, z: 1.2, face: 'relief' }); end = clamp(tt / 0.3); dark = 0.45 * clamp(tt / 0.4); }],
    [P(19), tt => { fx = scene(tt, t, { lander: -600, mx: -300 + tt * 140, my: 0, cx: -150, z: 1.1, face: 'scared', arms: 'up', heat: 1 }); red = 0.18; }],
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
