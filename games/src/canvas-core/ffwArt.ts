import { Gfx, PENCIL, rng, fractal, turn, type Ctx, type Env, type P } from "./core";
import { blob, clamp, clipped, fillShape, hatchRuns, ink, inside, lerp, mix, smooth, trace, bounds } from "./gallery";

// FAR FAR WEST opening: shared drawing of a robot gunslinger, backlit by a setting desert sun.
// An ORIGINAL robot cowboy (not the game's own character art): wide-brim hat, a riveted steel head
// with two lens eyes behind a visor slit, a bandana over the jaw, a striped serape, one mechanical
// arm raising a revolver whose cylinder glows with a fire spell (the token of the film).
//
// Anatomy / mechanics stated: hat crown sits ON the head (brim wider than shoulders, tilted with the
// head); neck = two hydraulic pistons + a cable bundle; the raised arm is shoulder ball -> upper arm
// -> elbow hinge -> forearm -> wrist -> a four-finger fist wrapped round the grip, index finger
// inside the trigger guard; the revolver is a single-action frame: grip, hammer, 6-shot cylinder,
// long barrel with a front sight. View: 3/4, figure facing camera-left, gun raised beside the head.
// Light: the low sun behind the figure (rim light upper-left/upper edges) plus a warm fill from the
// cylinder's spell on the face's right side.

export type Part = {
  id: string; pts: P[]; base: string; shade: string; rim?: string; // colours used by the marker hand
  tone: number;            // 0 white .. 1 black (halftone / scratchboard hands)
  rimOff?: P;              // how far the lit rim reaches (shape shifted away from the light)
  line?: number;           // contour weight
  glow?: boolean;          // an emitter (eyes, spell): drawn bright in every hand
};

export const SUN: P = [600, 930];
export const SUN_R = 330, HORIZON = 1300;

const C = (cx: number, cy: number, rx: number, ry = rx, n = 40, rot = 0): P[] =>
  Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry; return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)] as P; });
// a rounded polygon through corners
const R = (pts: P[], per = 8) => smooth(pts, true, per);

// palette: sunset desert
export const PAL = {
  skyTop: "#2a1340", skyMid: "#b8325a", skyLow: "#f08a3c", sun: "#ffd27a", sunCore: "#fff1c4",
  mesaFar: "#7a2e52", mesaNear: "#4a1a3c", sand: "#c4683a", sandD: "#7c3328",
  steel: "#5d6a85", steelD: "#2c3048", leather: "#6b3a2a", leatherD: "#3a1d1a",
  hat: "#7a4a2e", hatD: "#3d2219", bandana: "#c8302c", bandanaD: "#7a1a22",
  serape1: "#d9a441", serape2: "#2f7f86", serape3: "#c8452e", serapeD: "#3a1f2c",
  gunmetal: "#3b3f52", gunD: "#191a26", brass: "#e0a447",
  rim: "#ffb35c", rimHot: "#ffe2a0", eye: "#7ff7ff", fire: "#ff7a1a", fireHot: "#fff0a8",
  ink: "#1a0f1e",
};

// ---------------------------------------------------------------- the figure, part by part (back to front)
export const figure = (): Part[] => {
  const P = PAL, parts: Part[] = [];
  // serape / poncho: round shoulders, a V neck, running off the bottom of the frame (cropped at the chest)
  const poncho: P[] = R([[300, 1010], [380, 960], [470, 940], [535, 990], [600, 940], [700, 960], [790, 1020], [870, 1300], [960, 1940], [110, 1940], [210, 1300]], 6);
  parts.push({ id: "poncho", pts: poncho, base: P.serape1, shade: P.serapeD, rim: P.rim, tone: 0.55, rimOff: [14, 18], line: 10 });
  // neck: pistons between head and collar
  parts.push({ id: "neck", pts: R([[465, 880], [590, 880], [592, 990], [462, 990]], 4), base: P.steelD, shade: "#151827", tone: 0.85, line: 6 });
  // head: a riveted steel dome-box, 3/4 to camera-left
  const head = R([[408, 650], [628, 638], [660, 710], [652, 860], [604, 912], [452, 916], [402, 860], [394, 710]], 6);
  parts.push({ id: "head", pts: head, base: P.steel, shade: P.steelD, rim: P.rimHot, tone: 0.6, rimOff: [12, 14], line: 9 });
  // visor slit, below the brim's shadow
  parts.push({ id: "visor", pts: R([[404, 732], [656, 724], [654, 796], [406, 802]], 5), base: "#10121d", shade: "#07080f", tone: 0.95, line: 6 });
  // bandana over the jaw: a triangle with a knot at the back of the head (screen-right)
  parts.push({ id: "bandana", pts: R([[394, 812], [655, 802], [670, 860], [575, 960], [505, 1000], [425, 925], [392, 860]], 6), base: P.bandana, shade: P.bandanaD, rim: P.rim, tone: 0.5, rimOff: [8, 12], line: 8 });
  parts.push({ id: "knot", pts: R([[650, 820], [700, 800], [720, 850], [690, 880], [660, 868]], 4), base: P.bandana, shade: P.bandanaD, rim: P.rim, tone: 0.5, rimOff: [6, 8], line: 7 });
  // hat: crown with a pinch, a brim curling up at the sides, tilted with the head
  const crown = R([[420, 640], [430, 480], [470, 418], [530, 440], [590, 412], [640, 470], [650, 630]], 7);
  const brim = R([[220, 640], [300, 655], [420, 668], [530, 672], [660, 664], [780, 640], [850, 600], [870, 625], [800, 680], [660, 712], [520, 720], [380, 712], [260, 690], [200, 655]], 5);
  const tilt = (pts: P[]) => turn(pts, 535, 640, -7);
  parts.push({ id: "crown", pts: tilt(crown), base: P.hat, shade: P.hatD, rim: P.rim, tone: 0.65, rimOff: [12, 16], line: 10 });
  parts.push({ id: "band", pts: tilt(R([[424, 600], [648, 592], [650, 632], [422, 640]], 4)), base: P.leatherD, shade: "#1c0e10", tone: 0.9, line: 5 });
  parts.push({ id: "brim", pts: tilt(brim), base: P.hat, shade: P.hatD, rim: P.rimHot, tone: 0.7, rimOff: [6, 12], line: 10 });
  // the raised arm (screen-right): shoulder cap, upper arm out and down, elbow, forearm back up to the gun
  const tube = (a: P, b: P, r0: number, r1: number): P[] => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l; return R([[a[0] + nx * r0, a[1] + ny * r0], [b[0] + nx * r1, b[1] + ny * r1], [b[0] - nx * r1, b[1] - ny * r1], [a[0] - nx * r0, a[1] - ny * r0]], 4); };
  parts.push({ id: "upperArm", pts: tube([760, 1040], [890, 1190], 50, 42), base: P.steel, shade: P.steelD, rim: P.rim, tone: 0.6, rimOff: [10, 10], line: 8 });
  parts.push({ id: "shoulder", pts: C(752, 1030, 70, 56, 40, -0.5), base: P.steel, shade: P.steelD, rim: P.rimHot, tone: 0.6, rimOff: [10, 12], line: 9 });
  parts.push({ id: "forearm", pts: tube([890, 1190], [870, 1010], 44, 36), base: P.steel, shade: P.steelD, rim: P.rimHot, tone: 0.6, rimOff: [-10, 8], line: 8 });
  parts.push({ id: "elbow", pts: C(890, 1190, 44), base: P.steelD, shade: "#151827", rim: P.rim, tone: 0.8, rimOff: [8, 8], line: 7 });
  // revolver, side view, barrel up: grip angled back into the fist, hammer spur, fluted cylinder, ejector rod
  const G = (pts: P[]) => turn(pts, 840, 900, -10);
  parts.push({ id: "rod", pts: G(R([[846, 640], [862, 640], [862, 795], [846, 795]], 2)), base: P.gunmetal, shade: P.gunD, rim: P.rimHot, tone: 0.8, rimOff: [-4, 4], line: 5 });
  parts.push({ id: "barrel", pts: G(R([[818, 560], [848, 560], [850, 795], [816, 795]], 3)), base: P.gunmetal, shade: P.gunD, rim: P.rimHot, tone: 0.8, rimOff: [-6, 4], line: 6 });
  parts.push({ id: "sight", pts: G(R([[824, 538], [838, 538], [840, 562], [822, 562]], 2)), base: P.gunD, shade: P.gunD, tone: 0.9, line: 4 });
  parts.push({ id: "hammer", pts: G(R([[852, 880], [878, 846], [900, 838], [896, 856], [872, 900]], 3)), base: P.gunmetal, shade: P.gunD, rim: P.rim, tone: 0.8, rimOff: [-4, 4], line: 5 });
  parts.push({ id: "frame", pts: G(R([[804, 785], [866, 785], [872, 910], [800, 915]], 4)), base: P.gunmetal, shade: P.gunD, rim: P.rim, tone: 0.8, rimOff: [-6, 6], line: 7 });
  parts.push({ id: "cylinder", pts: G(R([[798, 800], [872, 800], [874, 888], [796, 888]], 6)), base: P.fire, shade: "#a8320e", tone: 0.15, line: 7, glow: true });
  parts.push({ id: "guard", pts: G(C(800, 935, 26, 24, 24)), base: P.gunD, shade: P.gunD, tone: 0.9, line: 6 });
  parts.push({ id: "grip", pts: G(R([[812, 905], [872, 905], [905, 990], [900, 1030], [850, 1030]], 4)), base: P.brass, shade: "#8a5a22", tone: 0.5, line: 7 });
  // fist: a back-of-hand plate, four finger segments curled round the grip toward camera, thumb over the top
  parts.push({ id: "palm", pts: R([[835, 925], [915, 930], [925, 1020], [880, 1050], [840, 1040]], 4), base: P.steel, shade: P.steelD, rim: P.rimHot, tone: 0.6, rimOff: [-6, 8], line: 7 });
  [930, 958, 986, 1014].forEach((y, i) => parts.push({ id: "finger" + i, pts: R([[808 + i * 4, y], [880, y - 2], [884, y + 26], [810 + i * 4, y + 28]], 3), base: P.steel, shade: P.steelD, rim: P.rimHot, tone: 0.6, rimOff: [-5, 6], line: 6 }));
  parts.push({ id: "thumb", pts: R([[840, 912], [905, 902], [915, 925], [850, 936]], 3), base: P.steel, shade: P.steelD, rim: P.rimHot, tone: 0.6, rimOff: [-5, 6], line: 6 });
  return parts;
};

// details drawn on top in every hand: rivets, finger gaps, cylinder flutes, fringe, eyes
export type Detail = { lines: P[][]; dots: { at: P; r: number }[]; eyes: { at: P; r: number }[]; runes: P[][]; stripes: P[][] };
export const details = (): Detail => {
  const G = (pts: P[]) => turn(pts, 840, 900, -10);
  const lines: P[][] = [
    [[488, 895], [488, 985]], [[566, 895], [566, 985]], // pistons
    G([[822, 808], [822, 880]]), G([[847, 808], [847, 880]]), // cylinder flutes
    [[535, 990], [520, 1150]], // V-neck fold
  ];
  const dots = [[428, 712], [630, 704], [424, 885], [626, 880], [790, 1000], [720, 1060]].map((at) => ({ at: at as P, r: 7 }));
  const eyes = [{ at: [488, 764] as P, r: 22 }, { at: [590, 760] as P, r: 18 }];
  // runes on the cylinder: 6 chambers' worth of glyph strokes
  const runes: P[][] = [];
  for (let i = 0; i < 3; i++) { const cx = 810 + i * 25, cy = 844; runes.push(G([[cx - 6, cy - 14], [cx + 5, cy], [cx - 6, cy + 14]])); }
  // serape stripes: bands across the poncho following its drape
  const stripes: P[][] = [];
  [1180, 1240, 1420, 1480, 1680].forEach((y, k) => { const s: P[] = []; for (let x = 0; x <= 1080; x += 30) s.push([x, y + Math.sin(x * 0.01 + k) * 14 + (x - 535) * 0.08 * (k % 2 ? 1 : -1)]); stripes.push(s); });
  return { lines, dots, eyes, runes, stripes };
};

// ---------------------------------------------------------------- background geometry
export const mesas = (): { far: P[]; near: P[] } => {
  const far: P[] = [[0, HORIZON], [0, 1150], [90, 1140], [120, 1100], [260, 1095], [290, 1160], [700, 1180], [740, 1080], [860, 1070], [880, 1030], [1000, 1025], [1030, 1120], [1080, 1125], [1080, HORIZON]];
  const near: P[] = [[0, HORIZON + 10], [0, 1230], [180, 1215], [210, 1185], [330, 1180], [360, 1240], [1080, 1250], [1080, HORIZON + 10]];
  return { far, near };
};

export const W = 1080, H = 1920;

// ================================================================ HAND A: marker comic (koi family)
// alcohol-marker cel fills, a hard shadow edge, one heavy contour thickening away from the light.
// Backlit: shade is the body colour, the lit rim a hard crescent on the sun side.
export const drawMarker = (ctx: Ctx, env: Env, t = 0) => {
  const g = new Gfx(ctx, env, 0, PENCIL), P = PAL;
  // sky: marker bands, laid in horizontal streaks (no smooth gradient: marker can't do one)
  const bands = [P.skyTop, mix(P.skyTop, P.skyMid, 0.5), P.skyMid, mix(P.skyMid, P.skyLow, 0.5), P.skyLow];
  g.group("plain", () => {
    bands.forEach((c, i) => { const y0 = (i / bands.length) * HORIZON - 40, y1 = ((i + 1) / bands.length) * HORIZON + 30; const r = rng(10 + i); const pts: P[] = [[0, y0]]; for (let x = 0; x <= W; x += 60) pts.push([x, y0 + (r() - 0.5) * 30]); for (let x = W; x >= 0; x -= 60) pts.push([x, y1 + (r() - 0.5) * 30]); fillShape(g, pts, c); });
    // marker streak texture in the sky
    const r = rng(77); ctx.globalAlpha = 0.12; ctx.strokeStyle = "#000"; ctx.lineWidth = 3 * env.scale;
    for (let i = 0; i < 90; i++) { const y = r() * HORIZON, x = r() * W; ctx.beginPath(); ctx.moveTo(x * env.scale, y * env.scale); ctx.lineTo((x + 80 + r() * 160) * env.scale, (y + (r() - 0.5) * 6) * env.scale); ctx.stroke(); }
    ctx.globalAlpha = 1;
    // sun: rings of hard-edged colour
    fillShape(g, C(SUN[0], SUN[1], SUN_R + 60), mix(P.skyLow, P.sun, 0.35));
    fillShape(g, C(SUN[0], SUN[1], SUN_R), P.sun);
    fillShape(g, C(SUN[0], SUN[1], SUN_R * 0.78), P.sunCore);
  });
  const m = mesas();
  g.group("plain", () => {
    fillShape(g, m.far, P.mesaFar);
    fillShape(g, m.near, P.mesaNear);
    fillShape(g, [[0, HORIZON], [W, HORIZON], [W, H], [0, H]], P.sand);
    // sand shade bands + a long figure shadow toward camera
    fillShape(g, [[0, 1450], [W, 1420], [W, H], [0, H]], mix(P.sand, P.sandD, 0.45));
    fillShape(g, [[380, HORIZON + 40], [700, HORIZON + 40], [900, H], [160, H]], P.sandD, 0.7);
  });
  g.group("plain", () => { ink(g, m.far.slice(1, -1), P.ink, { w: 6, light: [0, -1], seed: 3 }); ink(g, m.near.slice(1, -1), P.ink, { w: 7, light: [0, -1], seed: 4 }); });
  const parts = figure(), d = details();
  for (const p of parts) {
    g.group("plain", () => {
      fillShape(g, p.pts, p.glow ? p.base : p.shade);
      if (p.glow) clipped(g, p.pts, () => { const b = bounds(p.pts); fillShape(g, C((b.x0 + b.x1) / 2 - 8, (b.y0 + b.y1) / 2 - 8, (b.x1 - b.x0) * 0.32), P.fireHot); });
      else {
        // cel: mid tone everywhere except a hard shadow crescent on the lower-right; lit rim on the sun side
        const mid = mix(p.base, p.shade, 0.3), sh = 26;
        clipped(g, p.pts, () => clipped(g, p.pts.map(([x, y]) => [x - sh, y - sh * 1.2] as P), () => {
          fillShape(g, p.pts, p.rim && p.rimOff ? p.rim : mid);
          if (p.rim && p.rimOff) fillShape(g, p.pts.map(([x, y]) => [x + p.rimOff![0], y + p.rimOff![1]] as P), mid);
        }));
      }
      if (p.id === "poncho") clipped(g, p.pts, () => {
        d.stripes.forEach((s, k) => { const th = k % 2 ? 22 : 40, band = [...s, ...s.slice().reverse().map(([x, y]) => [x, y + th] as P)]; fillShape(g, band, [P.serape2, P.serape3, P.serape2, P.serape3, P.serape2][k]); fillShape(g, [...s.map(([x, y]) => [x, y + th] as P), ...s.slice().reverse().map(([x, y]) => [x, y + th + 7] as P)], P.serapeD); });
        // drape folds: long hard-edged marker wedges from the shoulders, wider at the bottom
        [[330, 1060, 240, 1940, 70], [470, 1010, 430, 1940, 50], [640, 1010, 690, 1940, 60], [800, 1080, 880, 1940, 90]].forEach(([x0, y0, x1, y1, w], i) => fillShape(g, R([[x0, y0], [x0 + 10, y0], [x1 + w, y1], [x1, y1]], 3), P.serapeD, 0.32 + (i % 2) * 0.08));
      });
    });
    g.group("plain", () => ink(g, p.pts, P.ink, { w: p.line ?? 8, closed: true, light: [-0.5, -0.86], shadow: 0.9, seed: p.id.length * 7 }));
  }
  g.group("plain", () => {
    d.lines.forEach((l, i) => ink(g, l, P.ink, { w: 8, seed: 40 + i }));
    d.dots.forEach((q) => { fillShape(g, C(q.at[0], q.at[1], q.r, q.r, 12), P.steelD); fillShape(g, C(q.at[0] - 2, q.at[1] - 2, q.r * 0.45, q.r * 0.45, 8), P.rimHot); });
    d.runes.forEach((l, i) => ink(g, l, "#fff6c8", { w: 6, seed: 60 + i }));
    // the brim's cast shadow across the top of the head
    clipped(g, figure().find((q) => q.id === "head")!.pts, () => fillShape(g, turn(R([[380, 690], [680, 676], [680, 728], [380, 742]], 4), 535, 640, -7), "#0d0f1a", 0.55));
  });
  // eyes: glowing lenses with a halo
  glowEyes(g, ctx, env, d);
  // spell glow round the cylinder
  const cyl = turn([[835, 844]], 840, 900, -10)[0];
  glow(g, ctx, env, cyl, 260, P.fire, 0.75); glow(g, ctx, env, cyl, 90, P.fireHot, 0.8);
  // spell sparks spiralling off the cylinder: hard marker teardrops
  g.group("plain", () => { const r = rng(31); for (let i = 0; i < 14; i++) { const a = r() * Math.PI * 2, d0 = 60 + r() * 110, x = cyl[0] + Math.cos(a) * d0, y = cyl[1] + Math.sin(a) * d0 * 0.8 - 20, s0 = 5 + r() * 9; fillShape(g, R([[x, y - s0 * 2.2], [x + s0, y], [x, y + s0], [x - s0, y]], 3), i % 3 ? P.fire : P.fireHot); } });
  void t; void fractal; void blob; void hatchRuns; void inside; void clamp;
};

// light emitters: a radial falloff (a gradient, not a filter), added with "lighter"
export const glow = (g: Gfx, ctx: Ctx, env: Env, at: P, r: number, color: string, a: number) => g.group("plain", () => {
  g.touch(at[0] - r, at[1] - r, at[0] + r, at[1] + r); const k = env.scale, gr = ctx.createRadialGradient(at[0] * k, at[1] * k, 0, at[0] * k, at[1] * k, r * k);
  gr.addColorStop(0, color); gr.addColorStop(1, "rgba(0,0,0,0)"); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; ctx.fillStyle = gr; ctx.fillRect((at[0] - r) * k, (at[1] - r) * k, 2 * r * k, 2 * r * k); ctx.restore();
}, { blend: "lighter" });
export const glowEyes = (g: Gfx, ctx: Ctx, env: Env, d: Detail, k = 1) => {
  d.eyes.forEach((e) => glow(g, ctx, env, e.at, e.r * 4, PAL.eye, 0.5 * k));
  g.group("plain", () => d.eyes.forEach((e) => { fillShape(g, C(e.at[0], e.at[1], e.r), PAL.eye); fillShape(g, C(e.at[0] - 4, e.at[1] - 4, e.r * 0.45), "#ffffff"); }));
};
