// SCRATCH KIT · the series hand (coloured scratchboard, A+C) for any scene of the DBD lore films.
//
// A scene gives only GEOMETRY (regions painted with an id) and LIGHT (a tone per region, 0 dark to
// 1 lit) and a PALETTE (flat lit/shade marker colour per region). The kit makes the marks:
//   1. black India ink over white clay; the knife cuts follow each region's flow, in passes by tone
//      (sparse direction layer, mids, a crossing set, lights, the brightest scraped nearly flat);
//      cuts stop at a region's edge, so every form keeps a hard outline of uncut ink;
//   2. the cut board is multiplied by the flat marker colour of its region (lit or shade by a cel
//      cutoff), a touch lighter than the flats, since the ink is transparent;
//   3. the scene's own `over` pass draws what a hand adds after the wash: clay detail cuts, red
//      blood, lettering, lit windows.
// Each cut is also written into a time map with the moment the hand makes it (from the scene's
// focus outward), so a film can engrave the board cut by cut: reveal(p) for p from 0 to 1.
import type { Ctx, Env, Layer, P } from "./core";
import { fractal, rng } from "./core";

export const W = 1080, H = 1920;
const FW = 540, FH = 960, FS = 0.5; // the field is kept at half size
export const TAU = Math.PI * 2;
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const path = (c: Ctx, pts: P[], close = true) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
export const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
// tone helpers: a linear ramp between two points, a radial glow
export const lin = (x0: number, y0: number, x1: number, y1: number, a: number, b: number) => (x: number, y: number) => { const dx = x1 - x0, dy = y1 - y0, t = clamp(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy)); return a + (b - a) * t; };
export const rad = (cx: number, cy: number, r: number, a: number, b: number, sy = 1) => (x: number, y: number) => a + (b - a) * clamp(Math.hypot(x - cx, (y - cy) / sy) / r);
export const flat = (v: number) => () => v;
export const sum = (...fs: ((x: number, y: number) => number)[]) => (x: number, y: number) => fs.reduce((s, f) => s + f(x, y), 0);

export type Reg = {
  lit: string; shade: string; cut?: number;              // marker flats, cel cutoff on tone (default 0.5)
  tone: (x: number, y: number) => number;                 // 0 = ink stays, 1 = scraped bare
  flow?: number | ((x: number, y: number) => number);     // direction of the cuts (radians), default near-horizontal
  ink?: boolean;                                          // never cut: a solid black shape (silhouettes, marker lines)
  grain?: number;                                         // how strongly the tone wavers (default 0.12)
};
export type Spec = {
  key: string; seed?: number;
  regs: Record<number, Reg>;                                // ids 1..30
  paint: (g: Ctx, R: (id: number) => string) => void;       // fill every shape with R(id), back to front
  over?: (c: Ctx) => void;                                  // after the wash, in logical px
  focus: P;                                                 // the hand starts here
};
export type Board = { full: Layer; px: Uint8ClampedArray; time: Uint8Array; w: number; h: number };

export const fieldOf = (env: Env, sp: Spec) => {
  const L = env.canvas(FW, FH), g = L.ctx; g.setTransform(FS, 0, 0, FS, 0, 0); g.fillStyle = "rgb(0,0,0)"; g.fillRect(0, 0, W, H);
  sp.paint(g, (id) => `rgb(${id * 8},0,0)`);
  g.setTransform(1, 0, 0, 1, 0, 0); const d = g.getImageData(0, 0, FW, FH).data, ids = new Uint8Array(FW * FH), tone = new Float32Array(FW * FH);
  for (let i = 0; i < FW * FH; i++) { const v = d[i * 4], id = Math.round(v / 8); ids[i] = Math.abs(v - id * 8) <= 1 && sp.regs[id] ? id : i ? ids[i - 1] : 0; }
  const s = sp.seed ?? 1;
  for (let j = 0; j < FH; j++) for (let i = 0; i < FW; i++) { const n = j * FW + i, r = sp.regs[ids[n]]; if (!r) continue; const x = i / FS, y = j / FS; tone[n] = r.ink ? -1 : r.tone(x, y) + (fractal(s * 13 + 5, x, y, 0.012, 0.012, 3) - 0.5) * (r.grain ?? 0.12) * 2; }
  return { ids, tone, idAt: (x: number, y: number) => { const i = Math.floor(x * FS), j = Math.floor(y * FS); return i < 0 || j < 0 || i >= FW || j >= FH ? 0 : ids[j * FW + i]; }, toneAt: (x: number, y: number) => { const i = Math.floor(x * FS), j = Math.floor(y * FS); return i < 0 || j < 0 || i >= FW || j >= FH ? -1 : tone[j * FW + i]; } };
};

// build (once per page) the finished board and its time map
export const board = (env: Env, sp: Spec): Board => {
  const key = `sk:${sp.key}`; const got = env.cache.get(key) as Board | undefined; if (got) return got;
  const k = env.scale, w = Math.round(W * k), h = Math.round(H * k), F = fieldOf(env, sp), full = env.canvas(w, h), c = full.ctx, rec = env.canvas(w, h).ctx;
  const [fx, fy] = sp.focus, far = Math.hypot(Math.max(fx, W - fx), Math.max(fy, H - fy));
  const ord = (x: number, y: number) => clamp(Math.hypot(x - fx, (y - fy) * 0.8) / far + (fractal(91, x, y, 0.008, 0.008, 2) - 0.5) * 0.18);
  // the time map starts as the plain order (what the board shows where no cut is), then each cut writes its own moment
  { const im = rec.createImageData(w, h), d = im.data; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = Math.round(ord(x / k, y / k) * 230); for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) { const i = ((y + dy) * w + x + dx) * 4; if (y + dy < h && x + dx < w) { d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } } } rec.putImageData(im, 0, 0); }
  c.setTransform(k, 0, 0, k, 0, 0); rec.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#0b0a09"; c.fillRect(0, 0, W, H); c.fillStyle = "#ece6d9";
  const flowAt = (id: number, x: number, y: number) => { const f = sp.regs[id]?.flow; return f === undefined ? 0.04 * Math.sin(y * 0.01) + (fractal(41, x, y, 0.003, 0.003, 2) - 0.5) * 0.5 : typeof f === "number" ? f : f(x, y); };
  const r = rng((sp.seed ?? 1) * 101 + 7); let passN = 0;
  const cut = (x: number, y: number, a: number, len: number, wd: number, th: number) => {
    const id0 = F.idAt(x, y), pts: P[] = [[x, y]], a0 = flowAt(id0, x, y); let px = x, py = y, ang = a;
    for (let s = 0; s < len; s += 3) { px += Math.cos(ang) * 3; py += Math.sin(ang) * 3; if (F.idAt(px, py) !== id0 || F.toneAt(px, py) < th) break; pts.push([px, py]); let tg = flowAt(id0, px, py) + (a - a0); while (tg - ang > Math.PI / 2) tg -= Math.PI; while (tg - ang < -Math.PI / 2) tg += Math.PI; ang = 0.7 * ang + 0.3 * tg; }
    if (pts.length < 2) return; const n = pts.length, Lf: P[] = [], Rt: P[] = [];
    pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), ww = (wd * Math.sqrt(clamp(t / 0.15 + 0.05)) * Math.pow(clamp((1 - t) / 0.8 + 0.02), 0.8)) / 2; Lf.push([p[0] - (dy / l) * ww, p[1] + (dx / l) * ww]); Rt.push([p[0] + (dy / l) * ww, p[1] - (dx / l) * ww]); });
    const poly = [...Lf, ...Rt.reverse()]; path(c, poly); c.fill();
    const v = Math.round(clamp(ord(x, y) * 0.8 + passN * 0.045) * 230); rec.fillStyle = `rgb(${v},${v},${v})`; path(rec, poly); rec.fill();
  };
  const pass = (gap: number, th: number, len: number, wd: number, dAng: number, alpha: number) => {
    c.globalAlpha = alpha; passN++;
    for (let y = 0; y < H; y += gap) for (let x = 0; x < W; x += gap) {
      const jx = x + (r() - 0.5) * gap, jy = y + (r() - 0.5) * gap, id = F.idAt(jx, jy), reg = sp.regs[id]; if (!reg || reg.ink) continue;
      const t = F.toneAt(jx, jy); if (t < th) continue;
      cut(jx, jy, flowAt(id, jx, jy) + dAng + (r() - 0.5) * 0.12, len * (0.6 + r() * 0.8), wd * (0.7 + r() * 0.6), th);
    }
  };
  pass(13, 0.14, 26, 1.6, 0, 0.9); pass(8, 0.3, 30, 1.9, 0, 0.95); pass(8, 0.44, 24, 1.7, 0.95, 0.9); pass(5, 0.6, 30, 2.3, 0, 1); pass(3.5, 0.78, 34, 2.8, 0.4, 1);
  c.globalAlpha = 1;
  // the marker wash, multiplied over the cut board
  { const ink = env.canvas(w, h), im = ink.ctx.createImageData(w, h), d = im.data, cols: Record<number, number[][]> = {};
    Object.entries(sp.regs).forEach(([id, rg]) => (cols[+id] = [hex(rg.lit), hex(rg.shade)]));
    const lift = (v: number) => Math.min(255, v * 1.18 + 18);
    for (let y = 0; y < h; y++) { const fj = Math.min(FH - 1, Math.floor((y / k) * FS)); for (let x = 0; x < w; x++) { const fi = Math.min(FW - 1, Math.floor((x / k) * FS)), n = fj * FW + fi, id = F.ids[n], rg = sp.regs[id], i = (y * w + x) * 4;
      if (!rg) { d[i] = d[i + 1] = d[i + 2] = 255; d[i + 3] = 255; continue; }
      const col = F.tone[n] >= (rg.cut ?? 0.5) ? cols[id][0] : cols[id][1], wet = 0.96 + 0.08 * ((((fi * 7919) ^ (fj * 104729)) % 97) / 97 - 0.5);
      d[i] = lift(col[0]) * wet; d[i + 1] = lift(col[1]) * wet; d[i + 2] = lift(col[2]) * wet; d[i + 3] = 255; } }
    ink.ctx.putImageData(im, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "multiply"; c.drawImage(ink.canvas as CanvasImageSource, 0, 0); c.restore(); }
  if (sp.over) { c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round"; sp.over(c); c.restore(); }
  c.setTransform(1, 0, 0, 1, 0, 0); rec.setTransform(1, 0, 0, 1, 0, 0);
  const px = c.getImageData(0, 0, w, h).data, td = rec.getImageData(0, 0, w, h).data, time = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) time[i] = td[i * 4];
  const B: Board = { full, px, time, w, h };
  // keep at most three boards per page: the film only ever needs the scene on screen and its neighbours
  const keys = (env.cache.get("sk:order") as string[] | undefined) ?? []; keys.push(key); while (keys.length > 3) env.cache.delete(keys.shift() as string); env.cache.set("sk:order", keys);
  env.cache.set(key, B); return B;
};

// the board engraved as far as p (0..1) onto `out` (device px); a fresh cut shows the brightest clay
export const reveal = (env: Env, B: Board, p: number, out: Layer) => {
  const o = out.ctx; o.setTransform(1, 0, 0, 1, 0, 0);
  if (p >= 1) { o.drawImage(B.full.canvas as CanvasImageSource, 0, 0); return; }
  const lim = p * 236, img = o.createImageData(B.w, B.h), d = img.data, b = B.px, t = B.time;
  for (let i = 0, j = 0; i < t.length; i++, j += 4) { const tt = t[i]; if (tt <= lim) { const f = lim - tt < 10 ? 1.2 : 1; d[j] = b[j] * f; d[j + 1] = b[j + 1] * f; d[j + 2] = b[j + 2] * f; } else { d[j] = 11; d[j + 1] = 10; d[j + 2] = 9; } d[j + 3] = 255; }
  o.putImageData(img, 0, 0);
};

// ---------------------------------------------------------------- figure kit (silhouettes in the Legion's clothes)
// A standing figure, feet at (x, y), height hgt, facing the viewer (or turned away). Every member
// of the Legion wears a hood up (reference: Legion default outfits and concept art, DBD wiki).
export type Who = "frank" | "julie" | "susie" | "joey";
export const figure = (g: Ctx, R: (id: number) => string, id: number, x: number, y: number, hgt: number, who: Who, back = false) => {
  const u = hgt / 100, sh = who === "susie" ? 13 : 12; // half shoulder width in units
  g.fillStyle = R(id); g.beginPath();
  // hood and head
  g.ellipse(x, y - 89 * u, 8.6 * u, 10.5 * u, 0, 0, TAU); g.fill(); g.beginPath();
  if (who === "susie") { // oversized hoodie to the thighs, pleated skirt, tights, boots
    g.moveTo(x - 6 * u, y - 82 * u); g.quadraticCurveTo(x - sh * u, y - 80 * u, x - 15 * u, y - 70 * u); g.lineTo(x - 17 * u, y - 42 * u); g.lineTo(x - 15 * u, y - 36 * u);
    g.lineTo(x - 16 * u, y - 29 * u); g.lineTo(x - 7 * u, y - 29 * u); g.lineTo(x - 7 * u, y - 3 * u); g.lineTo(x - 10 * u, y); g.lineTo(x - 2 * u, y); g.lineTo(x - 1.5 * u, y - 28 * u);
    g.lineTo(x + 1.5 * u, y - 28 * u); g.lineTo(x + 2 * u, y); g.lineTo(x + 10 * u, y); g.lineTo(x + 7 * u, y - 3 * u); g.lineTo(x + 7 * u, y - 29 * u); g.lineTo(x + 16 * u, y - 29 * u);
    g.lineTo(x + 15 * u, y - 36 * u); g.lineTo(x + 17 * u, y - 42 * u); g.lineTo(x + 15 * u, y - 70 * u); g.quadraticCurveTo(x + sh * u, y - 80 * u, x + 6 * u, y - 82 * u);
  } else if (who === "joey") { // hoodie, baggy cargo trousers
    g.moveTo(x - 6 * u, y - 82 * u); g.quadraticCurveTo(x - 13 * u, y - 80 * u, x - 15 * u, y - 70 * u); g.lineTo(x - 17 * u, y - 44 * u); g.lineTo(x - 13 * u, y - 44 * u); g.lineTo(x - 12 * u, y - 48 * u);
    g.lineTo(x - 13 * u, y - 4 * u); g.lineTo(x - 11 * u, y); g.lineTo(x - 2 * u, y); g.lineTo(x - 1 * u, y - 40 * u); g.lineTo(x + 1 * u, y - 40 * u); g.lineTo(x + 2 * u, y); g.lineTo(x + 11 * u, y);
    g.lineTo(x + 13 * u, y - 4 * u); g.lineTo(x + 12 * u, y - 48 * u); g.lineTo(x + 13 * u, y - 44 * u); g.lineTo(x + 17 * u, y - 44 * u); g.lineTo(x + 15 * u, y - 70 * u); g.quadraticCurveTo(x + 13 * u, y - 80 * u, x + 6 * u, y - 82 * u);
  } else { // frank, julie: fitted leather jacket to the hip, belt, jeans
    const jw = who === "julie" ? 11 : 12.5;
    g.moveTo(x - 6 * u, y - 82 * u); g.quadraticCurveTo(x - jw * u, y - 80 * u, x - (jw + 2) * u, y - 70 * u); g.lineTo(x - (jw + 4) * u, y - 46 * u); g.lineTo(x - (jw + 1) * u, y - 45 * u); g.lineTo(x - (jw - 1) * u, y - 50 * u);
    g.lineTo(x - 9 * u, y - 46 * u); g.lineTo(x - 8 * u, y - 3 * u); g.lineTo(x - 10 * u, y); g.lineTo(x - 2 * u, y); g.lineTo(x - 1 * u, y - 40 * u); g.lineTo(x + 1 * u, y - 40 * u); g.lineTo(x + 2 * u, y);
    g.lineTo(x + 10 * u, y); g.lineTo(x + 8 * u, y - 3 * u); g.lineTo(x + 9 * u, y - 46 * u); g.lineTo(x + (jw - 1) * u, y - 50 * u); g.lineTo(x + (jw + 1) * u, y - 45 * u); g.lineTo(x + (jw + 4) * u, y - 46 * u);
    g.lineTo(x + (jw + 2) * u, y - 70 * u); g.quadraticCurveTo(x + jw * u, y - 80 * u, x + 6 * u, y - 82 * u);
  }
  g.closePath(); g.fill();
  if (!back) return;
};
// the masks, small, on a figure facing the viewer: drawn in the over pass (white plastic, own marks)
export const maskOn = (c: Ctx, x: number, y: number, hgt: number, who: Who) => {
  const u = hgt / 100, mx = x, my = y - 88 * u;
  c.fillStyle = who === "joey" ? "#c9cf6a" : "#ece6d9"; c.beginPath(); c.ellipse(mx, my, 5.6 * u, 7.6 * u, 0, 0, TAU); c.fill();
  c.strokeStyle = "#2a0b0b"; c.lineWidth = Math.max(1.2, 0.55 * u); c.fillStyle = "#151010";
  c.beginPath(); c.ellipse(mx - 2.2 * u, my - 1.8 * u, 0.9 * u, 0.7 * u, 0, 0, TAU); c.ellipse(mx + 2.2 * u, my - 1.8 * u, 0.9 * u, 0.7 * u, 0, 0, TAU); c.fill();
  if (who === "frank") { c.beginPath(); c.arc(mx, my + 1.2 * u, 3.6 * u, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.beginPath(); c.arc(mx + 2.2 * u, my - 1.8 * u, 1.9 * u, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(mx - 2.4 * u, my - 4.8 * u); c.lineTo(mx - 2.1 * u, my + 0.8 * u); c.stroke(); }
  else if (who === "julie") { c.beginPath(); c.moveTo(mx - 3.8 * u, my + 2 * u); c.quadraticCurveTo(mx, my + 5.2 * u, mx + 3.8 * u, my + 2 * u); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(mx + i * 1.4 * u, my + 2.6 * u); c.lineTo(mx + i * 1.4 * u, my + 3.9 * u); c.stroke(); } }
  else if (who === "susie") { c.beginPath(); c.moveTo(mx - 3.4 * u, my + 2.6 * u); c.lineTo(mx + 3.4 * u, my + 2.6 * u); c.stroke(); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(mx + i * 1.4 * u, my + 1.6 * u); c.lineTo(mx + i * 1.4 * u + 0.5 * u, my + 3.6 * u); c.stroke(); } }
  else { c.beginPath(); c.moveTo(mx - 3.2 * u, my + 2.8 * u); c.lineTo(mx + 3.2 * u, my + 2.4 * u); c.stroke(); }
};
