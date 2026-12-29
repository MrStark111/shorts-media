// VIEGO CHIBI · the two candidate hands for the chibi board (viegoChibi.ts):
// B marker comic (recommended for chibi: clean cel and contour) and A coloured scratchboard (the DBD series hand).
import type { Ctx, Env, Layer } from "./core";
import { fractal } from "./core";
import { board, fieldOf, hex, clamp } from "./scratchKit";
import { SERIF, SANS, HOOK, type Look } from "./viegoLooks";
import * as S from "./viegoChibi";

const W = 1080, H = 1920, sp = S.spec;
const layer = (env: Env, key: string, build: (L: Layer, k: number) => void): Layer => {
  let L = env.cache.get(key) as Layer | undefined; if (L) return L;
  const k = env.scale; L = env.canvas(Math.round(W * k), Math.round(H * k)); build(L, k); env.cache.set(key, L); return L;
};
const idsFull = (env: Env) => {
  const key = `viego:chibi:ids:${env.scale}`; const got = env.cache.get(key) as Uint8Array | undefined; if (got) return got;
  const k = env.scale, w = Math.round(W * k), h = Math.round(H * k), L = env.canvas(w, h), g = L.ctx;
  g.setTransform(k, 0, 0, k, 0, 0); sp.paint(g, (id) => `rgb(${id * 8},0,0)`); g.setTransform(1, 0, 0, 1, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, ids = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const v = d[i * 4], id = Math.round(v / 8); ids[i] = Math.abs(v - id * 8) <= 1 && sp.regs[id] ? id : i ? ids[i - 1] : 1; }
  env.cache.set(key, ids); return ids;
};
const mixc = (a: number[], b: number[], t: number) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
export const caption = (c: Ctx, env: Env, o: { box: string; ink: string; font: (px: number) => string; y0: number; border?: string }) => {
  c.save(); c.setTransform(env.scale, 0, 0, env.scale, 0, 0); c.translate(540, o.y0); c.rotate(-0.015);
  let px = 70; c.font = o.font(px); const wmax = Math.max(...HOOK.map((t) => c.measureText(t).width)); px = Math.min(70, (px * 860) / wmax); c.font = o.font(px);
  const bw = Math.max(...HOOK.map((t) => c.measureText(t).width)) + 70, bh = px * 2.6 + 40;
  c.fillStyle = o.box; c.fillRect(-bw / 2, 0, bw, bh); if (o.border) { c.strokeStyle = o.border; c.lineWidth = 6; c.strokeRect(-bw / 2, 0, bw, bh); }
  c.fillStyle = o.ink; c.textAlign = "center"; c.textBaseline = "middle"; HOOK.forEach((t, i) => c.fillText(t, 0, 20 + px * 0.65 + i * px * 1.3));
  c.restore();
};

// B · MARKER COMIC: flats, a hard cel shadow, a lifted highlight, one heavy contour thicker on the shade side, then the glow
export const buildMarker = (L: Layer, k: number, env: Env) => {
  const F = fieldOf(env, sp), ids = idsFull(env), w = L.canvas.width, h = L.canvas.height, c = L.ctx, im = c.createImageData(w, h), d = im.data;
  const cols: Record<number, number[][]> = {}; Object.entries(sp.regs).forEach(([id, r]) => (cols[+id] = [hex(r.lit), hex(r.shade)]));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, id = ids[i], rg = sp.regs[id], lx = x / k, ly = y / k, t = F.tone[Math.min(959, Math.floor(ly * 0.5)) * 540 + Math.min(539, Math.floor(lx * 0.5))], cut = rg.cut ?? 0.5;
    let col = t >= cut ? cols[id][0] : cols[id][1]; if (t >= cut + 0.28) col = mixc(col, [255, 255, 255], 0.2);
    if (S.NO_LINE.has(id)) col = mixc(cols[id][1], cols[id][0], clamp((t - 0.1) / 0.8));
    const streak = S.NO_LINE.has(id) ? 1 : 0.965 + 0.035 * Math.sin((lx * 0.8 + ly * 0.4) * 0.9 + fractal(17, lx, ly, 0.01, 0.01, 2) * 8);
    let line = false; if (!S.NO_LINE.has(id)) { const r = Math.round((2.5 + 3.5 * (1 - clamp(t))) * k); for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; if (ids[yy * w + xx] !== id) { line = true; break; } } }
    const p = i * 4; if (line) { const glowLine = id === S.R.blade || id === S.R.crown || id === S.R.guard; d[p] = glowLine ? 10 : 16; d[p + 1] = glowLine ? 70 : 16; d[p + 2] = glowLine ? 56 : 24; } else { d[p] = col[0] * streak; d[p + 1] = col[1] * streak; d[p + 2] = col[2] * streak; } d[p + 3] = 255;
  }
  c.putImageData(im, 0, 0); c.save(); c.setTransform(k, 0, 0, k, 0, 0); S.drawDetails(c, "#12121a", "#ffffff", "#8a93a8"); S.drawGlow(c, 1); c.restore();
};
const marker: Look = { id: "B", name: "B · BD au marqueur, chibi", draw: (ctx, _f, env) => {
  const L = layer(env, "viego:chibi:B", (L, k) => { buildMarker(L, k, env); caption(L.ctx, env, { box: "#f2d23a", ink: "#12121a", font: SANS, y0: 120, border: "#12121a" }); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} };
// A · COLOURED SCRATCHBOARD, chibi
const scratch: Look = { id: "A", name: "A · grattage coloré, chibi", draw: (ctx, _f, env) => {
  const L = layer(env, "viego:chibi:A", (L, k) => {
    const B = board(env, { ...sp, over: (c) => S.drawDetails(c, "#0b0a09", "#ece6d9", "#b8b2a6") });
    L.ctx.drawImage(B.full.canvas as CanvasImageSource, 0, 0); L.ctx.save(); L.ctx.setTransform(k, 0, 0, k, 0, 0); S.drawGlow(L.ctx, 1); L.ctx.restore();
    caption(L.ctx, env, { box: "#f2d23a", ink: "#0b0a09", font: SERIF, y0: 120, border: "#0b0a09" });
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} };
export const CHIBI_LOOKS: Look[] = [marker, scratch];
