// "3 Sorries" — Roblox Story (règles laSenu : lieux vivants, plans à plusieurs, personnages de profil qui se font face, sous-titres en bas)
import { W, H, clamp, lerp, ease, seg, wob, hash, INK, $, mixc, c, cam, camAt, layer, screen, glow, shots, post, makeCaptions, chapterIn, punchK, blocky, boot } from './kit.js';
const TM = await (await fetch('sorry_timing.json')).json();
const P = i => TM.phrases[i].start, PE = i => TM.phrases[i].end;
const WT = (p, w, n = 0) => { const L = TM.words.filter(x => x.p === p && x.w.toUpperCase().replace(/[^A-Z]/g, '').startsWith(w)); return (L[n] || L[0] || { start: P(p) }).start; };
const YEL = '#ffd24a', RED = '#ff5a4a', GRN = '#6bffa8';
const SPK = {}; TM.phrases.forEach((p, i) => { if (p.voice === 'am_puck') SPK[i] = '#8fffc0'; else if (p.voice === 'bf_emma') SPK[i] = '#ffb3d9'; else if (p.voice === 'af_nicole') SPK[i] = '#c9b3ff'; });
const captions = makeCaptions(TM, new Set(['SORRY', 'SORRIES', 'THREE', 'DING', 'SNEEZED', 'FELL', 'RUINED', 'NOTHING', 'FOREVER', 'JAR', 'SHOW', 'PERFECT', 'HAMMER', 'BELL', 'FRIDAY']), SPK);

// ---------- personnages ----------
const LEO = { shirt: '#f2b62a', pants: '#2b4a8a', skin: '#e0b04a', hair: '#4a2a12', cap: '#e0352a', s: 1.45, logo: '#e0352a' };
const KAI = { shirt: '#2fb873', pants: '#2a2a3a', skin: '#a8743a', hair: '#151515', phones: 1, s: 1.45 };
const PELL = { shirt: '#e07aa8', pants: '#5a3a5a', skin: '#e8c070', hair: '#d8dde2', bun: 1, apron: '#fbf6ee', s: 1.5 };
const MOM = { shirt: '#8a6ad8', pants: '#2a2a40', skin: '#a8743a', hair: '#2a1a10', long: 1, s: 1.55 };
const EXT = [{ shirt: '#5a7aa0', pants: '#33384a', skin: '#d8b04a', hair: '#333' }, { shirt: '#a07a5a', pants: '#3a3340', skin: '#c99a3a', hair: '#5a3a1a', long: 1 }, { shirt: '#6a9a7a', pants: '#2f3440', skin: '#e0b84a', hair: '#222' }, { shirt: '#9a6a8a', pants: '#333344', skin: '#b8844a', hair: '#bbb' }, { shirt: '#7a8ab0', pants: '#2a2a33', skin: '#d8b04a', hair: '#3a2410', long: 1 }, { shirt: '#b09060', pants: '#3a3a44', skin: '#a8743a', hair: '#111' }];

function rb(x, y, w, h, r, fill, out = 7) { c.fillStyle = INK; c.beginPath(); c.roundRect(x - out, y - out, w + out * 2, h + out * 2, r + out); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function sh(x, y, w, h, r, a) { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.roundRect(x + w * 0.55, y, w * 0.45, h, r); c.fill(); }
// vue de profil (regarde vers +x quand dir = 1)
function side(x, y, ch, o) {
  const s = o.s || ch.s || 1.4; c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
  const ph = o.walk, sw = ph === undefined ? 0 : Math.sin(ph) * 0.6, bob = ph === undefined ? 0 : Math.abs(Math.cos(ph)) * 5;
  c.translate(0, -bob + (o.jump || 0)); if (o.lean) c.rotate(o.lean);
  const limb = (px, py, w, h, a, col, top, dk) => { c.save(); c.translate(px, py); c.rotate(a); rb(-w / 2, 0, w, h, 6, col); if (top) { c.fillStyle = top; c.fillRect(-w / 2, 0, w, h * 0.42); } if (dk) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(-w / 2, 0, w, h); } c.restore(); };
  const aB = o.armB !== undefined ? o.armB : -sw, aF = o.armF !== undefined ? o.armF : sw;
  limb(-2, -160, 30, 80, aB, ch.skin, ch.shirt, 1); limb(0, -82, 32, 82, -sw, ch.pants, null, 1); limb(0, -82, 32, 82, sw, ch.pants);
  rb(-22, -162, 44, 82, 6, ch.shirt); if (ch.apron) { c.fillStyle = ch.apron; c.fillRect(4, -150, 16, 70); }
  if (o.hold) o.hold();
  // tête
  c.save(); c.translate(0, -170); c.rotate(o.tilt || 0);
  rb(-28, -58, 56, 56, 14, ch.skin); sh(-28, -58, 56, 56, 14, 0.12);
  if (ch.hair) { c.fillStyle = ch.hair; c.beginPath(); c.roundRect(-32, -64, 54, 22, 10); c.fill(); c.fillRect(-32, -60, 18, ch.long ? 74 : 34); if (ch.bun) { c.beginPath(); c.arc(-30, -58, 16, 0, 7); c.fill(); } }
  if (ch.cap) { c.fillStyle = INK; c.beginPath(); c.roundRect(-34, -72, 66, 30, 12); c.fill(); c.fillRect(20, -52, 36, 12); c.fillStyle = ch.cap; c.beginPath(); c.roundRect(-30, -68, 58, 23, 10); c.fill(); c.fillRect(22, -49, 31, 7); }
  if (ch.phones) { c.fillStyle = INK; c.beginPath(); c.arc(-4, -62, 30, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#e0352a'; rb(-14, -40, 18, 24, 6, '#2fb8e0', 4); }
  if (ch.chef) { rb(-26, -104, 50, 40, 14, '#ffffff', 5); }
  const F = o.face || 'smile'; c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 4.5;
  const blink = (o.t * 0.37 + x * 0.001) % 1 < 0.035;
  if (blink || F === 'closed') { c.beginPath(); c.moveTo(8, -34); c.lineTo(20, -34); c.stroke(); } else { c.beginPath(); c.ellipse(14, -35, F === 'o' ? 5 : 4, F === 'o' ? 8 : 6, 0, 0, 7); c.fill(); }
  if (F === 'angry') { c.beginPath(); c.moveTo(6, -48); c.lineTo(22, -42); c.stroke(); }
  if (F === 'sad') { c.beginPath(); c.moveTo(6, -42); c.lineTo(22, -47); c.stroke(); }
  c.beginPath();
  if (F === 'smile' || F === 'closed') c.arc(16, -24, 9, 0.1, 1.7); else if (F === 'grin') { c.arc(16, -24, 11, 0, Math.PI * 0.95); c.closePath(); c.fill(); } else if (F === 'o') c.ellipse(22, -16, 4, 6, 0, 0, 7); else if (F === 'sad') c.arc(18, -8, 8, Math.PI * 1.2, Math.PI * 1.8); else if (F === 'locked') { c.moveTo(8, -18); c.lineTo(28, -18); c.moveTo(12, -22); c.lineTo(12, -14); c.moveTo(18, -22); c.lineTo(18, -14); c.moveTo(24, -22); c.lineTo(24, -14); } else { c.moveTo(10, -18); c.lineTo(26, -18); }
  c.stroke(); if (F === 'angry' || F === 'sad') { } c.restore();
  limb(4, -160, 30, 80, aF, ch.skin, ch.shirt);
  if (o.front) o.front();
  c.restore();
}
function fig(ch, x, t, o = {}) {
  const y = o.y || 0, s = o.s || ch.s || 1.4;
  if ((o.view || 'side') === 'side') side(x, y, ch, Object.assign({ t }, o, { s }));
  else { blocky(x, y, Object.assign({}, ch, { t, s }, o.face ? { face: o.face } : {}, o.view ? { view: o.view } : {}, o.armL !== undefined ? { armL: o.armL } : {}, o.armR !== undefined ? { armR: o.armR } : {}, o.walk !== undefined ? { walk: o.walk } : {}, o.jump ? { jump: o.jump } : {}));
    if (ch.cap && o.view !== 'back') { c.save(); c.translate(x, y); c.scale(s, s); c.translate(0, -170 + (o.jump || 0)); rb(-34, -72, 68, 26, 10, ch.cap, 5); c.fillStyle = ch.cap; c.fillRect(-24, -48, 48, 9); c.restore(); }
    if (ch.chef) { c.save(); c.translate(x, y); c.scale(s, s); rb(-26, -274, 52, 42, 14, '#fff', 5); c.restore(); } }
  if (o.n !== undefined) pill(x, y - 252 * s - 58, o.n, o.ps || 1, t);
  if (o.ding) for (const d of [].concat(o.ding)) ding(x, y - 252 * s - 150, t - d, o.ps || 1);
}
// ---------- compteur cloche ----------
function bell(x, y, r, col) { c.fillStyle = INK; c.beginPath(); c.moveTo(x - r * 1.05, y + r * 0.75); c.quadraticCurveTo(x - r * 0.95, y - r * 1.15, x, y - r * 1.2); c.quadraticCurveTo(x + r * 0.95, y - r * 1.15, x + r * 1.05, y + r * 0.75); c.closePath(); c.fill(); c.fillStyle = col; c.beginPath(); c.moveTo(x - r * 0.8, y + r * 0.6); c.quadraticCurveTo(x - r * 0.75, y - r * 0.95, x, y - r * 1.0); c.quadraticCurveTo(x + r * 0.75, y - r * 0.95, x + r * 0.8, y + r * 0.6); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(x, y + r * 0.85, r * 0.28, 0, 7); c.fill(); }
function pill(x, y, n, s, t) { const z = n <= 0, pu = z ? 0.5 + 0.5 * Math.sin(t * 8) : 0; c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-78, -34, 156, 68, 24); c.fill(); c.fillStyle = z ? 'rgba(70,12,14,.96)' : 'rgba(18,22,40,.95)'; c.beginPath(); c.roundRect(-72, -28, 144, 56, 19); c.fill();
  if (z) { c.strokeStyle = `rgba(255,90,80,${0.5 + 0.5 * pu})`; c.lineWidth = 4; c.beginPath(); c.roundRect(-72, -28, 144, 56, 19); c.stroke(); }
  bell(-36, 0, 18, z ? '#6a4a3a' : YEL); if (z) { c.strokeStyle = RED; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-58, -20); c.lineTo(-14, 20); c.stroke(); }
  c.font = '44px MO'; c.textAlign = 'left'; c.lineWidth = 7; c.strokeStyle = INK; const tx = `x${Math.max(0, n)}`; c.strokeText(tx, -8, 15); c.fillStyle = z ? (pu > 0.5 ? RED : '#ffa09a') : '#fff'; c.fillText(tx, -8, 15); c.restore(); }
function ding(x, y, d, s = 1) { if (d < 0 || d > 1.3) return; c.save(); c.translate(x, y); c.scale(s, s); const a = Math.sin(d * 30) * 0.5 * Math.exp(-d * 3); c.globalAlpha = clamp((1.3 - d) / 0.3);
  glow(0, 0, 150, '255,220,120', 0.5 * Math.exp(-d * 2)); c.save(); c.rotate(a); bell(0, 0, 42, YEL); c.restore();
  c.font = '56px IB'; c.textAlign = 'center'; c.lineWidth = 10; c.strokeStyle = INK; c.strokeText('DING!', 0, -78 - d * 30); c.fillStyle = YEL; c.fillText('DING!', 0, -78 - d * 30);
  c.font = '48px IB'; c.strokeText('-1', 96, 10 - d * 60); c.fillStyle = RED; c.fillText('-1', 96, 10 - d * 60); c.restore(); }
// ---------- stickers (écran) ----------
const STK = [];
function sticker(t, t0, dur, txt, x, y, col = '#fff', rot = -0.06, size = 84) { const d = t - t0; if (d < 0 || d > dur) return; screen(); c.save(); c.translate(x, y); c.rotate(rot + Math.sin(d * 3) * 0.02); const k = d < 0.15 ? lerp(1.6, 1, ease(d / 0.15)) : 1; c.scale(k, k); c.globalAlpha = clamp((dur - d) / 0.15);
  c.font = `${size}px IB`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = size * 0.22; c.strokeStyle = INK; c.strokeText(txt, 0, 0); c.fillStyle = col; c.fillText(txt, 0, 0); c.restore(); }
function speed(t, t0, dur, x, y) { const d = t - t0; if (d < 0 || d > dur) return; c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 6; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const yy = y - 300 + i * 60, l = 120 + hash(i) * 120; c.beginPath(); c.moveTo(x - 160 - l, yy); c.lineTo(x - 160, yy); c.stroke(); } }

// ---------- décors ----------
function skyBg(t, m) { screen(); const g = c.createLinearGradient(0, 0, 0, H); const top = ['#6cc0ff', '#3a3a7a', '#070a22'][m], mid = ['#bfe6ff', '#e08a6a', '#18204a'][m], bot = ['#ecf8ff', '#ffc98a', '#2a2a5a'][m]; g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (m === 2) { c.fillStyle = '#e6ecff'; for (let i = 0; i < 70; i++) { c.globalAlpha = 0.4 + 0.6 * hash(i + 3); c.fillRect(hash(i) * W, hash(i + 50) * 900, 3, 3); } c.globalAlpha = 1; }
  if (m === 0) { c.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = ((hash(i) * 1400 + t * 12) % 1500) - 200, y = 140 + hash(i + 7) * 400; c.beginPath(); c.ellipse(x, y, 120, 34, 0, 0, 7); c.ellipse(x + 70, y - 20, 80, 40, 0, 0, 7); c.fill(); } } }
function txt(s, x, y, size, col, font = 'IB', al = 'center') { c.font = `${size}px ${font}`; c.textAlign = al; c.fillStyle = col; c.fillText(s, x, y); }
function lamp(x, on) { c.fillStyle = INK; c.fillRect(x - 12, -640, 24, 640); c.fillStyle = '#4a5560'; c.fillRect(x - 6, -640, 12, 640); c.fillStyle = INK; c.fillRect(x - 44, -690, 88, 56); c.fillStyle = on ? '#ffe39a' : '#c8d2da'; c.fillRect(x - 36, -682, 72, 40); if (on) glow(x, -660, 380, '255,215,140', 0.35); c.fillStyle = INK; c.fillRect(x - 30, -330, 60, 14); }
function stage(x, st, t) { // st 0 rien, 1 cassé, 2 parfait
  if (st === 1) { c.save(); c.translate(x, 0); for (let i = 0; i < 5; i++) { c.save(); c.translate(i * 120 - 240, -30); c.rotate((hash(i) - 0.5) * 0.9); rb(-70, -12, 140, 24, 3, '#a8784a', 5); c.restore(); } c.fillStyle = INK; c.fillRect(-300, -200, 16, 200); c.save(); c.translate(280, -60); c.rotate(0.7); c.fillRect(0, -160, 16, 160); c.restore(); c.restore(); return; }
  if (st === 2) { rb(x - 330, -130, 660, 130, 4, '#b8834e'); c.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 6; i++) c.fillRect(x - 330 + i * 110, -130, 5, 130);
    for (const px of [x - 320, x + 304]) { c.fillStyle = INK; c.fillRect(px - 4, -560, 24, 432); c.fillStyle = '#7a4a2a'; c.fillRect(px, -556, 16, 428); }
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); for (let i = 0; i <= 20; i++) { const xx = x - 312 + i * 31.2, yy = -540 + Math.sin(i / 20 * Math.PI) * 60; i ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
    for (let i = 0; i < 20; i++) { const xx = x - 296 + i * 31.2, yy = -536 + Math.sin((i + 0.5) / 20 * Math.PI) * 60; c.fillStyle = ['#e0352a', YEL, '#2fb873', '#2f8ae0'][i % 4]; c.beginPath(); c.moveTo(xx - 13, yy); c.lineTo(xx + 13, yy); c.lineTo(xx, yy + 30); c.fill(); }
    glow(x, -300, 520, '255,225,160', 0.22 + 0.05 * Math.sin(t * 3)); } }
function square(t, o = {}) {
  const m = o.m || 0; skyBg(t, m);
  layer(0.45, 0.7); c.fillStyle = m === 2 ? '#10163a' : m === 1 ? '#4a3a5a' : '#9ab8d8'; for (let i = -8; i < 9; i++) { const h = 300 + hash(i + 4) * 380; c.fillRect(i * 260, -h - 420, 230, h + 1400); }
  layer(1, 1);
  // boulangerie
  rb(-1250, -940, 800, 940, 4, m === 2 ? '#7a5a4a' : '#e8b48a'); c.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 9; i++) c.fillRect(-1250, -900 + i * 100, 800, 6);
  rb(-1180, -880, 660, 120, 10, '#fff3dc'); txt("PELL'S BAKERY", -850, -798, 66, '#8a3a2a');
  for (let i = 0; i < 11; i++) { c.fillStyle = INK; c.fillRect(-1250 + i * 73, -620, 73, 100); c.fillStyle = i % 2 ? '#fff' : '#e0352a'; c.fillRect(-1246 + i * 73, -616, 65, 92); }
  rb(-1190, -480, 360, 290, 4, m === 2 ? '#ffd890' : '#ffe9b8'); for (let i = 0; i < 4; i++) { c.fillStyle = '#c07a3a'; c.beginPath(); c.ellipse(-1130 + i * 82, -240, 34, 20, 0, 0, 7); c.fill(); c.fillStyle = INK; c.lineWidth = 4; c.stroke(); }
  if (m === 2) glow(-1010, -330, 420, '255,210,140', 0.3);
  rb(-760, -480, 200, 480, 4, '#6a3a2a'); c.fillStyle = YEL; c.beginPath(); c.arc(-590, -240, 10, 0, 7); c.fill();
  // ardoise
  c.save(); c.translate(-420, 0); rb(-90, -230, 180, 200, 6, '#2a2f2a', 6); c.fillStyle = INK; c.fillRect(-80, -30, 12, 30); c.fillRect(68, -30, 12, 30); txt('SORRIES', 0, -180, 30, '#fff', 'IE'); txt('NOT FOR', 0, -140, 30, '#fff', 'IE'); txt('SALE', 0, -100, 34, YEL, 'IE'); txt('cookies 2$', 0, -58, 26, '#9fe', 'IBo'); c.restore();
  lamp(-330, m > 0);
  // école + affiche
  rb(250, -1050, 1100, 1050, 4, m === 2 ? '#2a3a5a' : '#9fb4d8'); rb(330, -1000, 940, 110, 8, '#e8eef6'); txt('TOWN SCHOOL', 800, -925, 64, '#2a3a6a');
  for (let i = 0; i < 4; i++) rb(360 + i * 230, -840, 150, 170, 4, m === 2 ? '#ffd890' : '#cfe6ff');
  c.save(); c.translate(1150, -560); c.rotate(0.04); rb(-110, -150, 220, 290, 4, '#fff6e6', 6); txt('SCHOOL', 0, -100, 34, '#e0352a', 'IE'); txt('PLAY', 0, -60, 40, '#e0352a', 'IE'); txt('FRIDAY', 0, -10, 30, INK, 'IE'); txt('solo: KAI', 0, 50, 30, '#2a8a5a', 'IE'); c.restore();
  // sol
  c.fillStyle = m === 2 ? '#3a3f5a' : '#c9c3b8'; c.fillRect(-3000, 0, 6000, 2000); c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = -20; i < 20; i++) c.fillRect(i * 150, 0, 5, 2000); for (let j = 0; j < 8; j++) c.fillRect(-3000, 60 + j * 90, 6000, 4); c.fillStyle = INK; c.fillRect(-3000, -5, 6000, 10);
  stage(780, o.stage || 0, t);
  // banc + lecteur
  rb(-1180, -110, 300, 24, 4, '#7a4a2a'); c.fillStyle = INK; c.fillRect(-1170, -86, 14, 86); c.fillRect(-900, -86, 14, 86);
  if (!o.empty) { fig(EXT[3], -1060, t, { y: -10, dir: 1, armF: -1.3, armB: -1.2, legs: 1, n: 3, ps: 0.75, s: 1.25, front: () => { rb(30, -170, 70, 54, 4, '#f4f0e6', 4); } });
    // passants
    if (!o.noWalk) for (let i = 0; i < 3; i++) { const sp = 90 + i * 25, span = 3200, xx = ((t * sp + i * 1100) % span) - 1600, d = i % 2 ? -1 : 1; fig(EXT[i], d > 0 ? xx : -xx, t, { dir: d, walk: t * 7 + i, s: 1.2, y: -30, n: 3 - (i === 1 ? 1 : 0), ps: 0.7 }); } }
  if (o.dog) { const dx = o.dog; c.fillStyle = INK; c.beginPath(); c.roundRect(dx - 70, -110, 140, 70, 18); c.fill(); c.fillStyle = '#c88a4a'; c.beginPath(); c.roundRect(dx - 62, -102, 124, 54, 14); c.fill(); rb(dx + 50, -150, 56, 50, 10, '#c88a4a'); for (const lx of [-50, -20, 30, 50]) { c.fillStyle = INK; c.fillRect(dx + lx, -50, 14, 50); } c.fillStyle = INK; c.beginPath(); c.arc(dx + 88, -132, 5, 0, 7); c.fill(); }
}
function bakery(t, o = {}) {
  layer(1, 1); c.fillStyle = '#f2d5b0'; c.fillRect(-2000, -1600, 4000, 1600); c.fillStyle = 'rgba(160,90,40,.12)'; for (let i = -14; i < 14; i++) c.fillRect(i * 140, -1600, 60, 1600);
  for (const sy of [-860, -640]) { rb(-700, sy, 1100, 26, 4, '#8a5a32'); for (let i = 0; i < 9; i++) { const lx = -650 + i * 120; c.fillStyle = INK; c.beginPath(); c.ellipse(lx, sy - 30, 50, 32, 0, 0, 7); c.fill(); c.fillStyle = ['#c07a3a', '#d8a04a', '#a8602a'][i % 3]; c.beginPath(); c.ellipse(lx, sy - 30, 44, 26, 0, 0, 7); c.fill(); } }
  rb(-1100, -1000, 330, 160, 8, '#fff8ea'); txt('SORRIES', -935, -940, 40, '#8a3a2a', 'IE'); txt('NOT FOR SALE', -935, -885, 40, '#8a3a2a', 'IE');
  // bocal (le détail planté)
  if (!o.noJar) { const jx = o.jarX || 520, jy = o.jarY || -900; c.fillStyle = INK; c.beginPath(); c.roundRect(jx - 70, jy - 150, 140, 160, 26); c.fill(); c.fillStyle = 'rgba(200,235,255,.75)'; c.beginPath(); c.roundRect(jx - 62, jy - 142, 124, 144, 22); c.fill(); rb(jx - 56, jy - 176, 112, 30, 6, '#c03a2a', 5);
    if (o.note) { c.save(); c.translate(jx, jy - 70); c.rotate(-0.1); rb(-36, -26, 72, 52, 3, '#fffbe8', 4); c.restore(); } else { for (let i = 0; i < 3; i++) bell(jx - 34 + i * 34, jy - 50 + (i % 2) * 22, 15, YEL); }
    glow(jx, jy - 70, 200, '255,230,150', 0.25); rb(jx - 66, jy + 10, 132, 22, 3, '#8a5a32', 4); }
  rb(-1300, -500, 160, 500, 4, '#6a3a2a');
}
function counter() { rb(-160, -190, 900, 190, 6, '#a8683a'); rb(-140, -170, 860, 100, 6, 'rgba(210,240,255,.7)', 4); for (let i = 0; i < 6; i++) { c.fillStyle = ['#e0a04a', '#f2d070', '#c86a3a'][i % 3]; c.beginPath(); c.arc(-80 + i * 150, -110, 30, 0, 7); c.fill(); } }
function theatre(t, o = {}) {
  layer(1, 1); c.fillStyle = '#1a1020'; c.fillRect(-2000, -1700, 4000, 1700); glow(0, -420, 700, '255,230,170', 0.28 + (o.spot || 0) * 0.2);
  c.fillStyle = '#5a2a1a'; c.fillRect(-1200, 0, 2400, 120); c.fillStyle = INK; c.fillRect(-1200, -6, 2400, 12);
  rb(-760, -1180, 1520, 120, 6, '#2a1a3a'); txt('SPRING PLAY', 0, -1100, 64, YEL);
  const fall = o.fall || 0;
  // rideaux latéraux
  for (const sx of [-1, 1]) { c.save(); c.translate(sx * 620, 0); for (let i = 0; i < 4; i++) { rb(-90 + i * 45 * sx - 40, -1060, 70, 1060, 20, i % 2 ? '#b0202a' : '#c8303a', 4); } c.restore(); }
  // rideau du haut (tombe)
  const fy = -1060 + ease(fall) * 900; c.save(); c.translate(0, fy); c.rotate(fall * 0.12); for (let i = -9; i < 9; i++) rb(i * 80, 0, 72, 200, 16, i % 2 ? '#b0202a' : '#d03a44', 4); c.restore();
  if (o.rope !== undefined) { c.strokeStyle = '#e8d8a8'; c.lineWidth = 8; c.beginPath(); c.moveTo(-560, -1060); c.lineTo(-560 + o.rope, -260); c.stroke(); }
}
function audience(t, n = 7, y = 330, s = 1.7) { for (let i = 0; i < n; i++) { const x = -900 + i * 300 + (i % 2) * 40; blocky(x, y + (i % 2) * 30, Object.assign({}, EXT[i % 6], { view: 'back', s, t })); } }

// ---------- plans ----------
let fx, dark, flash, end;
const Q = (place, a, b, fn, o = {}) => (tt, dur) => { const k = ease(clamp(tt / Math.max(0.01, dur)));
  camAt(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), _t, { hand: o.hand ?? 2.5 });
  if (place === 'sq') square(_t, o); else if (place === 'bk') bakery(_t, o); else theatre(_t, o);
  layer(1, 1); fn(tt, dur, k); fx = { bloom: o.bloom ?? 0.35, vig: o.vig ?? 0.7 }; if (o.dark) dark = o.dark; if (o.flash) flash = o.flash * clamp(1 - tt * 4); };
let _t = 0;
const LC = t => (t < WT(36, 'LAMP') ? 0 : 0); // Leo reste à 0
const KC = t => (t < P(31) + 0.3 ? 3 : 2);
const DING1 = WT(2, 'DING'), DING2 = WT(31, 'DING');
const S = [
  // HOOK : Leo grand dès la frame 0, compteur à 0, règle lisible
  [0, Q('sq', [40, -470, 1.75], [40, -440, 1.6], () => { fig(LEO, 40, _t, { view: 'front', face: 'smile', n: 0, ps: 1.05 }); }, { flash: 0.3, noWalk: 1 })],
  [1.25, Q('sq', [-200, -520, 0.95], [-120, -500, 0.85], () => { fig(EXT[0], -620, _t, { dir: 1, n: 3, armF: -0.4 }); fig(EXT[4], -440, _t, { dir: -1, n: 3, face: 'grin' }); fig(LEO, 0, _t, { view: 'front', n: 0 }); fig(KAI, 160, _t, { dir: -1, n: 3 }); fig(EXT[2], 420, _t, { dir: -1, n: 3 }); })],
  [P(1), Q('sq', [-40, -430, 1.25], [-90, -450, 1.35], () => { fig(EXT[4], -420, _t, { dir: 1, n: 3, face: 'o' }); fig(LEO, -120, _t, { dir: -1, n: 0, face: 'grin' }); fig(EXT[2], 200, _t, { dir: -1, n: 3, face: 'flat' }); })],
  // la cloche
  [P(2), Q('sq', [300, -430, 1.3], [260, -470, 1.6], () => { fig(EXT[0], 120, _t, { dir: 1, n: _t < DING1 ? 3 : 2, ding: DING1, face: _t < DING1 ? 'smile' : 'o', armF: -1.2 }); fig(EXT[5], 420, _t, { dir: -1, n: 3, face: 'smile' }); }, { flash: 0 })],
  [P(3), Q('sq', [-120, -470, 1.7], [-120, -450, 1.8], () => { fig(LEO, -120, _t, { dir: 1, n: 0, face: 'locked', armF: -1.6 }); }, { vig: 0.8 })],
  [P(4), Q('sq', [-500, -560, 0.75], [-200, -540, 0.78], () => { fig(EXT[1], -650, _t, { dir: 1, n: 3, face: 'flat' }); fig(EXT[0], -480, _t, { dir: -1, n: 2, face: 'flat' }); fig(LEO, 60, _t, { dir: -1, n: 0, walk: _t * 7 }); })],
  // Mrs Pell
  [P(5), Q('sq', [-950, -500, 1.0], [-760, -480, 1.1], () => { fig(EXT[2], -1000, _t, { dir: 1, n: 3, armF: -1.4 }); fig(Object.assign({}, PELL, { chef: 1 }), -640, _t, { dir: -1, n: 3, face: 'smile', armF: -1.2 }); }, {})],
  [P(5) + 1.9, Q('bk', [100, -520, 0.95], [180, -540, 1.05], () => { fig(Object.assign({}, PELL, { chef: 1 }), 300, _t, { y: -40, dir: -1, n: 3, face: 'smile', armF: -1.5 }); counter(); fig(EXT[3], -420, _t, { dir: 1, n: 3, s: 1.4 }); fig(EXT[1], -250, _t, { dir: 1, n: 2, s: 1.4, armF: -1.2 }); })],
  [P(6), Q('bk', [380, -600, 1.45], [400, -620, 1.55], () => { fig(Object.assign({}, PELL, { chef: 1 }), 300, _t, { y: -40, dir: 1, n: 3, face: 'closed', armF: -2.3 }); counter(); }, { bloom: 0.45 })],
  // les 3 sorries de Leo
  [P(7), Q('sq', [-300, -470, 1.15], [-250, -460, 1.25], () => { fig(EXT[5], -620, _t, { dir: 1, n: 3, face: 'angry' }); fig(LEO, -140, _t, { dir: -1, n: _t < WT(7, 'DOG') + 0.4 ? 3 : 2, face: 'o', ding: WT(7, 'DOG') + 0.4, jump: _t < WT(7, 'DOG') ? 0 : -20 * Math.exp(-(_t - WT(7, 'DOG')) * 4) }); }, { dog: -340 })],
  [P(8), Q('sq', [-760, -500, 1.25], [-700, -500, 1.35], () => { fig(MOM, -980, _t, { dir: 1, n: 3, face: 'angry', armF: -0.6 }); fig(LEO, -560, _t, { dir: -1, n: _t < WT(8, 'VASE') + 0.2 ? 2 : 1, face: 'o', ding: WT(8, 'VASE') + 0.2, armF: -1.2 }); const vd = _t - WT(8, 'BROKE'); if (vd < 0) { c.save(); c.translate(-640, -330); rb(-24, -60, 48, 70, 16, '#3a8ad8', 5); c.restore(); } else { for (let i = 0; i < 6; i++) { c.save(); c.translate(-660 + (i - 2.5) * 40 * Math.min(1, vd * 4), -20 - Math.max(0, 60 - vd * 300) + (i % 2) * 8); c.rotate(i); rb(-14, -10, 28, 20, 3, '#3a8ad8', 4); c.restore(); } } })],
  [P(9), Q('sq', [-420, -520, 1.3], [-380, -520, 1.45], () => { fig(LEO, -520, _t, { dir: 1, n: _t < WT(9, 'LAMP') + 0.2 ? 1 : 0, face: 'smile', ding: WT(9, 'LAMP') + 0.2, armF: -1.3 }); }, { noWalk: 1 })],
  // Kai
  [P(10), Q('sq', [100, -470, 1.1], [180, -480, 1.25], () => { fig(LEO, -60, _t, { dir: 1, n: 0, face: 'grin' }); fig(KAI, 230, _t, { dir: -1, n: 3, face: 'smile' }); fig(EXT[4], 600, _t, { dir: -1, n: 3 }); })],
  [P(10) + 1.9, Q('sq', [260, -560, 1.55], [230, -570, 1.65], () => { fig(KAI, 230, _t, { dir: -1, n: 3, face: 'grin', armF: -2.6 }); fig(EXT[1], 520, _t, { dir: -1, n: 3, face: 'smile' }); })],
  [P(11), Q('sq', [1050, -620, 1.5], [1100, -600, 1.7], () => { }, { noWalk: 1 })],
  // théâtre
  [P(12), Q('th', [0, -560, 0.62], [-80, -560, 0.7], () => { fig(KAI, 120, _t, { view: 'front', s: 1.55, face: 'smile', n: 3 }); fig(LEO, -520, _t, { dir: 1, n: 0, armF: -2.4, armB: -2.2, s: 1.55 }); audience(_t); }, { rope: 40 })],
  [WT(12, 'HOLD'), Q('th', [-420, -470, 1.4], [-450, -480, 1.5], () => { fig(LEO, -520, _t, { dir: 1, n: 0, armF: -2.4, armB: -2.2, s: 1.55, face: 'smile' }); }, { rope: 40 })],
  [P(13), Q('th', [-470, -430, 1.45], [-480, -430, 1.55], (tt) => { fig(LEO, -520, _t, { dir: 1, n: 0, armF: tt > 0.5 ? 0.6 : -2.4, armB: tt > 0.5 ? 0.4 : -2.2, s: 1.55, face: tt > 0.45 ? 'closed' : 'o', lean: tt > 0.45 ? 0.25 : -0.05 }); }, { rope: 40, vig: 0.85 })],
  [P(14), Q('th', [0, -540, 0.72], [0, -560, 0.62], (tt) => { const f = seg(tt, 0, 0.6); fig(KAI, 120, _t, { view: 'front', s: 1.55, face: tt > 1.5 ? 'o' : 'smile', jump: tt > 1.4 ? Math.min(160, (tt - 1.4) * 600) : 0 }); audience(_t); }, { fall: 1, rope: 300, flash: 0.3 })],
  [P(15), Q('th', [40, -480, 1.25], [30, -490, 1.35], () => { fig(LEO, -200, _t, { dir: 1, n: 0, face: 'sad', s: 1.55 }); fig(KAI, 230, _t, { dir: -1, n: 3, face: 'angry', s: 1.55, armF: -1.2, armB: -1.0 }); }, { fall: 1, hand: 7, vig: 0.85 })],
  // 3 essais
  [P(16), Q('sq', [-80, -500, 1.25], [-60, -520, 1.45], (tt) => { fig(LEO, -200, _t, { dir: 1, n: 0, face: _t > WT(16, 'NOTHING') ? 'locked' : 'o', armF: -1.0 }); fig(KAI, 180, _t, { dir: -1, n: 3, face: 'angry' }); }, { m: 1 })],
  [P(17), Q('sq', [-80, -560, 1.5], [-60, -560, 1.6], (tt) => { fig(LEO, -100, _t, { dir: 1, n: 0, face: 'sad', armF: -1.6, front: () => { c.save(); c.translate(70, -210); rb(-50, -60, 100, 120, 3, '#fffbe8', 4); const sl = seg(_t, WT(17, 'SLID'), WT(17, 'SLID') + 0.8); c.globalAlpha = 1 - sl; c.font = '22px IE'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText('SORRY', 0, -10 + sl * 160); c.globalAlpha = 1; c.restore(); } }); }, { m: 1, noWalk: 1 })],
  [P(18), Q('sq', [200, -520, 1.15], [240, -520, 1.25], () => { fig(LEO, 20, _t, { dir: 1, n: 0, face: 'sad' }); fig(MOM, 380, _t, { dir: -1, n: 3, face: 'smile' }); fig(KAI, 620, _t, { dir: -1, n: 3, face: 'flat', s: 1.3 }); }, { m: 1 })],
  [P(19), Q('sq', [380, -620, 1.7], [400, -640, 1.8], () => { fig(MOM, 380, _t, { dir: -1, n: 3, face: 'sad', armF: -0.8 }); }, { m: 1 })],
  // départ
  [P(20), Q('sq', [900, -560, 1.0], [980, -560, 1.1], () => { fig(KAI, 900, _t, { dir: 1, n: 3, face: 'sad', walk: _t * 6, front: () => { rb(30, -120, 70, 90, 8, '#e0352a', 5); } }); fig(LEO, 450, _t, { dir: 1, n: 0, face: 'o' }); }, { m: 1, stage: 1 })],
  [P(21), Q('sq', [-500, -520, 0.95], [-850, -520, 1.0], (tt) => { fig(LEO, lerp(-100, -700, seg(tt, 0, 1.2)), _t, { dir: -1, n: 0, walk: _t * 14, face: 'o' }); }, { m: 1 })],
  [P(22), Q('bk', [0, -480, 1.15], [40, -500, 1.25], () => { fig(Object.assign({}, PELL, { chef: 1 }), 300, _t, { y: -40, dir: -1, n: 3, face: 'smile' }); counter(); fig(LEO, -330, _t, { dir: 1, n: 0, face: 'o', armF: -1.4, jump: -10 * Math.abs(Math.sin(_t * 6)) }); }, {})],
  [P(23), Q('bk', [300, -560, 1.55], [300, -570, 1.65], () => { fig(Object.assign({}, PELL, { chef: 1 }), 300, _t, { y: -40, dir: -1, n: 3, face: 'smile', tilt: -0.08 }); counter(); }, {})],
  [P(24), Q('bk', [380, -640, 1.0], [120, -520, 1.1], (tt) => { fig(Object.assign({}, PELL, { chef: 1 }), 300, _t, { y: -40, dir: -1, n: 3, face: 'smile', armF: -1.4 }); counter(); fig(LEO, -330, _t, { dir: 1, n: 0, face: 'o', armF: -1.2 }); }, { jarX: 520, note: 1 })],
  [WT(24, 'NOTE') - 0.3, Q('bk', [520, -940, 2.3], [520, -950, 2.5], () => { }, { note: 1, bloom: 0.5 })],
  [P(25), Q('bk', [0, -760, 2.4], [0, -760, 2.5], () => { layer(1, 1); screen(); c.fillStyle = '#f6e7c4'; c.fillRect(0, 0, W, H); c.save(); c.translate(540, 820); c.rotate(-0.04); rb(-360, -260, 720, 520, 6, '#fffbe8', 10); c.font = '74px IB'; c.fillStyle = INK; c.textAlign = 'center'; c.fillText("Don't say it.", 0, -50); c.fillStyle = '#c03a2a'; c.fillText('Show it.', 0, 70); c.restore(); }, { noJar: 1, vig: 0.5 })],
  // reconstruction
  [P(26), Q('sq', [700, -560, 0.95], [780, -560, 1.05], (tt) => { fig(LEO, 620, _t, { dir: 1, n: 0, face: 'flat', armF: -1.5 + Math.abs(Math.sin(_t * 9)) * 1.2, front: () => { c.save(); c.translate(50, -230); rb(-10, -40, 20, 70, 3, '#7a4a2a', 4); rb(-28, -54, 56, 22, 3, '#8a9aa8', 4); c.restore(); } }); }, { m: 2, stage: 1, empty: 1 })],
  [P(27), Q('sq', [780, -560, 0.85], [780, -580, 0.9], (tt, dur) => { const day = Math.min(3, Math.floor(tt / (dur / 4))); stage(780, day >= 2 ? 2 : 1, _t); fig(LEO, 400 + day * 90, _t, { dir: 1, n: 0, face: day === 3 ? 'smile' : 'flat', armF: -1.2 + Math.abs(Math.sin(_t * 9)), lean: day === 2 ? 0.2 : 0 }); }, { m: 2, stage: 1, empty: 1, bloom: 0.45 })],
  // vendredi
  [P(28), Q('sq', [100, -520, 0.85], [300, -520, 0.9], (tt) => { fig(KAI, lerp(-500, 150, seg(tt, 0, 2.2)), _t, { dir: 1, n: 3, walk: tt < 2.2 ? _t * 6 : undefined, face: tt > 2.2 ? 'o' : 'flat', front: () => { rb(30, -120, 70, 90, 8, '#e0352a', 5); } }); }, { m: 1, stage: 2, noWalk: 1 })],
  [P(29), Q('sq', [780, -600, 0.62], [700, -560, 0.68], () => { fig(LEO, 560, _t, { view: 'front', y: -130, n: 0, face: 'smile', s: 1.3 }); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) blocky(300 + i * 190 + r * 90, 260 + r * 110, Object.assign({}, EXT[(i + r) % 6], { view: 'back', s: 1.35 + r * 0.2, t: _t })); fig(Object.assign({}, PELL, { chef: 1 }), -100, _t, { dir: 1, n: 3, face: 'smile', s: 1.4 }); }, { m: 1, stage: 2, empty: 1 })],
  [P(30), Q('sq', [780, -700, 1.25], [780, -720, 1.4], () => { fig(KAI, 820, _t, { view: 'front', y: -130, n: 3, face: 'grin', armL: 2.4, armR: 2.4 }); for (let i = 0; i < 4; i++) blocky(520 + i * 200, 330, Object.assign({}, EXT[i], { view: 'back', s: 1.8, t: _t })); }, { m: 1, stage: 2, empty: 1, bloom: 0.5 })],
  // la cloche de Kai
  [P(31), Q('sq', [740, -720, 1.15], [760, -760, 1.35], () => { fig(LEO, 620, _t, { dir: 1, y: -130, n: 0, face: 'o' }); fig(KAI, 900, _t, { dir: -1, y: -130, n: KC(_t), ding: DING2, face: 'smile' }); }, { m: 1, stage: 2, empty: 1 })],
  [P(32), Q('sq', [880, -560, 1.6], [890, -580, 1.7], () => { fig(KAI, 900, _t, { dir: -1, y: -130, n: 2, face: 'sad' }); }, { m: 1, stage: 2, empty: 1, bloom: 0.5 })],
  [P(33), Q('sq', [760, -720, 1.25], [760, -720, 1.15], () => { fig(LEO, 680, _t, { dir: 1, y: -130, n: 0, face: 'smile', armF: -1.4, armB: -1.4 }); fig(KAI, 830, _t, { dir: -1, y: -130, n: 2, face: 'closed', armF: -1.4, armB: -1.4 }); }, { m: 1, stage: 2, empty: 1, bloom: 0.55 })],
  [P(34), Q('sq', [-500, -560, 1.2], [-560, -580, 1.35], () => { fig(Object.assign({}, PELL, { chef: 1 }), -560, _t, { dir: 1, n: 3, face: _t > WT(34, 'WINKED') && _t < WT(34, 'WINKED') + 0.5 ? 'closed' : 'smile', front: () => { c.save(); c.translate(70, -220); rb(-30, -60, 60, 70, 12, 'rgba(200,235,255,.8)', 4); for (let i = 0; i < 3; i++) bell(-14 + i * 14, -30 + (i % 2) * 14, 7, YEL); c.restore(); } }); }, { m: 1 })],
  [P(35), Q('sq', [700, -540, 1.0], [740, -560, 1.1], () => { fig(LEO, 620, _t, { dir: 1, y: -130, n: 0, face: 'grin', armF: -2.5, front: () => { c.save(); c.translate(60, -260); rb(-10, -40, 20, 70, 3, '#7a4a2a', 4); rb(-28, -54, 56, 22, 3, '#8a9aa8', 4); c.restore(); } }); fig(KAI, 860, _t, { dir: -1, y: -130, n: 2, face: 'grin' }); }, { m: 1, stage: 2, empty: 1 })],
  [P(36), Q('sq', [-420, -520, 1.3], [-400, -520, 1.4], () => { fig(LEO, -520, _t, { dir: 1, n: 0, face: 'smile', armF: -1.2 }); }, { m: 1, noWalk: 1 })],
  [P(37), Q('sq', [40, -470, 1.6], [40, -470, 1.6], () => { fig(LEO, 40, _t, { view: 'front', face: 'smile', n: 0 }); }, { m: 0, noWalk: 1 })],
  [P(38), Q('sq', [40, -470, 1.75], [40, -460, 1.7], () => { fig(LEO, 40, _t, { view: 'front', face: 'smile', n: 0, ps: 1.05 }); }, { noWalk: 1 })],
];
const CHAPS = [[P(11), 'SPRING PLAY', 'THE NIGHT IT ALL FELL'], [P(28), 'FRIDAY', 'GOODBYE DAY']];
const PUNCH = [0.25, DING1, P(3), WT(7, 'DOG'), WT(8, 'BROKE'), WT(9, 'LAMP'), P(13) + 0.45, P(14), P(15), WT(16, 'NOTHING'), P(20) + 1.5, P(25), P(29), DING2, P(35) + 1.3];
function renderAt(t) {
  _t = t; fx = { bloom: 0.35 }; dark = 0; flash = 0; end = 0;
  shots(t, S);
  // stickers dans le monde-écran
  post(t, Object.assign({ dark }, fx));
  const pk = punchK(t, PUNCH); if (pk < 1) { const k = 1 / pk; c.drawImage(c.canvas, (W - W * k) / 2, (H - H * k) / 2, W * k, H * k); }
  sticker(t, WT(7, 'DOG'), 1.2, 'WOOF!', 300, 700, '#fff', 0.12);
  sticker(t, WT(8, 'BROKE'), 1.2, 'CRASH!', 760, 640, '#8fd0ff', -0.1);
  sticker(t, WT(9, 'SIX'), 1.4, 'AGE 6', 800, 560, YEL, 0.08);
  sticker(t, WT(13, 'SNEEZED'), 0.9, 'ACHOO!', 600, 600, '#fff', -0.08, 110);
  sticker(t, P(14), 0.6, 'CRASH!', 300, 560, RED, 0.1, 100); sticker(t, P(14) + 0.8, 0.6, 'BOOM!', 760, 700, YEL, -0.08, 100);
  sticker(t, WT(16, 'NOTHING'), 1.1, '???', 760, 620, '#fff', 0.1, 110);
  sticker(t, WT(17, 'SLID'), 1.1, 'NOPE.', 780, 560, RED, -0.08);
  sticker(t, WT(20, 'FOREVER'), 1.0, 'FOREVER', 540, 520, RED, -0.05, 96);
  sticker(t, WT(22, 'BORROW'), 1.2, '???', 220, 560, '#fff', -0.1);
  if (t >= P(27) && t < P(28)) { const i = Math.min(3, Math.floor((t - P(27)) / ((P(28) - P(27)) / 4))); sticker(t, P(27) + i * (P(28) - P(27)) / 4, (P(28) - P(27)) / 4, ['MON', 'TUE', 'WED', 'THU'][i], 540, 430, YEL, -0.05, 120); }
  sticker(t, WT(28, 'STOPPED'), 1.2, '!', 300, 820, YEL, 0, 150);
  sticker(t, P(30), 1.4, '\u266a \u266b \u266a', 700, 520, '#fff', 0.05, 90);
  sticker(t, WT(35, 'HAMMER'), 1.0, 'BONK!', 700, 560, YEL, 0.12);
  sticker(t, WT(36, 'LAMP'), 1.6, 'sorry, lamp.', 640, 600, '#fff', -0.06, 70);
  // hook
  const hk = $('hook'); if (t < P(1) + 0.3) { const k = clamp(t / 0.12); hk.style.opacity = clamp((P(1) + 0.3 - t) / 0.3); hk.style.transform = `scale(${lerp(1.12, 1, k)})`; hk.innerHTML = `3 SORRIES<br>FOR LIFE<small>I HAVE ZERO</small>`; } else hk.style.opacity = 0;
  end = t >= P(37) && t < P(38) ? clamp((t - P(37)) / 0.25) : 0; if (end) { screen(); c.fillStyle = `rgba(0,0,0,${0.55 * end})`; c.fillRect(0, 0, W, H); }
  $('red').style.opacity = 0; $('flash').style.opacity = flash; $('end').style.opacity = end; $('black').style.opacity = 0; $('time').textContent = '';
  chapterIn(t, CHAPS); captions(t, end > 0); $('badges').innerHTML = '';
  return true;
}
await boot(renderAt);
