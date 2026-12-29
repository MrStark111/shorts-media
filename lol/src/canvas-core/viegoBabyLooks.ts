// VIEGO BABY · the cover hand for the "baby" chibi boards: soft-shaded comic colour (a flat, a cel
// shadow softened over a short band, a lifted highlight) under a heavy ink contour that thickens on
// the shadow side, then the line work and the glow. Two boards: the living king and the Ruined King.
import type { Ctx, Env, Layer } from "./core";
import { fractal } from "./core";
import { fieldOf, hex, clamp, type Spec } from "./scratchKit";
import { SANS, type Look } from "./viegoLooks";
import { caption } from "./viegoChibiLooks";
import * as B from "./viegoBaby";

const W = 1080, H = 1920;
const mixc = (a: number[], b: number[], t: number) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const idsFull = (env: Env, sp: Spec) => {
  const key = `${sp.key}:ids:${env.scale}`; const got = env.cache.get(key) as Uint8Array | undefined; if (got) return got;
  const k = env.scale, w = Math.round(W * k), h = Math.round(H * k), L = env.canvas(w, h), g = L.ctx;
  g.setTransform(k, 0, 0, k, 0, 0); sp.paint(g, (id) => `rgb(${id * 8},0,0)`); g.setTransform(1, 0, 0, 1, 0, 0);
  const d = g.getImageData(0, 0, w, h).data, ids = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const v = d[i * 4], id = Math.round(v / 8); ids[i] = Math.abs(v - id * 8) <= 1 && sp.regs[id] ? id : i ? ids[i - 1] : 1; }
  env.cache.set(key, ids); return ids;
};
export const buildCover = (L: Layer, env: Env, v: B.Variant) => {
  const sp = B.specFor(v), k = env.scale, F = fieldOf(env, sp), ids = idsFull(env, sp), w = L.canvas.width, h = L.canvas.height, c = L.ctx, im = c.createImageData(w, h), d = im.data;
  const cols: Record<number, number[][]> = {}; Object.entries(sp.regs).forEach(([id, r]) => (cols[+id] = [hex(r.lit), hex(r.shade)]));
  const glowy = new Set<number>(v === "ruined" ? [B.R.blade, B.R.crown, B.R.guard] : []);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, id = ids[i], rg = sp.regs[id], lx = x / k, ly = y / k, t = F.tone[Math.min(959, Math.floor(ly * 0.5)) * 540 + Math.min(539, Math.floor(lx * 0.5))], cut = rg.cut ?? 0.5, bgId = B.NO_LINE.has(id);
    let col = bgId ? mixc(cols[id][1], cols[id][0], clamp((t - 0.1) / 0.8)) : mixc(cols[id][1], cols[id][0], ss(cut - 0.05, cut + 0.05, t));
    if (!bgId) col = mixc(col, [255, 255, 255], 0.22 * ss(cut + 0.24, cut + 0.3, t));
    const grain = 0.97 + 0.03 * (fractal(17, lx, ly, 0.02, 0.02, 2) * 2 - 0.5);
    let line = false; if (!bgId) { const r = Math.round((3 + 4 * (1 - clamp(t))) * k); for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; if (ids[yy * w + xx] !== id) { line = true; break; } } }
    const p = i * 4; if (line) { const gl = glowy.has(id); d[p] = gl ? 8 : 22; d[p + 1] = gl ? 70 : 16; d[p + 2] = gl ? 56 : 24; } else { d[p] = col[0] * grain; d[p + 1] = col[1] * grain; d[p + 2] = col[2] * grain; } d[p + 3] = 255;
  }
  c.putImageData(im, 0, 0); c.save(); c.setTransform(k, 0, 0, k, 0, 0); B.drawDetails(v)(c, "#1a1018"); B.drawGlow(v)(c); c.restore();
};
const look = (v: B.Variant, id: string, name: string): Look => ({ id, name, draw: (ctx: Ctx, _f: number, env: Env) => {
  const key = `viego:baby:look:${v}`; let L = env.cache.get(key) as Layer | undefined;
  if (!L) { L = env.canvas(Math.round(W * env.scale), Math.round(H * env.scale)); buildCover(L, env, v); caption(L.ctx, env, { box: "#f2d23a", ink: "#1a1018", font: SANS, y0: 120, border: "#1a1018" }); env.cache.set(key, L); }
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
} });
export const BABY_LOOKS: Look[] = [look("alive", "alive", "Viego roi vivant, baby chibi"), look("ruined", "ruined", "Viego Roi Déchu, baby chibi")];
