import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('blackhole_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(['REALLY', 'BLACK', 'HOLE', 'HORIZON', 'ESCAPE', 'FREEZE', 'GRAVITY', 'STRETCH', 'SPAGHETTIFICATION', 'TEARS', 'SINGULARITY', 'BREAKS', 'FALL', 'NOTHING', 'NEVER']), { 0: '#ffd24a' });
const COL = { col: '#e9f0f7', back: '#8795a6' };
const FRI = { col: '#9fd0ff', back: '#4a6a8a' };

// ---------- ciel étoilé avec lentille gravitationnelle ----------
function space(t, o = {}) {
  screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, o.inside ? '#000000' : '#01030a'); g.addColorStop(1, o.inside ? '#02030a' : '#050818'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const b = o.bh; let bx = 0, by = 0, Rs = 0;
  if (b) { bx = W / 2 + (b.x - cam.x) * cam.z; by = H / 2 + (b.y - cam.y) * cam.z; Rs = b.R * cam.z; }
  for (let i = 0; i < 300; i++) {
    let x = hash(i) * W, y = hash(i + 50) * H; const a = (0.25 + 0.75 * hash(i + 3)) * (0.7 + 0.3 * Math.sin(t * 2 + i));
    let ex = 0;
    if (b) { const dx = x - bx, dy = y - by, r = Math.hypot(dx, dy) || 1; if (r < Rs * 1.08) continue; const r2 = r + (Rs * Rs * 1.5) / r; x = bx + dx / r * r2; y = by + dy / r * r2; ex = clamp((r2 - r) / 60, 0, 2); }
    if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
    c.globalAlpha = a; c.fillStyle = o.inside ? '#9fb8ff' : '#e6eeff'; const s = hash(i + 9) > 0.93 ? 4 : 2; c.fillRect(x, y, s + ex * 2, s);
  }
  c.globalAlpha = 1;
}

// ---------- trou noir : disque d'accrétion, anneau de photons ----------
function bh(x, y, R, t, o = {}) {
  layer(1, 1); c.save(); c.translate(x, y); c.rotate(o.tilt ?? -0.28); const inc = o.inc ?? 0.2, A = o.a ?? 1;
  glow(0, 0, R * 3.6, '255,120,30', 0.22 * A);
  const ring = (r0, r1, n, front, a0) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), r = lerp(r0, r1, k); const col = k < .22 ? '255,248,220' : k < .5 ? '255,196,100' : '228,98,28'; c.strokeStyle = `rgba(${col},${a0 * (1 - k * 0.8) * A})`; c.lineWidth = (r1 - r0) / n * 1.7 + 1; c.beginPath(); c.ellipse(0, 0, r, r * inc, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); c.stroke(); } };
  const streaks = (front) => { c.setLineDash([R * 0.22, R * 0.5]); for (let j = 0; j < 4; j++) { const r = R * (1.5 + j * 0.45); c.lineDashOffset = -t * R * (1.1 - j * 0.18) * 0.5 * (front ? 1 : 1); c.strokeStyle = `rgba(255,255,235,${0.35 * A})`; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, r, r * inc, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); c.stroke(); } c.setLineDash([]); };
  ring(R * 1.28, R * 3.4, 26, false, 0.85); streaks(false);
  // halo : l'arrière du disque courbé au-dessus et au-dessous du trou
  for (let i = 0; i < 16; i++) { const k = i / 15, r = lerp(R * 1.02, R * 1.55, k); c.strokeStyle = `rgba(${k < 0.3 ? '255,240,200' : '255,170,70'},${0.8 * (1 - k * 0.85) * A})`; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, r, Math.PI * 1.03, Math.PI * 1.97); c.stroke(); }
  for (let i = 0; i < 9; i++) { const k = i / 8, r = lerp(R * 1.02, R * 1.24, k); c.strokeStyle = `rgba(255,190,90,${0.7 * (1 - k * 0.85) * A})`; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r, Math.PI * 0.05, Math.PI * 0.95); c.stroke(); }
  c.fillStyle = INK; c.beginPath(); c.arc(0, 0, R * 1.0, 0, 7); c.fill();
  c.save(); c.shadowColor = 'rgba(255,200,120,.9)'; c.shadowBlur = R * 0.12; c.strokeStyle = `rgba(255,243,207,${A})`; c.lineWidth = Math.max(3, R * 0.025); c.beginPath(); c.arc(0, 0, R * 1.01, 0, 7); c.stroke(); c.restore();
  ring(R * 1.28, R * 3.4, 26, true, 0.95); streaks(true);
  c.restore();
}
function ehRing(b, t, label) {
  layer(1, 1); c.save(); c.translate(b.x, b.y); c.setLineDash([26, 18]); c.lineDashOffset = -t * 40; c.strokeStyle = `rgba(255,70,50,${0.8 + 0.2 * Math.sin(t * 6)})`; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, b.R * 1.0, 0, 7); c.stroke(); c.setLineDash([]);
  if (label) { c.font = '38px MO'; c.textAlign = 'center'; c.fillStyle = '#ff5a44'; c.strokeStyle = INK; c.lineWidth = 8; c.strokeText(label, 0, -b.R - 28); c.fillText(label, 0, -b.R - 28); }
  c.restore();
}

// ---------- personnage en chute (pieds vers le trou noir) ----------
function man(x, y, t, o = {}) {
  layer(1, 1); const b = o.aimAt; let rot = o.rot ?? 0; if (b) rot = Math.atan2(-(b.x - x), b.y - y);
  c.save(); c.translate(x, y); c.rotate(rot + Math.sin(t * 1.3) * (o.wob ?? 0.04)); const s = o.ms ?? 1; c.scale((o.sx ?? 1) * s, (o.sy ?? 1) * s); if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  const base = o.friend ? FRI : COL; const r = o.red ?? 0; const cl = r ? { col: mixc(base.col, '#ff3a22', r), back: mixc(base.back, '#8a1a10', r) } : base;
  stick(0, 150, Object.assign({ t, dir: o.dir || 1, face: o.face || 'calm', arms: o.arms || 'hang', sweat: o.sweat, hold: o.hold, walk: o.walk, amp: o.amp }, cl));
  c.restore();
}
function station(x, y) { layer(1, 1); c.fillStyle = INK; c.fillRect(x - 330, y, 660, 150); c.fillStyle = '#3a4658'; c.fillRect(x - 320, y + 8, 640, 134); c.fillStyle = '#c63a2c'; c.fillRect(x - 320, y + 8, 640, 14); c.fillStyle = INK; c.fillRect(x - 330, y - 16, 14, 40); c.fillRect(x + 316, y - 16, 14, 40); }

function scene(tt, t, o = {}) {
  camAt(o.cx ?? 0, o.cy ?? 0, o.z ?? 1, t, { hand: o.hand ?? 7, rot: o.crot });
  const b = o.bh === false ? null : { x: o.bx ?? 0, y: o.by ?? 420, R: o.R ?? 300 };
  space(t, { bh: b, inside: o.inside }); if (b) bh(b.x, b.y, b.R, t, { tilt: o.tilt, inc: o.inc, a: o.ba }); if (b && o.eh) ehRing(b, t, o.eh === true ? '' : o.eh);
  if (o.extra) o.extra(tt, t, b);
  if (o.man !== false) man(o.mx ?? 0, o.my ?? -200, t, { aimAt: o.aim === false ? null : b, rot: o.rot, ms: o.ms, sx: o.sx, sy: o.sy, face: o.face, arms: o.arms, red: o.red, alpha: o.alpha, hold: o.hold, wob: o.wob, sweat: o.sweat });
  return { bloom: o.bloom ?? 0.38, vig: o.vig };
}
function card(tt, t, a, b2, sub, col = '#ffd24a', size = 190) { screen(); c.fillStyle = '#04060f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.globalAlpha = 0.2 + 0.5 * hash(i); c.fillStyle = '#cfe0ff'; c.fillRect(hash(i) * W, hash(i + 30) * H, 2, 2); } c.globalAlpha = 1; const k = ease(tt / 0.5); c.textAlign = 'center'; c.fillStyle = '#e9f0f7'; c.font = '52px IE'; c.fillText(a, 540, 700); c.fillStyle = col; c.font = `${Math.round(size * (0.8 + 0.2 * k))}px IB`; c.fillText(b2, 540, 700 + size * 0.95); c.fillStyle = 'rgba(232,238,240,.85)'; c.font = '36px MO'; sub.forEach((s, i) => c.fillText(s, 540, 700 + size * 0.95 + 90 + i * 56)); return { bloom: 0.3, vig: 0.7 }; }

// ---------- horloges (ami vs toi) ----------
const SEEN = [[0, 1], [P(7), 1], [P(7) + 1.4, 0.55], [P(8) + 1.5, 0.12], [P(9) + 0.6, 0.02], [P(10), 0.0], [P(11) + 2, 0.0], [P(21), 0.0], [200, 0]];
const REDS = [[0, 0], [P(8), 0], [P(8) + 2.6, 1], [200, 1]];
function integ(t) { let a = 0; for (let s = 0; s < t; s += 0.05) a += pw(s, SEEN) * 0.05; return a; }
function dial(x, y, r, ang, lab, col, big) {
  c.fillStyle = INK; c.beginPath(); c.arc(x, y, r + 10, 0, 7); c.fill(); c.fillStyle = '#10182a'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.arc(x, y, r, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(232,238,240,.7)'; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.beginPath(); c.moveTo(x + Math.sin(a) * r * 0.84, y - Math.cos(a) * r * 0.84); c.lineTo(x + Math.sin(a) * r * 0.95, y - Math.cos(a) * r * 0.95); c.stroke(); }
  c.strokeStyle = col; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ang) * r * 0.78, y - Math.cos(ang) * r * 0.78); c.stroke(); c.lineWidth = 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(ang / 12) * r * 0.5, y - Math.cos(ang / 12) * r * 0.5); c.stroke();
  c.textAlign = 'center'; c.fillStyle = col; c.font = '40px IE'; c.fillText(lab, x, y + r + 70); }
function clocks(tt, t) { screen(); c.fillStyle = '#04060f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.globalAlpha = 0.2 + 0.5 * hash(i); c.fillStyle = '#cfe0ff'; c.fillRect(hash(i) * W, hash(i + 30) * H, 2, 2); } c.globalAlpha = 1;
  const rate = pw(t, SEEN); c.textAlign = 'center'; c.fillStyle = '#e9f0f7'; c.font = '46px IE'; c.fillText('WHAT YOUR FRIEND SEES', 540, 470);
  dial(300, 780, 180, t * 1.7, 'FRIEND', '#9fd0ff'); dial(780, 780, 180, integ(t) * 1.7, 'YOU', '#ff7a5a');
  c.font = '90px IB'; c.fillStyle = rate < 0.2 ? '#ff4433' : '#f4f6f7'; c.fillText(`${rate.toFixed(2)}×`, 780, 1130); c.fillStyle = '#9fd0ff'; c.fillText('1.00×', 300, 1130); return { bloom: 0.3, vig: 0.7 }; }

// ---------- rayons de lumière piégés ----------
function rays(tt, t, b) { layer(1, 1); c.save(); c.translate(b.x, b.y); for (let i = 0; i < 11; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 10) - 0.1, k = (t * 0.6 + hash(i) * 3) % 1; const r0 = b.R * 1.0, r1 = b.R * (1.9 + 0.7 * hash(i + 4)); const sx = Math.cos(a) * r0, sy = Math.sin(a) * r0, mx = Math.cos(a + 0.6) * r1, my = Math.sin(a + 0.6) * r1, ex = Math.cos(a + 1.0) * r0 * 0.99, ey = Math.sin(a + 1.0) * r0 * 0.99;
    c.strokeStyle = 'rgba(255,240,170,.55)'; c.lineWidth = 5; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    const q = k, px = (1 - q) * (1 - q) * sx + 2 * (1 - q) * q * mx + q * q * ex, py = (1 - q) * (1 - q) * sy + 2 * (1 - q) * q * my + q * q * ey; glow(px, py, 40, '255,240,170', 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(px, py, 9, 0, 7); c.fill(); } c.restore(); }

// ---------- marées : flèches pieds / tête ----------
function arrow(x, y, len, col, up) { const d = up ? -1 : 1; c.fillStyle = INK; c.strokeStyle = INK; c.lineWidth = 36; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + d * len); c.stroke(); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = 22; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + d * len); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.moveTo(x - 46, y + d * len); c.lineTo(x + 46, y + d * len); c.lineTo(x, y + d * (len + 64)); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x - 36, y + d * (len + 4)); c.lineTo(x + 36, y + d * (len + 4)); c.lineTo(x, y + d * (len + 52)); c.fill(); }
function tides(tt, t, b) { layer(1, 1); const k = ease(tt / 0.5); arrow(0, 215, 260 * k, '#ff4433', false); arrow(0, -330, 70 * k, '#ffb040', false);
  c.font = '40px IE'; c.textAlign = 'right'; c.lineWidth = 8; c.strokeStyle = INK; c.fillStyle = '#ff6a58'; c.strokeText('FEET: STRONGER', -70, 330); c.fillText('FEET: STRONGER', -70, 330); c.fillStyle = '#ffc060'; c.strokeText('HEAD: WEAKER', -70, -300); c.fillText('HEAD: WEAKER', -70, -300); }

// ---------- vue de l'intérieur (la lumière converge vers un point) ----------
function inside(tt, t, speed, flashK) { screen(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); const cx = 540, cy = 1180; const n = 60;
  for (let i = 0; i < n; i++) { const a = hash(i) * 6.283, d0 = (hash(i + 7) * 1.0 + t * speed) % 1, r1 = 1500 * (1 - d0 * d0), r2 = Math.max(0, r1 - 220 * speed - 40 * d0); const al = clamp(d0 * 1.4) * 0.8; c.strokeStyle = `rgba(150,190,255,${al})`; c.lineWidth = 2 + 4 * d0; c.beginPath(); c.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1 * 0.8); c.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2 * 0.8); c.stroke(); }
  glow(cx, cy, 160 + 260 * flashK, '255,255,255', 0.5 + 0.5 * flashK); c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, cy, 14 + 40 * flashK, 0, 7); c.fill(); return { bloom: 0.35, vig: 0.8 }; }
function timeline(tt, t) { screen(); c.fillStyle = '#04060f'; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.globalAlpha = 0.2 + 0.5 * hash(i); c.fillStyle = '#cfe0ff'; c.fillRect(hash(i) * W, hash(i + 30) * H, 2, 2); } c.globalAlpha = 1;
  const k = ease(tt / (P(21) - P(20) - 2.4 + 2.0)); const x0 = 140, x1 = 940, y = 940; c.strokeStyle = 'rgba(232,238,240,.5)'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
  c.strokeStyle = '#ff4433'; c.beginPath(); c.moveTo(x0, y); c.lineTo(lerp(x0, x1, k), y); c.stroke(); c.textAlign = 'center'; c.font = '38px IE'; c.fillStyle = '#e9f0f7'; c.fillText('NOW', x0, y + 80); c.fillStyle = '#ff6a58'; c.fillText('CENTER', x1, y + 80);
  c.fillStyle = INK; c.beginPath(); c.arc(lerp(x0, x1, k), y, 34, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(lerp(x0, x1, k), y, 24, 0, 7); c.fill();
  c.fillStyle = '#e9f0f7'; c.font = '78px IB'; c.fillText('A MOMENT,', 540, 640); c.fillText('NOT A PLACE', 540, 730); return { bloom: 0.3, vig: 0.7 }; }

// ---------- écran partagé : ce que voit l'ami / ce que tu ressens ----------
function panelTop(tt, t, hl) { c.save(); screen(); c.beginPath(); c.rect(0, 0, W, 944); c.clip();
  const z = 0.9; camAt(0, 0 + 485 / z - 40, z, t, { hand: 3 }); const b = { x: 0, y: 380, R: 260 }; space(t, { bh: b }); bh(b.x, b.y, b.R, t, { tilt: -0.3 }); ehRing(b, t, '');
  const k = clamp((t - P(9)) / 1.5); man(0, 128 + (1 - 1) * 0, t, { aimAt: null, rot: 0, ms: 0.38, alpha: 0.9 - 0.45 * hl, red: 0.9, face: 'tired', arms: 'up', wob: 0 });
  c.restore(); screen(); c.fillStyle = 'rgba(0,0,0,.55)'; c.fillRect(0, 150, W, 0); c.textAlign = 'center'; c.font = '38px IE'; c.lineWidth = 8; c.strokeStyle = INK; c.fillStyle = '#9fd0ff'; c.strokeText('WHAT YOUR FRIEND SEES: FROZEN', 540, 900); c.fillText('WHAT YOUR FRIEND SEES: FROZEN', 540, 900); }
function panelBot(tt, t, hl) { c.save(); screen(); c.beginPath(); c.rect(0, 976, W, 944); c.clip();
  const z = 0.8; camAt(0, -480 / z + 0, z, t, { hand: 9 }); const b = { x: 0, y: 700 - 200 * ease(tt / 3), R: 330 }; space(t, { bh: b }); bh(b.x, b.y, b.R, t, { tilt: -0.3 }); ehRing(b, t, '');
  man(0, 250 + tt * 60 - 250, t, { aimAt: b, ms: 0.9, face: 'calm', arms: 'hang' });
  c.restore(); screen(); c.textAlign = 'center'; c.font = '38px IE'; c.lineWidth = 8; c.strokeStyle = INK; c.fillStyle = '#ff9a7a'; c.strokeText('WHAT YOU FEEL: FALLING THROUGH', 540, 1030); c.fillText('WHAT YOU FEEL: FALLING THROUGH', 540, 1030); }
function split(tt, t, hl) { screen(); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); panelTop(tt, t, hl); panelBot(tt, t, hl); screen(); c.fillStyle = '#fff'; c.fillRect(0, 944, W, 32); c.fillStyle = INK; c.fillRect(0, 952, W, 16); return { bloom: 0.3, vig: 0.6 }; }

const HUDS = {};
function hud(t) { const st = t < P(2) ? 'FALLING' : t < P(3) ? 'APPROACH' : t < P(20) ? 'HORIZON' : t < P(21) ? 'INSIDE' : 'END'; const crit = t > P(12) && t < P(21) || t < P(1);
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(Math.max(0, Math.min(59, t < P(2) ? 0 : t - P(2))))).padStart(2, '0')} SEC`;
  const seen = pw(t, SEEN), tide = pw(t, [[0, 0], [P(12), 0], [P(13), 25], [P(14) + 1.5, 100], [P(17) - 0.2, 100], [P(17), 100], [P(18), 8], [P(20), 8], [P(21) + 1, 100], [200, 100]]);
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">STATUS: ${st}</span><br>YOUR CLOCK 1.00×<br><span class="${seen < 0.3 ? 'crit' : ''}">FRIEND SEES ${seen.toFixed(2)}×</span><br><span class="${tide > 60 ? 'crit' : ''}">TIDES ${tide.toFixed(0).padStart(3)} %</span>`; }
const CHAPS = [[P(3), 'EVENT HORIZON', 'STEP 1'], [P(6), 'SEEN FROM OUTSIDE', 'STEP 2'], [P(10), 'SEEN BY YOU', 'STEP 3'], [P(12), 'TIDAL FORCES', 'STEP 4'], [P(16), 'SIZE MATTERS', 'STEP 5'], [P(20), 'INSIDE', 'FINAL STEP']];
const BADGES = [[P(1) + 0.2, P(2), 'a', 'WHO IS WATCHING?'], [P(2), P(3), 'g', '[✓] NOTHING FEELS STRANGE'], [P(4), P(5), 'r', '[!] POINT OF NO RETURN'], [P(5), P(6), 'r', '[!] EVEN LIGHT IS TRAPPED'], [P(9), P(10), 'r', '[!] FROZEN AT THE EDGE'], [P(10), P(12), 'g', '[✓] YOUR TIME FEELS NORMAL'], [P(14), P(15), 'r', '[!] STRETCHED'], [P(17) + 1.2, P(18), 'r', '[✗] DEAD BEFORE THE HORIZON'], [P(18), P(20), 'g', '[✓] GENTLE AT THE EDGE'], [P(21) + 0.4, P(22), 'r', '[!] PHYSICS BREAKS'], [P(23) + 0.8, P(23) + 2.0, 'a', 'FRIEND: FROZEN FOREVER'], [P(23) + 2.0, P(24), 'g', 'YOU: FELL RIGHT THROUGH']];
const PUNCH = [0.3, P(1), P(2), P(3), P(4), P(5), P(7), P(8), P(10), P(12), P(14), P(16), P(17), P(18), P(20), P(23), P(24)];

function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0, flash = 0, glitch = 0;
  const hk = $('hook'); hk.style.opacity = 0;
  const S = [
    // --- COLD OPEN (0-3 s) : la chute dans le trou noir ---
    [0, tt => { fx = scene(tt, t, { bx: 60, by: 520, R: 330, cx: 0, cy: 90, z: 1.0 + tt * 0.1, mx: -140 + tt * 30, my: 10 + tt * 70, ms: 1.1, face: 'scared', arms: 'up', hand: 14, tilt: -0.3 }); red = 0.2; }],
    [1.2, tt => { fx = scene(tt, t, { bx: 160, by: 330, R: 160, cx: 100, cy: 20, z: 0.8 + tt * 0.05, mx: -230 + tt * 70, my: -200 + tt * 80, ms: 1.0, face: 'scared', arms: 'up', hand: 10, tilt: -0.55, inc: 0.17 }); red = 0.12; }],
    [2.2, tt => { fx = scene(tt, t, { bx: 520, by: 900, R: 620, cx: 0, cy: 500, z: 1.9, mx: 20, my: 360, ms: 1.45, aim: false, rot: 0.25, face: 'scared', arms: 'up', hand: 12, tilt: -0.25 }); red = 0.3; }],
    [P(1), tt => fx = scene(tt, t, { bx: 220, by: -330, R: 110, cx: 0, cy: 0, z: 0.95 - tt * 0.03, mx: 170 - tt * 6, my: -120, ms: 0.18, aim: false, rot: 0, red: 0, face: 'calm', hand: 3 })],
    [P(1) + 0.9, tt => { fx = scene(tt, t, { bx: 220, by: -330, R: 110, cx: -60, cy: 30, z: 1.2, man: false, hand: 4, extra: () => { station(-300, 380); layer(1, 1); stick(-300, 380, Object.assign({ t, dir: 1, face: 'calm', arms: 'shade', s: 1.25 }, FRI)); } }); }],
    // --- 1. approche ---
    [P(2), tt => fx = scene(tt, t, { bx: 150, by: 850, R: 240, cx: 0, cy: 100, z: 0.9, mx: -100, my: -260, ms: 1.0, aim: false, rot: 0.12, face: 'calm', arms: 'hang', hand: 4 })],
    [P(2) + 1.3, tt => fx = scene(tt, t, { bx: 100, by: 500, R: 300, cx: 40, cy: 0, z: 0.85 + tt * 0.04, mx: -40, my: -300 + tt * 60, ms: 1.1, face: 'calm', arms: 'hang', hand: 6 })],
    // --- 2. horizon ---
    [P(3), tt => fx = scene(tt, t, { bx: 0, by: 400, R: 330, cx: 0, cy: 80, z: 0.78, eh: 'EVENT HORIZON', mx: 0, my: -110 + tt * 28, ms: 0.85, face: 'calm', arms: 'hang', hand: 5 })],
    [P(3) + 1.2, tt => fx = scene(tt, t, { bx: 0, by: 600, R: 500, cx: 0, cy: 190, z: 1.6, eh: true, mx: 0, my: 30 + tt * 70, ms: 0.9, face: 'calm', arms: 'hang', hand: 4 })],
    [P(4), tt => fx = scene(tt, t, { bx: 0, by: 640, R: 520, cx: 0, cy: 230, z: 1.9, eh: true, mx: 0, my: 90 + tt * 55, ms: 0.9, face: 'calm', arms: 'reach', hand: 4, bloom: 0.45 })],
    [P(4) + 1.4, tt => fx = card(tt, t, 'THE EVENT HORIZON IS', 'NO WALL', ['NO SURFACE. NOTHING TO TOUCH.', 'JUST A POINT OF NO RETURN.'], '#ff5a44', 200)],
    [P(5), tt => fx = scene(tt, t, { bx: 0, by: 300, R: 300, cx: 0, cy: 150, z: 0.8, man: false, eh: true, extra: rays, hand: 4, bloom: 0.5 })],
    // --- 3. vue de l'extérieur ---
    [P(6), tt => { fx = scene(tt, t, { bx: 130, by: -300, R: 100, cx: 0, cy: 0, z: 0.95, man: false, hand: 3, extra: () => { station(-250, 420); layer(1, 1); stick(-250, 420, Object.assign({ t, dir: 1, face: 'calm', arms: 'shade', s: 1.35 }, FRI)); } }); glitch = tt < 0.25 ? 0.6 : 0; }],
    [P(7), tt => fx = clocks(tt, t)],
    [P(8), tt => fx = scene(tt, t, { bx: 0, by: 520, R: 400, cx: 0, cy: 100, z: 1.2, eh: true, mx: 30, my: -60 + tt * 14, ms: 0.85, aim: false, rot: 0, red: pw(t, REDS), alpha: 1 - 0.45 * pw(t, REDS), face: 'tired', arms: 'up', hand: 3 })],
    [P(8) + 1.7, tt => fx = scene(tt, t, { bx: 0, by: 520, R: 400, cx: 0, cy: 20, z: 1.9, eh: true, mx: 30, my: -10, ms: 0.85, aim: false, rot: 0, red: 1, alpha: 0.6 - 0.1 * ease(tt / 1.3), face: 'tired', arms: 'up', hand: 2, vig: 0.95 })],
    [P(9), tt => { fx = scene(tt, t, { bx: 0, by: 520, R: 400, cx: 0, cy: 20, z: 1.3 + tt * 0.02, eh: true, mx: 30, my: -10, ms: 0.85, aim: false, rot: 0, red: 1, alpha: 0.5 + 0.06 * Math.sin(t * 20), face: 'tired', arms: 'up', hand: 0, wob: 0, vig: 0.95 }); glitch = 0.12; }],
    // --- 4. ce que tu ressens ---
    [P(10), tt => { fx = scene(tt, t, { bx: 0, by: 760, R: 420, cx: 0, cy: 100, z: 1.2, eh: true, mx: -10, my: -200 + tt * 190, ms: 1.0, face: 'scared', arms: 'up', hand: 14 }); red = 0.12; }],
    [P(11), tt => { const k = 1; fx = scene(tt, t, { bx: 0, by: 700, R: 440, cx: 40, cy: -70, z: 2.4, mx: 0, my: -100, ms: 1.0, aim: false, rot: 0, face: 'calm', arms: 'reach', hand: 3, hold: h => { c.fillStyle = INK; c.beginPath(); c.arc(h.x + 8, h.y, 36, 0, 7); c.fill(); c.fillStyle = '#e9f0f7'; c.beginPath(); c.arc(h.x + 8, h.y, 29, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(h.x + 8, h.y); c.lineTo(h.x + 8 + Math.sin(t * 6.283) * 22, h.y - Math.cos(t * 6.283) * 22); c.stroke(); c.beginPath(); c.moveTo(h.x + 8, h.y); c.lineTo(h.x + 8, h.y - 14); c.stroke(); } }); }],
    // --- 5. marées ---
    [P(12), tt => { fx = scene(tt, t, { bx: 0, by: 600, R: 360, cx: 0, cy: 100, z: 0.95, mx: 0, my: -130, ms: 1.0, face: 'scared', arms: 'up', hand: 14 }); red = 0.2; }],
    [P(13), tt => { fx = scene(tt, t, { bx: 0, by: 900, R: 520, cx: 0, cy: -50, z: 1.3, mx: 0, my: -60, ms: 1.0, face: 'pain', arms: 'up', extra: tides, hand: 8 }); red = 0.25; }],
    [P(14), tt => { const k = ease(tt / 1.8); fx = scene(tt, t, { bx: 0, by: 1100, R: 560, cx: 0, cy: 200 - 140 * k, z: 1.2 - 0.5 * k, mx: 0, my: -40 + 120 * k, ms: 1.0, sy: 1 + 2.6 * k, sx: 1 - 0.5 * k, face: 'pain', arms: 'up', hand: 14 }); red = 0.35; }],
    [P(15), tt => { fx = card(tt, t, 'PHYSICISTS CALL IT', 'SPAGHETTI-', [], '#ffd24a', 150); screen(); c.fillStyle = '#ffd24a'; c.textAlign = 'center'; c.font = '150px IB'; c.fillText('FICATION', 540, 1000); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); for (let x = 140; x <= 940; x += 8) { const y = 1110 + Math.sin(x * 0.03 + t * 5) * 26; x === 140 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#f4d58a'; c.lineWidth = 12; c.stroke(); } ],
    // --- 6. petit vs supermassif ---
    [P(16), tt => { fx = scene(tt, t, { bx: -300, by: 160, R: 70, cx: 0, cy: 0, z: 0.8, man: false, hand: 4, extra: (tt2, t2, b) => { bh(300, 160, 330, t, { tilt: -0.2, inc: 0.18 }); layer(1, 1); c.font = '56px IE'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = INK; c.fillStyle = '#ffd24a'; c.strokeText('STELLAR', -300, -90); c.fillText('STELLAR', -300, -90); c.font = '40px IE'; c.strokeText('~10 SUNS', -300, -30); c.fillText('~10 SUNS', -300, -30); c.font = '56px IE'; c.fillStyle = '#ff7a5a'; c.strokeText('SUPERMASSIVE', 300, -400); c.fillText('SUPERMASSIVE', 300, -400); c.font = '40px IE'; c.strokeText('MILLIONS OF SUNS', 300, -345); c.fillText('MILLIONS OF SUNS', 300, -345); } }); }],
    [P(17), tt => { const k = clamp(tt / 3.4); const sy = 1 + 4.2 * ease(k), tear = tt > 3.0; fx = scene(tt, t, { bx: 0, by: 760, R: 110, cx: 0, cy: 190, z: 1.25, eh: 'HORIZON', mx: 0, my: -320 + 360 * ease(k), ms: 0.9, sy: tear ? 5.4 : sy, sx: tear ? 0.25 : 1 - 0.5 * ease(k), alpha: tear ? 0.45 : 1, face: 'pain', arms: 'up', hand: 8 + 8 * k }); red = 0.15 + 0.35 * k; if (tt > 3.0 && tt < 3.15) flash = 0.5; }],
    [P(18), tt => fx = scene(tt, t, { bx: 0, by: 1050, R: 900, cx: 0, cy: 380, z: 0.62, eh: 'HORIZON', mx: 0, my: 90 - 60 + tt * 30, ms: 1.3, sy: 1.04, face: 'calm', arms: 'hang', hand: 4 })],
    [P(19), tt => fx = scene(tt, t, { bx: 0, by: 1060, R: 900, cx: 0, cy: 560, z: 1.25, eh: true, mx: 0, my: 360 + tt * 52, ms: 1.0, sy: 1.02, face: 'calm', arms: 'hang', hand: 3 })],
    // --- 7. à l'intérieur ---
    [P(20), tt => { fx = inside(tt, t, 0.25, 0); fx.vig = 0.9; }],
    [P(20) + 1.1, tt => { fx = inside(tt, t, 0.3, 0); screen(); }],
    [P(20) + 2.3, tt => fx = timeline(tt, t)],
    [P(21), tt => { const k = clamp(tt / 2.7); fx = inside(tt, t, 0.4 + 2.2 * k * k, tt > 2.1 ? clamp((tt - 2.1) / 0.5) : 0); glitch = 0.15 + 0.5 * k; if (tt > 2.45) flash = clamp((tt - 2.45) / 0.15) * (1 - clamp((tt - 2.62) / 0.18)); dark = tt > 2.65 ? 0.9 : 0; }],
    // --- 8. les deux vérités ---
    [P(22), tt => fx = split(tt, t, 0)],
    [P(23), tt => fx = card(tt, t, 'WHICH STORY IS TRUE?', 'BOTH', ['', ''], '#ffd24a', 260)],
    [P(23) + 0.65, tt => fx = scene(tt, t, { bx: 0, by: 520, R: 400, cx: 0, cy: 20, z: 1.6, eh: true, mx: 30, my: -10, ms: 0.85, aim: false, rot: 0, red: 1, alpha: 0.5, face: 'tired', arms: 'up', hand: 1, vig: 0.95 })],
    [P(23) + 2.05, tt => fx = scene(tt, t, { bx: 0, by: 760, R: 420, cx: 0, cy: 100, z: 1.25, eh: true, mx: -10, my: -120 + tt * 150, ms: 1.0, face: 'calm', arms: 'hang', hand: 6 })],
    // --- 9. fin bouclée sur le début ---
    [P(24), tt => { fx = scene(tt, t, { bx: 60, by: 520, R: 330, cx: 0, cy: 90, z: 1.0 + tt * 0.04, mx: -160 + tt * 20, my: -140 + tt * 40, ms: 1.1, face: 'scared', arms: 'up', hand: 10, tilt: -0.3 }); end = clamp(tt / 0.3); dark = 0.45 * clamp(tt / 0.4); }],
    [P(26), tt => { fx = scene(tt, t, { bx: 60, by: 520, R: 330, cx: 0, cy: 90, z: 1.0 + tt * 0.1, mx: -140 + tt * 30, my: -150 + tt * 90, ms: 1.1, face: 'scared', arms: 'up', hand: 14, tilt: -0.3 }); red = 0.2; }],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  // gros texte du hook (0 → 3 s)
  if (t < P(1) + 0.15) { hk.innerHTML = 'FALL INTO A<br><span style="color:#ff5a44">BLACK HOLE</span>'; hk.style.opacity = t < P(1) - 0.2 ? 1 : clamp((P(1) + 0.15 - t) / 0.35); hk.style.transform = `scale(${1 + 0.12 * Math.exp(-Math.max(0, t - 0.3) * 8) * (t >= 0.3 ? 1 : 0)})`; }
  if (t > P(26) && t < P(26) + 0.01) { }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = Math.max(flash, t >= 0.28 && t < 0.4 ? 0.45 * (1 - (t - 0.28) / 0.12) : 0); $('end').style.opacity = end;
  hud(t); if (t < P(1) + 0.15) $('data').innerHTML = ''; chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
