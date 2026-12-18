// "ONE SMILE" — Roblox Story (regles laSenu : heros grand frame 0 avec regle visible, lieux vivants revisites, foule deadpan, plans a plusieurs, sous-titres bas)
import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('sm_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const YEL = '#ffd24a', RED = '#ff5a4a';
const SPK = {}; TM.phrases.forEach((p, i) => { if (p.voice === 'bm_lewis') SPK[i] = '#8fd0ff'; else if (p.voice === 'am_adam') SPK[i] = '#ffb36b'; });

// ---------- sous-titres (mot cle en jaune) ----------
const KEY = new Set(['SMILE', 'SMILES', 'SMILED', 'ZERO', 'FOREVER', 'THOUSAND', 'EXCEPT', 'ONE', 'LAST', 'FLAT', 'HAT', 'ROSE', 'THREE', 'FLAT', 'ME', 'THIRTEEN', 'WEDDING', 'WORM', 'JOKE', 'DANCE', 'PIE', 'COSTS', 'COUNTED', 'WHY', 'GASPED', 'MIDNIGHT', 'KEEPING', 'SIXTY', 'YEARS', 'NINETY', 'EIGHT', 'NINE', 'HUNDRED', 'HOORAY', 'DROPPED']);
const CH = []; { let cur = []; for (const w of TM.words) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const ch = hide ? null : CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
  if (!ch) { el.innerHTML = ''; return; }
  el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
  const sc = SPK[ch[0].p];
  el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z']/g, '');
    const col = act ? (KEY.has(clean) ? YEL : (sc || '#f4f6f7')) : 'rgba(200,205,208,.45)';
    return `<span style="color:${col};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
}

// ---------- personnages ----------
const NINA = { shirt: '#f0508a', pants: '#2b4a8a', skin: '#e8b878', hair: '#4a2210', long: 1, bow: YEL, s: 1.45 };
const BEN = { shirt: '#4a8a7a', pants: '#4a4038', skin: '#d8a878', hair: '#e8e8ea', hat: '#8a929a', stache: 1, s: 1.55 };
const NH = Object.assign({}, NINA, { hat: '#8a929a' });
const BEN0 = Object.assign({}, BEN, { hat: null });
const DUNN = { shirt: '#8a2a3a', pants: '#2a2a3a', skin: '#e0b070', hair: '#222', topHat: '#7a2aaa', sash: 1, s: 1.5 };
const EXT = [{ shirt: '#5a7aa0', pants: '#33384a', skin: '#d8b04a', hair: '#333' }, { shirt: '#a07a5a', pants: '#3a3340', skin: '#c99a3a', hair: '#5a3a1a', long: 1 }, { shirt: '#6a9a7a', pants: '#2f3440', skin: '#e0b84a', hair: '#222' }, { shirt: '#9a6a8a', pants: '#333344', skin: '#b8844a', hair: '#bbb' }, { shirt: '#7a8ab0', pants: '#2a2a33', skin: '#d8b04a', hair: '#3a2410', long: 1 }, { shirt: '#b09060', pants: '#3a3a44', skin: '#a8743a', hair: '#111' }];
const CN = [812, 640, 1000, 955, 703, 880, 997, 560];   // compteurs de la foule

function rb(x, y, w, h, r, fill, out = 7) { c.fillStyle = INK; c.beginPath(); c.roundRect(x - out, y - out, w + out * 2, h + out * 2, r + out); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function sh(x, y, w, h, r, a) { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.roundRect(x + w * 0.55, y, w * 0.45, h, r); c.fill(); }
function topHat(col, party) { rb(-34, -80, 68, 16, 4, col, 5); rb(-24, -150, 48, 76, 4, col, 5); c.fillStyle = YEL; c.fillRect(-24, -96, 48, 12); c.strokeStyle = '#ff5a8a'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, -146); c.quadraticCurveTo(52, -190, 38, -222); c.stroke(); c.strokeStyle = '#6bffa8'; c.beginPath(); c.moveTo(20, -146); c.quadraticCurveTo(66, -170, 64, -206); c.stroke(); }
function hatG(col) { rb(-32, -80, 64, 14, 4, col, 5); rb(-24, -112, 48, 38, 12, col, 5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-24, -92, 48, 8); }
// vue de profil (regarde vers +x quand dir = 1)
function side(x, y, ch, o) {
  const s = o.s || ch.s || 1.4; c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
  const ph = o.walk, sw = ph === undefined ? 0 : Math.sin(ph) * 0.6, bob = ph === undefined ? 0 : Math.abs(Math.cos(ph)) * 5;
  c.translate(0, -bob + (o.jump || 0)); if (o.lean) c.rotate(o.lean);
  const limb = (px, py, w, h, a, col, top, dk) => { c.save(); c.translate(px, py); c.rotate(a); rb(-w / 2, 0, w, h, 6, col); if (top) { c.fillStyle = top; c.fillRect(-w / 2, 0, w, h * 0.42); } if (dk) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-w / 2, 0, w, h); } c.restore(); };
  const aB = o.armB !== undefined ? o.armB : -sw, aF = o.armF !== undefined ? o.armF : sw;
  limb(-2, -160, 30, 80, aB, ch.skin, ch.shirt, 1); limb(0, -82, 32, 82, -sw, ch.pants, null, 1); limb(0, -82, 32, 82, sw, ch.pants);
  rb(-22, -162, 44, 82, 6, ch.shirt); if (ch.sash) { c.fillStyle = YEL; c.beginPath(); c.moveTo(-22, -160); c.lineTo(-6, -160); c.lineTo(22, -100); c.lineTo(6, -100); c.fill(); }
  if (o.hold) o.hold();
  c.save(); c.translate(0, -170); c.rotate(o.tilt || 0);
  rb(-28, -58, 56, 56, 14, ch.skin); sh(-28, -58, 56, 56, 14, 0.12);
  if (ch.hair) { c.fillStyle = ch.hair; c.beginPath(); c.roundRect(-32, -64, 54, 22, 10); c.fill(); c.fillRect(-32, -60, 18, ch.long ? 74 : 34); }
  if (ch.bow) { c.fillStyle = INK; c.beginPath(); c.arc(-26, -52, 17, 0, 7); c.fill(); c.fillStyle = ch.bow; c.beginPath(); c.arc(-26, -52, 12, 0, 7); c.fill(); }
  if (ch.stache) { c.fillStyle = '#f0f0f2'; c.beginPath(); c.roundRect(6, -26, 32, 10, 5); c.fill(); }
  if (ch.hat && !o.hatOff) { c.save(); c.translate(0, -2); hatG(ch.hat); c.restore(); }
  if (ch.topHat) { c.save(); c.translate(0, -2); topHat(ch.topHat); if (o.party) { rb(-8, -190, 30, 42, 3, '#ff5a8a', 3); } c.restore(); }
  const F = o.face || 'flat'; c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 4.5;
  const blink = (o.t * 0.37 + x * 0.001) % 1 < 0.035;
  if (blink || F === 'closed') { c.beginPath(); c.moveTo(8, -34); c.lineTo(20, -34); c.stroke(); } else { c.beginPath(); c.ellipse(14, -35, F === 'o' ? 5 : 4, F === 'o' ? 8 : 6, 0, 0, 7); c.fill(); }
  if (F === 'angry' || F === 'grump') { c.beginPath(); c.moveTo(6, -48); c.lineTo(22, F === 'grump' ? -45 : -42); c.stroke(); }
  if (F === 'sad') { c.beginPath(); c.moveTo(6, -42); c.lineTo(22, -47); c.stroke(); }
  if (F === 'big') { c.fillStyle = 'rgba(255,90,90,.45)'; c.beginPath(); c.arc(20, -26, 8, 0, 7); c.fill(); c.fillStyle = INK; }
  c.beginPath();
  if (F === 'smile') c.arc(16, -24, 9, 0.1, 1.7); else if (F === 'grin' || F === 'big') { c.arc(18, -26, F === 'big' ? 14 : 11, 0, Math.PI * 0.95); c.closePath(); c.fill(); } else if (F === 'o') c.ellipse(22, -16, 4, 6, 0, 0, 7); else if (F === 'sad') c.arc(18, -8, 8, Math.PI * 1.2, Math.PI * 1.8); else if (F === 'wink') { c.moveTo(10, -18); c.lineTo(26, -18); } else if (F === 'tear') { c.moveTo(10, -17); c.lineTo(26, -19); } else { c.moveTo(10, -18); c.lineTo(26, -18); }
  c.stroke();
  if (F === 'tear') { c.fillStyle = 'rgba(160,220,255,.95)'; const k = (o.t * 0.8) % 1; c.beginPath(); c.ellipse(16, -28 + k * 26, 4, 7, 0, 0, 7); c.fill(); }
  c.restore();
  limb(4, -160, 30, 80, aF, ch.skin, ch.shirt);
  if (o.front) o.front();
  c.restore();
}
// vue de face : blocky + chapeaux / noeud / grand sourire en surcouche
function front(ch, x, y, s, o) {
  blocky(x, y, Object.assign({}, ch, { s, t: o.t + 0.3 }, o.face ? { face: o.face === 'big' ? 'flat' : o.face } : {}, { view: 'front' }, o.armL !== undefined ? { armL: o.armL } : {}, o.armR !== undefined ? { armR: o.armR } : {}, o.walk !== undefined ? { walk: o.walk } : {}, o.jump ? { jump: o.jump } : {}));
  c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -170 + (o.jump || 0));
  if (ch.hat && !o.hatOff) { rb(-42, -66, 84, 14, 4, ch.hat, 5); rb(-30, -100, 60, 40, 12, ch.hat, 5); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-30, -78, 60, 8); }
  if (ch.topHat) { c.save(); c.translate(0, 10); c.scale(1.1, 1.1); topHat(ch.topHat); c.restore(); }
  if (ch.bow) { c.fillStyle = INK; c.beginPath(); c.arc(34, -58, 18, 0, 7); c.fill(); c.fillStyle = ch.bow; c.beginPath(); c.arc(34, -58, 13, 0, 7); c.fill(); }
  if (ch.stache) { c.fillStyle = '#f0f0f2'; c.beginPath(); c.roundRect(-22, -30, 44, 10, 5); c.fill(); }
  if (o.face === 'big') { c.fillStyle = 'rgba(255,90,90,.45)'; c.beginPath(); c.arc(-24, -24, 9, 0, 7); c.arc(24, -24, 9, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.arc(0, -30, 20, 0.15, Math.PI - 0.15); c.stroke(); }
  c.restore();
}
function fig(ch, x, t, o = {}) {
  const y = o.y || 0, s = o.s || ch.s || 1.4;
  if ((o.view || 'side') === 'side') side(x, y, ch, Object.assign({ t }, o, { s }));
  else front(ch, x, y, s, Object.assign({ t }, o));
  const hh = ch.topHat ? 70 : ch.hat ? 28 : 0;
  if (o.n !== undefined) pill(x, y - 252 * s - 58 - hh * s * 0.5, o.n, o.ps || 1, t);
  if (o.loss) for (const d of [].concat(o.loss)) lossFx(x, y - 252 * s - 150, t - d, o.ps || 1);
}
// ---------- compteur sourire ----------
function smileIcon(x, y, r, flat) { c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 3, 0, 7); c.fill(); c.fillStyle = flat ? '#8a8f94' : YEL; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = r * 0.14; c.lineCap = 'round'; c.beginPath(); c.arc(x - r * 0.36, y - r * 0.2, r * 0.12, 0, 7); c.arc(x + r * 0.36, y - r * 0.2, r * 0.12, 0, 7); c.fill(); c.beginPath(); if (flat) { c.moveTo(x - r * 0.4, y + r * 0.35); c.lineTo(x + r * 0.4, y + r * 0.35); } else c.arc(x, y + r * 0.05, r * 0.5, 0.2, Math.PI - 0.2); c.stroke(); }
function pill(x, y, n, s, t) { const z = n <= 0, pu = z ? 0.5 + 0.5 * Math.sin(t * 8) : 0; const tx = 'x' + Math.max(0, Math.floor(n)); c.save(); c.translate(x, y); c.scale(s, s); c.font = '44px MO'; const tw = c.measureText(tx).width, w = tw + 92, x0 = -w / 2;
  c.fillStyle = INK; c.beginPath(); c.roundRect(x0 - 6, -34, w + 12, 68, 24); c.fill(); c.fillStyle = z ? 'rgba(70,12,14,.96)' : 'rgba(18,22,40,.95)'; c.beginPath(); c.roundRect(x0, -28, w, 56, 19); c.fill();
  if (z) { c.strokeStyle = `rgba(255,90,80,${0.5 + 0.5 * pu})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x0, -28, w, 56, 19); c.stroke(); }
  smileIcon(x0 + 34, 0, 20, z);
  c.textAlign = 'left'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(tx, x0 + 64, 15); c.fillStyle = z ? (pu > 0.5 ? RED : '#ffa09a') : '#fff'; c.fillText(tx, x0 + 64, 15); c.restore(); }
function lossFx(x, y, d, s = 1) { if (d < 0 || d > 1.3) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((1.3 - d) / 0.3);
  glow(0, 0, 150, '255,220,120', 0.5 * Math.exp(-d * 2)); const k = 1 + 0.5 * Math.exp(-d * 6); c.save(); c.scale(k, k); c.translate(0, -d * 50); smileIcon(0, 0, 44, false); c.restore();
  c.font = '52px IB'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('-1', 100, 10 - d * 70); c.fillStyle = RED; c.fillText('-1', 100, 10 - d * 70); c.restore(); }
// ---------- stickers (ecran) ----------
function sticker(t, t0, dur, txt, x, y, col = '#fff', rot = -0.06, size = 84) { const d = t - t0; if (d < 0 || d > dur) return; screen(); c.save(); c.translate(x, y); c.rotate(rot + Math.sin(d * 3) * 0.02); const k = d < 0.15 ? lerp(1.6, 1, ease(d / 0.15)) : 1; c.scale(k, k); c.globalAlpha = clamp((dur - d) / 0.15);
  c.font = `${size}px IB`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
function txt(s, x, y, size, col, font = 'IB', al = 'center') { c.font = `${size}px ${font}`; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y); }

// ---------- decors ----------
function skyBg(t, m) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const top = ['#6cc0ff', '#3a3a7a', '#0a0e2a'][m], mid = ['#bfe6ff', '#e08a6a', '#1c2652'][m], bot = ['#ecf8ff', '#ffc98a', '#33346a'][m]; g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (m === 2) { c.fillStyle = '#e6ecff'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.4 + 0.6 * hash(i + 3); c.fillRect(hash(i) * W, hash(i + 50) * 900, 3, 3); } c.globalAlpha = 1; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(900, 260, 70, 0, 7); c.fill(); }
  if (m === 0) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = ((hash(i) * 1400 + t * 12) % 1500) - 200, y = 140 + hash(i + 7) * 400; c.beginPath(); c.ellipse(x, y, 120, 34, 0, 0, 7); c.ellipse(x + 70, y - 20, 80, 40, 0, 0, 7); c.fill(); } } }
function lamp(x, on) { c.fillStyle = INK; c.fillRect(x - 12, -640, 24, 640); c.fillStyle = '#4a5560'; c.fillRect(x - 6, -640, 12, 640); c.fillStyle = INK; c.fillRect(x - 44, -690, 88, 56); c.fillStyle = on ? '#ffe39a' : '#c8d2da'; c.fillRect(x - 36, -682, 72, 40); if (on) glow(x, -660, 380, '255,215,140', 0.35); }
function cake(x, y, s, t, lit = 1) { c.save(); c.translate(x, y); c.scale(s, s); rb(-150, -110, 300, 110, 10, '#f6e2d0'); rb(-110, -190, 220, 80, 10, '#f0508a'); c.fillStyle = '#fff'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(-100 + i * 28, -108, 14, 0, 7); c.fill(); }
  if (lit) for (let i = 0; i < 13; i++) { const cx = -100 + i * 17; c.fillStyle = INK; c.fillRect(cx - 4, -236, 8, 48); c.fillStyle = ['#6bd0ff', '#ffd24a', '#6bffa8'][i % 3]; c.fillRect(cx - 2, -234, 4, 44); glow(cx, -250, 50, '255,200,90', 0.5); c.fillStyle = '#ffb030'; c.beginPath(); c.ellipse(cx, -250 + Math.sin(t * 12 + i) * 2, 5, 11, 0, 0, 7); c.fill(); }
  c.restore(); }
function square(t, o = {}) {
  const m = o.m || 0; skyBg(t, m);
  layer(0.45, 0.7); c.fillStyle = m === 2 ? '#141a44' : m === 1 ? '#4a3a5a' : '#9ab8d8'; for (let i = -8; i < 9; i++) { const h = 300 + hash(i + 4) * 380; c.fillRect(i * 260, -h - 420, 230, h + 1400); }
  layer(1, 1);
  // SMILE BANK
  rb(-1400, -1000, 960, 1000, 4, m === 2 ? '#3a4a6a' : '#d8c27a'); c.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 9; i++) c.fillRect(-1400, -960 + i * 100, 960, 6);
  rb(-1330, -940, 820, 150, 10, '#2a3a5a'); smileIcon(-1240, -865, 48, false); txt('SMILE BANK', -840, -835, 90, YEL, 'IB');
  for (let i = 0; i < 4; i++) { rb(-1330 + i * 205, -690, 160, 190, 4, m === 2 ? '#ffd890' : '#cfe6ff'); }
  rb(-1330, -460, 300, 70, 6, '#101820'); txt('MAX 1000 PER PERSON', -1180, -412, 32, '#6bffa8', 'MO');
  rb(-930, -420, 220, 420, 4, '#2a2f44'); c.fillStyle = YEL; c.beginPath(); c.arc(-740, -200, 10, 0, 7); c.fill(); if (m === 2) glow(-820, -300, 300, '255,210,140', 0.25);
  // panneau regle
  c.save(); c.translate(-330, 0); rb(-12, -600, 24, 600, 2, '#4a5560', 4); rb(-170, -820, 340, 250, 8, '#fffbe8', 6); txt('1 SMILE', 0, -740, 50, INK, 'IB'); txt('= -1', 0, -680, 60, RED, 'IB'); txt('NO REFUNDS', 0, -610, 34, INK, 'IE'); c.restore();
  lamp(-80, m > 0);
  // mairie
  rb(250, -1100, 1100, 1100, 4, m === 2 ? '#4a3a5a' : '#c9b4e0'); rb(330, -1040, 940, 110, 8, '#e8eef6'); txt('TOWN HALL', 800, -960, 64, '#3a2a6a');
  c.fillStyle = INK; c.beginPath(); c.arc(800, -800, 78, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(800, -800, 70, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(800, -800); c.lineTo(800, -850); c.moveTo(800, -800); c.lineTo(836, -780); c.stroke();
  for (let i = 0; i < 4; i++) rb(360 + i * 230, -690, 150, 170, 4, m === 2 ? '#ffd890' : '#cfe6ff');
  rb(700, -460, 200, 460, 4, '#5a3a4a');
  // sol
  c.fillStyle = m === 2 ? '#3a3f5a' : '#c9c3b8'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = -20; i < 20; i++) c.fillRect(i * 150, 0, 5, 2000); for (let j = 0; j < 8; j++) c.fillRect(-3000, 60 + j * 90, 6000, 4); c.fillStyle = INK; c.fillRect(-3000, -5, 6000, 10);
  if (o.party) { // guirlande + banniere + table
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 30; i++) { const xx = -500 + i * 40, yy = -780 + Math.sin(i / 30 * Math.PI) * 90; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
    for (let i = 0; i < 30; i++) { const xx = -490 + i * 40, yy = -780 + Math.sin((i + 0.5) / 30 * Math.PI) * 90 + 6; c.fillStyle = ['#ff5a8a', YEL, '#6bd0ff', '#6bffa8'][i % 4]; c.beginPath(); c.arc(xx, yy + 14, 12, 0, 7); c.fill(); if (m === 2) glow(xx, yy + 14, 40, '255,220,140', 0.4); }
    rb(-440, -1010, 1000, 130, 10, '#f0508a'); txt('HAPPY BIRTHDAY NINA  13', 60, -920, 56, '#fff', 'IB');
    rb(120, -170, 700, 24, 4, '#c8a070'); c.fillStyle = INK; c.fillRect(150, -146, 14, 146); c.fillRect(780, -146, 14, 146); rb(110, -178, 720, 12, 4, '#fff', 3);
    if (!o.noCake) cake(470, -170, 0.85, t, o.lit === undefined ? 1 : o.lit); }
  if (o.crowd) for (const q of o.crowd) { fig(EXT[q[0] % 6], q[1], t, { dir: q[2] || 1, n: CN[q[0] % 8], ps: 0.7, s: q[3] || 1.25, y: q[4] || -10, face: q[5] || 'flat', party: q[6], armF: q[7] }); }
  else if (!o.noWalk) for (let i = 0; i < 3; i++) { const sp = 70 + i * 22, span = 3600, xx = ((t * sp + i * 1200) % span) - 1800, d = i % 2 ? -1 : 1; fig(EXT[i + 1], d > 0 ? xx : -xx, t, { dir: d, walk: t * 6 + i, s: 1.2, y: -30, n: CN[i + 2], ps: 0.7, face: 'flat' }); }
  if (o.dog) { const dx = o.dog; c.fillStyle = INK; c.beginPath(); c.roundRect(dx - 70, -110, 140, 70, 18); c.fill(); c.fillStyle = '#c88a4a'; c.beginPath(); c.roundRect(dx - 62, -102, 124, 54, 14); c.fill(); rb(dx + 50, -150, 56, 50, 10, '#c88a4a'); for (const lx of [-50, -20, 30, 50]) { c.fillStyle = INK; c.fillRect(dx + lx, -50, 14, 50); } c.fillStyle = INK; c.beginPath(); c.arc(dx + 88, -132, 5, 0, 7); c.fill(); c.lineWidth = 6; c.beginPath(); c.moveTo(dx - 68, -100); c.quadraticCurveTo(dx - 110, -140 + Math.sin(t * 14) * 20, dx - 100, -170); c.stroke(); }
}
function photo(x, y, s, wob2 = 0) { c.save(); c.translate(x, y); c.rotate(wob2); c.scale(s, s); rb(-90, -110, 180, 220, 6, '#8a5a32', 7); rb(-72, -92, 144, 184, 3, '#f6e7c4', 4);
  // Ben jeune (gauche) et Rose (droite) : grands sourires
  for (const [px, col, hair] of [[-30, '#4a8a7a', '#4a3a2a'], [34, '#e07aa8', '#7a3a1a']]) { rb(px - 22, 8, 44, 64, 4, col, 3); rb(px - 20, -44, 40, 40, 10, '#e0b888', 3); c.fillStyle = hair; c.fillRect(px - 22, -50, 44, 14); c.fillStyle = INK; c.beginPath(); c.arc(px - 8, -28, 3.5, 0, 7); c.arc(px + 8, -28, 3.5, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.arc(px, -22, 12, 0.1, Math.PI - 0.1); c.stroke(); }
  c.fillStyle = '#e0352a'; c.beginPath(); c.arc(34 + 20, -48, 7, 0, 7); c.fill(); c.restore(); }
function kitchen(t, o = {}) {
  const n = o.night;
  layer(1, 1); c.fillStyle = n ? '#5a4650' : '#f0c88a'; c.fillRect(-2000, -1700, 4000, 1700); c.fillStyle = n ? 'rgba(255,255,255,.05)' : 'rgba(180,90,40,.16)'; for (let i = -14; i < 14; i++) c.fillRect(i * 120, -1700, 50, 1700);
  c.fillStyle = n ? '#4a3a3a' : '#9a6a44'; c.fillRect(-2000, 0, 4000, 400); c.fillStyle = INK; c.fillRect(-2000, -5, 4000, 10); c.fillStyle = 'rgba(0,0,0,.14)'; for (let i = -14; i < 14; i++) c.fillRect(i * 150, 0, 6, 400);
  c.fillStyle = n ? '#6a4a4a' : '#d8b070'; c.fillRect(-2000, -150, 4000, 150); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = -14; i < 14; i++) c.fillRect(i * 100, -150, 4, 150); c.fillStyle = INK; c.fillRect(-2000, -154, 4000, 8);
  // fenetre : la place, des passants plats
  rb(60, -1130, 460, 520, 10, n ? '#1c2652' : '#bfe6ff', 9); c.save(); c.beginPath(); c.rect(60, -1130, 460, 520); c.clip(); for (let i = 0; i < 3; i++) { const xx = 80 + ((t * 40 + i * 170) % 480); rb(xx, -760, 34, 92, 4, ['#5a7aa0', '#a07a5a', '#6a9a7a'][i], 3); rb(xx - 4, -816, 42, 46, 8, '#d8b04a', 3); } c.fillStyle = INK; c.fillRect(60, -900, 460, 10); c.fillRect(284, -1130, 10, 520); c.restore();
  c.fillStyle = n ? '#7a3a4a' : '#d8503a'; c.fillRect(20, -1150, 60, 560); c.fillRect(500, -1150, 60, 560); c.fillStyle = INK; c.fillRect(20, -1154, 540, 8);
  // etagere + photo (detail plante)
  rb(-780, -720, 520, 26, 4, '#7a4a2a'); photo(-540, -830, 0.62, o.shake ? Math.sin(t * 40) * 0.05 : 0); rb(-340, -790, 60, 66, 6, '#ffe9b8', 4); rb(-740, -770, 36, 50, 4, '#6bd0ff', 3); rb(-700, -780, 46, 60, 4, '#ffb36b', 3);
  // calendrier
  rb(-760, -1180, 170, 210, 6, '#fffbe8', 6); c.fillStyle = '#e0352a'; c.fillRect(-760, -1180, 170, 50); txt('SUN', -675, -1140, 36, '#fff', 'IE'); txt('13', -675, -1034, 88, INK, 'IB'); txt("NINA'S DAY", -675, -990, 22, '#e0352a', 'IE');
  // horloge
  c.fillStyle = INK; c.beginPath(); c.arc(-420, -1060, 64, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-420, -1060, 56, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-420, -1060); c.lineTo(-420, -1100); c.moveTo(-420, -1060); c.lineTo(-390, -1048); c.stroke();
  rb(-520, -330, 110, 18, 4, '#7a4a2a', 4); rb(-520, -560, 18, 560, 3, '#7a4a2a', 4); rb(640, -330, 110, 18, 4, '#7a4a2a', 4); rb(732, -560, 18, 560, 3, '#7a4a2a', 4);
  // frigo + casseroles
  rb(850, -820, 260, 820, 6, '#d8e0e4', 6); c.fillStyle = INK; c.fillRect(870, -560, 12, 120); c.fillRect(870, -770, 12, 80); rb(900, -740, 70, 90, 3, '#fffbe8', 3); txt('1000', 935, -675, 26, INK, 'IE');
  rb(-1050, -520, 260, 520, 6, '#6a7078', 6); c.fillStyle = INK; for (let i = 0; i < 2; i++) { c.beginPath(); c.arc(-960 + i * 90 * 0, -480, 0, 0, 7); c.fill(); } rb(-1030, -560, 100, 40, 6, '#c8c8cc', 4); rb(-900, -560, 100, 40, 6, '#e0603a', 4);
  for (let i = 0; i < 3; i++) { c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-1020 + i * 110, -1180); c.lineTo(-1020 + i * 110, -1010); c.stroke(); rb(-1060 + i * 110, -1010, 80, 90, 14, ['#c8c8cc', '#e0603a', '#8a929a'][i], 4); }
  if (o.hook) { rb(740, -820, 12, 70, 3, '#6a4a2a', 3); }
  glow(300, -900, 700, n ? '255,200,120' : '255,236,190', n ? 0.2 : 0.16);
}

function tableFront(t, o) { // nappe vichy + tarte, devant les personnages (assis)
  const x0 = -250, x1 = 430, y0 = -125; c.fillStyle = INK; c.fillRect(x0 - 7, y0 - 7, x1 - x0 + 14, 14 + 125); c.fillStyle = '#fffaf0'; c.fillRect(x0, y0, x1 - x0, 125);
  c.fillStyle = '#e0453a'; for (let i = 0; i < 18; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2 === 0) c.fillRect(x0 + i * ((x1 - x0) / 18), y0 + j * 25, (x1 - x0) / 18, 25);
  c.fillStyle = '#f8c0b0'; c.fillRect(x0 - 12, y0 - 14, x1 - x0 + 24, 22); c.fillStyle = INK; c.fillRect(x0 - 14, y0 - 17, x1 - x0 + 28, 5);
  if (o.pie) { const px = 90, py = y0 - 14; rb(px - 90, py - 26, 180, 26, 6, '#c8903a', 4); rb(px - 78, py - 52, 156, 30, 10, '#d03a3a', 4); c.fillStyle = '#c8903a'; for (let i = 0; i < 4; i++) c.fillRect(px - 60 + i * 34, py - 46, 10, 20); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(px - 30 + i * 60, py - 70); c.quadraticCurveTo(px - 10 + i * 60, py - 110 + Math.sin(t * 3 + i) * 10, px - 30 + i * 60, py - 150); c.stroke(); } }
}
// ---------- plans ----------
let fx, dark, flash, end;
let _t = 0;
const Q = (place, a, b, fn, o = {}) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur)));
  camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 2.5 });
  if (place === 'sq') square(_t, o); else kitchen(_t, o);
  layer(1, 1); fn(tt, dur, k); if (place === 'kt' && !o.noTable) tableFront(_t, o); fx = { bloom: o.bloom ?? 0.35, vig: o.vig ?? 0.65 }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
// compteurs
const L_HAT = WT(2, 'HAT') + 0.1, L_HA = WT(12, 'HA'), L_WORM = WT(17, 'WORM');
const NC = t => t < L_HAT ? 4 : t < L_HA ? 3 : t < L_WORM ? 2 : 1;
const NL = [L_HAT, L_HA, L_WORM];
const B1 = WT(30, 'SMILED'), B2 = P(33) + 0.2;
const BCN = t => t < B1 ? 1000 : t < B2 ? 999 : t < P(34) ? 998 : t < P(35) + 1.5 ? Math.max(1, Math.floor(lerp(997, 1, ease(seg(t, P(34), P(35) + 1.4))))) : 1;
const BL = [B1, B2];
const nina = (x, o = {}) => fig(NINA, x, _t, Object.assign({ n: NC(_t), loss: NL }, o));
const ben = (x, o = {}) => fig(o.hatless ? BEN0 : BEN, x, _t, Object.assign({ n: _t < P(27) + 1.2 ? 1000 : BCN(_t), loss: o.hatless ? BL : [] }, o));
const dunn = (x, o = {}) => fig(DUNN, x, _t, Object.assign({ n: 874 }, o));
const FLAT = [[0, -900, 1], [2, -620, 1, 1.25, -10], [4, 300, -1], [3, 560, -1], [5, 900, -1, 1.3]];
const PQ = [[0, -300, 1, 1.3, -10, 'flat'], [1, -120, 1, 1.25, -10], [3, 0, 1, 1.25, -10], [2, 150, 1, 1.35, -10], [5, 280, -1, 1.35, -10], [4, 420, -1, 1.25, -10]];
const PARTY = [[0, 160, 1, 1.25, -10], [1, 280, 1], [2, 330, -1, 1.3], [3, 520, -1, 1.3], [4, 820, -1, 1.25], [5, 900, -1], [2, 20, 1, 1.3], [0, -120, 1, 1.25], [4, -250, 1, 1.3], [1, 1000, -1, 1.25]];
const pancakes = (x, y) => { for (let i = 0; i < 5; i++) { c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - i * 26, 120, 30, 0, 0, 7); c.fill(); c.fillStyle = i === 4 ? '#e8a84a' : '#d89a3a'; c.beginPath(); c.ellipse(x, y - i * 26, 112, 24, 0, 0, 7); c.fill(); } rb(x - 40, y - 150, 80, 36, 8, '#fff2a8', 4); c.strokeStyle = '#8a4a1a'; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 70, y - 118); c.quadraticCurveTo(x, y - 95, x + 70, y - 118); c.stroke(); };
const S = [
  // HOOK : Nina grande des la frame 0, compteur x4 sur la tete, regle sur le panneau et la banque
  [0, Q('sq', [-640, -330, 1.75], [-640, -320, 1.58], () => { nina(-640, { view: 'front', face: 'smile', ps: 1.5, s: 1.7, armL: 0, armR: 0 }); }, { noWalk: 1, flash: 0.3 })],
  [1.25, Q('sq', [-450, -540, 0.95], [-340, -520, 0.88], () => { fig(EXT[0], -1000, _t, { dir: 1, n: CN[0], face: 'flat', ps: 0.8 }); nina(-520, { dir: 1, face: 'smile', armF: -0.4 }); fig(EXT[2], -230, _t, { dir: -1, n: CN[2], face: 'flat', ps: 0.8 }); fig(EXT[4], 40, _t, { dir: -1, n: CN[4], face: 'flat', ps: 0.8 }); }, { noWalk: 1 })],
  [P(1), Q('sq', [-540, -430, 1.3], [-480, -440, 1.4], () => { nina(-700, { dir: 1, face: 'grin', armF: -1.2 }); fig(EXT[3], -240, _t, { dir: -1, n: CN[3], face: 'flat', ps: 0.8, s: 1.3 }); }, { dog: -440, noWalk: 1 })],
  [WT(1, 'PANCAKES') - 0.1, Q('sq', [-200, -470, 1.0], [-200, -470, 1.1], () => { screen(); c.fillStyle = '#f2d5b0'; c.fillRect(0, 0, W, H); c.save(); c.translate(540, 1150); c.scale(1.7, 1.7); pancakes(0, 0); c.restore(); layer(1, 1); }, { noWalk: 1, vig: 0.5 })],
  [P(2), Q('sq', [-120, -500, 1.15], [-180, -500, 1.3], () => { nina(-520, { dir: 1, face: _t > L_HAT - 0.2 ? 'grin' : 'smile', armF: -0.3 }); dunn(-120, { dir: -1, face: 'flat', party: 0 }); }, { noWalk: 1 })],
  [P(3), Q('sq', [-40, -560, 1.55], [-60, -570, 1.65], () => { dunn(-100, { dir: -1, face: 'angry', armF: -1.3, n: undefined }); nina(-560, { dir: 1, face: 'grin' }); }, { noWalk: 1 })],
  [P(4), Q('sq', [-300, -500, 1.25], [-330, -500, 1.35], () => { nina(-420, { dir: 1, face: 'grin', armF: -0.8, armB: -0.6 }); dunn(-60, { dir: -1, face: 'flat' }); }, { noWalk: 1 })],
  [P(5), Q('sq', [-640, -440, 1.5], [-640, -430, 1.7], () => { nina(-640, { view: 'front', face: 'smile', ps: 1.1, s: 1.7 }); }, { noWalk: 1 })],
  [WT(5, 'ZERO') - 0.2, Q('sq', [100, -520, 1.4], [150, -520, 1.55], () => { fig(EXT[3], 180, _t, { dir: -1, n: 0, ps: 1.1, face: 'flat', s: 1.5 }); }, { noWalk: 1 })],
  [WT(5, 'SO') - 0.1, Q('sq', [-200, -480, 0.9], [-80, -480, 0.9], () => { for (const q of PQ) fig(EXT[q[0]], q[1] - 200, _t, { dir: q[2], n: CN[q[0]], face: 'flat', ps: 0.8, s: q[3], y: q[4] }); }, { noWalk: 1, crowd: [] })],
  [WT(5, 'PUPPIES') - 0.3, Q('sq', [80, -450, 1.15], [20, -450, 1.25], () => { fig(EXT[1], -250, _t, { dir: 1, n: CN[1], face: 'flat', ps: 0.8, s: 1.35 }); fig(EXT[5], -20, _t, { dir: 1, n: CN[5], face: 'flat', ps: 0.8, s: 1.35 }); fig(EXT[2], 520, _t, { dir: -1, n: CN[2], face: 'flat', ps: 0.8, s: 1.35 }); }, { dog: 160, noWalk: 1 })],
  // Ben
  [P(6), Q('sq', [-760, -470, 1.0], [-700, -480, 1.12], () => { ben(-740, { view: 'front', face: 'flat', ps: 1.1, s: 1.65 }); fig(EXT[0], -1100, _t, { dir: 1, n: CN[0], face: 'flat', ps: 0.8 }); }, { noWalk: 1 })],
  [WT(6, 'HIS') - 0.1, Q('sq', [-740, -620, 1.8], [-740, -640, 2.0], () => { ben(-740, { view: 'front', face: 'flat', ps: 1.6, s: 1.65 }); }, { noWalk: 1, bloom: 0.5 })],
  [P(7), Q('sq', [-470, -480, 1.25], [-440, -490, 1.35], () => { ben(-340, { dir: -1, face: 'grump' }); nina(-680, { dir: 1, face: 'grin', armF: -0.4 }); }, { noWalk: 1 })],
  // cuisine
  [P(8), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { ben(270, { dir: -1, face: 'flat', y: 0, hold: () => { rb(30, -150, 80, 56, 3, '#f4f0e6', 4); } }); nina(-100, { dir: 1, face: 'smile', armF: -0.3 }); }, { hook: 1 })],
  [P(9), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: 'sad', armF: -1.4, armB: -1.3 }); ben(270, { dir: -1, face: 'grump', hold: () => { rb(30, -150, 80, 56, 3, '#f4f0e6', 4); } }); }, {})],
  [P(10), Q('kt', [270, -470, 2.0], [270, -480, 2.2], () => { ben(270, { dir: -1, face: 'closed', tilt: -0.05 }); }, {})],
  [P(11), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: 'grin', armF: -2.2, s: 1.5 }); ben(270, { dir: -1, face: 'grump' }); }, {})],
  [P(12), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: _t > L_HA - 0.1 ? 'grin' : 'smile', armF: -1.0, armB: 0.6, jump: _t > L_HA ? -14 * Math.abs(Math.sin(_t * 14)) : 0 }); ben(270, { dir: -1, face: 'flat' }); }, {})],
  [P(13), Q('kt', [270, -470, 2.0], [270, -480, 2.2], () => { ben(270, { dir: -1, face: 'grump', hold: undefined }); }, {})],
  [WT(13, 'THEY') - 0.2, Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: 'o', armF: -0.4 }); ben(270, { dir: -1, face: 'closed' }); }, {})],
  [P(14), Q('kt', [-100, -470, 2.0], [-100, -480, 2.2], () => { nina(-100, { dir: 1, face: 'sad', armF: -1.8, armB: -1.8 }); }, {})],
  [P(15), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { ben(270, { dir: -1, face: 'flat', tilt: 0.04 }); nina(-100, { dir: 1, face: 'sad' }); }, {})],
  [P(16), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: 'grin', armF: -2.4, armB: -2.4, s: 1.5 }); ben(270, { dir: -1, face: 'flat' }); }, {})],
  [P(17), Q('kt', [-130, -380, 1.25], [-130, -390, 1.35], () => { const w = Math.sin(_t * 9); nina(-420, { dir: 1, face: _t > L_WORM ? 'grin' : 'smile', armF: -1.0 + w, armB: -1.0 - w, lean: 0.45 * Math.sin(_t * 9 + 1), jump: -10 * Math.abs(w) }); ben(270, { dir: -1, face: 'flat' }); }, { hand: 5 })],
  [P(18), Q('kt', [-120, -620, 1.15], [-170, -640, 1.25], () => { ben(270, { dir: -1, face: 'grump', n: undefined }); nina(-100, { dir: 1, face: 'o', n: undefined }); }, { shake: 1, hand: 6 })],
  [WT(19, 'SHELF') - 0.25, Q('kt', [-540, -810, 2.0], [-540, -830, 2.4], () => { }, { bloom: 0.5, noTable: 1 })],
  [WT(19, 'BOTH') - 0.1, Q('kt', [-540, -830, 2.9], [-540, -830, 3.3], () => { }, { bloom: 0.55, vig: 0.5, noTable: 1 })],
  [P(20), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: 'grin', armF: -1.1 }); ben(270, { dir: -1, face: 'flat' }); }, { pie: 1 })],
  [P(21), Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: 1, face: 'smile', armF: -1.3, armB: -1.2 }); ben(270, { dir: -1, face: 'grump' }); }, { pie: 1 })],
  [P(22), Q('kt', [270, -470, 2.0], [270, -480, 2.2], () => { ben(270, { dir: -1, face: 'sad', tilt: 0.05 }); }, { pie: 1, bloom: 0.45 })],
  [P(23), Q('kt', [-100, -470, 2.0], [-100, -480, 2.2], () => { nina(-100, { dir: 1, face: 'locked', tilt: 0.04 }); }, { pie: 1 })],
  [WT(23, 'SPEND') - 0.1, Q('kt', [-100, -470, 2.0], [-100, -480, 2.2], () => { nina(-100, { view: 'front', face: 'flat', ps: 1.3, s: 1.5, n: 1 }); }, { pie: 1, vig: 0.85 })],
  [WT(23, 'STOPPED') - 0.2, Q('kt', [90, -390, 1.5], [100, -400, 1.6], () => { nina(-100, { dir: -1, face: 'sad', lean: 0.08, y: 40, s: 1.35 }); ben(270, { dir: -1, face: 'flat', hold: () => { rb(30, -150, 80, 56, 3, '#f4f0e6', 4); } }); }, { pie: 1, night: 1, vig: 0.85 })],
  // fete (la place, de nuit)
  [P(24), Q('sq', [120, -620, 0.82], [260, -600, 0.88], () => { for (const q of PARTY) fig(EXT[q[0] % 6], q[1], _t, { dir: q[2], n: CN[(q[0] + 3) % 8], ps: 0.7, s: q[3] || 1.25, y: -10, face: 'flat' }); nina(380, { dir: 1, face: 'flat', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noWalk: 1 })],
  [WT(24, 'FIFTY') - 0.1, Q('sq', [-300, -480, 1.05], [300, -480, 1.05], () => { for (const q of [[0, -420], [1, -240], [2, -60], [3, 120], [4, 300], [5, 480], [2, 660]]) fig(EXT[q[0]], q[1], _t, { dir: 1, n: CN[(q[0] + 2) % 8], ps: 0.7, s: 1.3, face: 'flat', y: -10 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(25), Q('sq', [320, -520, 1.15], [360, -530, 1.3], () => { nina(160, { dir: 1, face: 'flat', y: -10, n: 1 }); dunn(520, { dir: -1, face: 'flat', party: 1, y: -10, hold: undefined, armF: 0 }); }, { m: 2, party: 1, crowd: [] })],
  [P(26), Q('sq', [470, -330, 1.9], [470, -350, 2.1], () => { }, { m: 2, party: 1, crowd: [], bloom: 0.6, vig: 0.8 })],
  [WT(26, 'HELD') - 0.2, Q('sq', [380, -500, 1.6], [400, -510, 1.75], () => { nina(380, { view: 'front', face: 'flat', s: 1.6, y: -10, n: 1, ps: 1.1 }); }, { m: 2, party: 1, crowd: [], noCake: 1, vig: 0.8 })],
  [P(27), Q('sq', [320, -520, 1.0], [300, -520, 1.1], (tt) => { nina(380, { dir: -1, face: 'flat', y: -10, n: 1 }); ben(100, { dir: 1, face: 'grump', y: -10, lean: tt < 0.5 ? 0.1 : 0, hold: undefined }); }, { m: 2, party: 1, crowd: [] })],
  [WT(27, 'TOOK') - 0.1, Q('sq', [120, -540, 1.7], [120, -540, 1.9], () => { ben(100, { dir: 1, face: 'grump', y: -10, hatOff: 1, n: 1000, front: () => { c.save(); c.translate(60, -140); c.scale(0.9, 0.9); c.rotate(-0.4); hatG('#8a929a'); c.restore(); } }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(28), Q('sq', [260, -520, 1.4], [260, -520, 1.5], () => { ben(120, { dir: 1, face: 'closed', y: -10, hatOff: 1, hatless: 1, n: 1000, loss: [] }); nina(400, { dir: -1, face: 'sad', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.5 })],
  [P(29), Q('sq', [400, -560, 1.7], [400, -570, 1.85], () => { nina(400, { dir: -1, face: 'sad', y: -10, n: 1, armF: -1.2, armB: -1.2 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(30), Q('sq', [120, -520, 1.7], [120, -500, 1.5], () => { ben(120, { view: 'front', face: _t > B1 - 0.05 ? 'big' : 'flat', hatOff: 1, hatless: 1, y: -10, s: 1.7, ps: 1.2 }); }, { m: 2, party: 1, crowd: [], noCake: 1, flash: 0.7, bloom: 0.55 })],
  [P(30) + 1.0, Q('sq', [120, -520, 1.55], [120, -520, 1.35], () => { ben(120, { view: 'front', face: 'big', hatOff: 1, hatless: 1, y: -10, s: 1.7, ps: 1.2 }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.55 })],
  [P(31), Q('sq', [440, -500, 0.85], [440, -500, 0.8], () => { for (const q of PARTY) fig(EXT[q[0] % 6], q[1], _t, { dir: q[2], n: CN[(q[0] + 3) % 8], ps: 0.7, s: q[3] || 1.25, y: -10, face: 'o', jump: -8 * Math.abs(Math.sin(_t * 8 + q[1])) }); dunn(660, { dir: -1, face: 'o', party: 1, y: -10, n: 874 }); const d = _t - (WT(31, 'DROPPED') - 0.05); if (d > 0) { c.save(); c.translate(540, -190 + Math.min(d * 700, 0) ); c.restore(); } }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [WT(31, 'DUNN') + 0.1, Q('sq', [460, -420, 1.3], [470, -420, 1.4], () => { dunn(560, { dir: -1, face: 'o', party: 1, y: -10, n: 874, armF: -1.2 + 1.3 * seg(_t, WT(31, 'DROPPED'), WT(31, 'DROPPED') + 0.2) }); const d = _t - WT(31, 'DROPPED'); const cy = -230 + clamp(d * 5, 0, 1) * 230 + (d < 0 ? 0 : 0); if (d > -0.3) { c.save(); c.translate(660, cy); rb(-60, -60, 120, 60, 8, '#f0508a', 5); if (d > 0.18) { c.fillStyle = '#f0508a'; for (let i = 0; i < 6; i++) { c.beginPath(); c.arc((i - 2.5) * 40, 4, 16, 0, 7); c.fill(); } } c.restore(); } }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(32), Q('sq', [560, -560, 1.55], [560, -570, 1.7], () => { dunn(560, { dir: -1, face: 'angry', party: 1, y: -10, n: 874, armF: -1.4 }); }, { m: 2, party: 1, crowd: [], noCake: 1, hand: 5 })],
  [P(33), Q('sq', [300, -520, 1.15], [320, -520, 1.3], () => { ben(120, { dir: 1, face: 'big', hatless: 1, hatOff: 1, y: -10, armF: -0.5 }); dunn(560, { dir: -1, face: 'o', party: 1, y: -10, n: 874 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(34), Q('sq', [120, -500, 1.35], [120, -520, 1.5], () => { ben(120, { view: 'front', face: 'big', hatOff: 1, hatless: 1, y: -10, s: 1.7, ps: 1.2 }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.55 })],
  [WT(34, 'CANDLES') - 0.1, Q('sq', [440, -330, 1.8], [470, -340, 1.95], () => { }, { m: 2, party: 1, crowd: [], bloom: 0.6 })],
  [WT(34, 'ME') - 0.2, Q('sq', [250, -520, 1.3], [280, -520, 1.4], () => { ben(80, { dir: 1, face: 'big', hatless: 1, hatOff: 1, y: -10 }); nina(380, { dir: -1, face: 'flat', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [WT(34, 'COUNTER') - 0.1, Q('sq', [120, -560, 1.6], [120, -560, 1.8], () => { ben(120, { dir: 1, face: 'big', hatless: 1, hatOff: 1, y: -10, ps: 1.4 }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.6 })],
  [P(35), Q('sq', [250, -560, 0.9], [250, -540, 0.95], () => { ben(120, { dir: 1, face: 'closed', hatless: 1, hatOff: 1, y: -10 }); nina(380, { dir: -1, face: 'tear', y: -10, n: 1 }); for (const q of [[0, -250], [2, 600], [4, 780]]) fig(EXT[q[0]], q[1], _t, { dir: 1, n: CN[q[0]], ps: 0.7, s: 1.25, face: 'flat', y: -10 }); }, { m: 2, party: 1, crowd: [], noCake: 1, dark: 0.18 })],
  [P(36), Q('sq', [400, -560, 1.7], [400, -560, 1.85], () => { nina(400, { dir: -1, face: 'tear', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(37), Q('kt', [-540, -830, 2.5], [-540, -830, 2.8], () => { }, { bloom: 0.55, vig: 0.6, night: 1, noTable: 1 })],
  [WT(37, 'MINE') - 0.4, Q('sq', [250, -540, 1.45], [250, -540, 1.55], () => { ben(120, { dir: 1, face: 'grin', hatless: 1, hatOff: 1, y: -10, n: 1 }); nina(400, { dir: -1, face: 'tear', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.5 })],
  [P(38), Q('sq', [250, -560, 1.35], [250, -560, 1.5], () => { ben(120, { dir: 1, face: 'closed', hatless: 1, hatOff: 1, y: -10, n: 1 }); nina(400, { dir: -1, face: 'tear', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [WT(38, 'NINE') - 0.05, Q('sq', [120, -540, 1.65], [120, -540, 1.85], () => { ben(120, { view: 'front', face: 'flat', hatOff: 1, hatless: 1, y: -10, s: 1.7, ps: 1.5, n: 1, loss: [] }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.5 })],
  [WT(38, 'SAVED') - 0.05, Q('sq', [250, -700, 0.7], [250, -640, 0.85], () => { ben(120, { dir: 1, face: 'closed', hatless: 1, hatOff: 1, y: -10, n: 1 }); nina(400, { dir: -1, face: 'tear', y: -10, n: 1 }); for (const q of PARTY) fig(EXT[q[0] % 6], q[1] + 120, _t, { dir: q[2], n: CN[(q[0] + 3) % 8], ps: 0.7, s: q[3] || 1.25, y: -10, face: 'flat' }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(39), Q('sq', [280, -500, 1.35], [300, -520, 1.45], () => { ben(120, { dir: 1, face: 'closed', hatless: 1, hatOff: 1, y: -10, n: 1, armF: -1.6 }); fig(_t > WT(39, 'HEAD') - 0.15 ? NH : NINA, 400, _t, { dir: -1, face: 'closed', y: -10, n: 1, loss: [] }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.5 })],
  [P(40), Q('sq', [250, -540, 1.5], [260, -540, 1.6], () => { ben(120, { dir: 1, face: 'wink', hatless: 1, hatOff: 1, y: -10, n: 1, armF: -0.6 }); fig(NH, 400, _t, { dir: -1, face: 'closed', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1, bloom: 0.5 })],
  [P(41), Q('sq', [400, -520, 1.7], [400, -520, 1.8], () => { fig(NH, 400, _t, { dir: -1, face: 'closed', y: -10, n: 1, jump: -8 * Math.abs(Math.sin(_t * 12)) }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(42), Q('sq', [250, -540, 1.5], [250, -540, 1.6], () => { ben(120, { dir: 1, face: 'wink', hatless: 1, hatOff: 1, y: -10, n: 1 }); fig(NH, 400, _t, { dir: -1, face: 'closed', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(43), Q('sq', [250, -520, 1.15], [250, -520, 1.05], () => { ben(120, { dir: 1, face: 'flat', hatless: 1, hatOff: 1, y: -10, n: 1 }); fig(NH, 400, _t, { dir: -1, face: 'flat', y: -10, n: 1 }); }, { m: 2, party: 1, crowd: [], noCake: 1 })],
  [P(44), Q('sq', [-640, -470, 1.5], [-640, -440, 1.38], () => { fig(NH, -640, _t, { view: 'front', face: 'flat', ps: 1.15, s: 1.7, n: 1 }); }, { m: 0, noWalk: 1 })],
];
const CHAPS = [[P(24), 'SATURDAY', 'THE PARTY'], [P(35), 'MIDNIGHT', 'ONE LEFT']];
const PUNCH = [0.25, L_HAT, P(5), WT(5, 'ZERO'), P(6), WT(6, 'HIS'), L_HA, L_WORM, P(18), WT(19, 'SHELF'), P(25), P(30), WT(31, 'DROPPED'), P(32), P(39), P(44)];
function renderAt(t) {
  _t = t; fx = { bloom: 0.35 }; dark = 0; flash = 0; end = 0;
  shots(t, S);
  // photo en gros plan (insert) dans la cuisine
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  // stickers
  sticker(t, WT(1, 'PUPPIES'), 1.0, 'AWW!', 880, 640, '#fff', 0.1, 90);
  sticker(t, WT(2, 'HAT'), 1.2, '???', 860, 700, '#fff', 0.1, 120);
  sticker(t, P(3) + 0.2, 1.0, '!', 200, 820, YEL, -0.05, 160);
  sticker(t, WT(5, 'ZERO'), 1.4, 'FLAT FACE', 540, 620, RED, -0.05, 100);
  sticker(t, WT(6, 'SIXTY'), 1.4, '60 YEARS', 540, 560, YEL, -0.05, 96);
  sticker(t, WT(7, 'KEEPING'), 1.0, 'NOPE', 880, 640, RED, 0.08, 96);
  sticker(t, P(11), 1.4, 'TRY #1', 540, 540, YEL, -0.04, 120);
  sticker(t, L_HA, 1.0, 'HA!', 800, 640, '#fff', 0.1, 130);
  sticker(t, WT(13, 'CHICKENS') + 0.4, 1.2, '...', 760, 640, '#fff', 0.05, 130);
  sticker(t, P(16) + 0.5, 1.4, 'TRY #2', 540, 540, YEL, -0.04, 120);
  sticker(t, L_WORM, 1.0, 'WORM!', 800, 700, '#fff', 0.1, 110);
  sticker(t, P(20), 1.3, 'TRY #3', 540, 540, YEL, -0.04, 120);
  sticker(t, WT(22, 'ROSE') + 0.6, 1.2, '...', 760, 640, '#fff', 0.05, 130);
  sticker(t, WT(23, 'NEVER'), 1.5, '0 = FLAT FOREVER', 540, 600, RED, -0.04, 74);
  sticker(t, WT(23, 'STOPPED'), 0.9, 'ZZZ', 780, 760, '#cfe', 0.06, 110);
  sticker(t, P(25) + 0.6, 1.2, 'HOORAY.', 760, 640, '#fff', 0.06, 100);
  sticker(t, P(30) + 0.1, 1.4, 'HE SMILED!', 540, 520, YEL, -0.03, 110);
  sticker(t, WT(31, 'DROPPED'), 1.0, 'SPLAT!', 760, 640, '#ff9ac0', 0.1, 110);
  sticker(t, P(32) + 0.5, 1.2, '???', 220, 700, '#fff', -0.1, 120);
  sticker(t, WT(34, 'SLOT'), 1.4, 'JACKPOT', 540, 560, YEL, 0.03, 110);
  sticker(t, P(41) + 0.5, 1.2, 'haha', 760, 620, '#cfe', 0.08, 90);
  // photo plein cadre (insert)
  const phIns = (a, b) => t >= a && t < b;
  // hook
  const hk = $('hook'); if (t < P(1) + 0.3) { const k = clamp(t / 0.12); hk.style.opacity = clamp((P(1) + 0.3 - t) / 0.3); hk.style.transform = `scale(${lerp(1.12, 1, k)})`; hk.innerHTML = `1 SMILE = -1<small>1000 FOR LIFE. EXCEPT ME.</small>`; } else hk.style.opacity = 0;
  end = t >= P(43) && t < P(44) ? clamp((t - P(43)) / 0.25) : 0; if (end) { screen(); c.fillStyle = `rgba(0,0,0,${0.55 * end})`; c.fillRect(0, 0, W, H); }
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, end > 0); $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
