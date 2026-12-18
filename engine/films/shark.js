import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, badgesIn, chapterIn, punchK, stroke, stick, boot } from './kit.js';
const TM = await (await fetch('shark_timing.json')).json();
const P = i => TM.phrases[i].start;

// ---------- sous-titres (mot clé en couleur) ----------
const KEY = { SHARK: '#ff5a44', REALLY: '#ffd24a', CALM: '#4be0c0', MENU: '#ffd24a', CURIOUS: '#ffd24a', ELECTRICITY: '#ffe14a', LORENZINI: '#ffe14a', PANIC: '#ff5a44', SPLASHING: '#ff5a44', EYES: '#4be0c0', GILLS: '#4be0c0', MYTH: '#ff5a44', NOSE: '#ff5a44', SURVIVE: '#4be0c0', USELESS: '#ff5a44', WATCHED: '#4be0c0', BITES: '#ff5a44', FIN: '#ff5a44', SLOWLY: '#4be0c0' };
const CH = []; { let cur = []; for (const w of TM.words) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t) {
  const el = $('cap'); const ch = CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
  if (!ch) { el.innerHTML = ''; return; }
  el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
  el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z']/g, '');
    const col = act ? (KEY[clean] || '#f4f6f7') : 'rgba(200,205,208,.45)';
    return `<span style="color:${col};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
}

// ---------- décor sous-marin ----------
const SURF = -620; // y monde de la surface
function water(t, o = {}) {
  screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.top || '#0e5a80'); g.addColorStop(0.45, o.wmid || '#08304d'); g.addColorStop(1, o.bot || '#020c18'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // rayons de lumière
  layer(0.3, 0); c.save(); c.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) { const x = -900 + i * 330 + Math.sin(t * 0.4 + i) * 60, w = 90 + 60 * hash(i); const gr = c.createLinearGradient(x, SURF, x - 200, SURF + 1700); gr.addColorStop(0, `rgba(170,230,255,${0.16 * (o.rays ?? 1)})`); gr.addColorStop(1, 'rgba(170,230,255,0)'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - w, SURF); c.lineTo(x + w, SURF); c.lineTo(x - 200 + w * 2, SURF + 1700); c.lineTo(x - 200 - w * 2, SURF + 1700); c.fill(); }
  c.restore();
  // surface vue d'en dessous
  if (o.surface !== false) { layer(1, 1); c.beginPath(); c.moveTo(-3000, SURF - 600); for (let x = -3000; x <= 3000; x += 40) c.lineTo(x, SURF + Math.sin(x * 0.012 + t * 1.6) * 10 + Math.sin(x * 0.031 - t * 2.3) * 5); c.lineTo(3000, SURF - 600); c.closePath(); c.fillStyle = 'rgba(190,235,255,.55)'; c.fill(); }
  // neige marine
  layer(0.8, 1); c.fillStyle = 'rgba(210,235,250,.5)'; for (let i = 0; i < 70; i++) { const x = (hash(i) * 3000 - 1500 + Math.sin(t * 0.3 + i) * 30), y = ((hash(i + 40) * 3200 + t * (14 + 20 * hash(i + 9))) % 3200) - 1600; c.fillRect(x, y, 3, 3); }
}
function sand(y, t) { layer(1, 1); c.fillStyle = '#0a1c28'; c.beginPath(); c.moveTo(-3000, y + 200); for (let x = -3000; x <= 3000; x += 60) c.lineTo(x, y + Math.sin(x * 0.004) * 30 + Math.sin(x * 0.013) * 12); c.lineTo(3000, y + 400); c.fill(); }

// ---------- requin (profil, regarde vers +x quand dir=1) ----------
function shark(x, y, s, dir, t, o = {}) {
  layer(1, 1); c.save(); c.translate(x, y); c.rotate((o.rot || 0)); c.scale(s * dir, s);
  const sw = Math.sin(t * (o.sp || 2.2) + (o.ph || 0)) * 26, tail = sw;
  c.rotate(Math.sin(t * (o.sp || 2.2) + (o.ph || 0) - 0.8) * 0.025);
  const body = () => { c.beginPath(); c.moveTo(325, 14); c.bezierCurveTo(255, -40, 140, -76, 80, -76); c.lineTo(5, -210); c.lineTo(-32, -72); c.bezierCurveTo(-130, -66, -230, -34, -300 + tail * 0.2, -14);
    c.lineTo(-395 + tail * 0.9, -150 + tail * 0.6); c.lineTo(-352 + tail * 0.4, -6); c.lineTo(-392 + tail * 0.9, 96 + tail * 0.6); c.lineTo(-300 + tail * 0.2, 18);
    c.bezierCurveTo(-200, 50, -60, 78, 60, 72); c.bezierCurveTo(150, 66, 260, 52, 325, 14); c.closePath(); };
  body(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 12; c.stroke();
  const gr = c.createLinearGradient(0, -210, 0, 80); const top = o.col || '#6f8ca3'; gr.addColorStop(0, top); gr.addColorStop(0.62, top); gr.addColorStop(0.64, '#dbe7ee'); gr.addColorStop(1, '#f1f6f9'); c.fillStyle = gr; body(); c.fill();
  c.save(); body(); c.clip(); c.fillStyle = 'rgba(0,10,30,.28)'; c.fillRect(-420, -230, 900, 150); c.restore();
  // pectorale
  c.beginPath(); c.moveTo(120, 58); c.lineTo(20, 190 + sw * 0.3); c.lineTo(52, 62); c.closePath(); c.fillStyle = '#5b778d'; c.fill(); c.strokeStyle = INK; c.lineWidth = 9; c.stroke();
  // branchies
  c.strokeStyle = INK; c.lineWidth = o.gillGlow ? 9 : 6; c.lineCap = 'round'; if (o.gillGlow) { c.strokeStyle = '#4be0c0'; c.shadowColor = '#4be0c0'; c.shadowBlur = 24; }
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(150 + i * 17, -28 + i * 2); c.quadraticCurveTo(142 + i * 17, 8, 152 + i * 17, 42); c.stroke(); } c.shadowBlur = 0;
  // bouche (fermée) + nez
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(292, 28); c.quadraticCurveTo(250, 46, 205, 36); c.stroke(); c.beginPath(); c.arc(300, 8, 3, 0, 7); c.fillStyle = INK; c.fill();
  // oeil
  const ex = 252, ey = -6; c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, 15, 0, 7); c.fill(); c.fillStyle = '#0a0f14'; c.beginPath(); c.arc(ex, ey, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - 4, ey - 4, 3.2, 0, 7); c.fill();
  if (o.eyeGlow) { c.strokeStyle = '#4be0c0'; c.lineWidth = 6; c.shadowColor = '#4be0c0'; c.shadowBlur = 24; c.beginPath(); c.arc(ex, ey, 30 + 4 * Math.sin(t * 8), 0, 7); c.stroke(); c.shadowBlur = 0; }
  if (o.ampulla) { for (let i = 0; i < 26; i++) { const a = hash(i) , px = 255 + a * 62, py = -6 + (hash(i + 7) - 0.3) * 56; const k = 0.5 + 0.5 * Math.sin(t * 7 - i * 0.7); c.fillStyle = `rgba(255,225,74,${0.35 + 0.65 * k})`; c.beginPath(); c.arc(px, py, 3.4 + 2.4 * k, 0, 7); c.fill(); } }
  c.restore();
}
// requin qui tourne autour d'un point (pseudo-3D)
function orbit(t, cx, cy, Rx, om, ph = 0) { const a = t * om + ph, z = Math.sin(a), sdir = -Math.cos(a); return { x: cx + Math.cos(a) * Rx, y: cy + z * 70, z, dir: sdir >= 0 ? 1 : -1, sc: 0.8 + 0.28 * z, rot: -0.05 * Math.sign(sdir) }; }
function sharkOrbit(t, back, cx, cy, Rx, om, base = 1, ph = 0, o = {}) { const q = orbit(t, cx, cy, Rx, om, ph); if ((q.z < 0) !== back) return q; shark(q.x, q.y, base * q.sc, q.dir, t, Object.assign({ rot: q.rot * q.dir * 0 }, o)); return q; }

// ---------- nageur (debout dans l'eau, il nage sur place) ----------
function swimmer(x, y, t, o = {}) {
  layer(1, 1); c.save(); c.translate(x, y); if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  const wb = Math.sin(t * 2.2) * 6 * (o.calm === false ? 3 : 1); c.translate(0, wb);
  stick(0, 150, { t, dir: o.dir || 1, s: o.s || 1, face: o.face || 'calm', arms: o.arms || 'hang', walk: t * (o.kick || 2.4), amp: o.amp ?? 0.35, sweat: o.sweat, col: o.col || '#e9eff4', back: '#8fa4b3', lean: o.lean || 0 });
  c.restore();
}
function ring(x, y, t, col, r0 = 40, n = 3, sp = 0.8, w = 5) { layer(1, 1); for (let i = 0; i < n; i++) { const k = (t * sp + i / n) % 1; c.strokeStyle = col.replace('A', (0.8 * (1 - k)).toFixed(2)); c.lineWidth = w; c.beginPath(); c.arc(x, y, r0 + k * 260, 0, 7); c.stroke(); } }
function tlabel(txt, x, y, col = '#ffd24a', size = 46) { c.font = `${size}px IE`; c.textAlign = 'center'; c.lineWidth = 9; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y); }
function xmark(x, y, r, t0) { layer(1, 1); const k = ease(t0 / 0.2); c.lineCap = 'round'; for (const col of [[INK, 30], ['#ff3b2e', 18]]) { c.strokeStyle = col[0]; c.lineWidth = col[1]; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x - r + 2 * r * k, y - r + 2 * r * k); c.stroke(); if (k > 0.99) { c.beginPath(); c.moveTo(x + r, y - r); c.lineTo(x - r, y + r); c.stroke(); } } }
function checkmark(x, y, s, k) { layer(1, 1); c.lineCap = c.lineJoin = 'round'; for (const col of [[INK, 36], ['#4be0c0', 22]]) { c.strokeStyle = col[0]; c.lineWidth = col[1]; c.beginPath(); c.moveTo(x - 70 * s, y); c.lineTo(x - 20 * s, y + 55 * s * clamp(k * 2)); if (k > 0.5) c.lineTo(x - 20 * s + 110 * s * clamp((k - 0.5) * 2), y + 55 * s - 130 * s * clamp((k - 0.5) * 2)); c.stroke(); } }

// ---------- scène sous-marine générique ----------
function SC(tt, t, o = {}) {
  camAt(o.cx ?? 0, o.cy ?? 0, o.z ?? 1, t, { hand: o.hand ?? 6, rot: o.crot });
  water(t, o); if (o.floor) sand(o.floor, t);
  if (o.pre) o.pre(tt, t);
  if (o.sharks) o.sharks(true);
  if (o.mid) o.mid(tt, t);
  if (o.sw !== false) swimmer(o.sx ?? 0, o.sy ?? 0, t, o.sw || {});
  if (o.sharks) o.sharks(false);
  if (o.extra) o.extra(tt, t);
  return { bloom: o.bloom ?? 0.3, vig: o.vig ?? 0.8, tint: o.tint, glitch: o.glitch };
}
function orb(cx, cy, Rx, om, base, ph, o) { return back => sharkOrbit(T, back, cx, cy, Rx, om, base, ph, o); }
let T = 0;

// ---------- ouverture : l'aileron qui fend la surface ----------
function finScene(tt, t, o = {}) {
  screen(); const hz = o.hz ?? 1010; const sk = c.createLinearGradient(0, 0, 0, hz); sk.addColorStop(0, '#0b1624'); sk.addColorStop(1, '#6e7f93'); c.fillStyle = sk; c.fillRect(0, 0, W, hz);
  glow(820, hz - 260, 420, '255,220,170', 0.35);
  const wg = c.createLinearGradient(0, hz, 0, H); wg.addColorStop(0, '#12486b'); wg.addColorStop(1, '#020c18'); c.fillStyle = wg; c.fillRect(0, hz, W, H - hz);
  const fx = (o.x ?? 540) + Math.sin(t * 0.9) * 40 + tt * (o.v ?? 30), s = o.s ?? 1; const fh = 520 * s, fw = 340 * s;
  // ombre sous l'eau
  c.fillStyle = 'rgba(0,10,25,.55)'; c.beginPath(); c.ellipse(fx - 80 * s, hz + 130 * s, 520 * s, 90 * s, 0, 0, 7); c.fill();
  // aileron
  c.save(); c.translate(fx, hz); c.beginPath(); c.moveTo(-fw * 0.45, 0); c.quadraticCurveTo(-fw * 0.05, -fh * 0.55, fw * 0.12, -fh); c.quadraticCurveTo(fw * 0.1, -fh * 0.35, fw * 0.55, 0); c.closePath();
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 14; c.stroke(); const fg = c.createLinearGradient(-fw * 0.4, -fh, fw * 0.5, 0); fg.addColorStop(0, '#6b8196'); fg.addColorStop(1, '#2d4256'); c.fillStyle = fg; c.fill(); c.restore();
  // sillage en V
  c.strokeStyle = 'rgba(235,245,255,.75)'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(fx - fw * 0.45 + 20, hz + 4); c.quadraticCurveTo(fx - fw * 1.1, hz + 14 + i * 22, fx - fw * 2.2, hz + 40 + i * 40 + Math.sin(t * 3) * 6); c.stroke(); c.beginPath(); c.moveTo(fx + fw * 0.5, hz + 4); c.quadraticCurveTo(fx + fw * 0.9, hz + 14 + i * 22, fx + fw * 1.8, hz + 40 + i * 40); c.stroke(); }
  c.strokeStyle = 'rgba(235,245,255,.35)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = hz + 20 + i * 40, wv = Math.sin(t * 2 + i) * 20; c.beginPath(); c.moveTo(60 + wv, y); c.lineTo(420 + wv, y); c.moveTo(640 - wv, y + 14); c.lineTo(1020 - wv, y + 14); c.stroke(); }
  return { bloom: 0.35, vig: 0.85 };
}

// ---------- cartes ----------
function bgCard() { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a3a58'); g.addColorStop(1, '#020c18'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function card(tt, t, a, b2, sub, col = '#4be0c0', size = 190) { bgCard(); const k = ease(tt / 0.4); c.textAlign = 'center'; c.fillStyle = '#e9f0f7'; c.font = '56px IE'; c.fillText(a, 540, 640); c.fillStyle = col; c.font = `${Math.round(size * (0.8 + 0.2 * k))}px IB`; c.fillText(b2, 540, 640 + size * 0.95); c.fillStyle = 'rgba(232,238,240,.9)'; c.font = '38px MO'; sub.forEach((s, i) => c.fillText(s, 540, 640 + size * 0.95 + 90 + i * 56)); return { bloom: 0.3, vig: 0.7 }; }
function menu(tt, t) { bgCard(); c.save(); c.translate(540, 720); c.rotate(-0.02); c.fillStyle = INK; c.beginPath(); c.roundRect(-400, -430, 800, 880, 24); c.fill(); c.fillStyle = '#efe6d2'; c.beginPath(); c.roundRect(-388, -418, 776, 856, 18); c.fill(); c.textAlign = 'center'; c.fillStyle = '#2a2118'; c.font = '78px IB'; c.fillText('TODAY\'S MENU', 0, -290);
  c.fillRect(-300, -250, 600, 6); const items = ['TUNA', 'SEAL', 'SQUID', 'HUMAN']; items.forEach((s, i) => { const y = -140 + i * 150, on = tt > 0.25 + i * 0.22; if (!on) return; c.font = '86px IB'; c.fillStyle = i === 3 ? '#8a8174' : '#2a2118'; c.fillText(s, 0, y);
    if (i === 3) { const k = ease((tt - 1.0) / 0.25); c.strokeStyle = '#d6291b'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(-230, y - 30); c.lineTo(-230 + 460 * k, y - 30); c.stroke(); if (k >= 1) { c.save(); c.translate(0, y + 90); c.rotate(-0.06); c.font = '70px IB'; c.fillStyle = '#d6291b'; c.fillText('NOT SERVED', 0, 0); c.restore(); } } }); c.restore(); return { bloom: 0.2, vig: 0.7 }; }
function statCard(tt, t) { bgCard(); c.textAlign = 'center'; const k = ease(tt / 0.4); c.fillStyle = '#e9f0f7'; c.font = '60px IE'; c.fillText('WORLDWIDE, EVERY YEAR', 540, 540); c.fillStyle = '#ffd24a'; c.font = `${Math.round(230 * (0.8 + 0.2 * k))}px IB`; c.fillText('A FEW', 540, 780); c.fillStyle = '#f4f6f7'; c.font = '120px IB'; c.fillText('DEATHS', 540, 910);
  // millions de baigneurs
  c.fillStyle = 'rgba(232,238,240,.8)'; c.font = '38px MO'; c.fillText('MILLIONS OF SWIMMERS', 540, 1000); layer(0, 0); screen(); for (let i = 0; i < 60; i++) { const x = 100 + (i % 20) * 44, y = 1050 + Math.floor(i / 20) * 40; c.fillStyle = 'rgba(160,210,240,.7)'; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } return { bloom: 0.25, vig: 0.7 }; }
function movieFrame(tt, t, redK) { screen(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.save(); c.beginPath(); c.rect(0, 360, W, 1200); c.clip(); camAt(0, 0, 1.0 + tt * 0.08, t, { hand: 14 }); water(t, { top: '#4a0a10', mid: '#2a0508', bot: '#0a0102', rays: 0.3 }); const z = 0.9 + tt * 0.9; shark(0 + 300 - tt * 520, 60, 1.0 + tt * 0.8, -1, t, { sp: 5, col: '#6b5f68' }); c.restore(); screen(); c.fillStyle = '#000'; c.fillRect(0, 0, W, 360); c.fillRect(0, 1560, W, 360); return { bloom: 0.4, vig: 0.9, glitch: 0.35, tint: 'rgba(160,0,0,.18)' }; }

// ---------- diagrammes spécifiques ----------
function scent(tt, t, from, to) { layer(1, 1); for (let i = 0; i < 40; i++) { const k = ((t * 0.28 + i / 40) % 1); const x = lerp(from.x, to.x, k), y = lerp(from.y, to.y, k) + Math.sin(k * 9 + i) * 40 * k; c.fillStyle = `rgba(255,170,90,${0.8 * Math.sin(k * 3.1416)})`; c.beginPath(); c.arc(x, y, 6 + 6 * k, 0, 7); c.fill(); } }
function bolt(x1, y1, x2, y2, t, col = '#ffe14a') { layer(1, 1); c.lineCap = c.lineJoin = 'round'; const n = 9; const pts = []; for (let i = 0; i <= n; i++) { const k = i / n; pts.push({ x: lerp(x1, x2, k) + (i && i < n ? (hash(i + Math.floor(t * 14)) - 0.5) * 70 : 0), y: lerp(y1, y2, k) + (i && i < n ? (hash(i + 20 + Math.floor(t * 14)) - 0.5) * 70 : 0) }); }
  for (const w of [[INK, 14], [col, 6]]) { c.strokeStyle = w[0]; c.lineWidth = w[1]; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); } }
function reef(x, y, s = 1) { layer(1, 1); c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = INK; c.beginPath(); c.moveTo(-420, 600); c.lineTo(-380, 120); c.quadraticCurveTo(-300, 40, -200, 140); c.quadraticCurveTo(-120, -80, 0, 60); c.quadraticCurveTo(80, -140, 200, 20); c.lineTo(420, 120); c.lineTo(440, 600); c.fill(); c.fillStyle = '#3a4a66'; c.beginPath(); c.moveTo(-405, 600); c.lineTo(-368, 132); c.quadraticCurveTo(-300, 56, -204, 152); c.quadraticCurveTo(-120, -62, 0, 74); c.quadraticCurveTo(80, -118, 196, 36); c.lineTo(405, 132); c.lineTo(425, 600); c.fill();
  const cols = ['#ff6a58', '#ffb040', '#d86cf0']; for (let i = 0; i < 9; i++) { const px = -340 + i * 85, py = 150 - 60 * Math.sin(i * 1.3) , col = cols[i % 3]; c.strokeStyle = INK; c.lineWidth = 22; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py + 40); c.lineTo(px, py - 70); c.moveTo(px, py - 20); c.lineTo(px + 34, py - 70); c.stroke(); c.strokeStyle = col; c.lineWidth = 13; c.stroke(); } c.restore(); }
function boat(x, w) { layer(1, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(x - w / 2 - 12, SURF - 150); c.lineTo(x + w / 2 + 12, SURF - 150); c.lineTo(x + w / 2 - 60, SURF + 120); c.lineTo(x - w / 2 + 60, SURF + 120); c.fill(); c.fillStyle = '#d9e2e8'; c.beginPath(); c.moveTo(x - w / 2, SURF - 138); c.lineTo(x + w / 2, SURF - 138); c.lineTo(x + w / 2 - 66, SURF + 108); c.lineTo(x - w / 2 + 66, SURF + 108); c.fill(); c.fillStyle = '#c63a2c'; c.fillRect(x - w / 2 + 40, SURF + 40, w - 80, 30); c.fillStyle = INK; c.beginPath(); c.arc(x + w * 0.28, SURF + 140, 34, 0, 7); c.fill(); c.strokeStyle = '#8795a6'; c.lineWidth = 8; c.beginPath(); c.moveTo(x + w * 0.28, SURF + 140); c.lineTo(x + w * 0.28, SURF + 210); c.stroke(); }
function splash(x, t, k) { layer(1, 1); c.strokeStyle = 'rgba(235,248,255,.9)'; c.lineWidth = 8; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.1 + 0.8 * hash(i)), r = 60 + 190 * hash(i + 3) * k, y0 = SURF; const px = x + Math.cos(a) * r, py = y0 + Math.sin(a) * r * 1.3 + 160 * k * k * 0; c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a) * 30, py + Math.sin(a) * 30); c.stroke(); } }
function fish(x, y, s, dir, t) { layer(1, 1); c.save(); c.translate(x, y); c.scale(s * dir, s); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 60, 32, 0, 0, 7); c.moveTo(-50, 0); c.lineTo(-100, -34 + Math.sin(t * 20) * 8); c.lineTo(-100, 34 + Math.sin(t * 20) * 8); c.fill(); c.fillStyle = '#ffb040'; c.beginPath(); c.ellipse(0, 0, 52, 26, 0, 0, 7); c.moveTo(-46, 0); c.lineTo(-92, -28 + Math.sin(t * 20) * 8); c.lineTo(-92, 28 + Math.sin(t * 20) * 8); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(28, -6, 6, 0, 7); c.fill(); c.restore(); }
function fist(x, y, k) { layer(1, 1); c.save(); c.translate(x, y); c.fillStyle = INK; c.beginPath(); c.roundRect(-52, -46, 104, 92, 22); c.fill(); c.fillStyle = '#f0c8a0'; c.beginPath(); c.roundRect(-44, -38, 88, 76, 16); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-44 + i * 22, -38); c.lineTo(-44 + i * 22, -6); c.stroke(); } c.restore(); }
function target(x, y, r, t, col = '#4be0c0') { layer(1, 1); c.strokeStyle = col; c.shadowColor = col; c.shadowBlur = 20; c.lineWidth = 7; const p = 1 + 0.08 * Math.sin(t * 9); c.beginPath(); c.arc(x, y, r * p, 0, 7); c.stroke(); c.beginPath(); c.arc(x, y, r * 0.55 * p, 0, 7); c.stroke(); c.beginPath(); c.moveTo(x - r * 1.5, y); c.lineTo(x - r * 0.7, y); c.moveTo(x + r * 0.7, y); c.lineTo(x + r * 1.5, y); c.moveTo(x, y - r * 1.5); c.lineTo(x, y - r * 0.7); c.moveTo(x, y + r * 0.7); c.lineTo(x, y + r * 1.5); c.stroke(); c.shadowBlur = 0; }

// ---------- HUD / badges ----------
const CALM = [[0, 80], [P(10) - 0.01, 90], [P(10), 100], [P(11), 100], [P(11) + 0.5, 12], [P(12), 12], [P(12) + 1.0, 70], [P(13), 85], [P(22), 100], [200, 100]];
const BADGES = [
  [P(1) + 0.1, P(1) + 0.9, 'r', 'MOVIES'], [P(1) + 0.95, P(2), 'g', 'REAL LIFE'],
  [P(4) + 0.2, P(5), 'a', 'MOSTLY CURIOUS'], [P(6) + 0.1, P(7), 'a', 'SMELL'], [P(7) + 0.2, P(9), 'a', 'ELECTRIC SENSE'],
  [P(11) + 0.9, P(12), 'r', '[!] LOOKS LIKE A STRUGGLING FISH'], [P(12) + 0.2, P(13), 'g', '[✓] KEEP EYE CONTACT'], [P(13) + 1.5, P(14), 'g', '[✓] WATCHED = NO SURPRISE'], [P(14) + 0.3, P(15), 'g', '[✓] SLOW. FACE IT. REEF / BOAT / WALL'],
  [P(15) + 0.2, P(15) + 1.5, 'r', '[✗] NEVER TURN YOUR BACK'], [P(15) + 1.55, P(16), 'r', '[✗] NO WILD KICKING'],
  [P(18) + 0.2, P(19), 'a', 'ONLY IF IT BITES'], [P(22) + 1.6, P(23), 'g', 'STAY CALM']];
function hud(t) { $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(Math.max(0, t))).padStart(2, '0')} SEC`;
  const cm = pw(t, CALM); const st = t < P(11) ? 'CIRCLING' : t < P(12) ? 'CLOSING IN' : t < P(21) ? 'WATCHING' : 'LEAVING';
  $('data').innerHTML = `DEPTH 4 M<br>SHARK: ${st}<br><span class="${cm < 40 ? 'crit' : ''}">CALM ${cm.toFixed(0).padStart(3)} %</span>`; }
const CHAPS = [[P(10), 'DON\'T PANIC', 'STEP 1'], [P(12), 'EYES ON IT', 'STEP 2'], [P(14), 'BACK AWAY', 'STEP 3']];
const PUNCH = [0.3, P(1), P(2), P(3), P(4), P(6), P(7), P(8), P(9), P(10), P(11), P(12), P(14), P(16), P(17), P(20), P(22), P(23)];

function renderAt(t) {
  T = t; let fx = {}, flash = 0, end = 0, dark = 0, glitch = 0;
  const hk = $('hook'); hk.style.opacity = 0;
  const S = [
    // --- COLD OPEN ---
    [0, tt => fx = finScene(tt, t, { s: 1.5, x: 470, v: 20, hz: 1040 })],
    [0.9, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 0.78, hand: 12, sy: 40, sharks: orb(0, 20, 520, 1.5, 1.35, 0.4, {}), floor: 520 })],
    [1.7, tt => { fx = SC(tt, t, { cx: 0, cy: 0, z: 1, hand: 10, sw: false, pre: () => { shark(3.4 * 252 - 40 + tt * 60 - 200, 60, 3.4, -1, t, { sp: 2.5 }); } }); }],
    // --- 1. les films vs réalité ---
    [P(1), tt => fx = movieFrame(tt, t)],
    [P(1) + 0.9, tt => fx = SC(tt, t, { cx: -60, cy: 0, z: 0.9, hand: 4, sy: 20, floor: 470, sharks: back => { const q = sharkOrbit(t, back, 0, -90, 600, 0.55, 0.9, 1.0); } })],
    // --- 2. clue : calm ---
    [P(2), tt => fx = card(tt, t, 'REMEMBER ONE WORD', 'CALM', [], '#4be0c0', 270)],
    [P(2) + 1.15, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.15 - tt * 0.03, hand: 3, sy: 40, sw: { face: 'relief' }, bloom: 0.38, extra: () => ring(0, 80, t, 'rgba(75,224,192,A)', 60, 3, 0.6, 6), sharks: orb(0, 0, 700, 0.5, 0.8, 2.2) })],
    // --- 3. pas au menu ---
    [P(3), tt => fx = menu(tt, t)],
    [P(3) + 1.65, tt => fx = SC(tt, t, { cx: 0, cy: 40, z: 0.95, hand: 4, sy: 30, floor: 520, sharks: orb(0, -40, 560, 0.7, 1.0, 0.5) })],
    // --- 4. curieux ---
    [P(4), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0 + tt * 0.03, hand: 6, sy: 30, sharks: orb(0, -20, 430, 0.9, 1.15, 3.9), extra: () => { layer(1, 1); const q = orbit(t, 0, -20, 430, 0.9, 3.9); tlabel('?', q.x, q.y - 230 * q.sc, '#ffd24a', 130); } })],
    [P(4) + 1.3, tt => fx = SC(tt, t, { cx: 30, cy: 0, z: 1.15, hand: 8, sy: 40, pre: () => shark(500 - tt * 520, 140, 2.0, -1, t, { sp: 1.8, col: '#4f6b82' }), sw: { face: 'calm' } })],
    // --- 5. comment te trouvent-ils ---
    [P(5), tt => fx = SC(tt, t, { cx: 0, cy: -20, z: 0.85 + tt * 0.06, hand: 5, sy: 20, sw: { face: 'calm' }, sharks: orb(0, -60, 760, 0.45, 0.7, 4.0), extra: () => { layer(1, 1); tlabel('?', 0, -230, '#ffd24a', 150); } })],
    // --- 6. odorat ---
    [P(6), tt => fx = SC(tt, t, { cx: 200, cy: 0, z: 0.8, hand: 5, sx: -330, sy: 40, dir: 1, sw: {}, mid: (a, tt2) => scent(a, t, { x: -300, y: 40 }, { x: 560, y: 20 }), extra: () => { shark(620, 20, 1.1, -1, t, { sp: 1.6 }); layer(1, 1); tlabel('SMELL', 60, -250, '#ffb070', 70); } })],
    [P(6) + 1.3, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 5, sw: false, pre: () => { shark(100 - 252 * 2.2, 20, 2.2, 1, t, { sp: 1.8 }); }, mid: () => { layer(1, 1); for (let i = 0; i < 30; i++) { const k = ((t * 0.5 + i / 30) % 1); c.fillStyle = `rgba(255,170,90,${0.9 * Math.sin(k * 3.14)})`; c.beginPath(); c.arc(-900 + k * 1200, 60 + Math.sin(k * 10 + i) * 70 + (hash(i) - 0.5) * 60, 7 + 5 * k, 0, 7); c.fill(); } } })],
    // --- 7-8. électricité / ampoules de Lorenzini ---
    [P(7), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 0.9, hand: 5, sy: 20, sw: { face: 'calm' }, extra: () => { ring(0, 40, t, 'rgba(255,225,74,A)', 120, 4, 0.9, 6); layer(1, 1); for (let i = 0; i < 5; i++) { const a = i * 1.3 + t * 2; bolt(Math.cos(a) * 130, 40 + Math.sin(a) * 200, Math.cos(a) * 340, 40 + Math.sin(a) * 440, t + i); } tlabel('ELECTRIC SIGNALS', 0, -300, '#ffe14a', 56); } })],
    [P(8), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 4, sw: false, pre: () => { shark(100 - 252 * 3 + tt * 30, 80, 3.0, 1, t, { sp: 1.2, ampulla: true }); layer(1, 1); tlabel('AMPULLAE OF LORENZINI', 0, -330, '#ffe14a', 54); tlabel('TINY ELECTRIC SENSORS', 0, -265, '#f4f6f7', 40); } })],
    [P(8) + 1.7, tt => fx = SC(tt, t, { cx: 280, cy: 0, z: 0.82, hand: 4, sx: -330, sy: 30, sw: {}, extra: () => { shark(640, 20, 1.15, -1, t, { sp: 1.6, ampulla: true }); ring(-330, 80, t, 'rgba(255,225,74,A)', 100, 4, 0.7, 6); } })],
    [P(8) + 3.4, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 4, sw: false, pre: () => { shark(120 - 252 * 5, 330 - 60 * tt, 5.0, 1, t, { sp: 1.2, ampulla: true }); }, extra: () => { layer(1, 1); tlabel('PORES ON THE SNOUT', 0, -330, '#ffe14a', 56); } })],
    // --- 9. se cacher ne sert à rien ---
    [P(9), tt => { fx = SC(tt, t, { cx: 0, cy: 20, z: 0.95, hand: 4, sx: 60, sy: 80, sw: { face: 'scared', dir: 1 }, floor: 540, mid: () => { layer(1, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(-460, 560); c.quadraticCurveTo(-470, 120, -240, 100); c.quadraticCurveTo(-60, 120, -50, 560); c.fill(); c.fillStyle = '#34465a'; c.beginPath(); c.moveTo(-444, 560); c.quadraticCurveTo(-452, 134, -240, 116); c.quadraticCurveTo(-76, 134, -66, 560); c.fill(); }, sharks: orb(0, -50, 520, 0.7, 1.0, 5.2) }); }],
    [P(9) + 1.7, tt => { fx = SC(tt, t, { cx: 0, cy: 0, z: 1.05, hand: 4, sx: 0, sy: 60, sw: { face: 'scared' }, extra: () => { shark(700 - tt * 360, 40, 1.5, -1, t, { sp: 2.5 }); layer(1, 1); xmark(0, -280, 110, tt); tlabel('HIDING', 0, -430, '#ff5a44', 76); } }); }],
    // --- 10. étape 1 ---
    [P(10), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.05 + tt * 0.04, hand: 3, sy: 40, sw: { face: 'calm' }, sharks: orb(0, 0, 640, 0.5, 0.8, 1.2), extra: () => ring(0, 80, t, 'rgba(75,224,192,A)', 70, 3, 0.5, 6) })],
    // --- 11. éclaboussures ---
    [P(11), tt => fx = SC(tt, t, { cx: 0, cy: -380, z: 0.9, hand: 14, sx: 0, sy: -330, sw: { face: 'scared', arms: 'up', kick: 9, amp: 0.9, calm: false, sweat: 1 }, extra: () => { splash(0, t, (t * 3) % 1); splash(-120, t + 0.3, (t * 3 + 0.4) % 1); } })],
    [P(11) + 0.95, tt => fx = SC(tt, t, { cx: 0, cy: -80, z: 0.85, hand: 12, sy: -50, sw: { face: 'scared', arms: 'up', kick: 9, amp: 0.9, calm: false }, extra: () => { fish(-330, -380 + Math.sin(t * 5) * 12, 1.2, 1, t); layer(1, 1); tlabel('SAME MOVES AS A FISH', -240, -520, '#ffb040', 44); shark(900 - tt * 700, -60, 1.3, -1, t, { sp: 6 }); }, glitch: 0.1 })],
    // --- 12. étape 2 : contact visuel ---
    [P(12), tt => fx = SC(tt, t, { cx: 120, cy: 0, z: 0.85, hand: 3, sx: -280, sy: 40, sw: { face: 'calm', dir: 1 }, extra: () => { shark(420, 20, 1.15, -1, t, { sp: 1.4, eyeGlow: true }); layer(1, 1); c.setLineDash([22, 16]); c.lineDashOffset = -t * 40; c.strokeStyle = '#4be0c0'; c.lineWidth = 6; c.beginPath(); c.moveTo(-240, -105); c.lineTo(420 - 252 * 1.15, 20 - 7 * 1.15); c.stroke(); c.setLineDash([]); } })],
    [P(12) + 1.25, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 3, sw: false, pre: () => shark(252 * 3.6 - 150, 50, 3.6, -1 * -1, t, { sp: 1.1, eyeGlow: true }) })],
    // --- 13. surprise ---
    [P(13), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 0.95, hand: 6, sy: 30, sw: { dir: -1 }, extra: () => { shark(-900 + tt * 520, 70, 1.2, 1, t, { sp: 3 }); layer(1, 1); tlabel('FROM BEHIND?', 0, -330, '#ffd24a', 60); } })],
    [P(13) + 1.5, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 6, sy: 30, sw: { dir: 1, face: 'calm' }, extra: () => { const k = ease(tt / 1.5); shark(-300 - 400 * k, 70 + 120 * k, 1.2, -1, t, { sp: 3, rot: 0.2 * k }); layer(1, 1); tlabel('SEEN = NO SURPRISE', 0, -330, '#4be0c0', 56); } })],
    // --- 14. étape 3 : reculer vers un récif / bateau / mur ---
    [P(14), tt => fx = SC(tt, t, { cx: 200 + tt * 30, cy: 0, z: 0.8, hand: 4, sx: -140 + tt * 70, sy: 30, sw: { dir: -1, face: 'calm' }, floor: 520, pre: () => reef(750, 100, 1.0), extra: () => { shark(-620 + tt * 70, 40, 1.1, 1, t, { sp: 1.8 }); layer(1, 1); tlabel('REEF', 760, -240, '#4be0c0', 64); } })],
    [P(14) + 1.35, tt => fx = SC(tt, t, { cx: 80, cy: -220, z: 0.82, hand: 4, sx: 120 + tt * 40, sy: -300, sw: { dir: -1, face: 'calm' }, floor: 640, extra: () => { boat(520, 700); shark(-460 + tt * 60, -300, 1.0, 1, t, { sp: 1.8 }); layer(1, 1); tlabel('BOAT', 520, -820, '#4be0c0', 64); } })],
    [P(14) + 2.65, tt => fx = SC(tt, t, { cx: 60, cy: 0, z: 0.85, hand: 4, sx: 360 + tt * 20, sy: 20, sw: { dir: -1, face: 'calm' }, extra: () => { layer(1, 1); c.fillStyle = INK; c.fillRect(300, -900, 700, 2200); c.fillStyle = '#4a5c72'; c.fillRect(314, -900, 700, 2200); c.fillStyle = 'rgba(0,0,0,.2)'; for (let i = 0; i < 12; i++) c.fillRect(314, -800 + i * 160, 700, 6); shark(-420 + tt * 60, 40, 1.0, 1, t, { sp: 1.8 }); tlabel('WALL', 560, -420, '#4be0c0', 64); } })],
    // --- 15. erreurs ---
    [P(15), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 6, sy: 30, sw: { dir: 1, face: 'scared', lean: 0 }, extra: () => { shark(-700 + tt * 280, 60, 1.2, 1, t, { sp: 3.5 }); layer(1, 1); xmark(0, -290, 100, tt); tlabel('BACK TURNED', 0, -440, '#ff5a44', 66); } })],
    [P(15) + 1.4, tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 12, sy: 30, sw: { face: 'scared', arms: 'up', kick: 9, amp: 0.95, calm: false }, extra: () => { splash(0, t, (t * 3) % 1); layer(1, 1); xmark(0, -290, 100, tt); tlabel('WILD KICKING', 0, -440, '#ff5a44', 66); } })],
    // --- 16-17. mythe du coup de poing sur le nez ---
    [P(16), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 6, sw: false, pre: () => { shark(100 - 252 * 3, 40, 3.0, 1, t, { sp: 1.2 }); }, extra: () => { const k = ease(tt / 0.5); fist(-500 + 790 * k + (tt > 0.5 ? 20 * Math.sin((tt - 0.5) * 30) : 0), 20, 1); layer(1, 1); tlabel('PUNCH THE NOSE?', 0, -330, '#ffd24a', 66); } })],
    [P(17), tt => { fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 5, sw: false, pre: () => { shark(100 - 252 * 2.2, 40, 2.2, 1, t, { sp: 1.2, eyeGlow: tt > 1.0, gillGlow: tt > 1.0 }); }, extra: () => { layer(1, 1); if (tt < 1.0) { c.save(); c.translate(0, -320); c.rotate(-0.1); c.font = '170px IB'; c.textAlign = 'center'; c.lineWidth = 18; c.strokeStyle = INK; c.strokeText('MYTH', 0, 0); c.fillStyle = '#ff3b2e'; c.fillText('MYTH', 0, 0); c.restore(); } else { target(100, 27, 70, t); target(100 - 252 * 2.2 + 175 * 2.2, 62, 80, t); tlabel('EYES + GILLS', 0, -330, '#4be0c0', 66); } } }); }],
    // --- 18-19. seulement s'il mord, presque jamais ---
    [P(18), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 0.95, hand: 4, sy: 30, sw: { face: 'calm' }, sharks: orb(0, -30, 640, 0.55, 0.95, 2.0), extra: () => { layer(1, 1); tlabel('A BITE IS RARE', 0, -330, '#ffd24a', 60); } })],
    [P(19), tt => fx = SC(tt, t, { cx: 0, cy: 20, z: 0.85 - tt * 0.04, hand: 4, sy: 30, sw: { face: 'relief' }, sharks: orb(0, -30, 800, 0.4, 0.8, 3.0) })],
    // --- 20. statistique prudente ---
    [P(20), tt => fx = statCard(tt, t)],
    // --- 21. le requin repart ---
    [P(21), tt => fx = SC(tt, t, { cx: 120, cy: 0, z: 0.85, hand: 4, sx: -250, sy: 30, sw: { face: 'relief' }, extra: () => { const k = ease(tt / 3.0); shark(200 + 900 * k, 30 - 60 * k, 1.1 - 0.7 * k, 1, t, { sp: 1.8 }); layer(1, 1); tlabel('...AND LEAVES', -100, -330, '#4be0c0', 56); } })],
    // --- 22. calm : payoff de l'indice ---
    [P(22), tt => fx = SC(tt, t, { cx: 0, cy: 0, z: 1.0, hand: 3, sy: 40, sw: { face: 'relief' }, extra: () => { ring(0, 80, t, 'rgba(75,224,192,A)', 70, 3, 0.5, 6); layer(1, 1); checkmark(0, -300, 1.4, clamp(tt / 0.5)); } })],
    [P(22) + 1.45, tt => fx = card(tt, t, 'STAY', 'CALM', ['YOU WOULD VERY LIKELY SURVIVE'], '#4be0c0', 270)],
    // --- 23. boucle sur l'ouverture ---
    [P(23), tt => { fx = finScene(tt, t, { s: 1.5, x: 470, v: 20, hz: 1040 }); end = clamp((tt - 1.1) / 0.3) * 0.9; dark = 0.35 * clamp((tt - 1.0) / 0.3); }],
  ];
  shots(t, S);
  post(t, Object.assign({ dark }, fx, { glitch: Math.max(glitch, fx.glitch || 0) }));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  if (t < P(1) + 0.1) { hk.innerHTML = 'A <span style="color:#ff5a44">SHARK</span> IS<br>CIRCLING YOU'; hk.style.opacity = t < P(1) - 0.2 ? 1 : clamp((P(1) + 0.1 - t) / 0.3); hk.style.top = '330px'; hk.style.transform = `scale(${1 + 0.12 * Math.exp(-Math.max(0, t - 0.3) * 8) * (t >= 0.3 ? 1 : 0)})`; }
  $('red').style.opacity = 0; $('black').style.opacity = 0; $('flash').style.opacity = Math.max(flash, t >= 0.28 && t < 0.4 ? 0.45 * (1 - (t - 0.28) / 0.12) : 0); $('end').style.opacity = end;
  hud(t); if (t < P(1) + 0.1) $('data').innerHTML = ''; chapterIn(t, CHAPS); captions(t); badgesIn(t, BADGES);
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
