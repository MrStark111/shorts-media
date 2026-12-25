// LORE HOLLOW KNIGHT — OUVERTURE (FR). Visuels 100 % originaux (encre, conte gothique souterrain) :
// insectes génériques dessinés à la main, aucun personnage, décor, logo ou élément graphique du jeu.
import { W, H, clamp, lerp, ease, hash, INK, $, c, camAt, layer, screen, glow, shots, post, punchK, boot } from './kit.js';
const TM = await (await fetch('hk1_timing.json')).json();
const P = i => TM.phrases[i].start;
const END = TM.duration;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().normalize('NFD').replace(/[^A-Z0-9]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const KEY = { 'DÉTRUIT': '#ff4a3a', 'LUMIÈRE': '#ff9a3a', HALLOWNEST: '#8ac8ff', "D'INSECTES": '#8ac8ff', IMMENSE: '#8ac8ff', MAGNIFIQUE: '#8ac8ff', VIDES: '#b0b8c8', ORANGE: '#ff9a3a', LUEUR: '#ff9a3a', PERSONNE: '#ffd24a', ACCIDENT: '#ff4a3a', ROI: '#e8eef8', MENTI: '#ff4a3a', 'DÉESSE': '#ffd27a', 'EFFACÉE': '#ff9a3a', 'MÉMOIRES': '#ffd27a', MILLIERS: '#ff4a3a', ENFANTS: '#ff4a3a', 'SACRIFIÉS': '#ff4a3a', 'VÉRITÉ': '#ffd24a', LORE: '#ffd24a', HOLLOW: '#8ac8ff', 'KNIGHT.': '#8ac8ff', KNIGHT: '#8ac8ff', 'DÉBUT.': '#ffd24a', JAMAIS: '#ff4a3a' };
const WDS = []; for (const w of TM.words) { if (/^[?!:;».…]+$/.test(w.w) && WDS.length) { const p = WDS[WDS.length - 1]; WDS[WDS.length - 1] = Object.assign({}, p, { w: p.w + '\u00a0' + w.w, end: w.end }); } else WDS.push(w); }
const CH = []; { let cur = []; for (const w of WDS) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t) {
  const el = $('cap'); const ch = CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
  if (!ch) { el.innerHTML = ''; return; }
  el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '64px' : '74px';
  el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z0-9'À-Ý.]/g, '').replace(/\.+$/, '');
    const col = act ? (KEY[clean] || KEY[clean + '.'] || '#f4f6f7') : 'rgba(200,205,208,.45)';
    return `<span style="color:${col};transform:scale(${act ? lerp(1.08, 1, k) : 1})">${U}</span>`; }).join('');
}
// ---------- outils ----------
const rgba = (rgb, a) => `rgba(${rgb},${a})`;
function shadeC(hex, k) { const p = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); return '#' + p.map(v => Math.round(clamp(k > 0 ? v + (255 - v) * k : v * (1 + k), 0, 255)).toString(16).padStart(2, '0')).join(''); }
function tl(txt, x, y, col = '#ffd24a', size = 64, rot = 0) { layer(1, 1); c.save(); c.translate(x, y); c.rotate(rot); c.font = `${size}px IB`; c.textAlign = 'center'; c.lineWidth = size * 0.2; c.strokeStyle = INK; c.lineJoin = 'round'; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
function bg(A) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, A[1]); g.addColorStop(0.55, A[0]); g.addColorStop(1, A[1]); c.fillStyle = g; c.fillRect(0, 0, W, H); }
// palettes de décor
const PD = { far: '#1a2a46', mid: '#0d1830', fog: '120,160,215', stone: ['#3a5078', '#1a2640'], stoneFar: '#15213a', win: '150,205,255', ground: '#0c1426' };
const PO = { far: '#3e1e08', mid: '#1e0f05', fog: '255,140,60', stone: ['#56402c', '#24170e'], stoneFar: '#2c1709', win: '255,170,80', ground: '#140b05' };
const PR = { far: '#16202e', mid: '#0b111c', fog: '140,165,200', stone: ['#2e3a50', '#131a26'], stoneFar: '#0f1520', win: '150,205,255', ground: '#090d16' };
// ---------- atmosphère ----------
function fog(t, rgb, f, a = 0.09) { screen(); for (let k = 0; k < 3; k++) { const y = 650 + k * 400 + Math.sin(t * 0.3 + k + f * 5) * 50; const g = c.createLinearGradient(0, y - 240, 0, y + 240); g.addColorStop(0, rgba(rgb, 0)); g.addColorStop(0.5, rgba(rgb, a)); g.addColorStop(1, rgba(rgb, 0)); c.fillStyle = g; c.fillRect(0, y - 240, W, 480); } }
function shafts(t, rgb, a = 0.1) { screen(); c.globalCompositeOperation = 'lighter'; for (let k = 0; k < 5; k++) { const x0 = 60 + k * 230 + Math.sin(t * 0.2 + k) * 30, w = 50 + hash(k + 40) * 120; const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(rgb, a)); g.addColorStop(1, rgba(rgb, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + w, 0); c.lineTo(x0 + w + 320, H); c.lineTo(x0 + 320 - w * 0.3, H); c.fill(); } c.globalCompositeOperation = 'source-over'; }
function motes(t, n = 50, rgb = '255,150,50', a = 0.8) { screen(); for (let i = 0; i < n; i++) { const k = (t * (0.05 + hash(i) * 0.08) + hash(i + 3)) % 1, x = hash(i + 11) * W + Math.sin(t * 0.8 + i) * 30, y = H - k * H, r = 2 + hash(i + 5) * 6; glow(x, y, r * 5, rgb, a * 0.35 * Math.sin(k * Math.PI)); c.fillStyle = rgba(rgb, a * Math.sin(k * Math.PI)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
function rain(t, a = 0.45) { screen(); c.lineCap = 'round'; for (let i = 0; i < 140; i++) { const k = (t * (1.4 + hash(i + 2) * 0.6) + hash(i)) % 1, x = hash(i + 7) * W, y = k * (H + 200) - 100, near = hash(i + 9); c.strokeStyle = rgba('170,200,235', a * (0.4 + near * 0.6)); c.lineWidth = 1.5 + near * 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 8, y + 40 + near * 60); c.stroke(); }
  for (let i = 0; i < 16; i++) { const k = (t * 2.2 + hash(i + 50)) % 1, x = hash(i + 60) * W, y = 1150 + hash(i + 70) * 700; c.strokeStyle = rgba('170,200,235', a * (1 - k)); c.lineWidth = 2; c.beginPath(); c.ellipse(x, y, 8 + k * 40, 3 + k * 10, 0, 0, 7); c.stroke(); } }
// ---------- caverne : 3 plans de parallaxe, stalactites, racines, brume ----------
function cavern(t, PAL, o = {}) {
  for (const [f, col, sc, sd] of [[0.35, PAL.far, 0.55, 11], [0.6, PAL.mid, 0.8, 23], [1, INK, 1, 37]]) {
    layer(f, 1); c.fillStyle = col;
    c.beginPath(); c.moveTo(-2800, -3200); let x = -2800, i = 0;
    while (x < 2800) { const w = 50 + hash(sd + i) * 150, d = (60 + Math.pow(hash(sd + i * 1.3), 2) * 560) * sc * (o.depth ?? 1), base = -1680 + hash(sd + i * 2.1) * 120;
      c.lineTo(x, base); c.lineTo(x + w * 0.42, base + d * 0.7); c.lineTo(x + w * 0.5, base + d); c.lineTo(x + w * 0.58, base + d * 0.7); c.lineTo(x + w, base + hash(sd + i * 3.3) * 60); x += w; i++; }
    c.lineTo(2800, -3200); c.fill();
    c.beginPath(); c.moveTo(-2800, 1800); x = -2800; i = 0;
    while (x < 2800) { const w = 70 + hash(sd * 2 + i) * 170, d = (20 + Math.pow(hash(sd * 3 + i), 2) * 280) * sc; c.lineTo(x, 90 - hash(sd + i * 0.7) * 30); c.lineTo(x + w * 0.45, 90 - d); c.lineTo(x + w * 0.55, 90 - d * 0.9); x += w; i++; }
    c.lineTo(2800, 1800); c.fill();
    if (f >= 0.6) { c.strokeStyle = col; c.lineCap = 'round'; for (let k = 0; k < 16; k++) { const rx = -2300 + hash(sd + k * 7) * 4600, len = 200 + hash(sd + k) * 520, sw = Math.sin(t * 0.7 + k) * 18; c.lineWidth = 3 + hash(k + sd) * 7; c.beginPath(); c.moveTo(rx, -1640); c.quadraticCurveTo(rx + sw, -1640 + len * 0.5, rx + sw * 1.5, -1640 + len); c.stroke();
        if (hash(k + sd * 3) < 0.4) { c.fillStyle = col; c.beginPath(); c.ellipse(rx + sw * 1.5, -1640 + len + 10, 8, 14, 0, 0, 7); c.fill(); } } }
    if (f >= 0.6 && o.drips !== false) { for (let k = 0; k < 6; k++) { const ph = (t * 0.6 + hash(k + sd)) % 1, dx = -900 + hash(k * 3 + sd) * 1800; c.fillStyle = rgba(PAL.win, 0.6 * (1 - ph)); c.beginPath(); c.ellipse(dx, -1400 + ph * 1300, 4, 9, 0, 0, 7); c.fill(); } }
    if (f < 1) fog(t, PAL.fog, f);
  }
}
// ---------- ville : tours à fenêtres en ogive, maçonnerie, balcons, ponts, lanternes ----------
function arch(x, y, w, h) { c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.6); c.quadraticCurveTo(x - w / 2, y - h, x, y - h * 1.12); c.quadraticCurveTo(x + w / 2, y - h, x + w / 2, y - h * 0.6); c.lineTo(x + w / 2, y); c.closePath(); }
function tower(T, PAL, inf, lit, t, detail) {
  const { x, w, h, roof, seed } = T, top = -h, tw = w * 0.86;
  const body = () => { c.beginPath(); c.moveTo(x - w / 2, 0); c.lineTo(x - tw / 2, top); c.lineTo(x + tw / 2, top); c.lineTo(x + w / 2, 0); c.closePath(); };
  if (detail) { c.fillStyle = INK; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * w * 0.45, -h * 0.38); c.quadraticCurveTo(x + sx * w * 0.75, -h * 0.2, x + sx * (w / 2 + w * 0.38), 0); c.lineTo(x + sx * w / 2, 0); c.fill(); } c.lineWidth = 12; c.strokeStyle = INK; body(); c.stroke(); }
  if (detail) { const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, PAL.stone[0]); g.addColorStop(0.55, PAL.stone[1]); g.addColorStop(1, '#05070c'); c.fillStyle = g; } else c.fillStyle = PAL.stoneFar;
  body(); c.fill();
  if (detail) { c.save(); body(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.32)'; c.lineWidth = 2; for (let y = -34, r = 0; y > top; y -= 34, r++) { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.stroke(); for (let xx = x - w / 2 + (r % 2) * 22; xx < x + w / 2; xx += 44) { c.beginPath(); c.moveTo(xx, y); c.lineTo(xx, y + 34); c.stroke(); } }
    c.fillStyle = 'rgba(255,255,255,.05)'; c.fillRect(x - w / 2, top, w * 0.18, h); c.restore();
    c.fillStyle = INK; for (let y = -260; y > top + 60; y -= 360) c.fillRect(x - tw / 2 - 10, y, tw + 20, 14); }
  const cols = Math.max(1, Math.floor(w / 48)), cw = w / cols;
  for (let r = 0; r * 120 + 170 < h; r++) for (let q = 0; q < cols; q++) {
    const wx = x - w / 2 + cw * (q + 0.5), wy = -110 - r * 120, on = hash(seed * 31 + r * 7 + q * 3) < lit, orange = inf && hash(seed * 17 + r + q * 5) < inf;
    if (!detail && !on && !orange) continue;
    const ww = cw * 0.44, wh = 54;
    if (detail) { arch(wx, wy + 4, ww + 12, wh + 10); c.fillStyle = INK; c.fill(); }
    if (on || orange) { const rgb = orange ? '255,140,40' : PAL.win; glow(wx, wy - wh / 2, 80, rgb, detail ? 0.32 : 0.25); arch(wx, wy, ww, wh); c.fillStyle = `rgb(${rgb})`; c.fill();
      if (detail) { c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(wx - 1.5, wy - wh, 3, wh); c.fillRect(wx - ww / 2, wy - wh * 0.45, ww, 3); } }
    else { arch(wx, wy, ww, wh); c.fillStyle = '#070a12'; c.fill(); }
  }
  if (detail) for (let r = 2; r * 120 < h - 120; r += 3) { const by = -50 - r * 120, bw = w * 1.26; c.fillStyle = INK; c.fillRect(x - bw / 2, by, bw, 14); c.beginPath(); c.moveTo(x - bw / 2, by + 14); c.lineTo(x - bw / 2 + 30, by + 44); c.lineTo(x - bw / 2 + 40, by + 14); c.moveTo(x + bw / 2, by + 14); c.lineTo(x + bw / 2 - 30, by + 44); c.lineTo(x + bw / 2 - 40, by + 14); c.fill(); for (let px = x - bw / 2 + 4; px <= x + bw / 2 - 4; px += 15) c.fillRect(px, by - 26, 4, 26); c.fillRect(x - bw / 2, by - 30, bw, 6); }
  c.fillStyle = INK; const rw = tw * 1.1;
  if (roof === 0) { c.beginPath(); c.moveTo(x - rw / 2, top); c.quadraticCurveTo(x - rw / 2, top - rw * 1.2, x, top - rw * 2.1); c.quadraticCurveTo(x + rw / 2, top - rw * 1.2, x + rw / 2, top); c.fill();
    if (detail) { c.strokeStyle = PAL.stone[0]; c.lineWidth = 3; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x - rw / 2 + k * rw / 4, top); c.quadraticCurveTo(x - rw / 2 + k * rw / 4, top - rw * 1.1, x, top - rw * 2.0); c.stroke(); } } }
  else { c.beginPath(); c.ellipse(x, top, rw / 2, rw * 0.72, 0, Math.PI, 0); c.fill(); if (detail) { c.strokeStyle = PAL.stone[0]; c.lineWidth = 3; for (let k = 1; k <= 3; k++) { c.beginPath(); c.ellipse(x, top, rw * 0.13 * k, rw * 0.68, 0, Math.PI, 0); c.stroke(); } } }
  const tipY = roof === 0 ? top - rw * 2.1 : top - rw * 0.72;
  c.fillStyle = INK; c.fillRect(x - 3, tipY - 80, 6, 80); c.fillRect(x - 16, tipY - 50, 32, 5);
  if (detail || lit > 0.3 || inf > 0.5) { const rgb = inf > 0.5 ? '255,140,40' : PAL.win, on = lit > 0.2 || inf > 0.5; if (on) glow(x, tipY - 90, 70, rgb, 0.6); c.fillStyle = on ? `rgb(${rgb})` : '#1a2232'; c.beginPath(); c.arc(x, tipY - 90, 10, 0, 7); c.fill(); }
}
const CITY = (seed, n, spread, hmin, hmax) => Array.from({ length: n }, (_, i) => ({ x: -spread / 2 + (i + 0.5) * spread / n + (hash(seed + i) - 0.5) * 70, w: 100 + hash(seed + i * 2) * 110, h: hmin + hash(seed + i * 3) * (hmax - hmin) * (1 - 0.6 * Math.abs(i - n / 2) / n), roof: hash(seed + i * 5) < 0.6 ? 0 : 1, seed: seed + i }));
const FAR = CITY(100, 17, 3600, 700, 1600), NEAR = CITY(200, 9, 2700, 480, 1150);
function bridge(x0, x1, y, t, PAL, lit, inf, i) {
  c.fillStyle = INK; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1, y + 26); c.quadraticCurveTo((x0 + x1) / 2, y + 120, x0, y + 26); c.fill();
  for (let px = x0; px <= x1; px += 16) c.fillRect(px, y - 28, 4, 28); c.fillRect(x0, y - 32, x1 - x0, 6);
  const lx = (x0 + x1) / 2, ly = y + 96 + Math.sin(t * 1.5 + i) * 4, rgb = inf > 0.5 ? '255,140,40' : PAL.win, on = lit > 0.2 || inf > 0.5;
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(lx, y + 70); c.lineTo(lx, ly); c.stroke();
  if (on) glow(lx, ly + 16, 110, rgb, 0.5); c.fillStyle = INK; c.beginPath(); c.moveTo(lx - 16, ly); c.lineTo(lx + 16, ly); c.lineTo(lx + 12, ly + 36); c.lineTo(lx - 12, ly + 36); c.fill(); c.fillStyle = on ? `rgb(${rgb})` : '#1a2232'; c.fillRect(lx - 8, ly + 6, 16, 24);
}
function veins(t, k) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let v = 0; v < 12; v++) { let x = -1300 + hash(v + 500) * 2600, y = -300 - hash(v + 510) * 1100; const pts = [[x, y]]; for (let s = 0; s < 9 * k; s++) { x += (hash(v * 10 + s) - 0.5) * 150; y += 50 + hash(v * 7 + s) * 80; pts.push([x, y]); }
    for (const [cc, w] of [[INK, 16], ['#c0501a', 10], ['#ff9a3a', 4]]) { c.strokeStyle = cc; c.lineWidth = w * (0.7 + hash(v) * 0.6); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); } glow(x, y, 60, '255,140,40', 0.45); }
  for (let b = 0; b < 22 * k; b++) { const bx = -1300 + hash(b + 600) * 2600, by = -60 - hash(b + 610) * 1100, r = (12 + hash(b + 620) * 26) * (1 + 0.12 * Math.sin(t * 3 + b)); glow(bx, by, r * 3, '255,140,40', 0.4); c.fillStyle = INK; c.beginPath(); c.arc(bx, by, r + 5, 0, 7); c.fill(); const g = c.createRadialGradient(bx - r * 0.3, by - r * 0.3, 1, bx, by, r); g.addColorStop(0, '#ffe6b0'); g.addColorStop(0.5, '#ff9a3a'); g.addColorStop(1, '#b04010'); c.fillStyle = g; c.beginPath(); c.arc(bx, by, r, 0, 7); c.fill(); }
}
function city(t, PAL, o = {}) {
  const lit = o.lit ?? 0.7, inf = o.infect || 0;
  layer(0.5, 1); c.save(); c.translate((o.x || 0) * 0.5, -140); for (const T of FAR) tower(T, PAL, inf, lit * 0.8, t, false); c.restore();
  fog(t, PAL.fog, 0.5, 0.12);
  layer(0.8, 1); c.save(); c.translate(o.x || 0, 0); c.scale(o.s || 1, o.s || 1);
  for (let i = 0; i < NEAR.length - 1; i++) { if (hash(i + 300) < 0.35) continue; const A = NEAR[i], B = NEAR[i + 1], y = -Math.min(A.h, B.h) * (0.35 + hash(i + 310) * 0.4); bridge(A.x + A.w / 2, B.x - B.w / 2, y, t, PAL, lit, inf, i); }
  for (const T of NEAR) tower(T, PAL, inf, lit, t, true);
  if (inf) veins(t, inf);
  c.fillStyle = INK; c.fillRect(-1700, -150, 3400, 200); for (let i = 0; i < 34; i++) { c.beginPath(); c.arc(-1650 + i * 100, -150, 50, Math.PI, 0); c.fill(); }
  c.restore();
}
function street(PAL, y = 0) { layer(1, 1); c.fillStyle = INK; c.fillRect(-3000, y - 8, 6000, 16); const g = c.createLinearGradient(0, y, 0, y + 900); g.addColorStop(0, shadeC(PAL.ground, 0.12)); g.addColorStop(1, PAL.ground); c.fillStyle = g; c.fillRect(-3000, y, 6000, 2500);
  c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = 3; let yy = y + 18; for (let r = 0; r < 12; r++) { const hh = 26 + r * 9; c.beginPath(); c.moveTo(-3000, yy); c.lineTo(3000, yy); c.stroke(); for (let xx = -1800 + (r % 2) * 45 + hash(r) * 30; xx < 1800; xx += 90 + r * 12) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 4, yy + hh); c.stroke(); } yy += hh; }
  c.fillStyle = 'rgba(255,255,255,.04)'; for (let k = 0; k < 40; k++) { c.beginPath(); c.ellipse(-1500 + hash(k + 80) * 3000, y + 30 + hash(k + 90) * 500, 20 + hash(k) * 40, 6, 0, 0, 7); c.fill(); } }
function lamppost(x, t, PAL, on = 1, rgb) { layer(1, 1); rgb = rgb || PAL.win; c.fillStyle = INK; c.fillRect(x - 9, -560, 18, 560); c.fillRect(x - 34, -24, 68, 24); c.fillRect(x - 22, -300, 44, 12); c.lineWidth = 11; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, -560); c.quadraticCurveTo(x + 60, -630, x + 120, -585); c.stroke();
  const lx = x + 120, ly = -585, fl = 1 + 0.06 * Math.sin(t * 11 + x); if (on) { glow(lx, ly + 50, 300 * fl, rgb, 0.45 * on); c.fillStyle = rgba(rgb, 0.08 * on); c.beginPath(); c.moveTo(lx - 20, ly + 80); c.lineTo(lx + 20, ly + 80); c.lineTo(lx + 260, 0); c.lineTo(lx - 260, 0); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(lx, ly); c.lineTo(lx, ly + 12); c.stroke(); c.fillStyle = INK; c.beginPath(); c.moveTo(lx - 32, ly + 12); c.lineTo(lx + 32, ly + 12); c.lineTo(lx + 22, ly + 90); c.lineTo(lx - 22, ly + 90); c.fill(); c.fillStyle = on ? `rgb(${rgb})` : '#1a2232'; c.beginPath(); c.moveTo(lx - 22, ly + 20); c.lineTo(lx + 22, ly + 20); c.lineTo(lx + 15, ly + 82); c.lineTo(lx - 15, ly + 82); c.fill(); c.fillStyle = INK; c.fillRect(lx - 2, ly + 20, 4, 62); }
// ---------- insecte détaillé : carapace segmentée, 6 pattes articulées, mandibules, antennes annelées ----------
function bug(x, y, t, o = {}) {
  layer(1, 1); const s = o.s || 1, col = o.col || '#5a6a80', d = o.dir || 1;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(x, y + 4, 100 * s, 16 * s, 0, 0, 7); c.fill();
  c.save(); c.translate(x, y); c.scale(s * d, s);
  const ph = o.walk ?? 0, mv = o.walk !== undefined ? 1 : 0, bob = Math.abs(Math.sin(ph)) * 6 * mv, sl = o.slump || 0;
  const leg = (hx, hy, k, back) => { const a = Math.sin(ph + k * 2.1) * 0.5 * mv; const kx = hx + 30 + Math.sin(a) * 20 + (k - 1) * 14, ky = hy - 26; const fx = hx + Math.sin(a) * 34 + (k - 1) * 26, fy = -Math.max(0, Math.cos(ph + k * 2.1)) * 12 * mv;
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.moveTo(hx, hy); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke(); c.strokeStyle = back ? shadeC(col, -0.55) : shadeC(col, -0.15); c.lineWidth = 6; c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(kx, ky, 7, 0, 7); c.fill(); };
  for (let k = 0; k < 3; k++) leg(-30 + k * 26, -80 - bob, k, true);
  c.save(); c.translate(0, -bob); c.rotate(sl * 0.3);
  const ab = () => { c.beginPath(); c.ellipse(-34, -135, 72, 86, -0.25, 0, 7); };
  c.lineWidth = 16; c.strokeStyle = INK; ab(); c.stroke();
  let g = c.createRadialGradient(-60, -180, 10, -34, -135, 105); g.addColorStop(0, shadeC(col, 0.4)); g.addColorStop(0.55, col); g.addColorStop(1, shadeC(col, -0.55)); c.fillStyle = g; ab(); c.fill();
  c.save(); ab(); c.clip(); c.strokeStyle = shadeC(col, -0.6); c.lineWidth = 6; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(-36 + k * 6, -40 - k * 34, 100, 34, -0.25, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }
  c.fillStyle = 'rgba(0,0,0,.18)'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(-90 + hash(k + o.s * 9) * 110, -200 + hash(k + 3) * 140, 3 + hash(k + 6) * 4, 0, 7); c.fill(); } c.restore();
  c.fillStyle = 'rgba(255,255,255,.32)'; c.beginPath(); c.ellipse(-66, -182, 14, 30, -0.5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-70, -200, 5, 0, 7); c.fill();
  if (o.eye === 'infect') for (let k = 0; k < 6; k++) { const px = -80 + hash(k + 70) * 80, py = -190 + hash(k + 80) * 110, r = (3 + hash(k + 90) * 5) * (1 + 0.1 * Math.sin(t * 4 + k)); glow(px, py, r * 3, '255,140,40', 0.55); c.fillStyle = INK; c.beginPath(); c.arc(px, py, r + 3, 0, 7); c.fill(); c.fillStyle = '#ff9a3a'; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); c.fillStyle = '#ffe6b0'; c.beginPath(); c.arc(px - r * 0.3, py - r * 0.3, r * 0.3, 0, 7); c.fill(); }
  c.fillStyle = INK; c.beginPath(); c.ellipse(28, -180, 42, 48, 0.3, 0, 7); c.fill(); g = c.createRadialGradient(18, -196, 4, 28, -180, 48); g.addColorStop(0, shadeC(col, 0.3)); g.addColorStop(1, shadeC(col, -0.35)); c.fillStyle = g; c.beginPath(); c.ellipse(28, -180, 35, 41, 0.3, 0, 7); c.fill();
  if (o.cloak) { c.fillStyle = INK; c.beginPath(); c.moveTo(-4, -222); c.quadraticCurveTo(-70, -150, -84, -60); for (let k = 0; k < 5; k++) c.lineTo(-84 + k * 22, -60 + (k % 2 ? -14 : 4)); c.quadraticCurveTo(50, -150, 62, -212); c.fill();
    const cg = c.createLinearGradient(-80, 0, 60, 0); cg.addColorStop(0, shadeC(o.cloak, 0.25)); cg.addColorStop(1, shadeC(o.cloak, -0.4)); c.fillStyle = cg; c.beginPath(); c.moveTo(0, -214); c.quadraticCurveTo(-62, -150, -76, -66); for (let k = 0; k < 5; k++) c.lineTo(-76 + k * 20, -66 + (k % 2 ? -12 : 2)); c.quadraticCurveTo(44, -150, 54, -206); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; for (const fx of [-40, -10]) { c.beginPath(); c.moveTo(fx + 30, -200); c.quadraticCurveTo(fx, -140, fx - 10, -80); c.stroke(); } c.fillStyle = '#d8b860'; c.beginPath(); c.arc(30, -206, 7, 0, 7); c.fill(); }
  for (let k = 0; k < 3; k++) leg(4 + k * 24, -128, k + 0.5, false);
  const hx = 58, hy = -252 + sl * 38;
  for (const sx of [-1, 1]) { const tx = hx + sx * 14, ty = hy - 36, mx = hx + sx * 34, my = hy - 115, ex = hx + 34 + sx * 44, ey = hy - 138 + Math.sin(t * 2 + sx) * 8;
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    c.fillStyle = INK; for (let k = 1; k < 6; k++) { const q = k / 6, qx = (1 - q) * (1 - q) * tx + 2 * (1 - q) * q * mx + q * q * ex, qy = (1 - q) * (1 - q) * ty + 2 * (1 - q) * q * my + q * q * ey; c.beginPath(); c.arc(qx, qy, 4.5, 0, 7); c.fill(); }
    c.beginPath(); c.ellipse(ex, ey, 9, 13, sx * 0.5, 0, 7); c.fill(); }
  if (o.horn) { c.fillStyle = INK; c.beginPath(); c.moveTo(hx - 14, hy - 38); c.quadraticCurveTo(hx + 6, hy - 130, hx + 56, hy - 140); c.quadraticCurveTo(hx + 22, hy - 94, hx + 22, hy - 40); c.fill(); c.fillStyle = shadeC(col, 0.2); c.beginPath(); c.moveTo(hx - 6, hy - 42); c.quadraticCurveTo(hx + 10, hy - 120, hx + 46, hy - 132); c.quadraticCurveTo(hx + 16, hy - 92, hx + 14, hy - 42); c.fill(); }
  c.fillStyle = INK; c.beginPath(); c.arc(hx, hy, 51, 0, 7); c.fill(); g = c.createRadialGradient(hx - 16, hy - 20, 4, hx, hy, 48); g.addColorStop(0, shadeC(col, 0.5)); g.addColorStop(1, shadeC(col, -0.3)); c.fillStyle = g; c.beginPath(); c.arc(hx, hy, 44, 0, 7); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 3; c.beginPath(); c.arc(hx, hy + 6, 34, 0.3, Math.PI - 0.3); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx + 30, hy + 26); c.quadraticCurveTo(hx + 58, hy + 38, hx + 46, hy + 58); c.moveTo(hx + 14, hy + 36); c.quadraticCurveTo(hx + 34, hy + 58, hx + 18, hy + 70); c.stroke();
  const E = o.eye || 'calm';
  for (const ex of [hx - 6, hx + 26]) { if (E === 'infect') { glow(ex, hy - 4, 80, '255,140,40', 0.8); c.fillStyle = INK; c.beginPath(); c.ellipse(ex, hy - 4, 15, 19, 0, 0, 7); c.fill(); c.fillStyle = '#ff9a3a'; c.beginPath(); c.ellipse(ex, hy - 4, 12, 16, 0, 0, 7); c.fill(); c.fillStyle = '#fff2c0'; c.beginPath(); c.arc(ex - 2, hy - 8, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(255,140,40,.85)'; c.beginPath(); c.ellipse(ex, hy + 22 + 6 * Math.sin(t * 2 + ex), 3, 9, 0, 0, 7); c.fill(); }
    else { c.fillStyle = INK; c.beginPath(); c.ellipse(ex, hy - 4, 11, 15, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + 3, hy - 10, 4.5, 0, 7); c.fill(); c.beginPath(); c.arc(ex - 3, hy + 3, 2, 0, 7); c.fill(); } }
  c.restore(); c.restore();
}
// ---------- vagabond : cape à plis, ourlet déchiré, écharpe au vent, sacoche, lanterne ouvragée ----------
function wanderer(x, y, t, o = {}) {
  layer(1, 1); const s = o.s || 1, cl = o.cloak || '#2c3c5e';
  c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(x, y + 4, 120 * s, 18 * s, 0, 0, 7); c.fill();
  c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
  const ph = o.walk ?? 0, mv = o.walk !== undefined ? 1 : 0; c.translate(0, -Math.abs(Math.sin(ph)) * 5 * mv);
  const scarf = (ins, col) => { c.fillStyle = col; c.beginPath(); for (let k = 0; k <= 10; k++) { const q = k / 10; const px = -30 - q * 210, py = -200 + q * 40 + Math.sin(t * 3 - q * 5) * 20 * q + ins; k ? c.lineTo(px, py) : c.moveTo(px, py); } for (let k = 10; k >= 0; k--) { const q = k / 10; c.lineTo(-30 - q * 210, -172 + q * 40 + Math.sin(t * 3 - q * 5) * 20 * q - q * 8 - ins); } c.fill(); };
  scarf(-6, INK); scarf(0, o.scarf || '#9a2e2e');
  c.fillStyle = INK; c.beginPath(); c.ellipse(-28, -4, 24, 12, 0, 0, 7); c.ellipse(32, -4, 24, 12, 0, 0, 7); c.fill();
  const capeP = (ins) => { c.beginPath(); c.moveTo(-40 + ins, -192); c.quadraticCurveTo(-98 + ins, -110, -94 + ins, -16); for (let k = 0; k <= 10; k++) c.lineTo(-94 + ins + k * (188 - 2 * ins) / 10, -16 + (k % 2 ? -24 : 6) - ins * 0.3); c.quadraticCurveTo(98 - ins, -110, 44 - ins, -192); c.closePath(); };
  c.fillStyle = INK; capeP(-9); c.fill();
  let g = c.createLinearGradient(-94, 0, 94, 0); g.addColorStop(0, shadeC(cl, 0.28)); g.addColorStop(0.55, cl); g.addColorStop(1, shadeC(cl, -0.6)); c.fillStyle = g; capeP(0); c.fill();
  c.save(); capeP(0); c.clip(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 6; c.lineCap = 'round'; for (const fx of [-60, -26, 12, 48, 76]) { c.beginPath(); c.moveTo(fx * 0.4, -182); c.quadraticCurveTo(fx * 0.9 + Math.sin(t * 1.2 + fx) * 5, -100, fx, -20); c.stroke(); }
  c.strokeStyle = 'rgba(255,255,255,.08)'; c.lineWidth = 10; for (const fx of [-44, -6, 30]) { c.beginPath(); c.moveTo(fx * 0.4 + 6, -182); c.quadraticCurveTo(fx * 0.9 + 6, -100, fx + 8, -20); c.stroke(); }
  c.strokeStyle = 'rgba(255,210,140,.4)'; c.lineWidth = 8; c.beginPath(); c.moveTo(48, -190); c.quadraticCurveTo(98, -110, 92, -20); c.stroke(); c.restore();
  c.fillStyle = INK; c.fillRect(-84, -104, 172, 18); c.fillStyle = '#6a4a2a'; c.fillRect(-82, -101, 168, 12); c.fillStyle = '#c8a060'; c.fillRect(-6, -104, 16, 18); c.fillStyle = INK; c.fillRect(-1, -100, 6, 10);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-76, -96, 48, 52, 9); c.fill(); c.fillStyle = '#7a5a34'; c.beginPath(); c.roundRect(-72, -92, 40, 44, 7); c.fill(); c.fillStyle = '#5a3e22'; c.beginPath(); c.roundRect(-72, -92, 40, 16, 7); c.fill(); c.fillStyle = '#c8a060'; c.beginPath(); c.arc(-52, -78, 4, 0, 7); c.fill();
  const lx = 128 + Math.sin(t * 1.3) * 4, ly = -330 + Math.sin(t * 2.1) * 6, sx0 = 46, sy0 = 12;
  c.strokeStyle = INK; c.lineWidth = 17; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx0, sy0); c.lineTo(lx - 16, ly - 44); c.stroke(); c.strokeStyle = '#5e3e24'; c.lineWidth = 8; c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3; for (let k = 0; k < 6; k++) { const q = 0.3 + k * 0.045, px = sx0 + (lx - 16 - sx0) * q, py = sy0 + (ly - 44 - sy0) * q; c.beginPath(); c.moveTo(px - 9, py - 1); c.lineTo(px + 9, py + 5); c.stroke(); }
  const hpx = sx0 + (lx - 16 - sx0) * 0.5, hpy = sy0 + (ly - 44 - sy0) * 0.5; c.fillStyle = INK; c.beginPath(); c.ellipse(hpx, hpy, 17, 14, 0.4, 0, 7); c.fill(); c.fillStyle = shadeC(cl, -0.2); c.beginPath(); c.ellipse(hpx, hpy, 11, 9, 0.4, 0, 7); c.fill();
  const fl = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 29);
  glow(lx, ly + 44, 380 * fl, '255,210,130', 0.38);
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(lx - 16, ly - 44); c.quadraticCurveTo(lx, ly - 54, lx, ly - 16); c.stroke(); c.beginPath(); c.arc(lx, ly - 12, 9, 0, 7); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.moveTo(lx - 32, ly + 6); c.lineTo(lx + 32, ly + 6); c.lineTo(lx + 18, ly - 10); c.lineTo(lx - 18, ly - 10); c.fill();
  c.beginPath(); c.roundRect(lx - 27, ly + 4, 54, 86, 8); c.fill(); c.fillRect(lx - 32, ly + 86, 64, 12);
  g = c.createRadialGradient(lx, ly + 52, 2, lx, ly + 48, 42); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.5, '#ffd890'); g.addColorStop(1, '#c87a2a'); c.fillStyle = g; c.beginPath(); c.roundRect(lx - 20, ly + 11, 40, 72, 6); c.fill();
  c.fillStyle = '#fff8e0'; c.beginPath(); c.moveTo(lx, ly + 28 - 10 * fl); c.quadraticCurveTo(lx + 11, ly + 54, lx, ly + 64); c.quadraticCurveTo(lx - 11, ly + 54, lx, ly + 28 - 10 * fl); c.fill();
  c.fillStyle = INK; for (const bx of [-7, 7]) c.fillRect(lx + bx - 2, ly + 11, 4, 72); c.fillRect(lx - 20, ly + 44, 40, 3);
  const hood = (ins) => { c.beginPath(); c.moveTo(-68 + ins, -158); c.quadraticCurveTo(-74 + ins, -300, 0, -346 + ins); c.quadraticCurveTo(34, -356 + ins, 44, -392 + ins * 1.3); c.quadraticCurveTo(74, -322, 76 - ins, -158); c.closePath(); };
  c.fillStyle = INK; hood(-9); c.fill(); g = c.createLinearGradient(-74, 0, 76, 0); g.addColorStop(0, shadeC(cl, 0.32)); g.addColorStop(0.6, cl); g.addColorStop(1, shadeC(cl, -0.55)); c.fillStyle = g; hood(0); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-52, -180); c.quadraticCurveTo(-58, -282, 0, -324); c.stroke(); c.strokeStyle = 'rgba(255,210,140,.35)'; c.lineWidth = 6; c.beginPath(); c.moveTo(58, -170); c.quadraticCurveTo(70, -280, 42, -370); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.ellipse(10, -226, 50, 52, 0, 0, 7); c.fill(); c.fillStyle = '#04060a'; c.beginPath(); c.ellipse(10, -226, 44, 46, 0, 0, 7); c.fill();
  const blink = (t * 0.31 % 1) < 0.03 ? 0.15 : 1;
  for (const ex of [-6, 24]) { glow(ex, -228, 38, '210,230,255', 0.75); c.fillStyle = '#eaf3ff'; c.beginPath(); c.ellipse(ex, -228, 7, 9 * blink, 0, 0, 7); c.fill(); }
  c.restore();
}
// ---------- roi pâle (générique) : cape, robe brodée, 4 bras, sceptre, couronne à gemmes, halo ----------
function king(x, y, t, o = {}) {
  layer(1, 1); const s = o.s || 1; c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.translate(0, -660); c.rotate(t * 0.08); for (let k = 0; k < 40; k++) { c.fillStyle = k % 2 ? 'rgba(230,240,255,.06)' : 'rgba(230,240,255,.12)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1100, k / 40 * 6.283, (k + 0.5) / 40 * 6.283); c.fill(); } c.restore();
  glow(0, -660, 560, '235,242,255', 0.5 * (o.halo ?? 1)); c.strokeStyle = 'rgba(235,242,255,.45)'; c.lineWidth = 4; for (const r of [215, 255]) { c.beginPath(); c.arc(0, -660, r, 0, 7); c.stroke(); } for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283 + t * 0.2; c.fillStyle = 'rgba(235,242,255,.6)'; c.beginPath(); c.arc(Math.cos(a) * 235, -660 + Math.sin(a) * 235, 4, 0, 7); c.fill(); }
  const cape = (ins) => { c.beginPath(); c.moveTo(-120 + ins, -560); c.quadraticCurveTo(-310 + ins, -300, -290 + ins, 0); c.lineTo(290 - ins, 0); c.quadraticCurveTo(310 - ins, -300, 120 - ins, -560); c.closePath(); };
  c.fillStyle = INK; cape(-11); c.fill(); let g = c.createLinearGradient(-290, 0, 290, 0); g.addColorStop(0, '#5a6278'); g.addColorStop(0.45, '#9098ae'); g.addColorStop(1, '#262b3a'); c.fillStyle = g; cape(0); c.fill();
  c.save(); cape(0); c.clip(); c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 7; for (const fx of [-240, -175, -110, 110, 175, 240]) { c.beginPath(); c.moveTo(fx * 0.45, -540); c.quadraticCurveTo(fx * 0.9, -300, fx, -10); c.stroke(); } c.fillStyle = '#d8b860'; c.fillRect(-300, -30, 600, 14); c.restore();
  const robe = () => { c.beginPath(); c.moveTo(-90, -560); c.quadraticCurveTo(-175, -300, -165, 0); c.lineTo(165, 0); c.quadraticCurveTo(175, -300, 90, -560); c.closePath(); };
  c.lineWidth = 14; c.strokeStyle = INK; robe(); c.stroke(); g = c.createLinearGradient(-165, 0, 165, 0); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#dfe4ef'); g.addColorStop(1, '#a8b0c4'); c.fillStyle = g; robe(); c.fill();
  c.save(); robe(); c.clip(); c.strokeStyle = 'rgba(60,70,100,.18)'; c.lineWidth = 5; for (const fx of [-110, -60, 60, 110]) { c.beginPath(); c.moveTo(fx * 0.5, -540); c.lineTo(fx * 1.2, 0); c.stroke(); }
  c.fillStyle = '#d8b860'; c.fillRect(-16, -545, 32, 545); c.fillStyle = INK; for (let yy = -520; yy < -20; yy += 46) { c.beginPath(); c.moveTo(0, yy); c.lineTo(12, yy + 20); c.lineTo(0, yy + 40); c.lineTo(-12, yy + 20); c.fill(); c.fillStyle = '#7ab4ff'; c.beginPath(); c.arc(0, yy + 20, 4, 0, 7); c.fill(); c.fillStyle = INK; }
  c.fillStyle = '#d8b860'; c.fillRect(-170, -48, 340, 30); c.fillStyle = INK; for (let xx = -160; xx < 170; xx += 28) { c.beginPath(); c.moveTo(xx, -33); c.lineTo(xx + 8, -42); c.lineTo(xx + 16, -33); c.lineTo(xx + 8, -24); c.fill(); } c.restore();
  const arm = (pts, w = 14) => { c.lineCap = c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = w + 9; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); c.strokeStyle = '#e8ecf6'; c.lineWidth = w; c.stroke(); const e = pts[pts.length - 1]; c.fillStyle = INK; c.beginPath(); c.arc(e[0], e[1], 13, 0, 7); c.fill(); c.fillStyle = '#f4f6fb'; c.beginPath(); c.arc(e[0], e[1], 8, 0, 7); c.fill(); };
  arm([[-90, -500], [-145, -390], [-42, -335]]); arm([[90, -500], [145, -390], [42, -335]]);
  c.strokeStyle = INK; c.lineWidth = 20; c.beginPath(); c.moveTo(232, -720); c.lineTo(232, 0); c.stroke(); c.strokeStyle = '#d8b860'; c.lineWidth = 9; c.stroke(); c.fillStyle = INK; for (const yy of [-600, -400]) c.fillRect(220, yy, 24, 10);
  glow(232, -745, 170, '235,242,255', 0.75); c.fillStyle = INK; c.beginPath(); c.moveTo(232, -820); c.lineTo(262, -745); c.lineTo(232, -700); c.lineTo(202, -745); c.closePath(); c.fill(); c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(232, -808); c.lineTo(252, -745); c.lineTo(232, -712); c.lineTo(212, -745); c.closePath(); c.fill();
  arm([[110, -470], [200, -420], [232, -360]]); arm([[-110, -470], [-200, -420], [-210, -350]]);
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, -560, 145, 42, 0, 0, 7); c.fill(); c.fillStyle = '#b8c0d4'; c.beginPath(); c.ellipse(0, -563, 132, 31, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let k = -5; k <= 5; k++) { c.beginPath(); c.moveTo(k * 22, -590); c.lineTo(k * 24, -536); c.stroke(); }
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, -650, 92, 100, 0, 0, 7); c.fill(); g = c.createRadialGradient(-30, -690, 10, 0, -650, 100); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#c0c7d8'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -650, 82, 90, 0, 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.roundRect(-110, -742, 220, 48, 10); c.fill(); c.fillStyle = '#e6c870'; c.beginPath(); c.roundRect(-102, -736, 204, 36, 8); c.fill(); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-102, -712, 204, 12);
  for (let i = 0; i < 7; i++) { const xx = -90 + i * 30, hh = i % 2 ? 58 : 112 - Math.abs(i - 3) * 14; c.fillStyle = INK; c.beginPath(); c.moveTo(xx - 19, -732); c.lineTo(xx, -732 - hh - 9); c.lineTo(xx + 19, -732); c.fill(); c.fillStyle = '#e6c870'; c.beginPath(); c.moveTo(xx - 11, -736); c.lineTo(xx, -732 - hh); c.lineTo(xx + 11, -736); c.fill(); c.fillStyle = i % 2 ? '#7ab4ff' : '#ffffff'; glow(xx, -732 - hh, 18, '255,255,255', 0.6); c.beginPath(); c.arc(xx, -732 - hh, 6, 0, 7); c.fill(); }
  c.fillStyle = INK; c.beginPath(); c.arc(0, -718, 12, 0, 7); c.fill(); c.fillStyle = '#d04050'; c.beginPath(); c.arc(0, -718, 9, 0, 7); c.fill(); c.fillStyle = '#4a8ad0'; for (const xx of [-60, 60]) { c.beginPath(); c.arc(xx, -718, 7, 0, 7); c.fill(); }
  c.fillStyle = INK; for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(sx * 32, -648, 20, o.shut ? 5 : 28, sx * 0.2, 0, 7); c.fill(); if (!o.shut) { c.fillStyle = '#fff'; c.beginPath(); c.arc(sx * 32 + 5, -662, 5, 0, 7); c.fill(); c.fillStyle = INK; } }
  c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-16, -592); c.quadraticCurveTo(0, -586, 16, -592); c.stroke();
  c.restore();
}
function hall(t) { // salle du trône : vitrail en rosace + piliers cannelés
  layer(0.7, 1); const cx = 0, cy = -900, R = 420;
  glow(cx, cy, R * 1.8, '190,215,255', 0.35); c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, R + 24, 0, 7); c.fill();
  for (let k = 0; k < 12; k++) { const a0 = k / 12 * 6.283, a1 = (k + 1) / 12 * 6.283; c.fillStyle = k % 3 === 0 ? '#9ac4ff' : k % 3 === 1 ? '#d8e6ff' : '#6a8ad0'; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R, a0 + 0.02, a1 - 0.02); c.closePath(); c.fill(); }
  c.fillStyle = INK; c.beginPath(); c.arc(cx, cy, R * 0.45, 0, 7); c.fill(); c.fillStyle = '#eef4ff'; c.beginPath(); c.arc(cx, cy, R * 0.38, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 10; for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283; c.beginPath(); c.moveTo(cx + Math.cos(a) * R * 0.45, cy + Math.sin(a) * R * 0.45); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); } c.lineWidth = 8; c.beginPath(); c.arc(cx, cy, R * 0.72, 0, 7); c.stroke();
  for (const px of [-640, 640]) { c.fillStyle = INK; c.fillRect(px - 95, -1900, 190, 1900); const g = c.createLinearGradient(px - 85, 0, px + 85, 0); g.addColorStop(0, '#3a4660'); g.addColorStop(0.4, '#5a6888'); g.addColorStop(1, '#141a28'); c.fillStyle = g; c.fillRect(px - 82, -1900, 164, 1880); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 6; for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(px + k * 30, -1900); c.lineTo(px + k * 30, -40); c.stroke(); } c.fillStyle = INK; c.fillRect(px - 120, -60, 240, 60); c.fillRect(px - 110, -1260, 220, 50); }
  fog(t, '170,195,240', 0.7, 0.08);
}
// ---------- déesse papillon de nuit : ailes à nervures, ocelles, collerette, antennes plumeuses ----------
function goddess(x, y, t, o = {}) {
  layer(1, 1); const s = o.s || 1, a = o.a ?? 1, fade = o.fade || 0, A = a * (1 - fade); c.save(); c.translate(x, y); c.scale(s, s);
  c.save(); c.rotate(t * 0.15); c.globalAlpha = A; for (let k = 0; k < 30; k++) { c.fillStyle = k % 2 ? 'rgba(255,210,120,.16)' : 'rgba(255,240,190,.08)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1500, k / 30 * 6.283, (k + 0.5) / 30 * 6.283); c.fill(); } c.restore();
  glow(0, 0, 1000, '255,200,110', 0.5 * A);
  const flap = Math.sin(t * 2.2) * 0.05; c.globalAlpha = A;
  const fw = () => { c.beginPath(); c.moveTo(20, -70); c.bezierCurveTo(120, -400, 440, -500, 580, -370); c.bezierCurveTo(630, -250, 540, -80, 30, 6); c.closePath(); };
  const hw = () => { c.beginPath(); c.moveTo(20, 0); c.bezierCurveTo(290, 30, 460, 200, 395, 370); c.bezierCurveTo(310, 470, 120, 370, 20, 120); c.closePath(); };
  for (const sx of [-1, 1]) { c.save(); c.scale(sx, 1); c.rotate(-flap);
    for (const [path, inner, a0] of [[hw, '#f0a050', -0.15], [fw, '#ffc870', -1.45]]) {
      c.lineWidth = 18; c.strokeStyle = INK; path(); c.stroke();
      const g = c.createRadialGradient(60, 0, 20, 220, -40, 620); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.45, inner); g.addColorStop(1, '#a8440f'); c.fillStyle = g; path(); c.fill();
      c.save(); path(); c.clip(); c.strokeStyle = 'rgba(80,25,8,.55)'; c.lineWidth = 46; path(); c.stroke();
      c.strokeStyle = 'rgba(255,235,190,.8)'; c.lineWidth = 4; c.setLineDash([2, 22]); c.lineCap = 'round'; c.lineWidth = 10; path(); c.stroke(); c.setLineDash([]);
      c.strokeStyle = 'rgba(110,45,12,.6)'; c.lineWidth = 5; for (let k = 0; k < 10; k++) { const an = a0 + k * 0.16; c.beginPath(); c.moveTo(24, -20); c.quadraticCurveTo(Math.cos(an) * 260 + 40, Math.sin(an) * 260, Math.cos(an) * 660, Math.sin(an) * 660); c.stroke(); if (k % 2) { c.lineWidth = 2.5; c.beginPath(); c.moveTo(Math.cos(an) * 300, Math.sin(an) * 300); c.lineTo(Math.cos(an + 0.08) * 420, Math.sin(an + 0.08) * 420); c.stroke(); c.lineWidth = 5; } }
      c.restore(); }
    for (const [ex, ey, r] of [[340, -255, 64], [235, 225, 46]]) { c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, r + 9, 0, 7); c.fill(); c.fillStyle = '#fff2c8'; c.beginPath(); c.arc(ex, ey, r, 0, 7); c.fill(); c.fillStyle = '#e07a2a'; c.beginPath(); c.arc(ex, ey, r * 0.66, 0, 7); c.fill(); c.fillStyle = '#7a2a0a'; c.beginPath(); c.arc(ex, ey, r * 0.42, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(ex, ey, r * 0.26, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex - r * 0.12, ey - r * 0.12, r * 0.1, 0, 7); c.fill(); }
    c.restore(); }
  c.fillStyle = INK; c.beginPath(); c.ellipse(0, 80, 54, 225, 0, 0, 7); c.fill(); for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? '#fff0c8' : '#f0c880'; c.beginPath(); c.ellipse(0, -40 + k * 42, 44 - k * 2.5, 26, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.ellipse(-14, -46 + k * 42, 10, 6, 0, 0, 7); c.fill(); }
  c.lineCap = 'round'; for (let k = 0; k < 30; k++) { const an = k / 30 * 6.283, l = 95 + hash(k) * 25; c.strokeStyle = INK; c.lineWidth = 14; c.beginPath(); c.moveTo(Math.cos(an) * 40, -130 + Math.sin(an) * 30); c.lineTo(Math.cos(an) * l, -130 + Math.sin(an) * l * 0.55); c.stroke(); }
  for (let k = 0; k < 30; k++) { const an = k / 30 * 6.283, l = 92 + hash(k) * 25; c.strokeStyle = k % 2 ? '#fffaf0' : '#f4e2c0'; c.lineWidth = 8; c.beginPath(); c.moveTo(Math.cos(an) * 40, -130 + Math.sin(an) * 30); c.lineTo(Math.cos(an) * l, -130 + Math.sin(an) * l * 0.55); c.stroke(); }
  for (const sx of [-1, 1]) { const pts = []; for (let k = 0; k <= 14; k++) { const q = k / 14; pts.push([sx * (20 + q * 190), -250 - q * 240 + q * q * 130 + Math.sin(t * 1.5) * 6 * q]); }
    c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke();
    for (let k = 1; k < 14; k++) { const [px, py] = pts[k], l = 30 * (1 - Math.abs(k - 7) / 9); for (const [cc, w] of [[INK, 7], ['#ffe8b8', 3]]) { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(px, py); c.lineTo(px - sx * l * 0.3, py - l); c.moveTo(px, py); c.lineTo(px + sx * l, py + l * 0.2); c.stroke(); } } }
  c.fillStyle = INK; c.beginPath(); c.arc(0, -205, 66, 0, 7); c.fill(); let g = c.createRadialGradient(-18, -225, 4, 0, -205, 62); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f0d098'); c.fillStyle = g; c.beginPath(); c.arc(0, -205, 56, 0, 7); c.fill();
  for (const sx of [-1, 1]) { glow(sx * 22, -210, 60, '255,250,220', 0.9); c.fillStyle = INK; c.beginPath(); c.ellipse(sx * 22, -210, 16, 22, 0, 0, 7); c.fill(); c.fillStyle = '#fffef4'; c.beginPath(); c.ellipse(sx * 22, -210, 12, 18, 0, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  for (let i = 0; i < 40; i++) { const k = (t * 0.15 + hash(i + 30)) % 1, an = hash(i) * 6.283, d = 200 + k * 700; c.fillStyle = rgba('255,230,160', A * (1 - k)); c.beginPath(); c.arc(Math.cos(an) * d, Math.sin(an) * d * 0.8, 3 + hash(i + 4) * 4, 0, 7); c.fill(); }
  if (fade > 0) { for (let i = 0; i < 220; i++) { const an = hash(i) * 6.283, d = (0.2 + hash(i + 2)) * 720 * fade + hash(i + 9) * 260, px = Math.cos(an) * d, py = Math.sin(an) * d * 0.7 - fade * 320 * hash(i + 4); c.fillStyle = `rgba(255,${180 + hash(i + 1) * 60 | 0},110,${(1 - fade) * 0.9 + 0.1})`; c.beginPath(); c.arc(px, py, 3 + hash(i + 6) * 8, 0, 7); c.fill(); } }
  c.restore(); c.globalAlpha = 1;
}
// ---------- la lumière qui consume : couronne de flammes, halo, reflets d'objectif ----------
function blight(x, y, r, t, a = 1) {
  layer(1, 1); c.save(); c.translate(x, y); c.rotate(t * 0.2); c.globalAlpha = a; for (let i = 0; i < 28; i++) { c.fillStyle = i % 2 ? 'rgba(255,150,50,.3)' : 'rgba(255,220,150,.18)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 3, i / 28 * 6.283, (i + 0.45) / 28 * 6.283); c.fill(); } c.restore(); c.globalAlpha = 1;
  const p = 1 + 0.05 * Math.sin(t * 5); glow(x, y, r * 2.6 * p, '255,140,40', 0.7 * a);
  c.fillStyle = rgba('255,120,30', 0.55 * a); c.beginPath(); for (let k = 0; k <= 72; k++) { const an = k / 72 * 6.283, rr = r * p * (1.18 + 0.1 * Math.sin(an * 9 + t * 4) + 0.06 * Math.sin(an * 17 - t * 6)); k ? c.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : c.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); } c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(x, y, r * p + 10, 0, 7); c.fill(); const g = c.createRadialGradient(x - r * 0.2, y - r * 0.2, 0, x, y, r * p); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.45, '#ffd890'); g.addColorStop(0.85, '#ff9a3a'); g.addColorStop(1, '#d05010'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * p, 0, 7); c.fill();
  c.strokeStyle = rgba('255,250,230', 0.5); c.lineWidth = 6; for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(x, y, r * p * (0.35 + k * 0.2), t * (k + 1) * 0.6, t * (k + 1) * 0.6 + 1.8); c.stroke(); }
  for (let k = 1; k <= 4; k++) { const fx = x + k * 260 * a, fy = y + k * 420 * a; glow(fx, fy, 60 + k * 30, '255,190,110', 0.18 * a); c.strokeStyle = rgba('255,200,120', 0.25 * a); c.lineWidth = 3; c.beginPath(); c.arc(fx, fy, 30 + k * 18, 0, 7); c.stroke(); }
}
function wall(t, k) { // mur de pierre taillée, bas-relief, fissure lumineuse, débris
  layer(1, 1); for (let r = -14; r < 10; r++) { const bh = 110, yy = r * bh, off = (r % 2 ? 0 : 90); for (let xx = -1100 + off; xx < 1100; xx += 180) { c.fillStyle = INK; c.fillRect(xx, yy, 180, bh); const sh = hash(r * 31 + xx); const g = c.createLinearGradient(xx, yy, xx, yy + bh); g.addColorStop(0, shadeC('#4a3a2c', 0.1 + sh * 0.15)); g.addColorStop(1, shadeC('#2a1e16', -0.2)); c.fillStyle = g; c.fillRect(xx + 6, yy + 6, 168, bh - 12); c.fillStyle = 'rgba(255,255,255,.06)'; c.fillRect(xx + 6, yy + 6, 168, 8); c.fillStyle = 'rgba(0,0,0,.2)'; for (let d = 0; d < 4; d++) { c.beginPath(); c.arc(xx + 20 + hash(d + r + xx) * 140, yy + 20 + hash(d * 3 + xx) * 70, 3 + hash(d + xx * 2) * 5, 0, 7); c.fill(); } } }
  c.save(); c.translate(0, -620); c.globalAlpha = 0.7; c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, 240, 0, 7); c.stroke(); c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 200, 0, 7); c.stroke(); c.fillStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.ellipse(0, 30, 50, 90, 0, 0, 7); c.fill(); c.beginPath(); c.arc(0, -90, 40, 0, 7); c.fill(); for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(sx * 30, 0); c.quadraticCurveTo(sx * 160, -120, sx * 170, 60); c.quadraticCurveTo(sx * 100, 40, sx * 30, 40); c.fill(); } c.restore(); c.globalAlpha = 1;
  const pts = [[0, -1300], [-50, -1050], [40, -820], [-30, -600], [50, -380], [-40, -150], [30, 80], [-20, 300], [40, 540], [-10, 800]]; const n = Math.max(2, Math.floor(pts.length * k) + 1);
  c.lineCap = c.lineJoin = 'round'; glow(0, -300, 700 * k, '255,140,40', 0.35 * k);
  for (const [cc, w] of [[INK, 46], ['#ff7a20', 22], ['#ffe0a0', 7]]) { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); pts.slice(0, n).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
  for (let b = 1; b < n - 1; b++) { const [bx, by] = pts[b], dir = b % 2 ? 1 : -1; for (const [cc, w] of [[INK, 20], ['#ff9a3a', 7]]) { c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + dir * 120, by + 60); c.lineTo(bx + dir * 190, by + 40); c.stroke(); } }
  for (let i = 0; i < 26 * k; i++) { const ph = (t * 0.8 + hash(i)) % 1, dx = (hash(i + 4) - 0.5) * 300, sz = 6 + hash(i + 8) * 18; c.fillStyle = '#2a1e16'; c.save(); c.translate(dx, -900 + ph * 1600); c.rotate(t * 3 + i); c.fillRect(-sz / 2, -sz / 2, sz, sz); c.restore(); }
}
function abyss(t, k) { // gouffre : rebords rocheux, lumière pâle d'en haut, vrilles d'ombre, silhouettes qui chutent
  layer(1, 1); const g = c.createRadialGradient(0, 600, 50, 0, 600, 1400); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(10,14,30,0)'); c.fillStyle = g; c.fillRect(-1500, -1500, 3000, 3000);
  c.fillStyle = 'rgba(200,215,255,.06)'; c.beginPath(); c.moveTo(-200, -1500); c.lineTo(200, -1500); c.lineTo(600, 900); c.lineTo(-600, 900); c.fill();
  for (const sx of [-1, 1]) { c.fillStyle = INK; c.beginPath(); c.moveTo(sx * 1400, -1600); for (let i = 0; i <= 14; i++) { const yy = -1600 + i * 200; c.lineTo(sx * (520 - Math.sin(i * 1.3) * 120 - hash(i + (sx > 0 ? 9 : 2)) * 90 + i * 12), yy); } c.lineTo(sx * 1400, 1300); c.fill(); c.strokeStyle = 'rgba(180,200,240,.15)'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 14; i++) { const yy = -1600 + i * 200; const xx = sx * (520 - Math.sin(i * 1.3) * 120 - hash(i + (sx > 0 ? 9 : 2)) * 90 + i * 12); i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke(); }
  c.lineCap = 'round'; for (let v = 0; v < 10; v++) { const bx = -600 + v * 130, len = 500 + hash(v) * 600; c.strokeStyle = 'rgba(20,10,40,.9)'; c.lineWidth = 34 - v % 3 * 8; c.beginPath(); c.moveTo(bx, 1300); for (let s = 1; s <= 8; s++) { const q = s / 8; c.lineTo(bx + Math.sin(t * 1.4 + v + q * 5) * 70 * q, 1300 - len * q); } c.stroke(); }
  const n = Math.floor(25 + 70 * k);
  for (let i = 0; i < n; i++) { const ph = (t * (0.18 + hash(i) * 0.12) + hash(i + 5)) % 1, x = (hash(i + 2) - 0.5) * 1000 * (1 - ph * 0.5), y = -1000 + ph * 1800, s = (1 - ph * 0.6) * (0.55 + hash(i + 8) * 0.4), rot = t * (hash(i + 3) - 0.5) * 3;
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.globalAlpha = 1 - ph * 0.85;
    c.strokeStyle = INK; c.lineWidth = 9; for (const lx of [-20, 20]) { c.beginPath(); c.moveTo(lx, 30); c.lineTo(lx * 1.8, 80 + Math.sin(t * 6 + i) * 10); c.stroke(); c.beginPath(); c.moveTo(lx, -20); c.lineTo(lx * 3, -10 + Math.cos(t * 5 + i) * 14); c.stroke(); }
    c.fillStyle = '#0a0c14'; c.strokeStyle = 'rgba(200,215,240,.3)'; c.lineWidth = 5; c.beginPath(); c.ellipse(0, 0, 40, 52, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -72, 36, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#e8f0ff'; for (const ex of [-12, 12]) { c.beginPath(); c.ellipse(ex, -74, 6, 8, 0, 0, 7); c.fill(); } c.restore(); }
  c.globalAlpha = 1;
}
function ground(y = 0, col = '#0a1020') { layer(1, 1); c.fillStyle = INK; c.fillRect(-3000, y - 6, 6000, 12); c.fillStyle = col; c.fillRect(-3000, y, 6000, 2500); }
function cliff(t) { layer(1, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(-1500, 0); c.lineTo(100, 0); c.lineTo(150, 30); c.lineTo(130, 120); c.lineTo(170, 200); c.lineTo(90, 420); c.lineTo(180, 900); c.lineTo(-1500, 1700); c.fill(); c.strokeStyle = 'rgba(255,190,110,.25)'; c.lineWidth = 5; c.beginPath(); c.moveTo(-1500, 2); c.lineTo(100, 2); c.lineTo(150, 30); c.stroke();
  for (let k = 0; k < 9; k++) { const gx = -1100 + k * 130, gh = 40 + hash(k + 3) * 70; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(gx, 0); c.quadraticCurveTo(gx + Math.sin(t + k) * 12, -gh * 0.6, gx + 10 + Math.sin(t + k) * 18, -gh); c.stroke(); } }
function mist(t, rgb = '180,200,230', a = 0.12) { layer(1, 1); for (let k = 0; k < 8; k++) { const mx = -900 + ((k * 260 + t * 40) % 1800), my = -40 + hash(k) * 60; glow(mx, my, 260, rgb, a); } }
// ---------- plans ----------
let fx, _t = 0;
const SC = (o, fn) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur))); const a = o.a || [0, -300, 1], b = o.b || a; camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 5, rot: o.rot }); bg(o.bg || DEEP); fn(tt, dur, k); fx = { bloom: o.bloom ?? 0.5, vig: o.vig ?? 0.85, tint: o.tint }; };
const DEEP = ['#13213a', '#02040a'], DUSK = ['#3a1c08', '#070302'], BLACK = ['#000', '#000'], PALE = ['#222a42', '#05060c'], GOLD = ['#3e260a', '#080402'], RAIN = ['#141c2a', '#020306'];
const S = [
  // 0 HOOK : la ville engloutie par la lumière
  [0, SC({ a: [0, -520, 0.7], b: [0, -580, 0.85], bg: DUSK, hand: 8 }, (tt) => { blight(0, -1050, 230 + tt * 60, _t, 1); city(_t, PO, { lit: 0.1, infect: 0.9, s: 1.0 }); cavern(_t, PO); motes(_t, 70, '255,150,50', 0.9); })],
  [1.15, SC({ a: [0, -760, 1.05], b: [0, -820, 1.2], bg: DUSK, hand: 12 }, () => { blight(0, -880, 330, _t, 1); city(_t, PO, { lit: 0, infect: 1, s: 1.15 }); motes(_t, 90, '255,160,60', 1); })],
  // 1 Hallownest à son apogée
  [P(1), SC({ a: [0, -300, 0.6], b: [80, -340, 0.68], bg: DEEP }, () => { city(_t, PD, { lit: 0.85 }); cavern(_t, PD); shafts(_t, '170,210,255', 0.07); motes(_t, 36, '170,210,255', 0.6); })],
  [WT(1, 'HALLOWNEST'), SC({ a: [-60, -460, 0.7], b: [-20, -480, 0.78], bg: DEEP }, () => { city(_t, PD, { lit: 0.9 }); cavern(_t, PD); shafts(_t, '170,210,255', 0.07); motes(_t, 36, '170,210,255', 0.6); tl('HALLOWNEST', 0, -1180, '#8ac8ff', 120); tl('LE ROYAUME SOUTERRAIN', 0, -1070, '#e8eef8', 54); })],
  [WT(1, 'UN'), SC({ a: [0, -330, 0.92], b: [60, -330, 0.98], bg: DEEP }, () => { city(_t, PD, { lit: 0.9, s: 0.8 }); street(PD); lamppost(-640, _t, PD); lamppost(560, _t, PD);
      bug(-400, 0, _t, { s: 1.05, walk: _t * 4, col: '#5a6a80', cloak: '#3a4a7a' }); bug(-90, 0, _t, { s: 1.3, col: '#7a5a8a', horn: 1 }); bug(230, 0, _t, { s: 0.95, dir: -1, col: '#4a7a6a', walk: _t * 5 }); bug(460, 0, _t, { s: 1.2, dir: -1, col: '#8a6a4a', cloak: '#6a2a2a' }); motes(_t, 24, '170,210,255', 0.5); })],
  // 2 rues vides sous la pluie, puis l'infecté
  [P(2), SC({ a: [0, -340, 0.85], b: [-40, -350, 0.92], bg: RAIN, tint: 'rgba(10,20,40,.2)' }, () => { city(_t, PR, { lit: 0.04, s: 0.9 }); street(PR); lamppost(-420, _t, PR, 0); lamppost(380, _t, PR, 0.35 + 0.35 * (Math.sin(_t * 23) > 0.6 ? 0 : 1)); layer(1, 1); c.save(); c.translate(80, -10); c.rotate(1.3); c.fillStyle = INK; c.beginPath(); c.roundRect(-30, -40, 60, 86, 8); c.fill(); c.fillStyle = '#1a2232'; c.fillRect(-20, -30, 40, 66); c.restore(); rain(_t, 0.45); tl('VIDE', 0, -1020, '#b0b8c8', 110); })],
  [WT(2, 'ET'), SC({ a: [0, -380, 1.4], b: [0, -400, 1.55], bg: ['#1a0e06', '#030201'], hand: 7 }, () => { city(_t, PO, { lit: 0, infect: 0.7, s: 0.9 }); street(PO); bug(-10, 0, _t, { s: 1.85, eye: 'infect', walk: _t * 1.6, slump: 0.6 + 0.1 * Math.sin(_t * 2), col: '#4e4e58' }); motes(_t, 60, '255,150,50', 0.9); rain(_t, 0.22); })],
  // 3 ce que personne ne remarque
  [P(3), SC({ a: [0, -320, 1.0], b: [0, -320, 1.1], bg: BLACK, vig: 0.95 }, () => { ground(0, '#06080e'); mist(_t); wanderer(0, 0, _t, { s: 1.55 }); tl('CE QUE PERSONNE', 0, -880, '#ffd24a', 84); tl('NE REMARQUE PAS', 0, -770, '#fff', 84); })],
  // 4 pas un accident
  [P(4), SC({ a: [0, -260, 0.82], b: [0, -260, 0.98], bg: DUSK, hand: 9, vig: 0.9 }, (tt) => { wall(_t, clamp(tt / 0.9)); tl('PAS UN', 0, -760, '#fff', 110, -0.04); tl('ACCIDENT', 0, -620, '#ff4a3a', 140, -0.04); })],
  // 5 un roi a menti / une déesse effacée
  [P(5), SC({ a: [0, -600, 0.92], b: [0, -640, 1.04], bg: PALE }, (tt) => { hall(_t); ground(0, '#0a0e18'); layer(1, 1); c.fillStyle = INK; c.fillRect(-520, -60, 1040, 60); c.fillRect(-420, -110, 840, 50); king(0, -110, _t, { s: 1.0, shut: tt > 0.6 }); tl('UN ROI A MENTI', 0, -1160, '#e8eef8', 90); })],
  [WT(5, 'UNE'), SC({ a: [0, -220, 0.78], b: [0, -260, 0.92], bg: GOLD }, (tt, dur) => { goddess(0, -200, _t, { s: 1.0, fade: clamp((tt - 0.6) / (dur - 0.6)) }); tl('UNE DÉESSE', 0, -980, '#ffd27a', 100); tl('EFFACÉE', 0, -850, '#ff9a3a', 120); })],
  // 6 des milliers d'enfants sacrifiés
  [P(6), SC({ a: [0, -200, 1.0], b: [0, -150, 1.12], bg: ['#070914', '#000'], vig: 0.95, hand: 4 }, (tt, dur) => { abyss(_t, clamp(tt / dur)); tl('DES MILLIERS', 0, -600, '#ff4a3a', 110); tl("D'ENFANTS", 0, -470, '#fff', 110); })],
  // 7 je te raconte tout
  [P(7), SC({ a: [-200, -440, 0.6], b: [-120, -480, 0.7], bg: DEEP }, () => { city(_t, PD, { lit: 0.3, infect: 0.4, s: 0.9, x: 520 }); cavern(_t, PD); cliff(_t); wanderer(-60, 0, _t, { s: 1.25 }); motes(_t, 44, '255,170,80', 0.6); tl('LE LORE DE', 0, -1260, '#fff', 84); tl('HOLLOW KNIGHT', 0, -1130, '#8ac8ff', 116); })],
  [WT(7, 'DEPUIS'), SC({ a: [0, -300, 1.0], b: [0, -300, 1.1], bg: BLACK }, () => { goddess(0, -150, _t, { s: 0.55, a: 0.55 }); tl('DEPUIS', 0, -820, '#fff', 90); tl('LE TOUT DÉBUT', 0, -690, '#ffd24a', 110); })],
  // 8 tu ne verras plus jamais ce jeu pareil
  [P(8), SC({ a: [0, -560, 1.4], b: [0, -620, 1.6], bg: ['#160a04', '#000'], hand: 6 }, () => { blight(0, -1150, 160, _t, 0.6); ground(0, '#0a0604'); mist(_t, '255,160,80', 0.1); wanderer(0, 0, _t, { s: 1.8, dir: -1 }); motes(_t, 70, '255,150,50', 0.9); })],
];
const PUNCH = [0.15, 1.15, P(1), WT(1, 'HALLOWNEST'), WT(2, 'ET'), P(4), P(4) + 0.9, P(5), WT(5, 'UNE'), P(6), P(7), P(8)];
function renderAt(t) {
  _t = t; fx = {}; shots(t, S);
  post(t, Object.assign({ dark: 0 }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  const hk = $('hook'); if (t < P(1) + 0.1) { hk.innerHTML = '<small>HOLLOW KNIGHT · LE LORE</small>DÉTRUIT PAR<br>UNE <span style="color:#ff9a3a">LUMIÈRE</span>'; hk.style.opacity = t < P(1) - 0.2 ? 1 : clamp((P(1) + 0.1 - t) / 0.3); hk.style.transform = `scale(${1 + 0.14 * Math.exp(-Math.max(0, t - 0.15) * 8) * (t >= 0.15 ? 1 : 0)})`; } else hk.style.opacity = 0;
  const e0 = WT(8, 'TU'), end = t >= e0 ? clamp((t - e0) / 0.5) : 0;
  $('red').style.opacity = 0; $('black').style.opacity = clamp((t - (END - 0.35)) / 0.35);
  $('flash').style.opacity = (t >= 0.15 && t < 0.3 ? 0.5 * (1 - (t - 0.15) / 0.15) : 0) + (t >= P(4) + 0.9 && t < P(4) + 1.02 ? 0.5 : 0);
  $('end').style.opacity = end; if (end) { screen(); c.fillStyle = `rgba(0,0,0,${0.45 * end})`; c.fillRect(0, 0, W, H); }
  captions(t);
  return true;
}
await boot(renderAt);
