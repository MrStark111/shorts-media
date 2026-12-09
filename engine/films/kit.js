// Kit commun des films "ink noir" 2D (canvas) : maths, caméra, post-FX, sous-titres, personnages.
export const W = 1080, H = 1920;
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const wob = (t, f, s = 0) => Math.sin(t * f + s) * 0.6 + Math.sin(t * f * 2.31 + s * 1.7) * 0.3 + Math.sin(t * f * 5.13 + s * 0.3) * 0.1;
export const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const INK = '#03060b';
export const $ = id => document.getElementById(id);
export const mixc = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };

export const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.prepend(cv);
export const c = cv.getContext('2d');
const bloomCv = document.createElement('canvas'); bloomCv.width = 216; bloomCv.height = 384; const bc = bloomCv.getContext('2d');
const grainCv = document.createElement('canvas'); grainCv.width = 270; grainCv.height = 480; { const g = grainCv.getContext('2d'), im = g.createImageData(270, 480); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }

export const cam = { x: 0, y: 0, z: 1, rot: 0 };
export function camAt(x, y, z, t, o = {}) { const h = o.hand === undefined ? 5 : o.hand; cam.x = x + wob(t, 0.8, 1) * h; cam.y = y + wob(t, 0.7, 2) * h; cam.z = z; cam.rot = (o.rot || 0) + wob(t, 0.5, 3) * 0.003 * (h / 5); }
export function layer(f = 1, zx = 1) { c.setTransform(1, 0, 0, 1, 0, 0); c.translate(W / 2, H / 2); c.rotate(cam.rot); const z = Math.pow(cam.z, zx); c.scale(z, z); c.translate(-cam.x * f, -cam.y * f); }
export function screen() { c.setTransform(1, 0, 0, 1, 0, 0); }
export function glow(x, y, r, rgb, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
export function shots(t, list) { let i = 0; while (i + 1 < list.length && t >= list[i + 1][0]) i++; const st = list[i][0], en = i + 1 < list.length ? list[i + 1][0] : st + 2; list[i][1](t - st, en - st, t); return i; }

export function post(t, o = {}) {
  screen();
  bc.clearRect(0, 0, 216, 384); bc.filter = 'blur(5px) brightness(1.2)'; bc.drawImage(cv, 0, 0, 216, 384); bc.filter = 'none';
  c.globalCompositeOperation = 'lighter'; c.globalAlpha = o.bloom === undefined ? 0.4 : o.bloom; c.drawImage(bloomCv, 0, 0, W, H); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (o.heat > 0.01) { const y0 = o.heatY || 900; for (let y = y0 - 160; y < y0 + 160; y += 8) { const dx = Math.sin(y * 0.09 + t * 9) * 7 * o.heat * (1 - Math.abs(y - y0) / 160); c.drawImage(cv, 0, y, W, 8, dx, y, W, 8); } }
  if (o.glitch > 0.01) { for (let i = 0; i < 7; i++) { const y = Math.floor(Math.abs(Math.sin(t * 77 + i * 9.1)) * 1800), h = 30 + Math.floor(Math.abs(Math.sin(i * 3.3 + t * 31)) * 120), dx = Math.sin(t * 131 + i * 5) * 90 * o.glitch; c.drawImage(cv, 0, y, W, h, dx, y, W, h); } }
  const vg = c.createRadialGradient(540, 940, 480, 540, 960, 1250); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${o.vig === undefined ? 0.85 : o.vig})`); c.fillStyle = vg; c.fillRect(0, 0, W, H);
  if (o.tint) { c.fillStyle = o.tint; c.fillRect(0, 0, W, H); }
  c.globalCompositeOperation = 'overlay'; c.globalAlpha = 0.08; const gx = Math.floor((t * 977) % 60), gy = Math.floor((t * 541) % 60); c.drawImage(grainCv, -gx, -gy, W + 60, H + 60); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  if (o.dark) { c.fillStyle = `rgba(0,0,0,${o.dark})`; c.fillRect(0, 0, W, H); }
}

export function makeCaptions(TM, danger, speakerCol = {}) {
  const CH = []; { let cur = []; for (const w of TM.words) { if (cur.length && (cur.length === 3 || w.p !== cur[cur.length - 1].p)) { CH.push(cur); cur = []; } cur.push(w); } CH.push(cur); }
  return (t, hide) => {
    const el = $('cap'); const ch = hide ? null : CH.find(q => q[0].start - 0.03 <= t && t < q[q.length - 1].end + 0.12);
    if (!ch) { el.innerHTML = ''; return; }
    el.style.fontSize = ch.map(w => w.w).join(' ').length > 18 ? '66px' : '76px';
    const sc = speakerCol[ch[0].p];
    el.innerHTML = ch.map(w => { const U = w.w.toUpperCase(), act = w.start <= t, k = clamp((t - w.start) / 0.1), clean = U.replace(/[^A-Z']/g, '');
      const col = act ? (danger.has(clean) ? '#ff4433' : (sc || '#f4f6f7')) : 'rgba(200,205,208,.45)';
      return `<span style="color:${col};transform:scale(${act ? lerp(1.18, 1, k) : 1})">${U}</span>`; }).join('');
  };
}
export function badgesIn(t, list) { // [t0, t1, classe, texte]
  const on = list.filter(b => t >= b[0] && t < b[1]).map(b => ({ c: b[2], s: b[3], k: t - b[0] }));
  $('badges').innerHTML = on.map(b => `<div class="bd ${b.c}" style="transform:scale(${lerp(1.35, 1, clamp(b.k / 0.12))});opacity:${clamp(b.k / 0.06)}">${b.s}</div>`).join('');
}
export function chapterIn(t, list) { // [t, grand, petit]
  const el = $('chap'); el.style.opacity = 0;
  for (const [a, big, small] of list) { const k = t - a; if (k >= -0.03 && k < 1.0) { el.style.opacity = clamp((1.0 - k) / 0.25) * (k < 0.12 ? (Math.floor(k * 60) % 2 ? 0.3 : 1) : 1); el.innerHTML = `<small>${small}</small>${big}`; return k; } }
  return -1;
}
export function punchK(t, list) { let k = 1; for (const p of list) { const d = t - p; if (d >= 0 && d < 0.5) k *= 1 - 0.18 * Math.exp(-d * 9); } return k; }

// ---------- trait encré ----------
export function stroke(pts, w, col, ink = true) { c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); if (ink) { c.strokeStyle = INK; c.lineWidth = w + 9; c.stroke(); } c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
export function ik(a, b, l1, l2, dir) { let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; const m = l1 + l2 - 1; if (d > m) { dx *= m / d; dy *= m / d; d = m; } const a1 = Math.atan2(dy, dx), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)) * dir; return [a, { x: a.x + Math.cos(a1 + A) * l1, y: a.y + Math.sin(a1 + A) * l1 }, { x: a.x + dx, y: a.y + dy }]; }

// ---------- stickman encré (profil, regarde vers dir) ----------
// o : { s, dir, walk (phase), amp, lean, crouch, kneel, arms:'swing'|'dig'|'up'|'shade'|'hang'|'wave', face:'calm'|'pain'|'scared'|'relief'|'tired', col, sweat, look }
export function stick(x, y, o = {}) {
  const s = o.s || 1, d = o.dir || 1, col = o.col || '#e9eff4', back = o.back || '#8f9aa3';
  c.save(); c.translate(x, y); c.scale(s * d, s);
  const ph = o.walk || 0, amp = o.amp === undefined ? (o.walk !== undefined ? 1 : 0) : o.amp, cr = o.crouch || 0, kn = o.kneel || 0;
  const bob = Math.abs(Math.cos(ph)) * 8 * amp;
  const hip = { x: 0, y: -140 + cr * 55 + kn * 62 - bob };
  const lean = (o.lean || 0) + cr * 0.35;
  const sh = { x: hip.x + Math.sin(lean) * 100, y: hip.y - Math.cos(lean) * 100 };
  const hd = { x: sh.x + Math.sin(lean + (o.look || 0)) * 46, y: sh.y - Math.cos(lean + (o.look || 0)) * 46 };
  const foot = k => { if (kn) return k ? { x: -40, y: 0 } : { x: 30, y: 0 }; const p = ph + k * Math.PI; return { x: Math.sin(p) * 44 * amp + (k ? -14 : 14) * cr * 2, y: -Math.max(0, Math.cos(p)) * 22 * amp }; };
  const legs = [ik(hip, foot(1), 72, 72, -1), ik(hip, foot(0), 72, 72, -1)];
  const hand = k => { const A = o.arms || (o.walk !== undefined ? 'swing' : 'hang'); const p = ph + (k ? 0 : Math.PI);
    if (A === 'swing') return { x: sh.x + Math.sin(p) * 38 * amp, y: sh.y + 96 };
    if (A === 'dig') { const q = o.t * 7 + k * 1.3; return { x: sh.x + 70 + Math.sin(q) * 22, y: sh.y + 100 + Math.cos(q) * 26 }; }
    if (A === 'up') return { x: sh.x + 18 + k * 20, y: sh.y - 100 + Math.sin(o.t * 9 + k) * 18 };
    if (A === 'wave') return k ? { x: sh.x + 30 + Math.sin(o.t * 6) * 40, y: sh.y - 95 } : { x: sh.x + 10, y: sh.y + 95 };
    if (A === 'shade') return k ? { x: hd.x + 34, y: hd.y - 20 } : { x: sh.x + 5, y: sh.y + 96 };
    if (A === 'reach') return { x: sh.x + 100, y: sh.y + 10 + k * 15 };
    return { x: sh.x + (k ? 8 : -6), y: sh.y + 100 }; };
  const arms = [ik(sh, hand(0), 56, 56, 1), ik(sh, hand(1), 56, 56, 1)];
  stroke(legs[0], 17, back); stroke(arms[0], 15, back);
  stroke([hip, sh], 22, col); stroke(legs[1], 17, col);
  // tête
  c.fillStyle = INK; c.beginPath(); c.arc(hd.x, hd.y - 4, 42, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(hd.x, hd.y - 4, 36, 0, 7); c.fill();
  const F = o.face || 'calm'; c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round';
  const ex = hd.x + 18, ey = hd.y - 10; const er = F === 'scared' ? 7 : F === 'tired' || F === 'pain' ? 3 : 5.5;
  if (F === 'tired' || F === 'pain') { c.lineWidth = 5; c.beginPath(); c.moveTo(ex - 8, ey); c.lineTo(ex + 7, ey + (F === 'pain' ? -2 : 1)); c.stroke(); } else { c.beginPath(); c.arc(ex, ey, er, 0, 7); c.fill(); }
  c.lineWidth = 5; c.beginPath(); const by = F === 'scared' ? -14 : F === 'pain' ? -9 : -11; c.moveTo(ex - 11, ey + by - (F === 'pain' ? -4 : 0)); c.lineTo(ex + 9, ey + by - (F === 'scared' ? 3 : F === 'pain' ? 0 : 0)); c.stroke();
  c.beginPath(); if (F === 'scared') { c.arc(hd.x + 22, hd.y + 16, 6, 0, 7); c.stroke(); } else if (F === 'relief') { c.arc(hd.x + 18, hd.y + 10, 10, 0.2, 1.6); c.stroke(); } else { c.moveTo(hd.x + 12, hd.y + 16); c.lineTo(hd.x + 28, hd.y + (F === 'pain' ? 12 : 15)); c.stroke(); }
  if (o.sweat) { c.fillStyle = 'rgba(190,230,255,.9)'; for (let i = 0; i < 3; i++) { const k = (o.t * 0.9 + i * 0.33) % 1; if (k > o.sweat) continue; c.beginPath(); c.ellipse(hd.x - 22 + i * 16, hd.y - 10 + k * 70, 4, 7, 0, 0, 7); c.fill(); } }
  if (o.cap) { c.fillStyle = o.cap; c.beginPath(); c.arc(hd.x, hd.y - 10, 38, Math.PI, 0); c.fill(); c.fillRect(hd.x, hd.y - 14, 52, 8); }
  stroke(arms[1], 15, col);
  if (o.hold) o.hold(arms[1][2], arms[0][2]);
  c.restore();
  return { hip, sh, hd };
}

// ---------- avatar Roblox "bloc" ----------
// o : { s, face:'smile'|'o'|'flat'|'sad', view:'front'|'back'|'side', walk, armL, armR, legL, legR (rad), shirt, pants, skin, name, tagCol, lit }
function rbox(x, y, w, h, r, fill, out = 7) { c.fillStyle = INK; c.beginPath(); c.roundRect(x - out, y - out, w + out * 2, h + out * 2, r + out); c.fill(); c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function shade(x, y, w, h, r, a) { c.fillStyle = `rgba(0,0,0,${a})`; c.beginPath(); c.roundRect(x + w * 0.55, y, w * 0.45, h, r); c.fill(); }
export function blocky(x, y, o = {}) {
  const s = o.s || 1, skin = o.skin || '#d9b23a', shirt = o.shirt || '#2f6fd6', pants = o.pants || '#253046', v = o.view || 'front';
  c.save(); c.translate(x, y); c.scale(s * (o.dir || 1), s);
  const ph = o.walk, amp = ph === undefined ? 0 : 1, sw = ph === undefined ? 0 : Math.sin(ph) * 0.55;
  const bob = ph === undefined ? 0 : Math.abs(Math.cos(ph)) * 5;
  c.translate(0, -bob + (o.jump || 0));
  const limb = (px, py, w, h, ang, col, top) => { c.save(); c.translate(px, py); c.rotate(ang); rbox(-w / 2, 0, w, h, 6, col); shade(-w / 2, 0, w, h, 6, 0.22); if (top) { c.fillStyle = top; c.fillRect(-w / 2, 0, w, h * 0.42); } c.restore(); };
  const back = v === 'back';
  // jambes
  limb(-18, -82, 34, 82, (o.legL || 0) + sw * amp, pants); limb(18, -82, 34, 82, (o.legR || 0) - sw * amp, pants);
  // bras arrière en premier si dos
  const aL = (o.armL || 0) - sw * amp, aR = (o.armR || 0) + sw * amp;
  limb(-52, -160, 32, 80, aL, skin, shirt); limb(52, -160, 32, 80, -aR, skin, shirt);
  rbox(-36, -162, 72, 82, 6, shirt); shade(-36, -162, 72, 82, 6, 0.2);
  if (o.logo && !back) { c.fillStyle = o.logo; c.fillRect(-12, -138, 24, 24); }
  // tête
  c.save(); c.translate(0, -170); c.rotate(o.tilt || 0);
  rbox(-30, -58, 60, 56, 14, skin); shade(-30, -58, 60, 56, 14, 0.18);
  if (o.hair) { c.fillStyle = o.hair; c.beginPath(); c.roundRect(-34, -64, 68, back ? 50 : 22, 12); c.fill(); if (!back && o.long) { c.fillRect(-36, -50, 14, 62); c.fillRect(22, -50, 14, 62); } }
  if (!back) { const F = o.face || 'smile'; c.fillStyle = INK; c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 4.5;
    const ex = o.look || 0, blink = o.t !== undefined && (o.t * 0.37 % 1) < 0.04;
    if (blink) { c.beginPath(); c.moveTo(-15 + ex, -34); c.lineTo(-5 + ex, -34); c.moveTo(5 + ex, -34); c.lineTo(15 + ex, -34); c.stroke(); }
    else { c.beginPath(); c.ellipse(-10 + ex, -35, F === 'o' ? 5 : 4, F === 'o' ? 7 : 6, 0, 0, 7); c.ellipse(10 + ex, -35, F === 'o' ? 5 : 4, F === 'o' ? 7 : 6, 0, 0, 7); c.fill(); }
    c.beginPath(); if (F === 'smile') c.arc(ex, -24, 10, 0.3, Math.PI - 0.3); else if (F === 'o') c.ellipse(ex, -16, 5, 6, 0, 0, 7); else if (F === 'sad') c.arc(ex, -10, 9, Math.PI + 0.4, -0.4); else { c.moveTo(-8 + ex, -18); c.lineTo(8 + ex, -18); } c.stroke(); }
  c.restore();
  c.restore();
  if (o.name) { c.save(); c.font = `${Math.round(30 * s)}px IE`; c.textAlign = 'center'; c.lineWidth = 6 * s; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(o.name, x, y - 255 * s); c.fillStyle = o.tagCol || '#fff'; c.fillText(o.name, x, y - 255 * s); c.restore(); }
}

export async function boot(renderAt) {
  window.renderAt = renderAt;
  await document.fonts.ready; await Promise.all([...document.fonts].map(f => f.load()));
  renderAt(0); window.ready = true;
}
