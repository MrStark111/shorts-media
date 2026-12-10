import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('avalanche_timing.json')).json();
const P = i => TM.phrases[i].start;
const captions = makeCaptions(TM, new Set(["DON'T", 'AVALANCHE', 'SECONDS', 'SIDEWAYS', 'SCREAM', 'CONCRETE', 'SWIM', 'SPIT']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };

// ---------- décor ----------
const RID = [{ f: 0.12, z: 0.2, amp: 330, base: -250, sd: 1, col: '#33475f' }, { f: 0.3, z: 0.45, amp: 240, base: -120, sd: 2, col: '#2a3b50' }, { f: 0.6, z: 0.75, amp: 140, base: -20, sd: 3, col: '#1c2a3b' }];
const ridge = (L, x) => L.base - L.amp * (0.5 + 0.4 * Math.sin(x * 0.0017 + L.sd * 3) + 0.25 * Math.abs(Math.sin(x * 0.0049 + L.sd * 7)) + 0.07 * Math.sin(x * 0.019 + L.sd));
function sky(n) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#0b1830', '#030510', n)); g.addColorStop(0.45, mixc('#4a6e98', '#101a30', n)); g.addColorStop(0.7, mixc('#a8c4de', '#26385a', n)); g.addColorStop(1, mixc('#cfe0ee', '#2a3c5c', n)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function peaks(n = 0) { RID.forEach(L => { layer(L.f, L.z); const x0 = cam.x * L.f - 2600, x1 = cam.x * L.f + 2600; c.fillStyle = mixc(L.col, '#0a1220', n); c.beginPath(); c.moveTo(x0, 3000); for (let x = x0; x <= x1; x += 30) c.lineTo(x, ridge(L, x)); c.lineTo(x1, 3000); c.fill(); c.strokeStyle = `rgba(235,244,255,${0.5 * (1 - n)})`; c.lineWidth = 4; c.beginPath(); for (let x = x0; x <= x1; x += 30) c.lineTo(x, ridge(L, x) + 3); c.stroke(); }); }
function snowGround(n = 0, tilt = 0) { layer(1, 1); const x0 = cam.x - 3000, x1 = cam.x + 3000; const g = c.createLinearGradient(0, 0, 0, 500); g.addColorStop(0, mixc('#e8f1f9', '#1a2640', n)); g.addColorStop(1, mixc('#b9cfe3', '#101a2e', n)); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0 - tilt * x0 * 0.0); c.lineTo(x1, 0); c.lineTo(x1, 3000); c.lineTo(x0, 3000); c.fill(); c.strokeStyle = 'rgba(40,70,110,.25)'; c.lineWidth = 3; for (let k = 0; k < 12; k++) { const y = 18 + k * k * 8; c.beginPath(); for (let x = x0; x <= x1; x += 50) c.lineTo(x, y + Math.sin(x * 0.012 + k * 2) * 5); c.stroke(); } }
function pines(a = 1) { layer(1.5, 1.2); const base = Math.floor(cam.x * 1.5 / 800) * 800; for (let i = -4; i < 5; i++) { const x = base + i * 800 + hash(i + base) * 260, h = 380 + hash(i * 3 + base) * 260; c.fillStyle = INK; c.beginPath(); c.moveTo(x - 80, 40); c.lineTo(x, 40 - h); c.lineTo(x + 80, 40); c.fill(); c.fillStyle = `rgba(210,225,240,${0.5 * a})`; c.beginPath(); c.moveTo(x - 30, 40 - h * 0.7); c.lineTo(x, 40 - h); c.lineTo(x + 30, 40 - h * 0.7); c.fill(); } }
// nuage de poudre : boules blanches pulsantes
function cloud(cx, cy, w, h, t, a = 1, tint = '255,255,255') { for (let i = 0; i < 46; i++) { const k = i / 46, x = cx + (hash(i) - 0.5) * w, y = cy - hash(i + 20) * h * (0.4 + 0.6 * (1 - Math.abs(hash(i) - 0.5) * 1.4)), r = 90 + hash(i + 9) * 170 + 30 * Math.sin(t * 6 + i); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${tint},${0.92 * a})`); g.addColorStop(0.7, `rgba(${tint},${0.5 * a})`); g.addColorStop(1, `rgba(${tint},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } }
function flakes(t, n, spd = 1, a = 0.7, rgb = '255,255,255') { screen(); for (let i = 0; i < n; i++) { const x = (hash(i) * W + t * 220 * spd * (0.4 + hash(i + 3))) % W, y = ((hash(i + 9) * H + t * 520 * spd * (0.3 + hash(i + 1))) % H); c.fillStyle = `rgba(${rgb},${a * (0.3 + 0.7 * hash(i + 5))})`; c.beginPath(); c.arc(x, y, 2 + hash(i + 7) * 6, 0, 7); c.fill(); } }
const skier = (x, t, o = {}) => stick(x, 0, Object.assign({ s: 1, dir: 1, walk: t * (o.pace || 9), amp: 1, t, lean: 0.22, arms: 'reach', face: 'scared' }, COL, o));
function skis(x, ang = 0) { c.save(); c.translate(x, 6); c.rotate(ang); c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(-90, 0); c.lineTo(110, 0); c.stroke(); c.strokeStyle = '#e8873a'; c.lineWidth = 8; c.stroke(); c.restore(); }

// ---------- plans « surface » ----------
function hookRun(tt, t) { // le skieur, minuscule, devant un mur blanc géant
  const x = tt * 260; camAt(x + 120, -230, lerp(0.7, 0.62, tt / 2), t, { hand: 7 });
  sky(0); peaks(); snowGround(); layer(1, 1); cloud(x - 900 + tt * 110, 80, 1400, 900, t, 1); cloud(x - 700, 90, 900, 520, t + 3, 0.9); layer(1, 1); skis(x); skier(x, t, { pace: 12 });
  flakes(t, 90, 2.2, 0.8); return { bloom: 0.5 };
}
function slabBreak(tt, t) { // vue haute : la fissure part, la plaque glisse
  camAt(0, -500, 0.55, t, { hand: 3, rot: -0.04 }); sky(0); peaks(); snowGround();
  layer(1, 1); const k = ease(tt / 1.6);
  c.strokeStyle = '#0b1a2e'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-1100, -330); for (let i = 0; i <= 22; i++) { const x = -1100 + i * 100 * k * 2; if (x > 1100) break; c.lineTo(x, -330 + (hash(i * 3.1) - 0.5) * 70); } c.stroke();
  c.save(); c.translate(0, k * k * 60); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(-1100, -330, 2200 * Math.min(1, k * 1.4), 330 + 40); c.restore();
  skis(30); skier(30, t, { amp: 0.2, pace: 3, face: 'scared', lean: 0.1, arms: 'hang' });
  return { heat: 0, bloom: 0.3 };
}
function faceShot(tt, t, o = {}) { camAt(60, -215, 2.2 + tt * 0.08, t, { hand: 7 }); sky(o.n || 0); peaks(o.n || 0); snowGround(o.n || 0); layer(1, 1); stick(0, 0, Object.assign({ t, face: o.face || 'scared', lean: 0.12, sweat: 0 }, COL)); if (o.snow) flakes(t, 70, 1.6, 0.6); return { bloom: 0.3 }; }
function runDown(tt, t) { // erreur : course droit devant, le nuage rattrape
  const x = tt * 300; camAt(x + 250, -230, 0.8, t, { hand: 9 }); sky(0); peaks(); snowGround(); layer(1, 1); const gap = lerp(1100, -300, ease(tt / 2.2)); cloud(x - gap - 300, 80, 1500, 900, t, 1); layer(1, 1); skis(x); skier(x, t, { pace: 13 }); flakes(t, 90, 2.5, 0.8); return { bloom: 0.5, glitch: tt > 1.8 ? 0.4 : 0 };
}
function sideways(tt, t) { // vue du dessus : il file en diagonale vers le bord, la coulée passe à côté
  camAt(0, -300, 0.58, t, { hand: 4 }); sky(0); peaks(); snowGround(); layer(1, 1);
  c.save(); c.fillStyle = 'rgba(90,120,160,.35)'; c.fillRect(-2000, -20, 4000, 18); c.restore();
  const k = ease(tt / 2.0); const sx = lerp(0, -520, k), sy = lerp(0, 0, k);
  cloud(lerp(-300, 900, ease(tt / 2.2)), 120, 800, 700, t, 1); skis(sx, 0.1); skier(sx, t, { dir: -1, pace: 12, lean: 0.25 });
  pines(); flakes(t, 50, 1.8, 0.7); return { bloom: 0.4 };
}
function treeGrab(tt, t) { camAt(-60, -250, lerp(1.1, 1.5, tt / 2.4), t, { hand: 6 }); sky(0); peaks(); snowGround(); layer(1, 1); c.fillStyle = INK; c.beginPath(); c.moveTo(-230, 20); c.lineTo(-130, -520); c.lineTo(-30, 20); c.fill(); c.fillStyle = '#d9e8f4'; c.beginPath(); c.moveTo(-190, -260); c.lineTo(-130, -520); c.lineTo(-70, -260); c.fill();
  const x = lerp(260, -30, ease(tt / 1.6)); skis(x); stick(x, 0, Object.assign({ t, walk: t * 10, lean: 0.3, arms: 'reach', face: 'scared', dir: -1 }, COL));
  cloud(lerp(900, 240, ease(tt / 2.2)), 80, 1000, 700, t, 1); flakes(t, 80, 2.2, 0.8); return { bloom: 0.5 };
}
function hit(tt, t) { camAt(0, -200, 1.0 - tt * 0.1, t, { hand: 30 }); sky(0.2); peaks(0.2); snowGround(0.1); layer(1, 1); cloud(0, -100, 2600, 1500, t, 1); screen(); c.fillStyle = `rgba(255,255,255,${0.9 * clamp(1 - tt / 0.5)})`; c.fillRect(0, 0, W, H); flakes(t, 140, 4, 0.9); layer(1, 1); stick(lerp(-300, 0, ease(tt / 0.4)), -100 - tt * 40, Object.assign({ t, face: 'scared', arms: 'up', lean: -0.5 + tt }, COL)); return { glitch: 0.5, bloom: 0.8 }; }

// ---------- plans « sous la neige » ----------
function snowBG(t, depth = 0.5) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#c9ddee', '#1b2d49', depth)); g.addColorStop(1, mixc('#8fb0cf', '#0a1428', depth)); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { const x = hash(i) * W, y = hash(i + 4) * H; c.fillStyle = `rgba(255,255,255,${0.1 + 0.2 * hash(i + 8)})`; c.fillRect(x, y, 3 + hash(i + 2) * 8, 3 + hash(i + 6) * 4); } }
function swim(tt, t, o = {}) {
  camAt(0, -260, 0.95, t, { hand: 10, rot: Math.sin(t * 3) * 0.12 }); snowBG(t, 0.15); flakes(t, 140, 5, 0.85); layer(1, 1);
  c.save(); c.rotate(Math.sin(t * 4) * 0.35 - 0.3); stick(0, 60, Object.assign({ t, walk: t * 14, amp: 1, arms: 'up', face: 'scared', lean: 0.35 }, COL)); c.restore();
  cloud(-260 - tt * 160, -60, 700, 500, t, 0.5); cloud(300 + tt * 120, 120, 700, 500, t + 2, 0.4); return { glitch: 0.2, bloom: 0.5 };
}
function surfaceReach(tt, t) { camAt(0, -300, 0.9, t, { hand: 8 }); snowBG(t, 0.1); flakes(t, 120, 4.5, 0.85); layer(1, 1); const up = -tt * 70;
  c.save(); c.rotate(-0.25); stick(0, 80 + up, Object.assign({ t, walk: t * 12, arms: 'up', face: 'pain', lean: 0.4 }, COL)); c.restore(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-500, -380); c.lineTo(500, -380); c.stroke();
  badgeArrow(0, -470, 'SURFACE', t); return { bloom: 0.4 }; }
function badgeArrow(x, y, s, t) { c.fillStyle = 'rgba(40,200,120,.95)'; c.font = '40px IE'; c.textAlign = 'center'; c.fillText(s, x, y - 14 + Math.sin(t * 7) * 6); c.beginPath(); c.moveTo(x - 24, y); c.lineTo(x + 24, y); c.lineTo(x, y + 32); c.fill(); }
function frozen(tt, t) { // coupe en bloc : la neige durcit autour d'une silhouette figée
  const k = ease(tt / 2.0); camAt(0, -280, 0.9, t, { hand: 3 }); snowBG(t, 0.45 + 0.3 * k); layer(1, 1);
  c.fillStyle = `rgba(210,230,250,${0.15 + 0.5 * k})`; c.strokeStyle = `rgba(255,255,255,${0.5 * k})`; c.lineWidth = 5; for (let i = 0; i < 18; i++) { const x = -520 + hash(i) * 1040, y = -700 + hash(i + 3) * 760, r = 40 + hash(i + 5) * 90; c.beginPath(); c.moveTo(x - r, y); c.lineTo(x, y - r * 0.7); c.lineTo(x + r, y); c.lineTo(x, y + r * 0.7); c.closePath(); c.fill(); c.stroke(); }
  c.save(); c.rotate(-0.15); stick(0, 40, Object.assign({ t, amp: 0, arms: 'up', face: 'pain', lean: 0.2 }, COL)); c.restore(); return { bloom: 0.2, tint: `rgba(60,100,170,${0.22 * k})` };
}
function pocket(tt, t, o = {}) { // gros plan : poche d'air devant le visage
  camAt(30, -250, 2.3, t, { hand: 3 }); snowBG(t, 0.55); layer(1, 1);
  const grow = ease(tt / 1.2) * (o.grow ?? 1); glow(70, -255, 230 * grow + 40, '170,225,255', 0.45); c.fillStyle = 'rgba(15,30,55,.85)'; c.beginPath(); c.ellipse(80, -250, 130 * grow + 30, 110 * grow + 30, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(200,235,255,.8)'; c.lineWidth = 5; c.stroke();
  stick(0, 0, Object.assign({ t, face: o.face || 'scared', arms: o.hands ? 'hang' : 'hang', lean: 0.1 }, COL));
  if (o.hands) { c.fillStyle = COL.back; c.strokeStyle = INK; c.lineWidth = 6; for (let i = 0; i < 2; i++) { c.beginPath(); c.roundRect(20 + i * 22, -300 + i * 12, 70, 34, 16); c.fill(); c.stroke(); } }
  if (o.breath) { for (let i = 0; i < 5; i++) { const k = (t * 0.6 + i / 5) % 1; c.fillStyle = `rgba(220,240,255,${0.5 * (1 - k)})`; c.beginPath(); c.arc(90 + k * 40, -250 - k * 60, 10 + k * 26, 0, 7); c.fill(); } }
  if (o.spit) { const k = (tt / 1.4); const y = -230 + (k > 0.3 ? (k - 0.3) * 520 : 0); c.fillStyle = 'rgba(190,235,255,.95)'; c.beginPath(); c.ellipse(110, y, 9, 14, 0, 0, 7); c.fill(); if (k > 0.5) { c.fillStyle = 'rgba(40,200,120,.95)'; c.font = '48px IE'; c.textAlign = 'center'; c.fillText('DOWN ↓', 260, -60); } }
  return { bloom: 0.3, tint: 'rgba(30,60,120,.18)' };
}
function handUp(tt, t) { camAt(0, -400, 0.8, t, { hand: 4 }); snowBG(t, 0.5 - 0.3 * ease(tt / 2)); layer(1, 1); const k = ease(tt / 1.8);
  c.save(); c.rotate(-0.1); stick(0, 100, Object.assign({ t, arms: 'hang', face: 'pain', lean: 0.1 }, COL)); c.restore();
  c.strokeStyle = COL.back; c.lineWidth = 36; c.lineCap = 'round'; c.beginPath(); c.moveTo(70, -30); c.lineTo(100, lerp(-30, -760, k)); c.stroke(); c.strokeStyle = COL.col; c.lineWidth = 24; c.stroke(); c.fillStyle = COL.col; c.beginPath(); c.arc(100, lerp(-30, -760, k) - 20, 30, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.beginPath(); c.moveTo(-500, -820); c.lineTo(500, -820); c.stroke(); return { bloom: 0.4 }; }
function silence(tt, t) { camAt(0, -250, 1.6 - tt * 0.05, t, { hand: 2 }); snowBG(t, 0.9); layer(1, 1); glow(60, -250, 220, '120,170,255', 0.18); stick(0, 0, Object.assign({ t, face: 'calm', amp: 0, lean: 0.1 }, COL));
  for (let i = 0; i < 4; i++) { const k = (t * 0.5 + i / 4) % 1; c.strokeStyle = `rgba(255,70,50,${0.5 * (1 - k)})`; c.lineWidth = 6; c.beginPath(); c.arc(150, -250, 40 + k * 200, -0.9, 0.9); c.stroke(); } // cri étouffé
  c.fillStyle = '#ff4433'; c.font = '120px IB'; c.textAlign = 'center'; c.globalAlpha = 0.9; c.fillText('✕', 330, -190); c.globalAlpha = 1; return { tint: 'rgba(0,10,40,.28)', bloom: 0.2 }; }
function rescue(tt, t, o = {}) { // surface : sondes et pelles, enfin la lumière
  camAt(o.cx ?? 0, -230, o.z || 0.9, t, { hand: 4 }); sky(0.1); peaks(0.1); snowGround(0.05); layer(1, 1);
  const dig = (x, ph) => { stick(x, 0, Object.assign({ t, crouch: 1, arms: 'dig', face: 'scared', dir: x < 0 ? 1 : -1, col: '#ffcf33', back: '#9a7a1a', cap: '#2a6bd6' }, { t: t + ph })); };
  dig(-260, 0); dig(300, 0.5); for (let i = 0; i < 12; i++) { const k = (t * 1.4 + i * 0.1) % 1; c.fillStyle = `rgba(240,248,255,${1 - k})`; c.beginPath(); c.arc(20 + hash(i) * 40 - k * 80 * (hash(i + 1) - 0.5) * 2, -k * 140, 8, 0, 7); c.fill(); }
  c.fillStyle = INK; c.fillRect(8, -330, 6, 330); c.fillStyle = '#e8873a'; c.fillRect(8, -330, 6, 60); // sonde
  if (o.hand) { const k = ease(o.hand); c.strokeStyle = COL.col; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.moveTo(10, 8); c.lineTo(10, lerp(8, -150, k)); c.stroke(); }
  flakes(t, 40, 0.8, 0.5); return { bloom: 0.5 };
}
function endShot(tt, t) { camAt(0, -230, 0.8, t, { hand: 3 }); sky(0); peaks(); snowGround(); layer(1, 1); skis(0); stick(0, 0, Object.assign({ t, face: 'relief', arms: 'up', amp: 0 }, COL)); glow(540, 120, 500, '255,240,200', 0.25); return { bloom: 0.6 }; }

// ---------- HUD ----------
const DEPTH = [[0, 0], [P(8), 0], [P(9), 0.6], [P(13), 1.2], [P(17), 0.7], [P(22), 0.7], [P(24), 0.2], [61, 0]];
const AIR = [[0, 100], [P(14), 100], [P(16), 60], [P(19), 48], [P(22), 30], [P(24), 30], [P(25), 85], [61, 100]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1;
  const m = t < P(8) ? 0 : pw(t, [[P(8), 0], [P(22), 15], [P(24), 15], [61, 15]]); $('tc').textContent = `T+${String(Math.floor(m)).padStart(2, '0')}:00 MIN`;
  const d = pw(t, DEPTH), a = pw(t, AIR);
  $('data').innerHTML = `<span class="${t < P(8) ? 'crit' : ''}">SLOPE     ${t < P(1) ? '  38°' : '  38° ⚠'}</span><br>BURIAL    ${d.toFixed(1).padStart(5)} M<br><span class="${a < 50 ? 'crit' : ''}">AIR       ${String(Math.round(a)).padStart(5)} %</span>`;
}
const CHAPS = [[P(1), 'SLAB', 'IT BREAKS'], [P(8), 'IMPACT', 'T+0'], [P(12), 'BURIED', 'IT SETS'], [P(22), 'MIN 15', 'RESCUE']];
const BADGES = [[1.0, P(1), 'r', '[!] 38° SLOPE · SLAB'], [P(3), P(5), 'r', "[!] DON'T SKI DOWN"], [P(6), P(8), 'g', '[✓] MOVE SIDEWAYS'], [P(9), P(12), 'a', '[!] SWIM · STAY UP'],
  [P(14), P(17), 'g', '[✓] AIR POCKET'], [P(18), P(20), 'r', "[!] DON'T SCREAM"], [P(21), P(22), 'g', '[✓] SPIT TEST'], [P(24), P(26), 'g', '[✓] FOUND FAST = SURVIVE']];
const PUNCH = [P(1), P(5), P(8), P(13), P(17), P(22), P(25)];

// ================= montage =================
function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => fx = hookRun(tt, t)], [1.9, tt => fx = slabBreak(tt, t)],
    [P(1), tt => fx = slabBreak(tt + 1.6, t)],
    [P(2), tt => fx = faceShot(tt, t, { snow: 1 })],
    [P(3), tt => fx = runDown(tt, t)],
    [P(4), tt => { fx = faceShot(tt, t, { face: 'pain', snow: 1 }); red = 0.5 * clamp(1 - tt / 1); }],
    [P(5), tt => fx = runDown(tt + 1, t)],
    [P(6), tt => fx = sideways(tt, t)],
    [P(7), tt => fx = treeGrab(tt, t)],
    [P(8), tt => fx = hit(tt, t)],
    [P(9), tt => fx = swim(tt, t)],
    [P(10), tt => fx = surfaceReach(tt, t)],
    [P(11), tt => fx = swim(tt + 2, t)],
    [P(12), tt => fx = frozen(tt, t)],
    [P(13), tt => fx = frozen(tt + 2, t)],
    [P(14), tt => fx = pocket(tt, t, { hands: 0, grow: 0.5 })],
    [P(15), tt => fx = pocket(tt, t, { hands: 1, grow: 1 })],
    [P(16), tt => fx = pocket(tt + 1, t, { hands: 1, grow: 1, breath: 1, face: 'calm' })],
    [P(17), tt => fx = handUp(tt, t)],
    [P(18), tt => fx = silence(tt, t)],
    [P(19), tt => fx = pocket(tt, t, { hands: 0, grow: 1, breath: 1, face: 'calm' })],
    [P(20), tt => fx = pocket(tt + 2, t, { hands: 0, grow: 1, face: 'scared' })],
    [P(21), tt => fx = pocket(tt, t, { grow: 1, spit: 1, face: 'calm' })],
    [P(22), tt => fx = rescue(tt, t, { cx: 0 })],
    [P(23), tt => fx = rescue(tt + 1, t, { z: 1.3, cx: 100 })],
    [P(24), tt => fx = rescue(tt, t, { z: 1.4, cx: 0, hand: clamp(tt / 1.2) })],
    [P(25), tt => fx = endShot(tt, t)],
    [P(26), tt => { fx = endShot(tt + 1, t); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(28), tt => fx = hookRun(tt, t)],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = 0; $('end').style.opacity = end;
  hud(t); const ck = chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (ck >= 0 && ck < 0.1) $('flash').style.opacity = 0.14;
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
