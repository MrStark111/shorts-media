// COVER KIT · the series hand (LoL lore, "baby" chibi covers) for any scene, not only the Viego board.
// A scene gives regions painted with an id (up to 1023: id % 32 in red, id / 32 in green), a palette
// (lit/shade flat per region, a cel cut on its tone), then its own line work and glow. The kit paints
// the soft cel colour and the heavy ink contour that thickens on the shadow side (viegoBabyLooks.ts).
import type { Ctx, Env, Layer } from "./core";
import { fractal } from "./core";
import { hex, clamp } from "./scratchKit";

export const W = 1080, H = 1920;
export type CReg = { lit: string; shade: string; cut?: number; tone: (x: number, y: number) => number; grain?: number; line?: string };
export type Scene = {
  key: string; seed?: number; regs: Record<number, CReg>;
  paint: (g: Ctx, R: (id: number) => string) => void;
  details?: (c: Ctx) => void; glow?: (c: Ctx) => void;
  noLine?: number[];            // regions drawn without a contour (sky, background)
  lineW?: number;               // contour scale (1 = the Viego board)
};
export const idCol = (id: number) => `rgb(${(id % 32) * 8},${Math.floor(id / 32) * 8},0)`;
const mixc = (a: number[], b: number[], t: number) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t);
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export const renderScene = (L: Layer, env: Env, sc: Scene) => {
  const k = env.scale, w = L.canvas.width, h = L.canvas.height, c = L.ctx;
  // ids at full size
  const I = env.canvas(w, h), g = I.ctx; g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = idCol(1); g.fillRect(0, 0, W, H); sc.paint(g, idCol); g.setTransform(1, 0, 0, 1, 0, 0);
  const src = g.getImageData(0, 0, w, h).data, ids = new Uint16Array(w * h);
  for (let i = 0; i < w * h; i++) { const r = src[i * 4], gg = src[i * 4 + 1], a = Math.round(r / 8), b = Math.round(gg / 8), id = a + 32 * b; ids[i] = Math.abs(r - a * 8) <= 1 && Math.abs(gg - b * 8) <= 1 && sc.regs[id] ? id : i ? ids[i - 1] : 1; }
  // tone at half size, per region, with a slow grain
  const tw = Math.ceil(w / 2), th = Math.ceil(h / 2), tone = new Float32Array(tw * th), seed = sc.seed ?? 1;
  for (let j = 0; j < th; j++) for (let i = 0; i < tw; i++) { const id = ids[Math.min(h - 1, j * 2) * w + Math.min(w - 1, i * 2)], r = sc.regs[id], x = (i * 2) / k, y = (j * 2) / k; tone[j * tw + i] = r.tone(x, y) + (fractal(seed * 13 + 5, x, y, 0.012, 0.012, 3) - 0.5) * (r.grain ?? 0.06) * 2; }
  const cols: Record<number, number[][]> = {}, lines: Record<number, number[]> = {};
  Object.entries(sc.regs).forEach(([id, r]) => { cols[+id] = [hex(r.lit), hex(r.shade)]; lines[+id] = hex(r.line ?? "#16101a"); });
  const noLine = new Set(sc.noLine ?? [1]), lw = sc.lineW ?? 1, im = c.createImageData(w, h), d = im.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, id = ids[i], rg = sc.regs[id], t = tone[(y >> 1) * tw + (x >> 1)], cut = rg.cut ?? 0.5, bg = noLine.has(id);
    let col = bg ? mixc(cols[id][1], cols[id][0], clamp((t - 0.1) / 0.8)) : mixc(cols[id][1], cols[id][0], ss(cut - 0.05, cut + 0.05, t));
    if (!bg) col = mixc(col, [255, 255, 255], 0.22 * ss(cut + 0.24, cut + 0.3, t));
    const grain = 0.97 + 0.03 * (fractal(17, x / k, y / k, 0.02, 0.02, 2) * 2 - 0.5);
    let line = false;
    if (!bg) { const r = Math.max(1, Math.round((3 + 4 * (1 - clamp(t))) * k * lw)); for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue; const o = ids[yy * w + xx]; if (o !== id && !(noLine.has(o) && false)) { line = true; break; } } }
    const p = i * 4; if (line) { const lc = lines[id]; d[p] = lc[0]; d[p + 1] = lc[1]; d[p + 2] = lc[2]; } else { d[p] = col[0] * grain; d[p + 1] = col[1] * grain; d[p + 2] = col[2] * grain; } d[p + 3] = 255;
  }
  c.putImageData(im, 0, 0); c.save(); c.setTransform(k, 0, 0, k, 0, 0); sc.details?.(c); sc.glow?.(c); c.restore();
};
export const sceneLayer = (env: Env, sc: Scene): Layer => {
  const key = `cover:${sc.key}:${env.scale}`; let L = env.cache.get(key) as Layer | undefined; if (L) return L;
  L = env.canvas(Math.round(W * env.scale), Math.round(H * env.scale)); renderScene(L, env, sc); env.cache.set(key, L); return L;
};
