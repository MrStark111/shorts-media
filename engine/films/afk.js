import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('afk_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const SAMC = '#8fd6ff';
const captions = makeCaptions(TM, new Set(['AFK', 'HOSPITAL', 'STAYED']), { 17: SAMC, 19: SAMC });
const SAM = { shirt: '#2d6fd8', pants: '#1f2a3d', skin: '#d8b04a', hair: '#1a1410', name: 'Sam_AFK', tagCol: '#ff6b5e' };
const LILY = { shirt: '#b04a8f', pants: '#2a2236', hair: '#2a1712', long: 1, skin: '#d8b04a', name: 'Lily_x', tagCol: '#ffb3e0' };
const MOB = [{ shirt: '#d8402f', pants: '#2b2b33', skin: '#c99a3a', hair: '#111' }, { shirt: '#3aa860', pants: '#222c33', skin: '#e0b84a', hair: '#5a3a1a' }, { shirt: '#d8a83a', pants: '#2a2a40', skin: '#d8b04a' }];

function sky(t, k) { // k 0=nuit 1=aube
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
}
function sam(x, y, t, o = {}) { blocky(x, y, Object.assign({}, SAM, { s: 1.5, t, face: 'flat' }, o)); }
function lily(x, y, t, o = {}) { blocky(x, y, Object.assign({}, LILY, { s: 1.5, t }, o)); }
function afkTag(x, y, s = 1) { c.save(); c.font = `${Math.round(34 * s)}px IE`; c.textAlign = 'center'; c.fillStyle = 'rgba(200,30,20,.9)'; c.fillRect(x - 70 * s, y - 28 * s, 140 * s, 44 * s); c.fillStyle = '#fff'; c.fillText('[AFK]', x, y + 8 * s); c.restore(); }
function mob(t, tt, o = {}) { const xs = [-560, -330, 380], base = o.walk || 0; xs.forEach((x, i) => { const mx = x + (o.dx || 0) * (i === 2 ? -1 : 1); blocky(mx, 0, Object.assign({}, MOB[i], { s: 1.4, t, face: o.face || 'smile', dir: i === 2 ? -1 : 1, jump: o.jump ? -Math.abs(Math.sin(t * 6 + i * 2)) * 70 : 0, walk: o.stride ? t * 9 + i : undefined, armL: o.arms || 0, armR: o.arms || 0 })); }); }
function monitor(x, y, s, t, o = {}) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.fillRect(-290, -190, 580, 360); c.fillRect(-30, 170, 60, 110); c.fillRect(-120, 270, 240, 20);
  c.fillStyle = '#0a1226'; c.fillRect(-270, -172, 540, 324); c.fillStyle = '#0d1a2a'; c.fillRect(-270, 40, 540, 112);
  blocky(0, 120, Object.assign({}, SAM, { s: 0.5, name: '', face: 'flat', t }));
  if (o.lily) blocky(-90, 120, Object.assign({}, LILY, { s: 0.5, name: '', t, view: 'back' }));
  c.restore();
}
function bedroom(t, o = {}) {
  screen(); c.fillStyle = '#04050a'; c.fillRect(0, 0, W, H); layer(1, 1);
  c.fillStyle = '#0b0d16'; c.fillRect(-1400, -1600, 2800, 1600); c.fillStyle = INK; c.fillRect(380, -1250, 420, 520); c.fillStyle = '#0d1a38'; c.fillRect(395, -1235, 390, 490); c.fillStyle = '#e6ecf8'; c.fillRect(640, -1180, 60, 60);
  c.fillStyle = '#120d0a'; c.fillRect(-1400, 0, 2800, 900); c.fillStyle = INK; c.fillRect(-640, -330, 1000, 40); c.fillStyle = '#2a1d14'; c.fillRect(-640, -326, 980, 28);
  monitor(-140, -620, 1, t, o); glow(-140, -470, 760, '120,200,255', 0.28);
  if (o.lily !== false) blocky(-140, 250, Object.assign({}, LILY, { view: 'back', s: 1.7, t, name: '' }));
}
function hospital(t, o = {}) {
  screen(); c.fillStyle = '#03080c'; c.fillRect(0, 0, W, H); layer(1, 1);
  c.fillStyle = '#0a1418'; c.fillRect(-1400, -1500, 2800, 1500); c.fillStyle = '#071014'; c.fillRect(-1400, 0, 2800, 900);
  // bande murale + fenêtre
  c.fillStyle = '#10272c'; c.fillRect(-1400, -420, 2800, 30);
  c.fillStyle = INK; c.fillRect(300, -1200, 360, 480); c.fillStyle = '#0d1a38'; c.fillRect(312, -1188, 336, 456); c.fillStyle = '#e6ecf8'; c.fillRect(520, -1120, 40, 40);
  // lit
  c.fillStyle = INK; c.fillRect(-640, -230, 1000, 230); c.fillStyle = '#2a3a44'; c.fillRect(-630, -220, 980, 70); c.fillStyle = '#c9d6dc'; c.fillRect(-630, -300, 980, 90); c.fillStyle = '#90a8b4'; c.fillRect(-100, -290, 450, 80);
  c.fillStyle = INK; c.fillRect(-660, -360, 40, 360); c.fillRect(340, -300, 40, 300);
  c.save(); c.translate(-420, -330); c.rotate(-Math.PI / 2 + 0.08); blocky(0, 0, Object.assign({}, SAM, { s: 1.0, t, name: '', face: o.face || 'flat' })); c.restore();
  // moniteur cardiaque
  c.fillStyle = INK; c.fillRect(480, -760, 300, 220); c.fillStyle = '#041a10'; c.fillRect(490, -750, 280, 200); c.strokeStyle = '#39ff88'; c.lineWidth = 5; c.beginPath();
  for (let i = 0; i <= 56; i++) { const x = 496 + i * 4.8, ph = (i / 14 + t * 0.9) % 1, y = -650 + (ph > 0.42 && ph < 0.5 ? -ph * 0 - 80 * Math.sin((ph - 0.42) / 0.08 * Math.PI) : 0) + (ph > 0.5 && ph < 0.56 ? 40 * Math.sin((ph - 0.5) / 0.06 * Math.PI) : 0); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); glow(630, -650, 300, '57,255,136', 0.18);
  if (o.nurse) { blocky(520, 330, Object.assign({}, { shirt: '#e8eef0', pants: '#8fb7c8', skin: '#d8b04a', hair: '#3a2a1a', s: 1.5, t, face: 'smile', armL: 0.2, armR: 1.35 })); c.save(); c.translate(380, 120); c.rotate(-0.25); c.fillStyle = INK; c.fillRect(-60, -80, 120, 160); c.fillStyle = '#9fd3ff'; c.fillRect(-52, -72, 104, 144); glow(0, 0, 200, '140,210,255', 0.5); c.restore(); }
  glow(-300, -420, 500, '120,200,255', 0.1);
}
const CHAT = [[P(12) + 2.2, 'xX_pro_Xx', '#ffcf6b', 'why do you stand next to the AFK kid?'], [P(13) + 0.6, 'Lily_x', '#ffb3e0', 'someone should.'], [P(18), 'Sam_AFK', SAMC, "don't leave yet"], [P(19) - 0.1, 'Sam_AFK', SAMC, 'thank you for staying'], [P(26) + 0.9, 'Lily_x', '#ffb3e0', "i'm not going anywhere"]];
function chat(t) {
  const on = CHAT.filter(m => t >= m[0] && t < m[0] + 3.2); const el = $('chat'); el.style.opacity = on.length ? 1 : 0;
  el.innerHTML = on.map(m => { const n = Math.floor(clamp((t - m[0]) / 0.9) * m[3].length); return `<b style="color:${m[2]}">${m[1]}:</b> ${m[3].slice(0, n)}${n < m[3].length ? '|' : ''}`; }).join('<br>');
}
const CHAPS = [[P(1), 'DAY 1', 'SERVER #4821'], [P(2), 'DAY 9', ''], [P(3), 'DAY 30', ''], [P(11) + 0.1, 'NIGHT 12', 'STILL HERE'], [P(11) + 0.9, 'NIGHT 40', 'STILL HERE'], [P(14), 'DAY 99', '3:00 AM']];
const BADGES = [[P(6), P(6) + 0.55, 'r', 'NO FRIENDS'], [P(6) + 0.55, P(6) + 1.1, 'a', 'NO EMOTES'], [P(6) + 1.1, P(7), 'a', 'NO CHAT'], [P(4), P(5), 'r', '[AFK] · 30 DAYS'], [P(22), P(24), 'r', 'ROOM 214 · ICU']];
const PUNCH = [P(1), P(15), P(17), P(21), P(22)];

const ca = (x, y, z, t, o) => camAt(x, y + 150 / z, z, t, o);
function renderAt(t) {
  let fx = {}, dark = 0, flash = 0, end = 0, red = 0, clock = '';
  const S = [
    [0, (tt) => { ca(0, -330, 2.0 - tt * 0.05, t, { hand: 3 }); plaza(t); layer(1, 1); sam(0, 0, t); afkTag(0, -480); fx = { bloom: 0.4 }; }],
    [P(1), (tt) => { ca(0, -380, 0.95, t, { hand: 3 }); plaza(t); layer(1, 1); sam(0, 0, t); mob(t, tt, { jump: 1, face: 'smile' }); fx = {}; }],
    [P(2), (tt) => { ca(-60, -380, 1.0, t, { hand: 4 }); plaza(t); layer(1, 1); sam(ease(tt / 1.2) * 60, 0, t, { tilt: 0.12 * ease(tt / 1.2) }); mob(t, tt, { dx: ease(tt / 1.5) * 230, stride: 1, arms: 1.3 }); fx = {}; }],
    [P(3), (tt) => { ca(0, -380, lerp(0.95, 0.75, tt / 1.6), t, { hand: 3 }); plaza(t); layer(1, 1); sam(0, 0, t); xsDeparting(tt); fx = { vig: 0.95 }; dark = 0.2; }],
    [P(4), (tt) => { ca(0, -300, 2.3, t, { hand: 3 }); plaza(t); layer(1, 1); sam(0, 0, t); afkTag(0, -480); fx = { bloom: 0.5 }; }],
    [P(5), (tt) => { camAt(-140, -600, 1.5 + tt * 0.06, t, { hand: 3 }); bedroom(t); fx = { bloom: 0.55 }; }],
    [P(6), (tt) => { ca(0, -330, 1.9, t, { hand: 3 }); plaza(t); layer(1, 1); sam(0, 0, t); fx = {}; }],
    [P(7), (tt) => { ca(0, -300, 2.6 + tt * 0.1, t, { hand: 2 }); plaza(t); layer(1, 1); sam(0, 0, t); fx = { vig: 0.95 }; }],
    [P(8), (tt) => { ca(-200, -380, 1.0, t, { hand: 4 }); plaza(t); layer(1, 1); sam(340, 0, t); lily(-700 + ease(tt / 2.0) * 780, 0, t, { dir: 1, walk: tt < 2.0 ? t * 9 : undefined, name: tt < 0.4 ? '' : 'Lily_x' }); fx = {}; }],
    [P(9), (tt) => { ca(30, -380, 1.15 + tt * 0.03, t, { hand: 3 }); plaza(t); layer(1, 1); sam(340, 0, t); lily(80, 0, t, { dir: 1, face: 'smile' }); fx = {}; }],
    [P(10), (tt) => { ca(160, -380, 1.5 + tt * 0.1, t, { hand: 2 }); plaza(t); layer(1, 1); sam(340, 0, t); lily(80, 0, t, { dir: 1, face: 'smile', look: 3 }); fx = { bloom: 0.5 }; }],
    [P(11), (tt) => { ca(160, -380, 1.0, t, { hand: 3 }); const k = (tt / 1.8) % 1; plaza(t, { dawn: seg(k, 0.5, 0.95) * (1 - seg(k, 0.95, 1)) * 0.0 }); layer(1, 1); sam(340, 0, t); lily(80, 0, t, { dir: 1, face: 'smile' }); fx = {}; dark = 0.12 * Math.abs(Math.sin(tt * 4)); }],
    [P(12), (tt) => { ca(160, -380, 1.05, t, { hand: 3 }); plaza(t); layer(1, 1); sam(340, 0, t); lily(80, 0, t, { dir: 1 }); blocky(-420, 0, Object.assign({}, MOB[0], { s: 1.4, t, name: 'xX_pro_Xx', tagCol: '#ffcf6b', face: 'smile' })); fx = {}; }],
    [P(13), (tt) => { ca(60, -380, 1.5, t, { hand: 3 }); plaza(t); layer(1, 1); sam(340, 0, t); lily(80, 0, t, { dir: 1, face: 'smile', look: 3 }); fx = { bloom: 0.5 }; }],
    [P(14), (tt) => { camAt(-140, -600, 1.2 + tt * 0.1, t, { hand: 3 }); bedroom(t); clock = '3:00 AM'; fx = { bloom: 0.55 }; }],
    [P(15), (tt) => { ca(240, -330, 2.2, t, { hand: 3 }); plaza(t); layer(1, 1); sam(340 + (tt > 0.5 ? Math.min(40, (tt - 0.5) * 120) : 0), 0, t, { walk: tt > 0.5 && tt < 0.9 ? t * 9 : undefined, face: 'flat' }); fx = { glitch: clamp(1 - Math.abs(tt - 0.4) * 6), bloom: 0.5 }; }],
    [P(16), (tt) => { ca(180, -330, 1.8, t, { hand: 3 }); plaza(t); layer(1, 1); sam(380, 0, t, { dir: tt > 0.7 ? -1 : 1, face: tt > 1.0 ? 'smile' : 'flat' }); lily(80, 0, t, { dir: 1, face: 'o' }); fx = { bloom: 0.5 }; }],
    [P(17), (tt) => { ca(280, -420, 2.4, t, { hand: 2 }); plaza(t); layer(1, 1); sam(380, 0, t, { dir: -1, face: 'smile' }); fx = { bloom: 0.6 }; }],
    [P(18), (tt) => { camAt(-140, -600, 1.6, t, { hand: 3 }); bedroom(t); fx = { bloom: 0.55 }; }],
    [P(19), (tt) => { ca(180, -420, 1.4, t, { hand: 2 }); plaza(t); layer(1, 1); sam(380, 0, t, { dir: -1, face: 'smile' }); lily(80, 0, t, { face: 'o' }); fx = { bloom: 0.6 }; flash = 0.25 * clamp(1 - tt * 3); }],
    [P(20), (tt) => { ca(80, -420, 2.6, t, { hand: 5 }); plaza(t); layer(1, 1); lily(80, 0, t, { dir: 1, face: 'o' }); fx = { dark: 0.1 }; red = 0.2; }],
    [P(21), (tt) => { ca(280, -330, 2.0, t, { hand: 3 }); plaza(t); layer(1, 1); sam(380, 0, t, { dir: -1, face: 'flat' }); fx = { glitch: 0.5, vig: 0.95 }; dark = 0.25; }],
    [P(22), (tt) => { camAt(-100, -440, 1.1 + tt * 0.05, t, { hand: 3 }); hospital(t, {}); fx = { bloom: 0.5 }; }],
    [P(23), (tt) => { camAt(-380, -330, 2.0 + tt * 0.1, t, { hand: 2 }); hospital(t, {}); fx = { bloom: 0.5, vig: 0.95 }; }],
    [P(24), (tt) => { camAt(260, -300, 1.15, t, { hand: 3 }); hospital(t, { nurse: 1 }); fx = { bloom: 0.55 }; }],
    [P(25), (tt) => { ca(180, -380, 1.1 + tt * 0.04, t, { hand: 3 }); plaza(t, { dawn: 0.35 }); layer(1, 1); sam(380, 0, t, { dir: -1, face: 'smile' }); lily(80, 0, t, { face: 'smile' }); fx = { bloom: 0.55 }; }],
    [P(26), (tt) => { camAt(-140, -600, 1.2 + tt * 0.1, t, { hand: 3 }); bedroom(t, { lily: false }); fx = { bloom: 0.55 }; }],
    [P(27), (tt) => { ca(180, -420, lerp(1.2, 0.9, tt / 1.2), t, { hand: 2 }); plaza(t, { dawn: 0.55 }); layer(1, 1); sam(380, 0, t, { dir: -1, face: 'smile' }); lily(80, 0, t, { face: 'smile' }); dark = 0.4 * clamp(tt / 0.4); end = clamp(tt / 0.3); fx = { bloom: 0.5 }; }],
    [P(28), (tt) => { ca(0, -330, 2.0 + tt * 0.02, t, { hand: 3 }); plaza(t); layer(1, 1); sam(0, 0, t); afkTag(0, -480); fx = { bloom: 0.4 }; }],
  ];
  function xsDeparting(tt) { mob(t, tt, { dx: 230 + tt * 520, stride: 1 }); }
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0;
  $('time').textContent = clock;
  chapterIn(t, CHAPS); captions(t, false); badgesIn(t, end > 0 ? [] : BADGES); chat(t);
  return true;
}
await boot(renderAt);
