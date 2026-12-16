import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('bee_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(['WATER', 'BEES', 'CHASE', 'RUN', 'COVER', 'INSIDE', 'STINGS', 'DEADLY', 'AFRICANIZED', 'METERS', 'FACE', 'SCRAPE', 'EMERGENCY']), { 0: '#ffd24a' });
const COL = { col: '#f2e6d8', back: '#9a8a7a' };
function sky(t, o) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.dusk ? '#1a1030' : '#2a1a3a'); g.addColorStop(0.5, '#c4602a'); g.addColorStop(1, '#f0a050'); c.fillStyle = g; c.fillRect(0, 0, W, H); glow(760, 520, 700, '255,190,90', 0.45); c.fillStyle = '#ffd98a'; c.beginPath(); c.arc(760, 520, 110, 0, 7); c.fill();
  c.fillStyle = '#2a1428'; c.beginPath(); c.moveTo(0, 1020); for (let x = 0; x <= W; x += 40) c.lineTo(x, 960 + hash(x * 0.05 + 2) * 110); c.lineTo(W, H); c.lineTo(0, H); c.fill(); }
function ground(t, o) { layer(1, 1); const off = (o.scroll || 0) * t; c.fillStyle = INK; c.fillRect(-3000, 150, 6000, 2000); c.fillStyle = '#1c2a1a'; c.fillRect(-3000, 156, 6000, 2000); c.fillStyle = '#26381f'; c.fillRect(-3000, 156, 6000, 26);
  c.strokeStyle = '#3c5a2a'; c.lineWidth = 6; for (let i = -40; i < 40; i++) { const x = ((i * 90 - off) % 3600) - 1800 + 1800; const xx = (((i * 90 - off) % 3600) + 3600) % 3600 - 1800; c.beginPath(); c.moveTo(xx, 170 + hash(i) * 40); c.lineTo(xx + 8, 140 + hash(i + 3) * 24); c.stroke(); } }
function tree(x, t, hive) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 46, -520, 92, 680); c.fillStyle = '#3a2618'; c.fillRect(x - 36, -520, 72, 676); c.fillStyle = INK; c.beginPath(); c.arc(x, -560, 260, 0, 7); c.fill(); c.fillStyle = '#1e3a22'; c.beginPath(); c.arc(x, -560, 248, 0, 7); c.fill(); if (hive) { c.fillStyle = INK; c.beginPath(); c.ellipse(x + 20, -330, 62, 90, 0, 0, 7); c.fill(); c.fillStyle = '#c99a3a'; c.beginPath(); c.ellipse(x + 20, -330, 54, 82, 0, 0, 7); c.fill(); c.fillStyle = '#7a5a1e'; for (let i = 0; i < 4; i++) c.fillRect(x - 24, -380 + i * 34, 90, 6); } }
function pond(x, t) { layer(1, 1); c.fillStyle = INK; c.beginPath(); c.ellipse(x, 190, 520, 78, 0, 0, 7); c.fill(); c.fillStyle = '#1f4a78'; c.beginPath(); c.ellipse(x, 190, 508, 68, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(190,230,255,.5)'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; c.beginPath(); c.ellipse(x - 60, 190, 80 + k * 300, 10 + k * 40, 0, 0, 7); c.globalAlpha = 1 - k; c.stroke(); c.globalAlpha = 1; } }
function house(x, door) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 330, -300, 660, 460); c.fillStyle = '#6a3a2e'; c.fillRect(x - 320, -290, 640, 440); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 380, -296); c.lineTo(x, -520); c.lineTo(x + 380, -296); c.fill(); c.fillStyle = '#3a2224'; c.beginPath(); c.moveTo(x - 360, -304); c.lineTo(x, -500); c.lineTo(x + 360, -304); c.fill(); c.fillStyle = INK; c.fillRect(x - 70, -60, 140, 216); c.fillStyle = door ? '#ffe9a0' : '#4a2a18'; c.fillRect(x - 60, -50, 120, 200); if (door) glow(x, 20, 360, '255,230,150', 0.45); c.fillStyle = '#ffd98a'; c.fillRect(x - 250, -200, 100, 90); c.fillRect(x + 150, -200, 100, 90); }
function car(x) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 280, -60, 560, 170); c.fillRect(x - 170, -170, 340, 120); c.fillStyle = '#2d6fd8'; c.fillRect(x - 270, -50, 540, 150); c.fillRect(x - 160, -160, 320, 120); c.fillStyle = '#9fd0f0'; c.fillRect(x - 140, -146, 130, 90); c.fillRect(x + 10, -146, 130, 90); for (const w of [-150, 150]) { c.fillStyle = INK; c.beginPath(); c.arc(x + w, 110, 54, 0, 7); c.fill(); c.fillStyle = '#4a5260'; c.beginPath(); c.arc(x + w, 110, 22, 0, 7); c.fill(); } }
function bees(cx, cy, n, r, t, o = {}) { layer(1, 1); for (let i = 0; i < n; i++) { const a = hash(i) * 6.28 + t * (2 + hash(i + 5) * 3) * (i % 2 ? 1 : -1), rr = r * (0.2 + 0.8 * hash(i + 9)) * (0.85 + 0.15 * Math.sin(t * 5 + i)); const x = cx + Math.cos(a) * rr * (o.sx || 1.2) + Math.sin(t * 9 + i) * 8, y = cy + Math.sin(a * 1.3) * rr * 0.7 + Math.cos(t * 7 + i) * 8; c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, 11, 8, 0, 0, 7); c.fill(); c.fillStyle = (i % 3) ? '#ffd24a' : '#e8b030'; c.beginPath(); c.ellipse(x, y, 8, 5.5, 0, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(x - 2, y - 5, 3, 10); c.fillStyle = 'rgba(220,240,255,.7)'; c.beginPath(); c.ellipse(x - 3, y - 8 - Math.sin(t * 60 + i) * 2, 6, 3, 0.4, 0, 7); c.fill(); } }
function man(x, y, t, o = {}) { layer(1, 1); stick(x, y + 150, Object.assign({ t, dir: o.dir || 1, face: o.face || 'calm', arms: o.arms || 'hang', walk: o.walk, amp: o.amp, crouch: o.crouch, lean: o.lean, sweat: o.sweat, s: o.s, hold: o.hold }, COL)); }
function scene(tt, t, o = {}) { camAt(o.cx ?? 0, o.cy ?? -60, o.z ?? 1, t, { hand: o.hand ?? 7 }); sky(t, o); ground(t, o);
  if (o.tree !== undefined) tree(o.tree, t, o.hive); if (o.pond !== undefined) pond(o.pond, t); if (o.house !== undefined) house(o.house, o.door); if (o.car !== undefined) car(o.car);
  if (o.man !== false) man(o.mx ?? 0, 0, t, o);
  if (o.swarm) bees(o.bx ?? o.mx ?? 0, o.by ?? -120, o.swarm, o.br ?? 260, t, { sx: o.sx });
  return { bloom: 0.35, vig: o.vig }; }
function card(tt, t, a, b, sub) { screen(); c.fillStyle = '#140c0a'; c.fillRect(0, 0, W, H); const k = ease(tt / 0.6); c.textAlign = 'center'; c.fillStyle = '#f2e6d8'; c.font = '50px IE'; c.fillText(a, 540, 640); c.fillStyle = '#ffd24a'; c.font = `${Math.round(190 * (0.8 + 0.2 * k))}px IB`; c.fillText(b, 540, 920); c.fillStyle = 'rgba(240,230,220,.8)'; c.font = '34px MO'; sub.forEach((s, i) => c.fillText(s, 540, 1050 + i * 54)); bees(540, 1300, 30, 400, t); return { bloom: 0.3, vig: 0.7 }; }
const BEES_N = [[0, 400], [P(1) - 0.1, 400], [P(1), 0], [P(2) + 0.4, 0], [P(2) + 2.5, 1500], [P(9), 1500], [P(10), 1500], [P(13), 1200], [P(14), 0], [P(19), 400], [90, 400]];
const DIST = [[0, 0], [P(5) - 0.1, 0], [P(5) + 0.1, 40], [P(9) - 0.2, 400], [P(14), 400], [90, 400]];
function hud(t) { const crit = (t > P(2) && t < P(14)) || t < P(1);
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(Math.max(0, t < P(2) ? 0 : Math.min(60, t - P(2))))).padStart(2, '0')} SEC`;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${t > P(14) ? 'STATUS: SAFE' : 'THREAT: SWARM'}</span><br><span class="${pw(t, BEES_N) > 100 ? 'crit' : ''}">BEES ${pw(t, BEES_N).toFixed(0).padStart(4)}</span><br><span>DISTANCE ${pw(t, DIST).toFixed(0).padStart(3)} m</span>`; }
const CHAPS = [[P(2), 'T + 0', 'THE NEST'], [P(5), 'MOVE 1', 'RUN'], [P(7), 'MOVE 2', 'COVER YOUR FACE'], [P(9), 'MOVE 3', 'GET INSIDE'], [P(10), 'THE MYTH', 'THE WATER']];
const BADGES = [[1.0, P(1), 'r', '[!] BEE SWARM'], [P(3), P(4), 'r', '[!] AFRICANIZED BEES'], [P(5), P(6), 'g', '[✓] RUN STRAIGHT'], [P(6), P(7), 'r', '[✗] DON\'T SWAT'], [P(7), P(8), 'g', '[✓] COVER EYES · NOSE · MOUTH'], [P(9), P(10), 'g', '[✓] CAR OR BUILDING'], [P(11), P(12), 'r', '[✗] THEY WAIT FOR YOU'], [P(14), P(15), 'g', '[✓] SCRAPE · DON\'T SQUEEZE'], [P(15), P(16), 'a', 'DIZZY? CALL EMERGENCY']];
const PUNCH = [P(1), P(2), P(5), P(7), P(9), P(10), P(12), P(14), P(17)];
function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => { fx = scene(tt, t, { pond: 520, mx: -40, cx: 0, cy: -70, z: 1.5 - tt * 0.1, face: 'scared', arms: 'up', walk: t * 14, amp: 1.2, swarm: 130, br: 190, hand: 14, scroll: 700 }); red = 0.25; }],
    [1.2, tt => { fx = scene(tt, t, { pond: 520, mx: 140, cx: 200, cy: -120, z: 0.7, face: 'scared', arms: 'up', swarm: 150, br: 340, hand: 10 }); red = 0.15; }],
    [P(1), tt => fx = scene(tt, t, { tree: 400, hive: 1, pond: -700, mx: -60, cx: 0, z: 0.85, face: 'calm', hand: 5 })],
    [P(2), tt => { fx = scene(tt, t, { tree: 400, hive: 1, mx: 120, cx: 260, cy: -150, z: 1.1, face: 'scared', walk: Math.min(1, tt) * 0 + tt * 2, amp: 0.4, swarm: Math.round(160 * ease(tt / 3)), bx: 420, by: -320, br: 120 + 160 * ease(tt / 3), hand: 8 }); }],
    [P(3), tt => fx = card(tt, t, 'AFRICANIZED HONEY BEES', 'CHASE', ['THEY DON\'T JUST DEFEND THE NEST'])],
    [P(4), tt => fx = card(tt, t, 'THEY FOLLOW YOU FOR', '400 m', ['A QUARTER OF A MILE'])],
    [P(5), tt => { fx = scene(tt, t, { mx: 0, cx: 100, cy: -90, z: 1.05, face: 'scared', walk: t * 13, amp: 1.2, lean: 0.25, swarm: 140, bx: -260, br: 230, scroll: 900, tree: 1400 - ((t * 900) % 2800), hand: 12 }); red = 0.12; }],
    [P(6), tt => { fx = scene(tt, t, { mx: 0, cx: 40, cy: -110, z: 1.5, face: 'pain', arms: 'up', swarm: 180, bx: 0, br: 240, hand: 18, sweat: 1 }); red = 0.4; }],
    [P(7), tt => { fx = scene(tt, t, { mx: 0, cx: 0, cy: -230, z: 2.3, face: 'scared', arms: 'shade', swarm: 100, bx: 40, by: -230, br: 150, hand: 10 }); red = 0.25; }],
    [P(8), tt => { fx = scene(tt, t, { mx: 0, cx: 60, cy: -100, z: 1.2, face: 'scared', arms: 'shade', walk: t * 13, amp: 1.2, lean: 0.25, swarm: 120, bx: -280, br: 220, scroll: 900, hand: 12 }); red = 0.15; }],
    [P(9), tt => { const k = ease(tt / 4); fx = scene(tt, t, { house: 380, door: 1, mx: -300 + k * 560, cx: 60, cy: -110, z: 0.95, face: 'scared', arms: 'shade', walk: t * 13, amp: tt < 4 ? 1.2 : 0, lean: 0.2, swarm: tt < 4.4 ? 110 : 0, bx: -560 + k * 560, br: 220, hand: 9 }); }],
    [P(10), tt => fx = scene(tt, t, { pond: 100, mx: -80, cx: 0, cy: -80, z: 1.1, face: 'scared', arms: 'reach', hand: 6, vig: 0.9 })],
    [P(11), tt => { fx = scene(tt, t, { pond: 100, man: false, cx: 100, cy: -60, z: 1.1, swarm: 120, bx: 100, by: 60, br: 300, sx: 1.6, hand: 5 }); layer(1, 1); c.fillStyle = INK; c.beginPath(); c.arc(100, 196, 44, 0, 7); c.fill(); c.fillStyle = '#e9eff4'; c.beginPath(); c.arc(100, 196, 36, Math.PI, 0); c.fill(); red = 0.2; }],
    [P(12), tt => fx = card(tt, t, 'MORE THAN', '1,000', ['STINGS CAN BE DEADLY FOR AN ADULT'])],
    [P(13), tt => { fx = scene(tt, t, { house: 0, door: 1, mx: -140, cx: -40, cy: -120, z: 1.2, face: 'relief', hand: 4 }); }],
    [P(14), tt => { fx = scene(tt, t, { house: 0, door: 1, mx: 0, cx: 40, cy: -230, z: 2.2, face: 'pain', arms: 'reach', hand: 4, hold: (h) => { c.fillStyle = INK; c.fillRect(h.x - 3, h.y - 28, 62, 42); c.fillStyle = '#f2e6d8'; c.fillRect(h.x, h.y - 24, 56, 34); } }); }],
    [P(15), tt => { fx = scene(tt, t, { house: 0, door: 1, mx: -40, cx: 20, cy: -200, z: 1.7, face: 'tired', arms: 'shade', hand: 6, sweat: 1, hold: (h) => { c.fillStyle = INK; c.fillRect(h.x - 8, h.y - 36, 40, 66); c.fillStyle = '#9fd0f0'; c.fillRect(h.x - 3, h.y - 30, 30, 54); } }); }],
    [P(16), tt => { fx = scene(tt, t, { car: 420, mx: -220 + ease(tt / 2.5) * 360, cx: 100, cy: -110, z: 0.95, face: 'scared', arms: 'shade', walk: t * 13, amp: tt < 2.5 ? 1.2 : 0, swarm: 90, bx: -400 + ease(tt / 2.5) * 360, br: 200, hand: 8 }); }],
    [P(17), tt => { fx = scene(tt, t, { house: 0, door: 1, mx: -40, cx: 0, cy: -140, z: 1.3, face: 'relief' }); end = clamp(tt / 0.3); dark = 0.45 * clamp(tt / 0.4); }],
    [P(19), tt => { fx = scene(tt, t, { pond: 520, mx: -40, cx: 0, cy: -70, z: 1.4, face: 'scared', arms: 'up', walk: t * 14, amp: 1.2, swarm: 130, br: 190, hand: 14, scroll: 700 }); red = 0.25; }],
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
