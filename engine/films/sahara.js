import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('sahara_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const captions = makeCaptions(TM, new Set(["DON'T", 'DIE', 'FORTY-FIVE', 'NOON', 'SAHARA', 'LOST']));

// ---------------- décor ----------------
const PAL = {
  day: { top: '#170703', mid: '#4f1a08', hor: '#d8692a', d: ['#7c3514', '#4c1d0a', '#241005', '#140803'] },
  dusk: { top: '#07040c', mid: '#2a0c18', hor: '#b8381c', d: ['#3a1a22', '#24101a', '#12080e', '#080407'] },
  night: { top: '#010207', mid: '#030817', hor: '#0d2242', d: ['#0b1a32', '#071224', '#040a15', '#02050b'] },
};
function pal(n) { // n : 0 jour, 1 crépuscule, 2 nuit, 3 aube (retour crépuscule chaud)
  const A = n <= 1 ? PAL.day : PAL.dusk, B = n <= 1 ? PAL.dusk : PAL.night, k = n <= 1 ? n : n - 1;
  return { top: mixc(A.top, B.top, k), mid: mixc(A.mid, B.mid, k), hor: mixc(A.hor, B.hor, k), d: A.d.map((x, i) => mixc(x, B.d[i], k)) };
}
const DUNES = [{ f: 0.18, z: 0.25, amp: 120, base: -60, sd: 1 }, { f: 0.38, z: 0.5, amp: 95, base: -20, sd: 2 }, { f: 0.65, z: 0.8, amp: 60, base: 10, sd: 3 }];
const ridge = (L, x) => L.base - L.amp * (0.55 + 0.35 * Math.sin(x * 0.0021 + L.sd * 3) + 0.18 * Math.sin(x * 0.0063 + L.sd * 7) + 0.06 * Math.sin(x * 0.02 + L.sd));
function sky(t, n, sun, stars) {
  const p = pal(n); screen();
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, p.top); g.addColorStop(0.42, p.mid); g.addColorStop(0.62, p.hor); g.addColorStop(1, p.hor);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (stars > 0) { for (let i = 0; i < 260; i++) { const x = hash(i) * W, y = hash(i + 99) * 1100, tw = 0.5 + 0.5 * Math.sin(t * (1 + hash(i + 7) * 3) + i); c.globalAlpha = stars * (0.25 + 0.75 * hash(i + 5)) * (0.6 + 0.4 * tw); c.fillStyle = '#dfe9ff'; c.fillRect(x, y, 2 + (i % 7 === 0 ? 2 : 0), 2 + (i % 7 === 0 ? 2 : 0)); } c.globalAlpha = 1;
    glow(780, 330, 260, '150,180,255', 0.18 * stars); c.fillStyle = `rgba(225,232,245,${stars})`; c.beginPath(); c.arc(780, 330, 46, 0, 7); c.fill(); c.fillStyle = p.top; c.beginPath(); c.arc(800, 318, 42, 0, 7); c.fill(); }
  if (sun) { glow(sun.x, sun.y, sun.r * 6, '255,190,110', 0.55 * (sun.a ?? 1)); glow(sun.x, sun.y, sun.r * 2.2, '255,230,180', 0.8 * (sun.a ?? 1)); c.fillStyle = `rgba(255,246,222,${sun.a ?? 1})`; c.beginPath(); c.arc(sun.x, sun.y, sun.r, 0, 7); c.fill(); }
}
function dunes(t, n, near = true) {
  const p = pal(n);
  DUNES.forEach((L, i) => { layer(L.f, L.z); const x0 = cam.x * L.f - 2600, x1 = cam.x * L.f + 2600; c.fillStyle = p.d[i]; c.beginPath(); c.moveTo(x0, 3000); for (let x = x0; x <= x1; x += 24) c.lineTo(x, ridge(L, x)); c.lineTo(x1, 3000); c.fill();
    if (n < 1.2) { c.strokeStyle = `rgba(255,170,100,${0.18 * (1 - n / 1.2)})`; c.lineWidth = 3; c.beginPath(); for (let x = x0; x <= x1; x += 24) c.lineTo(x, ridge(L, x) + 2); c.stroke(); } });
  if (!near) return;
  layer(1, 1); const x0 = cam.x - 3000, x1 = cam.x + 3000; c.fillStyle = p.d[3]; c.fillRect(x0, 0, x1 - x0, 3000);
  c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = 0; k < 14; k++) { const y = 18 + k * k * 9; c.beginPath(); for (let x = x0; x <= x1; x += 40) c.lineTo(x, y + Math.sin(x * 0.01 + k * 2) * 6); c.stroke(); }
}
function fore(t, n) { const p = pal(n); layer(1.45, 1.15); for (let i = 0; i < 9; i++) { const x = Math.floor(cam.x * 1.45 / 700) * 700 + (i - 4) * 700 + hash(i + Math.floor(cam.x * 1.45 / 700)) * 300, y = 330 + hash(i * 7 + Math.floor(cam.x * 1.45 / 700)) * 160; c.fillStyle = INK; c.beginPath(); c.ellipse(x, y, 90 + hash(i + 3) * 80, 40 + hash(i + 4) * 30, 0, Math.PI, 0); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + 40, y - 20); c.lineTo(x + 40 + Math.sin(k * 1.7) * 70, y - 80 - k * 12); c.stroke(); } } }
function prints(x0, x1, n) { c.fillStyle = `rgba(0,0,0,${n > 1 ? 0.55 : 0.4})`; for (let x = x0, i = 0; x < x1; x += 46, i++) { c.beginPath(); c.ellipse(x, 6 + (i % 2) * 9, 13, 4, 0, 0, 7); c.fill(); } }
function shadowOf(x, len, a = 0.45) { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.ellipse(x + len / 2, 4, Math.abs(len) / 2 + 30, 9, 0, 0, 7); c.fill(); }
function bottle(x, y, s, lvl, t, ang = 0.25) {
  c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s);
  const body = () => { c.beginPath(); c.moveTo(-34, 0); c.lineTo(-34, -120); c.quadraticCurveTo(-34, -150, -14, -165); c.lineTo(-14, -190); c.lineTo(14, -190); c.lineTo(14, -165); c.quadraticCurveTo(34, -150, 34, -120); c.lineTo(34, 0); c.closePath(); };
  c.fillStyle = INK; c.save(); c.translate(0, 0); c.scale(1.12, 1.05); body(); c.fill(); c.restore();
  body(); c.fillStyle = 'rgba(160,200,220,.22)'; c.fill(); c.save(); body(); c.clip(); const wl = -lvl * 140; c.fillStyle = 'rgba(120,200,255,.75)'; c.beginPath(); c.moveTo(-40, 5); c.lineTo(-40, wl + Math.sin(t * 4) * 3); c.lineTo(40, wl - Math.sin(t * 4) * 3); c.lineTo(40, 5); c.fill();
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-22, -140, 8, 120); c.restore();
  c.fillStyle = '#2a5bd0'; c.fillRect(-17, -206, 34, 20); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(-17, -206, 34, 20);
  c.restore();
}
function sandPile(x, w, h, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - w, 2); c.quadraticCurveTo(x, -h * 2, x + w, 2); c.fill(); }
function riverbed(t, n, wet) {
  layer(1, 1); c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.moveTo(-900, 30); c.bezierCurveTo(-300, 10, -100, 220, 300, 160); c.bezierCurveTo(600, 120, 800, 40, 1300, 60); c.lineTo(1300, 120); c.bezierCurveTo(800, 110, 600, 200, 300, 240); c.bezierCurveTo(-160, 300, -330, 80, -900, 100); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 3; for (let i = 0; i < 40; i++) { const x = -800 + hash(i) * 2000, y = 60 + hash(i + 3) * 160; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 30 * (hash(i + 1) - 0.5) * 2, y + 14); c.lineTo(x + 50 * (hash(i + 2) - 0.5) * 2, y + 6); c.stroke(); }
  if (wet > 0) { c.fillStyle = `rgba(20,40,60,${0.8 * wet})`; c.beginPath(); c.ellipse(310, 200, 70 * wet + 20, 22 * wet + 6, 0, 0, 7); c.fill(); glow(310, 196, 90 * wet, '120,220,255', 0.5 * wet * (0.7 + 0.3 * Math.sin(t * 6))); c.fillStyle = `rgba(200,245,255,${wet})`; c.beginPath(); c.ellipse(300 + Math.sin(t * 3) * 8, 194, 18 * wet, 4, 0, 0, 7); c.fill(); }
}
function mirage(t, a) { if (a <= 0) return; layer(0.18, 0.25); const y = ridge(DUNES[0], cam.x * 0.18) + 30; { const g = c.createLinearGradient(0, y - 30, 0, y + 70); g.addColorStop(0, 'rgba(150,210,255,0)'); g.addColorStop(0.4, `rgba(150,215,255,${0.55 * a})`); g.addColorStop(1, 'rgba(150,210,255,0)'); c.fillStyle = g; c.fillRect(cam.x * 0.18 - 1600, y - 30, 3200, 100); c.fillStyle = `rgba(255,240,210,${0.6 * a})`; for (let i = 0; i < 6; i++) c.fillRect(cam.x * 0.18 - 60 + Math.sin(t * 9 + i) * 20, y + i * 9, 120 - i * 14, 3); } for (let i = 0; i < 9; i++) { c.fillStyle = `rgba(${140 + i * 8},${200 + i * 4},255,${a * (0.55 - i * 0.05)})`; c.fillRect(cam.x * 0.18 - 1400 + Math.sin(t * 7 + i) * 30, y - 8 + i * 6 + Math.sin(t * 11 + i * 2) * 3, 2800, 4); } }
function plane(x, y, s, t) { c.save(); c.translate(x, y); c.scale(s, s); const pl = () => { c.beginPath(); c.ellipse(0, 0, 70, 12, 0, 0, 7); c.rect(-20, -50, 26, 100); c.rect(-66, -24, 14, 48); }; c.fillStyle = INK; c.save(); c.scale(1.12, 1.3); pl(); c.fill(); c.restore(); c.fillStyle = '#b9aca0'; pl(); c.fill(); c.fillStyle = 'rgba(255,190,140,.6)'; c.fillRect(-60, 4, 120, 4); if (Math.sin(t * 12) > 0.6) glow(70, 0, 40, '255,80,60', 0.9); c.restore(); }
function shirtFlag(hx, hy, t, s = 1) { c.save(); c.translate(hx, hy); c.scale(s, s); c.strokeStyle = INK; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(10, -300); c.stroke(); c.strokeStyle = '#6b4a2a'; c.lineWidth = 6; c.stroke();
  c.fillStyle = '#e8e2d2'; c.beginPath(); c.moveTo(10, -300); for (let i = 0; i <= 10; i++) c.lineTo(10 + i * 15, -300 + Math.sin(t * 9 - i * 0.7) * 10 * i / 10 + i * 2); for (let i = 10; i >= 0; i--) c.lineTo(10 + i * 15, -210 + Math.sin(t * 9 - i * 0.7 + 0.5) * 12 * i / 10); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.restore(); }

// ---------------- figure ----------------
const walker = (x, t, o = {}) => stick(x, 0, Object.assign({ s: 1, dir: 1, walk: t * (o.pace || 5.2), amp: o.amp ?? 1, t, col: '#f0e6d8', back: '#a8927a', cap: '#3b3022' }, o));
const SUNNOON = { x: 540, y: 250, r: 70 }, SUNLOW = { x: 760, y: 700, r: 90 };

// ---------------- HUD ----------------
const HOURS = [[0, 0], [P(3), 1], [P(6), 3], [P(10), 6], [P(14), 12], [P(20), 15], [P(23), 22], [62.2, 23]];
const TEMP = [[0, 41], [P(3), 45], [P(6), 49], [P(10), 47], [P(15), 30], [P(17), 5], [P(23), 9], [62.2, 14]];
const WATER = [[0, 500], [P(5), 480], [P(10), 300], [P(13), 150], [P(22), 150], [P(23), 350], [62.2, 350]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  const h = pw(t, HOURS); $('tc').textContent = `HOUR ${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;
  const T = pw(t, TEMP), Wt = pw(t, WATER);
  $('data').innerHTML = `<span class="${T > 44 ? 'crit' : ''}">AIR TEMP  ${T.toFixed(1).padStart(5)} °C</span><br><span class="${Wt < 200 ? 'crit' : ''}">WATER     ${String(Math.round(Wt)).padStart(5)} ML</span><br>SHADE     ${t > P(14) ? '  N/A' : '   0%'}`;
}
const CHAPS = [[P(3), 'HOUR 01', '45 °C'], [P(6), 'HOUR 03', 'NOON'], [P(10), 'HOUR 06', 'MIRAGE'], [P(14), 'HOUR 12', 'SUNSET'], [P(23), 'HOUR 22', 'DAWN']];
const BADGES = [[P(0) + 1.0, P(2), 'a', '[!] 1 BOTTLE · 0 SHADE'], [P(4), P(6), 'r', '[!] 45 °C IN THE SAND'], [P(8), P(10), 'r', "[!] DON'T WALK AT NOON"],
  [P(12), P(14), 'r', '[!] MIRAGE · NOT WATER'], [P(18), P(20), 'g', '[✓] MOVE AT NIGHT'], [P(21), P(23), 'g', '[✓] DIG AT THE OUTER BEND'], [P(23) + 0.6, P(25), 'g', '[✓] SIGNAL']];
const PUNCH = [P(1), P(8), P(13), P(17), P(22), P(24)];

// ---------------- plans ----------------
function hookBottle(tt, t) { // plan fixe serré sur la bouteille
  camAt(lerp(-20, 10, tt / 2), -120, lerp(2.5, 2.9, tt / 2), t, { hand: 3 });
  sky(t, 0, { x: 640, y: 560, r: 80 }, 0); dunes(t, 0);
  layer(1, 1); sandPile(0, 140, 26, '#2b1206'); bottle(0, 18, 1, 0.38, t, 0.32); sandPile(-60, 90, 10, '#1d0b04');
  return { heat: 1, heatY: 700 };
}
function hookWide(tt, t) { // le minuscule marcheur sous un soleil énorme
  camAt(tt * 40, -420, lerp(0.42, 0.36, tt / 2.5), t, { hand: 2 });
  sky(t, 0, { x: 540, y: 520, r: 150 }, 0); dunes(t, 0);
  layer(1, 1); prints(-1200, tt * 40 - 30, 0); walker(tt * 40, t, { s: 1 });
  return { heat: 0.8, heatY: 1000 };
}
function noShade(tt, t) { // contre-plongée : soleil à pic, ombre minuscule
  camAt(0, -300, 1.05 + tt * 0.04, t, { hand: 4, rot: -0.05 });
  sky(t, 0, SUNNOON, 0); dunes(t, 0);
  layer(1, 1); shadowOf(-10, 20, 0.6); walker(0, t, { amp: 0.35, pace: 3, face: 'tired', arms: 'shade', look: -0.35 });
  return { heat: 0.7, heatY: 1050 };
}
function track(tt, t, o = {}) { // travelling latéral
  const x = tt * (o.v ?? 70) + (o.x0 || 0); camAt(x + 60, -190, o.z || 1.0, t, { hand: 4 });
  sky(t, o.n || 0, o.sun === undefined ? SUNLOW : o.sun, o.stars || 0); dunes(t, o.n || 0); mirage(t, o.mir || 0);
  layer(1, 1); prints(x - 1500, x - 40, o.n || 0); if (o.shadow !== false) shadowOf(x, -120, 0.4);
  walker(x, t, Object.assign({ pace: o.pace || 5.2 }, o.man || {}));
  return { heat: o.heat ?? 0.5, heatY: 1000 };
}
function faceClose(tt, t, o = {}) {
  camAt(40, -215, 2.15 + tt * 0.06, t, { hand: 4 });
  sky(t, o.n || 0, 'sun' in o ? o.sun : { x: 860, y: 420, r: 80 }, o.stars || 0); dunes(t, o.n || 0, false);
  layer(1, 1); stick(0, 0, { t, s: 1, face: o.face || 'pain', sweat: o.sweat ?? 1, col: '#f0e6d8', back: '#a8927a', cap: '#3b3022', lean: 0.12 });
  if (o.breath) { for (let i = 0; i < 6; i++) { const k = (t * 0.7 + i / 6) % 1; c.fillStyle = `rgba(220,235,255,${0.35 * (1 - k)})`; c.beginPath(); c.arc(70 + k * 110, -265 - k * 30, 10 + k * 30, 0, 7); c.fill(); } }
  return { heat: o.n ? 0 : 0.6, heatY: 700 };
}
function feetClose(tt, t) { // pas lourds, gouttes qui s'évaporent
  const x = tt * 60; camAt(x + 20, -40, 3.0, t, { hand: 4 });
  sky(t, 0, SUNNOON, 0); dunes(t, 0, true);
  layer(1, 1); prints(x - 800, x - 30, 0); walker(x, t, { pace: 3.4 });
  for (let i = 0; i < 10; i++) { const k = (t * 1.3 + i * 0.1) % 1; c.fillStyle = `rgba(170,220,255,${0.8 * (1 - k)})`; c.beginPath(); c.arc(x - 60 + hash(i) * 120, -120 - k * 160, 4 + 3 * (1 - k), 0, 7); c.fill(); }
  for (let i = 0; i < 8; i++) { const k = (t * 2.1 + i * 0.13) % 1; c.fillStyle = `rgba(120,60,20,${0.6 * (1 - k)})`; c.beginPath(); c.arc(x - 10 + Math.sin(i * 3) * 50 * k, -k * 40, 6 * (1 - k) + 2, 0, 7); c.fill(); }
  return { heat: 0.9, heatY: 1100 };
}
function mirageShot(tt, t, o = {}) { // le lac au loin, puis la course
  const run = o.run || 0, x = run ? tt * 230 : 0;
  camAt(x + (run ? 120 : -120), -260, o.z || 0.85, t, { hand: run ? 8 : 3 });
  sky(t, 0.25, { x: 300, y: 760, r: 85 }, 0); dunes(t, 0.25); const recede = run ? clamp(1 - tt / 3) : 1;
  mirage(t, (o.mir ?? 1) * recede * (o.flick ? (0.55 + 0.45 * Math.sin(t * 23)) : 1));
  layer(1, 1); prints(x - 1500, x - 40, 0);
  if (o.fall) { const k = ease(tt / 0.8); stick(x, 0, { t, kneel: k, lean: 0.3 * k, face: 'pain', col: '#f0e6d8', back: '#a8927a', cap: '#3b3022', arms: k > 0.5 ? 'hang' : 'reach' }); }
  else walker(x, t, run ? { pace: 10, lean: 0.25, arms: 'reach', face: 'scared' } : { amp: 0, face: 'scared', arms: 'shade', look: -0.1 });
  return { heat: 1, heatY: 820 };
}
function sunset(tt, d, t) { // time-lapse : le soleil tombe, la nuit monte
  const k = clamp(tt / d), n = lerp(0.35, 2, ease(k));
  camAt(0, -240, 0.9, t, { hand: 2 });
  sky(t, n, { x: 540, y: lerp(760, 1180, ease(k * 1.2)), r: 90, a: clamp(1.4 - k * 1.4) }, clamp((k - 0.5) * 2)); dunes(t, n);
  layer(1, 1); stick(0, 0, { t, kneel: 1, lean: 0.35, face: 'tired', col: '#f0e6d8', back: '#a8927a', cap: '#3b3022' });
  return { heat: 0.3 * (1 - k), heatY: 900 };
}
function nightStand(tt, t) { camAt(0, -240, 1.0 + tt * 0.05, t, { hand: 3 }); sky(t, 2, null, 1); dunes(t, 2); layer(1, 1); const k = ease(tt / 1.0); stick(0, 0, { t, kneel: 1 - k, face: 'calm', col: '#d6dee8', back: '#6c7a8a', cap: '#20242c', look: -0.2 * k }); return {}; }
function digShot(tt, t, o = {}) {
  camAt(o.cx ?? 330, o.cy ?? -60, o.z || 1.5, t, { hand: 3 });
  sky(t, o.n ?? 2, null, o.stars ?? 1); dunes(t, o.n ?? 2); riverbed(t, o.n ?? 2, o.wet || 0);
  layer(1, 1); if (o.dig) { stick(230, 180, { t, crouch: 1, arms: 'dig', face: 'strain', col: '#d6dee8', back: '#6c7a8a', cap: '#20242c' }); for (let i = 0; i < 10; i++) { const q = (t * 1.6 + i * 0.1) % 1; c.fillStyle = `rgba(30,40,60,${1 - q})`; c.beginPath(); c.arc(330 - q * 180 * (0.6 + hash(i) * 0.6), 190 - Math.sin(q * Math.PI) * 120 * (0.5 + hash(i + 4)), 6, 0, 7); c.fill(); } }
  else walker(lerp(-300, 220, clamp(tt / 1.8)), t, { col: '#d6dee8', back: '#6c7a8a', cap: '#20242c', amp: tt < 1.8 ? 1 : 0 });
  return {};
}
function dawn(tt, t, o = {}) {
  camAt(o.cx ?? 0, -330, o.z || 0.8, t, { hand: 3 });
  const nd = 1.0 - clamp(tt / 3) * 0.45; sky(t, nd, { x: 900, y: 1150 - tt * 25, r: 80, a: 0.9 }, 0.3); dunes(t, nd);
  layer(0.3, 0.4); plane(lerp(-700, 700, clamp((o.pt ?? tt) / 6)), -650, 1.7, t);
  layer(1, 1); stick(0, 0, { t, arms: 'up', face: o.face || 'scared', col: '#f0e6d8', back: '#a8927a', hold: (h) => shirtFlag(h.x - 10, h.y + 140, t, 1) });
  return { heat: 0 };
}

// ================= montage =================
function renderAt(t) {
  let fx = {}, dark = 0, black = 0, flash = 0, end = 0, hideCap = false, red = 0;
  const S = [
    [0, (tt) => fx = hookBottle(tt, t)], [1.9, (tt) => fx = hookWide(tt, t)],
    [P(1), (tt) => fx = noShade(tt, t)],
    [P(2), (tt) => fx = track(tt, t, { v: 80, man: { face: 'tired' } })],
    [P(3), (tt) => fx = track(tt, t, { v: 60, z: 1.25, sun: SUNNOON, man: { face: 'pain', sweat: 0.6, pace: 4.5 } })],
    [P(4) + 0.4, (tt) => fx = faceClose(tt, t, { sun: SUNNOON })],
    [P(6), (tt) => fx = track(tt, t, { v: 45, z: 0.9, sun: SUNNOON, man: { face: 'pain', pace: 3.5, lean: 0.1 } })],
    [P(8), (tt) => { fx = faceClose(tt, t, { sun: SUNNOON, face: 'scared' }); red = 0.6 * clamp(1 - tt / 1.2); }],
    [P(9), (tt) => fx = feetClose(tt, t)],
    [P(10), (tt) => fx = track(tt, t, { v: 35, z: 0.9, sun: { x: 300, y: 760, r: 85 }, n: 0.25, man: { face: 'tired', pace: 3.2 } })],
    [P(11), (tt) => fx = mirageShot(tt, t, {})], [P(12), (tt) => fx = mirageShot(tt, t, { z: 1.4, flick: 1 })],
    [P(13), (tt) => fx = mirageShot(tt, t, { run: 1, z: 0.9 })], [P(13) + 1.4, (tt) => { fx = mirageShot(tt, t, { fall: 1, mir: 0, z: 1.2 }); dark = 0.25 * clamp(tt); }],
    [P(14), (tt, d) => fx = sunset(tt, P(16) - P(14), t)],
    [P(16), (tt) => fx = sunset(9, 1, t)],
    [P(17), (tt) => fx = faceClose(tt, t, { n: 2, stars: 1, sun: null, face: 'calm', sweat: 0, breath: 1 })],
    [P(18), (tt) => fx = nightStand(tt, t)],
    [P(19), (tt) => fx = track(tt, t, { v: 75, n: 2, stars: 1, sun: null, shadow: false, heat: 0, man: { col: '#d6dee8', back: '#6c7a8a', cap: '#20242c', face: 'calm' } })],
    [P(20), (tt) => fx = digShot(tt, t, { cx: 0, cy: -120, z: 0.8 })],
    [P(21), (tt) => fx = digShot(tt, t, { dig: 1 })],
    [P(22), (tt) => fx = digShot(tt, t, { dig: 1, wet: ease(tt / 1.6), z: 2.1, cx: 300, cy: 120 })],
    [P(23), (tt) => fx = dawn(tt, t)],
    [P(24), (tt) => fx = dawn(tt + 3, t, { z: 0.55, cx: 200, face: 'relief', pt: tt + 2.2 })],
    [P(25), (tt) => { fx = dawn(tt + 6, t, { z: 0.5, cx: 200, face: 'relief', pt: 3 }); end = clamp(tt / 0.3); dark = 0.45; hideCap = false; }],
    [P(27), (tt) => fx = hookBottle(tt, t)],
  ];
  const si = shots(t, S);
  if (![0, 5, 7, 8, 16, 21, 26].includes(si)) fore(t, t < P(14) ? 0 : t < P(23) ? 2 : 1);
  // transitions : coupure flash sur chaque changement de chapitre
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = black; $('flash').style.opacity = flash; $('end').style.opacity = end;
  if (t < 0.25) $('black').style.opacity = 0;
  hud(t); const ck = chapterIn(t, CHAPS); captions(t, hideCap); badgesIn(t, BADGES);
  if (ck >= 0 && ck < 0.1) $('flash').style.opacity = 0.14;
  if (end > 0) { $('badges').innerHTML = ''; }
  return true;
}
await boot(renderAt);
