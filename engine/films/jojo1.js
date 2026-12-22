// ANIME RECAP — JoJo Part 1 (Phantom Blood). Visuels 100 % originaux (encre, manga gothique) : silhouettes génériques, aucun personnage ni logo de l'anime.
import { W, H, clamp, lerp, ease, seg, hash, INK, $, c, camAt, layer, screen, glow, shots, post, chapterIn, punchK, stick, boot } from './kit.js';
const TM = await (await fetch('jojo1_timing.json')).json();
const P = i => TM.phrases[i].start;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const KEY = { IMMORTEL: '#ff4a5a', MONSTRE: '#ff4a5a', SANG: '#ff4a5a', MALADE: '#b07aff', 'SOUPÇONS': '#ffd24a', SPOIL: '#ff4a5a', FAMILLES: '#ffd24a', CULTE: '#ff4a5a', 'ÉPISODES': '#7ab4ff', TUE: '#ff4a5a', 'HÉROS': '#7ab4ff', MASQUE: '#ffd24a', PIERRE: '#ffd24a', FOU: '#ff4a5a', JONATHAN: '#7ab4ff', JOESTAR: '#7ab4ff', DIO: '#ff4a5a', BRANDO: '#ff4a5a', 'ÉRINA': '#ff9ad0', DANNY: '#ffd24a', EMPOISONNE: '#b07aff', VAMPIRE: '#ff4a5a', SOLEIL: '#ffd24a', ONDE: '#ffd24a', "L'ONDE": '#ffd24a', ZEPPELI: '#7affb0', FONDRE: '#ffd24a', CORPS: '#ff4a5a', 'TÊTE': '#ff4a5a', EXPLOSE: '#ff9a3a', CERCUEIL: '#ffd24a', JOJO: '#ffd24a', NON: '#ff4a5a', CENT: '#ffd24a', MEURT: '#ff4a5a' };
const WDS = []; for (const w of TM.words) { if (/^[?!:;»]+$/.test(w.w) && WDS.length) { const p = WDS[WDS.length - 1]; WDS[WDS.length - 1] = Object.assign({}, p, { w: p.w + '\u00a0' + w.w, end: w.end }); } else WDS.push(w); }
const CH = []; { let cur = []; for (const w of WDS) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const ch = hide ? null : CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
  if (!ch) { el.innerHTML = ''; return; }
  el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '64px' : '74px';
  el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z0-9'À-Ý]/g, '');
    const col = act ? (KEY[clean] || '#f4f6f7') : 'rgba(200,205,208,.45)';
    return `<span style="color:${col};transform:scale(${act ? lerp(1.08, 1, k) : 1})">${U}</span>`; }).join('');
}
// ---------- palette / persos (silhouettes génériques) ----------
const HERO = { col: '#6a9ae8', back: '#3a5a98' }, VIL = { col: '#d84a5a', back: '#7a1a2a' }, GIRL = { col: '#ff9ad0', back: '#b05a88' }, OLD = { col: '#7ad8a0', back: '#3a7a58' }, MAN = { col: '#c9c2b0', back: '#7a7468' };
const fig = (x, y, t, who, o = {}) => { layer(1, 1); return stick(x, y, Object.assign({ t, s: 1.6 }, who, o)); };
function tl(txt, x, y, col = '#ffd24a', size = 64, rot = 0) { layer(1, 1); c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px IB`; c.textAlign = 'center'; c.lineWidth = size * 0.2; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
function tag(txt, x, y, col) { layer(1, 1); c.font = '44px IB'; c.textAlign = 'center'; const w = c.measureText(txt).width + 40; c.fillStyle = INK; c.beginPath(); c.roundRect(x - w / 2 - 5, y - 47, w + 10, 66, 14); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x - w / 2, y - 42, w, 56, 11); c.fill(); c.fillStyle = INK; c.fillText(txt, x, y); }
// ---------- fonds ----------
function bg(t, A = ['#1a0a2a', '#05020c'], o = {}) { screen(); const g = c.createRadialGradient(540, o.cy ?? 820, 60, 540, 900, 1300); g.addColorStop(0, A[0]); g.addColorStop(1, A[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (o.dots !== false) { c.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < H; y += 26) for (let x = (y / 26 % 2) * 13; x < W; x += 26) { const r = 2 + 3 * Math.max(0, 1 - Math.hypot(x - 540, y - (o.cy ?? 820)) / 900); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
  if (o.lines) speed(t, o.lines); }
function speed(t, col = 'rgba(255,255,255,.22)', cx = 540, cy = 820) { screen(); c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < 70; i++) { const a = hash(i) * 6.283, r0 = 380 + hash(i + 9) * 260 + ((t * 900 + i * 37) % 300), r1 = r0 + 300 + hash(i + 3) * 500; c.lineWidth = 3 + hash(i + 5) * 9; c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke(); } }
function ground(y = 0, col = '#120818') { layer(1, 1); c.fillStyle = INK; c.fillRect(-3000, y - 6, 6000, 12); c.fillStyle = col; c.fillRect(-3000, y, 6000, 2500); }
function moon(x, y, r, col = '#f2ead8') { layer(1, 1); glow(x, y, r * 4, '240,230,210', 0.25); c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 9, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.08)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.2, r * 0.25, 0, 7); c.arc(x + r * 0.35, y + r * 0.3, r * 0.18, 0, 7); c.fill(); }
function rain(t, a = 0.5) { screen(); c.strokeStyle = `rgba(180,190,230,${a})`; c.lineWidth = 3; for (let i = 0; i < 90; i++) { const k = (t * 1.8 + hash(i)) % 1, x = hash(i + 7) * W, y = k * H; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 18, y + 60); c.stroke(); } }
// ---------- objets (dessins originaux) ----------
function mask(x, y, s, t, o = {}) { // masque de pierre générique : ovale, fentes, fissures
  layer(1, 1); c.save(); c.translate(x, y); c.scale(s, s); c.rotate(o.rot || 0);
  if (o.glow) glow(0, 0, 520, '255,60,40', 0.45 * o.glow);
  const sh = () => { c.beginPath(); c.moveTo(0, -250); c.bezierCurveTo(190, -250, 210, -40, 170, 90); c.bezierCurveTo(130, 210, 60, 270, 0, 275); c.bezierCurveTo(-60, 270, -130, 210, -170, 90); c.bezierCurveTo(-210, -40, -190, -250, 0, -250); c.closePath(); };
  c.fillStyle = INK; c.lineWidth = 22; c.strokeStyle = INK; sh(); c.fill(); c.stroke();
  const g = c.createLinearGradient(-200, -250, 200, 270); g.addColorStop(0, '#b8aea0'); g.addColorStop(1, '#5e564c'); c.fillStyle = g; sh(); c.fill();
  c.fillStyle = INK; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 40, -40); c.quadraticCurveTo(sx * 95, -78, sx * 140, -30); c.quadraticCurveTo(sx * 95, -18, sx * 40, -40); c.fill(); }
  if (o.eyes) { c.fillStyle = `rgba(255,40,30,${o.eyes})`; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 90, -40, 30, 8, sx * 0.25, 0, 7); c.fill(); } glow(-90, -40, 80, '255,40,30', 0.6 * o.eyes); glow(90, -40, 80, '255,40,30', 0.6 * o.eyes); }
  c.fillStyle = INK; c.fillRect(-60, 140, 120, 14); c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-20, -240); c.lineTo(10, -150); c.lineTo(-15, -90); c.moveTo(120, 60); c.lineTo(80, 130); c.moveTo(-150, 20); c.lineTo(-100, 70); c.stroke();
  if (o.spikes) { const k = ease(o.spikes); c.strokeStyle = INK; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { const a = -Math.PI + (i + 0.5) / 9 * Math.PI; for (const [cc, w] of [[INK, 20], ['#e8e0d0', 10]]) { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(Math.cos(a) * 190, Math.sin(a) * 230); c.lineTo(Math.cos(a) * (190 + 200 * k), Math.sin(a) * (230 + 200 * k)); c.stroke(); } } }
  c.restore(); }
function mansion(x, s, lit = 0) { layer(1, 1); c.save(); c.translate(x, 0); c.scale(s, s); c.fillStyle = INK; c.fillRect(-520, -620, 1040, 620); c.beginPath(); c.moveTo(-560, -610); c.lineTo(0, -900); c.lineTo(560, -610); c.fill(); c.fillRect(-420, -1000, 70, 300); c.fillRect(330, -980, 70, 300); c.fillStyle = '#241a34'; c.fillRect(-505, -605, 1010, 600);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const on = hash(r * 7 + i) < 0.5 + lit * 0.5; c.fillStyle = INK; c.fillRect(-460 + i * 160 - 6, -560 + r * 180 - 6, 92, 132); c.fillStyle = on ? '#ffd890' : '#3a3050'; c.fillRect(-460 + i * 160, -560 + r * 180, 80, 120); }
  c.fillStyle = INK; c.fillRect(-70, -220, 140, 220); c.restore(); }
function castle(x, s) { layer(1, 1); c.save(); c.translate(x, 0); c.scale(s, s); c.fillStyle = '#0a0612'; c.fillRect(-500, -700, 1000, 700); for (const tx of [-520, -180, 180, 520]) { c.fillRect(tx - 90, -1050 + Math.abs(tx) * 0.2, 180, 1050); c.beginPath(); c.moveTo(tx - 110, -1050 + Math.abs(tx) * 0.2); c.lineTo(tx, -1260 + Math.abs(tx) * 0.2); c.lineTo(tx + 110, -1050 + Math.abs(tx) * 0.2); c.fill(); }
  c.fillStyle = '#ff3a2a'; for (let i = 0; i < 6; i++) c.fillRect(-380 + i * 150, -520, 34, 60); c.restore(); }
function ship(x, y, s, t, fire = 0) { layer(1, 1); c.save(); c.translate(x, y + Math.sin(t * 1.2) * 6); c.rotate(Math.sin(t) * 0.02); c.scale(s, s);
  c.fillStyle = INK; c.beginPath(); c.moveTo(-560, -120); c.lineTo(560, -120); c.lineTo(450, 60); c.lineTo(-480, 60); c.closePath(); c.fill(); c.fillStyle = '#2a1a24'; c.beginPath(); c.moveTo(-540, -112); c.lineTo(540, -112); c.lineTo(440, 50); c.lineTo(-470, 50); c.closePath(); c.fill();
  c.fillStyle = INK; c.fillRect(-260, -300, 420, 190); for (const fx of [-140, 60]) c.fillRect(fx, -520, 70, 230); c.fillStyle = '#ffd890'; for (let i = 0; i < 5; i++) c.fillRect(-230 + i * 80, -250, 40, 40);
  if (fire) { for (let i = 0; i < 14; i++) { const fx = -400 + hash(i) * 800, fy = -140 - hash(i + 3) * 300 * fire, r = (60 + hash(i + 8) * 120) * fire * (0.8 + 0.2 * Math.sin(t * 9 + i)); glow(fx, fy, r * 2.2, '255,150,40', 0.5); c.fillStyle = i % 2 ? '#ff9a2a' : '#ffd24a'; c.beginPath(); c.arc(fx, fy, r * 0.6, 0, 7); c.fill(); } }
  c.restore(); }
function water(y, t, col = '#0a1430') { layer(1, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(-3000, y + 2000); for (let x = -3000; x <= 3000; x += 40) c.lineTo(x, y - 8 + Math.sin(x * 0.012 + t * 1.4) * 18); c.lineTo(3000, y + 2000); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(-3000, y + 2000); for (let x = -3000; x <= 3000; x += 40) c.lineTo(x, y + 2 + Math.sin(x * 0.012 + t * 1.4) * 18); c.lineTo(3000, y + 2000); c.fill(); c.strokeStyle = 'rgba(200,210,255,.35)'; c.lineWidth = 5; c.beginPath(); for (let x = -3000; x <= 3000; x += 40) { const yy = y + 2 + Math.sin(x * 0.012 + t * 1.4) * 18; x === -3000 ? c.moveTo(x, yy) : c.lineTo(x, yy); } c.stroke(); }
function coffin(x, y, s, open = 0, eyes = 0, rot = 0) { layer(1, 1); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); const sh = () => { c.beginPath(); c.moveTo(-90, -300); c.lineTo(90, -300); c.lineTo(140, -170); c.lineTo(100, 300); c.lineTo(-100, 300); c.lineTo(-140, -170); c.closePath(); };
  c.fillStyle = INK; c.lineWidth = 20; c.strokeStyle = INK; sh(); c.fill(); c.stroke(); c.fillStyle = '#4a3020'; sh(); c.fill(); c.fillStyle = '#7a5a3a'; c.fillRect(-12, -220, 24, 260); c.fillRect(-70, -140, 140, 24);
  if (open) { c.fillStyle = INK; c.save(); c.translate(140, -170); c.rotate(-open * 0.5); c.fillRect(-300 * 0 - 10, 0, 18, 470 * open); c.restore(); }
  if (eyes) { for (const sx of [-1, 1]) { glow(sx * 34, -150, 90, '255,40,30', 0.7 * eyes); c.fillStyle = `rgba(255,60,40,${eyes})`; c.beginPath(); c.ellipse(sx * 34, -150, 20, 6, sx * 0.3, 0, 7); c.fill(); } }
  c.restore(); }
function bottle(x, y, s) { layer(1, 1); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.roundRect(-90, -200, 180, 240, 40); c.fill(); c.fillRect(-36, -290, 72, 100); c.fillStyle = '#7a3ad0'; c.beginPath(); c.roundRect(-78, -150, 156, 178, 30); c.fill(); c.fillStyle = '#c8a870'; c.fillRect(-28, -300, 56, 30); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-60, -130, 18, 120); c.restore(); }
function sunburst(x, y, r, t, a = 1) { layer(1, 1); c.save(); c.translate(x, y); c.rotate(t * 0.4); c.globalAlpha = a; for (let i = 0; i < 18; i++) { c.fillStyle = i % 2 ? 'rgba(255,210,74,.55)' : 'rgba(255,240,170,.35)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, i / 18 * 6.283, (i + 1) / 18 * 6.283); c.fill(); } c.restore(); c.globalAlpha = 1; glow(x, y, r * 0.6, '255,230,140', 0.6 * a); }
function ripples(x, y, t, n = 4, col = '255,210,74') { layer(1, 1); for (let i = 0; i < n; i++) { const k = (t * 1.2 + i / n) % 1; c.strokeStyle = `rgba(${col},${1 - k})`; c.lineWidth = 10 * (1 - k) + 2; c.beginPath(); c.arc(x, y, 40 + k * 260, 0, 7); c.stroke(); } }
function heart(x, y, s, broken = 0) { layer(1, 1); c.save(); c.translate(x, y); c.scale(s, s); for (const side of [-1, 1]) { c.save(); c.translate(side * broken * 40, broken * 20); c.rotate(side * broken * 0.3); c.beginPath(); c.moveTo(0, 60); if (side < 0) { c.bezierCurveTo(-120, -20, -90, -130, 0, -70); } else { c.bezierCurveTo(120, -20, 90, -130, 0, -70); } c.lineTo(broken ? side * 10 : 0, -10); c.closePath(); c.fillStyle = INK; c.lineWidth = 16; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#ff4a7a'; c.fill(); c.restore(); } c.restore(); }
function eyesDark(x, y, s, a = 1) { layer(1, 1); for (const sx of [-1, 1]) { glow(x + sx * 70 * s, y, 160 * s, '255,30,20', 0.6 * a); c.fillStyle = `rgba(255,60,40,${a})`; c.beginPath(); c.ellipse(x + sx * 70 * s, y, 46 * s, 12 * s, sx * 0.3, 0, 7); c.fill(); } }
function vs(t, k) { layer(1, 1); c.save(); c.rotate(-0.25); c.fillStyle = INK; c.fillRect(-30, -1400, 60, 2800); c.fillStyle = '#fff'; c.fillRect(-10, -1400, 20, 2800); c.restore(); tl('VS', 0, -540, '#ffd24a', 150 * (0.8 + 0.2 * ease(k))); }
// ---------- plans ----------
let fx;
const SC = (o, fn) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur))); const a = o.a || [0, -300, 1], b = o.b || a; camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 6, rot: o.rot }); bg(_t, o.bg, o); fn(tt, dur, k); fx = { bloom: o.bloom ?? 0.45, vig: o.vig ?? 0.8, tint: o.tint }; };
let _t = 0;
const NIGHT = ['#1a1030', '#04020a'], BLOOD = ['#4a0a14', '#0a0204'], GOLD = ['#4a3a0a', '#0a0602'], SEA = ['#10183a', '#02040c'];
const S = [
  // HOOK : masque géant, yeux rouges
  [0, SC({ a: [0, -40, 1.25], b: [0, -40, 1.1], bg: BLOOD, lines: 'rgba(255,90,80,.25)', hand: 10 }, (tt) => { mask(0, 60, 1.6, _t, { glow: 1, eyes: clamp(tt / 0.3) }); })],
  [1.0, SC({ a: [0, -120, 1.5], b: [0, -120, 1.35], bg: BLOOD, lines: 'rgba(255,255,255,.3)', hand: 12 }, (tt) => { mask(0, 0, 1.5, _t, { glow: 1, spikes: clamp(tt / 0.3) }); })],
  [P(1), SC({ a: [0, -400, 1.2], b: [0, -420, 1.35], bg: ['#200008', '#000'], hand: 6 }, () => { ground(0, '#100006'); mask(-330, -760, 0.45, _t, { glow: 0.8 }); fig(60, 0, _t, VIL, { s: 2.3, dir: -1, face: 'relief', arms: 'reach' }); tl('LA PIRE PERSONNE', 0, -860, '#ff4a5a', 84); })],
  [P(2), SC({ a: [0, -100, 1.0], b: [0, -100, 1.25], bg: ['#000', '#000'], dots: false }, () => { eyesDark(0, -60, 1.6, 0.6 + 0.4 * Math.sin(_t * 4)); tl('RESTE JUSQU\'AU BOUT', 0, 380, '#ffd24a', 80); })],
  // Angleterre 1880
  [P(3), SC({ a: [0, -520, 0.8], b: [100, -500, 0.85], bg: NIGHT }, () => { moon(380, -1100, 90); mansion(0, 1.0, 0.4); ground(0, '#0e0814'); tl('ANGLETERRE, 1880', 0, -1250, '#ffd24a', 80); })],
  [WT(3, 'JONATHAN'), SC({ a: [-150, -380, 1.15], b: [-120, -400, 1.2], bg: ['#2a1a40', '#05020a'] }, () => { mansion(300, 0.8, 0.5); ground(0, '#140c1c'); fig(-180, 0, _t, HERO, { s: 2.0, face: 'relief' }); tag('JONATHAN JOESTAR', -180, -520, '#7ab4ff'); })],
  [P(4), SC({ a: [-100, -420, 1.0], b: [-60, -420, 1.05], bg: NIGHT }, () => { mansion(-350, 0.7, 0.5); ground(0, '#140c1c'); fig(-260, 0, _t, MAN, { s: 2.0 }); fig(-60, 0, _t, HERO, { s: 1.8 }); fig(260, 0, _t, VIL, { s: 1.8, dir: -1, walk: _t * 5 }); })],
  [WT(4, 'DIO'), SC({ a: [150, -420, 1.5], b: [150, -440, 1.6], bg: BLOOD, lines: 'rgba(255,90,80,.2)', hand: 8 }, () => { ground(0, '#140c1c'); fig(150, 0, _t, VIL, { s: 2.2, dir: -1, face: 'calm' }); tag('DIO BRANDO', 150, -560, '#ff6a7a'); })],
  [P(5), SC({ a: [0, -400, 1.0], b: [-60, -420, 1.05], bg: BLOOD }, () => { ground(0, '#140c1c'); fig(260, 0, _t, VIL, { s: 2.0, dir: -1, arms: 'reach' }); fig(-260, 0, _t, HERO, { s: 2.0, face: 'scared' }); tl('TOUT LUI VOLER', 0, -700, '#ff4a5a', 84); })],
  [P(6), SC({ a: [0, -380, 1.15], b: [0, -380, 1.25], bg: BLOOD, lines: 'rgba(255,255,255,.3)', hand: 14 }, (tt) => { ground(0, '#140c1c'); const hit = tt > 0.35; fig(140, 0, _t, VIL, { s: 2.0, dir: -1, arms: 'reach', lean: -0.2 }); fig(hit ? -260 : -170, 0, _t, HERO, { s: 2.0, face: 'pain', lean: hit ? -0.5 : 0 }); if (hit) tl('PAF !', -120, -560, '#ffd24a', 130, -0.2); })],
  [P(6) + 1.6, SC({ a: [0, -380, 0.85], b: [40, -380, 0.9], bg: NIGHT }, () => { ground(0, '#140c1c'); fig(-420, 0, _t, HERO, { s: 1.7, face: 'tired' }); for (let i = 0; i < 4; i++) fig(60 + i * 140, 0, _t, MAN, { s: 1.5, dir: -1 }); fig(420 + 140, 0, _t, VIL, { s: 1.7, dir: -1, face: 'relief' }); tl('SEUL', -420, -470, '#7ab4ff', 70); })],
  [P(7), SC({ a: [100, -380, 1.2], b: [130, -390, 1.3], bg: ['#3a0a2a', '#08020a'] }, () => { ground(0, '#140c1c'); fig(0, 0, _t, GIRL, { s: 1.9, face: 'scared' }); fig(240, 0, _t, VIL, { s: 2.0, dir: -1, lean: -0.15 }); tag('ÉRINA', 0, -470, '#ff9ad0'); heart(-300, -700, 1.4, clamp((_t - WT(7, 'BRISER')) / 0.4)); })],
  [P(8), SC({ a: [0, -380, 1.1], b: [0, -400, 1.25], bg: ['#0a1a3a', '#02040a'], lines: 'rgba(122,180,255,.2)' }, (tt) => { ground(0, '#0a1020'); const up = tt > 1.3; fig(0, 0, _t, HERO, { s: 2.2, kneel: up ? 0 : 1, face: up ? 'calm' : 'tired', arms: up ? 'up' : 'hang' }); if (up) tl('IL NE LÂCHE RIEN', 0, -800, '#7ab4ff', 84); })],
  // 7 ans plus tard
  [P(9), SC({ a: [0, -440, 0.95], b: [0, -440, 1.05], bg: ['#2a1a40', '#05020a'] }, () => { mansion(0, 0.75, 0.6); ground(0, '#140c1c'); fig(-230, 0, _t, HERO, { s: 2.4 }); fig(230, 0, _t, VIL, { s: 2.4, dir: -1, face: 'relief' }); tl('7 ANS PLUS TARD', 0, -1050, '#ffd24a', 76); })],
  [P(10), SC({ a: [0, -300, 1.1], b: [0, -320, 1.2], bg: ['#20103a', '#05020a'] }, () => { ground(0, '#140c1c'); fig(0, 0, _t, MAN, { s: 2.1, face: 'tired', crouch: 0.6, lean: 0.2, sweat: 1 }); tl('MALADE', 0, -760, '#b07aff', 100); })],
  [P(11), SC({ a: [0, -380, 1.0], b: [0, -380, 1.15], bg: BLOOD }, () => { ground(0, '#140c1c'); fig(-240, 0, _t, HERO, { s: 2.1, face: 'calm', look: -0.1 }); fig(260, 0, _t, VIL, { s: 2.0, dir: -1, face: 'relief' }); tl('?', -240, -720, '#ffd24a', 170); })],
  // le masque (sans spoiler de son effet sur Dio)
  [P(12), SC({ a: [0, -300, 0.9], b: [0, -260, 1.05], bg: NIGHT, lines: 'rgba(255,210,74,.15)' }, () => { mask(0, -80, 1.1, _t, { glow: 0.3 }); tl('UN MASQUE DE PIERRE', 0, -740, '#ffd24a', 76); })],
  [P(13), SC({ a: [0, -60, 1.2], b: [0, -60, 1.35], bg: BLOOD, lines: 'rgba(255,255,255,.35)', hand: 14 }, (tt) => { layer(1, 1); if (tt < 0.5) { c.fillStyle = '#c8102a'; c.beginPath(); c.arc(0, -430 + tt * 500, 22, 0, 7); c.fill(); } mask(0, 0, 1.4, _t, { glow: tt > 0.5 ? 1 : 0.3, spikes: clamp((tt - 0.5) / 0.3) }); })],
  [P(14), SC({ a: [0, -440, 1.25], b: [0, -460, 1.4], bg: ['#200008', '#000'], vig: 0.95 }, () => { ground(0, '#100006'); mask(-280, -720, 0.5, _t, { glow: 0.9 }); fig(120, 0, _t, VIL, { s: 2.3, dir: -1, face: 'relief' }); })],
  [P(15), SC({ a: [0, -100, 1.0], b: [0, -100, 1.08], bg: ['#000', '#000'], dots: false }, (tt) => { tl('LA SUITE ?', 0, -200, '#fff', 110); if (tt > 0.8) tl('PAS DE SPOIL', 0, 20, '#ff4a5a', 120, -0.06); })],
  // pourquoi le regarder
  [P(16), SC({ a: [0, -400, 0.85], b: [0, -400, 0.95], bg: ['#2a0a2a', '#05020a'], hand: 8 }, (tt) => { ground(0); fig(-300, 0, _t, HERO, { s: 2.0 }); fig(300, 0, _t, VIL, { s: 2.0, dir: -1 }); vs(_t, tt / 0.3); tl('2 FAMILLES', 0, -880, '#ffd24a', 90); tl('+100 ANS', 0, -770, '#fff', 80); })],
  [P(17), SC({ a: [0, -400, 0.75], b: [60, -400, 0.82], bg: GOLD, lines: 'rgba(255,210,74,.25)' }, () => { sunburst(0, -500, 800, _t, 0.5); ground(0, '#140c06'); const cols = [['#6a9ae8', '#3a5a98'], ['#e8a04a', '#985a1a'], ['#4ac8e8', '#1a6a88'], ['#e86ac8', '#88306a'], ['#8ae86a', '#3a882a']]; cols.forEach((q, i) => fig(-560 + i * 280, 0, _t, { col: q[0], back: q[1] }, { s: 1.6, arms: i % 2 ? 'up' : 'hang' })); tl('1 PARTIE', 0, -820, '#fff', 96); tl('= 1 NOUVEAU JOJO', 0, -700, '#ffd24a', 90); })],
  [P(18), SC({ a: [0, -440, 1.25], b: [0, -460, 1.4], bg: BLOOD, lines: 'rgba(255,90,80,.25)' }, () => { ground(0, '#140c1c'); fig(0, 0, _t, VIL, { s: 2.3, face: 'relief', arms: 'up' }); tl('MÉCHANT CULTE', 0, -840, '#ff4a5a', 84); })],
  [P(19), SC({ a: [0, -100, 1.0], b: [0, -100, 1.08], bg: NIGHT }, () => { tl('PARTIE 1', 0, -380, '#ffd24a', 90); tl('PHANTOM BLOOD', 0, -230, '#fff', 100); tl('9 ÉPISODES', 0, -60, '#7ab4ff', 120); })],
  [P(20), SC({ a: [0, -100, 1.0], b: [0, -100, 1.05], bg: NIGHT }, () => { mask(0, 0, 1.0, _t, { glow: 0.5, eyes: 0.6 }); })],
];
const CHAPS = [];
const PUNCH = [0.3, 1.0, P(1), WT(4, 'DIO'), P(6) + 0.35, P(8) + 1.3, P(13) + 0.5, P(15) + 0.8, P(16), P(18)];
function renderAt(t) {
  _t = t; fx = {}; shots(t, S);
  post(t, Object.assign({ dark: 0 }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  const hk = $('hook'); if (t < P(1) + 0.1) { hk.innerHTML = '<small>JOJO · PARTIE 1</small>CE MASQUE<br>REND <span style="color:#ff4a5a">IMMORTEL</span>'; hk.style.opacity = t < P(1) - 0.2 ? 1 : clamp((P(1) + 0.1 - t) / 0.3); hk.style.transform = `scale(${1 + 0.14 * Math.exp(-Math.max(0, t - 0.25) * 8) * (t >= 0.25 ? 1 : 0)})`; } else hk.style.opacity = 0;
  const end = t >= P(20) ? clamp((t - P(20)) / 0.4) : 0;
  $('red').style.opacity = 0; $('black').style.opacity = 0; $('flash').style.opacity = (t >= 0.25 && t < 0.4 ? 0.5 * (1 - (t - 0.25) / 0.15) : 0) + (t >= P(13) + 0.5 && t < P(13) + 0.65 ? 0.6 : 0);
  $('end').style.opacity = end; if (end) { screen(); c.fillStyle = `rgba(0,0,0,${0.55 * end})`; c.fillRect(0, 0, W, H); }
  chapterIn(t, CHAPS); captions(t, false);
  return true;
}
await boot(renderAt);
