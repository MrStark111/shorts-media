import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('batt_timing.json')).json();
const P = i => TM.phrases[i].start;
const GREEN = '#6bffa8', RED = '#ff6b5e', CY = '#8fd6ff', AMB = '#ffcf6b';
const captions = makeCaptions(TM, new Set(['ZERO', 'BATTERY', 'FREEZE', 'TEN', 'PERCENT', 'HUNDRED', 'LEVER', 'HUG', 'HOLD', 'FREE', 'SUNRISE', 'SIXTY', 'SORRY']), { 5: CY, 16: CY, 25: CY, 7: AMB, 6: '#ffb3e0', 11: '#ffb3e0', 21: '#ffb3e0', 26: '#ffb3e0', 29: '#ffb3e0', 12: '#e8c8ff', 17: '#e8c8ff', 28: '#e8c8ff', 33: '#e8c8ff', 37: '#e8c8ff' });
const ZOE = { shirt: '#b04a8f', pants: '#2a2236', hair: '#2a1712', long: 1, skin: '#d8b04a', s: 1.5 };
const MAX = { shirt: '#3aa860', pants: '#2a3a4a', skin: '#d8b04a', hair: '#5a3a1a', s: 1.35 };
const PIP = { shirt: '#8a6a3a', pants: '#3a3a44', skin: '#d8b04a', hair: '#cfd3d8', s: 1.4 };
const MOB = [{ shirt: '#d8402f', pants: '#2b2b33', skin: '#c99a3a', hair: '#111' }, { shirt: '#4a7ad8', pants: '#222c33', skin: '#e0b84a', hair: '#5a3a1a' }, { shirt: '#d8a83a', pants: '#2a2a40', skin: '#d8b04a' }, { shirt: '#4ac0d8', pants: '#2a2a40', skin: '#c99a3a', hair: '#222' }, { shirt: '#9a5ad8', pants: '#2a2a40', skin: '#d8b04a', hair: '#3a2410', long: 1 }];
function sky(t, k) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#02030a', '#3a3f7a', k * 0.7)); g.addColorStop(0.6, mixc('#0a1430', '#c58a6a', k * 0.7)); g.addColorStop(1, mixc('#101c3a', '#f0b27a', k * 0.7)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 120; i++) { c.globalAlpha = (0.3 + 0.7 * hash(i + 3) * (0.7 + 0.3 * Math.sin(t * 2 + i))) * (1 - k); c.fillStyle = '#dfe8ff'; c.fillRect(hash(i) * W, hash(i + 50) * 1000, 3, 3); } c.globalAlpha = 1; if (k > 0) { glow(540, 1050, 700, '255,200,120', 0.5 * k); } }
function plaza(t, k) { sky(t, k); layer(0.35, 0.5); c.fillStyle = '#060b14'; for (let i = -6; i < 7; i++) { const h = 220 + hash(i + 20) * 380; c.fillRect(i * 280, -h - 300, 240, h + 2000); } c.fillStyle = 'rgba(255,200,120,.5)'; for (let i = -6; i < 7; i++) for (let j = 0; j < 6; j++) if (hash(i * 7 + j) > 0.55) c.fillRect(i * 280 + 30 + (j % 3) * 70, -hash(i + 20) * 380 - 200 + j * 60, 28, 34);
  layer(1, 1); c.fillStyle = k ? '#2a2036' : '#0d1a2a'; c.fillRect(-3000, 0, 6000, 2000); for (let i = -14; i < 14; i++) { c.fillStyle = (i % 2) ? (k ? '#33283f' : '#10223a') : (k ? '#2a2036' : '#0b1626'); c.fillRect(i * 160, 0, 160, 2000); c.fillStyle = INK; c.fillRect(i * 160, 0, 5, 2000); } c.fillStyle = INK; c.fillRect(-3000, -6, 6000, 12);
  for (const x of [-700, 700]) { c.fillStyle = INK; c.fillRect(x - 12, -520, 24, 520); c.fillStyle = '#3a4350'; c.fillRect(x - 7, -520, 14, 520); c.fillStyle = INK; c.fillRect(x - 40, -560, 80, 44); c.fillStyle = '#ffd98a'; c.fillRect(x - 32, -552, 64, 28); glow(x, -540, 380, '255,210,130', 0.28); } }
function bridge(t, o = {}) { sky(t, 0); layer(1, 1); c.fillStyle = '#0a1226'; c.fillRect(-3000, 0, 6000, 2000); for (let i = 0; i < 16; i++) { c.strokeStyle = 'rgba(120,170,230,.35)'; c.lineWidth = 6; c.beginPath(); const y = 80 + i * 46; for (let x = -1600; x <= 1600; x += 40) c.lineTo(x, y + Math.sin(x * 0.02 + t * (3 + i * 0.1) + i) * (10 + i)); c.stroke(); }
  c.fillStyle = INK; c.fillRect(-3000, -10, 2440, 2000); c.fillRect(560, -10, 2440, 2000); c.fillStyle = '#1b2a1a'; c.fillRect(-3000, 0, 2430, 2000); c.fillRect(570, 0, 2430, 2000);
  c.fillStyle = INK; c.fillRect(-580, -22, 1160, 40); c.fillStyle = '#6a4a2a'; c.fillRect(-570, -14, 1140, 24); for (let i = 0; i < 12; i++) { c.fillStyle = INK; c.fillRect(-570 + i * 100, -14, 5, 24); }
  const ang = -0.9 + (o.pull === undefined ? 0 : o.pull) * 1.6; c.save(); c.translate(-660, 0); c.fillStyle = INK; c.fillRect(-20, -120, 40, 120); c.rotate(ang); c.fillStyle = INK; c.fillRect(-12, -300, 24, 300); c.fillStyle = '#d8402f'; c.fillRect(-8, -296, 16, 292); c.restore();
  c.save(); c.translate(570, -22); c.rotate(-(o.gate === undefined ? 0 : (1 - o.gate)) * 1.2); c.fillStyle = INK; c.fillRect(-12, -14, -300, 28); c.fillStyle = '#ffd24a'; c.fillRect(-4, -8, -288, 16); c.restore(); }
function batt(x, y, pct, s = 1, t = 0) { const p = clamp(pct / 100); const low = pct <= 10; const col = low ? (Math.sin(t * 9) > 0 ? RED : '#ffb0a8') : pct <= 40 ? AMB : GREEN; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.fillRect(-70, -34, 140, 68); c.fillRect(70, -14, 14, 28); c.fillStyle = 'rgba(8,14,26,.95)'; c.fillRect(-64, -28, 128, 56); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 12; c.fillRect(-60, -24, 120 * p, 48); c.shadowBlur = 0; c.fillStyle = '#fff'; c.font = '34px MO'; c.textAlign = 'center'; c.strokeStyle = INK; c.lineWidth = 6; c.strokeText(`${Math.round(pct)}%`, 0, 12); c.fillText(`${Math.round(pct)}%`, 0, 12); c.restore(); }
const ZN = t => pw(t, [[0, 0], [P(1) - 0.01, 0], [P(1), 100], [P(22), 100], [P(30), 0], [P(32), 0], [P(34) - 0.3, 70], [P(34) + 0.5, 100], [P(40) - 0.01, 100], [P(40), 0], [200, 0]]);
const PN = t => pw(t, [[0, 3], [P(35) + 2.8, 3], [P(36) + 0.6, 60], [P(40) - 0.01, 60], [P(40), 3], [200, 3]]);
function frost(x, y, k, s = 1) { if (k <= 0) return; c.fillStyle = `rgba(160,220,255,${0.42 * k})`; c.fillRect(x - 70 * s, y - 440 * s, 140 * s, 440 * s); c.strokeStyle = `rgba(230,250,255,${0.8 * k})`; c.lineWidth = 4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 60 * s + i * 24 * s, y - 20 * s); c.lineTo(x - 50 * s + i * 24 * s, y - 120 * s - hash(i) * 60 * s); c.stroke(); } }
function rain(t, a) { screen(); c.strokeStyle = `rgba(170,200,240,${0.35 * a})`; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 160; i++) { const x = (hash(i) * W + t * 120) % W, y = ((hash(i + 7) * H + t * 1700) % H); c.moveTo(x, y); c.lineTo(x - 18, y + 70); } c.stroke(); }
const zoe = (x, t, o = {}) => { blocky(x, 0, Object.assign({}, ZOE, { t }, o)); };
const max = (x, t, o = {}) => blocky(x, 0, Object.assign({}, MAX, { t }, o));
const pip = (x, t, o = {}) => blocky(x, 0, Object.assign({}, PIP, { t }, o));
const mob = (x, i, t, o = {}) => blocky(x, 0, Object.assign({}, MOB[i % 5], { s: 1.4, t }, o));
const END = TM.duration;
const CHAPS = [[P(1), 'BATTERY TOWN', 'HELP = -10%'], [P(14), 'THE STORM', 'RIVER RISING'], [P(34), 'SUNRISE', '100%']];
const BADGES = [[P(2), P(3), 'a', 'HELP = -10%'], [P(3), P(4), 'r', '0% = FROZEN'], [P(4), P(5), 'g', 'ZOE: 100%'], [P(9), P(10), 'r', 'MR. PIP: 3%'], [P(12), P(13), 'g', 'A HUG IS FREE'], [P(15), P(16), 'r', '-10% EVERY MINUTE'], [P(19), P(20), 'a', '100% = 10 MIN'], [P(22), P(23), 'r', 'HOLDING THE LEVER'], [P(30), P(31), 'r', '0% · FROZEN'], [P(33), P(34), 'g', 'HUG = +CHARGE'], [P(36), P(37), 'g', 'PIP: 3% → 60%']];
const PUNCH = [0.1, P(1), P(3), P(5), P(9), P(12), P(14), P(19), P(21), P(22), P(25), P(27), P(30), P(32), P(34), P(36), P(40)];
const MOBX = [-640, -420, 440, 640];
function ring(t, o = {}) { const n = 8; for (let i = 0; i < n; i++) { const a = Math.PI * (0.12 + 0.76 * i / (n - 1)); const x = Math.cos(a) * 640 * (i % 2 ? 0.8 : 1) * (i < n / 2 ? -1 : 1) * 1; const xx = (i < n / 2 ? -1 : 1) * (320 + (i % 4) * 130); mob(xx, i, t, { face: o.hug ? 'smile' : 'sad', dir: xx < 0 ? 1 : -1, armL: o.hug ? 1.3 : 0, armR: o.hug ? 1.3 : 0, tilt: 0.06 }); } }
function renderAt(t) {
  let fx = { bloom: 0.5 }, dark = 0, flash = 0, end = 0;
  const zn = ZN(t), pn = PN(t);
  const A = (loc, cx, cy, z, fn, o = {}) => tt => { camAt(cx, cy, z, t, { hand: o.hand ?? 4 }); if (loc === 'bridge') bridge(t, o); else plaza(t, o.dawn || 0); layer(1, 1); fn(tt); fx = { bloom: o.bloom ?? 0.5, vig: o.vig }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
  const Z = (x, o = {}) => { zoe(x, t, o); batt(x, -440 - (o.bs ? 20 : 0), zn, o.bs || 1, t); if (zn < 1 && zn >= 0 && !o.nofrost) frost(x, 0, t > P(30) && t < P(34) ? clamp((t - P(30)) / 1.2) : (t < P(1) || t > P(40) ? 1 : 0), 1.5); };
  const Pp = (x, o = {}) => { pip(x, t, o); batt(x, -430, pn, 1, t); };
  const MB = (x, i, pct, o = {}) => { mob(x, i, t, o); batt(x, -410, pct, 0.9, t); };
  const frozenZ = (o = {}) => { zoe(0, t, Object.assign({ face: 'sad' }, o)); batt(0, -440, 0, 1, t); frost(0, 0, 1, 1.5); };
  const S = [
    [0, A('plaza', 0, -380, 1.7, tt => { frozenZ(); ring(t); }, { vig: 0.95, flash: 0.2 })],
    [1.3, A('plaza', 0, -300, 0.75, tt => { frozenZ(); ring(t); }, { hand: 8 })],
    [P(1), A('plaza', 0, -400, 0.9, tt => { MOBX.forEach((x, i) => MB(x, i, [100, 70, 40, 90][i], { face: 'smile', dir: x < 0 ? 1 : -1 })); })],
    [P(2), A('plaza', -140, -420, 1.4, tt => { const k = seg(tt, 0.5, 2); MB(-300, 1, 100 - 10 * ease(k), { face: 'smile', armL: 1.0, armR: 1.0 }); blocky(-120, 0, Object.assign({}, MOB[2], { s: 1.2, t, face: 'smile', dir: -1 })); batt(-120, -380, 80, 0.9, t); })],
    [P(3), A('plaza', 0, -420, 1.7, tt => { mob(0, 2, t, { face: 'o' }); batt(0, -420, 0, 1, t); frost(0, 0, 1, 1.4); }, { vig: 0.95, bloom: 0.6 })],
    [P(4), A('plaza', 0, -430, 1.9, tt => { Z(0, { face: 'smile', armL: 0.2 }); })],
    [P(5), A('plaza', 100, -420, 1.2, tt => { max(-380, t, { face: 'smile', armL: 1.1, armR: 1.1 }); batt(-380, -390, 70, 0.9, t); Z(120, { face: 'flat', dir: -1 }); })],
    [P(6), A('plaza', 130, -430, 2.2, tt => { Z(130, { face: 'flat', dir: -1 }); }, { bloom: 0.6 })],
    [P(7), A('plaza', -60, -420, 1.3, tt => { mob(-460, 0, t, { face: 'smile', dir: 1 }); batt(-460, -410, 60, 0.9, t); Z(120, { face: 'flat', dir: -1 }); max(-250, t, { face: 'sad', armL: 1.0 }); })],
    [P(8), A('plaza', 0, -460, 2.5, tt => { Z(0, { face: 'sad' }); }, { vig: 0.95, dark: 0.1 })],
    [P(9), A('plaza', 0, -430, 1.6, tt => { Pp(0, { face: 'smile' }); }, { bloom: 0.6 })],
    [P(10), A('plaza', -150 + 0, -380, 1.1, tt => { Pp(-200 + tt * 60, { face: 'smile', walk: t * 8, armL: 0.9, armR: 0.9 }); mob(300, 3, t, { face: 'smile', dir: -1 }); batt(300, -410, 80, 0.9, t); })],
    [P(11), A('plaza', 0, -420, 1.3, tt => { Z(-260, { face: 'flat', dir: 1 }); Pp(220, { face: 'smile', dir: -1 }); })],
    [P(12), A('plaza', 220, -440, 2.5, tt => { Pp(220, { face: 'smile', dir: -1 }); }, { bloom: 0.65 })],
    [P(13), A('plaza', -120, -460, 2.5, tt => { Z(-120, { face: 'flat', tilt: 0.1 }); }, { vig: 0.95 })],
    [P(14), A('bridge', 0, -250, 0.8, tt => { Z(-900, { face: 'o', dir: 1 }); MOBX.forEach((x, i) => { mob(-1150 - i * 20 + (i * 90), i, t, { face: 'sad', dir: 1 }); }); }, { dark: 0.15, hand: 9 })],
    [P(15), A('bridge', -300, -330, 0.95, tt => { Z(-780, { face: 'o', dir: 1 }); mob(-960, 1, t, { face: 'sad', dir: 1 }); max(-1100, t, { face: 'sad', dir: 1 }); mob(300, 4, t, { face: 'sad', dir: -1 }); mob(420, 3, t, { face: 'sad', dir: -1 }); }, { gate: 1, pull: 0 })],
    [P(16), A('bridge', -980, -400, 1.5, tt => { max(-1000, t, { face: 'o', dir: 1, armL: 1.5, armR: 1.5, jump: -Math.abs(Math.sin(t * 7)) * 40 }); batt(-1000, -400, 70, 0.9, t); }, { hand: 14, flash: 0.15 })],
    [P(17), A('bridge', -640, -430, 2.3, tt => { Pp(-640, { face: 'sad', dir: 1 }); }, { vig: 0.95 })],
    [P(18), A('bridge', -700, -430, 1.2, tt => { [[-1100, 0, 40], [-960, 1, 60], [-840, 3, 20], [-540, 4, 10]].forEach(([x, i, p]) => MB(x, i, p, { face: 'sad', dir: 1 })); }, {})],
    [P(19), A('bridge', -780, -450, 2.3, tt => { Z(-780, { face: 'flat', dir: 1 }); }, { bloom: 0.65 })],
    [P(20), A('bridge', -800, -420, 1.4, tt => { Z(-780, { face: 'sad', dir: 1, tilt: 0.1 }); mob(-1000, 0, t, { face: 'sad', dir: 1 }); }, { vig: 0.95 })],
    [P(21), A('bridge', -780, -450, 2.7, tt => { Z(-780, { face: 'smile', dir: 1 }); }, { bloom: 0.65 })],
    [P(22), A('bridge', -720, -380, 1.5, tt => { Z(-740, { face: 'o', dir: 1, armL: 0.9, armR: 0.9 }); }, { pull: 1, gate: 1, hand: 12, flash: 0.2 })],
    [P(23), A('bridge', -50, -300, 0.7, tt => { Z(-740, { face: 'o', dir: 1, armL: 0.9, armR: 0.9, bs: 1.3 }); [0, 1, 2, 3, 4, 0, 1].forEach((m, i) => { const x = -1000 + ((tt * 230 + i * 190) % 1900) * 1; mob(x, m, t, { face: 'smile', dir: 1, walk: t * 10 }); }); }, { pull: 1, gate: 1 })],
    [P(24), A('bridge', -740, -420, 2.0, tt => { Z(-740, { face: 'o', dir: 1, armL: 0.9, armR: 0.9 }); }, { pull: 1, hand: 18 })],
    [P(25), A('bridge', -200, -380, 1.1, tt => { max(300, t, { face: 'o', dir: -1, armL: 1.4, armR: 1.4 }); batt(300, -400, 70, 0.9, t); Z(-740, { face: 'o', dir: 1, armL: 0.9, armR: 0.9 }); }, { pull: 1 })],
    [P(26), A('bridge', -740, -430, 2.2, tt => { Z(-740, { face: 'o', dir: 1, armL: 0.9, armR: 0.9 }); }, { pull: 1, hand: 18, bloom: 0.6 })],
    [P(27), A('bridge', -480, -380, 1.3, tt => { Z(-740, { face: 'sad', dir: 1, armL: 0.9, armR: 0.9 }); Pp(-740 + 440 * (1 - clamp(tt / 3)) * 0 + (-280 + 200 * clamp(tt / 3.5)) * 0 + 200 * ease(clamp(tt / 3.5)) - 200 + 0, { face: 'sad', dir: -1, walk: tt < 3.5 ? t * 8 : 0 }); }, { pull: 1 })],
    [P(28), A('bridge', -600, -430, 2.0, tt => { Z(-740, { face: 'sad', dir: 1 }); Pp(-560, { face: 'smile', dir: -1 }); }, { pull: 1, bloom: 0.6 })],
    [P(29), A('bridge', -740, -450, 2.6, tt => { Z(-740, { face: 'smile', dir: 1, armL: 0.5, armR: 0.5 }); }, { pull: 0.6, vig: 0.95, bloom: 0.65 })],
    [P(30), A('bridge', -740, -440, 2.4, tt => { Z(-740, { face: 'sad', dir: 1 }); }, { pull: 0.6, vig: 0.95, dark: 0.2, flash: 0.3 })],
    [P(31), A('plaza', 0, -330, 0.85 + 0.0, tt => { frozenZ(); ring(t); }, { dark: 0.15, vig: 0.95 })],
    [P(32), A('plaza', -80, -420, 1.5, tt => { frozenZ(); max(-200, t, { face: 'smile', dir: 1, armL: 1.5, armR: 1.5 }); mob(220, 3, t, { face: 'smile', dir: -1, armL: 1.5, armR: 1.5 }); })],
    [P(33), A('plaza', 120, -420, 2.0, tt => { frozenZ(); pip(160, t, { face: 'smile', dir: -1, armL: 1.5, armR: 1.5 }); batt(160, -430, 3, 1, t); }, { bloom: 0.65 })],
    [P(34), A('plaza', 0, -430, 1.6, tt => { Z(0, { face: 'o', nofrost: 1 }); }, { dawn: 1, flash: 0.4, bloom: 0.7 })],
    [P(35), A('plaza', 120, -400, 1.0, tt => { Z(-300 + ease(clamp(tt / 2.5)) * 400, { face: 'smile', dir: 1, walk: tt < 2.5 ? t * 12 : 0, armL: tt < 2.5 ? 0 : 1.5, armR: tt < 2.5 ? 0 : 1.5, nofrost: 1 }); Pp(300, { face: 'o', dir: -1, armL: tt < 2.5 ? 0 : 1.5, armR: tt < 2.5 ? 0 : 1.5 }); }, { dawn: 1 })],
    [P(36), A('plaza', 200, -440, 2.2, tt => { Pp(200, { face: 'smile', dir: -1 }); }, { dawn: 1, bloom: 0.7, flash: 0.25 })],
    [P(37), A('plaza', 220, -450, 2.6, tt => { Pp(220, { face: 'sad', dir: -1 }); }, { dawn: 1, vig: 0.95 })],
    [P(38), A('plaza', -100, -450, 2.3, tt => { Z(-100, { face: 'smile', nofrost: 1 }); }, { dawn: 1, bloom: 0.7 })],
    [P(39), A('plaza', 80, -400, 1.2, tt => { Z(-200, { face: 'smile', dir: 1, nofrost: 1 }); Pp(180, { face: 'smile', dir: -1 }); end = clamp(tt / 0.3); dark = 0.4 * clamp(tt / 0.4); }, { dawn: 1 })],
    [P(40), A('plaza', 0, -380, 1.7, tt => { frozenZ(); ring(t, { hug: 1 }); }, { vig: 0.95 })],
  ];
  shots(t, S);
  const rn = (t > P(14) && t < P(31) + 0.5) ? 1 : (t >= P(31) && t < P(34) ? 0.9 : 0); if (rn) rain(t, rn);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, false); badgesIn(t, end > 0 ? [] : BADGES);
  return true;
}
await boot(renderAt);
