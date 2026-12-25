// THE LEGION · four candidate hands for the series, all reading ONE scene (legionScene.ts).
// A hand is a way of making marks, not a palette: each look below names its medium, its edge
// and the order its marks go down, and none of them shares a mark-maker with another.
import type { Ctx, Env, Layer, P } from "./core";
import { Gfx, fractal, rng, sample } from "./core";
import { registerFaces } from "./launchLook";
import lora from "../../assets/fonts/Lora-Bold.ttf";
import inst from "../../assets/fonts/InstrumentSans-Bold.ttf";
import { newTone, plateLayer, screenDots, toneAt as kitTone, newsprint } from "./halftoneKit";
import * as S from "./legionScene";

registerFaces([{ family: "Lora", file: lora }, { family: "Instrument Sans", file: inst }]);
const SERIF = (px: number) => `700 ${px}px "Lora", Georgia, serif`;
const SANS = (px: number) => `700 ${px}px "Instrument Sans", Helvetica, Arial, sans-serif`;

export type Look = { id: string; name: string; draw: (ctx: Ctx, local: number, env: Env) => void };
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const path = (c: Ctx, pts: P[], close = true) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); };
const cached = (env: Env, key: string, build: (L: Layer) => void): Layer => {
  let L = env.cache.get(key) as Layer | undefined; if (L) return L;
  L = env.canvas(Math.round(S.W * env.scale), Math.round(S.H * env.scale)); build(L); env.cache.set(key, L); return L;
};
// draw background marks on their own sheet, then lift them wherever the figure stands in front
const FIG = new Set<number>([S.R.hood, S.R.hoodIn, S.R.jacket, S.R.hoodie, S.R.mask, S.R.ink, S.R.eye, S.R.blood, S.R.sleeve, S.R.skin, S.R.blade, S.R.guard]);
const HAND = new Set<number>([S.R.skin, S.R.guard, S.R.blade, S.R.blood]);
const behind = (env: Env, c: Ctx, fn: (g: Ctx) => void, mask: Set<number> = FIG) => {
  const k = env.scale, F = S.fieldOf(env), Lb = env.canvas(Math.round(S.W * k), Math.round(S.H * k)), g = Lb.ctx; g.setTransform(k, 0, 0, k, 0, 0); g.lineCap = "round"; g.lineJoin = "round"; fn(g);
  g.setTransform(1, 0, 0, 1, 0, 0); const im = g.getImageData(0, 0, Lb.canvas.width, Lb.canvas.height), d = im.data, w = Lb.canvas.width;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] && mask.has(S.idAt(F, ((i / 4) % w) / k, Math.floor(i / 4 / w) / k))) d[i + 3] = 0;
  g.putImageData(im, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(Lb.canvas as CanvasImageSource, 0, 0); c.restore();
};
// the hook, the same words in every hand: lore-true (one evening, four of them, one knife)
const HOOK = ["4 ADOS.", "1 COUTEAU.", "1 NUIT."];
const T = S.R;

// direction of the form at a point: the way a knife, a marker or a stick of charcoal would follow it
const flowAt = (id: number, x: number, y: number): number => {
  if (id === T.mask || id === T.blood) { const nx = (x - S.MASK_C[0]) / 176, ny = (y - S.MASK_C[1]) / 250; return Math.atan(nx * (0.35 + ny) * 1.1) - 0.1; } // cross-contour latitudes round the egg
  if (id === T.hood || id === T.hoodIn) { const dx = x - S.MASK_C[0], dy = (y - S.MASK_C[1]) * 0.8; return Math.atan2(dy, dx) + Math.PI / 2; }
  if (id === T.tree || id === T.treeFar) return Math.PI / 2;
  if (id === T.blade) return -1.43;
  if (id === T.skin) return 0.05;
  if (id === T.jacket || id === T.sleeve) return x < S.MASK_C[0] ? 1.15 : 2.0;
  if (id === T.hoodie) return Math.PI / 2 - 0.05;
  if (id === T.ridge || id === T.ridgeFar) return -0.35 + 0.2 * Math.sin(x * 0.01);
  return 0.04 * Math.sin(y * 0.01) + (fractal(41, x, y, 0.003, 0.003, 2) - 0.5) * 0.5; // fog, snow: drifting horizontals
};

// ======================================================================= 1 · SCRATCHBOARD
// MEDIUM: white clay under black India ink; every mark is ink scraped away with a nib or a blade,
// so the picture is found by removing the dark. EDGE: a clean cut that bites wide and lifts thin.
// ORDER: rims where the moon catches, then a sparse direction layer, then mids, the crossing set,
// the lights until they close up, the mask's brightest plane scraped flat; marker lines on the
// mask, eye holes and blood are simply never cut. Lettering: cut in horizontal strokes.
// rec: an optional second surface on which every cut is also filled with the FRAME it is made on
// (grey level = frame), so a film can reveal the board cut by cut in the order the hand made it.
export const buildScratch = (c: Ctx, env: Env, words: boolean, rec?: Ctx) => {
  {
    const F = S.fieldOf(env), k = env.scale; c.setTransform(k, 0, 0, k, 0, 0); if (rec) { rec.setTransform(k, 0, 0, k, 0, 0); rec.fillStyle = "#fff"; rec.fillRect(0, 0, S.W, S.H); }
    let T0 = 0, T1 = 0, PI0 = 0; const MOUTH: P = [594, 900];
    // the mask is cut first, from the grin outward, all of it inside the first second (frames 0..27,
    // later passes a few frames later); then the rest of the board, the figure before the far fog
    const when = (x: number, y: number) => { const id = S.idAt(F, x, y), n = (fractal(91, x, y, 0.01, 0.01, 2) - 0.5) * 0.25; let v: number;
      if (id === T.mask) v = (PI0 - 1) * 2 + 12 * clamp(Math.hypot(x - MOUTH[0], (y - MOUTH[1]) * 0.8) / 230 + n * 0.4);
      else v = T0 + (T1 - T0) * clamp(Math.hypot(x - S.MASK_C[0], (y - S.MASK_C[1]) * 0.62) / 980 + n);
      v = Math.round(v); return `rgb(${v},${v},${v})`; };
    c.fillStyle = "#0b0a09"; c.fillRect(0, 0, S.W, S.H); c.fillStyle = "#ece6d9";
    const r = rng(77), keep = (id: number) => id !== T.ink && id !== T.eye;
    const cut = (x: number, y: number, a: number, len: number, w: number, th: number) => {
      const id0 = S.idAt(F, x, y), pts: P[] = [[x, y]]; let px = x, py = y, ang = a;
      for (let s = 0; s < len; s += 3) { px += Math.cos(ang) * 3; py += Math.sin(ang) * 3; if (S.idAt(F, px, py) !== id0 || S.toneAt(F, px, py) < th) break; pts.push([px, py]); let tg = flowAt(id0, px, py) + (a - flowAt(id0, x, y)); while (tg - ang > Math.PI / 2) tg -= Math.PI; while (tg - ang < -Math.PI / 2) tg += Math.PI; ang = 0.7 * ang + 0.3 * tg; }
      if (pts.length < 2) return; const n = pts.length, Lft: P[] = [], Rgt: P[] = [];
      pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, t = i / (n - 1), ww = (w * Math.sqrt(clamp(t / 0.15 + 0.05)) * Math.pow(clamp((1 - t) / 0.8 + 0.02), 0.8)) / 2; Lft.push([p[0] - (dy / l) * ww, p[1] + (dx / l) * ww]); Rgt.push([p[0] + (dy / l) * ww, p[1] - (dx / l) * ww]); });
      const poly = [...Lft, ...Rgt.reverse()]; path(c, poly); c.fill(); if (rec) { rec.fillStyle = when(x, y); path(rec, poly); rec.fill(); }
    };
    const pass = (gap: number, th: number, len: number, w: number, dAng: number, alpha: number, t0 = 0, t1 = 0) => {
      c.globalAlpha = alpha; T0 = t0; T1 = t1; PI0++;
      for (let y = 0; y < S.H; y += gap) for (let x = 0; x < S.W; x += gap) {
        const jx = x + (r() - 0.5) * gap, jy = y + (r() - 0.5) * gap, id = S.idAt(F, jx, jy); if (!keep(id) || id === T.blood) continue; { const m = words ? Math.min(760 - jx, jy - 110, 540 - jy) : -1; if (m > 0 && r() < 0.985 * clamp(m / 70 + (fractal(61, jx, jy, 0.02, 0.02, 2) - 0.5))) continue; } // the artist leaves the sky uncut where the words go
        const t = S.toneAt(F, jx, jy); if (t < th) continue;
        cut(jx, jy, flowAt(id, jx, jy) + dAng + (r() - 0.5) * 0.12, len * (0.6 + r() * 0.8), w * (0.7 + r() * 0.6), th);
      }
    };
    // the frame windows are the film's reveal schedule (legionFilm.ts CUES.reveal); the still ignores them
    pass(13, 0.14, 26, 1.6, 0, 0.9, 18, 60);       // direction layer: sparse, sets the grain everywhere light reaches
    pass(8, 0.3, 30, 1.9, 0, 0.95, 26, 74);       // mids
    pass(8, 0.44, 24, 1.7, 0.95, 0.9, 40, 86);   // the crossing set
    pass(5, 0.6, 30, 2.3, 0, 1, 52, 96);         // lights close up
    pass(3.5, 0.78, 34, 2.8, 0.4, 1, 62, 104);   // brightest: scraped nearly flat
    // rims: the moonlit edge of the hood, the mask's left cheek, the blade's spine
    c.globalAlpha = 1; c.strokeStyle = "#ece6d9"; c.lineCap = "round";
    if (rec) { rec.lineCap = "round"; }
    const rim = (pts: P[], w: number, from: number, to: number) => { const n = pts.length, i0 = Math.floor(n * from), i1 = Math.floor(n * to) - 1; c.lineWidth = w; for (let i = i0; i < i1; i += 2) { const seg: [P, P] = [pts[i], pts[i + 2 < n ? i + 2 : n - 1]]; c.beginPath(); c.moveTo(...seg[0]); c.lineTo(...seg[1]); c.stroke(); if (rec) { const v = Math.round(((i - i0) / Math.max(1, i1 - i0)) * 14) + (pts === S.hood ? 30 : 0); rec.strokeStyle = `rgb(${v},${v},${v})`; rec.lineWidth = w + 1; rec.beginPath(); rec.moveTo(...seg[0]); rec.lineTo(...seg[1]); rec.stroke(); } } };
    rim(S.mask, 3, 0.47, 0.78); rim(S.hood, 2.4, 0.18, 0.42);
    c.lineWidth = 2.2; path(c, S.bladeSpine, false); c.stroke(); if (rec) { rec.strokeStyle = "rgb(60,60,60)"; rec.lineWidth = 3.2; path(rec, S.bladeSpine, false); rec.stroke(); }
    // DETAIL CUTS: the construction a knife line has to state, since the leather is too dark to hatch:
    // collar and lapel edges, the zip, shoulder seams, sleeve folds, the drawstrings; each finger of
    // the fist, the knuckle creases, the thumb; the guard and pommel; the blade's cutting edge.
    const det = (pts: P[], w0: number, t: number, close = false) => { const w = w0 * 1.35; c.lineWidth = w; path(c, pts, close); c.stroke(); if (rec) { rec.strokeStyle = `rgb(${t},${t},${t})`; rec.lineWidth = w + 1.5; path(rec, pts, close); rec.stroke(); } };
    c.globalAlpha = 0.95;
    det(S.collarL, 2.4, 44, true); det(S.collarR, 2, 46, true); det(S.lapelL, 2.6, 48); det(S.lapelR, 1.8, 50); S.seams.forEach((sm, i) => det(sm, 1.6, 52 + i));
    S.strings.forEach((st, i) => det(st, 2.2, 54 + i)); det(S.jacket.slice(1, 5), 2, 50); det(S.jacket.slice(8, -1), 1.4, 52);
    { const zr = rng(5); [S.lapelL, S.lapelR].forEach((lp, side) => { const sp = lp.slice(0, 4); for (let i = 0; i < sp.length - 1; i++) { const a = sp[i], b = sp[i + 1], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / 11); for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t + (side ? -7 : 7), y = a[1] + (b[1] - a[1]) * t; det([[x - 4, y], [x + 4 + zr() * 2, y + 1]], 1.4, 56); } } }); }
    [[[150, 1600], [200, 1640], [240, 1700]], [[170, 1520], [220, 1550]], [[930, 1500], [980, 1560]], [[950, 1640], [1000, 1700], [1030, 1760]]].forEach((fl, i) => det(fl as P[], 1.6, 58 + i));
    det(S.sleeve.slice(0, 7), 2.4, 42); det([[300, 1500], [340, 1520], [380, 1510]], 1.6, 44); det([[270, 1640], [320, 1660], [352, 1650]], 1.6, 45);
    S.fingers.forEach((fg, i) => det(fg, 2, 34 + i, true)); det(S.thumb, 2.4, 33, true); S.knuckles.forEach((kn, i) => det(kn, 1.6, 38 + i));
    det(S.hood.slice(10).concat([S.hood[0]]), 2.2, 40); // where the hood falls onto the shoulders
    det(S.guard, 2, 31, true); det(S.pommel, 2, 32, true); c.globalAlpha = 1;
    det([[382, 1200], [388, 1094], [394, 984], [390, 910], [374, 862]], 2.6, 30); // the cutting edge, a bright line of clay
    // lettering: each letter cut out of the ink in short horizontal strokes
    if (words) drawHook(env, c, (tc) => { tc.fillStyle = "#000"; }, (L2) => { const g = L2.ctx; g.globalCompositeOperation = "source-in"; g.fillStyle = "#ece6d9"; g.beginPath(); for (let y = 120; y < 560; y += 4.2) g.rect(0, y + Math.sin(y) * 0.6, S.W, 2.7); g.fill(); }, SERIF);
  }
};
const scratch = (ctx: Ctx, _f: number, env: Env, words = true) => {
  const L = cached(env, `legion:scratch:${words}`, (L) => buildScratch(L.ctx, env, words));
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
};

// shared: set the hook in a temporary layer (so a hand can fill the letters its own way), then composite
const drawHook = (env: Env, c: Ctx, prep: (c: Ctx) => void, fillLetters: (L: Layer) => void, font: (px: number) => string, o: { x?: number; y?: number; px?: number; lead?: number; align?: CanvasTextAlign } = {}) => {
  const k = env.scale, L = env.canvas(Math.round(S.W * k), Math.round(S.H * k)), g = L.ctx, { x = 84, y = 250, px = 104, lead = 1.06, align = "left" } = o;
  g.setTransform(k, 0, 0, k, 0, 0); prep(g); g.font = font(px); g.textAlign = align; g.textBaseline = "alphabetic";
  HOOK.forEach((s, i) => g.fillText(s, x, y + i * px * lead));
  g.setTransform(k, 0, 0, k, 0, 0); fillLetters(L);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(L.canvas as CanvasImageSource, 0, 0); c.restore();
};

// ======================================================================= 2 · NEWSPRINT HALFTONE (the town paper)
// MEDIUM: web-offset newspaper: the photograph screened into an AM halftone, black at 45 degrees
// plus ONE spot red at 15 degrees, oil ink gaining into groundwood newsprint. MARKS: dots only in
// the picture; the type is solid letterpress-black. The page is Ormond's local paper the morning
// after: lore says the town turned when a body was found up Mount Ormond and four teens were gone.
// (The paper's name is invented for the film; nothing in the lore names one.)
const news = (ctx: Ctx, _f: number, env: Env) => {
  const L = cached(env, "legion:news", (L) => {
    const c = L.ctx, k = env.scale, F = S.fieldOf(env);
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(newsprint(env, "legion:paper").canvas as CanvasImageSource, 0, 0);
    const b = { x0: 46, y0: 560, x1: 1034, y1: 1874 }, w = 540, h = 960, tn = newTone(w, h, S.W, S.H);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = i * 2 + 1, y = j * 2 + 1, t = S.toneAt(F, x, y), red = S.redAt(F, x, y); tn.k[j * w + i] = clamp(Math.pow(1 - t, 1.15) * (red > 0.5 ? 0.35 : 1) - 0.02); tn.s[j * w + i] = red > 0.5 ? 0.95 : red * 0.5; }
    const inside = (x: number, y: number) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
    const kd = screenDots(b, 6.2, 45, (x, y) => (inside(x, y) ? kitTone(tn, tn.k, x, y) : 0), 0.4), sd = screenDots(b, 6.2, 15, (x, y) => (inside(x, y) ? kitTone(tn, tn.s, x, y) : 0), 0.3, 0.0016);
    const sp = plateLayer(env, "legion:splate", sd, "#c8282a", 0.8, 11), kp = plateLayer(env, "legion:kplate", kd, "#1d1a17", 0.9, 7);
    c.save(); c.globalCompositeOperation = "multiply"; c.drawImage(sp.canvas as CanvasImageSource, Math.round(1.4 * k), Math.round(1.8 * k)); c.drawImage(kp.canvas as CanvasImageSource, 0, 0); c.restore();
    // the page furniture, in solid black type with a hair of ink spread
    c.setTransform(k, 0, 0, k, 0, 0);
    const ink = (fn: () => void) => { c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "#1d1a17"; c.globalAlpha = 0.25; c.translate(0.8, 0.6); fn(); c.restore(); c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "#1d1a17"; fn(); c.restore(); };
    ink(() => { c.font = SERIF(66); c.textAlign = "center"; c.fillText("L'ÉCHO D'ORMOND", 540, 158); });
    ink(() => { c.fillRect(46, 182, 988, 5); c.fillRect(46, 192, 988, 1.6); c.font = SANS(22); c.textAlign = "left"; c.fillText("ORMOND, ALBERTA", 46, 226); c.textAlign = "right"; c.fillText("ÉDITION DU MATIN", 1034, 226); c.fillRect(46, 242, 988, 1.6); });
    ink(() => { c.font = SERIF(104); c.textAlign = "left"; c.fillText("4 ADOS", 46, 360); c.fillText("DISPARUS", 46, 466); });
    c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "#c8282a"; c.font = SANS(30); c.fillText("UN CORPS RETROUVÉ SUR LE MONT ORMOND", 48, 520); c.restore();
    ink(() => { c.font = SANS(17); c.fillText("PHOTO D'ARCHIVES", 46, 1900); });
    c.strokeStyle = "#1d1a17"; c.lineWidth = 1.4; c.strokeRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0);
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
};

// ======================================================================= 3 · MARKER COMIC
// MEDIUM: alcohol markers on bleed-proof paper: each fill laid in streaks that overlap darker, a
// hard-edged second pass for the shadow side (cel), then one heavy brush-pen contour that thickens
// on the side away from the light, spot blacks, a narrative caption box. ORDER: light fills,
// shadow pass, blacks, contour, blood in red marker last, the caption.
const PAL: Record<number, [string, string]> = {
  [T.fog]: ["#9fb0bd", "#7c8e9c"], [T.ridgeFar]: ["#8c9daa", "#76889a"], [T.ridge]: ["#6c7f8f", "#55687a"], [T.treeFar]: ["#5f6f7d", "#4f5f6e"], [T.tree]: ["#26303a", "#1b232b"],
  [T.lodge]: ["#3a3f47", "#2a2e35"], [T.snow]: ["#cdd7df", "#a9b8c4"], [T.hood]: ["#3b3d44", "#24262b"], [T.hoodIn]: ["#121316", "#0d0e10"], [T.jacket]: ["#9097a4", "#636874"],
  [T.hoodie]: ["#80838b", "#5d6068"], [T.mask]: ["#f4f0e6", "#b9b4aa"], [T.ink]: ["#3b1212", "#2a0d0d"], [T.eye]: ["#0a0a0a", "#0a0a0a"], [T.blood]: ["#c0141c", "#8e0e14"],
  [T.sleeve]: ["#9097a4", "#636874"], [T.skin]: ["#e0b090", "#b07a5e"], [T.blade]: ["#a9b8c3", "#6f7e89"], [T.guard]: ["#4a4038", "#2e2722"],
};
const CUTOFF: Record<number, number> = { [T.mask]: 0.6, [T.skin]: 0.46, [T.blade]: 0.7, [T.hood]: 0.24, [T.jacket]: 0.17, [T.sleeve]: 0.22, [T.hoodie]: 0.22, [T.fog]: 0.55, [T.snow]: 0.6, [T.ridge]: 0.4, [T.ridgeFar]: 0.55 };
const hex = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const comic = (ctx: Ctx, f: number, env: Env) => {
  const L = cached(env, "legion:comic", (L) => {
    const c = L.ctx, k = env.scale, F = S.fieldOf(env), DW = Math.round(S.W * k), DH = Math.round(S.H * k), img = c.createImageData(DW, DH), d = img.data;
    const cols: Record<number, number[][]> = {}; Object.entries(PAL).forEach(([id, [a, b]]) => (cols[+id] = [hex(a), hex(b)]));
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      const lx = x / k, ly = y / k, id = S.idAt(F, lx, ly), t = S.toneAt(F, lx, ly), pc = cols[id] ?? cols[T.fog], cut = CUTOFF[id] ?? 0.5;
      // the marker's streaks: overlaps of a chisel nib laid along the form read as slightly darker bands
      let a = flowAt(id, lx, ly), u = lx * Math.cos(a + Math.PI / 2) + ly * Math.sin(a + Math.PI / 2); let streak = 0.975 + 0.025 * Math.sign(Math.sin(u * 0.09 + fractal(3, lx, ly, 0.004, 0.004, 2) * 3)) + 0.03 * (fractal(8, lx, ly, 0.004, 0.004, 2) - 0.5);
      const col = t >= cut ? pc[0] : pc[1], i = (y * DW + x) * 4; if (id === T.mask || id === T.skin || id === T.blade || id === T.ink || id === T.blood) streak = 1; d[i] = col[0] * streak; d[i + 1] = col[1] * streak; d[i + 2] = col[2] * streak; d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    // brush-pen contour: one even line, then a heavier pass offset down-right (away from the moon)
    const INK = "#141110"; c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = INK;
    const line = (pts: P[], w: number, close = false) => { c.lineWidth = w; path(c, pts, close); c.stroke(); c.save(); c.translate(w * 0.28, w * 0.32); c.lineWidth = w * 0.7; path(c, pts, close); c.stroke(); c.restore(); };
    behind(env, c, (g) => { g.strokeStyle = INK; const ln = (pts: P[], w: number, close = false) => { g.lineWidth = w; path(g, pts, close); g.stroke(); };
      S.trees.forEach((t) => { if (t.depth > 0.4) return; const { trunk, branches } = S.treePts(t); ln(trunk, 2.6); branches.forEach((b) => ln(b, 1.7)); });
      ln(S.lodgeShape(), 2.8, true); ln(S.ridge, 2.6); });
    c.setTransform(k, 0, 0, k, 0, 0);
    line(S.jacket.slice(1, -1), 8); line(S.collarL, 5, true); line(S.collarR, 5, true); line(S.lapelL, 5.5); line(S.lapelR, 6.5); S.strings.forEach((s) => line(s, 3)); S.seams.forEach((s) => line(s, 3));
    line(S.hood, 9, true); line(S.hoodOpen, 6, true); line(S.mask, 6.5, true); line(S.sleeve.slice(0, 7), 7.5);
    line(S.blade, 5, true); line(S.bladeSpine, 2); line(S.guard, 4.5, true); line(S.pommel, 4, true);
    S.fingers.forEach((fg) => line(fg, 4, true)); line(S.thumb, 5, true); S.knuckles.forEach((kn) => line(kn, 2.4));
    { const r = rng(9); c.lineWidth = 2.2; for (let i = 0; i < 46; i++) { const x = 760 + r() * 280, y = 1300 + r() * 560; if (S.idAt(F, x, y) !== T.jacket || S.idAt(F, x + 30, y - 52) !== T.jacket) continue; path(c, [[x, y], [x + 30, y - 52]], false); c.stroke(); } }
    // eyes in solid black, the marker drawing on the mask in dark red, blood last
    c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round";
    c.fillStyle = "#050505"; [S.eyeL, S.eyeR].forEach((e) => { c.beginPath(); c.ellipse(e[0], e[1], S.EYE_RX, S.EYE_RY + 2, -0.1, 0, TAU); c.fill(); });
    // caption box, top left: yellowed card, black border, hand-lettered capitals
    c.fillStyle = "#f3e7b8"; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.rect(64, 150, 600, 330); c.fill(); c.stroke();
    c.fillStyle = INK; c.font = SANS(84); HOOK.forEach((s, i) => c.fillText(s, 96, 246 + i * 94));
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
};

// ======================================================================= 4 · CHARCOAL + ONE RED CONTE
// MEDIUM: vine and compressed charcoal on heavy toothed rag paper, stumped into the fog, lifted
// with a kneaded eraser, redrawn over its own residue; a single stick of red conte for blood.
// ORDER: a flat stumped tone everywhere (the fog is the paper showing through), the darks laid in
// diagonal strokes that skip the tooth, eraser lifts for the moonlit mask and the drifting fog,
// compressed-charcoal contours redrawn twice, the marker drawing on the mask in hard charcoal,
// the red conte for the blood, the hook lettered in the same stick.
const charcoal = (ctx: Ctx, f: number, env: Env) => {
  const L = cached(env, "legion:charcoal", (L) => {
    const c = L.ctx, k = env.scale, F = S.fieldOf(env), DW = Math.round(S.W * k), DH = Math.round(S.H * k), img = c.createImageData(DW, DH), d = img.data;
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      const lx = x / k, ly = y / k, t = S.toneAt(F, lx, ly), tooth = fractal(31, lx, ly, 0.9, 0.9, 2), smear = fractal(33, lx, ly, 0.006, 0.012, 3);
      const dark = clamp(Math.pow(1 - t, 1.2) * (0.86 + 0.28 * (smear - 0.5)) * (0.72 + 0.5 * tooth) - 0.04 * (tooth > 0.62 ? 1 : 0)), i = (y * DW + x) * 4;
      const pr = 232 - dark * 214, pg = 226 - dark * 212, pb = 214 - dark * 204; d[i] = pr; d[i + 1] = pg; d[i + 2] = pb; d[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
    const g = new Gfx(c, env, f, { nib: 1.3, taper: 1, pressure: 1, retrace: true, wobble: 1.4, rough: 1.6 }), CH = "#191614", r = rng(55);
    // diagonal strokes in the darks: the stick dragged, skipping the tooth
    g.group("ink", () => { for (let i = 0; i < 1400; i++) { const x = r() * S.W, y = 520 + r() * 1400, t = S.toneAt(F, x, y), id = S.idAt(F, x, y); if (t > 0.3 || !(id === T.jacket || id === T.hood || id === T.sleeve || id === T.tree || id === T.lodge || id === T.hoodIn)) continue; const a = -1.0 + (r() - 0.5) * 0.3, l = 30 + r() * 60; g.pen([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], { w: 2.2, color: CH, seed: 100 + i, opacity: 0.4, wobble: 0.6 }); } });
    // kneaded-eraser lifts: horizontal drifts in the fog, the lit plane of the mask
    c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = "screen"; c.lineCap = "round";
    for (let i = 0; i < 9; i++) { const y = 560 + r() * 620, x = r() * S.W, rx = 160 + r() * 260, ry = 30 + r() * 40, gr = c.createRadialGradient(0, 0, 0, 0, 0, 1); gr.addColorStop(0, "rgba(90,88,82,0.5)"); gr.addColorStop(1, "rgba(90,88,82,0)"); c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
    c.restore();
    g.group("ink", () => {
      g.pen(S.hood, { w: 5, color: CH, closed: true, seed: 200 }); g.pen(S.hoodOpen, { w: 3.6, color: CH, closed: true, seed: 201 }); g.pen(S.mask, { w: 3.4, color: CH, closed: true, seed: 202 });
      g.pen(S.jacket.slice(1, -1), { w: 4.4, color: CH, seed: 203 }); g.pen(S.lapelL, { w: 3.4, color: CH, seed: 204 }); g.pen(S.lapelR, { w: 3.8, color: CH, seed: 205 }); g.pen(S.collarL, { w: 3, color: CH, closed: true, seed: 206 }); g.pen(S.collarR, { w: 3, color: CH, closed: true, seed: 207 });
      g.pen(S.blade, { w: 3, color: CH, closed: true, seed: 208 }); g.pen(S.guard, { w: 3, color: CH, closed: true, seed: 209 }); g.pen(S.thumb, { w: 3, color: CH, closed: true, seed: 210 }); S.fingers.forEach((fg, i) => g.pen(fg, { w: 2.6, color: CH, closed: true, seed: 211 + i }));
      g.pen(S.ring, { w: 3.4, color: CH, seed: 220 }); S.slash.forEach((s, i) => g.pen(s, { w: i ? 2.2 : 3.6, color: CH, seed: 221 + i })); g.pen(S.grinUpper, { w: 3.2, color: CH, seed: 224 }); g.pen(S.grinLower, { w: 3.6, color: CH, seed: 225 }); S.teeth.forEach((t, i) => g.pen(t, { w: 2.6, color: CH, seed: 226 + i }));
      S.trees.forEach((t) => { if (t.depth > 0.4) return; g.pen(S.treePts(t).trunk, { w: 2.4, color: CH, seed: t.seed, opacity: 0.7 }); });
    });
    c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#0b0a09"; [S.eyeL, S.eyeR].forEach((e) => { c.beginPath(); c.ellipse(e[0], e[1], S.EYE_RX - 1, S.EYE_RY + 1, -0.1, 0, TAU); c.fill(); }); c.restore();
    // red conte: blood, dabbed and dragged
    g.group("ink", () => { const RED = "#9e1b1b"; S.maskBlood.drops.forEach((dp, i) => g.pen([dp.c, [dp.c[0] + dp.r * 0.6, dp.c[1] + dp.r * 0.9]], { w: dp.r * 1.6, color: RED, seed: 300 + i, opacity: 0.85 })); S.bladeBlood.forEach((dp, i) => g.pen([dp.c, [dp.c[0], dp.c[1] + dp.r * 1.4]], { w: dp.r * 1.4, color: RED, seed: 400 + i, opacity: 0.85 })); S.bladeRun.forEach((s, i) => g.pen(s, { w: 3, color: RED, seed: 450 + i })); g.pen(S.maskBlood.run, { w: 3, color: RED, seed: 460 }); });
    // the hook, lettered with the stick: letters filled with tooth-broken charcoal
    drawHook(env, c, () => {}, (L2) => { const g2 = L2.ctx, kk = env.scale; g2.setTransform(1, 0, 0, 1, 0, 0); const id = g2.getImageData(0, 0, L2.canvas.width, Math.round(560 * kk)), dd = id.data; for (let i = 0; i < dd.length; i += 4) { if (!dd[i + 3]) continue; const px = (i / 4) % L2.canvas.width, py = Math.floor(i / 4 / L2.canvas.width), tooth = fractal(31, px / kk, py / kk, 0.9, 0.9, 2); dd[i] = 25; dd[i + 1] = 22; dd[i + 2] = 20; dd[i + 3] = dd[i + 3] * clamp(0.55 + tooth * 0.6); } g2.putImageData(id, 0, 0); }, SERIF, { x: 70, y: 230, px: 100 });
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
};


// ======================================================================= 5 · COLOURED SCRATCHBOARD (A + C)
// MEDIUM: the scratchboard of look 1, then tinted the way scratchboard artists colour a finished
// board: transparent inks brushed over it, which only show in the cut (white) lines; the uncut ink
// stays black. The inks are the comic's flat palette, one per region, lit/shade by the same cel
// cut. Lettering: the comic's caption box, hand-set capitals.
export const colourBoard = (env: Env, caption: boolean): Layer => cached(env, `legion:colourScratch:${caption}`, (L) => {
    const c = L.ctx, k = env.scale, F = S.fieldOf(env), DW = Math.round(S.W * k), DH = Math.round(S.H * k);
    scratch(c, 0, env, false);
    const ink = env.canvas(DW, DH), img = ink.ctx.createImageData(DW, DH), d = img.data;
    const cols: Record<number, number[][]> = {}; Object.entries(PAL).forEach(([id, [a, b]]) => (cols[+id] = [hex(a), hex(b)]));
    const lift = (v: number) => Math.min(255, v * 1.18 + 18); // inks are transparent: a touch lighter than the marker flats
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) { const lx = x / k, ly = y / k, id = S.idAt(F, lx, ly), t = S.toneAt(F, lx, ly), pc = cols[id] ?? cols[T.fog], col = t >= (CUTOFF[id] ?? 0.5) ? pc[0] : pc[1], i = (y * DW + x) * 4, wet = 0.96 + 0.08 * (fractal(71, lx, ly, 0.012, 0.012, 3) - 0.5); d[i] = lift(col[0]) * wet; d[i + 1] = lift(col[1]) * wet; d[i + 2] = lift(col[2]) * wet; d[i + 3] = 255; }
    ink.ctx.putImageData(img, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "multiply"; c.drawImage(ink.canvas as CanvasImageSource, 0, 0); c.restore();
    // a second scrape after the wash: the construction lines of the jacket go back to bare clay so
    // they read at phone size; the gaps between the fingers are left as ink
    c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round";
    const scr = (pts: P[], w: number, col: string, close = false, g: Ctx = c) => { g.strokeStyle = col; g.lineWidth = w; path(g, close ? pts : sample(pts, false, 6), close); g.stroke(); };
    // the jacket lines go on their own sheet and are lifted wherever the fist and knife sit in front
    behind(env, c, (g) => { const CL = "#d9dee4"; const sm = (pts: P[], close: boolean) => sample(pts, close, 6);
      scr(sm(S.collarL, true), 3, CL, true, g); scr(sm(S.collarR, true), 2.4, CL, true, g); scr(S.lapelL, 3.2, CL, false, g); scr(S.lapelR, 2.4, CL, false, g); S.seams.forEach((s2) => scr(s2, 2.2, CL, false, g)); scr(S.hood.slice(10).concat([S.hood[0]]), 2.6, CL, false, g);
      S.strings.forEach((st) => scr(st, 3, "#e8e6e0", false, g)); scr(S.jacket.slice(1, 5), 2.6, CL, false, g);
      [[[300, 1420], [350, 1480], [392, 1580]], [[880, 1300], [850, 1390], [842, 1470]]].forEach((sh) => scr(sh as P[], 4, "rgba(217,222,228,0.7)", false, g)); }, HAND);
    c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round";
    S.fingers.slice(1).forEach((fg) => scr([[fg[0][0], fg[0][1]], [fg[1][0], fg[1][1]]], 3.2, "#1a1110"));
    S.knuckles.forEach((kn) => { const e = kn[1]; c.fillStyle = "#f1d2b4"; c.beginPath(); c.ellipse(e[0] - 6, e[1] + 6, 7, 5, 0, 0, TAU); c.fill(); });
    scr(S.thumb, 3, "#1a1110", true); c.fillStyle = "#e7bf9b"; path(c, S.thumb); c.fill(); scr(S.thumb, 2.4, "#1a1110", true);
    // red ink brushed straight onto the blood, opaque enough to sit on the black
    c.setTransform(k, 0, 0, k, 0, 0); c.fillStyle = "#b3121a"; c.strokeStyle = "#b3121a"; c.lineCap = "round";
    [...S.maskBlood.drops, ...S.bladeBlood].forEach((dp) => { c.beginPath(); c.ellipse(dp.c[0], dp.c[1], dp.r, dp.r * 1.1, 0, 0, TAU); c.fill(); });
    [S.maskBlood.run, ...S.bladeRun].forEach((rn) => { c.lineWidth = 4; path(c, rn, false); c.stroke(); });
    if (caption) { c.fillStyle = "#f3e7b8"; c.strokeStyle = "#141110"; c.lineWidth = 5; c.beginPath(); c.rect(64, 150, 600, 330); c.fill(); c.stroke();
    c.fillStyle = "#141110"; c.font = SANS(84); HOOK.forEach((s2, i) => c.fillText(s2, 96, 246 + i * 94)); }
});
const colourScratch = (ctx: Ctx, _f: number, env: Env) => { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(colourBoard(env, true).canvas as CanvasImageSource, 0, 0); };
export { PAL, CUTOFF, hex, SANS, SERIF, HOOK, path, flowAt, FIG };

export const LOOKS: Look[] = [
  { id: "scratchboard", name: "Grattage (scratchboard)", draw: scratch },
  { id: "newsprint", name: "Une de journal (similigravure)", draw: news },
  { id: "comic", name: "Comic au marqueur", draw: comic },
  { id: "charcoal", name: "Fusain + conté rouge", draw: charcoal },
  { id: "colourScratch", name: "Grattage mis en couleur (A+C)", draw: colourScratch },
];
