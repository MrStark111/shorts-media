// VIEGO · four candidate hands for the League of Legends lore series, all reading ONE scene
// (viegoScene.ts). Each names its medium, its edge and the order its marks go down.
import type { Ctx, Env, Layer } from "./core";
import { fractal, rng } from "./core";
import { registerFaces } from "./launchLook";
import lora from "../../assets/fonts/Lora-Bold.ttf";
import inst from "../../assets/fonts/InstrumentSans-Bold.ttf";
import { board, fieldOf, hex, clamp, path } from "./scratchKit";
import { screenDots, plateLayer, newsprint } from "./halftoneKit";
import * as S from "./viegoScene";

registerFaces([{ family: "Lora", file: lora }, { family: "Instrument Sans", file: inst }]);
export const SERIF = (px: number) => `700 ${px}px "Lora", Georgia, serif`;
export const SANS = (px: number) => `700 ${px}px "Instrument Sans", Helvetica, Arial, sans-serif`;
export type Look = { id: string; name: string; draw: (ctx: Ctx, local: number, env: Env) => void };
const { W, H } = S;
const sp = S.spec;
export const HOOK = ["IL VOULAIT SAUVER SA FEMME.", "IL A DAMNÉ LE MONDE."];

// the board is built larger than the frame and cropped: a bust, the head big in the frame
export const Z = 1.32, X0 = 131, Y0 = 158;
const zenv = (env: Env): Env => ({ ...env, scale: env.scale * Z });
const layer = (env0: Env, key: string, build: (L: Layer, k: number, env: Env) => void, after?: (c: Ctx) => void): Layer => {
  let F = env0.cache.get(key) as Layer | undefined; if (F) return F;
  const env = zenv(env0), k = env.scale, L = env.canvas(Math.round(W * k), Math.round(H * k)); build(L, k, env);
  F = env0.canvas(Math.round(W * env0.scale), Math.round(H * env0.scale)); F.ctx.drawImage(L.canvas as CanvasImageSource, X0 * k, Y0 * k, W * env0.scale, H * env0.scale, 0, 0, W * env0.scale, H * env0.scale);
  after?.(F.ctx); env0.cache.set(key, F); return F;
};
// ids at full device resolution (the shared field is half size: too coarse for a drawn contour)
const idsFull = (env: Env) => {
  const key = `viego:ids:${env.scale}`; const got = env.cache.get(key) as Uint8Array | undefined; if (got) return got;
  const k = env.scale, w = Math.round(W * k), h = Math.round(H * k), L = env.canvas(w, h), g = L.ctx; g.imageSmoothingEnabled = false;
  g.setTransform(k, 0, 0, k, 0, 0); sp.paint(g, (id) => `rgb(${id * 8},0,0)`); g.setTransform(1, 0, 0, 1, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, ids = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const v = d[i * 4], id = Math.round(v / 8); ids[i] = Math.abs(v - id * 8) <= 1 && sp.regs[id] ? id : i ? ids[i - 1] : 1; }
  env.cache.set(key, ids); return ids;
};
const mixc = (a: number[], b: number[], t: number) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const caption = (c: Ctx, env: Env, o: { box: string; ink: string; font: (px: number) => string; y0: number; tilt?: number; border?: string }) => {
  c.save(); c.setTransform(env.scale, 0, 0, env.scale, 0, 0); c.translate(540, o.y0); c.rotate(o.tilt ?? -0.015);
  let px = 70; c.font = o.font(px); const wmax = Math.max(...HOOK.map((t) => c.measureText(t).width)); px = Math.min(70, (px * 880) / wmax); c.font = o.font(px);
  const bw = Math.max(...HOOK.map((t) => c.measureText(t).width)) + 70, bh = px * 2.6 + 40;
  c.fillStyle = o.box; c.fillRect(-bw / 2, 0, bw, bh); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 6; c.strokeRect(-bw / 2, 0, bw, bh); }
  c.fillStyle = o.ink; c.textAlign = "center"; c.textBaseline = "middle"; HOOK.forEach((t, i) => c.fillText(t, 0, 20 + px * 0.65 + i * px * 1.3));
  c.restore();
};
const shared = (c: Ctx, env: Env, ink: string, pale: string, silver: string, glowK = 1) => {
  c.save(); c.setTransform(env.scale, 0, 0, env.scale, 0, 0);
  S.drawStrands(c, "rgba(240,250,246,0.55)", "rgba(60,80,78,0.5)"); S.drawTrim(c, silver, ink); S.drawFace(c, ink, pale); S.drawGlow(c, glowK);
  c.restore();
};

// ======================================================================= A · COLOURED SCRATCHBOARD (the DBD series hand)
// MEDIUM: white clay under black ink, every mark scraped; a transparent marker wash multiplied
// over the cuts. EDGE: a knife cut, wide on the bite, thin on the lift. ORDER: cuts by tone, then the wash, then the glow.
const scratch: Look = { id: "A", name: "A · grattage coloré (main de la série DBD)", draw: (ctx, _f, env0) => {
  const L = layer(env0, "viego:A", (L, _k, env) => {
    const B = board(env, { ...sp, over: (c) => { S.drawStrands(c, "rgba(236,230,217,0.6)", "rgba(11,10,9,0.6)"); S.drawTrim(c, "#b8b2a6", "#0b0a09"); S.drawFace(c, "#0b0a09", "#ece6d9"); } });
    const c = L.ctx; c.drawImage(B.full.canvas as CanvasImageSource, 0, 0);
    c.save(); c.setTransform(env.scale, 0, 0, env.scale, 0, 0); S.drawGlow(c, 1); c.restore();
  }, (c) => caption(c, env0, { box: "#f2d23a", ink: "#0b0a09", font: SERIF, y0: 120, border: "#0b0a09" }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} };

// ======================================================================= B · MARKER COMIC
// MEDIUM: alcohol-marker cel fills (one flat, a hard shadow edge, a lifted highlight) under one heavy
// brush-pen contour that thickens on the shadow side. ORDER: flats, shadow, highlight, contour, glow.
const marker: Look = { id: "B", name: "B · BD au marqueur", draw: (ctx, _f, env0) => {
  const L = layer(env0, "viego:B", (L, k, env) => {
    const F = fieldOf(env, sp), ids = idsFull(env), w = L.canvas.width, h = L.canvas.height, c = L.ctx, im = c.createImageData(w, h), d = im.data;
    const cols: Record<number, number[][]> = {}; Object.entries(sp.regs).forEach(([id, r]) => (cols[+id] = [hex(r.lit), hex(r.shade)]));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, id = ids[i], rg = sp.regs[id], lx = x / k, ly = y / k, t = F.tone[Math.min(959, Math.floor(ly * 0.5)) * 540 + Math.min(539, Math.floor(lx * 0.5))], cut = rg.cut ?? 0.5;
      let col = t >= cut ? cols[id][0] : cols[id][1]; if (t >= cut + 0.26 && !S.NO_LINE.has(id)) col = mixc(col, [255, 255, 255], 0.22);
      if (S.NO_LINE.has(id)) col = mixc(cols[id][1], cols[id][0], clamp((t - 0.1) / 0.8)); // the mist is blended, not celled
      const streak = 0.955 + 0.045 * Math.sin((lx * 0.8 + ly * 0.4) * 0.9 + fractal(17, lx, ly, 0.01, 0.01, 2) * 8);
      // contour: a neighbour of another region within the pen's width
      let line = false; if (!S.NO_LINE.has(id)) { const r = Math.round((2 + 3.5 * (1 - clamp(t))) * k); for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const o = ids[yy * w + xx]; if (o !== id && !(S.NO_LINE.has(o) && id === S.R.spires)) { line = true; break; } } }
      const p = i * 4; if (line) { d[p] = 14; d[p + 1] = 16; d[p + 2] = 20; } else { d[p] = col[0] * streak; d[p + 1] = col[1] * streak; d[p + 2] = col[2] * streak; } d[p + 3] = 255;
    }
    c.putImageData(im, 0, 0); shared(c, env, "#0e1014", "#e8f0ee", "#a9b4b6", 1);
  }, (c) => caption(c, env0, { box: "#f2d23a", ink: "#0e1014", font: SANS, y0: 120, border: "#0e1014" }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} };

// ======================================================================= C · OIL ON CANVAS (dark fantasy)
// MEDIUM: opaque oil laid with a loaded flat bristle brush on a dark toned canvas, lean darks first,
// fat lights last, each stroke along the form. EDGE: a broken dragged edge. ORDER: toned ground,
// strokes dark to light, line, glazes of glow, the weave showing through.
const oil: Look = { id: "C", name: "C · peinture à l'huile", draw: (ctx, _f, env0) => {
  const L = layer(env0, "viego:C", (L, k, env) => {
    const F = fieldOf(env, sp), c = L.ctx, r = rng(404); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#14201f"; c.fillRect(0, 0, W, H);
    const flowAt = (id: number, x: number, y: number) => { const f = sp.regs[id]?.flow; return f === undefined ? (fractal(41, x, y, 0.003, 0.003, 2) - 0.5) * 1.2 : typeof f === "number" ? f : f(x, y); };
    type St = { x: number; y: number; t: number; id: number };
    const list: St[] = [];
    for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) { const jx = x + (r() - 0.5) * 6, jy = y + (r() - 0.5) * 6, id = F.idAt(jx, jy); if (!sp.regs[id]) continue; list.push({ x: jx, y: jy, t: F.toneAt(jx, jy), id }); }
    list.sort((a, b) => a.t - b.t);
    for (const s of list) {
      const rg = sp.regs[s.id], col = mixc(hex(rg.shade), hex(rg.lit), clamp((s.t - 0.1) / 0.8) ** 1.2), j = (r() - 0.5) * 14;
      const a = flowAt(s.id, s.x, s.y) + (r() - 0.5) * 0.25, len = (s.id === S.R.skin ? 9 : 16) + r() * 14, wd = (s.id === S.R.skin ? 4 : 7) + r() * 5;
      // walk the stroke along the form until it leaves its region
      const pts: [number, number][] = [[s.x, s.y]]; let px = s.x, py = s.y; for (let q = 0; q < len; q += 3) { px += Math.cos(a) * 3; py += Math.sin(a) * 3; if (F.idAt(px, py) !== s.id) break; pts.push([px, py]); }
      if (pts.length < 2) { pts.push([s.x + Math.cos(a) * 2, s.y + Math.sin(a) * 2]); }
      c.strokeStyle = `rgb(${clamp(col[0] + j, 0, 255)},${clamp(col[1] + j, 0, 255)},${clamp(col[2] + j * 0.8, 0, 255)})`; c.lineWidth = wd; c.lineCap = "butt"; c.globalAlpha = 0.85;
      c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
      // the ridge of paint the bristles leave: a lighter hairline on the lit side
      if (s.t > 0.5 && r() < 0.5) { c.globalAlpha = 0.25; c.strokeStyle = "#ffffff"; c.lineWidth = 1; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x - 2, y - 2) : c.moveTo(x - 2, y - 2))); c.stroke(); }
    }
    c.globalAlpha = 1; c.setTransform(1, 0, 0, 1, 0, 0); shared(c, env, "rgba(16,22,24,0.85)", "rgba(220,230,228,0.8)", "#b9c4c3", 1.1);
    // the canvas weave and a varnish of warmth in the darks
    { const w = L.canvas.width, h = L.canvas.height, im = c.getImageData(0, 0, w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const p = (y * w + x) * 4, wv = 0.93 + 0.07 * (Math.sin((x / k) * 1.85) * Math.sin((y / k) * 1.85) > 0 ? 1 : 0.4); d[p] *= wv; d[p + 1] *= wv; d[p + 2] *= wv; } c.putImageData(im, 0, 0); }
  }, (c) => caption(c, env0, { box: "rgba(10,16,16,0.82)", ink: "#e9dcb8", font: SERIF, y0: 120, border: "#8a7a4e", tilt: 0 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} };

// ======================================================================= D · NEWSPRINT HALFTONE, black + teal spot
// MEDIUM: web-offset print, black on a 45 degree screen and one teal spot ink at 15 degrees, ink
// gaining into grey newsprint. ORDER: paper, spot plate, black plate on top; headline set in the black.
const halftone: Look = { id: "D", name: "D · trame de journal, noir + vert spectral", draw: (ctx, _f, env0) => {
  const L = layer(env0, "viego:D", (L, k, env) => {
    // the continuous-tone original: the scene painted smoothly, glow included, read back small
    const F = fieldOf(env, sp), ow = 270, oh = 480, O = env.canvas(ow, oh), og = O.ctx, oim = og.createImageData(ow, oh), od = oim.data;
    for (let y = 0; y < oh; y++) for (let x = 0; x < ow; x++) { const lx = (x + 0.5) * 4, ly = (y + 0.5) * 4, id = F.idAt(lx, ly), rg = sp.regs[id], t = clamp(F.toneAt(lx, ly)), col = rg ? mixc(hex(rg.shade), hex(rg.lit), t) : [0, 0, 0], p = (y * ow + x) * 4; od[p] = col[0]; od[p + 1] = col[1]; od[p + 2] = col[2]; od[p + 3] = 255; }
    og.putImageData(oim, 0, 0); og.save(); og.scale(0.25, 0.25); S.drawFace(og, "#0b1214", "#e8f0ee"); S.drawTrim(og, "#cfd8d9", "#0b1214"); S.drawGlow(og, 1.2); og.restore();
    const px = og.getImageData(0, 0, ow, oh).data, at = (x: number, y: number) => { const i = (Math.min(oh - 1, Math.max(0, Math.floor(y / 4))) * ow + Math.min(ow - 1, Math.max(0, Math.floor(x / 4)))) * 4; return [px[i], px[i + 1], px[i + 2]]; };
    const kTone = (x: number, y: number) => { const [r, g, b] = at(x, y), lum = (0.3 * r + 0.55 * g + 0.15 * b) / 255; return clamp((1 - lum) * 0.95 - 0.08); };
    const sTone = (x: number, y: number) => { const [r, g, b] = at(x, y); return clamp(((g + b) / 2 - r) / 80); };
    const b = { x0: 0, y0: 0, x1: W, y1: H };
    const paper = newsprint(env, "viego:D:paper"), spot = plateLayer(env, "viego:D:spot", screenDots(b, 9, 15, sTone, 0.5, 0.0015), "#19b08e", 1.6, 11), blk = plateLayer(env, "viego:D:k", screenDots(b, 8, 45, kTone, 0.6), "#151515", 1.4, 12);
    const c = L.ctx; c.drawImage(paper.canvas as CanvasImageSource, 0, 0); c.globalCompositeOperation = "multiply"; c.drawImage(spot.canvas as CanvasImageSource, 0, 0); c.drawImage(blk.canvas as CanvasImageSource, 0, 0); c.globalCompositeOperation = "source-over";
    void k;
  }, (c) => caption(c, env0, { box: "#151515", ink: "#e6dfcc", font: SANS, y0: 120, tilt: 0 }));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} };

export const LOOKS: Look[] = [scratch, marker, oil, halftone];
