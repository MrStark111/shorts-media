import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('hugs_timing.json')).json();
const P = i => TM.phrases[i].start;
const PE = i => TM.phrases[i].end;
const PINK = '#ff6fa8', RED = '#ff5a5a', CY = '#8fd6ff', AMB = '#ffcf6b', GREEN = '#6bffa8';
// ---- couleurs de sous-titres par voix ----
const SPK = {}; TM.phrases.forEach((p, i) => { if (p.voice === 'bm_lewis') SPK[i] = AMB; else if (p.voice === 'am_liam') SPK[i] = CY; else if (p.voice === 'af_nicole') SPK[i] = '#ffb3e0'; });
const captions = makeCaptions(TM, new Set(['ZERO', 'HUGS', 'HUG', 'TEN', 'FROZEN', 'FREEZE', 'MIDNIGHT', 'EMBARRASSING', 'CRYING', 'COUNTER', 'GRANDPA']), SPK);
// ---- personnages ----
const NORA = { shirt: '#2fa5a0', pants: '#2a2236', hair: '#5a3416', long: 1, skin: '#d8b04a', s: 1.45 };
const GRAND = { shirt: '#8a5a3a', pants: '#3a3a44', skin: '#d8b04a', hair: '#d5dadf', s: 1.7, logo: '#c9a86a' };
const MAXC = { shirt: '#e07a2f', pants: '#2a3a4a', skin: '#d8b04a', hair: '#222', s: 1.4 };
const MOMC = { shirt: '#c0587a', pants: '#2a2a40', skin: '#d8b04a', hair: '#3a2410', long: 1, s: 1.6 };
const MOB = [{ shirt: '#d8402f', pants: '#2b2b33', skin: '#c99a3a', hair: '#111' }, { shirt: '#4a7ad8', pants: '#222c33', skin: '#e0b84a', hair: '#5a3a1a' }, { shirt: '#d8a83a', pants: '#2a2a40', skin: '#d8b04a' }, { shirt: '#4ac0d8', pants: '#2a2a40', skin: '#c99a3a', hair: '#222' }, { shirt: '#9a5ad8', pants: '#2a2a40', skin: '#d8b04a', hair: '#3a2410', long: 1 }];
// ---- compteurs animés : horaires des chiffres dits ----
const NUMW = new Set(['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN']);
const numTimes = idx => TM.words.filter(w => idx.includes(w.p) && NUMW.has(w.w.toUpperCase().replace(/[^A-Z]/g, ''))).map(w => w.start);
const GT = numTimes([22, 23, 25, 26, 27]), NT = numTimes([33, 34, 35]);
const GC = t => { if (t < P(21) + 0.6) return 0; if (t < P(41) + 0.3) return Math.max(0, 10 - GT.filter(x => x <= t).length); return 10 - (t >= TM.words.find(w => w.p === 42 && w.w.startsWith('One')).start ? 1 : 0); };
const NCt = t => { if (t < P(21) + 0.6) return 2; if (t < P(41) + 0.3) return Math.max(0, 10 - NT.filter(x => x <= t).length); return 10 - (t >= TM.words.find(w => w.p === 43).start ? 1 : 0); };
// ---- dessin : cœur + compteur ----
function heart(x, y, r, col, ink = true) { c.beginPath(); c.moveTo(x, y + r * 0.95); c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.7, y - r * 1.3, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.7, y - r * 1.3, x + r * 1.6, y - r * 0.1, x, y + r * 0.95); if (ink) { c.lineWidth = r * 0.28; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); } c.fillStyle = col; c.fill(); }
function cnt(x, y, n, s = 1, t = 0, o = {}) { const zero = n <= 0; const pulse = zero ? 0.5 + 0.5 * Math.sin(t * 9) : 0; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-84, -40, 168, 80, 26); c.fill(); c.fillStyle = zero ? `rgba(60,10,16,.96)` : 'rgba(14,16,34,.96)'; c.beginPath(); c.roundRect(-78, -34, 156, 68, 21); c.fill();
  if (zero) { c.strokeStyle = `rgba(255,90,90,${0.5 + 0.5 * pulse})`; c.lineWidth = 4; c.beginPath(); c.roundRect(-78, -34, 156, 68, 21); c.stroke(); }
  heart(-42, 2, 21 + (zero ? pulse * 3 : 0), zero ? '#5a2a3a' : PINK);
  if (zero) { c.strokeStyle = RED; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-64, -18); c.lineTo(-20, 24); c.stroke(); }
  c.fillStyle = zero ? (pulse > 0.5 ? RED : '#ff9a9a') : '#fff'; c.font = '50px MO'; c.textAlign = 'left'; c.strokeStyle = INK; c.lineWidth = 7; c.strokeText(`x${Math.max(0, Math.round(n))}`, -8, 17); c.fillText(`x${Math.max(0, Math.round(n))}`, -8, 17); c.restore(); }
function hearts(t, times, x, y, s = 1) { for (const tm of times) { const d = t - tm; if (d < 0 || d > 1.0) continue; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5, r = d * 170 * s; c.globalAlpha = 1 - d; heart(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r, 14 * s * (1 - d * 0.4), PINK); } c.globalAlpha = 1; } }
function iceArms(x, s, k = 1) { c.save(); c.translate(x, 0); c.scale(s, s); c.fillStyle = `rgba(160,225,255,${0.5 * k})`; c.strokeStyle = `rgba(235,252,255,${0.9 * k})`; c.lineWidth = 4; for (const sx of [-52, 52]) { c.beginPath(); c.roundRect(sx - 20, -164, 40, 90, 6); c.fill(); c.stroke(); c.beginPath(); c.moveTo(sx - 12, -150); c.lineTo(sx - 4, -110); c.moveTo(sx + 6, -156); c.lineTo(sx + 14, -100); c.stroke(); } c.restore(); }
// ---- décors ----
function fwBurst(cx, cy, age, R, col, n = 22) { if (age < 0 || age > 1) return; c.globalAlpha = (1 - age) * 0.95; c.strokeStyle = col; c.lineWidth = Math.max(2, R * 0.03); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r0 = R * ease(age) * 0.55, r1 = R * ease(age); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0 + age * R * 0.3); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 + age * R * 0.4); } c.stroke(); c.globalAlpha = 1; glow(cx, cy, R * 0.9 * (1 - age), '255,220,160', 0.35 * (1 - age)); }
const FC = ['#ff6fa8', '#ffd24a', '#6bd0ff', '#9aff8a', '#ffffff', '#ff9a5a'];
function fireworks(t, x0, y0, w, h, density = 6, R = 220) { for (let i = 0; i < density; i++) { const per = 1.7, ph = ((t / per + hash(i * 3)) % 1); fwBurst(x0 + hash(i + 11 + Math.floor(t / per + hash(i * 3))) * w, y0 + hash(i + 31 + Math.floor(t / per + hash(i * 3))) * h * 0.8, ph, R, FC[(i + Math.floor(t / per + hash(i * 3))) % 6]); } }
function sky(t, o = {}) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const w = o.warm || 0; g.addColorStop(0, mixc('#04061a', '#2a1a40', w)); g.addColorStop(0.55, mixc('#141c4a', '#8a4a5a', w)); g.addColorStop(1, mixc('#2a2a5e', '#e8a070', w)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 90; i++) { c.globalAlpha = 0.3 + 0.7 * hash(i + 3) * (0.7 + 0.3 * Math.sin(t * 2 + i)); c.fillStyle = '#e6ecff'; c.fillRect(hash(i) * W, hash(i + 50) * 1000, 3, 3); } c.globalAlpha = 1;
  glow(850, 330, 260, '200,215,255', 0.35); c.fillStyle = '#eef3ff'; c.beginPath(); c.arc(850, 330, 62, 0, 7); c.fill(); c.fillStyle = 'rgba(160,175,220,.5)'; c.beginPath(); c.arc(830, 318, 14, 0, 7); c.arc(870, 350, 10, 0, 7); c.fill();
  if (o.fw) { fireworks(t, 60, 120, 960, 800, 7, 250); } }
function snow(t, a = 1) { screen(); c.fillStyle = `rgba(235,245,255,${0.85 * a})`; for (let i = 0; i < 110; i++) { const x = (hash(i) * W + Math.sin(t * 1.3 + i) * 40) % W, y = ((hash(i + 9) * H + t * (120 + hash(i + 2) * 120)) % H), r = 2 + hash(i + 4) * 4; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
function town(t, o = {}) { sky(t, o); layer(0.35, 0.5); c.fillStyle = '#0a1024'; for (let i = -6; i < 7; i++) { const h = 240 + hash(i + 20) * 360; c.fillRect(i * 290, -h - 300, 250, h + 2000); c.fillStyle = '#e8f0ff'; c.fillRect(i * 290 - 6, -h - 306, 262, 22); c.fillStyle = '#0a1024'; } c.fillStyle = 'rgba(255,205,125,.55)'; for (let i = -6; i < 7; i++) for (let j = 0; j < 6; j++) if (hash(i * 7 + j) > 0.5) c.fillRect(i * 290 + 30 + (j % 3) * 72, -hash(i + 20) * 360 - 200 + j * 60, 30, 36);
  layer(1, 1); c.fillStyle = '#6a7aa6'; c.fillRect(-3000, 0, 6000, 2000); for (let i = -14; i < 14; i++) { c.fillStyle = (i % 2) ? '#7384b0' : '#6a7aa6'; c.fillRect(i * 170, 0, 170, 2000); c.fillStyle = INK; c.fillRect(i * 170, 0, 5, 2000); } c.fillStyle = INK; c.fillRect(-3000, -6, 6000, 12);
  for (const x of [-720, 720]) { c.fillStyle = INK; c.fillRect(x - 12, -560, 24, 560); c.fillStyle = '#3a4350'; c.fillRect(x - 7, -560, 14, 560); c.fillStyle = INK; c.fillRect(x - 40, -600, 80, 44); c.fillStyle = '#ffd98a'; c.fillRect(x - 32, -592, 64, 28); glow(x, -580, 400, '255,210,130', 0.3); }
  // guirlande
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); for (let x = -720; x <= 720; x += 20) { const y = -600 + Math.sin((x + 720) / 1440 * Math.PI) * 110; x === -720 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); for (let i = 0; i <= 14; i++) { const x = -720 + i * 102.8, y = -600 + Math.sin((x + 720) / 1440 * Math.PI) * 110; const col = ['#ff6fa8', '#ffd24a', '#6bd0ff', '#9aff8a'][i % 4]; glow(x, y + 14, 46, '255,220,200', 0.25 * (0.6 + 0.4 * Math.sin(t * 3 + i))); c.fillStyle = INK; c.beginPath(); c.arc(x, y + 14, 15, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y + 14, 10, 0, 7); c.fill(); } }
function room(t, o = {}) { const d = o.day || 0; layer(1, 1); c.fillStyle = mixc('#161d42', '#b8987a', d); c.fillRect(-2000, -1500, 4000, 1500); c.fillStyle = mixc('#1b2350', '#c4a482', d); for (let i = -12; i < 12; i++) c.fillRect(i * 140, -1500, 70, 1500);
  c.fillStyle = mixc('#2a1f32', '#7a5a42', d); c.fillRect(-2000, 0, 4000, 1500); c.fillStyle = INK; c.fillRect(-2000, -6, 4000, 12); c.fillRect(-2000, -40, 4000, 8);
  // fenêtre
  c.fillStyle = INK; c.fillRect(-440, -760, 360, 400); c.save(); c.beginPath(); c.rect(-428, -748, 336, 376); c.clip(); const wg = c.createLinearGradient(0, -748, 0, -372); wg.addColorStop(0, mixc('#04061a', '#8ac8ff', d)); wg.addColorStop(1, mixc('#1a2250', '#e8f4ff', d)); c.fillStyle = wg; c.fillRect(-428, -748, 336, 376); if (!d) { c.fillStyle = '#e6ecff'; for (let i = 0; i < 14; i++) c.fillRect(-420 + hash(i) * 320, -740 + hash(i + 9) * 200, 3, 3); } if (o.fw) fireworks(t, -420, -740, 330, 360, 4, 110); c.restore(); c.fillStyle = INK; c.fillRect(-268, -760, 12, 400); c.fillRect(-440, -566, 360, 12);
  c.fillStyle = '#a03a5a'; c.fillRect(-470, -775, 60, 450); c.fillRect(-110, -775, 60, 450);
  if (o.fw) glow(-260, -560, 520, '255,210,180', 0.14 * (0.6 + 0.4 * Math.sin(t * 7)));
  // porte
  c.fillStyle = INK; c.fillRect(540, -640, 260, 640); c.fillStyle = '#3a2a3a'; c.fillRect(552, -628, 236, 628);
  if (o.door > 0) { c.fillStyle = INK; c.fillRect(552, -628, 236, 628); const dk = o.door; c.fillStyle = '#fff1cf'; c.fillRect(552, -628, 236 * dk, 628); glow(552 + 120 * dk, -300, 600, '255,230,170', 0.4 * dk); c.fillStyle = INK; c.beginPath(); c.moveTo(552 + 236 * dk, -628); c.lineTo(552 + 236 * dk + 90, -690); c.lineTo(552 + 236 * dk + 90, 30); c.lineTo(552 + 236 * dk, 0); c.fill(); }
  // horloge
  if (o.clock) { c.fillStyle = INK; c.fillRect(-690, -700, 220, 90); c.fillStyle = '#0a1a10'; c.fillRect(-682, -692, 204, 74); c.fillStyle = '#6bffa8'; c.font = '60px MO'; c.textAlign = 'center'; c.fillText(o.clock, -580, -632); }
  // lit
  const bx = -200; c.fillStyle = INK; c.fillRect(bx - 350, -300, 40, 300); c.fillRect(bx + 330, -150, 40, 150); c.fillStyle = '#7a4a2a'; c.fillRect(bx - 342, -292, 24, 292); c.fillRect(bx + 338, -142, 24, 142);
  c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 330, -112, 680, 62, 14); c.fill(); c.fillStyle = '#e8dccb'; c.beginPath(); c.roundRect(bx - 322, -104, 664, 46, 10); c.fill();
  c.fillStyle = INK; c.beginPath(); c.roundRect(bx - 330, -66, 680, 66, 6); c.fill(); c.fillStyle = '#5a3a2a'; c.fillRect(bx - 322, -58, 664, 58);
  // table de nuit + lampe
  c.fillStyle = INK; c.fillRect(300, -200, 150, 200); c.fillStyle = '#6a4a32'; c.fillRect(308, -192, 134, 192); c.fillStyle = INK; c.fillRect(366, -272, 18, 72); c.beginPath(); c.moveTo(330, -272); c.lineTo(420, -272); c.lineTo(404, -340); c.lineTo(346, -340); c.fill(); c.fillStyle = '#ffd98a'; c.beginPath(); c.moveTo(336, -278); c.lineTo(414, -278); c.lineTo(400, -334); c.lineTo(350, -334); c.fill(); glow(375, -310, 380, '255,200,120', d ? 0.12 : 0.3); }
function sleepLying(x, who, t, o = {}) { c.save(); c.translate(x, -108); c.rotate(-Math.PI / 2); blocky(0, 0, Object.assign({}, who, { t: 0, face: 'flat', s: 1.05 })); c.restore(); }
function blanket(from, to, col = '#4a6ad8') { c.fillStyle = INK; c.beginPath(); c.roundRect(from - 8, -176, to - from + 16, 118, 22); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(from, -168, to - from, 102, 16); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; for (let i = 0; i < 6; i++) c.fillRect(from + 30 + i * ((to - from) / 6), -168, 22, 102); }
function who(kind, x, t, o = {}) { const base = kind === 'N' ? NORA : kind === 'G' ? GRAND : kind === 'M' ? MAXC : kind === 'O' ? MOMC : MOB[(o.i || 0) % 5]; const s = o.s || base.s || 1.4; const ch = Object.assign({}, base, { t, s }, o.ch || {}, o.face ? { face: o.face } : {}, o.dir ? { dir: o.dir } : {}, o.armL !== undefined ? { armL: o.armL } : {}, o.armR !== undefined ? { armR: o.armR } : {}, o.walk !== undefined ? { walk: o.walk } : {}, o.tilt !== undefined ? { tilt: o.tilt } : {}, o.jump ? { jump: o.jump } : {});
  if (o.lean) { c.save(); c.translate(x, 0); c.rotate(o.lean); blocky(0, 0, ch); c.restore(); } else blocky(x, 0, ch);
  if (o.n !== undefined && !o.nocnt) cnt(x + (o.cx || 0), -(235 * s) - 80 + (o.cy || 0), o.n, o.cs || 1, t); }
const END = TM.duration;
const CHAPS = [[P(1) + 0.45, 'HUG TOWN', '10 HUGS A YEAR'], [P(19), 'NEW YEAR\u2019S EVE', '11:58 PM'], [P(41), 'NEXT NEW YEAR', 'AWAKE THIS TIME']];
const BADGES = [[P(1) + 1.2, P(2), 'a', 'EVERY HUG = -1'], [P(2), P(3), 'r', '0 LEFT = ARMS FROZEN'], [P(5), P(6), 'r', 'GRANDPA: 0 HUGS'], [P(11), P(12), 'a', 'JAN 1 \u00b7 12:00 PM'], [P(14), P(15), 'a', 'NORA \u00b7 8 YEARS OLD'], [P(20), P(21), 'g', 'RESET \u00b7 10 HUGS'], [P(27), P(28), 'r', 'GRANDPA: 0 \u00b7 FROZEN'], [P(32), P(33), 'g', 'NORA \u2192 GRANDPA'], [P(38), P(39), 'g', 'BOTH: 0 \u00b7 WORTH IT']];
const PUNCH = [0.3, P(1), P(3), P(5), P(8), P(12), P(14), P(19), P(21), P(27), P(30), P(33), P(38), P(41), P(45)];
const MX = [-640, -400, 360, 600];
function crowd(t, o = {}) { MX.forEach((x, i) => who('m', x, t, { i, n: 10, s: 1.35, dir: x < 0 ? 1 : -1, face: 'smile', cs: 0.8 })); }
function renderAt(t) {
  let fx = { bloom: 0.5 }, dark = 0, flash = 0, end = 0, tint = null, rainOn = 0;
  const gc = GC(t), nc = NCt(t);
  const A = (loc, cx, cy, z, fn, o = {}) => tt => { camAt(cx, cy, z, t, { hand: o.hand ?? 4 }); if (loc === 'room') room(t, o); else town(t, o); layer(1, 1); fn(tt); if (o.snow !== 0 && loc === 'town') snow(t); fx = { bloom: o.bloom ?? 0.5, vig: o.vig }; if (o.dark) dark = o.dark; if (o.tint) tint = o.tint; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
  const G = (x, o = {}) => { const gn = o.n !== undefined ? o.n : gc; who('G', x, t, Object.assign({ n: gn, face: gn <= 0 ? 'sad' : 'smile' }, o)); if (gn <= 0 && !o.noice) iceArms(x, o.s || 1.7, 1); };
  const Nn = (x, o = {}) => who('N', x, t, Object.assign({ n: nc }, o));
  const hugG = (xs) => hearts(t, GT, xs, -520, 1.2);
  const S = [
    // ---- HOOK 0-3 s ----
    [0, A('town', 0, -430, 2.0, tt => { G(0, { face: 'sad' }); crowd(t); }, { vig: 0.9, flash: 0.25, hand: 9 })],
    [1.2, A('town', 0, -330, 0.85, tt => { G(0, { face: 'sad', s: 1.7 }); [[-520, -330, 1], [-330, -330, -1]].forEach(([x], k) => { }); who('m', -560, t, { i: 0, n: 10, dir: 1, armL: 1.5, armR: 1.5, face: 'smile', cs: 0.8 }); who('m', -400, t, { i: 1, n: 9, dir: -1, armL: 1.5, armR: 1.5, face: 'smile', cs: 0.8 }); who('m', 400, t, { i: 2, n: 10, dir: 1, armL: 1.5, armR: 1.5, face: 'smile', cs: 0.8 }); who('m', 560, t, { i: 3, n: 8, dir: -1, armL: 1.5, armR: 1.5, face: 'smile', cs: 0.8 }); }, { hand: 7 })],
    // ---- règle ----
    [P(1), A('town', -100, -380, 1.1, tt => { crowd(t); }, { hand: 5 })],
    [P(1) + 1.2, A('town', -40, -390, 1.7, tt => { const dd = seg(tt, 0.2, 0.5); who('m', -150, t, { i: 0, n: 10 - Math.round(dd), dir: 1, armL: 1.45, armR: 1.45, face: 'smile' }); who('m', 20, t, { i: 1, n: 10, dir: -1, armL: 1.45, armR: 1.45, face: 'smile' }); hearts(t, [P(1) + 1.4], -66, -500, 1.3); }, { bloom: 0.6 })],
    [P(2), A('town', 60, -400, 1.9, tt => { who('m', 60, t, { i: 2, n: 0, face: 'o', dir: -1 }); iceArms(60, 1.4, 1); }, { vig: 0.95 })],
    [P(3), A('town', 40, -350, 1.15, tt => { who('M', -380 + ease(seg(tt, 0, 0.8)) * 300, t, { n: 6, dir: 1, face: 'smile', armL: 1.5, armR: 1.5, walk: tt < 0.8 ? t * 12 : undefined }); }, { hand: 10, flash: 0.15 })],
    [P(4), A('town', 40, -440, 1.8, tt => { Nn(40, { face: 'sad', dir: -1, tilt: -0.1 }); }, { vig: 0.95, bloom: 0.6 })],
    // ---- Grand-père toujours vide ----
    [P(5), A('town', -50, -330, 0.95, tt => { G(-40, { dir: -1, walk: t * 4 }); crowd(t); }, { hand: 6 })],
    [P(5) + 1.7, A('town', -40, -440, 1.9, tt => { G(-40, { face: 'sad', dir: 1 }); }, { vig: 0.95, flash: 0.1 })],
    [P(6), A('town', 20, -330, 1.25, tt => { Nn(-160, { face: 'flat', dir: 1 }); G(150, { dir: -1, armL: 0, armR: 0, face: 'smile', noice: 1 }); }, { hand: 5 })],
    [P(6) + 1.1, A('town', -100, -500, 2.4, tt => { Nn(-160, { face: 'flat', dir: 1, tilt: 0.1 }); }, { bloom: 0.55 })],
    [P(7), A('town', 120, -420, 1.9, tt => { who('O', 120, t, { n: 10, face: 'smile', dir: -1 }); }, { hand: 6, bloom: 0.6 })],
    [P(8), A('town', -20, -420, 2.0, tt => { Nn(-20, { face: 'sad', dir: 1 }); }, { vig: 0.95 })],
    [P(9), A('town', 40, -470, 2.3, tt => { G(40, { face: 'smile', dir: -1, noice: 0 }); }, { bloom: 0.65 })],
    [P(10), A('town', -80, -440, 2.5, tt => { Nn(-80, { face: 'flat', dir: 1, tilt: 0.12 }); }, { vig: 0.95, dark: 0.12 })],
    // ---- indice : le 1er janvier ----
    [P(11), A('room', -280, -300, 1.3, tt => { sleepLying(-170, GRAND, t); blanket(-330, 120, '#8a5a3a'); }, { day: 1, clock: '12:00' })],
    [P(11) + 1.9, A('room', 380, -330, 1.3, tt => { Nn(430, { face: 'o', dir: -1, nocnt: 1 }); }, { day: 1, door: 0.4, clock: '12:00' })],
    [P(12), A('town', 20, -400, 1.5, tt => { who('M', 20, t, { n: 7, face: 'smile', dir: -1, armL: 0.6 }); }, { bloom: 0.6 })],
    [P(13), A('town', -100, -450, 2.2, tt => { Nn(-100, { face: 'smile', dir: 1 }); }, { vig: 0.9 })],
    [P(14), A('town', -100, -430, 2.0, tt => { Nn(-100, { face: 'sad', dir: 1 }); }, { vig: 0.97, dark: 0.18 })],
    // ---- flash-back ----
    [P(15), A('town', 0, -400, 1.2, tt => { Nn(-250, { s: 1.0, n: 10, face: 'smile', dir: 1 }); G(250, { n: 9, dir: -1, armL: 1.5, armR: 1.5, face: 'smile', noice: 1 }); }, { tint: 'rgba(200,150,80,.28)', warm: 0.6, hand: 5 })],
    [P(16), A('town', -20, -330, 1.3, tt => { Nn(-130, { s: 1.0, n: 10, face: 'o', dir: -1, armL: 1.6, armR: 1.6, tilt: -0.1 }); G(150, { n: 9, dir: -1, armL: 1.5, armR: 1.5, face: 'o', noice: 1 }); }, { tint: 'rgba(200,150,80,.28)', warm: 0.6, flash: 0.2, hand: 12 })],
    [P(17), A('town', 40, -470, 2.3, tt => { G(40, { n: 9, face: 'sad', dir: -1, armL: 0.2, armR: 0.2, noice: 1 }); }, { tint: 'rgba(200,150,80,.28)', warm: 0.6, vig: 0.95 })],
    [P(18), A('town', -60, -300, 0.95, tt => { Nn(-300, { s: 1.0, n: 10, face: 'sad', dir: 1 }); G(150 + tt * 90, { n: 9, face: 'sad', dir: 1, walk: t * 5, noice: 1 }); }, { tint: 'rgba(200,150,80,.28)', warm: 0.6, dark: 0.15 })],
    // ---- nuit du Nouvel An ----
    [P(19), A('room', -190, -250, 1.15, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); }, { clock: '11:58', hand: 3 })],
    [P(19) + 1.8, A('room', -400, -180, 2.6, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); }, { clock: '11:59', vig: 0.95 })],
    [P(20), A('room', -230, -430, 1.0, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); }, { fw: 1, clock: '12:00', flash: 0.3, hand: 9 })],
    [P(20) + 1.2, A('room', 380, -330, 1.3, tt => { G(440, { n: 0, dir: -1, face: 'sad', s: 1.7 }); }, { fw: 1, door: 0.7, clock: '12:00' })],
    [P(21), A('room', 100, -400, 1.5, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); G(300, { dir: -1, face: 'sad', noice: 1, flash: 1 }); }, { fw: 1, flash: 0.35, hand: 6, bloom: 0.6 })],
    [P(22), A('room', 20, -380, 1.35, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); G(260, { dir: -1, lean: -0.22, armL: 1.5, armR: 1.5, face: 'sad', noice: 1 }); hugG(260); }, { fw: 1, hand: 6, flash: 0.2 })],
    [P(23), A('room', 260, -560, 2.4, tt => { G(260, { dir: -1, lean: -0.1, face: 'sad', noice: 1, armL: 1.5, armR: 1.5 }); hugG(260); }, { fw: 1, vig: 0.95 })],
    [P(24), A('room', -330, -170, 3.0, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); c.fillStyle = 'rgba(190,230,255,.95)'; const k = (tt * 0.9) % 1; c.beginPath(); c.ellipse(-405, -128 + k * 40, 6, 10, 0, 0, 7); c.fill(); }, { fw: 1, vig: 0.97, bloom: 0.6 })],
    [P(25), A('room', 120, -440, 1.6, tt => { G(260, { dir: -1, lean: -0.22, armL: 1.5, armR: 1.5, face: 'sad', noice: 1 }); hugG(260); sleepLying(-170, NORA, t); blanket(-330, 120); }, { fw: 1, hand: 7 })],
    [P(25) + 1.0, A('room', 260, -560, 2.7, tt => { G(260, { dir: -1, lean: -0.1, face: 'sad', noice: 1, armL: 1.5, armR: 1.5 }); hugG(260); }, { fw: 1, vig: 0.95 })],
    [P(26), A('room', 260, -520, 2.5, tt => { G(260, { dir: -1, lean: -0.1, face: 'sad', noice: 1, armL: 1.5, armR: 1.5, jump: Math.sin(t * 30) * 2 }); hugG(260); }, { fw: 1, vig: 0.95, bloom: 0.6 })],
    [P(27), A('room', 200, -440, 1.9, tt => { G(260, { dir: -1, lean: -0.05, face: 'sad', armL: 0.1, armR: 0.1 }); hugG(260); }, { fw: 1, flash: 0.35, vig: 0.95 })],
    [P(28), A('room', 250, -520, 2.5, tt => { G(260, { dir: -1, face: 'sad', armL: 0.1, armR: 0.1, tilt: 0.1 }); }, { vig: 0.97, dark: 0.15 })],
    [P(29), A('room', 60, -380, 1.0, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); G(260, { dir: -1, face: 'sad', armL: 0.1, armR: 0.1 }); }, { hand: 3, dark: 0.1 })],
    [P(29) + 1.7, A('room', 250, -520, 2.6, tt => { G(260, { dir: -1, face: 'sad', armL: 0.1, armR: 0.1, tilt: 0.1 }); }, { vig: 0.97 })],
    [P(29) + 3.2, A('room', -300, -250, 2.0, tt => { sleepLying(-170, NORA, t); blanket(-330, 120); }, { vig: 0.97, bloom: 0.6 })],
    [P(30), A('room', -20, -400, 1.25, tt => { Nn(-250, { dir: 1, face: 'o', nocnt: 1, jump: 0 }); G(260, { dir: -1, face: 'o', armL: 0.1, armR: 0.1 }); blanket(-380, -120); }, { hand: 10, flash: 0.25 })],
    [P(30) + 1.9, A('room', 250, -520, 2.4, tt => { G(260, { dir: -1, face: 'o', armL: 0.05, armR: 0.05 }); }, { vig: 0.95 })],
    [P(31), A('room', 250, -520, 2.5, tt => { G(260, { dir: -1, face: 'o' }); }, { hand: 12, flash: 0.2 })],
    [P(32), A('room', -40, -430, 2.0, tt => { Nn(-40, { dir: -1, face: 'smile', ch: { shirt: '#8a7ad8' } }); }, { bloom: 0.65, vig: 0.9 })],
    // ---- 10 câlins ----
    [P(33), A('room', 90, -400, 1.4, tt => { Nn(120, { dir: -1, armL: 1.55, armR: 1.55, face: 'smile', ch: { shirt: '#8a7ad8' } }); G(250, { dir: -1, face: 'sad', armL: 0.05, armR: 0.05 }); hearts(t, NT, 120, -520, 1.2); }, { fw: 1, hand: 6 })],
    [P(34), A('room', 120, -530, 2.5, tt => { Nn(120, { dir: -1, armL: 1.55, armR: 1.55, face: 'smile', ch: { shirt: '#8a7ad8' } }); hearts(t, NT, 120, -520, 1.2); }, { fw: 1, bloom: 0.7, vig: 0.9 })],
    [P(34) + 0.7, A('room', 280, -430, 1.7, tt => { Nn(120, { dir: -1, armL: 1.55, armR: 1.55, face: 'smile', ch: { shirt: '#8a7ad8' } }); G(250, { dir: -1, face: 'sad', armL: 0.05, armR: 0.05, noice: 1 }); hearts(t, NT, 120, -520, 1.2); }, { fw: 1, hand: 8 })],
    [P(35), A('room', 190, -440, 2.1, tt => { Nn(120, { dir: -1, armL: 1.55, armR: 1.55, face: 'smile', ch: { shirt: '#8a7ad8' } }); G(250, { dir: -1, face: 'sad', armL: 0.05, armR: 0.05, noice: 1 }); hearts(t, NT, 120, -520, 1.2); }, { fw: 1, flash: 0.35, bloom: 0.75 })],
    [P(36), A('room', 330, -400, 1.5, tt => { who('O', 600, t, { n: 10, face: 'o', dir: -1, nocnt: 1 }); }, { door: 1, hand: 5, flash: 0.15 })],
    [P(37), A('room', 40, -470, 2.3, tt => { Nn(40, { dir: -1, face: 'smile', ch: { shirt: '#8a7ad8' }, nocnt: 1 }); }, { bloom: 0.7 })],
    [P(38), A('room', 150, -470, 1.9, tt => { Nn(60, { dir: -1, n: 0, face: 'smile', ch: { shirt: '#8a7ad8' } }); G(250, { dir: -1, n: 0, face: 'smile', armL: 0.05, armR: 0.05, noice: 1 }); }, { bloom: 0.8, fw: 1 })],
    [P(39), A('room', 260, -540, 2.6, tt => { G(260, { dir: -1, n: 0, face: 'sad', armL: 0.05 + Math.abs(Math.sin(t * 24)) * 0.05, armR: 0.05 + Math.abs(Math.sin(t * 24 + 1)) * 0.05, noice: 0 }); c.fillStyle = 'rgba(190,230,255,.95)'; const k = (tt * 0.9) % 1; c.beginPath(); c.ellipse(240, -420 + k * 80, 7, 11, 0, 0, 7); c.fill(); }, { vig: 0.95, bloom: 0.65 })],
    [P(40), A('room', 240, -530, 2.3, tt => { G(260, { dir: -1, n: 0, face: 'smile', armL: 0.05, armR: 0.05, noice: 1 }); }, { bloom: 0.8, warm: 1 })],
    // ---- un an plus tard ----
    [P(41), A('town', 0, -470, 1.3, tt => { Nn(-120, { dir: 1, n: 10, armL: 1.5, armR: 1.5, face: 'smile' }); G(130, { dir: -1, n: 10, armL: 1.5, armR: 1.5, face: 'smile', noice: 1 }); }, { fw: 1, bloom: 0.8 })],
    [P(41) + 1.7, A('town', 120, -500, 2.0, tt => { G(130, { dir: -1, n: 10, armL: 1.5, armR: 1.5, face: 'smile', noice: 1 }); Nn(-30, { dir: -1, n: 10, armL: 1.5, armR: 1.5, face: 'smile' }); }, { fw: 1, bloom: 0.8, vig: 0.85 })],
    [P(42), A('town', 0, -480, 1.6, tt => { Nn(-90, { dir: 1, armL: 1.5, armR: 1.5, face: 'smile' }); G(100, { dir: -1, armL: 1.5, armR: 1.5, face: 'smile', noice: 1 }); hearts(t, [P(42) + 0.2], 0, -560, 1.3); }, { fw: 1, bloom: 0.85, flash: 0.2 })],
    [P(43), A('town', 0, -520, 2.2, tt => { Nn(-60, { dir: 1, armL: 1.5, armR: 1.5, face: 'smile' }); G(80, { dir: -1, armL: 1.5, armR: 1.5, face: 'smile', noice: 1 }); hearts(t, [P(43) + 0.1], 0, -560, 1.3); }, { fw: 1, bloom: 0.9, flash: 0.2 })],
    [P(44), A('town', 0, -460, 1.4, tt => { Nn(-90, { dir: 1, n: 10, armL: 1.5, armR: 1.5, face: 'smile' }); G(100, { dir: -1, n: 10, armL: 1.5, armR: 1.5, face: 'smile', noice: 1 }); end = clamp(tt / 0.3); dark = 0.45 * clamp(tt / 0.4); }, { fw: 1 })],
    [P(45), A('town', 0, -430, 2.0, tt => { G(0, { face: 'sad', n: 0 }); crowd(t); }, { vig: 0.9, hand: 9 })],
  ];
  shots(t, S);
  post(t, Object.assign({ dark, tint }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  // hook : gros texte dès 0,0 s
  const hk = $('hook'); if (t < P(1) + 0.4) { const k = clamp(t / 0.12); hk.style.opacity = clamp((P(1) + 0.4 - t) / 0.3); hk.style.transform = `scale(${lerp(1.12, 1, k)})`; hk.innerHTML = `TEN HUGS<br>A YEAR<small>GRANDPA: ZERO</small>`; } else hk.style.opacity = 0;
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, end > 0); badgesIn(t, end > 0 ? [] : BADGES);
  return true;
}
await boot(renderAt);
