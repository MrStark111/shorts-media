// WYS "WHALE" — What would REALLY happen if a whale swallowed you (encre noire 2D, sous l'eau)
import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, badgesIn, chapterIn, punchK, stroke, stick, boot } from './kit.js';
const TM = await (await fetch('wh_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const KEY = { WHALE: '#9ad8ff', WHALES: '#9ad8ff', REALLY: '#ffd24a', GRAPEFRUIT: '#ffb040', KRILL: '#ff8a6a', BALEEN: '#4be0c0', ACCIDENT: '#ffd24a', HUMPBACK: '#9ad8ff', SURVIVED: '#4be0c0', SPERM: '#b0a0ff', SQUID: '#ff8aff', CONFIRMED: '#ff5a44', MYTHS: '#ff5a44', ACID: '#ff5a44', AIR: '#ff5a44', MENU: '#ffd24a', CALM: '#4be0c0', ENGINE: '#4be0c0', YARDS: '#ffd24a', HUNDRED: '#ffd24a', THIRTY: '#ffd24a', COMMENTS: '#ffd24a', NEVER: '#ff5a44', SWALLOWS: '#ff5a44' };
const CH = []; { let cur = []; for (const w of TM.words) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const ch = hide ? null : CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
  if (!ch) { el.innerHTML = ''; return; }
  el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
  el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z']/g, '');
    const col = act ? (KEY[clean] || '#f4f6f7') : 'rgba(200,205,208,.45)';
    return `<span style="color:${col};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
}
// ---------- decor ----------
const SY = -1100; // surface
function ocean(t, o = {}) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const d = o.deep ?? 0; g.addColorStop(0, mixc('#2a9ac8', '#04182c', d)); g.addColorStop(0.5, mixc('#0c5a8a', '#021020', d)); g.addColorStop(1, mixc('#042a48', '#01060c', d)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x = 100 + i * 190 + Math.sin(t * 0.4 + i) * 60; c.fillStyle = `rgba(150,220,255,${0.07 * (1 - d * 0.8)})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 120, 0); c.lineTo(x + 420, H); c.lineTo(x + 160, H); c.fill(); } c.globalCompositeOperation = 'source-over'; }
function snowM(t, n = 90, a = 0.5) { layer(1, 1); c.fillStyle = '#cfe8f4'; for (let i = 0; i < n; i++) { const k = (t * (0.04 + 0.05 * hash(i)) + hash(i + 3)) % 1; const x = -1500 + hash(i + 11) * 3000 + Math.sin(t * 0.7 + i) * 30, y = -1400 + k * 2200; c.globalAlpha = a * (0.3 + 0.7 * hash(i + 2)); c.beginPath(); c.arc(x, y, 3 + 4 * hash(i + 6), 0, 7); c.fill(); } c.globalAlpha = 1; }
function surface(t, y = SY) { layer(1, 1); const g = c.createLinearGradient(0, y - 1600, 0, y); g.addColorStop(0, '#2a1a4a'); g.addColorStop(0.5, '#e87a5a'); g.addColorStop(1, '#ffc88a'); c.fillStyle = g; c.fillRect(-4000, y - 1700, 8000, 1700); c.fillStyle = INK; c.beginPath(); c.moveTo(-4000, y + 30); for (let x = -4000; x <= 4000; x += 60) c.lineTo(x, y + 8 + Math.sin(x * 0.01 + t * 2) * 10); c.lineTo(4000, y + 100); c.fill(); c.fillStyle = '#4ab0d8'; c.beginPath(); c.moveTo(-4000, y + 38); for (let x = -4000; x <= 4000; x += 60) c.lineTo(x, y + 14 + Math.sin(x * 0.01 + t * 2) * 10); c.lineTo(4000, y + 100); c.fill(); }
function floor(y = 700) { layer(1, 1); c.fillStyle = INK; c.fillRect(-4000, y - 8, 8000, 900); c.fillStyle = '#10283a'; c.fillRect(-4000, y, 8000, 900); }
function tl(txt, x, y, col = '#ffd24a', size = 58) { layer(1, 1); c.font = `${size}px IE`; c.textAlign = 'center'; c.lineWidth = 11; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); }
function xmark(x, y, r, col = '#ff3b2e') { layer(1, 1); c.lineCap = 'round'; for (const q of [[INK, 34], [col, 20]]) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r, y + r); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); } }
function check(x, y, s = 1) { layer(1, 1); c.lineCap = c.lineJoin = 'round'; for (const q of [[INK, 36], ['#4be0c0', 22]]) { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(x - 70 * s, y); c.lineTo(x - 20 * s, y + 55 * s); c.lineTo(x + 90 * s, y - 60 * s); c.stroke(); } }
function arrow(x1, y1, x2, y2, col = '#ffd24a', w = 12) { layer(1, 1); const a = Math.atan2(y2 - y1, x2 - x1); c.strokeStyle = INK; c.lineWidth = w + 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a + sd * 0.5) * 50, y2 - Math.sin(a + sd * 0.5) * 50); c.strokeStyle = INK; c.lineWidth = w + 8; c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); } }
// ---------- baleine (vue de profil, regarde vers +x) ----------
function whale(x, y, s, t, o = {}) { // o.mouth 0..1 ; o.col ; o.belly ; o.dir ; o.sperm
  layer(1, 1); c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s); const m = ease(o.mouth || 0), sw = Math.sin(t * 1.6) * 14, col = o.col || '#4a6a8c', bel = o.belly || '#a8c0d4';
  c.lineJoin = 'round'; const ink = (fn, f) => { c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 16; fn(); c.stroke(); c.fillStyle = f; fn(); c.fill(); };
  // queue
  c.save(); c.translate(-560, sw * 0.5); c.rotate(Math.sin(t * 1.6) * 0.08); ink(() => { c.beginPath(); c.moveTo(60, -20); c.quadraticCurveTo(-60, -60, -170, -170); c.quadraticCurveTo(-110, -60, -80, -10); c.quadraticCurveTo(-110, 60, -170, 170); c.quadraticCurveTo(-60, 70, 60, 30); c.closePath(); }, col); c.restore();
  // intérieur de bouche
  const hx = 250, hy = -30, ang = m * 0.62;
  if (m > 0.02) { ink(() => { c.beginPath(); c.moveTo(hx, hy); c.lineTo(420, -68); c.lineTo(420 + Math.cos(ang) * 210 - 10, -20 + Math.sin(ang) * 210); c.closePath(); }, '#7a2434'); }
  // corps (dessus + ventre)
  ink(() => { c.beginPath(); c.moveTo(-520, -4); c.bezierCurveTo(-300, -130, 80, -190, 300, -120); c.lineTo(430, -62); c.lineTo(hx + 10, hy); c.bezierCurveTo(100, 150, -300, 110, -520, 10); c.closePath(); }, col);
  c.save(); c.beginPath(); c.moveTo(-520, 4); c.bezierCurveTo(-300, 110, 100, 150, 250, -20); c.lineTo(180, -10); c.bezierCurveTo(0, 60, -300, 40, -520, 4); c.closePath(); c.clip(); c.fillStyle = bel; c.fillRect(-600, -40, 1200, 260); c.restore();
  c.strokeStyle = 'rgba(20,40,60,.35)'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-120 + i * 46, 52 + 5 * Math.sin(i)); c.lineTo(-90 + i * 46, 12 + 3 * i); c.stroke(); }
  // mâchoire inférieure (pivote)
  c.save(); c.translate(hx, hy); c.rotate(ang); ink(() => { c.beginPath(); c.moveTo(0, 0); c.lineTo(190, -34); c.quadraticCurveTo(210, -18, 188, 10); c.quadraticCurveTo(80, 90, -10, 58); c.closePath(); }, bel); c.restore();
  // fanons
  if (!o.sperm && m > 0.2) { c.strokeStyle = '#e8dcc0'; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const bx = 300 + i * 10; c.beginPath(); c.moveTo(bx, -70 + i * 1.4); c.lineTo(bx - 4, -70 + 40 * m + i * 1.4); c.stroke(); } }
  // nageoire + oeil
  c.save(); c.translate(120, 40); c.rotate(0.5 + Math.sin(t * 1.8) * 0.1); ink(() => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(60, 120, -40, 220); c.quadraticCurveTo(-30, 100, -40, 0); c.closePath(); }, col); c.restore();
  c.fillStyle = INK; c.beginPath(); c.arc(252, -66 + ang * 8, 15, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(256, -70 + ang * 8, 5, 0, 7); c.fill();
  c.restore(); }
function sperm(x, y, s, t, o = {}) { // cachalot : tête carrée, petite mâchoire
  layer(1, 1); c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s); const sw = Math.sin(t * 1.5) * 12, m = ease(o.mouth || 0), col = '#5e6070'; c.lineJoin = 'round';
  const ink = (fn, f) => { c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 16; fn(); c.stroke(); c.fillStyle = f; fn(); c.fill(); };
  c.save(); c.translate(-520, sw * 0.5); c.rotate(Math.sin(t * 1.5) * 0.08); ink(() => { c.beginPath(); c.moveTo(80, -20); c.quadraticCurveTo(-60, -40, -150, -150); c.quadraticCurveTo(-90, -40, -70, -4); c.quadraticCurveTo(-90, 50, -150, 150); c.quadraticCurveTo(-60, 50, 80, 30); c.closePath(); }, col); c.restore();
  ink(() => { c.beginPath(); c.moveTo(-480, 0); c.bezierCurveTo(-300, -150, -50, -190, 150, -170); c.lineTo(400, -170); c.quadraticCurveTo(470, -150, 470, -60); c.lineTo(440, 10); c.lineTo(100, 30); c.bezierCurveTo(-200, 110, -400, 70, -480, 10); c.closePath(); }, col);
  c.save(); c.translate(160, 20); c.rotate(m * 0.5); ink(() => { c.beginPath(); c.moveTo(0, 0); c.lineTo(250, 4); c.quadraticCurveTo(262, 30, 236, 44); c.lineTo(0, 62); c.closePath(); }, '#a8aab8'); c.fillStyle = '#fff'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(30 + i * 24, 2); c.lineTo(42 + i * 24, 2); c.lineTo(36 + i * 24, -22); c.fill(); } c.restore();
  c.strokeStyle = 'rgba(20,20,30,.3)'; c.lineWidth = 4; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(-300 + i * 60, -140 + Math.sin(i) * 12); c.lineTo(-280 + i * 60, -90); c.stroke(); }
  c.fillStyle = INK; c.beginPath(); c.arc(330, -40, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(333, -43, 4, 0, 7); c.fill();
  c.restore(); }
function fruit(x, y, r, a = 1) { layer(1, 1); c.save(); c.globalAlpha = a; c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 8, 0, 7); c.fill(); c.fillStyle = '#ff9a1a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = '#ffd890'; c.lineWidth = r * 0.07; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(i * 0.785) * r * 0.92, y + Math.sin(i * 0.785) * r * 0.92); c.stroke(); } c.fillStyle = '#ffd890'; c.beginPath(); c.arc(x, y, r * 0.12, 0, 7); c.fill(); c.restore(); }
function krill(x, y, t, i) { layer(1, 1); c.save(); c.translate(x + Math.sin(t * 2 + i) * 10, y + Math.cos(t * 1.7 + i) * 8); c.strokeStyle = INK; c.lineWidth = 12; c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 14, 0.4, 3.9); c.stroke(); c.strokeStyle = '#ff8a6a'; c.lineWidth = 7; c.stroke(); c.restore(); }
function squid(x, y, s, t) { layer(1, 1); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.strokeStyle = INK; c.lineJoin = 'round'; const body = () => { c.beginPath(); c.moveTo(-40, -250); c.quadraticCurveTo(-110, -120, -50, 0); c.lineTo(50, 0); c.quadraticCurveTo(110, -120, 40, -250); c.quadraticCurveTo(0, -300, -40, -250); c.closePath(); }; c.lineWidth = 14; body(); c.stroke(); c.fillStyle = '#9a4aa8'; body(); c.fill();
  for (let i = -3; i <= 3; i++) { const w = Math.sin(t * 3 + i) * 24; c.strokeStyle = INK; c.lineWidth = 24; c.lineCap = 'round'; c.beginPath(); c.moveTo(i * 14, 0); c.quadraticCurveTo(i * 20 + w, 90, i * 26 - w, 200); c.stroke(); c.strokeStyle = '#c070d0'; c.lineWidth = 13; c.stroke(); }
  c.fillStyle = '#fff'; for (const dx of [-26, 26]) { c.beginPath(); c.arc(dx, -60, 16, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(dx, -60, 8, 0, 7); c.fill(); c.fillStyle = '#fff'; } c.restore(); }
function boat(x, y, s, t, o = {}) { layer(1, 1); c.save(); c.translate(x, y + Math.sin(t * 1.5) * 6); c.rotate(Math.sin(t * 1.2) * 0.04); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.moveTo(-230, -70); c.lineTo(230, -70); c.lineTo(160, 40); c.lineTo(-170, 40); c.closePath(); c.fill(); c.fillStyle = '#e8503a'; c.beginPath(); c.moveTo(-216, -60); c.lineTo(216, -60); c.lineTo(150, 28); c.lineTo(-160, 28); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.fillRect(-190, -60, 380, 14);
  rb(-60, -190, 150, 120, 10, '#e9eff4'); rb(-40, -170, 110, 52, 6, '#7ac8e8'); c.restore(); if (o.hero) o.hero(x - 20 * s, y - 30 * s); }
function rb(x, y, w, h, r, fill, out = 6) { c.fillStyle = INK; c.beginPath(); c.roundRect(x - out, y - out, w + out * 2, h + out * 2, r + out); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function hero(x, y, t, o = {}) { layer(1, 1); stick(x, y, Object.assign({ t, dir: 1, s: 1.3, face: 'scared', col: '#f2e6c8', back: '#a8a08a' }, o)); }
function card(tt, t, a, b2, col = '#e9eff4', size = 150, bgc = ['#06243a', '#01080e']) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, bgc[0]); g.addColorStop(1, bgc[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); const k = ease(tt / 0.4); c.textAlign = 'center'; c.fillStyle = '#ffd24a'; c.font = '56px IE'; c.fillText(a, 540, 660); c.fillStyle = col; c.font = `${Math.round(size * (0.8 + 0.2 * k))}px IB`; c.fillText(b2, 540, 660 + size * 0.95); return { bloom: 0.3, vig: 0.8 }; }
// scène : cam + fond + pré-dessin
function SC(tt, t, o = {}) { camAt(o.cx ?? 0, o.cy ?? 0, o.z ?? 1, t, { hand: o.hand ?? 5, rot: o.crot }); ocean(t, o); if (o.surf !== undefined) surface(t, o.surf); if (o.floor !== undefined) floor(o.floor); snowM(t, o.snow ?? 80, 0.45); if (o.pre) o.pre(tt, t); return { bloom: o.bloom ?? 0.4, vig: o.vig ?? 0.8 }; }
let T = 0;
const CHAPS = [[P(13), 'IF YOU MEET ONE', 'THE RULES']];
const BADGES = [[P(13) + 0.4, P(14), 'g', '[✓] STAY CALM'], [P(14) + 0.3, P(15), 'g', '[✓] ENGINE OFF, LET IT PASS'], [P(14) + 1.6, P(15), 'r', "[✗] DON'T SWIM TOWARD IT"], [P(15) + 0.3, P(16), 'g', '[✓] US RULE: 100 YARDS']];
const PUNCH = [0.3, P(1), P(2), P(5), P(6), P(7), P(9), P(11), P(13), P(15), P(17)];
function hud(t) { $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(Math.max(0, t))).padStart(2, '0')} SEC`; $('data').innerHTML = `DEPTH 15 M<br>WATER 12 C<br>WHALE: ${t < P(7) ? 'BALEEN?' : 'SPERM?'}`; }
function renderAt(t) {
  T = t; let fx = {}, flash = 0, end = 0, dark = 0; const hk = $('hook'); hk.style.opacity = 0;
  const calm = { face: 'scared', arms: 'up', s: 1.0 };
  const S = [
    // HOOK : bouche grande ouverte devant le plongeur (image la plus spectaculaire)
    [0, tt => fx = SC(tt, t, { cx: 330, cy: -20, z: 0.72, hand: 8, bloom: 0.4, pre: () => { whale(-100, 90, 1.55, t, { mouth: 1, dir: 1 }); hero(930, 250, t, { face: 'scared', arms: 'up', s: 1.2, lean: -0.1 }); glow(560, -20, 700, '255,100,120', 0.25); } })],
    [1.1, tt => fx = SC(tt, t, { cx: 780, cy: 90, z: 1.25 + tt * 0.1, hand: 9, bloom: 0.45, pre: () => { whale(-100, 90, 1.55, t, { mouth: 1, dir: 1 }); hero(930, 250, t, { face: 'scared', arms: 'up', s: 1.2, lean: -0.1 }); } })],
    [2.0, tt => fx = SC(tt, t, { cx: 360, cy: -20, z: 0.75, hand: 8, bloom: 0.4, pre: () => { whale(-100 + tt * 60, 90, 1.55, t, { mouth: 1 - clamp(tt / 1.0) * 0.9 }); hero(930, 250, t, { face: 'scared', arms: 'up', s: 1.2 }); } })],
    // 1 : bonne nouvelle, la bouche se ferme
    [P(1), tt => fx = SC(tt, t, { cx: 100, cy: 0, z: 0.7, hand: 5, pre: () => { whale(-100, 60, 1.0, t, { mouth: 0 }); hero(620, 240, t, { face: 'relief', arms: 'hang', s: 1.0 }); if (tt > 1.0) check(240, -380, 1.0); tl('GOOD NEWS', 100, -560, '#4be0c0', 90); } })],
    [P(1) + 1.8, tt => fx = SC(tt, t, { cx: 200, cy: -20, z: 1.2, hand: 6, pre: () => { whale(-100, 60, 1.0, t, { mouth: 0.05 }); xmark(520, -120, 60); tl("CAN'T SWALLOW YOU", 150, -420, '#ffd24a', 66); } })],
    // 2 : cachalot... non: rorqual bleu + gorge pamplemousse
    [P(2), tt => fx = SC(tt, t, { cx: -50, cy: -20, z: 0.55, deep: 0.15, hand: 4, pre: () => { whale(0, 60, 1.35, t, { mouth: 0 }); const k = ease(clamp(tt / 1.0)); tl('BLUE WHALE', 0, -560, '#9ad8ff', 84); tl('LARGEST ANIMAL EVER', 0, -480, '#ffd24a', 50); } })],
    [WT(2, 'BUT') - 0.1, tt => fx = SC(tt, t, { cx: 330, cy: 0, z: 1.6, deep: 0.15, hand: 5, pre: () => { whale(0, 60, 1.35, t, { mouth: 0.3 }); const k = ease(clamp(tt / 0.5)); c.save(); layer(1, 1); c.strokeStyle = '#ffd24a'; c.lineWidth = 8; c.setLineDash([16, 12]); c.beginPath(); c.ellipse(410, 40, 80 * k, 60 * k, 0, 0, 7); c.stroke(); c.restore(); } })],
    [WT(2, 'GRAPEFRUIT') - 0.5, tt => fx = SC(tt, t, { cx: 0, cy: -250, z: 1.1, deep: 0.1, hand: 6, bloom: 0.5, pre: () => { fruit(0, -250 + Math.sin(t * 2) * 8, 190 * (0.6 + 0.4 * ease(clamp(tt / 0.4)))); tl('THROAT ≈ GRAPEFRUIT', 0, 40, '#ffb040', 70); hero(-420, 220, t, { face: 'calm', arms: 'hang', s: 0.9 }); hero(-420, 220, t, { face: 'calm', arms: 'hang', s: 0.9 }); } })],
    // 3 : krill + fanons
    [P(3), tt => fx = SC(tt, t, { cx: 360, cy: -30, z: 1.5, deep: 0.1, hand: 5, pre: () => { whale(-60, 40, 1.0, t, { mouth: 0.7 }); for (let i = 0; i < 40; i++) { const k = ((t * 0.35 + hash(i) * 0.9) % 1); krill(lerp(900, 440, k) + hash(i + 4) * 60, -40 + hash(i + 7) * 130 + (1 - k) * (hash(i + 9) - 0.5) * 200, t, i); } tl('KRILL + BALEEN', 300, -330, '#ff8a6a', 62); } })],
    [WT(3, 'BRISTLES') - 0.3, tt => fx = SC(tt, t, { cx: 420, cy: -40, z: 2.4, deep: 0.1, hand: 5, pre: () => { whale(-60, 40, 1.0, t, { mouth: 0.7 }); for (let i = 0; i < 30; i++) { const k = ((t * 0.3 + hash(i) * 0.9) % 1); krill(lerp(900, 440, k) + hash(i + 4) * 60, -40 + hash(i + 7) * 130, t, i); } } })],
    // 4 : accident
    [P(4), tt => fx = SC(tt, t, { cx: 300, cy: -20, z: 0.8, hand: 6, pre: () => { whale(-120 + tt * 50, 40, 1.0, t, { mouth: clamp(tt / 1.2) }); hero(500 + tt * 10, 120 + Math.sin(t * 2) * 8, t, { face: 'scared', arms: 'up', s: 1.0, lean: -0.1 }); tl('ACCIDENT', 300, -420, '#ffd24a', 90); } })],
    [WT(4, 'MEAL') - 0.4, tt => fx = SC(tt, t, { cx: 300, cy: -20, z: 1.0, hand: 6, pre: () => { whale(-120, 40, 1.0, t, { mouth: 0.2 }); hero(560, 140, t, { face: 'calm', arms: 'hang', s: 1.0 }); xmark(300, -330, 70); tl('NOT A MEAL', 300, -470, '#ff5a44', 80); } })],
    // 5 : Cape Cod 2021
    [P(5), tt => fx = card(tt, t, 'CAPE COD, MASSACHUSETTS', '2021', '#ffd24a', 240)],
    [P(5) + 1.5, tt => fx = SC(tt, t, { cx: 260, cy: -10, z: 0.95, deep: 0.2, hand: 6, floor: 520, pre: () => { whale(-100, 20, 1.0, t, { mouth: 0.6 + 0.1 * Math.sin(t * 3), col: '#46506a', belly: '#c8d0dc' }); hero(520, 130, t, { face: 'scared', arms: 'up', s: 0.9, lean: -0.2, col: '#ffb040' }); tl('HUMPBACK', 300, -380, '#9ad8ff', 80); } })],
    [WT(5, 'THIRTY') - 0.4, tt => { fx = SC(tt, t, { cx: 360, cy: -20, z: 1.3, deep: 0.2, hand: 6, floor: 520, pre: () => { whale(-100, 20, 1.0, t, { mouth: 0.6 }); hero(470, 130, t, { face: 'scared', arms: 'up', s: 0.9, lean: -0.2, col: '#ffb040' }); tl(`${Math.min(30, Math.floor(clamp((t - (WT(5, 'THIRTY') - 0.4)) / 1.6) * 30))} SEC`, 480, -310, '#ffd24a', 96); } }); }],
    // 6 : recraché
    [P(6), tt => fx = SC(tt, t, { cx: 300, cy: -240, z: 0.85, surf: -340, hand: 6, bloom: 0.5, pre: () => { whale(-120, 80, 1.0, t, { mouth: 1 - clamp(tt / 0.6) }); const k = clamp(tt / 1.5), px = lerp(430, 760, k), py = lerp(0, -380, Math.sin(k * Math.PI)) - 120 * k; hero(px, py + 160, t, { face: 'relief', arms: 'up', s: 0.9, col: '#ffb040' }); if (tt > 1.1) check(500, -700, 0.9); tl('SURVIVED', 300, -950, '#4be0c0', 90); } })],
    // 7 : cachalot
    [P(7), tt => fx = SC(tt, t, { cx: 0, cy: -10, z: 0.55, deep: 0.55, hand: 4, bloom: 0.5, pre: () => { sperm(0, 60, 1.35, t, { mouth: 0.3 + 0.2 * Math.sin(t) }); tl('SPERM WHALE', 0, -560, '#b0a0ff', 90); } })],
    [P(7) + 1.8, tt => fx = SC(tt, t, { cx: 330, cy: 10, z: 1.5, deep: 0.55, hand: 5, bloom: 0.5, pre: () => { sperm(0, 60, 1.35, t, { mouth: 0.8 }); } })],
    // 8 : gorge plus large + calmar géant
    [P(8), tt => fx = SC(tt, t, { cx: -50, cy: -30, z: 0.65, deep: 0.8, hand: 5, bloom: 0.45, pre: () => { sperm(-300 + tt * 120, 120, 1.2, t, { mouth: 0.7 }); squid(520 + tt * 100, -120, 1.5, t); tl('GIANT SQUID', 400, -620, '#ff8aff', 70); } })],
    [WT(8, 'DEEP') - 0.8, tt => fx = SC(tt, t, { cx: 0, cy: 40, z: 0.55, deep: 1.0, hand: 6, bloom: 0.5, floor: 800, pre: () => { sperm(-200, 380, 1.2, t, { mouth: 0.4 }); squid(500, 140, 1.4, t); } })],
    // 9 : en théorie... aucun cas confirmé
    [P(9), tt => fx = SC(tt, t, { cx: 300, cy: -20, z: 0.8, deep: 0.5, hand: 6, pre: () => { sperm(-200, 60, 1.1, t, { mouth: 0.9 }); hero(620, 150, t, { face: 'scared', arms: 'up', s: 1.0 }); tl('IN THEORY…', 300, -430, '#ffd24a', 84); } })],
    [WT(9, 'CONFIRMED') - 0.4, tt => fx = card(tt, t, 'IN HISTORY', 'NO CONFIRMED CASE', '#ff5a44', 78)],
    // 10 : mythe
    [P(10), tt => fx = SC(tt, t, { cx: 0, cy: -80, z: 1.0, deep: 0.5, hand: 6, pre: () => { sperm(0, 120, 0.7, t, { mouth: 0.3 }); const k = ease(clamp((tt - 0.8) / 0.25)); layer(1, 1); c.save(); c.translate(0, -160); c.rotate(-0.14); c.scale(lerp(2.2, 1, k), lerp(2.2, 1, k)); c.globalAlpha = k; c.font = '170px IB'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 30; c.strokeStyle = INK; c.strokeText('MYTH', 0, 0); c.fillStyle = '#ff3b2e'; c.fillText('MYTH', 0, 0); c.restore(); hero(-380, 340, t, { face: 'calm', arms: 'hang', s: 0.8 }); } })],
    // 11 : estomac (stylisé, sans gore)
    [P(11), tt => fx = SC(tt, t, { cx: 0, cy: -60, z: 1.0, deep: 0.9, hand: 6, bloom: 0.5, pre: () => { c.save(); layer(1, 1); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 40, 470, 330, 0, 0, 7); c.fill(); c.fillStyle = '#3a1a24'; c.beginPath(); c.ellipse(0, 40, 450, 310, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(120,255,120,.35)'; for (let i = 0; i < 22; i++) { const k = (t * 0.3 + hash(i)) % 1; c.beginPath(); c.arc(-340 + hash(i + 3) * 680, 280 - k * 520, 12 + 18 * hash(i + 5), 0, 7); c.fill(); } c.restore(); tl('NO AIR', -170, -470, '#ff5a44', 96); tl('+ ACID', 220, -470, '#7aff7a', 96); xmark(-170, -100, 70); } })],
    // 12 : pas au menu
    [P(12), tt => fx = SC(tt, t, { cx: 0, cy: -80, z: 1.0, deep: 0.3, hand: 6, pre: () => { rb(-380, -420, 760, 640, 26, '#f2ead0', 8); layer(1, 1); c.font = '66px IB'; c.textAlign = 'center'; c.fillStyle = '#6a3a2a'; c.fillText("WHALE MENU", 0, -330); for (const [i, nm] of ['FISH', 'KRILL', 'SQUID'].entries()) { c.font = '56px IE'; c.textAlign = 'left'; c.fillStyle = '#2a2a2a'; c.fillText(nm, -300, -200 + i * 120); c.fillStyle = '#4be0c0'; c.fillText('✓', 230, -200 + i * 120); } c.font = '56px IE'; c.fillStyle = '#2a2a2a'; c.textAlign = 'left'; c.fillText('PEOPLE', -300, 160); xmark(260, 130, 38); hero(-640, 280, t, { face: 'calm', arms: 'hang', s: 0.8 }); } })],
    [WT(12, 'MENU') + 0.2, tt => fx = SC(tt, t, { cx: 0, cy: -80, z: 1.5, deep: 0.3, hand: 6, pre: () => { rb(-380, -420, 760, 640, 26, '#f2ead0', 8); layer(1, 1); c.font = '66px IB'; c.textAlign = 'center'; c.fillStyle = '#6a3a2a'; c.fillText("WHALE MENU", 0, -330); for (const [i, nm] of ['FISH', 'KRILL', 'SQUID'].entries()) { c.font = '56px IE'; c.textAlign = 'left'; c.fillStyle = '#2a2a2a'; c.fillText(nm, -300, -200 + i * 120); c.fillStyle = '#4be0c0'; c.fillText('✓', 230, -200 + i * 120); } c.fillStyle = '#2a2a2a'; c.fillText('PEOPLE', -300, 160); xmark(260, 130, 38); } })],
    // 13 : un cetacé près du bateau
    [P(13), tt => fx = SC(tt, t, { cx: 100, cy: -980, z: 0.75, surf: -1000, hand: 7, bloom: 0.5, pre: () => { whale(560, -840 + Math.sin(t * 1.2) * 20, 0.9, t, { mouth: 0, dir: -1 }); boat(-240, -1000, 1.0, t, { hero: (hx, hy) => hero(hx, hy, t, { face: 'calm', arms: 'hang', s: 0.7 }) }); tl('STAY CALM', 100, -1440, '#4be0c0', 90); } })],
    [P(14), tt => fx = SC(tt, t, { cx: -60, cy: -980, z: 0.85, surf: -1000, hand: 6, bloom: 0.5, pre: () => { whale(560 - tt * 40, -860, 0.9, t, { mouth: 0, dir: -1 }); boat(-240, -1000, 1.0, t, { hero: (hx, hy) => hero(hx, hy, t, { face: 'calm', arms: 'hang', s: 0.7 }) }); tl('ENGINE OFF', -120, -1440, '#ffd24a', 90); } })],
    [WT(14, 'SWIM') - 0.4, tt => fx = SC(tt, t, { cx: 120, cy: -900, z: 0.85, surf: -1000, hand: 6, bloom: 0.5, pre: () => { whale(560, -840, 0.9, t, { mouth: 0, dir: -1 }); boat(-300, -1000, 1.0, t); hero(-40 + tt * 70, -980 + tt * 30, t, { face: 'scared', arms: 'swing', walk: t * 6, s: 0.8 }); xmark(80, -1240, 80); arrow(-40, -1180, 300, -1180, '#ff5a44', 12); } })],
    [P(15), tt => fx = SC(tt, t, { cx: 120, cy: -960, z: 0.6, surf: -1000, hand: 6, bloom: 0.5, pre: () => { whale(780, -860, 0.9, t, { mouth: 0, dir: -1 }); boat(-380, -1000, 1.0, t); layer(1, 1); arrow(-200, -1300, 420, -1300, '#ffd24a', 12); arrow(420, -1300, -200, -1300, '#ffd24a', 12); tl('100 YARDS', 110, -1380, '#ffd24a', 88); } })],
    // 16 : conclusion
    [P(16), tt => fx = SC(tt, t, { cx: 100, cy: -20, z: 0.65, deep: 0.15, hand: 5, bloom: 0.5, pre: () => { whale(-60 + tt * 25, 40, 1.0, t, { mouth: 0 }); hero(700, 220, t, { face: 'relief', arms: 'hang', s: 1.0 }); tl("YOU'D ALMOST NEVER BE THERE", 140, -440, '#ffd24a', 56); } })],
    [P(17), tt => { fx = SC(tt, t, { cx: 100, cy: -30, z: 0.7, deep: 0.15, hand: 6, bloom: 0.5, pre: () => { whale(0 + tt * 20, 40 - tt * 14, 1.0, t, { mouth: 0 }); sperm(-200, 560, 0.6, t, { mouth: 0 }); } }); end = clamp((t - P(17)) / 0.4); }],
  ];
  shots(t, S);
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  if (t < P(1) + 0.1) { hk.innerHTML = '<small>WHAT REALLY HAPPENS?</small>SWALLOWED<br>BY A <span style="color:#9ad8ff">WHALE</span>'; hk.style.opacity = t < P(1) - 0.2 ? 1 : clamp((P(1) + 0.1 - t) / 0.3); hk.style.top = '330px'; hk.style.transform = `scale(${1 + 0.12 * Math.exp(-Math.max(0, t - 0.3) * 8) * (t >= 0.3 ? 1 : 0)})`; }
  $('red').style.opacity = 0; $('black').style.opacity = 0; $('flash').style.opacity = Math.max(flash, t >= 0.28 && t < 0.4 ? 0.45 * (1 - (t - 0.28) / 0.12) : 0); $('end').style.opacity = end;
  hud(t); if (t < P(1) + 0.1) $('data').innerHTML = ''; chapterIn(t, CHAPS); captions(t, end > 0.5); badgesIn(t, BADGES);
  if (end > 0) { screen(); c.fillStyle = `rgba(0,0,0,${0.5 * end})`; c.fillRect(0, 0, W, H); $('badges').innerHTML = ''; }
  return true;
}
await boot(renderAt);
