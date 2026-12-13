import { W, H, clamp, lerp, ease, seg, wob, pw, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, badgesIn, chapterIn, punchK, stick, stroke, boot } from './kit.js';
const TM = await (await fetch('bear_timing.json')).json();
const P = i => TM.phrases[i].start;

const captions = makeCaptions(TM, new Set(['BEAR','RUN',"DON'T",'CALM','BIGGER','BACK','SLOWLY','SPRAY','DEAD','STOMACH','PREY','BLUFF','EYES','CHARGE']));
const COL = { col: '#e9f0f7', back: '#8795a6', cap: '#d6402f' };
const GY = -90, X = 300;
const sh = () => 0;
function sky(n, t) { screen(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mixc('#1d2b2a', '#0e1618', n)); g.addColorStop(0.55, mixc('#46604f', '#1b2a26', n)); g.addColorStop(1, mixc('#22342b', '#101a16', n)); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.fillStyle = 'rgba(230,240,210,.07)'; for (let i = 0; i < 4; i++) { const x = 150 + i * 260; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 140, 0); c.lineTo(x + 380 + Math.sin(t + i) * 30, 1300); c.lineTo(x + 120, 1300); c.fill(); } }
function pine(x, h, s, col) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 6; c.fillRect(x - 18 * s, GY - 80 * s, 36 * s, 80 * s); for (let i = 0; i < 4; i++) { const w = (190 - i * 38) * s, y = GY - 60 * s - i * h * 0.22; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h * 0.34); c.lineTo(x + w, y); c.closePath(); c.fill(); c.stroke(); } }
function forest(t, n) { layer(0.55, 0.55); for (let i = -8; i < 16; i++) pine(i * 330 + hash(i) * 90, 480, 1.1, mixc('#1c3328', '#0d1a14', n)); layer(0.8, 0.8); for (let i = -8; i < 16; i++) pine(i * 440 + 170 + hash(i + 5) * 110, 560, 1.25, mixc('#162a20', '#0a140f', n)); }
function ground(t, n) { layer(1, 1); const x0 = cam.x - 2400, x1 = cam.x + 2400; c.fillStyle = mixc('#3a3322', '#1f1b12', n); c.beginPath(); c.moveTo(x0, 3000); c.lineTo(x0, GY); c.lineTo(x1, GY); c.lineTo(x1, 3000); c.fill();
  c.fillStyle = 'rgba(90,70,40,.5)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(x0 + hash(i) * 4800, GY + 30 + hash(i + 4) * 120, 40, 8, 0, 0, 7); c.fill(); }
  c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, GY); c.lineTo(x1, GY); c.stroke(); }
function bear(x, t, o = {}) { layer(1, 1); const st = o.stand || 0, bob = Math.sin(t * (o.run ? 14 : 3)) * (o.run ? 10 : 4); c.save(); c.translate(x, GY + (o.dy || 0) + (o.run ? -Math.abs(bob) : 0)); c.scale(-1, 1); c.lineWidth = 7; c.strokeStyle = INK; const B = '#5a3b22', D = '#3d2615';
  if (st > 0.5) { c.fillStyle = D; c.beginPath(); c.ellipse(-40, -250, 70, 55, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = B; c.beginPath(); c.ellipse(0, -230, 150, 200, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = D; c.beginPath(); c.ellipse(70, -150, 38, 70, 0.5, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-70, -150, 38, 70, -0.5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = B; c.beginPath(); c.arc(0, -470, 78, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(-56, -535, 24, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(56, -535, 24, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b68b5c'; c.beginPath(); c.ellipse(-8, -450, 36, 28, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-14, -462, 8, 0, 7); c.fill(); c.beginPath(); c.arc(-34, -488, 7, 0, 7); c.fill(); c.beginPath(); c.arc(22, -488, 7, 0, 7); c.fill(); }
  else { const lg = Math.sin(t * (o.run ? 14 : 3)) * (o.run ? 40 : 10); c.fillStyle = D; for (const [dx, a] of [[110, 1], [70, -1], [-70, 1], [-110, -1]]) { c.save(); c.translate(dx, -90); c.rotate(a * lg * 0.012); c.fillRect(-22, 0, 44, 90); c.strokeRect(-22, 0, 44, 90); c.restore(); }
    c.fillStyle = B; c.beginPath(); c.ellipse(0, -170, 210, 105, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-90, -250, 90, 70, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = B; c.beginPath(); c.arc(-200, -180 + bob, 70, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(-170, -245 + bob, 22, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#b68b5c'; c.beginPath(); c.ellipse(-250, -160 + bob, 32, 24, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(-255, -168 + bob, 7, 0, 7); c.fill(); c.beginPath(); c.arc(-215, -205 + bob, 7, 0, 7); c.fill(); }
  c.restore(); }
function spray(x, y, k) { if (k <= 0) return; layer(1, 1); for (let i = 0; i < 26; i++) { const q = (k * 1.6 + i / 26) % 1, px = x + q * 520, py = y + (hash(i) - 0.5) * 120 * q + 30 * q; c.fillStyle = `rgba(255,150,60,${0.6 * (1 - q)})`; c.beginPath(); c.arc(px, py, 20 + q * 70, 0, 7); c.fill(); } }
const man = (x, y, t, o = {}) => stick(x, y, Object.assign({ t, dir: 1, face: 'scared', arms: 'hang' }, COL, o));
function scene(tt, t, o = {}) { const x = o.x ?? X; camAt(o.cx ?? x + 160, o.cy ?? GY - 200, o.z ?? 0.8, t, { hand: o.hand ?? 6 }); sky(o.n || 0, t); forest(t, o.n || 0); ground(t, o.n || 0);
  if (o.bear !== undefined) bear(o.bear, t, { stand: o.stand, run: o.run }); if (o.spray) spray(x + 90, GY - 150, o.spray); layer(1, 1);
  man(x, GY, t, { face: o.face, arms: o.arms, crouch: o.crouch || 0, walk: o.walk, amp: o.walk !== undefined ? 1 : 0, lean: o.lean || 0, sweat: o.sweat, dir: o.dir || 1 }); return { bloom: 0.35, glitch: 0 }; }
function lying(tt, t, bx) { camAt(450, GY - 130, 0.85, t, { hand: 5 }); sky(0, t); forest(t, 0); ground(t, 0); bear(bx, t, {}); layer(1, 1); c.save(); c.translate(X, GY - 24); c.rotate(-1.52); stick(0, 0, Object.assign({ t, dir: 1, face: 'pain', arms: 'hang', amp: 0 }, COL)); c.restore(); return { bloom: 0.35, glitch: 0.05 }; }
function speedCmp(tt, t) { screen(); c.fillStyle = '#0e1618'; c.fillRect(0, 0, W, H); const k = ease(tt / 1.2); c.fillStyle = '#e9f0f7'; c.font = '52px IE'; c.textAlign = 'center'; c.fillText('TOP SPEED  KM/H', 540, 560);
  const bars = [[300, 'YOU', '25', 250, '#35e08a'], [680, 'BEAR', '60', 600, '#ff6a50']]; const base = 1180;
  for (const [x, lab, val, hh, col] of bars) { const h = hh * k; c.fillStyle = INK; c.fillRect(x - 105, base - h - 5, 210, h + 10); c.fillStyle = col; c.fillRect(x - 100, base - h, 200, h); c.fillStyle = '#fff'; c.font = '46px IE'; c.fillText(lab, x, base + 52); c.font = '70px IB'; c.fillStyle = INK; c.fillText(val, x, base - h / 2 + 24); } return { bloom: 0.3, vig: 0.7 }; }

const DIST = [[0, 40], [P(1), 30], [P(3), 30], [P(5), 12], [P(12), 12], [P(13), 18], [P(14), 25], [P(19), 25], [P(20), 80], [61, 80]];
const RISK = [[0, 10], [P(1), 30], [P(3), 55], [P(4), 90], [P(7), 80], [P(8), 40], [P(12), 25], [P(14), 40], [P(17), 85], [P(19), 40], [P(20), 8], [61, 5]];
function hud(t) {
  $('rec').querySelector('i').style.opacity = Math.floor(t * 1.6) % 2 ? 0.15 : 1; $('tc').textContent = `T+${String(Math.floor(pw(t, [[P(1), 0], [P(19), 4], [P(20), 9], [61, 9]]))).padStart(2, '0')}:00 MIN`;
  const d = pw(t, DIST), r = pw(t, RISK), crit = r > 60;
  $('data').innerHTML = `<span class="${crit ? 'crit' : ''}">${crit ? 'DANGER  ⚠' : 'SAFE      '}</span><br>BEAR  ${d.toFixed(0).padStart(5)} M<br><span class="${crit ? 'crit' : ''}">RISK  ${String(Math.round(r)).padStart(5)} %</span>`;
}
const CHAPS = [[P(1), 'ENCOUNTER', '30 METERS'], [P(4), 'MYTH', "DON'T RUN"], [P(7), 'WHAT WORKS', 'STAY CALM'], [P(20), 'SILENCE', 'SAFE']];
const BADGES = [[1.0, P(1), 'r', '[!] BEAR TRAIL'], [P(1), P(3), 'r', '[!] 30 M AWAY'], [P(4), P(7), 'r', "[!] DON'T RUN"], [P(8), P(9), 'g', '[✓] STAY CALM'], [P(9), P(10), 'g', '[✓] LOW VOICE'], [P(10), P(11), 'g', '[✓] ARMS UP'], [P(11), P(12), 'a', "[!] DON'T STARE"], [P(12), P(14), 'g', '[✓] BACK AWAY SLOWLY'], [P(15), P(16), 'a', '[!] IT IS A BLUFF'], [P(16), P(17), 'g', '[✓] BEAR SPRAY'], [P(18), P(20), 'g', '[✓] PLAY DEAD'], [P(20), P(22), 'g', '[✓] SAFE']];
const PUNCH = [P(1), P(4), P(5), P(8), P(12), P(14), P(17), P(20)];

function renderAt(t) {
  let fx = {}, dark = 0, end = 0, red = 0;
  const S = [
    [0, tt => fx = scene(tt, t, { x: -200 + t * 110, cx: t * 110 + 330, walk: t * 9, face: 'calm', arms: 'swing', bear: 650, stand: 1, z: 0.7 })],
    [P(1), tt => fx = scene(tt, t, { z: 0.65, cx: 520, bear: 700, stand: 1, face: 'scared' })],
    [P(2), tt => fx = scene(tt, t, { z: 1.7, cy: GY - 220, bear: 700, stand: 1, face: 'scared', arms: 'hang', sweat: 1, cx: 420 })],
    [P(3), tt => fx = scene(tt, t, { z: 0.8, cx: 480, bear: 720, stand: 0, face: 'scared', lean: 0.15 })],
    [P(4), tt => { fx = scene(tt, t, { z: 2.2, cy: GY - 200, face: 'pain', bear: 720, sweat: 1, cx: 420 }); red = 0.4; }],
    [P(5), tt => fx = speedCmp(tt, t)],
    [P(6), tt => { fx = scene(tt, t, { x: X + tt * 300, cx: 600 + tt * 300, z: 0.7, walk: t * 14, arms: 'swing', face: 'scared', bear: 900 + tt * 520 - tt * 0, run: 1, lean: 0.2 }); red = 0.35; }],
    [P(7), tt => { fx = scene(tt, t, { z: 1.0, bear: 500, face: 'tired', sweat: 1 }); }],
    [P(8), tt => fx = scene(tt, t, { z: 1.2, cy: GY - 180, face: 'calm', bear: 800, stand: 0 })],
    [P(9), tt => fx = scene(tt, t, { z: 1.7, cy: GY - 230, face: 'calm', bear: 800, arms: 'wave' })],
    [P(10), tt => fx = scene(tt, t, { z: 1.0, face: 'calm', arms: 'up', bear: 800, stand: 0 })],
    [P(11), tt => fx = scene(tt, t, { z: 1.8, cy: GY - 250, face: 'calm', arms: 'up', bear: 780, stand: 1, cx: 500 })],
    [P(12), tt => fx = scene(tt, t, { x: X - tt * 90, cx: X + 220 - tt * 90, z: 0.8, walk: t * 4, amp: 1, face: 'calm', arms: 'up', bear: 780 })],
    [P(13), tt => fx = scene(tt, t, { x: X - 90 - tt * 120, cx: X + 100 - tt * 120, z: 0.8, walk: t * 4, face: 'calm', arms: 'up', bear: 760 })],
    [P(14), tt => fx = scene(tt, t, { z: 1.0, cx: 560, bear: 650, stand: 1, face: 'scared' })],
    [P(15), tt => fx = scene(tt, t, { z: 1.9, cy: GY - 200, bear: 600, face: 'calm', sweat: 1, cx: 440 })],
    [P(16), tt => fx = scene(tt, t, { z: 0.9, cx: 520, face: 'calm', arms: 'reach', spray: tt * 0.6 + 0.1, bear: 760 })],
    [P(17), tt => { fx = scene(tt, t, { x: X, z: 0.85, cx: 450, face: 'scared', bear: 440, run: 1, stand: 0 }); red = 0.4; }],
    [P(18), tt => fx = lying(tt, t, 640)],
    [P(19), tt => { fx = lying(tt, t, 560 + tt * 40); dark = 0.15; }],
    [P(20), tt => { fx = scene(tt, t, { x: 300, z: 0.8, cx: 520, bear: 1500 - tt * 200, face: 'relief', arms: 'up', n: 0.4 }); }],
    [P(21), tt => { fx = scene(tt, t, { z: 1.5, cy: GY - 170, face: 'relief', arms: 'up', n: 0.6 }); }],
    [P(22), tt => { fx = scene(tt, t, { z: 0.85, face: 'relief', n: 0.6 }); end = clamp(tt / 0.3); dark = 0.45; }],
    [P(24), tt => fx = scene(tt, t, { x: -200 + tt * 110, cx: tt * 110 + 330, walk: t * 9, face: 'calm', arms: 'swing', bear: 650, stand: 1, z: 0.7 })],
  ];
  shots(t, S);
  post(t, Object.assign({ glitch: 0, dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  $('red').style.opacity = red; $('black').style.opacity = 0; $('flash').style.opacity = 0; $('end').style.opacity = end;
  hud(t); chapterIn(t, CHAPS); captions(t, false); badgesIn(t, BADGES);
  if (end > 0) $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
