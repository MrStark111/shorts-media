import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('timer_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const GREEN = '#6bffa8', RED = '#ff6b5e', CY = '#8fd6ff';
const captions = makeCaptions(TM, new Set(['ZERO', 'BROKEN', 'STRANGERS', 'MET', 'NEVER']), { 24: '#8fd6ff' });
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
function cd(v) { v = Math.max(0, Math.floor(v)); const f = n => String(n).padStart(2, '0'); return `${f(Math.floor(v / 3600) % 100)}:${f(Math.floor(v / 60) % 60)}:${f(v % 60)}`; }
function tmr(x, y, t, seed, o = {}) { if (o.zero) { const found = o.found; tag(x, y, found ? 'FOUND' : '00:00:00', found ? GREEN : (Math.sin(t * 7) > 0 ? RED : '#ffb0a8'), o.s || 1); } else tag(x, y, cd(90000 + seed * 9000 - t * 1 - (seed % 3) * 7), CY, o.s || 1); }
function mob(t, o = {}) { const xs = [-640, -400, 440, 640]; xs.forEach((x, i) => { const mx = x + (o.dx || 0) * (i >= 2 ? -1 : 1); blocky(mx, 0, Object.assign({}, MOB[i], { s: 1.4, t, face: o.face || 'smile', dir: i >= 2 ? -1 : 1, jump: o.jump ? -Math.abs(Math.sin(t * 6 + i * 2)) * 70 : 0, armL: o.arms || 0, armR: o.arms || 0 })); if (!o.notag) tmr(mx, -470, t, i + 1); }); }
function confetti(tt) { for (let i = 0; i < 70; i++) { const k = tt * (0.6 + hash(i) * 0.5); c.fillStyle = ['#ff6b5e', '#6bffa8', '#8fd6ff', '#ffd98a', '#ffb3e0'][i % 5]; c.fillRect(-300 + hash(i + 9) * 600 + Math.sin(k * 6 + i) * 30, -520 + k * 520 * (0.5 + hash(i + 4)) - 300 * (1 - clamp(k * 3)), 12, 20); } }

const CHAT = [[P(24) + 0.05, 'Jake_07', CY, 'took you long enough.'], [P(6) + 0.3, 'xX_pro_Xx', '#ffcf6b', 'nobody will ever like you']];
function chat(t) { const on = CHAT.filter(m => t >= m[0] && t < m[0] + 2.4); const el = $('chat'); el.style.opacity = on.length ? 1 : 0; el.innerHTML = on.map(m => { const n = Math.floor(clamp((t - m[0]) / 0.7) * m[3].length); return `<b style="color:${m[2]}">${m[1]}:</b> ${m[3].slice(0, n)}${n < m[3].length ? '|' : ''}`; }).join('<br>'); }
const CHAPS = [[P(2), 'DAY 1', 'TIMER: ACTIVE'], [P(11) + 0.2, 'DAY 400', 'SAME BENCH']];
const BADGES = [[P(5), P(6), 'r', 'BROKEN TIMER'], [P(18), P(19), 'a', 'ONLY COUNTS TO STRANGERS'], [P(19), P(20), 'a', 'ZERO ≠ NEVER'], [P(20), P(21), 'g', 'ALREADY MET'], [P(25), P(26), 'g', 'NOT BROKEN']];
const PUNCH = [P(0) + 0.1, P(3), P(9), P(14), P(19), P(20), P(24), P(25)];
const ca = (x, y, z, t, o) => camAt(x, y + 150 / z, z, t, o);
function renderAt(t) {
  let fx = {}, dark = 0, flash = 0, end = 0, red = 0;
  const NZ = tt => ({ zero: 1, found: t >= P(25) });
  const S = [
    [0, (tt) => { ca(0, -330, 1.6 - tt * 0.1, t, { hand: 3 }); plaza(t); layer(1, 1); mob(t, { notag: 0 }); nina(0, 0, t, { face: 'sad' }); tmr(0, -470, t, 0, NZ()); fx = { bloom: 0.5 }; }],
    [P(1), (tt) => { ca(0, -420, 0.8 + tt * 0.04, t, { hand: 3 }); plaza(t); layer(1, 1); mob(t, { jump: 1 }); nina(0, 0, t, { face: 'sad' }); tmr(0, -470, t, 0, NZ()); fx = {}; }],
    [P(2), (tt) => { ca(-640, -470, 2.6 - tt * 0.1, t, { hand: 2 }); plaza(t); layer(1, 1); mob(t, {}); fx = { bloom: 0.55 }; }],
    [P(3), (tt) => { ca(0, -470, 2.5 + tt * 0.08, t, { hand: 2 }); plaza(t); layer(1, 1); nina(0, 0, t, { face: 'sad' }); tmr(0, -470, t, 0, NZ(), { s: 1 }); fx = { bloom: 0.6 }; flash = 0.2 * clamp(1 - tt * 4); }],
    [P(4), (tt) => { ca(0, -330, 1.9, t, { hand: 3 }); plaza(t); layer(1, 1); nina(0, 0, t, { face: 'sad', tilt: 0.1 }); tmr(0, -470, t, 0, NZ()); fx = { vig: 0.95 }; }],
    [P(5), (tt) => { ca(-120, -380, 1.05, t, { hand: 4 }); plaza(t); layer(1, 1); nina(-100, 0, t, { face: 'sad' }); tmr(-100, -470, t, 0, NZ()); mob(t, { dx: ease(tt / 0.8) * 200, arms: 1.5, notag: 0 }); fx = {}; }],
    [P(6), (tt) => { ca(-100, -330, 2.2, t, { hand: 3 }); plaza(t); layer(1, 1); nina(-100, 0, t, { face: 'sad' }); tmr(-100, -470, t, 0, NZ()); fx = { vig: 0.95 }; dark = 0.1; }],
    [P(7), (tt) => { ca(-100, -250, 1.5 + tt * 0.1, t, { hand: 2 }); plaza(t); layer(1, 1); nina(-100, 0, t, { face: 'sad', tilt: 0.25 }); fx = { vig: 0.95 }; dark = 0.2; }],
    [P(8), (tt) => { ca(0, -420, 1.0, t, { hand: 3 }); plaza(t); layer(1, 1); blocky(-250 + ease(tt / 1.4) * 140, 0, Object.assign({}, MOB[1], { s: 1.4, t, face: 'smile', walk: t * 8 })); blocky(250 - ease(tt / 1.4) * 140, 0, Object.assign({}, MOB[0], { s: 1.4, t, face: 'smile', dir: -1, walk: t * 8 + 2 })); tmr(-250 + ease(tt / 1.4) * 140, -470, t, 2, {}); tag(250 - ease(tt / 1.4) * 140, -470, cd(Math.max(0, 3 - tt * 2.2)), CY); fx = {}; }],
    [P(9), (tt) => { ca(0, -380, 1.3 - tt * 0.05, t, { hand: 3 }); plaza(t); layer(1, 1); blocky(-70, 0, Object.assign({}, MOB[1], { s: 1.4, t, face: 'smile', armL: 1.4, armR: 1.4 })); blocky(70, 0, Object.assign({}, MOB[0], { s: 1.4, t, face: 'smile', dir: -1, armL: 1.4, armR: 1.4 })); tag(0, -470, 'MET!', GREEN); confetti(tt); fx = { bloom: 0.6 }; flash = 0.25 * clamp(1 - tt * 3); }],
    [P(10), (tt) => { ca(-90, -380, 1.3, t, { hand: 3 }); plaza(t); layer(1, 1); nina(-100, 0, t, { face: 'smile', armL: 1.0 + Math.sin(t * 14) * 0.3, armR: 1.0 - Math.sin(t * 14) * 0.3 }); tmr(-100, -470, t, 0, NZ()); fx = {}; }],
    [P(11), (tt) => { ca(150, -380, 1.0, t, { hand: 3 }); plaza(t, { bench: 1 }); layer(1, 1); nina(80, 0, t, { face: 'smile' }); tmr(80, -470, t, 0, NZ()); fx = {}; }],
    [P(12), (tt) => { ca(280, -380, 1.5 + tt * 0.1, t, { hand: 3 }); plaza(t, { bench: 1 }); layer(1, 1); nina(80, 0, t, { face: 'smile' }); jake(380, 0, t, { dir: -1, face: 'smile' }); tmr(380, -470, t, 0, NZ()); fx = { bloom: 0.5 }; }],
    [P(13), (tt) => { ca(380, -470, 2.6, t, { hand: 2 }); plaza(t, { bench: 1 }); layer(1, 1); jake(380, 0, t, { dir: -1, face: 'smile' }); tmr(380, -470, t, 0, NZ()); fx = { bloom: 0.6 }; }],
    [P(14), (tt) => { ca(230, -470, 2.0, t, { hand: 3 }); plaza(t, { bench: 1 }); layer(1, 1); nina(80, 0, t, { face: 'o' }); jake(380, 0, t, { dir: -1, face: 'smile' }); tmr(80, -470, t, 0, NZ()); tmr(380, -470, t, 0, NZ()); fx = { bloom: 0.6 }; }],
    [P(15), (tt) => { ca(130, -360, 1.7 + tt * 0.05, t, { hand: 3 }); plaza(t, { bench: 1 }); layer(1, 1); nina(80, 0, t, { face: 'o', look: 3 }); jake(380, 0, t, { dir: -1, face: 'smile' }); fx = { vig: 0.95 }; dark = 0.1; }],
    [P(16), (tt) => { ca(-100, -420, 0.8, t, { hand: 4 }); plaza(t, { fountain: 1 }); layer(1, 1); mob(t, { notag: 1 }); nina(-60, 0, t, { face: 'o' }); jake(220, 0, t, { dir: -1, face: 'smile' }); fx = {}; }],
    [P(17), (tt) => { ca(-120, -380, 1.4 + tt * 0.06, t, { hand: 3 }); plaza(t, { fountain: 1 }); layer(1, 1); blocky(-240, 0, Object.assign({}, GRAN, { s: 1.5, t, face: 'smile', dir: 1 })); nina(80, 0, t, { face: 'o', dir: -1 }); fx = {}; }],
    [P(18), (tt) => { ca(-240, -380, 2.2, t, { hand: 3 }); plaza(t, { fountain: 1 }); layer(1, 1); blocky(-240, 0, Object.assign({}, GRAN, { s: 1.5, t, face: 'smile', armR: 0.8 })); fx = { bloom: 0.5 }; }],
    [P(19), (tt) => { ca(0, -470, 2.4, t, { hand: 3 }); plaza(t); layer(1, 1); nina(0, 0, t, { face: 'o' }); tmr(0, -470, t, 0, NZ()); fx = { bloom: 0.6 }; }],
    [P(20), (tt) => { ca(230, -470, 2.0 - tt * 0.1, t, { hand: 2 }); plaza(t, { bench: 1 }); layer(1, 1); nina(80, 0, t, { face: 'o' }); jake(380, 0, t, { dir: -1, face: 'smile' }); tmr(80, -470, t, 0, NZ()); tmr(380, -470, t, 0, NZ()); fx = { bloom: 0.65 }; }],
    [P(21), (tt) => { ca(130 + tt * 60, -380, 1.5, t, { hand: 3 }); plaza(t, { bench: 1 }); layer(1, 1); nina(80, 0, t, { face: 'o', dir: 1, look: 3 }); jake(380, 0, t, { dir: -1, face: 'smile' }); fx = {}; }],
    [P(22), (tt) => { ca(230, -380, 1.1 + tt * 0.04, t, { hand: 3 }); plaza(t, { bench: 1, dawn: 0.25 }); layer(1, 1); nina(80, 0, t, { face: 'smile' }); jake(380, 0, t, { dir: -1, face: 'smile' }); fx = { bloom: 0.55 }; }],
    [P(23), (tt) => { ca(380, -330, 2.4, t, { hand: 2 }); plaza(t, { bench: 1, dawn: 0.3 }); layer(1, 1); jake(380, 0, t, { dir: -1, face: 'smile' }); fx = { bloom: 0.55 }; }],
    [P(24), (tt) => { ca(300, -380, 1.6, t, { hand: 3 }); plaza(t, { bench: 1, dawn: 0.35 }); layer(1, 1); nina(80, 0, t, { face: 'o' }); jake(380, 0, t, { dir: -1, face: 'smile' }); fx = { bloom: 0.55 }; }],
    [P(25), (tt) => { ca(80, -470, 2.2, t, { hand: 3 }); plaza(t, { dawn: 0.4 }); layer(1, 1); nina(80, 0, t, { face: 'smile' }); tmr(80, -470, t, 0, NZ()); fx = { bloom: 0.65 }; flash = 0.2 * clamp(1 - tt * 4); }],
    [P(26), (tt) => { ca(230, -420, lerp(1.4, 0.95, tt / 2.0), t, { hand: 3 }); plaza(t, { bench: 1, dawn: 0.5 }); layer(1, 1); nina(80, 0, t, { face: 'smile' }); jake(380, 0, t, { dir: -1, face: 'smile' }); tmr(80, -470, t, 0, NZ()); tmr(380, -470, t, 0, NZ()); fx = { bloom: 0.6 }; }],
    [P(27), (tt) => { ca(230, -420, 0.95, t, { hand: 2 }); plaza(t, { bench: 1, dawn: 0.55 }); layer(1, 1); nina(80, 0, t, { face: 'smile' }); jake(380, 0, t, { dir: -1, face: 'smile' }); tmr(80, -470, t, 0, NZ()); tmr(380, -470, t, 0, NZ()); dark = 0.4 * clamp(tt / 0.4); end = clamp(tt / 0.3); fx = { bloom: 0.5 }; }],
    [P(28), (tt) => { ca(0, -330, 1.6 - tt * 0.05, t, { hand: 3 }); plaza(t); layer(1, 1); mob(t, {}); nina(0, 0, t, { face: 'sad' }); tmr(0, -470, t, 0, { zero: 1, found: false }); fx = { bloom: 0.5 }; }],
  ];
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0;
  $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, false); badgesIn(t, end > 0 ? [] : BADGES); chat(t);
  return true;
}
await boot(renderAt);
