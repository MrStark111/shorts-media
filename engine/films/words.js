import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('words_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const GREEN = '#6bffa8', RED = '#ff6b5e', CY = '#8fd6ff';
const captions = makeCaptions(TM, new Set(['ZERO','THREE','HUNDRED','WORDS','SILENT','SORRY','MOVING','SAVED','NEVER']), { 7: '#ffcf6b', 8: '#ffcf6b', 14: '#ffcf6b', 17: '#8fd6ff', 23: '#e8c8ff', 25: '#e8c8ff', 33: '#8fd6ff', 34: '#8fd6ff' });
const NINA = { shirt: '#b04a8f', pants: '#2a2236', hair: '#2a1712', long: 1, skin: '#d8b04a', name: 'Nina_x', tagCol: '#ffb3e0' };
const JAKE = { shirt: '#2d6fd8', pants: '#1f2a3d', skin: '#d8b04a', hair: '#4a2f1a', name: 'Jake_07', tagCol: CY };
const GRAN = { shirt: '#7a4aa8', pants: '#3a2f4a', skin: '#d8b04a', hair: '#cfd3d8', long: 1, name: 'Mayor_Rose', tagCol: '#e8c8ff' };
const MOB = [{ shirt: '#d8402f', pants: '#2b2b33', skin: '#c99a3a', hair: '#111' }, { shirt: '#3aa860', pants: '#222c33', skin: '#e0b84a', hair: '#5a3a1a' }, { shirt: '#d8a83a', pants: '#2a2a40', skin: '#d8b04a' }, { shirt: '#4ac0d8', pants: '#2a2a40', skin: '#c99a3a', hair: '#222' }];

function sky(t, k) {
  screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#02030a', '#2a2f5a', k * 0.6)); g.addColorStop(0.6, mixc('#0a1430', '#6a5a7a', k * 0.6)); g.addColorStop(1, mixc('#101c3a', '#c58a6a', k * 0.5)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) { c.globalAlpha = (0.3 + 0.7 * hash(i + 3) * (0.7 + 0.3 * Math.sin(t * 2 + i))) * (1 - k); c.fillStyle = '#dfe8ff'; c.fillRect(hash(i) * W, hash(i + 50) * 1100, 3, 3); } c.globalAlpha = 1;
  glow(820, 330, 300, '170,200,255', 0.22 * (1 - k)); c.fillStyle = '#e6ecf8'; c.globalAlpha = 1 - k * 0.7; c.fillRect(760, 270, 120, 120); c.globalAlpha = 1;
}
function plaza(t, o = {}) {
  sky(t, o.dawn || 0);
  layer(0.35, 0.5); c.fillStyle = '#060b14'; for (let i = -6; i < 7; i++) { const h = 220 + hash(i + 20) * 380; c.fillRect(i * 280, -h - 300, 240, h + 2000); }
  c.fillStyle = 'rgba(255,200,120,.5)'; for (let i = -6; i < 7; i++) for (let j = 0; j < 6; j++) if (hash(i * 7 + j) > 0.55) c.fillRect(i * 280 + 30 + (j % 3) * 70, -hash(i + 20) * 380 - 200 + j * 60, 28, 34);
  layer(1, 1); c.fillStyle = '#0d1a2a'; c.fillRect(-3000, 0, 6000, 2000);
  for (let i = -14; i < 14; i++) { c.fillStyle = (i % 2) ? '#10223a' : '#0b1626'; c.fillRect(i * 160, 0, 160, 2000); c.fillStyle = INK; c.fillRect(i * 160, 0, 5, 2000); }
  c.fillStyle = INK; c.fillRect(-3000, -6, 6000, 12);
  for (const x of [-700, 700]) { c.fillStyle = INK; c.fillRect(x - 12, -520, 24, 520); c.fillStyle = '#3a4350'; c.fillRect(x - 7, -520, 14, 520); c.fillStyle = INK; c.fillRect(x - 40, -560, 80, 44); c.fillStyle = '#ffd98a'; c.fillRect(x - 32, -552, 64, 28); glow(x, -540, 380, '255,210,130', 0.28); }
  if (o.bench) bench(230, 0);
  if (o.fountain) fountain(-300, 0, t);
}
function bench(x, y) { c.fillStyle = INK; c.fillRect(x - 330, y - 200, 660, 30); c.fillRect(x - 330, y - 110, 660, 26); c.fillRect(x - 310, y - 110, 26, 110); c.fillRect(x + 284, y - 110, 26, 110); c.fillStyle = '#6a4a2a'; c.fillRect(x - 322, y - 194, 644, 18); c.fillRect(x - 322, y - 104, 644, 12); c.fillStyle = '#3a2a1a'; c.fillRect(x - 304, y - 90, 14, 90); c.fillRect(x + 290, y - 90, 14, 90); }
function fountain(x, y, t) { c.fillStyle = INK; c.fillRect(x - 300, y - 90, 600, 90); c.fillStyle = '#4a5a6a'; c.fillRect(x - 290, y - 80, 580, 70); c.fillStyle = INK; c.fillRect(x - 40, y - 330, 80, 250); c.fillStyle = '#6a7a8a'; c.fillRect(x - 30, y - 320, 60, 240); c.fillStyle = 'rgba(150,210,255,.7)'; for (let i = 0; i < 18; i++) { const k = (t * 0.8 + i / 18) % 1, a = (i / 18) * 6.28; c.beginPath(); c.arc(x + Math.cos(a) * k * 160, y - 330 + (k * 1.0 - 0.5) * (k * 240) * 2 + 20, 7, 0, 7); c.fill(); } glow(x, y - 300, 360, '140,210,255', 0.2); }
const nina = (x, y, t, o = {}) => blocky(x, y, Object.assign({}, NINA, { s: 1.5, t }, o));
const jake = (x, y, t, o = {}) => blocky(x, y, Object.assign({}, JAKE, { s: 1.5, t }, o));
function tag(x, y, txt, col, s = 1) { c.save(); c.font = `${Math.round(40 * s)}px MO`; c.textAlign = 'center'; const w = c.measureText(txt).width + 36 * s; c.fillStyle = INK; c.fillRect(x - w / 2 - 6, y - 36 * s - 6, w + 12, 56 * s + 12); c.fillStyle = 'rgba(8,14,26,.95)'; c.fillRect(x - w / 2, y - 36 * s, w, 56 * s); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 14; c.fillText(txt, x, y + 6 * s); c.restore(); }
const TAGS=[['BUILDER','#ffd98a'],['RUNNER','#8fd6ff'],['CHEF','#ffb3e0'],['DJ','#b9a0ff']];
function tmr(x, y, t, seed, o = {}) { if (o.zero) { if (x > 300) tag(x, y, 'TALKER', CY, o.s || 1); else { const found = o.found; tag(x, y, found ? 'LISTENER' : 'NOTHING', found ? GREEN : (Math.sin(t * 7) > 0 ? RED : '#ffb0a8'), o.s || 1); } } else { const g = TAGS[seed % 4]; tag(x, y, g[0], g[1], o.s || 1); } }
function mob(t, o = {}) { const xs = [-640, -400, 440, 640]; xs.forEach((x, i) => { const mx = x + (o.dx || 0) * (i >= 2 ? -1 : 1); blocky(mx, 0, Object.assign({}, MOB[i], { s: 1.4, t, face: o.face || 'smile', dir: i >= 2 ? -1 : 1, jump: o.jump ? -Math.abs(Math.sin(t * 6 + i * 2)) * 70 : 0, armL: o.arms || 0, armR: o.arms || 0 })); if (!o.notag) tmr(mx, -470, t, i + 1); }); }
function confetti(tt) { for (let i = 0; i < 70; i++) { const k = tt * (0.6 + hash(i) * 0.5); c.fillStyle = ['#ff6b5e', '#6bffa8', '#8fd6ff', '#ffd98a', '#ffb3e0'][i % 5]; c.fillRect(-300 + hash(i + 9) * 600 + Math.sin(k * 6 + i) * 30, -520 + k * 520 * (0.5 + hash(i + 4)) - 300 * (1 - clamp(k * 3)), 12, 20); } }

const LEOC = { shirt: '#3aa860', pants: '#2a3a4a', skin: '#d8b04a', hair: '#5a3a1a', name: 'Leo_08', tagCol: '#8fd6ff' };
const MIAC = Object.assign({}, NINA, { name: 'Mia_x' });
const MOMC = { shirt: '#8a5ac8', pants: '#2a2236', skin: '#d8b04a', hair: '#3a2410', long: 1 };
const BUL = MOB[0];
const END = TM.duration;
const MIA_N = t => pw(t, [[0, 3], [P(2) - 0.01, 3], [P(2), 100], [P(6), 100], [P(7), 62], [P(9), 40], [P(10) + 1.5, 28], [P(18) - 0.01, 28], [P(18) + 0.9, 23], [P(24) - 0.01, 23], [P(26) + 1, 10], [P(27), 3], [P(30) - 0.01, 3], [P(30) + 1.4, 0], [END, 0]]);
const LEO_N = t => pw(t, [[0, 100], [P(33) + 0.3, 100], [P(38) - 0.2, 0], [END, 0]]);
function count(x, y, n, col, t, s = 1) { const lowc = n <= 5; tag(x, y, String(Math.round(n)), lowc ? (Math.sin(t * 9) > 0 ? RED : '#ffb0a8') : col, s); }
function room(t, o = {}) { screen(); c.fillStyle = '#16122a'; c.fillRect(0, 0, W, H); layer(1, 1); c.fillStyle = '#1e1838'; c.fillRect(-3000, -1400, 6000, 1400); c.fillStyle = '#2a2040'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = INK; c.fillRect(-3000, -6, 6000, 12);
  c.fillStyle = INK; c.fillRect(-560, -820, 330, 440); c.fillStyle = '#243a64'; c.fillRect(-548, -808, 306, 416); glow(-395, -600, 420, '150,190,255', 0.22); c.fillStyle = INK; c.fillRect(-398, -808, 6, 416); c.fillRect(-548, -604, 306, 6);
  c.fillStyle = INK; c.fillRect(480, -560, 220, 560); c.fillStyle = '#4a3320'; c.fillRect(490, -550, 200, 550); c.fillStyle = '#d8b04a'; c.fillRect(660, -280, 14, 14);
  if (o.table) { c.fillStyle = INK; c.fillRect(-300, -250, 560, 28); c.fillRect(-270, -222, 22, 222); c.fillRect(220, -222, 22, 222); c.fillStyle = '#7a5530'; c.fillRect(-292, -244, 544, 16); c.fillStyle = '#e8c890'; c.fillRect(-150, -270, 80, 26); c.fillRect(60, -270, 80, 26); } }
function car(x, y, t, o = {}) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 300, y - 210, 620, 160); c.beginPath(); c.moveTo(x - 190, y - 210); c.lineTo(x - 120, y - 330); c.lineTo(x + 120, y - 330); c.lineTo(x + 210, y - 210); c.fill(); c.fillStyle = '#b53a2c'; c.fillRect(x - 290, y - 200, 600, 140); c.fillStyle = '#243a64'; c.beginPath(); c.moveTo(x - 170, y - 205); c.lineTo(x - 110, y - 315); c.lineTo(x + 110, y - 315); c.lineTo(x + 190, y - 205); c.fill(); for (const wx of [-170, 170]) { c.fillStyle = INK; c.beginPath(); c.arc(x + wx, y - 50, 64, 0, 7); c.fill(); c.fillStyle = '#4a5260'; c.beginPath(); c.arc(x + wx, y - 50, 28, 0, 7); c.fill(); } c.fillStyle = '#ffe9a0'; c.fillRect(x + 292, y - 160, 22, 36); glow(x + 320, y - 140, 300, '255,230,150', 0.35); if (o.blink && Math.sin(t * 10) > 0) { c.fillStyle = '#ffa030'; c.fillRect(x - 305, y - 160, 16, 30); } }
function ground(loc, t, o = {}) { if (loc === 'room') room(t, o); else plaza(t, { bench: o.bench, fountain: 0 }); }
function leoB(x, t, o = {}) { blocky(x, 0, Object.assign({}, LEOC, { s: 1.15, t }, o)); }
function miaB(x, t, o = {}) { blocky(x, 0, Object.assign({}, MIAC, { s: 1.5, t }, o)); }
const wk = t => t * 8;
// shot : [loc, cx, cy, z, fn(tt) dessine persos]
const CHAT = [[P(17), 'note', '#8fd6ff', 'Can you play with me today?'], [P(33), 'Leo_08', '#8fd6ff', "It's okay, Mia. I saved all of mine for you."], [P(34), 'Leo_08', '#8fd6ff', 'Every day. Anything at all.'], [P(23), 'Mom', '#e8c8ff', "Kids, we're moving. Tomorrow."], [P(7), 'xX_Kai_Xx', '#ffcf6b', 'ninety-two words before lunch?']];
function chat(t) { const on = CHAT.filter(m => t >= m[0] + 0.05 && t < m[0] + 2.6); const el = $('chat'); el.style.opacity = on.length ? 1 : 0; el.innerHTML = on.map(m => { const n = Math.floor(clamp((t - m[0]) / 0.9) * m[3].length); return `<b style="color:${m[2]}">${m[1]}:</b> ${m[3].slice(0, n)}${n < m[3].length ? '|' : ''}`; }).join('<br>'); }
const CHAPS = [[P(2), '100 WORDS', 'DAILY LIMIT'], [P(22) + 0.2, 'MOVING DAY', 'TOMORROW']];
const BADGES = [[P(3), P(4), 'g', '100 WORDS / DAY'], [P(4), P(5), 'r', 'ZERO = SILENT'], [P(12), P(13), 'a', 'LEO: 100 / 100'], [P(19), P(20), 'r', '-5 WORDS'], [P(30), P(31), 'r', 'LAST 3 WORDS'], [P(35), P(36), 'g', 'NEVER SPENT ONE'], [P(37), P(38), 'g', 'ALL 100 FOR MIA']];
const PUNCH = [0.1, P(2), P(7), P(13), P(18), P(23), P(27), P(30), P(32), P(33), P(37), P(40)];
function renderAt(t) {
  let fx = { bloom: 0.5 }, dark = 0, flash = 0, end = 0, red = 0;
  const mn = MIA_N(t), ln = LEO_N(t);
  const A = (loc, cx, cy, z, fn, o = {}) => tt => { camAt(cx, cy, z, t, { hand: o.hand ?? 4 }); ground(loc, t, o); layer(1, 1); fn(tt); fx = { bloom: o.bloom ?? 0.5, vig: o.vig }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
  const mia = (x, o = {}) => { miaB(x, t, o); if (!o.notag) count(x, -430 - (o.cs ? 60 : 0), mn, '#ffb3e0', t, o.cs || 1); };
  const leo = (x, o = {}) => { leoB(x, t, o); if (!o.notag) count(x, -400, ln, CY, t); };
  const S = [
    [0, A('car', 80, -340, 1.7, tt => { car(450, 0, t, { blink: 1 }); leo(520, { face: 'sad', dir: -1, tilt: 0.1 }); mia(-120, { face: 'o', armL: 1.2, armR: 1.2, walk: wk(t), cs: 2 }); }, { hand: 10, flash: 0.18 })],
    [1.3, A('car', 300, -330, 1.0, tt => { car(600, 0, t, { blink: 1 }); leo(520, { face: 'sad', dir: -1 }); mia(-100 + tt * 60, { face: 'o', walk: wk(t), cs: 2 }); }, { hand: 8 })],
    [P(2), A('plaza', 0, -430, 0.9, tt => { mob(t, { notag: 1 }); [-640, -400, 440, 640].forEach(x => count(x, -470, 100, '#8fd6ff', t)); mia(0, { face: 'smile' }); })],
    [P(3), A('plaza', 0, -470, 2.4, tt => { mia(0, { face: 'smile' }); }, { bloom: 0.6 })],
    [P(4), A('plaza', -100, -380, 1.5, tt => { mob(t, { notag: 1, face: 'flat' }); [-640, -400, 440, 640].forEach(x => count(x, -470, x < 0 ? 0 : 100, '#8fd6ff', t)); mia(0, { face: 'sad' }); }, { vig: 0.95 })],
    [P(5), A('plaza', 0, -400, 1.9, tt => { mia(0, { face: 'sad', tilt: 0.12 }); }, { vig: 0.95, dark: 0.1 })],
    [P(6), A('plaza', -150, -420, 1.1, tt => { blocky(-380, 0, Object.assign({}, MOB[1], { s: 1.4, t, face: 'smile' })); mia(0, { face: 'smile', armL: 0.9 + Math.sin(t * 14) * 0.3 }); blocky(-380, 0, {}); })],
    [P(7), A('plaza', 150, -420, 1.2, tt => { blocky(380, 0, Object.assign({}, BUL, { s: 1.4, t, face: 'smile', dir: -1 })); count(380, -470, 70, '#ffcf6b', t); mia(-100, { face: 'o', dir: 1 }); })],
    [P(8), A('plaza', 380, -470, 2.5, tt => { blocky(380, 0, Object.assign({}, BUL, { s: 1.5, t, face: 'smile', dir: -1 })); count(380, -490, 70, '#ffcf6b', t, 1.2); }, { bloom: 0.6 })],
    [P(9), A('plaza', -100, -440, 2.2, tt => { mia(-100, { face: 'o', armL: 1.3, armR: 1.3 }); }, { dark: 0.05, bloom: 0.6 })],
    [P(10), A('plaza', -100, -470, 2.5, tt => { mia(-100, { face: 'sad' }); }, { vig: 0.95 })],
    [P(11), A('plaza', 250, -380, 1.1, tt => { leo(320, { face: 'sad' }); }, { bench: 1 })],
    [P(12), A('plaza', 320, -440, 2.6, tt => { leo(320, { face: 'sad' }); }, { bench: 1, bloom: 0.6 })],
    [P(13), A('plaza', 120, -400, 1.0, tt => { leo(380, { face: 'sad' }); mia(-180, { face: 'smile', dir: 1 }); }, { bench: 1 })],
    [P(14), A('plaza', 300, -420, 1.3, tt => { blocky(60, 0, Object.assign({}, BUL, { s: 1.4, t, face: 'smile' })); leo(400, { face: 'sad', dir: -1 }); count(60, -470, 70, '#ffcf6b', t); })],
    [P(15), A('plaza', 380, -300, 2.0, tt => { leo(380, { face: 'sad', tilt: 0.3 }); }, { vig: 0.95, dark: 0.1 })],
    [P(16), A('room', 100, -330, 1.2, tt => { mia(-120, { face: 'o', dir: 1 }); c.fillStyle = INK; c.fillRect(300 - tt * 80 - 3, -23, 66, 26); c.fillStyle = '#f4f0e0'; c.fillRect(300 - tt * 80, -20, 60, 20); })],
    [P(17), A('room', 420, -300, 2.2, tt => { leo(560, { face: 'smile', dir: -1 }); }, { bloom: 0.6 })],
    [P(18), A('room', 100, -360, 1.3, tt => { mia(-120, { face: 'flat', dir: 1, armR: 1.0 }); leo(520, { face: 'sad', dir: -1 }); })],
    [P(19), A('room', -120, -450, 2.5, tt => { mia(-120, { face: 'sad' }); }, { vig: 0.95, bloom: 0.6 })],
    [P(20), A('room', 380, -330, 1.2, tt => { leo(480 + 0 * tt, { face: 'sad', dir: -1 }); c.fillStyle = '#f4f0e0'; c.fillRect(300, -20, 60, 20); })],
    [P(21), A('room', 480, -300, 2.0, tt => { leo(520, { face: 'sad', tilt: 0.25 }); }, { vig: 0.95, dark: 0.15 })],
    [P(22), A('room', 0, -330, 1.0, tt => { mia(-380, { face: 'smile', dir: 1 }); blocky(20, 0, Object.assign({}, MOMC, { s: 1.5, t, face: 'smile' })); leo(400, { face: 'sad', dir: -1 }); }, { table: 1 })],
    [P(23), A('room', 20, -420, 2.2, tt => { blocky(20, 0, Object.assign({}, MOMC, { s: 1.5, t, face: 'sad' })); }, { table: 1, bloom: 0.6 })],
    [P(24), A('room', -300, -420, 1.9, tt => { mia(-300, { face: 'o', armL: 1.5, armR: 1.5, dir: 1 }); }, { table: 1, flash: 0.15, bloom: 0.6 })],
    [P(25), A('room', 20, -420, 2.0, tt => { blocky(20, 0, Object.assign({}, MOMC, { s: 1.5, t, face: 'sad' })); }, { table: 1, vig: 0.95 })],
    [P(26), A('room', -100, -380, 1.4, tt => { mia(-250 + Math.sin(t * 9) * 12, { face: 'o', armL: 1.4, armR: 1.4, jump: -Math.abs(Math.sin(t * 7)) * 50 }); blocky(60, 0, Object.assign({}, MOMC, { s: 1.5, t, face: 'sad' })); }, { table: 1, hand: 18 })],
    [P(27), A('room', -250, -470, 2.6, tt => { mia(-250, { face: 'sad' }); }, { vig: 0.95, dark: 0.1, table: 1 })],
    [P(28), A('car', 250, -330, 1.0, tt => { car(450, 0, t, { blink: 1 }); leo(520, { face: 'sad', dir: -1 }); }, { dark: 0.1 })],
    [P(29), A('car', 50 + 0, -350, 1.3, tt => { car(550, 0, t, { blink: 1 }); leo(520, { face: 'sad', dir: -1 }); mia(-200 + tt * 190, { face: 'o', walk: wk(t) * 1.5, armL: 0.8, armR: 0.8 }); }, { hand: 14 })],
    [P(30), A('car', 100, -440, 2.4, tt => { mia(80, { face: 'sad', dir: 1, cs: 2 }); }, { bloom: 0.65, vig: 0.95 })],
    [P(31), A('car', 100, -440, 2.6, tt => { mia(80, { face: 'sad', dir: 1, cs: 2 }); }, { dark: 0.2, flash: 0.25, bloom: 0.65 })],
    [P(32), A('car', 280, -350, 1.2, tt => { car(700, 0, t, { blink: 0 }); mia(80, { face: 'sad', dir: 1 }); leo(480 - tt * 60, { face: 'smile', dir: -1, walk: wk(t) * (tt < 1 ? 1 : 0) }); }, { hand: 5 })],
    [P(33), A('car', 330, -420, 2.2, tt => { leo(430, { face: 'smile', dir: -1 }); mia(80, { face: 'o', dir: 1 }); }, { bloom: 0.65, flash: 0.2 })],
    [P(34), A('car', 330, -420, 1.9, tt => { leo(430, { face: 'smile', dir: -1, armL: 0.5, armR: 0.5 }); mia(80, { face: 'o', dir: 1 }); }, { bloom: 0.6 })],
    [P(35), A('car', 430, -400, 2.6, tt => { leo(430, { face: 'sad', dir: -1 }); }, { vig: 0.95 })],
    [P(36), A('car', 260, -380, 1.5, tt => { leo(430, { face: 'smile', dir: -1 }); mia(80, { face: 'o', dir: 1 }); }, { bloom: 0.6 })],
    [P(37), A('car', 330, -420, 1.4, tt => { leo(430, { face: 'smile', dir: -1, armL: 1.0 + Math.sin(t * 13) * 0.3, armR: 1.0 - Math.sin(t * 13) * 0.3 }); mia(80, { face: 'o', dir: 1 }); }, { bloom: 0.6, hand: 8 })],
    [P(38), A('car', 330, -380, 1.1, tt => { leo(430, { face: 'smile', dir: -1, armL: 0.9 + Math.sin(t * 11) * 0.4 }); mia(80, { face: 'smile', dir: 1 }); }, { bloom: 0.6 })],
    [P(39), A('car', 100, -430, 2.2, tt => { mia(80, { face: 'smile', dir: 1 }); }, { bloom: 0.65 })],
    [P(40), A('car', 280, -400, 1.3 - 0.0, tt => { leo(400, { face: 'smile', dir: -1 }); mia(150, { face: 'smile', dir: 1 }); }, { bloom: 0.6 })],
    [P(41), A('car', 280, -400, 1.2, tt => { leo(400, { face: 'smile', dir: -1 }); mia(150, { face: 'smile', dir: 1 }); end = clamp(tt / 0.3); dark = 0.4 * clamp(tt / 0.4); }, { bloom: 0.5 })],
    [P(42), A('car', 80, -340, 1.7, tt => { car(450, 0, t, { blink: 1 }); leo(520, { face: 'sad', dir: -1 }); mia(-120, { face: 'o', armL: 1.2, armR: 1.2, walk: wk(t), cs: 2 }); }, { hand: 10 })],
  ];
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, false); badgesIn(t, end > 0 ? [] : BADGES); chat(t);
  return true;
}
await boot(renderAt);
