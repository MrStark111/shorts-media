// "ZERO LIES" — Roblox Story (laSenu : heros grand frame 0, regle visible (x0 vs x5), 2 lieux revisites, plans a plusieurs)
import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('zl_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const YEL = '#ffd24a', RED = '#ff5a4a';
const SPK = {}; TM.phrases.forEach((p, i) => { if (p.voice === 'af_nicole') SPK[i] = '#ff9ac0'; else if (p.voice === 'am_adam') SPK[i] = '#ffb36b'; else if (p.voice === 'af_sarah') SPK[i] = '#8fe0e8'; else if (p.voice === 'am_michael') SPK[i] = '#b0e08a'; });
const KEY = new Set(['LIES', 'LIE', 'ZERO', 'FIVE', 'BELL', 'DING', 'TRUTH', 'SIX', 'BAKERY', 'ASH', 'FINE', 'NUMBER', 'HUNDRED', 'OPEN', 'EXCEPT', 'NEVER', 'TRUST', 'HAMMER', 'HAMMERS', 'BRICK', 'CLOCK', 'MIDNIGHT', 'HOSPITAL', 'TRY', 'FIRE', 'ONE', 'TWO', 'THREE', 'NOBODY', 'EVERYWHERE', 'TERRIBLE', 'AWFUL', 'PANCAKE']);
// ---------- sous-titres (mot cle en jaune) ----------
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
// ---------- compteur de mensonges (cloche) ----------
function bellIcon(x, y, r, flat) { c.save(); c.translate(x, y); c.fillStyle = INK; c.beginPath(); c.arc(0, -r * 0.1, r * 0.98, Math.PI, 0); c.lineTo(r * 1.1, r * 0.72); c.lineTo(-r * 1.1, r * 0.72); c.closePath(); c.fill(); c.beginPath(); c.arc(0, r * 0.72, r * 0.3, 0, 7); c.fill();
  c.fillStyle = flat ? '#8a8f94' : YEL; c.beginPath(); c.arc(0, -r * 0.1, r * 0.82, Math.PI, 0); c.lineTo(r * 0.98, r * 0.6); c.lineTo(-r * 0.98, r * 0.6); c.closePath(); c.fill();
  c.fillStyle = flat ? '#6d7276' : '#ffb21a'; c.beginPath(); c.arc(0, r * 0.7, r * 0.2, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.3, r * 0.14, r * 0.34, 0.4, 0, 7); c.fill(); c.restore(); }
function pill(x, y, n, s, t) { const z = n <= 0, pu = z ? 0.5 + 0.5 * Math.sin(t * 8) : 0; const tx = 'x' + Math.max(0, Math.floor(n)); c.save(); c.translate(x, y); c.scale(s, s); c.font = '44px MO'; const tw = c.measureText(tx).width, w = tw + 92, x0 = -w / 2;
  c.fillStyle = INK; c.beginPath(); c.roundRect(x0 - 6, -34, w + 12, 68, 24); c.fill(); c.fillStyle = z ? 'rgba(70,12,14,.96)' : 'rgba(18,22,40,.95)'; c.beginPath(); c.roundRect(x0, -28, w, 56, 19); c.fill();
  if (z) { c.strokeStyle = `rgba(255,90,80,${0.5 + 0.5 * pu})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x0, -28, w, 56, 19); c.stroke(); }
  bellIcon(x0 + 34, 0, 18, z);
  c.textAlign = 'left'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(tx, x0 + 64, 15); c.fillStyle = z ? (pu > 0.5 ? RED : '#ffa09a') : '#fff'; c.fillText(tx, x0 + 64, 15); c.restore(); }
function lossFx(x, y, d, s = 1) { if (d < 0 || d > 1.3) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((1.3 - d) / 0.3);
  glow(0, 0, 150, '255,220,120', 0.5 * Math.exp(-d * 2)); const k = 1 + 0.5 * Math.exp(-d * 6); c.save(); c.scale(k, k); c.rotate(Math.sin(d * 40) * 0.35 * Math.exp(-d * 3)); c.translate(0, -d * 50); bellIcon(0, 0, 44, false); c.restore();
  c.font = '52px IB'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('-1', 100, 10 - d * 70); c.fillStyle = RED; c.fillText('-1', 100, 10 - d * 70); c.restore(); }
// ---------- stickers (ecran) ----------
function sticker(t, t0, dur, txt, x, y, col = '#fff', rot = -0.06, size = 84) { const d = t - t0; if (d < 0 || d > dur) return; screen(); c.save(); c.translate(x, y); c.rotate(rot + Math.sin(d * 3) * 0.02); const k = d < 0.15 ? lerp(1.6, 1, ease(d / 0.15)) : 1; c.scale(k, k); c.globalAlpha = clamp((dur - d) / 0.15);
  c.font = `${size}px IB`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
function txt(s, x, y, size, col, font = 'IB', al = 'center') { c.font = `${size}px ${font}`; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y); }
function skyBg(t, m) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const top = ['#6cc0ff', '#3a3a7a', '#0a0e2a'][m], mid = ['#bfe6ff', '#e08a6a', '#1c2652'][m], bot = ['#ecf8ff', '#ffc98a', '#33346a'][m]; g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (m === 2) { c.fillStyle = '#e6ecff'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.4 + 0.6 * hash(i + 3); c.fillRect(hash(i) * W, hash(i + 50) * 900, 3, 3); } c.globalAlpha = 1; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(900, 260, 70, 0, 7); c.fill(); }
  if (m === 0) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = ((hash(i) * 1400 + t * 12) % 1500) - 200, y = 140 + hash(i + 7) * 400; c.beginPath(); c.ellipse(x, y, 120, 34, 0, 0, 7); c.ellipse(x + 70, y - 20, 80, 40, 0, 0, 7); c.fill(); } } }
// ---------- personnages ----------
const MILO = { shirt: '#ff8a2a', pants: '#2b4a8a', skin: '#e8b878', hair: '#3a2210', hat: '#2a6ad8', s: 1.5 };
const RUTH = { shirt: '#e8a0c0', pants: '#6a4a6a', skin: '#e0b080', hair: '#d8d8dc', long: 1, bow: '#fff', s: 1.55 };
const BELL = { shirt: '#4a8a5a', pants: '#5a4a3a', skin: '#d8a878', hair: '#cfcfd2', stache: 1, hat: '#8a4aaa', s: 1.55 };
const ZOE = { shirt: '#e0503a', pants: '#3a3a6a', skin: '#c8905a', hair: '#ffb84a', long: 1, hat: '#e8c07a', s: 1.4 };
const EXT = [{ shirt: '#5a7aa0', pants: '#33384a', skin: '#d8b04a', hair: '#333' }, { shirt: '#a07a5a', pants: '#3a3340', skin: '#c99a3a', hair: '#5a3a1a', long: 1 }, { shirt: '#6a9a7a', pants: '#2f3440', skin: '#e0b84a', hair: '#222' }, { shirt: '#9a6a8a', pants: '#333344', skin: '#b8844a', hair: '#bbb' }];
function rbx(x, y, w, h, r, fill, out = 6) { rb(x, y, w, h, r, fill, out); }
// ---------- decors ----------
function flame(x, y, s, t, k = 1) { c.save(); c.translate(x, y); c.scale(s, s * (0.8 + 0.4 * Math.sin(t * 11 + x))); for (const [col, sc] of [['#ff5a1a', 1], ['#ffb02a', 0.68], ['#fff2a0', 0.36]]) { c.fillStyle = col; c.beginPath(); c.moveTo(-34 * sc, 0); c.quadraticCurveTo(-44 * sc, -70 * sc, -4 * sc + Math.sin(t * 9 + x) * 10, -150 * sc * k); c.quadraticCurveTo(40 * sc, -80 * sc, 34 * sc, 0); c.closePath(); c.fill(); } c.restore(); }
function smoke(x, y, t, n = 6, a = 0.5) { for (let i = 0; i < n; i++) { const k = (t * 0.25 + i / n) % 1; c.fillStyle = `rgba(70,74,84,${a * (1 - k)})`; c.beginPath(); c.arc(x + Math.sin(k * 6 + i) * 60, y - k * 700, 50 + k * 140, 0, 7); c.fill(); } }
function clockFace(x, y, r, hr, mn) { c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 8, 0, 7); c.fill(); c.fillStyle = '#fffbe8'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = r * 0.12; const A = (a, l) => { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * r * l, y - Math.cos(a) * r * l); c.stroke(); }; A(hr / 12 * 2 * Math.PI, 0.5); c.lineWidth = r * 0.08; A(mn / 60 * 2 * Math.PI, 0.8); c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * 0.1, 0, 7); c.fill(); }
function house(x, col, o = {}) {
  rb(x - 300, -760, 600, 760, 6, col, 7); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 340, -760); c.lineTo(x, -960); c.lineTo(x + 340, -760); c.closePath(); c.fill();
  c.fillStyle = o.roof || '#a04a3a'; c.beginPath(); c.moveTo(x - 322, -768); c.lineTo(x, -944); c.lineTo(x + 322, -768); c.closePath(); c.fill();
  const nt = o.night; for (const dx of [-190, 190]) { rb(x + dx - 56, -640, 112, 130, 6, nt ? '#ffd890' : '#cfe6ff', 5); c.fillStyle = INK; c.fillRect(x + dx - 3, -640, 6, 130); }
  rb(x - 70, -330, 140, 330, 6, '#e8e0cc', 6); rb(x - 58, -318, 116, 318, 4, o.door || '#8a5a3a', 5); c.fillStyle = YEL; c.beginPath(); c.arc(x + 36, -150, 8, 0, 7); c.fill();
  if (o.sign) { rb(x - 200, -860, 400, 70, 8, '#fffbe8', 5); txt(o.sign, x, -808, 44, '#8a2a3a', 'IB'); }
}
function bakery(x, st, t, n) { // st : ok | fire | ash | build | new
  if (st === 'ok' || st === 'new') { house(x, n ? '#8a6a5a' : '#f0c88a', { night: n, roof: '#6a3a2a', door: '#c8903a' }); rb(x - 200, -1010, 400, 90, 8, '#fffbe8', 5); txt('BAKERY', x - 60, -944, 50, '#8a2a3a', 'IB'); clockFace(x + 130, -965, 38, 6, 0);
    rb(x - 240, -560, 480, 50, 6, '#a04a3a', 5); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fffbe8' : '#e8503a'; c.fillRect(x - 232 + i * 80, -556, 76, 42); }
    if (st === 'new') { rb(x - 94, -250, 188, 70, 10, '#2a8a4a', 5); txt('OPEN', x, -198, 54, '#fff', 'IB'); glow(x, -300, 420, '255,215,140', 0.35); for (let i = -4; i <= 4; i++) { c.fillStyle = INK; c.beginPath(); c.arc(x + i * 62, -740 + Math.abs(i) * 6, 11, 0, 7); c.fill(); c.fillStyle = ['#ff7a7a', '#ffe27a', '#7affb0', '#7ac8ff'][(i + 4) % 4]; c.beginPath(); c.arc(x + i * 62, -740 + Math.abs(i) * 6, 8, 0, 7); c.fill(); } } else { rb(x - 94, -250, 188, 70, 10, '#8a2a3a', 5); txt('CLOSED', x, -198, 44, '#fff', 'IB'); } }
  else if (st === 'fire') { house(x, '#3a2a2a', { night: 1, roof: '#2a1a1a', door: '#4a2a1a' }); for (const dx of [-190, 190]) { c.fillStyle = '#ff7a1a'; c.fillRect(x + dx - 50, -634, 100, 118); flame(x + dx, -510, 1.3, t); } flame(x - 40, -700, 2.2, t + 1, 1.1); flame(x + 150, -740, 1.8, t + 2); flame(x, -950, 1.6, t + 3); glow(x, -500, 800, '255,120,40', 0.5); smoke(x, -960, t, 7, 0.55); }
  else if (st === 'ash') { rb(x - 300, -420, 600, 420, 6, '#25252c', 7); c.fillStyle = INK; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x - 300 + i * 100, -420); c.lineTo(x - 270 + i * 100, -560 - hash(i) * 160); c.lineTo(x - 230 + i * 100, -420); c.fill(); } rb(x - 200, -330, 120, 120, 6, '#18181e', 4); c.fillStyle = '#ff5a1a'; for (let i = 0; i < 9; i++) { c.globalAlpha = 0.3 + 0.5 * Math.abs(Math.sin(t * 3 + i)); c.fillRect(x - 280 + hash(i + 8) * 560, -40 - hash(i) * 120, 10, 10); } c.globalAlpha = 1; smoke(x, -420, t, 5, 0.4); }
  else if (st === 'build') { house(x, '#c8a070', { night: 1, roof: '#6a3a2a', door: '#c8903a' }); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x - 340, -1000, 680, 360); for (let i = 0; i < 4; i++) { rb(x - 300 + i * 190, -980 + (i % 2) * 60, 140, 20, 4, '#8a5a3a', 3); } rb(x - 340, -1010, 14, 1010, 3, '#8a5a3a', 3); rb(x + 326, -1010, 14, 1010, 3, '#8a5a3a', 3); rb(x - 340, -520, 680, 16, 3, '#8a5a3a', 3); rb(x - 340, -860, 680, 16, 3, '#8a5a3a', 3);
    for (let i = 0; i < 6; i++) rb(x - 520 + (i % 3) * 56, -50 - Math.floor(i / 3) * 44, 50, 38, 4, '#c8503a', 3); glow(x, -400, 700, '255,200,120', 0.25); }
}
function street(t, o = {}) {
  const m = o.m || 0; skyBg(t, m);
  layer(0.45, 0.7); c.fillStyle = m === 2 ? '#141a44' : '#9ab8d8'; for (let i = -8; i < 9; i++) { const h = 260 + hash(i + 4) * 300; c.fillRect(i * 260, -h - 380, 230, h + 1400); }
  layer(1, 1);
  const n = m === 2, cols = ['#9ad0c0', '#e8a0a0', '#d8b070', '#b0b8e8'];
  const xs = [-1500, -750, 0];
  for (let i = 0; i < 3; i++) house(xs[i], n ? mixc(cols[i], '#202040', 0.55) : cols[i], { night: n, roof: i % 2 ? '#7a4a6a' : '#a04a3a', door: ['#4a7a9a', '#d8503a', '#6a5a8a'][i] });
  bakery(BX, o.bk || 'ok', t, n);
  house(1600, n ? mixc('#b0b8e8', '#202040', 0.55) : '#b0b8e8', { night: n, roof: '#7a4a6a' });
  c.fillStyle = n ? '#3a3f5a' : '#c9c3b8'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = 'rgba(0,0,0,.12)'; for (let j = 0; j < 8; j++) c.fillRect(-3000, 60 + j * 90, 6000, 4); c.fillStyle = INK; c.fillRect(-3000, -5, 6000, 10);
  if (n) for (let i = -4; i < 5; i++) glow(i * 520, -420, 260, '255,215,140', 0.08);
  if (o.lanterns) for (let i = 0; i < 7; i++) { const lx = BX - 700 + i * 230, ly = -80 - (i % 2) * 20; c.fillStyle = INK; c.fillRect(lx - 5, ly - 40, 10, 40); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(lx, ly - 48, 22, 0, 7); c.fill(); glow(lx, ly - 48, 200, '255,215,140', 0.3); }
}
function room(t, o = {}) {
  layer(1, 1); c.fillStyle = '#6a8a92'; c.fillRect(-2000, -1700, 4000, 1700); c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = -14; i < 14; i++) c.fillRect(i * 160, -1700, 70, 1700);
  c.fillStyle = '#3a4a50'; c.fillRect(-2000, 0, 4000, 400); c.fillStyle = INK; c.fillRect(-2000, -5, 4000, 10); c.fillStyle = 'rgba(255,255,255,.07)'; for (let i = -14; i < 14; i++) c.fillRect(i * 150, 0, 6, 400);
  // fenetre nuit
  rb(-720, -980, 360, 520, 10, '#0a0e2a', 9); c.fillStyle = '#e6ecff'; for (let i = 0; i < 12; i++) c.fillRect(-700 + hash(i) * 320, -960 + hash(i + 9) * 460, 4, 4); c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(-440, -820, 40, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(-545, -980, 8, 520); c.fillRect(-720, -724, 360, 8);
  clockFace(0, -1120, 66, 12, 0); // minuit
  // moniteur
  rb(480, -760, 260, 190, 8, '#1a2228', 6); c.strokeStyle = '#6aff9a'; c.lineWidth = 5; c.beginPath(); for (let i = 0; i < 40; i++) { const q = (i / 40) * 220, ph = (i / 40 * 3 - t * 0.9) % 1, y = ph < 0.1 ? -Math.sin(ph / 0.1 * Math.PI) * 60 : 0; if (i === 0) c.moveTo(500 + q, -665 + y); else c.lineTo(500 + q, -665 + y); } c.stroke(); rb(580, -570, 50, 570, 6, '#8a9a9e', 5);
  // lit : tete de lit + oreiller (Ruth au centre), pied de lit dessine par bedFront
  rb(-270, -470, 560, 360, 14, '#e8e4dc', 7); rb(-190, -400, 300, 70, 30, '#fff', 4);
  glow(0, -900, 700, '255,236,200', 0.12);
  if (o.dim) { c.fillStyle = 'rgba(8,14,30,.25)'; c.fillRect(-2000, -1700, 4000, 1800); }
}
function bedFront() { rb(-300, -260, 640, 190, 12, '#cfe6f0', 7); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-300, -140, 640, 70); rb(-310, -300, 20, 300, 4, '#b8c0c4', 4); rb(330, -300, 20, 300, 4, '#b8c0c4', 4); }
// ---------- plans ----------
let fx, dark, flash, end;
let _t = 0;
const Q = (place, a, b, fn, o = {}) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur)));
  camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 2.5 });
  if (place === 'st') street(_t, o); else room(_t, o);
  layer(1, 1); fn(tt, dur, k); fx = { bloom: o.bloom ?? 0.35, vig: o.vig ?? 0.65 }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
const LX = 0, BX = 900, PX = -900;
const DING1 = P(17) + 0.1, DING2 = P(20) + 0.1, DING3 = P(23) + 0.15;
const zoeN = t => t >= DING2 ? 0 : 1, bellN = t => t >= DING3 ? 1 : t >= DING1 ? 2 : 3;
const milo = (x, o = {}) => fig(MILO, x, _t, Object.assign({ n: 0 }, o)), ruth = (x, o = {}) => fig(RUTH, x, _t, Object.assign({ n: 5 }, o)), bell = (x, o = {}) => fig(BELL, x, _t, Object.assign({ n: bellN(_t), loss: [DING1, DING3] }, o)), zoe = (x, o = {}) => fig(ZOE, x, _t, Object.assign({ n: zoeN(_t), loss: [DING2] }, o));
const ext = (i, x, o = {}) => fig(EXT[i % 4], x, _t, Object.assign({ face: 'flat', y: -10, s: 1.3 }, o));
const note = (x, y, t0) => { const k = (_t - t0) % 1.2; c.save(); c.globalAlpha = clamp(1 - k / 1.2); c.font = '70px IB'; c.fillStyle = '#ffd24a'; c.strokeStyle = INK; c.lineWidth = 8; c.strokeText('♪', x + Math.sin(k * 5) * 20, y - k * 160); c.fillText('♪', x + Math.sin(k * 5) * 20, y - k * 160); c.restore(); };
const hammer = (x, ph) => ({ armF: -1.6 + Math.sin(_t * 8 + ph) * 0.9, hold: () => { rb(30, -170, 12, 70, 3, '#8a5a3a', 3); rb(18, -180, 40, 20, 4, '#9aa0a8', 3); } });
const S = [
  // HOOK : Milo grand, face camera, x0 rouge ; voisins x5
  [0, Q('st', [LX, -350, 1.75], [LX, -340, 1.6], () => { ext(0, LX - 330, { dir: 1, face: 'smile', n: 5, s: 1.4 }); ext(1, LX + 330, { dir: -1, face: 'smile', n: 5, s: 1.4 }); milo(LX - 15, { view: 'front', face: 'smile', s: 1.7, y: -10, ps: 1.15, armL: 0, armR: 0 }); }, { flash: 0.3 })],
  [1.25, Q('st', [-20, -430, 1.45], [40, -430, 1.5], () => { for (const [i, x] of [[0, -360], [1, 360]]) ext(i, x, { dir: x < 0 ? 1 : -1, face: 'smile', n: 5 }); milo(LX, { dir: 1, face: 'grin', y: -10 }); }, {})],
  [P(1), Q('st', [LX + 100, -430, 1.55], [LX + 160, -430, 1.6], () => { const d = WT(1, 'DING'); ext(1, LX + 300, { dir: -1, face: 'smile', n: _t >= d + 0.1 ? 4 : 5, loss: [d + 0.1], ps: 1.1 }); ext(2, LX - 200, { dir: 1, face: 'o', n: 5 }); }, {})],
  [P(2), Q('st', [LX - 10, -440, 1.4], [LX + 10, -440, 1.45], () => { zoe(LX - 330, { dir: 1, face: 'smile', y: -10 }); bell(LX, { dir: 1, face: 'grump', y: -10 }); ruth(LX + 330, { dir: -1, face: 'smile', y: -10 }); }, {})],
  [P(3), Q('st', [LX - 140, -480, 1.4], [LX - 100, -480, 1.45], () => { zoe(LX - 300, { dir: 1, face: 'grin', y: -10, s: 1.5 }); milo(LX + 70, { dir: -1, face: 'smile', y: -10 }); }, {})],
  [P(4), Q('st', [LX + 60, -500, 1.9], [LX + 60, -500, 2.0], () => { milo(LX + 70, { dir: -1, face: 'grin', y: -10, s: 1.6 }); }, { bloom: 0.45 })],
  [P(5), Q('st', [LX - 140, -480, 1.35], [LX - 100, -480, 1.4], () => { zoe(LX - 300, { dir: 1, face: 'o', y: -10, s: 1.5 }); milo(LX + 70, { dir: -1, face: 'smile', y: -10 }); }, {})],
  [P(6), Q('st', [PX + 200, -480, 1.15], [PX + 280, -480, 1.2], () => { bell(PX + 80, { dir: 1, face: 'o', y: -10, armF: -1.3, s: 1.6 }); milo(PX + 420, { dir: -1, face: 'smile', y: -10 }); note(PX + 60, -520, P(6)); note(PX + 150, -560, P(6) + 0.5); }, {})],
  [P(7), Q('st', [PX + 250, -460, 1.3], [PX + 300, -460, 1.4], () => { milo(PX + 420, { dir: -1, face: 'grin', y: -10, armF: -0.6 }); bell(PX + 80, { dir: 1, face: 'angry', y: -10 }); }, {})],
  [P(8), Q('st', [LX + 100, -470, 0.95], [LX + 300, -470, 0.95], () => { const k = seg(_t, P(8), P(8) + 3); for (const [i, x0, x1] of [[0, -300, -1000], [3, 300, 1100], [2, -700, -1500]]) ext(i, lerp(x0, x1, ease(k)), { dir: x1 > x0 ? 1 : -1, face: 'flat', walk: _t * 7, n: 5 }); milo(LX, { dir: 1, face: 'sad', y: -10 }); ruth(BX - 220, { dir: -1, face: 'smile', y: -10, armF: -1.0 }); }, {})],
  [P(9), Q('st', [BX - 100, -470, 1.45], [BX - 60, -470, 1.5], () => { ruth(BX - 160, { dir: 1, face: 'smile', y: -10, tilt: 0.04 }); milo(BX - 520, { dir: 1, face: 'smile', y: -10 }); }, { bloom: 0.45 })],
  [P(10), Q('st', [BX + 40, -930, 2.0], [BX + 60, -930, 2.2], () => { }, { bloom: 0.5 })],
  [WT(10, 'STUCK') - 0.1, Q('st', [BX - 100, -560, 0.85], [BX - 100, -560, 0.95], () => { milo(BX - 500, { dir: 1, face: 'smile', y: -10 }); ruth(BX - 220, { dir: -1, face: 'smile', y: -10 }); }, { bk: 'ok' })],
  // feu
  [P(11), Q('st', [BX - 50, -520, 1.0], [BX - 50, -540, 1.2], () => { ext(1, BX - 650, { dir: 1, face: 'o' }); }, { m: 2, bk: 'fire', bloom: 0.55, flash: 0.5 })],
  [P(12), Q('st', [BX - 350, -450, 1.25], [BX - 350, -450, 1.4], () => { ruth(BX - 470, { dir: 1, face: 'sad', y: -10, tilt: 0.05, n: undefined }); milo(BX - 700, { dir: 1, face: 'sad', y: -10, n: undefined, armF: -0.4 }); }, { m: 2, bk: 'ash', vig: 0.8 })],
  // hopital
  [P(13), Q('room', [0, -520, 1.0], [0, -520, 1.1], () => { ruth(0, { dir: -1, face: 'sad', y: -95, tilt: 0.03 }); bedFront(); milo(-400, { dir: 1, face: 'sad', y: -10 }); zoe(-640, { dir: 1, face: 'sad', y: -10, s: 1.3 }); bell(470, { dir: -1, face: 'sad', y: -10 }); }, { dim: 1 })],
  [P(14), Q('room', [-60, -420, 1.55], [-30, -420, 1.65], () => { ruth(0, { dir: -1, face: 'sad', y: -95, tilt: 0.04 }); bedFront(); milo(-420, { dir: 1, face: 'o', y: -10, s: 1.35 }); }, { dim: 1, bloom: 0.45 })],
  [P(15), Q('room', [150, -500, 1.15], [250, -500, 1.2], () => { ruth(0, { dir: -1, face: 'closed', y: -95 }); bedFront(); bell(520, { dir: -1, face: 'smile', y: -10, armF: -0.5 }); }, { dim: 1 })],
  [P(17), Q('room', [180, -520, 1.5], [180, -520, 1.6], () => { ruth(0, { dir: -1, face: 'closed', y: -95, tilt: 0.05 }); bedFront(); bell(450, { dir: -1, face: 'sad', y: -10 }); }, { dim: 1, bloom: 0.5 })],
  [P(18), Q('room', [-380, -500, 1.15], [-300, -500, 1.2], () => { ruth(0, { dir: -1, face: 'sad', y: -95 }); bedFront(); zoe(-380, { dir: 1, face: 'grin', y: -10, s: 1.5 }); }, { dim: 1 })],
  [P(20), Q('room', [-320, -520, 1.5], [-320, -520, 1.6], () => { ruth(0, { dir: -1, face: 'closed', y: -95 }); bedFront(); zoe(-380, { dir: 1, face: 'sad', y: -10, s: 1.5 }); }, { dim: 1, bloom: 0.5 })],
  [P(21), Q('room', [0, -520, 1.0], [0, -520, 1.1], () => { ruth(0, { dir: -1, face: 'sad', y: -95 }); bedFront(); const lo = [[0, -520, DING3], [2, 400, DING3], [1, 640, DING3]]; for (const [i, x] of lo) ext(i, x, { dir: x < 0 ? 1 : -1, face: 'smile', n: [4, 3, 5][i] - (_t >= DING3 ? 1 : 0), loss: [DING3 + 0.05 * i] }); }, { dim: 1 })],
  [P(23), Q('room', [0, -520, 1.0], [0, -520, 1.1], () => { ruth(0, { dir: -1, face: 'closed', y: -95 }); bedFront(); const sh = Math.sin(_t * 30) * 4; ext(0, -520, { dir: 1, face: 'o', n: 3, loss: [P(23) + 0.1] }); ext(2, 400 + sh, { dir: -1, face: 'o', n: 2, loss: [P(23) + 0.4] }); ext(1, 640, { dir: -1, face: 'o', n: 4, loss: [P(23) + 0.7] }); }, { dim: 1, hand: 6 })],
  [P(24), Q('room', [-60, -420, 1.6], [-20, -420, 1.7], () => { ruth(0, { dir: -1, face: 'sad', y: -95, tilt: 0.04 }); bedFront(); milo(-430, { dir: 1, face: 'o', y: -10, s: 1.35 }); }, { dim: 1, bloom: 0.5 })],
  [P(25), Q('room', [-380, -370, 1.8], [-380, -370, 1.95], () => { milo(-380, { dir: 1, face: 'sad', y: -10, s: 1.6, tilt: 0.04 }); }, { dim: 1, bloom: 0.45, vig: 0.8 })],
  [P(26), Q('room', [-200, -500, 1.35], [-150, -500, 1.4], () => { ruth(0, { dir: -1, face: 'sad', y: -95 }); bedFront(); milo(-420, { dir: 1, face: 'grin', y: -10, armF: -1.0 }); }, { dim: 1 })],
  // la ville s'y met
  [P(27), Q('st', [LX, -480, 0.85], [LX - 100, -480, 0.85], () => { const k = seg(_t, P(27), P(27) + 3); milo(lerp(LX + 500, LX - 300, ease(k)), { dir: -1, face: 'o', walk: _t * 9, y: -10 }); for (const [i, x] of [[0, -700], [3, -200], [2, 500]]) ext(i, x, { dir: 1, face: 'smile', n: 5 }); }, { m: 2, bk: 'ash' })],
  [P(28), Q('st', [LX, -360, 1.5], [LX, -350, 1.65], () => { milo(LX - 20, { view: 'front', face: 'big', s: 1.7, y: -10, armL: 0.9, armR: -0.9 }); }, { m: 2, bk: 'ash', bloom: 0.5 })],
  [P(29), Q('st', [LX - 140, -480, 1.4], [LX - 100, -480, 1.45], () => { zoe(LX - 300, { dir: 1, face: 'o', y: -10, s: 1.5 }); milo(LX + 70, { dir: -1, face: 'grin', y: -10 }); }, { m: 2, bk: 'ash' })],
  [P(30), Q('st', [LX, -360, 1.6], [LX, -350, 1.75], () => { milo(LX - 20, { view: 'front', face: 'big', s: 1.7, y: -10, armL: 1.3, armR: -1.3 }); }, { m: 2, bk: 'ash', flash: 0.35 })],
  [P(31), Q('st', [BX - 280, -470, 1.0], [BX - 120, -470, 1.0], () => { for (let i = 0; i < 6; i++) { const x = BX - 780 + i * 170 + (i % 2) * 40; ext(i, x, Object.assign({ dir: i % 2 ? -1 : 1, face: 'grin', s: 1.3 }, i % 2 ? hammer(x, i) : { hold: () => { rb(24, -140, 56, 38, 4, '#c8503a', 3); } })); } milo(BX - 880, { dir: 1, face: 'grin', y: -10, armF: -1.0 }); }, { m: 2, bk: 'build', lanterns: 1, hand: 4 })],
  [P(32), Q('st', [PX + 600, -470, 1.25], [PX + 700, -470, 1.3], () => { bell(PX + 480, { dir: 1, face: 'grin', y: -10, hold: () => { rb(30, -150, 60, 40, 4, '#c8503a', 3); rb(30, -190, 60, 40, 4, '#c8503a', 3); } }); milo(PX + 880, { dir: -1, face: 'grin', y: -10, armF: -0.7 }); }, { m: 2, bk: 'build', lanterns: 1 })],
  [P(34), Q('st', [BX - 450, -480, 1.2], [BX - 380, -480, 1.25], () => { bell(BX - 520, Object.assign({ dir: 1, face: 'o', y: -10, s: 1.6 }, hammer(BX - 520, 0))); zoe(BX - 130, { dir: -1, face: 'grin', y: -10, s: 1.5 }); note(BX - 560, -540, P(34)); note(BX - 480, -580, P(34) + 0.6); }, { m: 2, bk: 'build', lanterns: 1 })],
  [P(36), Q('st', [BX - 330, -380, 1.8], [BX - 330, -380, 1.9], () => { zoe(BX - 180, { dir: -1, face: 'big', y: -10, s: 1.7 }); }, { m: 2, bk: 'build', lanterns: 1 })],
  [P(37), Q('st', [BX - 520, -480, 1.25], [BX - 450, -480, 1.3], () => { bell(BX - 520, { dir: 1, face: 'sad', y: -10, s: 1.6 }); zoe(BX - 160, { dir: -1, face: 'smile', y: -10, s: 1.5 }); }, { m: 2, bk: 'build', lanterns: 1 })],
  // 5h59 -> 6h00
  [P(38), Q('st', [BX + 40, -930, 2.0], [BX + 60, -930, 2.2], () => { }, { m: 1, bk: 'new', bloom: 0.55, flash: 0.4 })],
  [WT(38, 'WALL') - 1.5, Q('st', [BX - 380, -470, 1.15], [BX - 340, -470, 1.2], () => { for (let i = 0; i < 3; i++) ext(i, BX - 600 + i * 150, { dir: 1, face: 'smile', s: 1.3 }); milo(BX - 800, { dir: 1, face: 'smile', y: -10 }); }, { m: 1, bk: 'new' })],
  [P(39), Q('st', [BX - 420, -450, 1.2], [BX - 330, -450, 1.25], () => { const k = seg(_t, P(39), P(39) + 1.5), x = lerp(BX - 760, BX - 330, ease(k)); rb(x - 70, -150, 140, 20, 6, '#6a7078', 4); c.fillStyle = INK; for (const dx of [-60, 60]) { c.beginPath(); c.arc(x + dx, -60, 56, 0, 7); c.fill(); c.fillStyle = '#9aa0a8'; c.beginPath(); c.arc(x + dx, -60, 46, 0, 7); c.fill(); c.fillStyle = INK; } ruth(x, { dir: 1, face: 'smile', y: -140, tilt: 0.03, n: undefined }); milo(x - 190, { dir: 1, face: 'smile', walk: _t * 7 * (k < 1 ? 1 : 0) || undefined, y: -10 }); }, { m: 1, bk: 'new', bloom: 0.45 })],
  [P(40), Q('st', [BX - 380, -420, 1.45], [BX - 360, -420, 1.5], () => { ruth(BX - 250, { dir: 1, face: 'o', y: -10, tilt: 0.03 }); milo(BX - 480, { dir: 1, face: 'smile', y: -10 }); }, { m: 1, bk: 'new', bloom: 0.5 })],
  [P(41), Q('st', [BX - 340, -420, 1.3], [BX - 330, -420, 1.4], () => { ruth(BX - 250, { dir: 1, face: 'o', y: -10 }); milo(BX - 480, { dir: 1, face: 'grin', y: -10, armF: -1.0 }); }, { m: 1, bk: 'new', bloom: 0.5, flash: 0.4 })],
  [P(42), Q('st', [BX - 380, -400, 1.7], [BX - 380, -400, 1.85], () => { milo(BX - 380, { dir: 1, face: 'smile', y: -10, s: 1.6 }); }, { m: 1, bk: 'new', bloom: 0.5 })],
  [P(43), Q('st', [BX - 250, -380, 1.9], [BX - 250, -380, 2.0], () => { ruth(BX - 250, { dir: 1, face: 'tear', y: -10, tilt: 0.03, s: 1.65 }); }, { m: 1, bk: 'new', bloom: 0.55 })],
  [P(44), Q('st', [LX, -420, 1.6], [LX, -420, 1.75], () => { milo(LX - 15, { view: 'front', face: 'flat', s: 1.7, y: -10, ps: 1.1 }); }, { m: 0 })],
  [P(45), Q('st', [LX, -420, 1.5], [LX, -420, 1.6], () => { ext(0, LX - 330, { dir: 1, face: 'smile', n: 5, s: 1.4 }); ext(1, LX + 330, { dir: -1, face: 'smile', n: 3, s: 1.4 }); milo(LX - 15, { view: 'front', face: 'smile', s: 1.7, y: -10, ps: 1.1 }); }, { m: 0 })],
  [P(46), Q('st', [LX, -350, 1.6], [LX, -340, 1.75], () => { ext(0, LX - 330, { dir: 1, face: 'smile', n: 5, s: 1.4 }); ext(1, LX + 330, { dir: -1, face: 'smile', n: 5, s: 1.4 }); milo(LX - 15, { view: 'front', face: 'smile', s: 1.7, y: -10, ps: 1.15, armL: 0, armR: 0 }); }, { m: 0, flash: 0.25 })],
];
const CHAPS = [[P(13), 'MIDNIGHT', 'THE HOSPITAL'], [P(38), '5:59 AM', 'LAST BRICK']];
const PUNCH = [0.25, P(1), WT(1, 'DING'), P(6), P(11), P(12), DING1, DING2, DING3, P(24), P(28), P(30), P(31), P(38), P(41), P(43)];
function renderAt(t) {
  _t = t; fx = { bloom: 0.35 }; dark = 0; flash = 0; end = 0;
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  sticker(t, WT(1, 'DING'), 1.0, 'DING!', 800, 640, YEL, 0.08, 120);
  sticker(t, WT(3, 'HAT'), 1.2, 'HAT?', 840, 640, '#fff', 0.1, 110);
  sticker(t, WT(4, 'PANCAKE'), 1.2, 'PANCAKE', 540, 620, YEL, -0.04, 100);
  sticker(t, WT(7, 'AWFUL'), 1.2, 'OUCH', 820, 640, RED, 0.06, 120);
  sticker(t, WT(10, 'SIX'), 1.4, '6:00', 540, 560, YEL, -0.03, 130);
  sticker(t, P(11) + 0.2, 1.4, 'FIRE!', 540, 540, RED, -0.04, 140);
  sticker(t, P(15) + 0.2, 1.2, 'TRY #1', 540, 540, YEL, -0.04, 120);
  sticker(t, P(18) + 0.2, 1.2, 'TRY #2', 540, 540, YEL, -0.04, 120);
  sticker(t, P(21) + 0.2, 1.2, 'TRY #3', 540, 540, YEL, -0.04, 120);
  sticker(t, DING1, 1.0, 'DING!', 780, 640, YEL, 0.08, 120);
  sticker(t, DING2, 1.0, 'DING!', 300, 640, YEL, -0.08, 120);
  sticker(t, P(23), 1.6, 'DING DING DING', 540, 560, YEL, -0.03, 96);
  sticker(t, P(31) + 0.2, 1.6, '112 PEOPLE', 540, 540, YEL, -0.04, 110);
  sticker(t, WT(36, 'TERRIBLE'), 1.0, 'TERRIBLE!', 540, 600, RED, -0.05, 100);
  sticker(t, WT(41, 'OPEN'), 1.2, 'OPEN!', 540, 540, '#6bffa8', -0.04, 130);
  sticker(t, P(42) + 0.1, 1.6, 'NO DING', 540, 560, '#6bffa8', -0.03, 110);
  const hk = $('hook'); if (t < P(1) + 0.3) { const k = clamp(t / 0.12); hk.style.opacity = clamp((P(1) + 0.3 - t) / 0.3); hk.style.transform = `scale(${lerp(1.12, 1, k)})`; hk.innerHTML = `5 LIES EACH<small>EXCEPT ME: ZERO</small>`; } else hk.style.opacity = 0;
  end = t >= P(45) && t < P(46) ? clamp((t - P(45)) / 0.25) : 0; if (end) { screen(); c.fillStyle = `rgba(0,0,0,${0.55 * end})`; c.fillRect(0, 0, W, H); }
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, end > 0); $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
