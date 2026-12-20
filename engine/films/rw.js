// "TWELVE REWINDS" — Roblox Story (laSenu : heros grand frame 0, regle visible (x12 vs x1), 3 lieux revisites, plans a plusieurs)
import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('rw_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const YEL = '#ffd24a', RED = '#ff5a4a';
const SPK = {}; TM.phrases.forEach((p, i) => { if (p.voice === 'af_nicole') SPK[i] = '#ff9ac0'; else if (p.voice === 'am_adam') SPK[i] = '#ffb36b'; else if (p.voice === 'am_liam') SPK[i] = '#8fe0e8'; else if (p.voice === 'bm_george') SPK[i] = '#d6c598'; });
const KEY = new Set(['REWIND', 'TWELVE', 'ZERO', 'NINE', 'TEN', 'NINETY', 'SECONDS', 'KITE', 'BRIDGE', 'CRACK', 'THIRD', 'PLANK', 'SAVING', 'HILL', 'NUMBER', 'GONE', 'NEVER', 'ONE', 'YEAR', 'STORM', 'TRY', 'SQUEAKS', 'SQUEAK', 'BOAT', 'ROPE', 'PORCH', 'WASTING', 'BEST']);
const CH = []; { let cur = []; for (const w of TM.words) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const ch = hide ? null : CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
  if (!ch) { el.innerHTML = ''; return; }
  el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
  const sc = SPK[ch[0].p];
  el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z']/g, '');
    const col = act ? (KEY.has(clean) ? YEL : (sc || '#f4f6f7')) : 'rgba(240,244,246,.92)';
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
// ---------- compteur de Rewinds ----------
function rwIcon(x, y, r, flat) { c.save(); c.translate(x, y); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, r + 5, 0, 7); c.fill(); c.fillStyle = flat ? '#8a8f94' : '#47d4ff'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
  c.fillStyle = INK; for (const dx of [-0.45, 0.45]) { c.beginPath(); c.moveTo(r * (dx + 0.0), 0); c.lineTo(r * (dx + 0.38), -r * 0.42); c.lineTo(r * (dx + 0.38), r * 0.42); c.closePath(); c.fill(); } c.restore(); }
function pill(x, y, n, s, t) { const z = n <= 0, pu = z ? 0.5 + 0.5 * Math.sin(t * 8) : 0; const tx = 'x' + Math.max(0, Math.floor(n)); c.save(); c.translate(x, y); c.scale(s, s); c.font = '44px MO'; const tw = c.measureText(tx).width, w = tw + 92, x0 = -w / 2;
  c.fillStyle = INK; c.beginPath(); c.roundRect(x0 - 6, -34, w + 12, 68, 24); c.fill(); c.fillStyle = z ? 'rgba(70,12,14,.96)' : 'rgba(18,22,40,.95)'; c.beginPath(); c.roundRect(x0, -28, w, 56, 19); c.fill();
  if (z) { c.strokeStyle = `rgba(255,90,80,${0.5 + 0.5 * pu})`; c.lineWidth = 4; c.beginPath(); c.roundRect(x0, -28, w, 56, 19); c.stroke(); }
  rwIcon(x0 + 34, 0, 18, z);
  c.textAlign = 'left'; c.lineWidth = 7; c.strokeStyle = INK; c.strokeText(tx, x0 + 64, 15); c.fillStyle = z ? (pu > 0.5 ? RED : '#ffa09a') : '#fff'; c.fillText(tx, x0 + 64, 15); c.restore(); }
function lossFx(x, y, d, s = 1) { if (d < 0 || d > 1.3) return; c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = clamp((1.3 - d) / 0.3);
  glow(0, 0, 150, '71,212,255', 0.5 * Math.exp(-d * 2)); const k = 1 + 0.5 * Math.exp(-d * 6); c.save(); c.scale(k, k); c.rotate(-d * 6 * Math.exp(-d * 1.5)); c.translate(0, -d * 50); rwIcon(0, 0, 44, false); c.restore();
  c.font = '52px IB'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText('-1', 100, 10 - d * 70); c.fillStyle = RED; c.fillText('-1', 100, 10 - d * 70); c.restore(); }
function sticker(t, t0, dur, txt, x, y, col = '#fff', rot = -0.06, size = 84) { const d = t - t0; if (d < 0 || d > dur) return; screen(); c.save(); c.translate(x, y); c.rotate(rot + Math.sin(d * 3) * 0.02); const k = d < 0.15 ? lerp(1.6, 1, ease(d / 0.15)) : 1; c.scale(k, k); c.globalAlpha = clamp((dur - d) / 0.15);
  c.font = `${size}px IB`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
function txt(s, x, y, size, col, font = 'IB', al = 'center') { c.font = `${size}px ${font}`; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y); }
function sky(t, m) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const top = ['#6cc0ff', '#2a3040', '#0a0e2a'][m], mid = ['#bfe6ff', '#5a6478', '#1c2652'][m], bot = ['#ecf8ff', '#8a94a4', '#33346a'][m]; g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = m === 1 ? 'rgba(40,46,60,.85)' : 'rgba(255,255,255,.85)'; for (let i = 0; i < 5; i++) { const x = ((hash(i) * 1400 + t * (m === 1 ? 60 : 12)) % 1500) - 200, y = 140 + hash(i + 7) * 420; c.beginPath(); c.ellipse(x, y, 150, 44, 0, 0, 7); c.ellipse(x + 80, y - 26, 100, 50, 0, 0, 7); c.fill(); } }
function rain(t) { screen(); c.strokeStyle = 'rgba(210,225,255,.45)'; c.lineWidth = 3; c.beginPath(); for (let i = 0; i < 90; i++) { const x = (hash(i) * 1400 + t * 500) % 1200 - 60, y = (hash(i + 40) * 2200 + t * 1500) % 2100 - 100; c.moveTo(x, y); c.lineTo(x - 26, y + 70); } c.stroke(); }
// ---------- personnages ----------
const IVY = { shirt: '#b05ae8', pants: '#2b3a5a', skin: '#e8b878', hair: '#3a2210', long: 1, bow: '#ffd24a', s: 1.5 };
const THEO = { shirt: '#2ab0a0', pants: '#4a4a6a', skin: '#e8b878', hair: '#6a3a1a', s: 1.15 };
const GUS = { shirt: '#8a6a3a', pants: '#4a3a2a', skin: '#d8a878', hair: '#e8e8ec', stache: 1, hat: '#5a5a62', s: 1.55 };
const PIP = { shirt: '#c03a3a', pants: '#2a2a3a', skin: '#d8a878', hair: '#555', stache: 1, topHat: '#2a2a6a', s: 1.55 };
const DOT = { shirt: '#3aa05a', pants: '#4a5a8a', skin: '#c8905a', hair: '#ff7a2a', long: 1, hat: '#f0d060', s: 1.45 };
const EXT = [{ shirt: '#5a7aa0', pants: '#33384a', skin: '#d8b04a', hair: '#333' }, { shirt: '#a07a5a', pants: '#3a3340', skin: '#c99a3a', hair: '#5a3a1a', long: 1 }, { shirt: '#6a9a7a', pants: '#2f3440', skin: '#e0b84a', hair: '#222' }, { shirt: '#9a6a8a', pants: '#333344', skin: '#b8844a', hair: '#bbb' }];
// ---------- decors ----------
function house(x, col, o = {}) {
  rb(x - 300, -760, 600, 760, 6, col, 7); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 340, -760); c.lineTo(x, -960); c.lineTo(x + 340, -760); c.closePath(); c.fill();
  c.fillStyle = o.roof || '#a04a3a'; c.beginPath(); c.moveTo(x - 322, -768); c.lineTo(x, -944); c.lineTo(x + 322, -768); c.closePath(); c.fill();
  for (const dx of [-190, 190]) { rb(x + dx - 56, -640, 112, 130, 6, o.night ? '#ffd890' : '#cfe6ff', 5); c.fillStyle = INK; c.fillRect(x + dx - 3, -640, 6, 130); }
  rb(x - 70, -330, 140, 330, 6, '#e8e0cc', 6); rb(x - 58, -318, 116, 318, 4, o.door || '#8a5a3a', 5); c.fillStyle = YEL; c.beginPath(); c.arc(x + 36, -150, 8, 0, 7); c.fill();
  if (o.sign) { rb(x - 200, -860, 400, 70, 8, '#fffbe8', 5); txt(o.sign, x, -808, 44, '#8a2a3a', 'IB'); } }
function square(t, o = {}) { sky(t, o.m || 0);
  layer(0.45, 0.7); c.fillStyle = '#9ab8d8'; for (let i = -8; i < 9; i++) { const h = 260 + hash(i + 4) * 300; c.fillRect(i * 260, -h - 380, 230, h + 1400); }
  layer(1, 1); const cols = ['#9ad0c0', '#e8a0a0', '#d8b070', '#b0b8e8'];
  [-1500, -750, 0, 750, 1500].forEach((x, i) => house(x, cols[i % 4], { roof: i % 2 ? '#7a4a6a' : '#a04a3a', door: ['#4a7a9a', '#d8503a', '#6a5a8a'][i % 3], sign: i === 2 ? 'TOAST CAFE' : undefined }));
  c.fillStyle = '#c9c3b8'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = 'rgba(0,0,0,.12)'; for (let j = 0; j < 8; j++) c.fillRect(-3000, 60 + j * 90, 6000, 4); c.fillStyle = INK; c.fillRect(-3000, -5, 6000, 10);
  rb(-420, -150, 300, 24, 4, '#8a5a3a', 4); rb(-390, -126, 14, 126, 3, '#8a5a3a', 3); rb(-170, -126, 14, 126, 3, '#8a5a3a', 3); rb(-330, -176, 70, 30, 6, '#e8c07a', 3); }
function hill(t, o = {}) { sky(t, o.m || 0); layer(0.5, 0.8); c.fillStyle = '#7ac07a'; c.beginPath(); c.moveTo(-3000, 0); for (let x = -3000; x <= 3000; x += 100) c.lineTo(x, -200 - 140 * Math.sin(x * 0.0015) - 80 * Math.sin(x * 0.0041)); c.lineTo(3000, 600); c.lineTo(-3000, 600); c.fill();
  layer(1, 1); c.fillStyle = '#5aa84a'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = INK; c.fillRect(-3000, -5, 6000, 10); c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 30; i++) c.fillRect(-2000 + i * 140, 40 + (i % 5) * 70, 60, 6);
  if (o.porch) { house(-1000, '#e8c8a0', { roof: '#a04a3a', door: '#4a7a9a' }); rb(-700, -90, 500, 24, 4, '#8a5a3a', 4); rb(-300, -330, 18, 330, 3, '#8a5a3a', 3); rb(-700, -330, 18, 330, 3, '#8a5a3a', 3); rb(-700, -340, 418, 22, 3, '#8a5a3a', 3); } }
const BL = -430, BR = 430;
function bridge(t, o = {}) { const st = o.m === 1; sky(t, st ? 1 : 0); layer(0.45, 0.7); c.fillStyle = st ? '#3a4660' : '#8ab0c8'; for (let i = -8; i < 9; i++) { const h = 200 + hash(i + 9) * 260; c.fillRect(i * 260, -h - 300, 230, h + 1400); }
  layer(1, 1); c.fillStyle = st ? '#3a6a46' : '#5aa84a'; c.fillRect(-3000, 0, BL + 3000, 2000); c.fillRect(BR, 0, 3000 - BR, 2000); c.fillStyle = INK; c.fillRect(-3000, -5, BL + 3000, 10); c.fillRect(BR, -5, 3000 - BR, 10);
  const wg = c.createLinearGradient(0, 0, 0, 700); wg.addColorStop(0, st ? '#2a5a8a' : '#4aa8e0'); wg.addColorStop(1, st ? '#12304f' : '#1e6aa0'); c.fillStyle = wg; c.fillRect(BL, 0, BR - BL, 1400);
  c.strokeStyle = st ? 'rgba(220,235,255,.5)' : 'rgba(255,255,255,.5)'; c.lineWidth = 5; for (let j = 0; j < 7; j++) { c.beginPath(); for (let x = BL; x <= BR; x += 30) { const y = 80 + j * 90 + Math.sin(x * 0.03 + t * (st ? 7 : 3) + j) * 12; x === BL ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); }
  const broken = o.br; const pw = (BR - BL) / 8;
  for (let i = 0; i < 8; i++) { if (broken && i >= 2 && i <= 4) continue; const x = BL + i * pw; rb(x + 3, -42, pw - 6, 30, 4, i === 2 ? '#a0603a' : '#8a5a3a', 4); if (i === 2 && o.mark) { c.fillStyle = RED; c.fillRect(x + 8, -50, pw - 16, 8); } }
  for (const rx of [BL, BR - 12]) rb(rx, -230, 12, 190, 3, '#6a4a2a', 3); rb(BL, -230, broken ? 3 * pw : BR - BL, 14, 3, '#6a4a2a', 3); if (broken) { rb(BL + 5 * pw, -230, 3 * pw, 14, 3, '#6a4a2a', 3); }
  if (o.sign) { rb(BL - 330, -260, 260, 120, 8, '#fffbe8', 5); txt('3RD PLANK', BL - 200, -205, 36, '#8a2a3a', 'IB'); txt('SQUEAKS', BL - 200, -165, 36, '#8a2a3a', 'IB'); rb(BL - 208, -140, 14, 140, 3, '#8a5a3a', 3); }
  if (st) { c.fillStyle = 'rgba(10,16,30,.18)'; c.fillRect(-3000, -2000, 6000, 3000); } }
function kite(x, y, t, rot = 0.3) { c.save(); c.translate(x, y); c.rotate(rot + Math.sin(t * 5) * 0.12); c.fillStyle = INK; c.beginPath(); c.moveTo(0, -70); c.lineTo(50, 0); c.lineTo(0, 90); c.lineTo(-50, 0); c.closePath(); c.fill(); c.fillStyle = '#ff3a3a'; c.beginPath(); c.moveTo(0, -60); c.lineTo(40, 0); c.lineTo(0, 78); c.lineTo(-40, 0); c.closePath(); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 78); c.moveTo(-40, 0); c.lineTo(40, 0); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 90); for (let i = 1; i <= 6; i++) c.lineTo(Math.sin(t * 6 + i) * 20, 90 + i * 26); c.stroke(); c.restore(); }
function boat(x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 4) * 8); c.rotate(Math.sin(t * 3) * 0.05); c.fillStyle = INK; c.beginPath(); c.moveTo(-200, -90); c.lineTo(200, -90); c.lineTo(150, 40); c.lineTo(-150, 40); c.closePath(); c.fill(); c.fillStyle = '#a0603a'; c.beginPath(); c.moveTo(-186, -80); c.lineTo(186, -80); c.lineTo(140, 28); c.lineTo(-140, 28); c.closePath(); c.fill(); c.restore(); }
// ---------- plans ----------
let fx, dark, flash, end; let _t = 0;
const Q = (place, a, b, fn, o = {}) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur)));
  camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 2.5 });
  if (place === 'st') square(_t, o); else if (place === 'br') bridge(_t, o); else hill(_t, o);
  layer(1, 1); fn(tt, dur, k); if (o.rain) rain(_t); fx = { bloom: o.bloom ?? 0.35, vig: o.vig ?? 0.65 }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
const R1 = WT(17, 'REWIND'), R2 = WT(19, 'REWIND'), R3 = WT(21, 'REWIND'), RM = P(27), RE = P(28) + 2.0;
const ivyN = t => t < R1 ? 12 : t < R2 ? 11 : t < R3 ? 10 : t < RM ? 9 : t < RE ? Math.max(0, 9 - Math.floor(10 * seg(t, RM + 0.2, RE - 0.2))) : 0;
const ivy = (x, o = {}) => fig(IVY, x, _t, Object.assign({ n: ivyN(_t), loss: [R1, R2, R3] }, o));
const theo = (x, o = {}) => fig(THEO, x, _t, Object.assign({ n: 0 }, o));
const gus = (x, o = {}) => fig(GUS, x, _t, Object.assign({ n: 0 }, o));
const dot = (x, o = {}) => fig(DOT, x, _t, Object.assign({ n: _t >= P(1) + 1.2 ? 0 : 1, loss: [P(1) + 1.2] }, o));
const pip = (x, o = {}) => fig(PIP, x, _t, Object.assign({ n: _t >= WT(2, 'REWIND') ? 0 : 1, loss: [WT(2, 'REWIND')] }, o));
const ext = (i, x, o = {}) => fig(EXT[i % 4], x, _t, Object.assign({ face: 'flat', y: -10, s: 1.3, n: 0 }, o));
const LX = 0;
const S = [
  // HOOK : Ivy grande face camera, x12 ; voisins x1
  [0, Q('st', [LX, -350, 1.75], [LX, -340, 1.6], () => { ext(0, LX - 330, { dir: 1, face: 'smile', n: 1, s: 1.4 }); ext(1, LX + 330, { dir: -1, face: 'smile', n: 1, s: 1.4 }); ivy(LX - 15, { view: 'front', face: 'smile', s: 1.7, y: -10, ps: 1.15, armL: 0, armR: 0 }); }, { flash: 0.3 })],
  [1.25, Q('st', [-20, -430, 1.45], [40, -430, 1.5], () => { for (const [i, x] of [[0, -360], [1, 360]]) ext(i, x, { dir: x < 0 ? 1 : -1, face: 'smile', n: 1 }); ivy(LX, { dir: 1, face: 'grin', y: -10 }); }, {})],
  [P(1), Q('st', [-300, -430, 1.4], [-260, -430, 1.45], () => { dot(-420, { dir: 1, face: 'o', y: -10 }); ext(2, -100, { dir: -1, face: 'smile', n: 1 }); }, {})],
  [P(2), Q('st', [LX + 80, -450, 1.5], [LX + 120, -450, 1.55], () => { pip(LX + 160, { dir: -1, face: 'o', y: -10 }); dot(LX - 300, { dir: 1, face: 'smile', y: -10 }); }, {})],
  [P(3), Q('st', [LX, -480, 1.0], [LX + 60, -480, 1.05], () => { pip(LX + 320, { dir: -1, face: 'flat', y: -10 }); dot(LX - 330, { dir: 1, face: 'flat', y: -10 }); ext(0, LX - 80, { dir: 1, face: 'o', n: 0 }); ext(3, LX + 600, { dir: -1, face: 'smile', n: 1 }); }, { bloom: 0.5 })],
  [P(4), Q('st', [LX, -450, 0.95], [LX + 20, -450, 1.0], () => { dot(-600, { dir: 1, face: 'smile', y: -10 }); pip(-250, { dir: 1, face: 'smile', y: -10 }); theo(60, { dir: -1, face: 'smile', y: -10 }); ivy(430, { dir: -1, face: 'grin', y: -10 }); }, {})],
  [P(5), Q('st', [-120, -480, 1.4], [-80, -480, 1.45], () => { dot(-300, { dir: 1, face: 'angry', y: -10 }); ivy(80, { dir: -1, face: 'smile', y: -10 }); }, {})],
  [P(6), Q('st', [LX + 100, -500, 1.9], [LX + 100, -500, 2.0], () => { ivy(LX + 100, { dir: -1, face: 'smile', y: -10, s: 1.6 }); }, { bloom: 0.45 })],
  [P(7), Q('st', [-60, -480, 1.4], [-20, -480, 1.45], () => { pip(-200, { dir: 1, face: 'grump', y: -10 }); ivy(180, { dir: -1, face: 'smile', y: -10 }); }, {})],
  [P(8), Q('st', [LX + 60, -480, 1.9], [LX + 60, -480, 2.0], () => { ivy(LX + 60, { dir: -1, face: 'sad', y: -10, s: 1.6, tilt: 0.05 }); }, { bloom: 0.45, vig: 0.8 })],
  // kite + pont
  [P(9), Q('hl', [-60, -480, 1.25], [0, -480, 1.3], () => { theo(-120, { view: 'front', face: 'big', s: 1.3, y: -10, armL: 0.6, armR: -0.6 }); kite(200, -760, _t); ivy(-480, { dir: 1, face: 'smile', y: -10 }); }, { porch: 1 })],
  [P(10), Q('br', [BL - 100, -440, 1.2], [BL - 40, -440, 1.25], () => { gus(BL - 560, { dir: 1, face: 'grump', y: -10, armF: -1.2 }); theo(BL - 260, { dir: 1, face: 'smile', y: -10 }); ivy(BL - 400, { dir: 1, face: 'smile', y: -10 }); }, { sign: 1, mark: 1 })],
  [P(11), Q('br', [0, -560, 0.95], [60, -560, 1.0], () => { kite(lerp(-100, 700, seg(_t, P(11) + 0.6, P(11) + 2.2)), lerp(-700, -1000, seg(_t, P(11) + 0.6, P(11) + 2.2)), _t, 0.8); theo(BL - 220, { dir: 1, face: 'o', y: -10 }); ivy(BL - 420, { dir: 1, face: 'o', y: -10 }); }, { m: 1, rain: 1, hand: 6, mark: 1 })],
  [P(12), Q('br', [BL - 200, -380, 1.8], [BL - 200, -380, 1.95], () => { theo(BL - 200, { view: 'front', face: 'big', s: 1.5, y: -10, armL: 1.2, armR: -1.2 }); }, { m: 1, rain: 1, bloom: 0.45, flash: 0.3 })],
  [P(13), Q('br', [BL - 250, -440, 1.3], [BL - 200, -440, 1.35], () => { ivy(BL - 500, { dir: 1, face: 'o', y: -10, armF: -1.2 }); theo(BL - 180, { dir: 1, face: 'o', walk: _t * 9, y: -10 }); }, { m: 1, rain: 1, hand: 5 })],
  [P(14), Q('br', [BL + 140, -440, 1.15], [BL + 260, -440, 1.2], () => { const k = seg(_t, P(14), P(14) + 2.0); theo(lerp(BL - 80, BL + 3 * (BR - BL) / 8 - 10, ease(k)), { dir: 1, face: 'scared', walk: _t * 9 * (k < 1 ? 1 : 0) || undefined, y: -40, s: 1.2 }); ivy(BL - 260, { dir: 1, face: 'o', y: -10, armF: -1.2 }); }, { m: 1, rain: 1, mark: 1, hand: 5 })],
  [P(15), Q('br', [BL + 200, -300, 1.5], [BL + 200, -300, 1.65], () => { theo(BL + 3 * (BR - BL) / 8 + 40, { view: 'front', face: 'big', s: 1.3, y: 120 + Math.sin(_t * 9) * 8, armL: 2.9, armR: -2.9 }); }, { m: 1, rain: 1, br: 1, flash: 0.5, hand: 6 })],
  [P(16), Q('br', [BL + 200, -250, 1.9], [BL + 200, -250, 2.05], () => { theo(BL + 3 * (BR - BL) / 8 + 40, { view: 'front', face: 'o', s: 1.5, y: 150, armL: 2.9, armR: -2.9 }); }, { m: 1, rain: 1, br: 1, bloom: 0.45, hand: 5 })],
  [P(17), Q('br', [BL - 250, -400, 1.7], [BL - 250, -400, 1.85], () => { ivy(BL - 250, { view: 'front', face: 'o', s: 1.7, y: -10, ps: 1.15, armL: 0.5, armR: -0.5 }); }, { m: 1, rain: 1, bloom: 0.5, flash: 0.45 })],
  [P(18), Q('br', [BL + 120, -380, 1.15], [BL + 220, -380, 1.2], () => { const k = seg(_t, P(18) + 0.3, P(18) + 2.0); ivy(lerp(BL - 200, BL + 160, ease(k)), { dir: 1, face: 'scared', walk: _t * 9, y: -40, s: 1.35 }); theo(BL + 3 * (BR - BL) / 8 + 40, { view: 'front', face: 'o', s: 1.1, y: 140, armL: 2.9, armR: -2.9, n: 0 }); }, { m: 1, rain: 1, br: 1, hand: 6 })],
  [P(19), Q('br', [BL + 50, -330, 1.4], [BL + 100, -330, 1.45], () => { ivy(BL - 120, { dir: 1, face: 'grin', y: -10, armF: -1.4, hold: () => { c.strokeStyle = '#d8b070'; c.lineWidth = 8; c.beginPath(); c.moveTo(30, -150); c.quadraticCurveTo(160, -80 + Math.sin(_t * 6) * 12, 260, 40); c.stroke(); } }); theo(BL + 3 * (BR - BL) / 8 + 40, { view: 'front', face: 'o', s: 1.1, y: 140, armL: 2.9, armR: -2.9 }); }, { m: 1, rain: 1, br: 1 })],
  [P(20), Q('br', [BL + 200, -250, 1.9], [BL + 200, -250, 2.05], () => { theo(BL + 3 * (BR - BL) / 8 + 40, { view: 'front', face: 'o', s: 1.5, y: 150, armL: 2.9, armR: -2.9 }); }, { m: 1, rain: 1, br: 1, hand: 5 })],
  [P(21), Q('br', [LX + 100, -200, 1.0], [LX + 160, -200, 1.05], () => { boat(lerp(BR + 300, BL + 700, ease(seg(_t, P(21), P(22) + 2))), 160, _t); gus(lerp(BR + 300, BL + 700, ease(seg(_t, P(21), P(22) + 2))), { dir: -1, face: 'angry', y: 90, armF: -1.0 }); ivy(BL - 120, { dir: 1, face: 'o', y: -10 }); theo(BL + 3 * (BR - BL) / 8 + 40, { view: 'front', face: 'o', s: 1.1, y: 140, armL: 2.9, armR: -2.9 }); }, { m: 1, rain: 1, br: 1, hand: 6 })],
  [P(22), Q('br', [LX + 340, -150, 1.6], [LX + 300, -150, 1.7], () => { boat(LX + 300, 160, _t); gus(LX + 300, { dir: -1, face: 'angry', y: 90, s: 1.6, armF: -1.0 }); }, { m: 1, rain: 1, br: 1, hand: 6 })],
  [P(23), Q('br', [BL - 150, -380, 1.3], [BL - 120, -380, 1.35], () => { ivy(BL - 260, { dir: 1, face: 'sad', y: -10, tilt: 0.06 }); const k = (_t - P(23)) * 90; }, { m: 1, rain: 1 })],
  [P(24), Q('st', [LX + 50, -480, 1.2], [LX + 90, -480, 1.25], () => { pip(LX + 380, { dir: -1, face: 'o', y: -10, armF: -1.0 }); ivy(LX - 100, { dir: 1, face: 'sad', y: -10 }); dot(LX - 400, { dir: 1, face: 'o', y: -10 }); }, { m: 1, rain: 1 })],
  [P(25), Q('st', [LX, -480, 1.8], [LX, -480, 1.95], () => { ivy(LX, { dir: 1, face: 'o', y: -10, s: 1.6 }); }, { m: 1, rain: 1, bloom: 0.5, vig: 0.8 })],
  [WT(25, 'NINE'), Q('st', [LX - 100, -480, 1.25], [LX - 60, -480, 1.3], () => { ivy(LX - 100, { dir: 1, face: 'grin', y: -10, armF: -1.0 }); gus(LX + 340, { dir: -1, face: 'o', y: -10 }); pip(LX + 80, { dir: -1, face: 'o', y: -10, s: 1.4 }); }, { m: 1, rain: 1 })],
  [P(26), Q('st', [LX, -450, 0.95], [LX, -450, 1.0], () => { for (const [i, x] of [[0, -700], [1, -480], [2, 480], [3, 720]]) ext(i, x, { dir: x < 0 ? 1 : -1, face: 'o' }); dot(-250, { dir: 1, face: 'o', y: -10 }); pip(250, { dir: -1, face: 'o', y: -10 }); ivy(LX, { view: 'front', face: 'grin', s: 1.5, y: -10, ps: 1.1, armL: 0.9, armR: -0.9 }); }, { m: 1, rain: 1 })],
  [P(27), Q('st', [LX, -360, 1.7], [LX, -350, 1.85], () => { ivy(LX - 15, { view: 'front', face: 'big', s: 1.7, y: -10, ps: 1.2, armL: 1.3, armR: -1.3 }); }, { m: 1, rain: 1, bloom: 0.55, flash: 0.4 })],
  [P(28), Q('st', [LX, -360, 1.8], [LX, -350, 1.95], () => { ivy(LX - 15, { view: 'front', face: 'big', s: 1.7, y: -10, ps: 1.2, armL: 1.3, armR: -1.3 }); }, { m: 1, rain: 1, bloom: 0.6 })],
  [P(29), Q('st', [LX, -450, 0.95], [LX, -450, 1.0], () => { for (const [i, x] of [[0, -700], [1, -480], [2, 480], [3, 720]]) ext(i, x, { dir: x < 0 ? 1 : -1, face: 'o' }); dot(-250, { dir: 1, face: 'o', y: -10 }); gus(250, { dir: -1, face: 'o', y: -10 }); ivy(LX, { view: 'front', face: 'flat', s: 1.5, y: -10, ps: 1.1 }); }, { m: 0, bloom: 0.5 })],
  // retour : le porche
  [P(30), Q('hl', [-250, -480, 1.2], [-200, -480, 1.25], () => { theo(-420, { dir: 1, face: 'smile', y: -10 }); kite(-80, -760, _t); }, { porch: 1, bloom: 0.5, flash: 0.45 })],
  [P(31), Q('hl', [-260, -470, 1.3], [-220, -470, 1.35], () => { theo(-480, { dir: 1, face: 'o', y: -10 }); ivy(-120, { dir: -1, face: 'o', y: -10, armF: -1.0 }); kite(-300, -820, _t, 0.9); }, { porch: 1 })],
  [P(32), Q('hl', [-300, -420, 1.8], [-300, -420, 1.95], () => { theo(-300, { view: 'front', face: 'big', s: 1.6, y: -10, armL: 0.4, armR: -0.4 }); }, { porch: 1 })],
  [P(33), Q('hl', [0, -470, 1.2], [60, -470, 1.25], () => { ivy(-200, { dir: 1, face: 'smile', y: -10 }); theo(120, { dir: -1, face: 'smile', y: -10 }); }, {})],
  [P(34), Q('hl', [40, -560, 0.95], [100, -560, 1.0], () => { ivy(-60, { dir: 1, face: 'grin', y: -10, walk: _t * 7 }); theo(200, { dir: 1, face: 'grin', y: -10, walk: _t * 7 + 1 }); kite(500, -880 - Math.sin(_t * 2) * 30, _t, 0.7); }, { bloom: 0.45 })],
  [P(35), Q('br', [0, -500, 1.0], [20, -500, 1.05], () => { }, { m: 1, rain: 1, br: 1, hand: 6 })],
  [P(36), Q('st', [LX + 60, -480, 1.25], [LX + 100, -480, 1.3], () => { pip(LX + 380, { dir: -1, face: 'smile', y: -10 }); ivy(LX - 100, { dir: 1, face: 'smile', y: -10 }); dot(LX - 400, { dir: 1, face: 'smile', y: -10 }); }, {})],
  [P(37), Q('st', [LX - 100, -480, 1.8], [LX - 100, -480, 1.9], () => { ivy(LX - 100, { dir: 1, face: 'smile', y: -10, s: 1.6 }); }, { bloom: 0.45 })],
  [P(38), Q('st', [LX - 160, -480, 1.45], [LX - 120, -480, 1.5], () => { dot(LX - 440, { dir: 1, face: 'o', y: -10 }); ivy(LX - 100, { dir: 1, face: 'smile', y: -10 }); }, {})],
  [P(39), Q('st', [LX - 100, -440, 1.9], [LX - 100, -440, 2.05], () => { ivy(LX - 100, { dir: 1, face: 'smile', y: -10, s: 1.65 }); }, { bloom: 0.5 })],
  [P(40), Q('st', [LX + 160, -460, 1.35], [LX + 200, -460, 1.4], () => { gus(LX + 420, { dir: -1, face: 'smile', y: -10, armF: -0.6 }); ivy(LX - 20, { dir: 1, face: 'smile', y: -10 }); theo(LX - 300, { dir: 1, face: 'grin', y: -10 }); }, {})],
  [P(41), Q('st', [LX, -420, 1.6], [LX, -420, 1.75], () => { ivy(LX - 15, { view: 'front', face: 'smile', s: 1.7, y: -10, ps: 1.1 }); }, { bloom: 0.5 })],
  [P(42), Q('st', [LX, -350, 1.6], [LX, -340, 1.75], () => { ext(0, LX - 330, { dir: 1, face: 'smile', n: 1, s: 1.4 }); ext(1, LX + 330, { dir: -1, face: 'smile', n: 1, s: 1.4 }); ivy(LX - 15, { view: 'front', face: 'smile', s: 1.7, y: -10, ps: 1.15, armL: 0, armR: 0 }); }, { flash: 0.25 })],
];
const CHAPS = [[P(25), '9 × 10', '= 90 SECONDS']];
const PUNCH = [0.25, P(1), WT(2, 'REWIND'), P(4), P(11), P(15), R1, R2, R3, P(25), RM, P(30), P(41)];
function renderAt(t) {
  _t = t; fx = { bloom: 0.35 }; dark = 0; flash = 0; end = 0;
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  sticker(t, WT(1, 'REWOUND'), 1.2, 'REWIND!', 760, 640, '#47d4ff', 0.08, 120);
  sticker(t, WT(2, 'REWIND'), 1.0, 'OOPS', 800, 640, RED, 0.06, 120);
  sticker(t, WT(3, 'WHOOSH'), 1.0, '-10 SEC', 540, 620, '#47d4ff', -0.04, 110);
  sticker(t, WT(5, 'WASTING'), 1.0, 'WASTING?!', 780, 640, RED, 0.06, 100);
  sticker(t, WT(8, 'YET'), 1.2, '???', 800, 640, '#fff', 0.1, 130);
  sticker(t, WT(14, 'SQUEAK'), 1.0, 'SQUEAK!', 540, 600, YEL, -0.05, 120);
  sticker(t, WT(15, 'CRACK'), 1.0, 'CRACK!', 540, 600, RED, 0.04, 140);
  sticker(t, P(17) + 0.1, 1.2, 'REWIND -10s', 540, 560, '#47d4ff', -0.04, 110);
  sticker(t, P(18) + 0.2, 1.3, 'TRY #1', 540, 520, YEL, -0.04, 120);
  sticker(t, WT(18, 'CRACK'), 0.9, 'CRACK!', 540, 600, RED, 0.04, 130);
  sticker(t, P(19) + 0.3, 1.3, 'TRY #2', 540, 520, YEL, -0.04, 120);
  sticker(t, P(21) + 0.4, 1.3, 'TRY #3', 540, 520, YEL, -0.04, 120);
  sticker(t, WT(25, 'NINETY'), 1.6, '9 × 10 = 90', 540, 560, '#47d4ff', -0.03, 110);
  sticker(t, P(28) + 0.2, 1.6, 'x0', 540, 560, RED, -0.03, 150);
  sticker(t, WT(41, 'ZERO'), 1.4, 'BEST NUMBER', 540, 560, '#6bffa8', -0.03, 100);
  const hk = $('hook'); if (t < P(1) + 0.3) { const k = clamp(t / 0.12); hk.style.opacity = clamp((P(1) + 0.3 - t) / 0.3); hk.style.transform = `scale(${lerp(1.12, 1, k)})`; hk.innerHTML = `1 REWIND A YEAR<small>EXCEPT ME: x12</small>`; } else hk.style.opacity = 0;
  end = t >= P(42) && t < P(42) + 0.0 ? 0 : 0;
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, false); $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
