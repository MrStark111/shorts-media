import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('rem_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const GREEN = '#6bffa8', RED = '#ff6b5e', CY = '#8fd6ff';
const captions = makeCaptions(TM, new Set(['ZERO','THREE','REMEMBER','REMEMBERED','FADE','FOREVER','UMBRELLA','KINDNESS','FORGET','FLICKER','GONE','SEE-THROUGH']), { 16: '#ffd98a', 14: '#ffd98a', 34: '#ffd98a', 37: '#ffd98a', 19: '#e8c8ff', 8: '#ffcf6b', 26: '#ffcf6b', 27: '#ffcf6b', 38: '#6bffa8', 39: '#6bffa8' });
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
const ELI = { shirt: '#3a7bd8', pants: '#1f2a3d', skin: '#d8b04a', hair: '#3a2410', name: 'Eli_09', tagCol: CY };
const LILY = { shirt: '#e0a02f', pants: '#2a2236', skin: '#d8b04a', hair: '#7a3a1a', long: 1, name: 'Lily_x', tagCol: '#ffd98a' };
const MOM2 = { shirt: '#8a5ac8', pants: '#2a2236', skin: '#d8b04a', hair: '#3a2410', long: 1 };
const DAD = { shirt: '#4a7a5a', pants: '#2a3a4a', skin: '#d8b04a', hair: '#222' };
const UC = ['#e0443a', '#3aa8e0', '#e0b83a', '#4ac07a', '#c05ae0', '#ff8a3a'];

const ELI_N = t => pw(t, [[0, 3], [P(5) - 0.01, 3], [P(5), 40], [P(9) - 0.01, 40], [P(9) + 0.5, 30], [P(9) + 1.0, 20], [P(9) + 1.6, 12], [P(20) - 0.01, 12], [P(20) + 1.0, 3], [P(38) - 0.01, 3], [P(38) + 0.2, 10], [P(38) + 1.1, 40], [P(38) + 1.8, 90], [P(39) + 0.4, 247], [END, 247]]);
const ELI_A = t => { const a = pw(t, [[0, 0.5], [P(4) + 2, 0.5], [P(5), 1], [P(17) - 0.01, 1], [P(17) + 1, 0.8], [P(23), 0.62], [P(28), 0.42], [P(31), 0.34], [P(38) - 0.01, 0.3], [P(40), 1], [P(43) - 0.01, 1], [P(43), 0.5], [END, 0.5]]); return a < 0.9 ? a * (0.82 + 0.18 * Math.sin(t * 23)) : a; };
function rain(t, k = 1) { screen(); c.strokeStyle = 'rgba(175,205,245,.5)'; c.lineWidth = 3; for (let i = 0; i < 170 * k; i++) { const x = hash(i) * W, y = (hash(i + 5) * H + t * 1700 * (0.7 + hash(i + 9) * 0.5)) % H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 64); c.stroke(); } c.fillStyle = 'rgba(10,20,40,.22)'; c.fillRect(0, 0, W, H); }
function umb(x, y, col, t, o = {}) { const r = (o.r || 175) * (o.k ?? 1); const cy = y - 420; c.fillStyle = INK; c.beginPath(); c.arc(x, cy, r + 10, Math.PI, 0); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, cy, r, Math.PI, 0); c.fill(); c.fillStyle = INK; for (let i = -2; i <= 2; i++) c.fillRect(x + i * r * 0.4 - 3, cy - r + 8, 6, r - 8); c.fillRect(x - 5, cy, 10, 230); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(x - r * 0.3, cy - r * 0.45, r * 0.35, Math.PI, Math.PI * 1.7); c.fill(); }
function shelter(x, y) { c.fillStyle = INK; c.fillRect(x - 380, y - 600, 760, 40); c.fillRect(x - 360, y - 560, 24, 560); c.fillRect(x + 336, y - 560, 24, 560); c.fillStyle = '#3a5a7a'; c.fillRect(x - 372, y - 592, 744, 26); c.fillStyle = 'rgba(160,200,240,.18)'; c.fillRect(x - 336, y - 560, 672, 470); bench(x, y); }
function dog(x, y, t, o = {}) { const d = o.dir || 1; c.save(); c.translate(x, y); c.scale(d, 1); c.fillStyle = INK; c.fillRect(-84, -134, 168, 84); c.fillRect(70, -170, 82, 72); c.fillRect(-84, -54, 26, 54); c.fillRect(-30, -54, 26, 54); c.fillRect(30, -54, 26, 54); c.fillRect(64, -54, 26, 54); c.fillStyle = '#c9965a'; c.fillRect(-78, -128, 156, 72); c.fillRect(76, -164, 70, 60); c.fillStyle = '#7a4a22'; c.fillRect(100, -178, 22, 40); c.fillStyle = INK; c.fillRect(124, -146, 12, 12); c.fillRect(144, -132, 14, 14); c.save(); c.translate(-84, -120); c.rotate(-0.7 + Math.sin(t * 14) * 0.4); c.fillStyle = INK; c.fillRect(-60, -9, 66, 18); c.restore(); c.restore(); }
function ground2(loc, t, o = {}) { if (loc === 'room') room(t, o); else { plaza(t, { dawn: o.dawn || 0, fountain: 0 }); layer(1, 1); if (o.shelter) shelter(-100, 0); else if (o.bench) bench(230, 0); } }
const eliB = (x, t, o = {}) => { c.globalAlpha = ELI_A(t); blocky(x, 0, Object.assign({}, ELI, { s: 1.5, t }, o)); c.globalAlpha = 1; };
const lilyB = (x, t, o = {}) => blocky(x, 0, Object.assign({}, LILY, { s: 1.5, t }, o));
const CHAT = [[P(8), 'Kid', '#ffcf6b', "Sorry, I'll forget your name by lunch."], [P(14), 'Lily_x', '#ffd98a', "Thank you! What's your name?"], [P(16), 'Lily_x', '#ffd98a', 'I will.'], [P(19), 'Mom', '#e8c8ff', 'I will never forget you.'], [P(37), 'Lily_x', '#ffd98a', 'Thank you, Eli.']];
function chat(t) { const on = CHAT.filter(m => t >= m[0] + 0.05 && t < m[0] + 2.6); const el = $('chat'); el.style.opacity = on.length ? 1 : 0; el.innerHTML = on.map(m => { const n = Math.floor(clamp((t - m[0]) / 0.9) * m[3].length); return `<b style="color:${m[2]}">${m[1]}:</b> ${m[3].slice(0, n)}${n < m[3].length ? '|' : ''}`; }).join('<br>'); }
const CHAPS = [[P(12), 'RAINY MORNING', 'THE UMBRELLA'], [P(30) + 0.1, 'LAST MORNING', 'BUS STOP']];
const BADGES = [[1.4, P(2), 'r', 'REMEMBERED BY: 3'], [P(3), P(4), 'g', 'NUMBER = PEOPLE WHO REMEMBER YOU'], [P(4), P(5), 'r', 'ZERO = FADE AWAY'], [P(22), P(23), 'r', 'BELOW 10 = FLICKER'], [P(38), P(40), 'g', '3  →  247']];
const PUNCH = [0.1, P(2), P(5), P(9), P(12), P(16), P(19), P(22), P(28), P(32), P(34), P(36), P(38), P(42)];
function renderAt(t) {
  let fx = { bloom: 0.5 }, dark = 0, flash = 0, end = 0, red = 0;
  const en = ELI_N(t);
  const A = (loc, cx, cy, z, fn, o = {}) => tt => { camAt(cx, cy, z, t, { hand: o.hand ?? 4 }); ground2(loc, t, o); layer(1, 1); fn(tt); if (o.rain) rain(t, o.rain); fx = { bloom: o.bloom ?? 0.5, vig: o.vig }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
  const eli = (x, o = {}) => { eliB(x, t, o); if (!o.notag) count(x, -430 - (o.cs ? 60 : 0), en, CY, t, o.cs || 1); };
  const lily = (x, o = {}) => lilyB(x, t, o);
  const crowd = (o = {}) => [-700, -480, 520, 720].forEach((x, i) => { blocky(x, 0, Object.assign({}, MOB[i], { s: 1.4, t, face: o.face || 'flat', dir: i >= 2 ? -1 : 1, jump: o.jump ? -Math.abs(Math.sin(t * 6 + i * 2)) * 70 : 0 })); if (o.cnt) count(x, -470, o.cnt[i], '#8fd6ff', t); });
  const S = [
    [0, A('plaza', 0, -430, 2.4, tt => { eli(0, { face: 'sad', cs: 2 }); }, { hand: 12, flash: 0.2, vig: 0.95 })],
    [1.3, A('plaza', 0, -400, 0.95, tt => { crowd({ cnt: [212, 98, 340, 150] }); eli(0, { face: 'sad' }); }, { hand: 8 })],
    [P(2), A('plaza', 0, -430, 0.9, tt => { crowd({ cnt: [212, 98, 340, 150], face: 'smile' }); eli(0, { face: 'sad' }); })],
    [P(3), A('plaza', 520, -470, 2.3, tt => { crowd({ cnt: [212, 98, 340, 150] }); }, { bloom: 0.6 })],
    [P(4), A('plaza', 0, -400, 2.0, tt => { eli(0, { face: 'sad', tilt: 0.1 }); }, { vig: 0.95, dark: 0.12 })],
    [P(5), A('plaza', 0, -420, 1.1, tt => { crowd({ face: 'smile', cnt: [60, 80, 75, 90] }); eli(0, { face: 'smile' }); }, { dawn: 1, bloom: 0.6, flash: 0.15 })],
    [P(6), A('room', 40, -330, 1.2, tt => { eli(-150, { face: 'flat', dir: 1 }); c.fillStyle = INK; c.fillRect(150, -190, 230, 190); c.fillStyle = '#b08a52'; c.fillRect(158, -182, 214, 174); c.fillStyle = INK; c.fillRect(150, -110, 230, 8); })],
    [P(7), A('plaza', 0, -400, 1.3, tt => { crowd({ face: 'flat' }); eli(0, { face: 'sad', dir: 1 }); })],
    [P(8), A('plaza', 150, -420, 1.2, tt => { blocky(380, 0, Object.assign({}, BUL, { s: 1.4, t, face: 'smile', dir: -1 })); count(380, -470, 120, '#ffcf6b', t); eli(-100, { face: 'o', dir: 1 }); })],
    [P(9), A('plaza', 0, -450, 2.3, tt => { eli(0, { face: 'o', cs: 1.8 }); }, { bloom: 0.6, dark: 0.05 })],
    [P(10), A('plaza', 200, -330, 1.3, tt => { eli(230, { face: 'sad', dir: -1, tilt: 0.08 }); }, { bench: 1, vig: 0.95 })],
    [P(11), A('plaza', 0, -380, 0.8, tt => { crowd({ face: 'smile', jump: 1 }); eli(300, { face: 'sad', dir: -1 }); }, { bench: 1 })],
    [P(12), A('plaza', -60, -380, 1.0, tt => { lily(-120, { face: 'sad', dir: 1, tilt: 0.12 }); eli(560 - tt * 90, { face: 'flat', dir: -1, walk: wk(t) }); }, { shelter: 1, rain: 1, dark: 0.12 })],
    [P(13), A('plaza', 40, -420, 1.4, tt => { lily(-120, { face: 'smile', dir: 1 }); eli(200, { face: 'smile', dir: -1, armL: 1.2 }); umb(-100, 0, UC[1], t, { k: ease(tt / 0.5) }); }, { rain: 0.8, bloom: 0.6 })],
    [P(14), A('plaza', -120, -470, 2.5, tt => { lily(-120, { face: 'smile', dir: 1 }); umb(-100, 0, UC[1], t); }, { rain: 0.6, bloom: 0.6 })],
    [P(15), A('plaza', 200, -440, 2.4, tt => { eli(200, { face: 'sad', dir: -1 }); }, { rain: 0.8, vig: 0.95 })],
    [P(16), A('plaza', -120, -470, 2.7, tt => { lily(-120, { face: 'smile', dir: 1 }); umb(-100, 0, UC[1], t); }, { rain: 0.5, bloom: 0.7, flash: 0.15 })],
    [P(17), A('plaza', 0, -400, 1.3, tt => { eli(-300 + tt * 140, { face: 'sad', dir: 1, walk: wk(t) }); }, { rain: 1, dark: 0.15 })],
    [P(18), A('room', -100, -440, 2.4, tt => { eli(-120, { face: 'o', armL: 1.3, armR: 1.3, cs: 1.5 }); }, { hand: 14, flash: 0.15 })],
    [P(19), A('room', 100, -420, 2.2, tt => { blocky(100, 0, Object.assign({}, MOM2, { s: 1.5, t, face: 'sad' })); }, { bloom: 0.65 })],
    [P(20), A('room', 0, -340, 1.15, tt => { blocky(-420, 0, Object.assign({}, MOM2, { s: 1.5, t, face: 'smile' })); blocky(-60, 0, Object.assign({}, DAD, { s: 1.5, t, face: 'smile' })); dog(300, 0, t); eli(560, { face: 'sad', dir: -1 }); })],
    [P(21), A('room', 300, -250, 2.6, tt => { dog(300, 0, t); }, { bloom: 0.6 })],
    [P(22), A('room', 560, -440, 2.3, tt => { eli(560, { face: 'o', dir: -1, cs: 1.8 }); }, { vig: 0.95, dark: 0.1, hand: 12 })],
    [P(23), A('plaza', 0, -420, 1.4, tt => { crowd({ face: 'smile' }); eli(0, { face: 'sad' }); })],
    [P(24), A('plaza', 0, -420, 1.0, tt => { crowd({ face: 'flat' }); eli(0, { face: 'sad', tilt: 0.1 }); }, { vig: 0.95 })],
    [P(25), A('plaza', 60, -420, 1.3, tt => { eli(-100, { face: 'smile', armL: 1.0 + Math.sin(t * 12) * 0.4, dir: 1 }); blocky(500 - tt * 560, 0, Object.assign({}, MOB[1], { s: 1.4, t, face: 'flat', dir: -1, walk: wk(t) })); })],
    [P(26), A('plaza', 250, -420, 1.8, tt => { blocky(380, 0, Object.assign({}, BUL, { s: 1.5, t, face: 'o', dir: -1 })); eli(-100, { face: 'sad', notag: 1 }); }, {})],
    [P(27), A('plaza', 250, -420, 1.8, tt => { blocky(380, 0, Object.assign({}, BUL, { s: 1.5, t, face: 'flat', dir: -1 })); }, { dark: 0.1 })],
    [P(28), A('plaza', 0, -440, 2.5, tt => { eli(0, { face: 'sad', cs: 1.6 }); }, { vig: 0.95, dark: 0.18 })],
    [P(29), A('plaza', 0, -440, 2.8, tt => { eli(0, { face: 'sad', tilt: 0.15, cs: 1.6 }); }, { vig: 0.93, dark: 0.3 })],
    [P(30), A('plaza', -60, -380, 1.1, tt => { eli(500 - tt * 120, { face: 'flat', dir: -1, walk: wk(t) }); }, { shelter: 1, dawn: 0.6, dark: 0.1 })],
    [P(31), A('plaza', -60, -380, 1.3, tt => { eli(-100, { face: 'smile', dir: 1 }); }, { shelter: 1, dawn: 1, bloom: 0.7 })],
    [P(32), A('plaza', -100, -420, 1.4, tt => { eli(-80, { face: 'o', dir: 1 }); lily(520 - tt * 220, { face: 'smile', dir: -1, walk: wk(t) }); }, { dawn: 1, shelter: 1, hand: 8, flash: 0.2 })],
    [P(33), A('plaza', 0, -400, 0.85, tt => { eli(-420, { face: 'o', dir: 1 }); lily(200, { face: 'smile', dir: -1 }); [420, 540, 660, 780, 900].forEach((x, i) => blocky(x, 0, Object.assign({}, MOB[i % 4], { s: 1.4, t, face: 'smile', dir: -1 }))); }, { dawn: 1, bloom: 0.6 })],
    [P(34), A('plaza', 200, -450, 2.2, tt => { lily(200, { face: 'smile', dir: -1, armL: 1.5 }); }, { dawn: 1, bloom: 0.65, flash: 0.15 })],
    [P(35), A('plaza', 400, -400, 1.0, tt => { [320, 440, 560, 680, 800].forEach((x, i) => blocky(x, 0, Object.assign({}, MOB[i % 4], { s: 1.4, t, face: 'smile', dir: -1, jump: -Math.abs(Math.sin(t * 6 + i * 2)) * 70 }))); lily(200, { face: 'smile', dir: -1 }); }, { dawn: 1, bloom: 0.6, hand: 8 })],
    [P(36), A('plaza', 250, -420, 0.8, tt => { [240, 400, 560, 720, 880, 1040].forEach((x, i) => { blocky(x, 0, Object.assign({}, MOB[i % 4], { s: 1.4, t, face: 'smile', dir: -1 })); umb(x, 0, UC[i % 6], t, { k: ease(clamp(tt / 0.6 - i * 0.12)) }); }); lily(100, { face: 'smile', dir: -1 }); umb(100, 0, UC[1], t); eli(-420, { face: 'o', dir: 1 }); }, { dawn: 1, bloom: 0.7 })],
    [P(37), A('plaza', 100, -460, 2.4, tt => { lily(100, { face: 'smile', dir: -1 }); umb(100, 0, UC[1], t); }, { dawn: 1, bloom: 0.75 })],
    [P(38), A('plaza', -400, -440, 2.2, tt => { eli(-420, { face: 'o', dir: 1, cs: 1.8 }); }, { dawn: 1, bloom: 0.8, flash: 0.35 })],
    [P(39), A('plaza', -420, -460, 2.6, tt => { eli(-420, { face: 'smile', dir: 1, cs: 2.2 }); }, { dawn: 1, bloom: 0.85, hand: 12, flash: 0.2 })],
    [P(40), A('plaza', -420, -300, 2.0, tt => { eli(-420, { face: 'smile', dir: 1, armL: 1.3, armR: 1.3 }); }, { dawn: 1, bloom: 0.75 })],
    [P(41), A('plaza', 100, -420, 1.0, tt => { eli(-300, { face: 'smile', dir: 1 }); lily(0, { face: 'smile', dir: 1 }); [260, 420, 580, 740].forEach((x, i) => { blocky(x, 0, Object.assign({}, MOB[i], { s: 1.4, t, face: 'smile', dir: -1 })); umb(x, 0, UC[(i + 2) % 6], t); }); }, { dawn: 1, bloom: 0.7 })],
    [P(42), A('plaza', -100, -420, 1.3, tt => { eli(-300, { face: 'smile', dir: 1 }); lily(0, { face: 'smile', dir: 1 }); end = clamp(tt / 0.3); dark = 0.45 * clamp(tt / 0.4); }, { dawn: 1, bloom: 0.5 })],
    [P(43), A('plaza', 0, -430, 2.4, tt => { eli(0, { face: 'sad', cs: 2 }); }, { hand: 12, vig: 0.95 })],
  ];
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, false); badgesIn(t, end > 0 ? [] : BADGES); chat(t);
  return true;
}
await boot(renderAt);
