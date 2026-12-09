// « Would You Survive? » #2 — version 2D noir (encre). Même timing/HUD que car3.
const W = 1080, H = 1920;
const TM = await (await fetch('car_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WORDS = TM.words;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
const seg = (t, a, b) => clamp((t - a) / (b - a));
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const wob = (t, f, s = 0) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.31 + s * 1.7) * 0.3 + Math.sin(t * f * 5.13 + s * 0.3) * 0.1;
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };

// ---------- HUD ----------
const $ = id => document.getElementById(id);
const DANGER = new Set(["DON'T.", 'LIFE.', 'WALL.', 'DIE', 'FREEZING', 'BLACK', "WON'T", 'IMPACT.', 'BURST.', 'SIXTY']);
const CH = []; { let cur = []; for (const w of WORDS) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
function captions(t, hide) {
  const el = $('cap'); const c = hide ? null : CH.find(c => c[0].start - 0.03 <= t && t < c[c.length - 1].end + 0.12);
  if (!c) { el.innerHTML = ''; return; }
  el.style.fontSize = c.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
  el.innerHTML = c.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1);
    return `<span style="color:${act ? (DANGER.has(U) ? '#ff4433' : '#f4f6f7') : 'rgba(200,205,208,.45)'};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
}
const CLOCK = [[0, 0], [P(3), 0], [P(7), 10], [P(12), 20], [P(16), 30], [P(24), 50], [P(27) + 1.0, 57], [P(28), 58], [P(30), 64]];
const clockAt = t => pw(t, CLOCK);
function hudSet(t, o) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  $('rec').querySelector('span').textContent = `REC  ${o.cam}`;
  const c = o.clock; $('tc').textContent = c === null ? '' : `T+ 00:${String(Math.floor(c)).padStart(2, '0')}.${String(Math.floor((c % 1) * 100)).padStart(2, '0')}`;
  const L = [];
  if (o.water !== undefined) L.push(`WATERLINE ${String(Math.round(o.water)).padStart(4)} CM`);
  if (o.cabin !== undefined) L.push(`<span class="${o.cabin > 20 ? 'crit' : ''}">CABIN H₂O ${String(Math.round(o.cabin)).padStart(4)} CM</span>`);
  if (o.pwr !== undefined) L.push(`<span class="${o.pwr ? '' : 'crit'}">POWER     ${o.pwr ? '  ON' : ' OFF'}</span>`);
  if (o.temp !== undefined) L.push(`WATER     ${o.temp.toFixed(1).padStart(4)} °C`);
  if (o.load) L.push('<span class="crit">DOOR LOAD ' + o.load + ' KG</span>');
  if (o.door) L.push(`<span class="crit">DOOR      JAMMED</span>`);
  $('data').innerHTML = L.join('<br>');
}
const CHAPS = [[3, 'T+ 00:00', 'IMPACT'], [7, 'T+ 00:10', 'FLOATING'], [12, 'T+ 00:20', 'PRESSURE'], [16, 'T+ 00:30', 'FLOODING'], [24, 'T+ 00:50', 'LAST CHANCE']];
function chapter(t) { const el = $('chap'); el.style.opacity = 0;
  for (const [i, a, b] of CHAPS) { const k = t - P(i); if (k >= -0.03 && k < 1.0) { el.style.opacity = clamp((1.0 - k) / 0.25) * (k < 0.12 ? (Math.floor(k * 60) % 2 ? 0.3 : 1) : 1); el.innerHTML = `<small>${b}</small>${a}`; return k; } }
  return -1; }


function carState(c) {
  const wl = pw(c, [[0, 0.62], [10, 0.82], [30, 0.95], [50, 1.02], [53, 1.5], [58, 3.2], [64, 6]]);
  const pitch = -pw(c, [[0, 0.05], [24, 0.06], [32, 0.22], [50, 0.32], [58, 0.5], [64, 0.7]]);
  const inside = pw(c, [[0, 0.25], [24, 0.28], [32, 0.45], [50, 0.72], [52, 1.0], [56, 1.5]]);
  return { wl, pitch, inside };
}

// badges + zoom punch
const BADGES = [[P(1), P(3), 'a', '[!] 60 SECONDS TO GET OUT'], [P(10), P(12), 'r', "[!] DON'T CALL. ACT."], [P(14), P(16), 'r', '[!] DOOR JAMMED'],
  [P(20), P(22), 'r', "[!] WINDSHIELD WON'T BREAK"], [P(22) + 0.15, P(24), 'g', '[✓] SEATBELT OFF'], [P(23) + 0.6, P(24), 'g', '[✓] WINDOW DOWN'],
  [P(25), P(27), 'r', '[!] WATER AT THE GLASS'], [P(27) + 0.8, P(29), 'g', '[✓] OUT']];
const W32 = WORDS.filter(w => w.p === 32);
function badges(t) {
  const on = BADGES.filter(b => t >= b[0] && t < b[1]).map(b => ({ c: b[2], s: b[3], k: t - b[0] }));
  if (t >= P(32)) W32.forEach((w, i) => { if (t >= w.start) on.push({ c: 'g', s: ['[✓] SEATBELT', '[✓] WINDOW', '[✓] OUT'][i] || '', k: t - w.start }); });
  $('badges').innerHTML = on.map(b => `<div class="bd ${b.c}" style="transform:scale(${lerp(1.35, 1, clamp(b.k / 0.12))});opacity:${clamp(b.k / 0.06)}">${b.s}</div>`).join('');
}
const PUNCH = [P(4), P(10), P(14), P(20), P(26) + 1.2, P(27), P(30)];
function punchK(t) { let k = 1; for (const p of PUNCH) { const d = t - p; if (d >= 0 && d < 0.5) k *= 1 - 0.2 * Math.exp(-d * 9); } return k; }


// ================= « Would You Survive? » #2 — version 2D sombre (encre, coupe, gros plans) =================
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.prepend(cv);
const c = cv.getContext('2d');
const bloomCv = document.createElement('canvas'); bloomCv.width = 216; bloomCv.height = 384; const bc = bloomCv.getContext('2d');
const grainCv = document.createElement('canvas'); grainCv.width = 270; grainCv.height = 480; { const g = grainCv.getContext('2d'), im = g.createImageData(270, 480); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
const PX = 178;                                                          // pixels par mètre dans le monde de la voiture
const INK = '#03060b', WHITE = '#e9eff4';
const rr = (a, b) => a + (b - a) * rnd();

// ---------- décor : étoiles, collines, sapins ----------
seed = 3; const STARS = [...Array(260)].map(() => ({ x: (rnd() - 0.5) * 3600, y: -rnd() * 1700 - 30, r: 0.7 + rnd() * 1.8, ph: rnd() * 6 }));
const HILLS = [{ f: 0.26, z: 0.5, col: '#08172a', amp: 150, base: -40, sd: 1 }, { f: 0.42, z: 0.62, col: '#050f1c', amp: 105, base: -18, sd: 2 }, { f: 0.62, z: 0.8, col: '#02060c', amp: 70, base: 0, sd: 3 }];
const ridge = (h, x) => h.base - h.amp * (0.55 + 0.3 * Math.sin(x * 0.004 + h.sd * 3) + 0.2 * Math.sin(x * 0.011 + h.sd * 7) + 0.1 * Math.sin(x * 0.03 + h.sd));
HILLS.forEach((h, i) => { seed = 40 + i; h.trees = []; for (let x = -2400; x < 2400; x += rr(10, 22)) h.trees.push({ x, h: rr(30, 78) * (1 + (2 - i) * 0.25), w: rr(9, 15) }); });
seed = 11; const SNOW = [...Array(320)].map(() => ({ x: (rnd() - 0.5) * 2600, y: rnd() * 1800, s: 0.5 + rnd() * 1.6, ph: rnd() * 6 }));
seed = 21; const SHAFTS = [...Array(7)].map(() => ({ x: (rnd() - 0.5) * 1800, w: 70 + rnd() * 120, sk: -0.35 + rnd() * 0.2, a: 0.03 + rnd() * 0.05, ph: rnd() * 6 }));
const surfY = (x, t) => Math.sin(x * 0.018 + t * 1.5) * 4 + Math.sin(x * 0.047 - t * 2.1) * 2.2;

let cam = { x: 0, y: 0, z: 1.4, rot: 0 };
function layer(f, zx) { c.setTransform(1, 0, 0, 1, 0, 0); c.translate(W / 2, H / 2); c.rotate(cam.rot); const z = Math.pow(cam.z, zx); c.scale(z, z); c.translate(-cam.x * f, -cam.y * f); }
function glow(x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }

function drawSky(t, dark = 1) {
  layer(0.1, 0.35); const g = c.createLinearGradient(0, -2400, 0, 120); g.addColorStop(0, '#010206'); g.addColorStop(0.6, '#04091a'); g.addColorStop(0.9, '#0a2030'); g.addColorStop(1, '#0e2c3a');
  c.fillStyle = g; c.fillRect(-3000, -3000, 6000, 3200);
  for (const s of STARS) { c.globalAlpha = (0.45 + 0.4 * Math.sin(t * 1.3 + s.ph)) * dark; c.fillStyle = '#dfe9f5'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); } c.globalAlpha = 1;
  c.globalCompositeOperation = 'lighter'; glow(-380, -640, 420, 'rgba(100,150,210,A)', 0.3); c.globalCompositeOperation = 'source-over';
  c.fillStyle = '#cfcbb8'; c.beginPath(); c.arc(-380, -640, 54, 0, 7); c.fill(); c.fillStyle = 'rgba(160,160,140,.35)'; for (const [dx, dy, r] of [[-18, -14, 14], [20, 10, 18], [-6, 28, 9]]) { c.beginPath(); c.arc(-380 + dx, -640 + dy, r, 0, 7); c.fill(); }
  for (const h of HILLS) {
    layer(h.f, h.z); c.fillStyle = h.col; c.beginPath(); c.moveTo(-2600, 3000); for (let x = -2600; x <= 2600; x += 24) c.lineTo(x, ridge(h, x)); c.lineTo(2600, 3000); c.closePath(); c.fill();
    for (const tr of h.trees) { const by = ridge(h, tr.x) + 8; c.beginPath(); c.moveTo(tr.x - tr.w, by); c.lineTo(tr.x, by - tr.h); c.lineTo(tr.x + tr.w, by); c.fill(); }
  }
  layer(0.62, 0.8); const fg = c.createLinearGradient(0, -90, 0, 10); fg.addColorStop(0, 'rgba(40,110,140,0)'); fg.addColorStop(1, 'rgba(50,110,140,.2)'); c.fillStyle = fg; c.fillRect(-3000, -90, 6000, 100);   // brume sur le lac
}
function drawWaterBack(t, cb) {
  layer(1, 1); const g = c.createLinearGradient(0, 0, 0, 1700); g.addColorStop(0, '#08283a'); g.addColorStop(0.15, '#051a28'); g.addColorStop(0.45, '#020c14'); g.addColorStop(1, '#000204');
  c.fillStyle = g; c.beginPath(); c.moveTo(-3200, 4000); c.lineTo(-3200, surfY(-3200, t)); for (let x = -3200; x <= 3200; x += 40) c.lineTo(x, surfY(x, t)); c.lineTo(3200, 4000); c.closePath(); c.fill();
  c.globalCompositeOperation = 'lighter';
  for (const s of SHAFTS) { const sw = Math.sin(t * 0.4 + s.ph) * 30; c.fillStyle = `rgba(120,200,220,${s.a * 0.7})`; c.beginPath(); c.moveTo(s.x + sw, 4); c.lineTo(s.x + s.w + sw, 4); c.lineTo(s.x + s.w + sw + s.sk * 1500, 1500); c.lineTo(s.x + sw + s.sk * 1500, 1500); c.closePath(); c.fill(); }
  c.globalCompositeOperation = 'source-over';
  for (const p of SNOW) { const y = (p.y + t * 14 * p.s) % 1800; const x = p.x + Math.sin(t * 0.5 + p.ph) * 18; c.fillStyle = `rgba(170,220,225,${0.1 + 0.18 * p.s / 2})`; c.beginPath(); c.arc(x, y + 6, p.s * 1.8, 0, 7); c.fill(); }
}
function drawWaterFront(t, ripple) {
  layer(1, 1);
  const g = c.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(8,50,68,.38)'); g.addColorStop(1, 'rgba(0,4,8,.62)');
  c.fillStyle = g; c.beginPath(); c.moveTo(-3200, 4000); c.lineTo(-3200, surfY(-3200, t)); for (let x = -3200; x <= 3200; x += 30) c.lineTo(x, surfY(x, t)); c.lineTo(3200, 4000); c.closePath(); c.fill();
  c.lineJoin = 'round'; c.beginPath(); for (let x = -3200; x <= 3200; x += 20) { const y = surfY(x, t); x === -3200 ? c.moveTo(x, y) : c.lineTo(x, y); }
  c.strokeStyle = 'rgba(160,215,230,.25)'; c.lineWidth = 14; c.stroke(); c.strokeStyle = 'rgba(225,245,250,.8)'; c.lineWidth = 3; c.stroke();
  if (ripple) { c.strokeStyle = 'rgba(210,240,250,.55)'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const k = ((t * 0.6 + i / 3) % 1); c.globalAlpha = (1 - k) * 0.8; c.beginPath(); c.ellipse(ripple.x, 2, 120 + k * 260, 6 + k * 14, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; }
}

// ---------- la voiture (vue de profil, origine = bas, milieu ; avant vers +x) ----------
function carPath() { c.beginPath(); c.moveTo(-292, -26); c.lineTo(-292, -96); c.quadraticCurveTo(-292, -118, -268, -121); c.lineTo(-165, -124); c.lineTo(168, -126); c.lineTo(262, -108); c.quadraticCurveTo(296, -100, 296, -74); c.lineTo(296, -26); c.closePath(); }
function cabinPath() { c.beginPath(); c.moveTo(-152, -122); c.lineTo(-110, -240); c.quadraticCurveTo(-104, -254, -86, -254); c.lineTo(66, -254); c.quadraticCurveTo(92, -254, 104, -238); c.lineTo(168, -126); c.closePath(); }
function drawCarBack(S, t) {                                              // intérieur : sièges, tableau de bord, volant
  cabinPath(); const g = c.createLinearGradient(0, -254, 0, -122); g.addColorStop(0, '#0a1620'); g.addColorStop(1, '#1a2b33'); c.fillStyle = g; c.fill();
  c.save(); cabinPath(); c.clip(); c.globalCompositeOperation = 'lighter'; glow(10, -190, 260, 'rgba(255,170,80,A)', 0.42 * S.cabinGlow); c.restore();
  c.fillStyle = '#0d1219'; c.beginPath(); c.roundRect(-92, -166, 30, -0 + 44, 10); c.fill();                        // assise
  c.save(); c.translate(-78, -122); c.rotate(-0.12); c.fillStyle = '#0d1219'; c.beginPath(); c.roundRect(-30, -96, 34, 100, 12); c.fill(); c.restore();    // dossier
  c.fillStyle = '#0d1219'; c.beginPath(); c.roundRect(-120, -128, 112, 20, 10); c.fill();
  c.fillStyle = '#0a0f15'; c.beginPath(); c.moveTo(70, -126); c.lineTo(166, -126); c.lineTo(130, -176); c.lineTo(84, -172); c.closePath(); c.fill();     // tableau de bord
  c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(110,220,240,${0.6 * S.cabinGlow})`; c.beginPath(); c.arc(100, -150, 7, 0, 7); c.fill(); c.fillStyle = `rgba(255,170,60,${0.6 * S.cabinGlow})`; c.beginPath(); c.arc(124, -148, 5, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
  c.strokeStyle = '#06090e'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, -148); c.lineTo(86, -160); c.stroke();                   // colonne
  c.lineWidth = 11; c.beginPath(); c.moveTo(48, -150); c.lineTo(72, -200); c.stroke(); c.strokeStyle = 'rgba(200,220,235,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(46, -152); c.lineTo(70, -202); c.stroke();   // volant
}
function drawCarFront(S, t) {
  carPath(); const g = c.createLinearGradient(0, -126, 0, -26); g.addColorStop(0, '#8d2823'); g.addColorStop(1, '#4a1210'); c.globalAlpha = 0.9; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
  c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke();
  c.strokeStyle = 'rgba(230,120,100,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-282, -112); c.lineTo(-160, -118); c.lineTo(166, -120); c.lineTo(255, -102); c.stroke();    // reflet de la ligne de caisse
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-118, -120); c.lineTo(-118, -34); c.moveTo(24, -122); c.lineTo(24, -34); c.stroke();   // joints de portes
  c.fillStyle = '#1b0907'; c.beginPath(); c.roundRect(-18, -92, 40, 9, 4); c.fill();                                // poignée
  // pare-brise / vitres (verre translucide)
  cabinPath(); c.save(); c.clip(); const gl = c.createLinearGradient(-150, -254, 150, -122); gl.addColorStop(0, `rgba(140,200,230,${0.1 * (1 - S.windowDown)})`); gl.addColorStop(0.5, `rgba(60,110,140,${0.2 * (1 - S.windowDown)})`); gl.addColorStop(1, `rgba(140,200,230,${0.08 * (1 - S.windowDown)})`); c.fillStyle = gl; c.fillRect(-200, -260, 400, 140);
  c.fillStyle = `rgba(255,255,255,${0.1 * (1 - S.windowDown)})`; c.beginPath(); c.moveTo(-60, -254); c.lineTo(-20, -254); c.lineTo(-90, -122); c.lineTo(-130, -122); c.closePath(); c.fill(); c.restore();
  cabinPath(); c.strokeStyle = '#4a1411'; c.lineWidth = 12; c.stroke(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  c.strokeStyle = '#3a0f0d'; c.lineWidth = 14; c.beginPath(); c.moveTo(-96, -246); c.lineTo(-132, -126); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();      // montant arrière
  if (S.windowDown > 0.01) { const y = -254 + (-122 - -254) * S.windowDown * 0.0; c.strokeStyle = 'rgba(160,220,240,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-80, -246 + 110 * S.windowDown); c.lineTo(86, -246 + 110 * S.windowDown); c.stroke(); }
  // roues
  for (const x of [-178, 182]) { c.fillStyle = INK; c.beginPath(); c.arc(x, -54, 63, 0, 7); c.fill(); c.fillStyle = '#10151c'; c.beginPath(); c.arc(x, -54, 54, 0, 7); c.fill(); c.strokeStyle = '#6b7885'; c.lineWidth = 7; c.beginPath(); c.arc(x, -54, 31, 0, 7); c.stroke();
    c.strokeStyle = '#8b97a3'; c.lineWidth = 4; for (let i = 0; i < 5; i++) { const a = i * 1.2566 + t * 0.4; c.beginPath(); c.moveTo(x, -54); c.lineTo(x + Math.cos(a) * 30, -54 + Math.sin(a) * 30); c.stroke(); } }
  // feux
  c.globalCompositeOperation = 'lighter';
  if (S.lights > 0.01) { const k = S.lights; const bm = c.createLinearGradient(296, -76, 1200, -76); bm.addColorStop(0, `rgba(255,240,200,${0.55 * k})`); bm.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = bm; c.beginPath(); c.moveTo(292, -86); c.lineTo(1250, -260); c.lineTo(1250, 130); c.lineTo(292, -62); c.closePath(); c.fill(); glow(296, -76, 70, 'rgba(255,245,215,A)', 0.9 * k);
    glow(-293, -92, 46, 'rgba(255,40,30,A)', 0.8 * k); }
  c.globalCompositeOperation = 'source-over';
  c.fillStyle = `rgba(255,248,225,${0.35 + 0.65 * S.lights})`; c.beginPath(); c.roundRect(284, -92, 14, 28, 5); c.fill(); c.fillStyle = `rgba(190,30,25,${0.35 + 0.65 * S.lights})`; c.beginPath(); c.roundRect(-298, -104, 12, 26, 5); c.fill();
}

// ---------- le stickman (cinématique inverse sur 2 segments) ----------
function ik(a, b, l1, l2, dir) { let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - 1; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const a1 = Math.atan2(dy, dx), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * dir; return [a, { x: a.x + Math.cos(a1 + A) * l1, y: a.y + Math.sin(a1 + A) * l1 }, { x: a.x + dx, y: a.y + dy }]; }
function limb(pts, w, col, ink = true) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); if (ink) { c.strokeStyle = INK; c.lineWidth = w + 8; c.stroke(); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
function faceSide(h, f) {                                                 // visage de profil (regarde vers +x)
  c.save(); c.translate(h.x, h.y); c.rotate(h.tilt || 0); const r = h.r;
  c.fillStyle = '#0c131b'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); c.strokeStyle = WHITE; c.lineWidth = 9; c.stroke();
  c.strokeStyle = WHITE; c.lineWidth = 6; c.lineCap = 'round'; for (const [a, l] of [[-1.9, 17], [-1.5, 22], [-1.1, 17]]) { c.beginPath(); c.moveTo(Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95); c.lineTo(Math.cos(a - 0.12) * (r + l), Math.sin(a - 0.12) * (r + l)); c.stroke(); }  // mèche
  const ex = r * 0.42, ey = -r * 0.08; c.fillStyle = '#f4f8fb'; c.beginPath(); c.ellipse(ex, ey, r * 0.19, r * 0.27 * f.eye, 0, 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(ex + r * 0.06 * (f.look ? f.look[0] : 1), ey + r * 0.03 * (f.look ? f.look[1] : 0), r * 0.1 * (f.pupil || 1), 0, 7); c.fill();
  c.strokeStyle = WHITE; c.lineWidth = 5; c.beginPath(); c.moveTo(ex - r * 0.2, ey - r * (0.38 + f.brow * -0.0) - f.brow * r * 0.12); c.lineTo(ex + r * 0.26, ey - r * 0.38 + f.brow * r * 0.12); c.stroke();
  const mx = r * 0.5, my = r * 0.42; c.strokeStyle = WHITE; c.lineWidth = 5; c.fillStyle = '#05080c';
  if (f.mouth === 'o') { c.beginPath(); c.ellipse(mx, my, r * 0.11, r * 0.2, 0, 0, 7); c.fill(); c.stroke(); }
  else if (f.mouth === 'grit') { c.beginPath(); c.roundRect(mx - r * 0.17, my - r * 0.07, r * 0.3, r * 0.15, 4); c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(mx - r * 0.02, my - r * 0.07); c.lineTo(mx - r * 0.02, my + r * 0.08); c.stroke(); }
  else if (f.mouth === 'hold') { c.beginPath(); c.arc(mx, my, r * 0.08, 0, 7); c.stroke(); }
  else { c.beginPath(); c.moveTo(mx - r * 0.14, my); c.lineTo(mx + r * 0.1, my + (f.smile || 0) * r * 0.1); c.stroke(); }
  c.restore();
}
function drawMan(m, ghost = 0) {
  const sh = m.sh, hip = m.hip, hd = m.head, W_ = 12;
  const armN = ik(sh, m.hR, 50, 48, 1), armF = ik(sh, m.hL, 50, 48, 1), legN = ik(hip, m.fR, 62, 60, -1), legF = ik(hip, m.fL, 62, 60, -1);
  limb(legF, W_, '#9fb0bd'); limb(armF, W_, '#9fb0bd'); limb(legN, W_ + 1, WHITE); limb([hip, sh], W_ + 3, WHITE); limb(armN, W_, WHITE);
  for (const p of [armN[2], armF[2]]) { c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.arc(p.x, p.y, 10, 0, 7); c.fill(); c.stroke(); }
  for (const p of [legN[2], legF[2]]) { c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.ellipse(p.x + 8, p.y + 3, 17, 8, 0, 0, 7); c.fill(); c.stroke(); }
  limb([sh, { x: hd.x, y: hd.y + hd.r * 0.8 }], 9, WHITE);
  faceSide(hd, m.face);
}
const FACE = { calm: { eye: 1, brow: 0, mouth: 'flat' }, scared: { eye: 1.35, brow: 0.9, mouth: 'o', pupil: 0.65 }, strain: { eye: 0.7, brow: -0.9, mouth: 'grit' }, hold: { eye: 1.1, brow: 0.3, mouth: 'hold' }, gasp: { eye: 1.2, brow: 0.7, mouth: 'o', pupil: 0.8 }, relief: { eye: 0.8, brow: 0.3, mouth: 'flat', smile: 1.6 } };
function seated(name, t) {                                                // coordonnées de la voiture
  const m = { hip: { x: -35, y: -124 }, sh: { x: -30, y: -190 }, head: { x: -22, y: -226, r: 26, tilt: 0 }, hL: { x: 62, y: -176 }, hR: { x: 68, y: -170 }, fL: { x: 74, y: -68 }, fR: { x: 62, y: -66 }, face: { ...FACE.scared } };
  if (name === 'panic') { const w = Math.sin(t * 14); m.hL = { x: 24 + w * 16, y: -262 + w * 10 }; m.hR = { x: 54 - w * 16, y: -250 - w * 10 }; m.head.tilt = Math.sin(t * 9) * 0.25; m.head.x += Math.sin(t * 11) * 3; m.face = { ...FACE.scared, look: [Math.sin(t * 5), 0] }; }
  if (name === 'brace') { m.head.x -= 8; m.sh.x -= 4; m.face = { ...FACE.scared, pupil: 0.5 }; }
  if (name === 'push') { const w = Math.sin(t * 20); m.hL = { x: -8 + w * 4, y: -134 }; m.hR = { x: 4, y: -128 + w * 3 }; m.sh.x += 18 + w * 3; m.head.x += 26; m.head.tilt = 0.3; m.hip.x -= 4; m.face = { ...FACE.strain }; }
  if (name === 'belt') { m.hL = { x: -50, y: -150 }; m.hR = { x: -26, y: -176 }; m.head.tilt = 0.1; m.face = { ...FACE.strain, mouth: 'flat' }; }
  if (name === 'button') { m.hR = { x: 26, y: -134 }; m.head.x += 8; m.face = { ...FACE.strain, mouth: 'flat' }; }
  if (name === 'phone') { m.hL = { x: 88, y: -190 }; m.face = { ...FACE.scared, mouth: 'flat' }; }
  if (name === 'hold') { m.face = { ...FACE.hold }; m.hL = { x: 40, y: -238 }; m.hR = { x: 70, y: -232 }; }
  return m;
}
function swimming(x, y, ang, t, mode) {                                  // monde ; ang = direction du corps (-π/2 = vers le haut)
  const u = { x: Math.cos(ang), y: Math.sin(ang) }, n = { x: -u.y, y: u.x }, w = t * 6;
  const hip = { x, y }, sh = { x: x + u.x * 68, y: y + u.y * 68 }, head = { x: sh.x + u.x * 40, y: sh.y + u.y * 40, r: 26, tilt: ang + Math.PI / 2 };
  if (mode === 'tread') { const k = Math.sin(t * 5); return { hip, sh, head, hL: { x: sh.x - 70, y: sh.y + 34 + k * 14 }, hR: { x: sh.x + 70, y: sh.y + 34 - k * 14 }, fL: { x: x - 30, y: y + 90 + Math.sin(t * 6) * 16 }, fR: { x: x + 30, y: y + 90 + Math.cos(t * 6) * 16 }, face: { ...FACE.gasp } }; }
  return { hip, sh, head, hL: { x: sh.x + u.x * 40 + n.x * Math.sin(w) * 56, y: sh.y + u.y * 40 + n.y * Math.sin(w) * 56 + 24 }, hR: { x: sh.x + u.x * 40 - n.x * Math.sin(w) * 56, y: sh.y + u.y * 40 - n.y * Math.sin(w) * 56 + 24 }, fL: { x: hip.x - u.x * 100 + n.x * Math.sin(t * 10) * 24, y: hip.y - u.y * 100 + n.y * Math.sin(t * 10) * 24 }, fR: { x: hip.x - u.x * 100 - n.x * Math.sin(t * 10) * 24, y: hip.y - u.y * 100 - n.y * Math.sin(t * 10) * 24 }, face: { ...FACE.hold } };
}


// ---------- caméra / état de la voiture ----------
const anchor = (S, lx, ly) => { const cs = Math.cos(S.rot), sn = Math.sin(S.rot); return { x: S.x + lx * cs - ly * sn, y: S.y + lx * sn + ly * cs }; };
function camAt(x, y, z, t, o = {}) { const h = o.hand === undefined ? 5 : o.hand; cam.x = x + wob(t, 0.8, 1) * h; cam.y = y + 150 / z + wob(t, 0.7, 2) * h; cam.z = z; cam.rot = (o.rot || 0) + wob(t, 0.5, 3) * 0.004; }
function camOn(S, lx, ly, z, t, o = {}) { const a = anchor(S, lx, ly); camAt(a.x + (o.dx || 0), a.y + (o.dy || 0), z, t, o); }
function carS(ck, t, bob = 1) { const s = carState(ck); return { wl: s.wl, inside: s.inside, x: 0, y: s.wl * PX + Math.sin(t * 1.3) * 3 * bob, rot: -s.pitch + Math.sin(t * 0.9) * 0.012 * bob, lights: 1, cabinGlow: 1, windowDown: 0 }; }
function bubbles(t, x0, y0, n, spread = 80, top = 4) { c.strokeStyle = 'rgba(200,240,250,.55)'; c.lineWidth = 3; for (let i = 0; i < n; i++) { const ph = (t * (0.35 + (i % 4) * 0.12) + i * 0.173) % 1, x = x0 + Math.sin(i * 12.3) * spread + Math.sin(t * 3 + i) * 9, y = y0 - ph * 700; if (y < top + 6) continue; c.globalAlpha = Math.min(1, (1 - ph) * 1.6); c.beginPath(); c.arc(x, y, 3 + (i % 5) * 2.2, 0, 7); c.stroke(); } c.globalAlpha = 1; }

function interiorWater(S, t) {
  const ys = S.y - S.inside * PX;
  for (const fn of [carPath, cabinPath]) {
    c.save(); layer(1, 1); c.translate(S.x, S.y); c.rotate(S.rot); fn(); c.clip(); layer(1, 1);
    const g = c.createLinearGradient(0, ys, 0, ys + 400); g.addColorStop(0, 'rgba(30,120,140,.6)'); g.addColorStop(1, 'rgba(4,28,40,.8)'); c.fillStyle = g; c.fillRect(-2000, ys, 4000, 4000);
    c.beginPath(); for (let x = -500; x <= 500; x += 14) { const y = ys + Math.sin(x * 0.06 + t * 3) * 3; x === -500 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = 'rgba(210,245,250,.85)'; c.lineWidth = 4; c.stroke();
    c.restore();
  }
}
function drawWorld(t, S, o = {}) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = INK; c.fillRect(0, 0, W, H);
  drawSky(t); drawWaterBack(t);
  layer(1, 1); c.translate(S.x, S.y); c.rotate(S.rot);
  drawCarBack(S, t);
  if (o.man) { const m = typeof o.man === 'string' ? seated(o.man, t) : o.man; drawMan(m);
    if (o.belt !== undefined) { c.strokeStyle = INK; c.lineWidth = 16; c.lineCap = 'round'; const k = o.belt; c.beginPath(); c.moveTo(-58, -222); c.lineTo(lerp(-30, -66, k), lerp(-132, -200, k)); c.stroke(); c.strokeStyle = '#2a323c'; c.lineWidth = 9; c.stroke(); } }
  if (o.pour) { c.strokeStyle = `rgba(200,240,250,${0.6 * o.pour})`; c.lineWidth = 5; for (let i = 0; i < 12; i++) { const x = -150 + i * 22 + Math.sin(i * 3) * 6, h = 20 + ((t * 5 + i * 0.37) % 1) * 60; c.beginPath(); c.moveTo(x, -26); c.lineTo(x + Math.sin(i) * 8, -26 - h); c.stroke(); } }
  drawCarFront(S, t);
  interiorWater(S, t);
  drawWaterFront(t, o.ripple);
  if (o.swimmer) { layer(1, 1); drawMan(o.swimmer); }
  layer(1, 1); if (o.bub) bubbles(t, o.bub[0], o.bub[1], o.bub[2], o.bub[3] || 80);
  if (o.splash) { const q = o.splash; c.fillStyle = 'rgba(225,245,250,.8)'; seed = 77; for (let i = 0; i < 60; i++) { const vx = (rnd() - 0.5) * 900, vy = 300 + rnd() * 900, x = -214 + vx * q, y = -vy * q + 1500 * q * q; if (y > 8) continue; c.globalAlpha = clamp(1 - q * 0.9); c.beginPath(); c.arc(x + 80, y, 3 + rnd() * 6, 0, 7); c.fill(); } c.globalAlpha = 1; }
}

// ---------- gros plan : visage de face ----------
function faceFront(cx, cy, r, f, t, o = {}) {
  c.save(); c.translate(cx, cy); c.rotate(o.tilt || 0); c.lineCap = c.lineJoin = 'round';
  c.fillStyle = '#7d3d14'; c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(-r * 1.6, r * 2.6); c.quadraticCurveTo(-r * 1.5, r * 1.1, -r * 0.55, r * 0.98); c.lineTo(r * 0.55, r * 0.98); c.quadraticCurveTo(r * 1.5, r * 1.1, r * 1.6, r * 2.6); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 8; c.beginPath(); c.moveTo(-r * 0.3, r * 1.0); c.lineTo(-r * 0.36, r * 1.8); c.moveTo(r * 0.3, r * 1.0); c.lineTo(r * 0.36, r * 1.8); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 56; c.beginPath(); c.moveTo(0, r * 0.82); c.lineTo(0, r * 1.05); c.stroke(); c.strokeStyle = WHITE; c.lineWidth = 34; c.stroke();
  c.fillStyle = '#0d141c'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = INK; c.lineWidth = 38; c.stroke(); c.strokeStyle = WHITE; c.lineWidth = 20; c.stroke();
  c.strokeStyle = WHITE; c.lineWidth = 14; for (const [a, l] of [[-2.2, 40], [-1.85, 54], [-1.57, 62], [-1.3, 54], [-0.95, 40]]) { c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r + l), Math.sin(a) * (r + l)); c.stroke(); }
  const look = f.look || [0, 0];
  for (const s of [-1, 1]) {
    const ex = s * r * 0.38, ey = -r * 0.05;
    c.fillStyle = '#f4f8fb'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.ellipse(ex, ey, r * 0.2, r * 0.27 * f.eye, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(ex + look[0] * r * 0.07, ey + look[1] * r * 0.07, r * 0.09 * (f.pupil || 1), 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + look[0] * r * 0.07 - r * 0.03, ey + look[1] * r * 0.07 - r * 0.03, r * 0.025, 0, 7); c.fill();
    c.strokeStyle = WHITE; c.lineWidth = 12; c.beginPath(); c.moveTo(s * r * 0.14, ey - r * (0.38 + 0.14 * f.brow)); c.lineTo(s * r * 0.62, ey - r * (0.38 - 0.06 * f.brow)); c.stroke();
  }
  const my = r * 0.5; c.strokeStyle = WHITE; c.lineWidth = 11; c.fillStyle = '#05080c';
  if (f.mouth === 'o') { c.beginPath(); c.ellipse(0, my, r * 0.14, r * 0.2, 0, 0, 7); c.fill(); c.stroke(); }
  else if (f.mouth === 'grit') { c.beginPath(); c.roundRect(-r * 0.3, my - r * 0.1, r * 0.6, r * 0.2, 10); c.fill(); c.stroke(); c.lineWidth = 5; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * r * 0.1, my - r * 0.1); c.lineTo(i * r * 0.1, my + r * 0.1); } c.moveTo(-r * 0.3, my); c.lineTo(r * 0.3, my); c.stroke(); }
  else if (f.mouth === 'hold') { c.beginPath(); c.moveTo(-r * 0.12, my); c.lineTo(r * 0.12, my); c.stroke(); c.lineWidth = 8; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.28, my - r * 0.04, r * 0.1, 0, 7); c.stroke(); } }
  else { c.beginPath(); c.moveTo(-r * 0.18, my); c.quadraticCurveTo(0, my + (f.smile || 0) * r * 0.08, r * 0.18, my); c.stroke(); }
  if (o.sweat) { c.fillStyle = 'rgba(180,230,245,.9)'; for (let i = 0; i < 3; i++) { const ph = (t * 0.8 + i / 3) % 1; c.beginPath(); c.ellipse(r * (0.62 + i * 0.1), -r * 0.4 + ph * r * 0.9, 7, 12, 0, 0, 7); c.fill(); } }
  c.restore();
}
function waterOverlay(y0, t, a = 1) {
  const g = c.createLinearGradient(0, y0, 0, y0 + 700); g.addColorStop(0, `rgba(30,130,150,${0.55 * a})`); g.addColorStop(1, `rgba(3,24,34,${0.88 * a})`); c.fillStyle = g;
  c.beginPath(); c.moveTo(-60, 2100); for (let x = -60; x <= W + 60; x += 20) c.lineTo(x, y0 + Math.sin(x * 0.02 + t * 3) * 7 + Math.sin(x * 0.05 - t * 4) * 3); c.lineTo(W + 60, 2100); c.closePath(); c.fill();
  c.beginPath(); for (let x = -60; x <= W + 60; x += 20) { const y = y0 + Math.sin(x * 0.02 + t * 3) * 7 + Math.sin(x * 0.05 - t * 4) * 3; x === -60 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = `rgba(225,248,252,${0.9 * a})`; c.lineWidth = 5; c.stroke();
}
function faceScene(t, o = {}) {
  const sx = (o.shake || 0) * Math.sin(t * 911), sy = (o.shake || 0) * Math.sin(t * 733 + 2);
  c.setTransform(1, 0, 0, 1, 0, 0); c.translate(sx, sy); c.fillStyle = '#05080d'; c.fillRect(-60, -60, W + 120, H + 120);
  const g = c.createRadialGradient(540, 420, 0, 540, 520, 1100); g.addColorStop(0, `rgba(150,95,40,${0.45 * (o.glow === undefined ? 1 : o.glow)})`); g.addColorStop(0.5, 'rgba(18,36,52,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-60, -60, W + 120, H + 120);
  const wg = c.createLinearGradient(0, 0, 330, 0); wg.addColorStop(0, 'rgba(25,80,100,.5)'); wg.addColorStop(1, 'rgba(25,80,100,0)'); c.fillStyle = wg; c.fillRect(0, 140, 330, 1000);       // vitre latérale
  c.fillStyle = '#0c141c'; c.beginPath(); c.roundRect(240, 380, 600, 1500, 120); c.fill();                                                                    // appuie-tête
  const zoom = o.zoom || 1; c.save(); c.translate(540, 820); c.scale(zoom, zoom); c.translate(-540, -820);
  faceFront(540, 760, 270, o.f, t, { tilt: o.tilt, sweat: o.sweat }); c.restore();
  if (o.wy !== undefined) { waterOverlay(o.wy, t); if (o.wy < 1100) { c.save(); c.beginPath(); c.rect(0, 0, W, o.wy); c.clip(); c.restore(); bubbles(t, 540, o.wy + 300, 14, 120, o.wy); } }
}

// ---------- gros plan : point de vue du conducteur ----------
function povScene(t, o = {}) {
  const sx = (o.shake || 0) * Math.sin(t * 911), sy = (o.shake || 0) * Math.sin(t * 733 + 2);
  c.setTransform(1, 0, 0, 1, 0, 0); c.translate(sx, sy); c.fillStyle = INK; c.fillRect(-60, -60, W + 120, H + 120);
  const hy = lerp(780, -80, clamp(o.wlWin || 0));                      // ligne d'eau dehors, vue à travers le pare-brise
  c.save(); c.beginPath(); c.rect(0, 0, W, 1150); c.clip(); const sv = cam; cam = { x: 0, y: 960 - hy, z: 1, rot: (o.tilt || 0) }; drawSky(t); drawWaterBack(t); drawWaterFront(t); cam = sv; c.restore();
  c.setTransform(1, 0, 0, 1, 0, 0); c.translate(sx, sy);
  const gl = c.createLinearGradient(0, 0, W, 1100); gl.addColorStop(0, 'rgba(160,210,235,.10)'); gl.addColorStop(0.5, 'rgba(160,210,235,0)'); gl.addColorStop(1, 'rgba(160,210,235,.07)'); c.fillStyle = gl; c.fillRect(0, 0, W, 1150);
  // montants + pavillon
  c.fillStyle = '#05080c'; c.beginPath(); c.moveTo(-60, -60); c.lineTo(170, -60); c.lineTo(70, 1180); c.lineTo(-60, 1180); c.closePath(); c.fill(); c.beginPath(); c.moveTo(W + 60, -60); c.lineTo(W - 170, -60); c.lineTo(W - 70, 1180); c.lineTo(W + 60, 1180); c.closePath(); c.fill();
  const hg = c.createLinearGradient(0, -60, 0, 190); hg.addColorStop(0, '#05080c'); hg.addColorStop(1, 'rgba(5,8,12,0)'); c.fillStyle = hg; c.fillRect(-60, -60, W + 120, 250);
  c.fillStyle = '#0a1016'; c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.roundRect(400, 70, 280, 88, 24); c.fill(); c.stroke();
  // fissures
  if (o.crack) { c.save(); c.lineCap = 'round'; seed = 5; const cx = 540, cy = 470, k = o.crack; c.strokeStyle = INK; c.lineWidth = 9; for (let pass = 0; pass < 2; pass++) { c.strokeStyle = pass ? 'rgba(235,245,250,.9)' : INK; c.lineWidth = pass ? 3.5 : 9;
      seed = 5; for (let i = 0; i < 16; i++) { let x = cx, y = cy, a = i / 16 * 6.283 + rnd() * 0.2; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 9 * k; j++) { a += (rnd() - 0.5) * 0.6; x += Math.cos(a) * (40 + rnd() * 50); y += Math.sin(a) * (40 + rnd() * 50); c.lineTo(x, y); } c.stroke(); } } c.restore(); }
  // tableau de bord
  const dg = c.createLinearGradient(0, 1080, 0, 1920); dg.addColorStop(0, '#0d141b'); dg.addColorStop(1, '#03050a'); c.fillStyle = dg; c.beginPath(); c.moveTo(-60, 1220); c.quadraticCurveTo(540, 980, W + 60, 1220); c.lineTo(W + 60, 2000); c.lineTo(-60, 2000); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(130,175,205,.28)'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, 1222); c.quadraticCurveTo(540, 984, W + 60, 1222); c.stroke();
  const pw_ = o.power === undefined ? 1 : o.power; c.globalCompositeOperation = 'lighter';
  glow(540, 1260, 240, 'rgba(90,200,230,A)', 0.28 * pw_); const blink = Math.floor(t * 4) % 2;
  c.fillStyle = `rgba(255,60,40,${(0.5 + 0.5 * blink) * pw_})`; c.beginPath(); c.arc(410, 1240, 12, 0, 7); c.fill(); c.fillStyle = `rgba(255,170,40,${0.9 * pw_})`; c.beginPath(); c.arc(670, 1240, 12, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over';
  c.strokeStyle = `rgba(130,220,240,${0.8 * pw_})`; c.lineWidth = 8; c.beginPath(); c.arc(480, 1280, 55, 3.6, 6.1); c.stroke(); c.beginPath(); c.arc(600, 1280, 55, 3.4, 5.9); c.stroke();
  // volant
  c.lineCap = 'round'; for (const [col, w] of [[INK, 62], ['#2b3540', 40]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(540, 1600, 400, 250, 0, 0, 7); c.stroke(); }
  c.strokeStyle = 'rgba(190,210,225,.25)'; c.lineWidth = 4; c.beginPath(); c.ellipse(540, 1600, 400, 250, 0, 3.4, 5.4); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 46; c.beginPath(); c.moveTo(150, 1600); c.lineTo(540, 1640); c.lineTo(930, 1600); c.moveTo(540, 1640); c.lineTo(540, 1850); c.stroke(); c.strokeStyle = '#1b232c'; c.lineWidth = 28; c.stroke();
  c.fillStyle = '#1b232c'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(540, 1640, 78, 0, 7); c.fill(); c.stroke();
  // mains
  const hands = o.hands || 'wheel', p = t * 16;
  let hl = { x: 195, y: 1585 }, hr = { x: 885, y: 1585 };
  if (hands === 'panic') { hl = { x: 250 + Math.sin(p) * 40, y: 1300 + Math.cos(p * 0.8) * 60 }; hr = { x: 830 - Math.sin(p * 1.1) * 40, y: 1330 + Math.cos(p) * 60 }; }
  if (hands === 'punch') { const k = Math.max(0, Math.sin(t * 22)); hl = { x: 420, y: lerp(1000, 520, k) }; hr = { x: 680, y: lerp(1000, 540, 1 - k) }; }
  if (hands === 'phone') hl = { x: 330, y: 1250 };
  if (hands === 'wheel2') { hl = { x: 330, y: 1500 }; hr = { x: 720, y: 1500 }; }
  for (const [h, s] of [[hl, -1], [hr, 1]]) { limb([{ x: 540 + s * 380, y: 2060 }, { x: lerp(540 + s * 380, h.x, 0.6) , y: lerp(2060, h.y, 0.55) }, h], 54, WHITE); c.fillStyle = WHITE; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.arc(h.x, h.y, 44, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 4; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(h.x - 30, h.y + i * 14); c.lineTo(h.x + 16, h.y + i * 14); c.stroke(); } }
  if (o.phone) { const ph = o.phone; c.save(); c.translate(ph.x, ph.y); c.rotate(ph.rot || 0); c.fillStyle = '#0b1218'; c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.roundRect(-85, -150, 170, 300, 26); c.fill(); c.stroke();
    c.globalCompositeOperation = 'lighter'; glow(0, 0, 260, 'rgba(90,170,255,A)', 0.5 * (ph.glow === undefined ? 1 : ph.glow)); c.globalCompositeOperation = 'source-over'; c.fillStyle = '#2f88e8'; c.beginPath(); c.roundRect(-72, -136, 144, 272, 18); c.fill();
    c.fillStyle = '#fff'; c.font = '700 56px IB'; c.textAlign = 'center'; c.fillText('911', 0, 18); c.restore(); }
  // airbag
  if (o.airbag) { const a = o.airbag; c.save(); c.translate(540, 1640); const s = a.s; c.fillStyle = '#dfe6ec'; c.strokeStyle = INK; c.lineWidth = 10; c.beginPath(); c.moveTo(-300 * s, 40 * s); c.bezierCurveTo(-380 * s, -300 * s * a.h, -120 * s, -520 * s * a.h, 0, -520 * s * a.h); c.bezierCurveTo(120 * s, -520 * s * a.h, 380 * s, -300 * s * a.h, 300 * s, 40 * s); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(80,95,110,.5)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-120 * s, -420 * s * a.h); c.lineTo(-40 * s, 30 * s); c.moveTo(120 * s, -420 * s * a.h); c.lineTo(40 * s, 30 * s); c.stroke(); c.restore(); }
  if (o.wy !== undefined) { waterOverlay(o.wy, t); bubbles(t, 540, o.wy + 500, 12, 300, o.wy); }
}

// ---------- plongée d'ouverture (aussi la boucle) ----------
function hookScene(tt, t) {
  const hit = 0.55; let S = { x: 0, y: 0, rot: 0, inside: 0, lights: 1, cabinGlow: 1, windowDown: 0 }, splash = 0;
  if (tt < hit) { const q = tt / hit; S.x = lerp(-1068, -214, q); S.y = lerp(-390, -18, q * q); S.rot = lerp(0.25, 0.45, q); }
  else { const q = tt - hit; S.x = -214 + Math.min(q, 1) * 142; S.y = lerp(-18, 110, clamp(q / 0.9)) + Math.sin(q * 4) * 20 * Math.exp(-q); S.rot = lerp(0.45, 0.05, clamp(q / 1.2)); splash = q; }
  const o = { man: 'panic', splash: splash || 0, ripple: splash ? { x: S.x } : null, bub: splash ? [S.x + 100, S.y, 18, 160] : null };
  let lab = 'CAM SHORE', fl = 0, shk = 0;
  if (tt < 0.55) camAt(S.x + 60, S.y - 30, 1.0, t, { hand: 8 });
  else if (tt < 1.6) { camAt(-120, 20, 1.25, t, { hand: 10 }); shk = 18 * Math.exp(-(tt - 0.55) * 3); fl = tt - 0.55 < 0.06 ? 0.7 : 0; }
  else if (tt < 2.6) { camAt(-110, 240, 0.92, t); lab = 'CAM SUB'; }
  else { camOn(S, -20, -190, 2.4, t); lab = 'CAM EXT'; }
  cam.x += shk * Math.sin(t * 937); cam.y += shk * Math.sin(t * 641);
  drawWorld(t, S, o); return { lab, fl, shk };
}

function shots(t, list) { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const st = list[i][0], en = i + 1 < list.length ? list[i + 1][0] : st + 2; list[i][1](t - st, en - st); return i; }

// ---------- post-traitement : bloom, vignette, grain, glitch ----------
function post(t, o) {
  c.setTransform(1, 0, 0, 1, 0, 0);
  bc.clearRect(0, 0, 216, 384); bc.filter = 'blur(5px) brightness(1.15)'; bc.drawImage(cv, 0, 0, 216, 384); bc.filter = 'none';
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.42; c.drawImage(bloomCv, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (o.glitch > 0.01) { for (let i = 0; i < 7; i++) { const y = Math.floor(Math.abs(Math.sin(t * 77 + i * 9.1)) * 1800), h = 30 + Math.floor(Math.abs(Math.sin(i * 3.3 + t * 31)) * 120), dx = Math.sin(t * 131 + i * 5) * 90 * o.glitch; c.drawImage(cv, 0, y, W, h, dx, y, W, h); } }
  const vg = c.createRadialGradient(540, 940, 520, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${0.88 + (o.dark || 0)})`); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(0,4,10,.16)'; c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.07; const gx = Math.floor((t * 977) % 60), gy = Math.floor((t * 541) % 60); c.drawImage(grainCv, -gx, -gy, W + 60, H + 60); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (o.dark) { c.fillStyle = `rgba(0,0,0,${o.dark})`; c.fillRect(0, 0, W, H); }
}

// ================= la vidéo =================
function renderAt(t) {
  cam = { x: 0, y: 0, z: 1, rot: 0 };
  const ck = clockAt(t); let S = carS(ck, t);
  let o = { cam: 'CAM EXT', clock: null }, black = 0, flash = 0, red = 0, showEnd = 0, hideCap = false, glitch = 0, dark = 0;
  const hook = tt => { const r = hookScene(tt, t); o.cam = r.lab; flash = r.fl; };
  if (t < P(1)) hook(t);
  else if (t < P(3)) {
    o.clock = 0; o.water = 27;
    shots(t, [[P(1), (q, d) => { o.cam = 'CAM EXT'; camOn(S, -20, -190, lerp(2.2, 2.7, q / d), t); drawWorld(t, S, { man: 'panic', ripple: { x: 0 } }); }],
      [P(2), (q, d) => { o.cam = 'CAM SUB'; camOn(S, 0, -90, lerp(0.95, 1.12, q / d), t); drawWorld(t, S, { man: 'panic', bub: [60, S.y - 20, 12, 220] }); }],
      [P(2) + 1.1, (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.scared, look: [Math.sin(t * 3), 0.3] }, sweat: 1, zoom: lerp(1, 1.12, q / d) }); }]]);
  } else if (t < P(7)) {
    o.clock = ck; o.pwr = true; o.temp = 4.0; o.water = (S.wl - 0.35) * 100; const k = t - P(4);
    if (t >= P(4)) { glitch = clamp(1 - k / 0.4); flash = k < 0.07 ? 0.5 : 0; }
    const infl = clamp(k / 0.08), defl = seg(t, P(5) + 0.3, P(6));
    shots(t, [[P(3), () => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'wheel', shake: 3 }); }],
      [P(4), () => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'wheel', shake: 24 * Math.exp(-k * 3), airbag: { s: lerp(0.05, 1, ease(infl)) * lerp(1, 0.35, defl), h: lerp(1, 0.5, defl) } }); }],
      [P(5) + 0.4, (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.scared, pupil: 0.5, look: [Math.sin(t * 9), 0] }, sweat: 1, shake: 6 * Math.exp(-q * 2), zoom: lerp(1.15, 1.0, q / d), tilt: Math.sin(t * 8) * 0.06 }); }],
      [P(6), (q, d) => { o.cam = 'CAM EXT'; camOn(S, 200, -90, lerp(1.5, 1.2, q / d), t, { rot: -0.07 }); drawWorld(t, S, { man: 'brace', ripple: { x: 330 } }); }]]);
  } else if (t < P(9)) {
    o.clock = ck; o.pwr = true; o.water = (S.wl - 0.35) * 100; o.cabin = 0;
    shots(t, [[P(7), (q, d) => { o.cam = 'CAM EXT'; camOn(S, lerp(-60, 80, q / d), -120, lerp(0.95, 1.1, q / d), t); drawWorld(t, S, { man: 'panic', ripple: { x: 0 } }); }],
      [P(8), (q, d) => { o.cam = 'CAM DRONE'; camAt(0, -280, lerp(0.55, 0.62, q / d), t, { hand: 3 }); drawWorld(t, S, { man: 'panic', ripple: { x: 0 } }); }],
      [P(8) + 1.25, (q, d) => { o.cam = 'CAM EXT'; camOn(S, -20, -190, lerp(2.4, 2.8, q / d), t); drawWorld(t, S, { man: 'panic' }); }]]);
  } else if (t < P(12)) {
    o.clock = ck; o.pwr = true; o.water = (S.wl - 0.35) * 100;
    const dp = seg(t, P(10), P(10) + 0.7);
    if (t >= P(10) && t < P(10) + 0.5) { red = 0.6 * (1 - (t - P(10)) / 0.5); glitch = 0.8 * (1 - (t - P(10)) / 0.5); }
    shots(t, [[P(9), (q, d) => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'phone', phone: { x: 330, y: lerp(1900, 1150, ease(clamp(q / 0.7))), rot: -0.15 }, wlWin: 0.03 }); }],
      [P(9) + 1.2, (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.scared, look: [-0.6, 1] }, zoom: 1.08 }); }],
      [P(10), (q, d) => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'wheel2', phone: { x: lerp(330, 380, dp), y: lerp(1250, 2100, ease(dp)), rot: -0.15 + dp * 1.6, glow: 1 - dp }, shake: 8 * Math.exp(-q * 3) }); }],
      [P(11), (q, d) => { o.cam = 'CAM EXT'; camOn(S, 40, -90, lerp(2.0, 2.4, q / d), t); drawWorld(t, S, { man: 'panic', ripple: { x: 40 } }); }],
      [P(11) + 1.1, (q, d) => { o.cam = 'CAM SUB'; camOn(S, 0, -80, lerp(1.2, 1.5, q / d), t); drawWorld(t, S, { man: 'panic', bub: [0, S.y - 20, 14, 220] }); }]]);
  } else if (t < P(16)) {
    o.clock = ck; o.pwr = true; o.water = (S.wl - 0.35) * 100; o.cabin = (S.inside - 0.25) * 100; o.door = t >= P(14); if (t >= P(15)) o.load = Math.round(lerp(900, 2400, clamp((t - P(15)) / 2)));
    shots(t, [[P(12), (q, d) => { o.cam = 'CAM EXT'; camOn(S, 0, -170, lerp(2.2, 2.6, q / d), t); drawWorld(t, S, { man: 'push' }); }],
      [P(13), (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.strain }, shake: 5, zoom: lerp(1.1, 1.22, q / d) }); }],
      [P(14), (q, d) => { o.cam = 'CAM EXT'; camOn(S, 40, -130, 2.1, t, { hand: 9 }); drawWorld(t, S, { man: 'push' }); }],
      [P(15), (q, d) => { o.cam = 'CAM SUB'; camOn(S, 0, -60, lerp(1.0, 1.3, q / d), t); drawWorld(t, S, { man: 'push', bub: [0, S.y - 20, 16, 220] }); }],
      [P(15) + 1.0, (q, d) => { o.cam = 'CAM SUB'; camAt(0, S.y - 70, 0.78, t); drawWorld(t, S, { man: 'push', bub: [60, S.y - 20, 20, 260] }); }]]);
  } else if (t < P(22)) {
    o.clock = ck; o.pwr = true; o.water = (S.wl - 0.35) * 100; o.cabin = (S.inside - 0.25) * 100;
    const kk = t - P(20);
    shots(t, [[P(16), () => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'wheel', wlWin: 0.12, wy: lerp(1800, 1560, seg(t, P(16), P(17))) }); }],
      [P(17), (q, d) => { o.cam = 'CAM FLOOR'; camOn(S, -10, -70, lerp(2.6, 3.0, q / d), t); drawWorld(t, S, { man: 'panic', pour: 1 }); }],
      [P(18), (q, d) => { o.cam = 'CAM SUB'; camOn(S, 0, -60, lerp(1.0, 0.9, q / d), t, { rot: lerp(0, -0.06, q / d) }); drawWorld(t, S, { man: 'panic', bub: [180, S.y - 100, 18, 200] }); }],
      [P(19), () => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'punch', wlWin: 0.3, wy: 1420, shake: 8 }); }],
      [P(20), () => { o.cam = 'CAM CABIN'; povScene(t, { hands: 'punch', wlWin: 0.3, wy: 1380, crack: clamp(kk / 0.08), shake: 26 * Math.exp(-kk * 6) }); flash = kk < 0.05 ? 0.25 : 0; }],
      [P(21), (q, d) => { o.cam = 'CAM EXT'; camOn(S, -20, -190, lerp(2.5, 2.9, q / d), t); drawWorld(t, S, { man: 'panic' }); }]]);
  } else if (t < P(24)) {
    o.clock = ck; o.pwr = true; o.water = (S.wl - 0.35) * 100; o.cabin = (S.inside - 0.25) * 100;
    S.windowDown = ease(seg(t, P(23), PE(23)));
    shots(t, [[P(22), (q, d) => { o.cam = 'CAM CABIN'; camOn(S, -30, -170, lerp(3.0, 3.4, q / d), t); drawWorld(t, S, { man: 'belt', belt: 1 - ease(seg(t, P(22) + 0.2, P(22) + 0.7)) }); }],
      [P(23), (q, d) => { o.cam = 'CAM CABIN'; camOn(S, 20, -180, 3.0, t); drawWorld(t, S, { man: 'button' }); }],
      [P(23) + 1.4, (q, d) => { o.cam = 'CAM EXT'; camOn(S, 0, -160, lerp(1.9, 1.7, q / d), t); drawWorld(t, S, { man: 'push' }); }]]);
  } else if (t < P(27)) {
    o.clock = ck; o.pwr = t < P(26) + 1.2; o.water = (S.wl - 0.35) * 100; o.cabin = (S.inside - 0.25) * 100; S.windowDown = 1;
    if (t >= P(26) + 1.2) { S.lights = clamp(1 - (t - P(26) - 1.2) / 0.5); S.cabinGlow = 0; dark = 0.25; }
    shots(t, [[P(24), (q, d) => { o.cam = 'CAM EXT'; camOn(S, 0, -170, lerp(2.0, 2.3, q / d), t); drawWorld(t, S, { man: 'panic' }); }],
      [P(25), (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.scared }, wy: lerp(1230, 1050, q / d), shake: 4, zoom: 1.12, glow: 0.7 }); }],
      [P(25) + 0.9, (q, d) => { o.cam = 'CAM SUB'; camOn(S, 0, -110, 1.5, t); drawWorld(t, S, { man: 'panic', bub: [0, S.y - 60, 14, 180] }); }],
      [P(26), (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.hold }, wy: lerp(1000, 800, q / d), shake: 5, zoom: 1.15, glow: 0.5 }); }],
      [P(26) + 1.2, (q, d) => { o.cam = 'CAM CABIN'; faceScene(t, { f: { ...FACE.hold, eye: 1.3 }, wy: lerp(760, 380, clamp(q / d)), shake: 4, zoom: 1.12, glow: 0.05 }); }]]);
  } else if (t < P(28)) {
    o.clock = ck; S = carS(ck, t, 0); S.windowDown = 1; S.lights = 0.9;
    const q = seg(t, P(27), PE(27) + 0.3), A = anchor(S, 40, -205), B = { x: A.x + 330, y: 85 }, k = ease(q);
    const sw = swimming(lerp(A.x, B.x, k), lerp(A.y, B.y, Math.pow(q, 0.8)), lerp(-0.25, -1.5707, ease(seg(q, 0, 0.5))), t, 'swim');
    o.cam = 'CAM SUB'; camAt(lerp(A.x, B.x, k) - 60, lerp(A.y, B.y, k) + 10, lerp(1.7, 1.15, q), t);
    drawWorld(t, S, { swimmer: sw, bub: [lerp(A.x, B.x, k), lerp(A.y, B.y, k), 16, 60] });
  } else if (t < P(29)) {
    o.clock = ck; S = carS(ck, t, 0); S.windowDown = 1; const q = seg(t, P(28), P(29)); S.lights = lerp(0.8, 0.25, q);
    shots(t, [[P(28), (q2, d) => { o.cam = 'CAM SUB'; camAt(0, lerp(150, 700, q2 / d), 0.85, t); drawWorld(t, S, { bub: [0, S.y - 60, 14, 120] }); }],
      [P(28) + 1.4, (q2, d) => { o.cam = 'CAM SURFACE'; S.y = 5000; camAt(330, 10, lerp(1.7, 1.5, q2 / d), t); drawWorld(t, S, { swimmer: swimming(330, 85, -1.5707, t, 'tread'), ripple: { x: 330 } }); }]]);
  } else {
    if (t >= P(32) + 1.0) hook(t - (P(32) + 1.0));
    else {
      o.cam = 'CAM BODY'; o.clock = 58; S = carS(64, t, 0); S.y = 5000; const k = t - P(29);
      camAt(330 + Math.sin(k * 0.5) * 40, 0 + Math.sin(t * 1.4) * 6, lerp(1.5, 1.8, clamp(k / 6)), t, { hand: 3 });
      drawWorld(t, S, { swimmer: swimming(330, 85 + Math.sin(t * 1.4) * 4, -1.5707, t, 'tread'), ripple: { x: 330 } });
      if (t >= P(30)) { showEnd = clamp((t - P(30)) / 0.3); hideCap = t < P(32); black = 0.35; }
    }
  }
  post(t, { glitch, dark });
  $('red').style.opacity = red; $('black').style.opacity = black; $('flash').style.opacity = flash; $('end').style.opacity = showEnd;
  hudSet(t, o); const ckp = chapter(t); captions(t, hideCap); badges(t); if (ckp >= 0 && ckp < 0.1) $('flash').style.opacity = Math.max(flash, 0.12);
  return true;
}
window.renderAt = renderAt;
await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load()));
renderAt(0); window.ready = true;
