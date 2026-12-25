// THE LEGION · shared scene for the Dead by Daylight lore series (episode: The Legion).
//
// ONE picture, many hands: this file holds only GEOMETRY and LIGHT, never marks. Every look in
// legionLooks.ts reads the same shapes and the same tone field and makes its own marks from them.
//
// SUBJECT & REFERENCE (opened, Dead by Daylight wiki, deadbydaylight.wiki.gg, 2026-12-25):
//  · Frank Morrison, leader of The Legion, default outfit. Mask (KK_Head01): a white plastic
//    face-mask, egg-shaped, narrower at the chin, two small eye holes. On it in dark red-black
//    marker: a wide grin with vertical teeth whose corners climb the cheeks; a ring drawn round
//    his LEFT eye (viewer's right); a ragged vertical slash through his RIGHT eye (viewer's left);
//    blood speckle on the lower half. Body (KK_Body01): dark grey leather jacket, hood up (the hood
//    of a grey hoodie worn under it), studded belt, dirty jeans. Weapon: a hunting knife.
//  · Setting: Mount Ormond, Ormond, Alberta. Abandoned ski resort, a chalet/lodge, dead trees,
//    grey snow, the summit hollowed out by the stopped mining project (wiki, realm lore).
//  · Lore moment for the opening: "All four were digging in the muddy snow to dispose of the body
//    when Frank spotted something moving through the woods. He grabbed his knife ... The Fog
//    thickened around Frank." (official backstory). So: night, snow, fog closing in, knife in hand.
// VIEW: frontal, head turned a few degrees, mask tilted -6 degrees, waist-up crop for 9:16.
// LIGHT: one cold moon, upper left, through fog. The right side of the mask and the jacket fall
//    into dark; the fog behind is the brightest value, so the figure reads as a silhouette with a
//    lit mask.
import type { Env, Layer, P } from "./core";
import { fractal, rng } from "./core";

export const W = 1080, H = 1920;
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ss = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rot = (pts: P[], c: P, deg: number): P[] => { const a = (deg * Math.PI) / 180, co = Math.cos(a), si = Math.sin(a); return pts.map(([x, y]) => [c[0] + (x - c[0]) * co - (y - c[1]) * si, c[1] + (x - c[0]) * si + (y - c[1]) * co]); };

// ---------------------------------------------------------------- the mask
export const MASK_C: P = [592, 790];
const TILT = -6;
const MRX = 176, MRY_TOP = 246, MRY_BOT = 252;
// egg: full width at the brow, the lower half pinched toward the chin
const eggAt = (a: number): P => { const s = Math.sin(a), c = Math.cos(a), rx = s > 0 ? MRX - 38 * Math.pow(s, 1.6) : MRX, ry = s > 0 ? MRY_BOT : MRY_TOP; return [MASK_C[0] + c * rx, MASK_C[1] + s * ry]; };
const onMask = (pts: P[]) => rot(pts, MASK_C, TILT);
export const mask: P[] = onMask(Array.from({ length: 96 }, (_, i) => eggAt((i / 96) * TAU)));
// a point given in the mask's own frame (untilted), so drawings ride the tilt
const m = (x: number, y: number): P => onMask([[x, y]])[0];
export const eyeL: P = m(522, 742), eyeR: P = m(664, 738); // viewer's left / right
export const EYE_RX = 17, EYE_RY = 12;
// marker drawings, as centrelines (each a stroke a hand made, start to end)
export const ring: P[] = onMask(Array.from({ length: 34 }, (_, i) => { const a = -2.3 + (i / 33) * (TAU + 0.7), r = 46 + 7 * Math.sin(a * 2.0 + 0.7) + 5 * (i / 33); return [666 + Math.cos(a) * r * 1.08 + i * 0.25, 736 + Math.sin(a) * r * 0.9] as P; }));
export const slash: P[][] = [
  onMask([[516, 636], [519, 690], [523, 742], [521, 796], [528, 842]]),
  onMask([[532, 660], [534, 704], [536, 744]]),
  onMask([[506, 676], [509, 716], [512, 770]]),
];
// the grin: corners climb the cheeks; teeth hang between two lip lines
const lipU = (t: number): P => [458 + t * 272, 858 + 46 * Math.sin(t * Math.PI) - 26 * (1 - Math.sin(t * Math.PI)) * 0.0 + (t < 0.08 ? (0.08 - t) * -240 : 0) + (t > 0.92 ? (t - 0.92) * -260 : 0)];
const lipD = (t: number): P => [462 + t * 266, 852 + 104 * Math.sin(t * Math.PI) + (t < 0.1 ? (0.1 - t) * -220 : 0) + (t > 0.9 ? (t - 0.9) * -240 : 0)];
export const grinUpper: P[] = onMask(Array.from({ length: 16 }, (_, i) => lipU(i / 15)));
export const grinLower: P[] = onMask(Array.from({ length: 18 }, (_, i) => lipD(i / 17)));
export const teeth: P[][] = Array.from({ length: 8 }, (_, i) => { const t = 0.13 + (i / 7) * 0.74, u = lipU(t), d = lipD(t), j = ((i * 37) % 7) - 3; return onMask([[u[0] + j * 0.6, u[1] + 2], [d[0] - j * 0.8, d[1] - 4]]); });
export const grinMouth: P[] = [...grinUpper, ...[...grinLower].reverse()];
// blood on the mask: a run from the slash, speckle across the chin
export const maskBlood = (() => {
  const r = rng(907), drops: { c: P; r: number }[] = [];
  for (let i = 0; i < 70; i++) { const a = r() * TAU, d = Math.sqrt(r()); const x = 560 + Math.cos(a) * d * 120, y = 940 + Math.sin(a) * d * 70; drops.push({ c: m(x, y), r: 1.2 + r() * r() * 7 }); }
  for (let i = 0; i < 18; i++) { const x = 680 + r() * 70, y = 640 + r() * 120; drops.push({ c: m(x, y), r: 1 + r() * 3.5 }); }
  const run: P[] = onMask([[526, 836], [528, 870], [527, 905], [530, 934]]);
  return { drops, run };
})();

// ---------------------------------------------------------------- the hood and the body
export const hood: P[] = [[318, 1196], [322, 1000], [346, 820], [400, 660], [486, 548], [592, 506], [700, 540], [786, 640], [842, 800], [870, 990], [878, 1196], [760, 1248], [592, 1262], [430, 1248]];
export const hoodOpen: P[] = onMask(Array.from({ length: 64 }, (_, i) => { const a = (i / 64) * TAU, s = Math.sin(a); return [MASK_C[0] + Math.cos(a) * (MRX + 22 - (s > 0 ? 22 * s : 0)), MASK_C[1] - 6 + s * (s > 0 ? MRY_BOT + 26 : MRY_TOP + 22)] as P; }));
export const jacket: P[] = [[60, 1920], [80, 1520], [120, 1350], [200, 1250], [330, 1196], [450, 1236], [592, 1262], [734, 1236], [856, 1196], [980, 1250], [1050, 1350], [1080, 1520], [1080, 1920]];
export const collarL: P[] = [[336, 1190], [262, 1236], [300, 1330], [452, 1296], [470, 1246]];
export const collarR: P[] = [[848, 1190], [922, 1236], [884, 1330], [732, 1296], [714, 1246]];
// the open jacket shows the grey hoodie down the middle
export const hoodie: P[] = [[478, 1250], [592, 1266], [706, 1250], [690, 1500], [676, 1920], [508, 1920], [494, 1500]];
export const lapelL: P[] = [[470, 1246], [430, 1330], [452, 1460], [494, 1600], [508, 1920]];
export const lapelR: P[] = [[714, 1246], [756, 1330], [734, 1460], [690, 1600], [676, 1920]];
export const strings: P[][] = [[[556, 1268], [552, 1340], [548, 1420]], [[630, 1268], [636, 1344], [640, 1410]]];
export const seams: P[][] = [[[200, 1252], [190, 1450], [176, 1760]], [[980, 1252], [992, 1450], [1006, 1760]]];

// ---------------------------------------------------------------- the knife hand (Frank's right, viewer's left)
// a fist seen from the front: four fingers curled round the grip, stacked, each a short horizontal
// band with its knuckle crease; the thumb wraps over the top finger from his side (viewer's left).
export const FIST = { x: 278, y: 1232, w: 132, fh: 34 };
export const fingers: P[][] = Array.from({ length: 4 }, (_, i) => { const { x, y, w, fh } = FIST, y0 = y + i * fh * 0.92, inset = i * 4, wi = w - inset * 2 - (i === 3 ? 10 : 0); return [[x + inset + 6, y0 + 2], [x + inset + wi - 8, y0], [x + inset + wi + 2, y0 + fh * 0.5], [x + inset + wi - 6, y0 + fh], [x + inset + 8, y0 + fh + 2], [x + inset - 2, y0 + fh * 0.5]] as P[]; });
export const fist: P[] = [[272, 1250], [300, 1228], [400, 1226], [420, 1260], [416, 1330], [404, 1372], [350, 1388], [292, 1380], [276, 1330]];
export const knuckles: P[][] = fingers.map((f) => [[f[1][0] - 26, f[1][1] + 6], [f[2][0] - 8, f[2][1]]] as P[]);
export const thumb: P[] = [[262, 1300], [258, 1258], [282, 1232], [338, 1226], [372, 1236], [366, 1258], [320, 1266], [288, 1286]];
export const sleeve: P[] = [[262, 1350], [286, 1390], [350, 1404], [414, 1380], [392, 1560], [330, 1760], [262, 1920], [60, 1920], [130, 1700], [200, 1500]];
export const guard: P[] = [[270, 1230], [418, 1214], [420, 1200], [268, 1214]];
export const pommel: P[] = [[322, 1388], [372, 1386], [378, 1412], [318, 1414]];
// hunting knife, clip point, edge facing the mask
export const blade: P[] = [[314, 1206], [382, 1200], [388, 1094], [394, 984], [390, 910], [374, 862], [358, 886], [340, 952], [324, 1052], [316, 1142]];
export const bladeSpine: P[] = [[316, 1206], [320, 1120], [330, 1030], [344, 950], [360, 892]];
export const bladeBlood = (() => { const r = rng(311), d: { c: P; r: number }[] = []; for (let i = 0; i < 40; i++) { const t = r(); d.push({ c: [372 - t * 30 + (r() - 0.5) * 14, 1180 - t * 260], r: 1.5 + r() * r() * 6 }); } return d; })();
export const bladeRun: P[][] = [[[384, 1040], [386, 1090], [384, 1140]], [[370, 1000], [372, 1050]]];

// ---------------------------------------------------------------- Mount Ormond behind
export const ridge: P[] = [[0, 720], [90, 690], [180, 648], [250, 610], [330, 640], [400, 600], [470, 566], [520, 580], [560, 620], [610, 640], [660, 612], [720, 566], [800, 600], [880, 640], [960, 676], [1080, 700]];
export const ridgeFar: P[] = [[0, 640], [140, 600], [260, 540], [380, 520], [520, 470], [640, 500], [760, 470], [900, 530], [1080, 560]];
// the chalet: an A-frame lodge on the slope, left of Frank, with a lit-less window
export const lodge = { x: 846, y: 1070, w: 168, h: 150 };
export const lodgeShape = (): P[] => { const { x, y, w, h } = lodge; return [[x - 14, y + 4], [x + w * 0.5, y - h], [x + w + 14, y + 4], [x + w, y + 4], [x + w, y + h * 0.5], [x, y + h * 0.5], [x, y + 4]]; };
export const lodgeWindow = (): P[] => { const { x, y, w, h } = lodge; return [[x + w * 0.42, y - h * 0.42], [x + w * 0.58, y - h * 0.42], [x + w * 0.58, y - h * 0.18], [x + w * 0.42, y - h * 0.18]]; };
export type Tree = { x: number; top: number; base: number; w: number; depth: number; seed: number };
export const trees: Tree[] = (() => { const r = rng(88), out: Tree[] = []; const xs = [40, 120, 196, 300, 352, 800, 1050, 1068, 1040, 760, 236, 150, 64]; xs.forEach((x, i) => { const depth = i < 10 ? (i % 3) / 2 : 0.15; out.push({ x: x + (r() - 0.5) * 20, top: 560 + r() * 200 - (1 - depth) * 60, base: 1300 + (1 - depth) * 200, w: 6 + (1 - depth) * 12, depth, seed: i * 13 + 5 }); }); return out.sort((a, b) => b.depth - a.depth); })();
export const treePts = (t: Tree): { trunk: P[]; branches: P[][] } => {
  const r = rng(t.seed), trunk: P[] = []; for (let i = 0; i <= 8; i++) { const v = i / 8; trunk.push([t.x + Math.sin(v * 5 + t.seed) * 6 * v, t.base + (t.top - t.base) * v]); }
  const branches: P[][] = []; for (let i = 0; i < 7; i++) { const v = 0.35 + r() * 0.6, p = trunk[Math.round(v * 8)], side = r() < 0.5 ? -1 : 1, L = (30 + r() * 70) * (1.2 - v); branches.push([p, [p[0] + side * L * 0.5, p[1] - L * 0.35], [p[0] + side * L, p[1] - L * (0.5 + r() * 0.4)]]); }
  return { trunk, branches };
};

// ---------------------------------------------------------------- regions and tone, one field for every hand
export const R = { fog: 1, ridgeFar: 2, ridge: 3, treeFar: 4, tree: 5, lodge: 6, snow: 7, hood: 8, hoodIn: 9, jacket: 10, hoodie: 11, mask: 12, ink: 13, eye: 14, blood: 15, sleeve: 16, skin: 17, blade: 18, guard: 19 } as const;
export type Field = { w: number; h: number; id: Uint8Array; tone: Float32Array; red: Float32Array };
const LIGHT = (() => { const v = [-0.52, -0.6, 0.61], l = Math.hypot(...v); return v.map((x) => x / l); })();

export const fieldOf = (env: Env): Field => {
  const key = "legion:field"; const got = env.cache.get(key) as Field | undefined; if (got) return got;
  const w = W, h = H, L: Layer = env.canvas(w, h), c = L.ctx; c.setTransform(1, 0, 0, 1, 0, 0);
  const fill = (pts: P[], id: number) => { c.fillStyle = `rgb(${id},0,0)`; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  const strokeP = (pts: P[], id: number, lw: number) => { c.strokeStyle = `rgb(${id},0,0)`; c.lineWidth = lw; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  const dot = (p: P, r: number, id: number) => { c.fillStyle = `rgb(${id},0,0)`; c.beginPath(); c.ellipse(p[0], p[1], r, r, 0, 0, TAU); c.fill(); };
  c.fillStyle = `rgb(${R.fog},0,0)`; c.fillRect(0, 0, w, h);
  fill([...ridgeFar, [1080, 1400], [0, 1400]], R.ridgeFar);
  fill([...ridge, [1080, 1400], [0, 1400]], R.ridge);
  fill([[0, 1160], [300, 1120], [700, 1140], [1080, 1110], [1080, 1920], [0, 1920]], R.snow);
  trees.forEach((t) => { const { trunk, branches } = treePts(t), id = t.depth > 0.4 ? R.treeFar : R.tree; strokeP(trunk, id, t.w); branches.forEach((b) => strokeP(b, id, t.w * 0.4)); });
  fill(lodgeShape(), R.lodge); fill(lodgeWindow(), R.hoodIn);
  fill(jacket, R.jacket); fill(hoodie, R.hoodie); fill(collarL, R.jacket); fill(collarR, R.jacket);
  fill(hood, R.hood); fill(hoodOpen, R.hoodIn);
  fill(mask, R.mask);
  strokeP(ring, R.ink, 7); slash.forEach((s, i) => strokeP(s, R.ink, i ? 4 : 8)); strokeP(grinUpper, R.ink, 6); strokeP(grinLower, R.ink, 7); teeth.forEach((t) => strokeP(t, R.ink, 5));
  dot(eyeL, EYE_RX, R.eye); dot(eyeR, EYE_RX, R.eye);
  maskBlood.drops.forEach((d) => dot(d.c, d.r, R.blood)); strokeP(maskBlood.run, R.blood, 4);
  fill(sleeve, R.sleeve); fill(blade, R.blade); bladeBlood.forEach((d) => dot(d.c, d.r, R.blood)); bladeRun.forEach((s) => strokeP(s, R.blood, 4)); fill(guard, R.guard); fill(pommel, R.guard); fill(fist, R.skin); fingers.forEach((f) => fill(f, R.skin)); fill(thumb, R.skin);
  const d = c.getImageData(0, 0, w, h).data, id = new Uint8Array(w * h), tone = new Float32Array(w * h), red = new Float32Array(w * h);
  // antialiased edges blend two ids; snap each pixel to the id of a neighbour that is a pure id
  const valid = new Set<number>(Object.values(R));
  for (let i = 0; i < w * h; i++) { const v = d[i * 4]; id[i] = valid.has(v) && d[i * 4 + 1] === 0 ? v : 0; }
  for (let i = 0; i < w * h; i++) if (!id[i]) { const x = i % w; id[i] = (x > 0 && id[i - 1]) || id[i - w] || id[i + 1] || R.fog; }
  const mc = MASK_C, ta = (-TILT * Math.PI) / 180, co = Math.cos(ta), si = Math.sin(ta);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, k = id[i]; let t = 0.5;
    const fogN = fractal(5, x, y, 0.004, 0.008, 4), fogGlow = Math.exp(-(((x - 430) / 620) ** 2 + ((y - 700) / 520) ** 2));
    if (k === R.fog) t = 0.38 + 0.4 * fogGlow + 0.18 * (fogN - 0.5) + 0.12 * ss(400, 900, y);
    else if (k === R.ridgeFar) t = 0.46 + 0.32 * fogGlow + 0.1 * (fogN - 0.5);
    else if (k === R.ridge) t = 0.34 + 0.22 * fogGlow + 0.14 * (fractal(9, x, y, 0.02, 0.012, 3) - 0.5) + 0.18 * ss(700, 1100, y);
    else if (k === R.snow) t = 0.58 + 0.2 * fogGlow + 0.16 * (fractal(12, x, y, 0.01, 0.03, 3) - 0.5);
    else if (k === R.treeFar) t = 0.4 + 0.25 * fogGlow;
    else if (k === R.tree) t = 0.14 + 0.1 * fogGlow;
    else if (k === R.lodge) t = 0.2 + 0.06 * fogGlow + ((x - lodge.x) / lodge.w < 0.5 ? 0.06 : 0);
    else if (k === R.hood || k === R.jacket || k === R.sleeve) {
      // dark leather and cotton: a rim of moonlight on the left flank and the shoulder tops
      const rim = k === R.hood ? ss(0.6, 1, 1 - Math.hypot((x - 340) / 260, (y - 700) / 420)) * 0.5 + ss(60, 0, Math.abs(x - (300 + (y - 700) * -0.05))) * 0.0 : 0;
      // leather: a sheen along the shoulder tops and down the left front, lit by the moon on the left
      const sh = k === R.jacket ? 0.2 * ss(1420, 1200, y) * ss(760, 200, x) + 0.16 * Math.exp(-(((x - 300) / 70) ** 2)) * ss(1900, 1400, y) + 0.12 * Math.exp(-(((x - 820) / 50) ** 2)) * ss(1300, 1220, y) : k === R.sleeve ? 0.14 * Math.exp(-(((x - (230 + (y - 1400) * -0.25)) / 50) ** 2)) : 0;
      t = (k === R.hood ? 0.17 : k === R.sleeve ? 0.2 : 0.13) + rim + sh + 0.06 * (fractal(17, x, y, 0.03, 0.03, 3) - 0.5) - 0.06 * ss(600, 950, x);
    }
    else if (k === R.hoodIn) t = 0.04 + 0.05 * ss(260, 0, Math.hypot(x - 450, y - 640));
    else if (k === R.hoodie) t = 0.36 + 0.08 * (fractal(19, x, y, 0.02, 0.05, 3) - 0.5) - 0.2 * ss(1260, 1340, -y + 2600) * 0 - 0.12 * ss(560, 700, x) - 0.2 * ss(1300, 1250, y);
    else if (k === R.mask || k === R.ink || k === R.eye || k === R.blood) {
      const ux = x - mc[0], uy = y - mc[1], lx = ux * co - uy * si, ly = ux * si + uy * co;
      const rx = ly > 0 ? MRX - 38 * Math.pow(clamp(ly / MRY_BOT), 1.6) : MRX, ry = ly > 0 ? MRY_BOT : MRY_TOP, nx = lx / rx, ny = ly / ry, nz = Math.sqrt(clamp(1 - nx * nx - ny * ny));
      const lam = clamp(-(nx * LIGHT[0] + ny * LIGHT[1]) * 0.9 + nz * LIGHT[2]);
      const base = 0.36 + 0.64 * Math.pow(lam, 0.8) - 0.05 * (fractal(23, x, y, 0.05, 0.05, 2) - 0.5);
      t = k === R.mask ? base : k === R.ink ? 0.1 + base * 0.12 : k === R.eye ? 0.02 : 0.24 + base * 0.15;
      if (k === R.blood) red[i] = 1; if (k === R.ink) red[i] = 0.35;
    }
    else if (k === R.skin) { const v = ((y - FIST.y) / (FIST.fh * 0.92)) % 1; t = 0.4 + 0.26 * ss(440, 280, x) - 0.2 * ss(0.62, 1, v) + 0.08 * ss(0.3, 0, v); }
    else if (k === R.blade) { const s = (x - 312) / 74; t = 0.55 + 0.4 * ss(0.15, 0.55, s) * ss(0.95, 0.6, s); }
    else if (k === R.guard) t = 0.3;
    tone[i] = clamp(t);
  }
  const F = { w, h, id, tone, red }; env.cache.set(key, F); return F;
};
export const toneAt = (F: Field, x: number, y: number) => { const xi = Math.max(0, Math.min(F.w - 1, Math.round(x))), yi = Math.max(0, Math.min(F.h - 1, Math.round(y))); return F.tone[yi * F.w + xi]; };
export const idAt = (F: Field, x: number, y: number) => { const xi = Math.max(0, Math.min(F.w - 1, Math.round(x))), yi = Math.max(0, Math.min(F.h - 1, Math.round(y))); return F.id[yi * F.w + xi]; };
export const redAt = (F: Field, x: number, y: number) => { const xi = Math.max(0, Math.min(F.w - 1, Math.round(x))), yi = Math.max(0, Math.min(F.h - 1, Math.round(y))); return F.red[yi * F.w + xi]; };
