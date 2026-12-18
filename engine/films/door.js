// "THE DOOR" — Roblox Story (regles laSenu : heros grand frame 0 avec regle visible, 2 lieux revisites, plans a plusieurs)
import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('dr_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const YEL = '#ffd24a', RED = '#ff5a4a';
const SPK = {}; TM.phrases.forEach((p, i) => { if (p.voice === 'af_nicole') SPK[i] = '#ff9ac0'; else if (p.voice === 'am_adam') SPK[i] = '#ffb36b'; else if (p.voice === 'af_sarah') SPK[i] = '#8fe0e8'; });
const KEY = new Set(['DOOR', 'DOORS', 'HUNDRED', 'LOCKS', 'FOREVER', 'EXCEPT', 'BLANK', 'ZERO', 'MOM', 'WINDOW', 'TAG', 'LOCKED', 'CLICK', 'NOTHING', 'TRY', 'PEELED', 'BORROW', 'OPENINGS', 'NINE', 'YEARS', 'SCREWDRIVER', 'HINGES', 'DOORWAY', 'NEED', 'NEEDED', 'MINE', 'ME', 'ONE', 'THREE', 'TWO', 'PLATE', 'NEVER', 'COUNTS', 'COUNT', 'MIDNIGHT', 'BAKERY', 'KEY', 'THUMP', 'WASTE']);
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
function skyBg(t, m) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const top = ['#6cc0ff', '#3a3a7a', '#0a0e2a'][m], mid = ['#bfe6ff', '#e08a6a', '#1c2652'][m], bot = ['#ecf8ff', '#ffc98a', '#33346a'][m]; g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (m === 2) { c.fillStyle = '#e6ecff'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.4 + 0.6 * hash(i + 3); c.fillRect(hash(i) * W, hash(i + 50) * 900, 3, 3); } c.globalAlpha = 1; c.fillStyle = '#fff6d0'; c.beginPath(); c.arc(900, 260, 70, 0, 7); c.fill(); }
  if (m === 0) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = ((hash(i) * 1400 + t * 12) % 1500) - 200, y = 140 + hash(i + 7) * 400; c.beginPath(); c.ellipse(x, y, 120, 34, 0, 0, 7); c.ellipse(x + 70, y - 20, 80, 40, 0, 0, 7); c.fill(); } } }
// ---------- personnages ----------
const LEO = { shirt: '#ff8a2a', pants: '#2b4a8a', skin: '#e8b878', hair: '#3a2210', hat: '#2a6ad8', s: 1.5 };
const MOM = { shirt: '#d8503a', pants: '#3a3a4a', skin: '#e0b080', hair: '#5a2a14', long: 1, bow: '#fff', s: 1.6 };
const PIKE = { shirt: '#4a8a5a', pants: '#5a4a3a', skin: '#d8a878', hair: '#cfcfd2', stache: 1, s: 1.55 };
const MAYA = { shirt: '#38b8c8', pants: '#8a3a6a', skin: '#c8905a', hair: '#1a1a22', long: 1, bow: '#ff8ac0', s: 1.4 };
const MAYOR = { shirt: '#8a2a3a', pants: '#2a2a3a', skin: '#e0b070', hair: '#222', topHat: '#7a2aaa', sash: 1, s: 1.5 };
const EXT = [{ shirt: '#5a7aa0', pants: '#33384a', skin: '#d8b04a', hair: '#333' }, { shirt: '#a07a5a', pants: '#3a3340', skin: '#c99a3a', hair: '#5a3a1a', long: 1 }, { shirt: '#6a9a7a', pants: '#2f3440', skin: '#e0b84a', hair: '#222' }, { shirt: '#9a6a8a', pants: '#333344', skin: '#b8844a', hair: '#bbb' }];

function rbx(x, y, w, h, r, fill, out = 6) { rb(x, y, w, h, r, fill, out); }
// plaque numero
function plate(x, y, s, st) { // st: texte ou ''
  rb(x - 62, y - 34, 124, 68, 8, '#2a3040', 5); c.fillStyle = '#fffbe8'; c.fillRect(x - 54, y - 26, 108, 52);
  if (st !== '') { c.font = '48px MO'; c.textAlign = 'center'; c.fillStyle = (st === '0') ? RED : INK; c.fillText(st, x, y + 16); } }
// porte : etat 'closed' | 'open' | 'off' (arrachee)
function door(x, state, num, t, col = '#8a5a3a', open = 0) {
  rb(x - 92, -330, 184, 330, 6, '#e8e0cc', 6); // cadre
  if (state === 'off') { c.fillStyle = '#1a1a26'; c.fillRect(x - 78, -318, 156, 318); glow(x, -160, 260, '255,220,140', 0.35); }
  else if (state === 'open') { c.fillStyle = '#2a2a38'; c.fillRect(x - 78, -318, 156, 318); glow(x, -160, 240, '255,215,140', 0.25); rb(x - 78, -318, 40 - open * 0, 318, 4, col, 5); }
  else { rb(x - 78, -318, 156, 318, 4, col, 5); c.fillStyle = YEL; c.beginPath(); c.arc(x + 52, -150, 9, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x - 56, -290, 112, 110); c.fillRect(x - 56, -160, 112, 110); }
  if (state !== 'off' && num !== null) plate(x, -386, 1, num); else if (num !== null) plate(x, -386, 1, ''); }
function house(x, col, o = {}) {
  rb(x - 300, -760, 600, 760, 6, col, 7); c.fillStyle = INK; c.beginPath(); c.moveTo(x - 340, -760); c.lineTo(x, -960); c.lineTo(x + 340, -760); c.closePath(); c.fill();
  c.fillStyle = o.roof || '#a04a3a'; c.beginPath(); c.moveTo(x - 322, -768); c.lineTo(x, -944); c.lineTo(x + 322, -768); c.closePath(); c.fill();
  // fenetres
  const nt = o.night; for (const dx of [-190, 190]) { rb(x + dx - 56, -640, 112, 130, 6, nt ? '#ffd890' : '#cfe6ff', 5); c.fillStyle = INK; c.fillRect(x + dx - 3, -640, 6, 130); }
  if (o.sign) { rb(x - 200, -860, 400, 70, 8, '#fffbe8', 5); txt(o.sign, x, -808, 44, '#8a2a3a', 'IB'); }
  if (o.windowOpen !== undefined) { // la fenetre de maman (droite) : ouverte, peinture ecaillee
    rb(x + 190 - 56, -640, 112, 130, 6, '#1a1a26', 5); c.fillStyle = '#d8d0b8'; c.save(); c.translate(x + 190 + 56, -640); c.rotate(-0.9); c.fillRect(0, 0, 8, 130); c.restore(); }
}
function street(t, o = {}) {
  const m = o.m || 0; skyBg(t, m);
  layer(0.45, 0.7); c.fillStyle = m === 2 ? '#141a44' : '#9ab8d8'; for (let i = -8; i < 9; i++) { const h = 260 + hash(i + 4) * 300; c.fillRect(i * 260, -h - 380, 230, h + 1400); }
  layer(1, 1);
  const n = m === 2, cols = ['#d8b070', '#9ad0c0', '#e8a0a0', '#b0b8e8', '#e0d078'];
  const nums = [o.pike ?? '3', o.maya ?? '1', o.leoNum ?? '', '57', '12'];
  for (let i = 0; i < 5; i++) { const x = -1400 + i * 700; house(x, n ? mixc(cols[i], '#202040', 0.55) : cols[i], { night: n, windowOpen: i === 2 ? 1 : undefined, roof: i % 2 ? '#7a4a6a' : '#a04a3a' });
    const st = i === 2 ? (o.leoDoor || 'closed') : (i === 1 && o.mayaOpen ? 'open' : 'closed'); door(x, st, nums[i], t, ['#8a5a3a', '#4a7a9a', '#d8503a', '#6a5a8a', '#3a8a6a'][i]); }
  // boulangerie (extrémité droite)
  house(2100, n ? '#5a3a4a' : '#f0c88a', { night: n, sign: 'BAKERY', roof: '#6a3a2a' }); door(2100, 'closed', o.bakery ?? '1', t, '#c8903a');
  c.fillStyle = n ? '#3a3f5a' : '#c9c3b8'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = 'rgba(0,0,0,.12)'; for (let j = 0; j < 8; j++) c.fillRect(-3000, 60 + j * 90, 6000, 4); c.fillStyle = INK; c.fillRect(-3000, -5, 6000, 10);
  if (o.suit) for (const [sx, sc] of [[-620, '#c84a4a'], [-540, '#4a7ac8'], [-460, '#e8c24a']]) { rb(sx - 36, -90, 72, 90, 8, sc, 5); rb(sx - 14, -104, 28, 18, 4, '#333', 3); }
  if (n) for (let i = -4; i < 5; i++) glow(i * 520, -420, 260, '255,215,140', 0.08);
}
function hall(t, o = {}) {
  const n = o.night; layer(1, 1); c.fillStyle = n ? '#4a3a52' : '#f0c88a'; c.fillRect(-2000, -1700, 4000, 1700); c.fillStyle = n ? 'rgba(255,255,255,.05)' : 'rgba(180,90,40,.16)'; for (let i = -14; i < 14; i++) c.fillRect(i * 120, -1700, 50, 1700);
  c.fillStyle = n ? '#3a2e34' : '#9a6a44'; c.fillRect(-2000, 0, 4000, 400); c.fillStyle = INK; c.fillRect(-2000, -5, 4000, 10); c.fillStyle = 'rgba(0,0,0,.14)'; for (let i = -14; i < 14; i++) c.fillRect(i * 150, 0, 6, 400);
  // porte d'entree (a gauche) vue de l'interieur
  door(-560, o.door || 'closed', null, t, '#8a5a3a');
  // fenetre de maman (droite) : ouverte
  rb(330, -900, 340, 460, 10, o.wopen ? '#0a0e2a' : '#1c2652', 9); c.fillStyle = '#ffd24a'; c.beginPath(); c.arc(560, -760, 30, 0, 7); c.fill(); c.fillStyle = INK; c.fillRect(330, -690, 340, 8); c.fillRect(496, -900, 8, 460);
  rb(300, -450, 400, 26, 4, '#7a4a2a'); // appui
  // crochet + trousseau
  rb(-250, -720, 14, 80, 3, '#6a4a2a', 3); c.strokeStyle = '#d8b84a'; c.lineWidth = 7; c.beginPath(); c.arc(-243, -610, 24, 0, 7); c.stroke(); rb(-262, -590, 40, 52, 6, '#d8b84a', 4); txt('0', -243, -550, 34, INK, 'IB');
  if (o.glowKey) glow(-243, -600, 340, '255,215,120', 0.5);
  // horloge
  c.fillStyle = INK; c.beginPath(); c.arc(0, -1060, 64, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, -1060, 56, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -1060); c.lineTo(0, -1100); c.moveTo(0, -1060); c.lineTo(0, -1020); c.stroke();
  rb(-900, -520, 380, 520, 6, '#a0724a', 6); rb(-870, -490, 150, 120, 4, '#6a4a2a', 4); // commode
  glow(200, -900, 700, n ? '255,200,120' : '255,236,190', n ? 0.18 : 0.14);
}
// ---------- plans ----------
let fx, dark, flash, end;
let _t = 0;
const Q = (place, a, b, fn, o = {}) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur)));
  camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 2.5 });
  if (place === 'st') street(_t, o); else hall(_t, o);
  layer(1, 1); fn(tt, dur, k); fx = { bloom: o.bloom ?? 0.35, vig: o.vig ?? 0.65 }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
const MAYA_ZERO = P(9) + 1.7, PEEL = WT(17, 'ZERO') - 0.5, TAKEN = P(29) + 0.6;
const leo = (x, o = {}) => fig(LEO, x, _t, o), mom = (x, o = {}) => fig(MOM, x, _t, o), pike = (x, o = {}) => fig(PIKE, x, _t, o), maya = (x, o = {}) => fig(MAYA, x, _t, o), mayor = (x, o = {}) => fig(MAYOR, x, _t, o);
const ext = (i, x, o = {}) => fig(EXT[i % 4], x, _t, Object.assign({ face: 'flat', y: -10, s: 1.3 }, o));
const LX = 0, PX = -1400, MX = -700, BX = 2100;   // maisons : Pike, Maya, Leo, boulangerie
const mz = t => t >= MAYA_ZERO ? '0' : '1';
const leoNum = t => t >= PEEL ? '0' : '';
const S = [
  // HOOK : Leo grand, dehors, sa porte (plaque vierge) et celle de Maya a cote
  [0, Q('st', [LX, -340, 1.75], [LX, -330, 1.6], () => { leo(LX - 20, { view: 'front', face: 'smile', s: 1.7, y: -10, armL: 0, armR: 0 }); }, { flash: 0.3, leoNum: '' })],
  [1.25, Q('st', [-250, -500, 0.95], [-120, -500, 0.95], () => { pike(PX + 100, { dir: 1, face: 'grump', y: -10 }); ext(1, MX + 150, { dir: -1 }); leo(LX - 150, { dir: -1, face: 'grin', y: -10, armF: -0.4 }); ext(2, 1000, { dir: 1 }); }, { })],
  [P(1), Q('st', [-300, -560, 0.5], [500, -560, 0.5], () => { ext(0, -1000, { dir: 1 }); ext(3, -300, { dir: 1 }); ext(2, 900, { dir: -1 }); }, { })],
  [P(2), Q('st', [LX, -420, 1.3], [LX + 40, -420, 1.2], () => { const w = Math.sin(_t * 5); leo(LX + 190 * (0.5 - 0.5 * Math.cos(_t * 3.2)) , { dir: 1, face: 'grin', walk: _t * 7, y: -10 }); }, { leoDoor: 'open' })],
  [P(3), Q('st', [PX + 200, -470, 1.15], [PX + 300, -470, 1.2], () => { pike(PX + 80, { dir: 1, face: 'angry', armF: -1.3, y: -10 }); leo(PX + 420, { dir: -1, face: 'grin', y: -10 }); }, { pike: '7' })],
  [P(4), Q('st', [PX + 250, -460, 1.25], [PX + 300, -460, 1.35], () => { leo(PX + 420, { dir: -1, face: 'wink', armF: -0.6, y: -10 }); pike(PX + 80, { dir: 1, face: 'grump', y: -10 }); }, { pike: '7' })],
  [P(5), Q('st', [PX, -540, 1.3], [PX, -480, 1.9], () => { pike(PX + 260, { dir: -1, face: 'sad', y: -10, tilt: 0.05 }); }, { pike: '3', bloom: 0.45 })],
  [WT(5, 'PORCH') - 0.2, Q('st', [PX + 100, -380, 1.5], [PX + 140, -380, 1.6], () => { pike(PX + 60, { dir: 1, face: 'sad', y: -10, hold: () => { rb(40, -150, 60, 40, 4, '#f4f0e6', 4); } }); }, { pike: '3' })],
  // nuit : maman par la fenetre
  [P(6), Q('st', [LX + 100, -520, 1.2], [LX + 220, -560, 1.35], () => { const d = seg(_t, P(6), P(6) + 2.2); mom(LX + 190, { dir: 1, face: 'smile', y: -90, s: 1.45 + 0 * d, lean: 0.2 }); }, { m: 2, leoDoor: 'closed', windowOpen: 1 })],
  [WT(7, 'KEY') - 0.3, Q('hall', [-243, -620, 2.3], [-243, -610, 2.6], () => { }, { night: 1, bloom: 0.5, noTable: 1 })],
  [WT(7, 'ASKED') - 0.1, Q('hall', [-100, -420, 1.4], [-150, -420, 1.5], () => { leo(-60, { dir: 1, face: 'o', y: -10 }); mom(-380, { dir: -1, face: 'smile', y: -10 }); }, { night: 1 })],
  [P(8), Q('hall', [-300, -470, 2.0], [-300, -480, 2.2], () => { mom(-300, { dir: 1, face: 'smile', tilt: 0.04, y: -10 }); }, { night: 1, bloom: 0.45 })],
  // Maya
  [P(9), Q('st', [MX + 100, -480, 1.1], [MX + 160, -480, 1.25], () => { maya(MX + 200, { dir: -1, face: 'sad', y: -10 }); ext(1, MX - 140, { dir: 1, face: 'sad', s: 1.5 }); ext(2, MX - 280, { dir: 1, face: 'sad', s: 1.4 }); }, { suit: 1, maya: '1' })],
  [P(9) + 1.5, Q('st', [MX, -530, 1.8], [MX, -500, 2.0], () => { }, { flash: 0.5, bloom: 0.5, maya: '0', mayaOpen: 0 })],
  [P(10), Q('st', [MX + 100, -440, 1.2], [MX + 200, -440, 1.1], () => { maya(MX + 220, { dir: -1, face: 'sad', y: -10 }); ext(1, MX - 160, { dir: 1, face: 'sad', s: 1.5 }); ext(2, MX - 300, { dir: 1, face: 'sad', s: 1.35 }); }, { suit: 1, maya: '0' })],
  [P(11), Q('st', [LX - 220, -470, 1.3], [LX - 160, -470, 1.4], () => { maya(LX - 360, { dir: 1, face: 'sad', y: -10, armF: -0.4 }); leo(LX - 80, { dir: -1, face: 'o', y: -10 }); }, { maya: '0' })],
  // 3 essais
  [P(12), Q('st', [MX - 100, -500, 0.95], [MX - 100, -500, 1.05], () => { const p = Math.sin(_t * 12) * 12; for (const [i, x] of [[0, MX - 220], [1, MX - 60], [2, MX + 150]]) ext(i, x - 60 + p, { dir: -1, face: 'angry', lean: 0.1 }); leo(MX + 320 + p, { dir: -1, face: 'angry', y: -10, lean: 0.15 }); }, { maya: '0', hand: 6 })],
  [P(13), Q('st', [PX + 600, -470, 1.2], [MX - 100, -470, 1.2], () => { pike(MX + 260, { dir: -1, face: 'grump', y: -10, hold: () => { rb(-70, -150, 36, 20, 4, '#d8b84a', 3); } }); }, { maya: '0' })],
  [P(14), Q('st', [LX + 200, -520, 1.35], [LX + 280, -520, 1.4], () => { mayor(LX + 480, { dir: -1, face: 'flat', y: -10 }); leo(LX + 140, { dir: 1, face: 'sad', y: -10, armF: -1.2, armB: -1.0 }); }, { maya: '0' })],
  [P(15), Q('st', [LX - 150, -460, 1.1], [LX + 60, -460, 1.2], () => { const k = seg(_t, P(15), P(15) + 2.2); leo(lerp(LX - 800, LX - 60, ease(k)), { dir: 1, face: 'grin', walk: _t * 9, y: -10 }); }, { maya: '0' })],
  [P(16), Q('st', [LX, -380, 1.5], [LX, -380, 1.8], () => { leo(LX - 150, { dir: 1, face: 'o', y: -10, armF: -1.4 }); }, { leoNum: '' })],
  [WT(16, 'PAINT') - 0.1, Q('st', [LX, -386, 3.6], [LX, -386, 4.0], () => { }, { bloom: 0.5, leoNum: '' })],
  [P(17), Q('st', [LX, -386, 3.4], [LX, -386, 3.0], () => { }, { flash: 0.7, bloom: 0.7, leoNum: '0' })],
  [P(18), Q('st', [LX - 80, -500, 1.7], [LX - 60, -510, 1.9], () => { leo(LX - 80, { view: 'front', face: 'o', y: -10, s: 1.7 }); }, { leoNum: '0', vig: 0.8 })],
  [P(19), Q('st', [LX, -420, 1.2], [LX, -330, 2.2], () => { leo(LX - 200, { dir: 1, face: 'o', y: -10, armF: -1.0 }); glow(LX + 40, -230, 300, '255,215,120', 0.6); }, { leoNum: '0', leoDoor: 'open', bloom: 0.5 })],
  // flashback boulangerie
  [P(20), Q('st', [900, -480, 0.6], [900, -480, 0.55], () => { // etincelles de la boulangerie vers la porte de Leo
    for (let i = 0; i < 9; i++) { const k = (_t * 0.7 + i / 9) % 1; glow(lerp(BX, LX, k), -380 - 160 * Math.sin(k * Math.PI), 70, '255,215,120', 0.7); } }, { m: 0, bakery: '1', leoNum: '', dark: 0.12, bloom: 0.55 })],
  [WT(20, 'MORNING') - 0.3, Q('st', [BX, -500, 1.2], [BX, -480, 1.35], () => { mom(BX - 220, { dir: 1, face: 'smile', y: -10, hold: () => { rb(40, -150, 70, 40, 6, '#e8c07a', 4); } }); }, { bakery: '1', hand: 3 })],
  [P(21), Q('st', [BX, -540, 1.6], [BX, -540, 1.9], () => { }, { flash: 0.5, bloom: 0.5, bakery: '0' })],
  [P(22), Q('st', [LX + 220, -520, 1.3], [LX + 220, -540, 1.5], () => { mom(LX + 190, { dir: 1, face: 'smile', y: -90, lean: 0.15, s: 1.45 }); }, { m: 2, leoNum: '0', dark: 0.15, windowOpen: 1 })],
  [P(23), Q('st', [LX + 190, -440, 1.9], [LX + 190, -440, 2.1], () => { mom(LX + 190, { dir: 1, face: 'sad', y: -10, tilt: 0.04 }); }, { m: 2, bloom: 0.5 })],
  // dans le hall, minuit
  [P(24), Q('hall', [-100, -560, 0.82], [0, -540, 0.9], () => { mom(300, { dir: -1, face: 'o', y: -10 }); leo(-300, { dir: 1, face: 'o', y: -10 }); maya(-120, { dir: 1, face: 'sad', y: -10 }); pike(-420, { dir: 1, face: 'o', y: -10 }); }, { night: 1, wopen: 1 })],
  [P(25), Q('hall', [100, -470, 1.35], [100, -480, 1.45], () => { mom(300, { dir: -1, face: 'sad', y: -10 }); leo(-40, { dir: 1, face: 'o', y: -10 }); }, { night: 1, wopen: 1 })],
  [P(26), Q('hall', [-40, -470, 1.4], [-40, -480, 1.5], () => { leo(-40, { dir: 1, face: 'sad', y: -10, armF: -1.0 }); mom(250, { dir: -1, face: 'tear', y: -10 }); }, { night: 1, wopen: 1 })],
  [P(27), Q('hall', [200, -500, 1.7], [200, -500, 1.85], () => { mom(250, { dir: -1, face: 'tear', y: -10, tilt: 0.04 }); }, { night: 1, wopen: 1, bloom: 0.45 })],
  [P(28), Q('hall', [-250, -480, 1.45], [-300, -480, 1.6], () => { leo(-320, { dir: -1, face: 'grin', y: -10, armF: -1.2, hold: () => { rb(30, -140, 14, 90, 3, '#c8c8cc', 3); } }); }, { night: 1, wopen: 1 })],
  [WT(29, 'THUMP') - 1.1, Q('hall', [-560, -380, 1.55], [-560, -380, 1.7], () => { // porte deposee
    const k = seg(_t, WT(29, 'THUMP') - 0.6, WT(29, 'THUMP')); const dx = lerp(0, 160, ease(k)); c.save(); c.translate(-560 + dx, 0); c.rotate(lerp(0, 1.3, ease(k))); c.translate(0, 0); rb(-78, -318, 156, 318, 4, '#8a5a3a', 5); c.restore(); leo(-300, { dir: -1, face: 'grin', y: -10, armF: -1.1 }); }, { night: 1, door: 'off', wopen: 1 })],
  [P(30), Q('hall', [-560, -400, 1.5], [-560, -420, 1.4], () => { }, { night: 1, door: 'off', wopen: 1, bloom: 0.55 })],
  [P(31), Q('hall', [-300, -480, 0.9], [-200, -480, 0.9], () => { const k = seg(_t, P(31), P(31) + 3); for (const [i, d] of [[0, 0], [1, 0.15], [2, 0.3], [3, 0.45]]) ext(i, lerp(-900, -100, ease(clamp(k - d * 0.5))) - i * 70, { dir: 1, face: 'smile', walk: _t * 7 }); maya(lerp(-900, -300, ease(clamp(k))), { dir: 1, face: 'smile', walk: _t * 7, y: -10 }); pike(lerp(-980, -200, ease(clamp(k - 0.1))), { dir: 1, face: 'smile', walk: _t * 7, y: -10 }); mom(300, { dir: -1, face: 'smile', y: -10 }); }, { night: 1, door: 'off', wopen: 1 })],
  [P(32), Q('hall', [-243, -620, 2.3], [-243, -610, 2.6], () => { }, { night: 1, bloom: 0.55, glowKey: 1, door: 'off' })],
  [P(33), Q('st', [LX, -480, 0.82], [LX, -460, 0.95], () => { leo(LX - 100, { dir: 1, face: 'grin', y: -10 }); mom(LX + 100, { dir: -1, face: 'smile', y: -10 }); maya(LX - 260, { dir: 1, face: 'smile', y: -10 }); }, { m: 2, leoNum: '0', leoDoor: 'off', bloom: 0.5 })],
  [P(34), Q('st', [LX, -480, 1.5], [LX, -470, 1.6], () => { leo(LX - 20, { view: 'front', face: 'smile', y: -10, s: 1.7 }); }, { m: 0, leoDoor: 'off', leoNum: '0' })],
  [P(35), Q('st', [LX, -340, 1.6], [LX, -330, 1.75], () => { leo(LX - 20, { view: 'front', face: 'smile', y: -10, s: 1.7 }); }, { m: 0, leoDoor: 'off', leoNum: '0', flash: 0.25 })],
];
const CHAPS = [[P(24), 'MIDNIGHT', 'THE WINDOW'], [P(20), 'NINE YEARS AGO', 'THE BAKERY']];
const PUNCH = [0.25, P(3), WT(5, 'PORCH'), P(8), P(9) + 1.5, P(14), P(17), P(18), P(21), P(25), P(27), WT(29, 'THUMP'), P(30), P(33)];
function renderAt(t) {
  _t = t; fx = { bloom: 0.35 }; dark = 0; flash = 0; end = 0;
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  sticker(t, WT(2, 'BLANK'), 1.2, 'BLANK?', 880, 640, '#fff', 0.1, 110);
  sticker(t, WT(3, 'GROW'), 1.2, '!!', 200, 820, YEL, -0.05, 150);
  sticker(t, WT(5, 'THREE'), 1.4, '3 LEFT', 540, 600, RED, -0.05, 100);
  sticker(t, WT(6, 'MIDNIGHT'), 1.2, 'ZZZ', 780, 700, '#cfe', 0.06, 110);
  sticker(t, WT(7, 'TAG'), 1.2, '???', 800, 640, '#fff', 0.1, 120);
  sticker(t, MAYA_ZERO, 1.4, 'LOCKED FOREVER', 540, 560, RED, -0.04, 84);
  sticker(t, P(12) + 0.5, 1.2, 'TRY #1', 540, 540, YEL, -0.04, 120);
  sticker(t, P(13) + 0.3, 1.2, 'TRY #2', 540, 540, YEL, -0.04, 120);
  sticker(t, P(14) + 0.3, 1.2, 'TRY #3', 540, 540, YEL, -0.04, 120);
  sticker(t, WT(13, 'NOTHING'), 1.0, '...', 760, 640, '#fff', 0.05, 130);
  sticker(t, P(17) + 0.1, 1.6, '0', 540, 520, RED, -0.03, 220);
  sticker(t, WT(21, 'NINE'), 1.4, '9 YEARS', 540, 560, YEL, -0.05, 100);
  sticker(t, WT(29, 'THUMP'), 1.0, 'THUMP!', 760, 640, '#ffb36b', 0.08, 110);
  sticker(t, P(30) + 0.1, 1.4, 'NO DOOR', 540, 540, YEL, -0.03, 110);
  const hk = $('hook'); if (t < P(1) + 0.3) { const k = clamp(t / 0.12); hk.style.opacity = clamp((P(1) + 0.3 - t) / 0.3); hk.style.transform = `scale(${lerp(1.12, 1, k)})`; hk.innerHTML = `100 OPENS = LOCKED<small>FOREVER. EXCEPT ME.</small>`; } else hk.style.opacity = 0;
  end = t >= P(34) && t < P(35) ? clamp((t - P(34)) / 0.25) : 0; if (end) { screen(); c.fillStyle = `rgba(0,0,0,${0.55 * end})`; c.fillRect(0, 0, W, H); }
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, end > 0); $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
