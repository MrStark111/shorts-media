// YASUO LORE · the scene boards of LoL lore ep.5, in the series' cover hand (coverKit.ts) with the cast of
// yasuoKit.ts. Canon beats (official bio, Yone's bio and Champion Insights, Riven's story): the proud young
// swordsman and his patient older half-brother Yone, the maple seed for humility; Elder Souma and the wind
// technique; the Noxian invasion, the post abandoned for the war drums; the Elder dead by a wind technique;
// the fugitive killing those sent after him; the duel with Yone; the truth (Riven's broken blade); the
// wanderer who cannot forgive himself; Taliyah and the seed passed on; Yone back with a demon's mask.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { lin, rad, flat } from "./scratchKit";
import type { CReg, Scene } from "./coverKit";
import { W } from "./coverKit";
import * as K from "./chibiKit";
import * as YK from "./yasuoKit";
import * as PK from "./pykeKit";

const TAU = Math.PI * 2;
const { fillP, ell, band, curve } = K;
type Tone = (x: number, y: number) => number;
const alloc = () => { let n = 2;
  const regs: Record<number, CReg> = {}; const add = (lit: string, shade: string, tone: Tone, cut = 0.5, grain = 0.05): number => { const id = n++; regs[id] = { lit, shade, tone, cut, grain }; return id; }; return { regs, add }; };
type Add = ReturnType<typeof alloc>["add"];
const lightOn = (x: number, y: number, r: number, hi = 0.92, lo = 0.28) => rad(x - 80, y - 120, r, hi, lo);
const halo = (c: Ctx, x: number, y: number, r: number, a: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const glowOn = (c: Ctx, fn: () => void) => { c.save(); c.globalCompositeOperation = "lighter"; fn(); c.restore(); };
const motes = (c: Ctx, seed: number, n: number, col: string, y0 = 0, y1 = 1920, s0 = 2, s1 = 5) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0), s = s0 + r() * (s1 - s0); c.fillStyle = `rgba(${col},${0.3 + r() * 0.6})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } };
const leaves = (c: Ctx, seed: number, n: number, col = "#e86a2a") => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * 1800, s = 10 + r() * 12, a = r() * TAU; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.globalAlpha = 0.6 + r() * 0.4; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.7, s, 0); c.quadraticCurveTo(0, s * 0.7, -s, 0); c.fill(); c.restore(); } };
const rain = (c: Ctx, seed: number, n: number) => { const r = rng(seed); c.strokeStyle = "rgba(200,220,255,0.35)"; c.lineWidth = 2; for (let i = 0; i < n; i++) { const x = r() * W, y = r() * 1920; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 60); c.stroke(); } };
const wind = (c: Ctx, cx: number, cy: number, r0: number, a = 0.7) => { c.strokeStyle = `rgba(220,245,255,${a})`; c.lineWidth = 6; c.lineCap = "round"; for (let k = 0; k < 4; k++) { const r = r0 + k * 40; c.beginPath(); c.arc(cx, cy, r, k * 1.3, k * 1.3 + 2.2); c.stroke(); } };
const maple = (g: Ctx, x: number, y: number, s: number, R: K.R, trunk: number, crown: number) => { g.fillStyle = R(trunk); fillP(g, band(curve([x, y], [x - 20 * s, y - 200 * s], [x + 30 * s, y - 300 * s], [x, y - 420 * s], 12), 44 * s, 16 * s)); g.fillStyle = R(crown); fillP(g, K.scallop([[x - 260 * s, y - 380 * s], [x - 200 * s, y - 560 * s], [x - 40 * s, y - 640 * s], [x + 160 * s, y - 600 * s], [x + 270 * s, y - 440 * s], [x + 200 * s, y - 330 * s], [x - 160 * s, y - 320 * s]], 14)); };
const roofs = (g: Ctx, y: number, seed: number) => { const r = rng(seed); for (let x = -40; x < 1120; x += 170 + r() * 80) { const w = 120 + r() * 60, h = 80 + r() * 60; fillP(g, [[x, y], [x + w, y], [x + w, y - h], [x + w + 30, y - h - 10], [x + w / 2, y - h - 60], [x - 30, y - h - 10], [x, y - h]]); } };
const mob = (g: Ctx, xs: number[], y: number, s: number, swords = true) => xs.forEach((x, i) => { const h = (200 + (i % 3) * 24) * s; fillP(g, ell(x, y - h, 44 * s, 48 * s, 14)); fillP(g, [[x - 60 * s, y - h + 40 * s], [x + 60 * s, y - h + 40 * s], [x + 74 * s, y], [x - 74 * s, y]]); if (swords) fillP(g, band([[x + 40 * s, y - h + 80 * s], [x + 120 * s, y - h - 120 * s]], 10 * s, 6 * s)); });

export const yIds = (add: Add, lt: Tone): YK.YasIds => { const C = YK.yasCols, m = (k: keyof typeof C, cut = 0.5) => add(C[k][0], C[k][1], lt, cut); return { skin: m("skin", 0.44), hair: m("hair"), scarf: m("scarf"), tunic: m("tunic"), steel: m("steel"), rope: m("rope"), hakama: m("hakama"), sandal: m("sandal"), blade: m("blade"), grip: m("grip") }; };
export const oIds = (add: Add, lt: Tone): YK.YoneIds => { const C = YK.yoneCols, m = (k: keyof typeof C, cut = 0.5) => add(C[k][0], C[k][1], lt, cut); return { skin: m("skin", 0.44), hair: m("hair"), mask: m("mask"), wrap: m("wrap"), rope: m("rope"), buckle: m("buckle"), hakama: m("hakama"), blade: m("blade"), spirit: add(C.spirit[0], C.spirit[1], flat(0.85)), grip: m("grip"), sandal: m("sandal") }; };
const yIdsAlive = (add: Add, lt: Tone): YK.YoneIds => { const o = oIds(add, lt); o.hakama = add("#3a4a7a", "#0c1028", lt); o.rope = add("#a86a3a", "#3a1a0a", lt); return o; };

// ---------------------------------------------------------------- 1 · the Unforgiven in an autumn field (hook, title, end)
export const hero = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#f0c080", shade: "#7a3a20", cut: 0.4, tone: rad(700, 500, 1400, 0.95, 0.2), grain: 0.1 };
  const field = add("#c88a3a", "#4a2410", lin(0, 1500, 0, 1920, 0.8, 0.3), 0.5, 0.06), trunk = add("#4a2a1a", "#120804", flat(0.4)), crown = add("#e8703a", "#7a2410", rad(300, 700, 600, 0.9, 0.3), 0.5, 0.1);
  const yi = yIds(add, lightOn(700, 900, 1200)), yo: YK.YasOpts = { armR: "out", armL: "hip", bladeAng: -0.35 };
  return {
    key: "yasuo:hero", seed: 121, regs, noLine: [1],
    paint: (g, R) => { maple(g, 150, 1560, 1.2, R, trunk, crown); maple(g, 980, 1520, 0.9, R, trunk, crown); g.fillStyle = R(field); fillP(g, [[0, 1580], [500, 1540], [1080, 1590], [1080, 1920], [0, 1920]]); K.place(g, 500, 1780, 0.82, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 500, 1780, 0.82, () => YK.yasuoLines(c, yo)); },
    glow: (c) => glowOn(c, () => { halo(c, 760, 500, 600, 0.3, "255,220,160"); wind(c, 900, 1150, 120, 0.4); }),
    over: (c: Ctx) => leaves(c, 3, 40),
  } as Scene;
};
// ---------------------------------------------------------------- 2 · two brothers: Yone gives the maple seed
export const brothers = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#bfe0f0", shade: "#4a7a9a", cut: 0.4, tone: rad(540, 400, 1400, 0.95, 0.3), grain: 0.08 };
  const lt = lightOn(540, 900, 1200), hills = add("#7aa06a", "#24401c", lin(0, 1200, 0, 1700, 0.8, 0.3), 0.5, 0.06), houses = add("#7a5a4a", "#2a1a14", flat(0.5)), ground = add("#a08a5a", "#3a2a14", lin(0, 1500, 0, 1920, 0.8, 0.3), 0.5, 0.06), seed = add("#ffb040", "#a0400a", flat(0.9));
  const yi = yIds(add, lt), oi = yIdsAlive(add, lt), yo: YK.YasOpts = { armR: "hip", armL: "out", blade: false }, oo: YK.YoneOpts = { armR: "out", armL: "hang", masked: false, blades: 0 };
  const sh = K.armPts("out", true)[2];
  return {
    key: "yasuo:brothers", seed: 123, regs, noLine: [1, hills],
    paint: (g, R) => { g.fillStyle = R(hills); fillP(g, [[0, 1300], [300, 1180], [700, 1240], [1080, 1160], [1080, 1700], [0, 1700]]); g.fillStyle = R(houses); roofs(g, 1420, 7); g.fillStyle = R(ground); fillP(g, [[0, 1560], [1080, 1540], [1080, 1920], [0, 1920]]);
      K.place(g, 300, 1800, 0.66, () => YK.yasuo(g, R, yi, yo)); K.place(g, 760, 1780, 0.74, () => { YK.yone(g, R, oi, oo); g.fillStyle = R(seed); fillP(g, [[sh[0] + 20, sh[1] - 30], [sh[0] + 90, sh[1] - 60], [sh[0] + 60, sh[1] - 10]]); fillP(g, ell(sh[0] + 20, sh[1] - 30, 16, 14, 10)); }, true); },
    details: (c) => { K.place(c, 300, 1800, 0.66, () => YK.yasuoLines(c, yo, { mood: "sly", mouth: "smirk" })); K.place(c, 760, 1780, 0.74, () => YK.yoneLines(c, oo, { mood: "happy", mouth: "smile" }), true); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 300, 600, 0.3, "255,250,220"); halo(c, 760 - (sh[0] + 20 - 520) * 0.74, 1780 + (sh[1] - 30 - 1716) * 0.74, 90, 0.6, "255,190,90"); }),
  };
};
// ---------------------------------------------------------------- 3 · Elder Souma and the wind technique
const soumaIds = (add: Add, lt: Tone): PK.ManIds => ({ skin: add("#e8c0a0", "#7a5a46", lt, 0.44), hair: add("#f4f0e8", "#9a9488", lt), coat: add("#d88a3a", "#5a2a0a", lt), legs: add("#8a5a2a", "#2a1a0a", lt), boots: add("#3a2a20", "#0a0604", lt), hat: add("#3a2a20", "#0a0604", lt), vest: add("#f0e0c0", "#8a7a5a", lt) });
export const souma = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#f0d0a0", shade: "#8a5a3a", cut: 0.4, tone: rad(540, 500, 1400, 0.95, 0.3), grain: 0.08 };
  const lt = lightOn(540, 900, 1200), temple = add("#a0402a", "#3a0e08", lin(0, 700, 0, 1400, 0.8, 0.3), 0.5, 0.06), roof = add("#3a3a4a", "#0a0a14", flat(0.4)), floor = add("#c8a070", "#4a3018", lin(0, 1500, 0, 1920, 0.8, 0.3), 0.5, 0.05);
  const si = soumaIds(add, lt), so: PK.ManOpts = { hat: "none", beard: true, armR: "out", armL: "hang" }, yi = yIds(add, lt), yo: YK.YasOpts = { armR: "sword", armL: "hip", bladeAng: -1.0 };
  return {
    key: "yasuo:souma", seed: 125, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(temple); [120, 960].forEach((x) => fillP(g, [[x - 40, 1560], [x - 40, 600], [x + 40, 600], [x + 40, 1560]])); g.fillStyle = R(roof); fillP(g, [[-60, 640], [200, 440], [880, 440], [1140, 640], [980, 600], [100, 600]]); g.fillStyle = R(floor); fillP(g, [[0, 1560], [1080, 1560], [1080, 1920], [0, 1920]]);
      K.place(g, 300, 1800, 0.66, () => PK.man(g, R, si, so)); K.place(g, 740, 1800, 0.72, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 300, 1800, 0.66, () => PK.manLines(c, so, { mood: "closed", mouth: "smile" })); K.place(c, 740, 1800, 0.72, () => { YK.yasuoLines(c, yo); wind(c, 840, 800, 90, 0.85); }); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 400, 700, 0.25, "255,240,200"); halo(c, 740 + (840 - 520) * 0.72, 1800 + (800 - 1716) * 0.72, 220, 0.4, "200,240,255"); }),
  };
};
// ---------------------------------------------------------------- 4 · the war drums: Noxus burns the valley, the post left behind
export const drums = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#c04a2a", shade: "#1a0606", cut: 0.4, tone: lin(0, 1400, 0, 200, 0.95, 0.1), grain: 0.14 };
  const lt = lightOn(900, 1000, 1200), hills = add("#3a1a1a", "#0a0404", flat(0.3)), fire = add("#ffc050", "#ff4a10", flat(0.9)), banner = add("#a01818", "#3a0404", flat(0.5)), gate = add("#7a2a1a", "#1a0604", flat(0.4)), ground = add("#3a2420", "#0a0606", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08);
  const yi = yIds(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "hip", bladeAng: 1.3 };
  return {
    key: "yasuo:drums", seed: 127, regs, noLine: [1, hills, fire],
    paint: (g, R) => { const r = rng(9); g.fillStyle = R(fire); for (let x = 380; x < 1100; x += 90) { const h = 80 + r() * 160; fillP(g, [[x - 30, 1260], [x, 1260 - h], [x + 30, 1260]]); } g.fillStyle = R(hills); fillP(g, [[0, 1100], [300, 1000], [500, 1200], [1080, 1240], [1080, 1600], [0, 1600]]);
      g.fillStyle = R(banner); [[600, 1260], [760, 1230], [920, 1270]].forEach(([x, y]) => { fillP(g, [[x - 4, y], [x + 4, y], [x + 4, y - 240], [x - 4, y - 240]]); fillP(g, [[x + 4, y - 240], [x + 90, y - 220], [x + 70, y - 170], [x + 90, y - 120], [x + 4, y - 140]]); });
      g.fillStyle = R(gate); fillP(g, [[20, 1560], [20, 900], [60, 900], [60, 1560]]); fillP(g, [[250, 1560], [250, 900], [290, 900], [290, 1560]]); fillP(g, [[-20, 920], [330, 920], [330, 870], [-20, 870]]);
      g.fillStyle = R(ground); fillP(g, [[0, 1560], [600, 1520], [1080, 1560], [1080, 1920], [0, 1920]]); K.place(g, 430, 1800, 0.72, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 430, 1800, 0.72, () => YK.yasuoLines(c, yo, { mood: "fierce", mouth: "grit", look: [40, 0] })); },
    glow: (c) => glowOn(c, () => { halo(c, 760, 1200, 500, 0.35, "255,110,40"); motes(c, 11, 90, "255,150,60"); }),
  };
};
// ---------------------------------------------------------------- 5 · the Elder dead, struck by the wind
export const dead = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#7a6a8a", shade: "#14101e", cut: 0.4, tone: rad(540, 900, 1200, 0.85, 0.1), grain: 0.12 };
  const lt = lightOn(540, 1100, 1100), floor = add("#8a7060", "#2a1a14", lin(0, 1300, 0, 1920, 0.7, 0.25), 0.5, 0.05), temple = add("#6a2a1a", "#1a0604", flat(0.4));
  const si = soumaIds(add, lt), so: PK.ManOpts = { hat: "none", beard: true, armR: "hang", armL: "hang" }, yi = yIds(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "out", bladeAng: 1.4 };
  return {
    key: "yasuo:dead", seed: 129, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(temple); [100, 980].forEach((x) => fillP(g, [[x - 40, 1500], [x - 40, 500], [x + 40, 500], [x + 40, 1500]])); g.fillStyle = R(floor); fillP(g, [[0, 1440], [1080, 1440], [1080, 1920], [0, 1920]]);
      K.place(g, 760, 1690, 0.6, () => PK.man(g, R, si, so), false, -Math.PI / 2, 520, 1300); K.place(g, 240, 1780, 0.66, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 760, 1690, 0.6, () => PK.manLines(c, so, { mood: "closed", mouth: "flat" }), false, -Math.PI / 2, 520, 1300); c.strokeStyle = "rgba(200,240,255,0.8)"; c.lineWidth = 7; [[[560, 1380], [780, 1330]], [[580, 1440], [820, 1400]]].forEach((p) => K.line(c, p as P[])); K.place(c, 240, 1780, 0.66, () => YK.yasuoLines(c, yo, { mood: "shock", mouth: "o" })); },
    glow: (c) => glowOn(c, () => { halo(c, 700, 1600, 300, 0.3, "190,230,255"); motes(c, 13, 40, "200,230,255"); }),
  };
};
// ---------------------------------------------------------------- 6 · the fugitive by night, hunted
export const fugitive = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a5a8a", shade: "#040a18", cut: 0.4, tone: rad(800, 400, 1300, 0.9, 0.05), grain: 0.12 };
  const lt = lightOn(800, 700, 1200), moon = add("#f0f4ff", "#a0b0d0", flat(0.95)), ridge = add("#14203a", "#04060e", flat(0.3)), pines = add("#1a2a3a", "#04080e", flat(0.3)), ground = add("#2a3a4a", "#06080e", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08);
  const yi = yIds(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "hang", bladeAng: 1.35, hood: true };
  return {
    key: "yasuo:fugitive", seed: 131, regs, noLine: [1, moon, ridge, pines],
    paint: (g, R) => { g.fillStyle = R(moon); fillP(g, ell(820, 360, 130, 130, 40)); g.fillStyle = R(ridge); fillP(g, [[0, 1100], [400, 1000], [700, 1060], [1080, 980], [1080, 1300], [0, 1300]]); mob(g, [180, 300, 420, 760, 880, 990], 1080, 0.55);
      g.fillStyle = R(pines); [[60, 1600], [980, 1580], [160, 1640]].forEach(([x, y]) => fillP(g, [[x - 100, y], [x, y - 500], [x + 100, y]])); g.fillStyle = R(ground); fillP(g, [[0, 1580], [1080, 1560], [1080, 1920], [0, 1920]]); K.place(g, 540, 1790, 0.74, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 540, 1790, 0.74, () => YK.yasuoLines(c, yo, { mood: "sad", mouth: "flat", look: [-30, 0] })); },
    glow: (c) => glowOn(c, () => { halo(c, 820, 360, 400, 0.35, "200,220,255"); motes(c, 15, 60, "220,230,255", 0, 1000, 1, 3); }),
  };
};
// ---------------------------------------------------------------- 7 · the duel of brothers in the storm
export const duel = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#5a6a8a", shade: "#0a0e1a", cut: 0.4, tone: rad(540, 600, 1300, 0.9, 0.05), grain: 0.14 };
  const lt = lightOn(540, 800, 1200), ground = add("#3a4a50", "#0a0e10", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08);
  const yi = yIds(add, lt), oi = yIdsAlive(add, lt), yo: YK.YasOpts = { armR: "reach", armL: "hip", bladeAng: -0.9 }, oo: YK.YoneOpts = { armR: "reach", armL: "hip", masked: false, blades: 1, bladeAng: -0.9 };
  return {
    key: "yasuo:duel", seed: 133, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(ground); fillP(g, [[0, 1600], [540, 1560], [1080, 1600], [1080, 1920], [0, 1920]]); K.place(g, 300, 1780, 0.62, () => YK.yasuo(g, R, yi, yo)); K.place(g, 780, 1780, 0.64, () => YK.yone(g, R, oi, oo), true); },
    details: (c) => { K.place(c, 300, 1780, 0.62, () => YK.yasuoLines(c, yo, { mood: "angry", mouth: "grit" })); K.place(c, 780, 1780, 0.64, () => YK.yoneLines(c, oo, { mood: "angry", mouth: "grit" }), true); c.strokeStyle = "rgba(230,240,255,0.9)"; c.lineWidth = 6; K.line(c, [[640, 200], [560, 420], [620, 460], [520, 700]]); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1060, 180, 0.7, "230,245,255"); halo(c, 580, 450, 300, 0.25, "200,220,255"); rain(c, 17, 160); }),
  };
};
// ---------------------------------------------------------------- 8 · Yone fallen, the blade too heavy
export const fallen = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a4a6a", shade: "#04060e", cut: 0.4, tone: rad(540, 700, 1200, 0.85, 0.05), grain: 0.14 };
  const lt = lightOn(540, 900, 1100), ground = add("#2a343a", "#06080a", lin(0, 1400, 0, 1920, 0.6, 0.2), 0.5, 0.08);
  const yi = yIds(add, lt), oi = yIdsAlive(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "hang", bladeAng: 1.45 }, oo: YK.YoneOpts = { armR: "hang", armL: "hang", masked: false, blades: 0 };
  return {
    key: "yasuo:fallen", seed: 135, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(ground); fillP(g, [[0, 1500], [1080, 1480], [1080, 1920], [0, 1920]]); K.place(g, 790, 1700, 0.56, () => YK.yone(g, R, oi, oo), false, -Math.PI / 2, 520, 1300); K.place(g, 260, 1760, 0.68, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 790, 1700, 0.56, () => YK.yoneLines(c, oo, { mood: "closed", mouth: "flat" }), false, -Math.PI / 2, 520, 1300); K.place(c, 260, 1760, 0.68, () => YK.yasuoLines(c, yo, { mood: "cry", mouth: "frown", tears: true })); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 400, 600, 0.2, "160,190,255"); rain(c, 19, 200); }),
  };
};
// ---------------------------------------------------------------- 9 · the truth: Riven and her broken blade
export const riven = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a4a3a", shade: "#060a06", cut: 0.4, tone: rad(540, 900, 1200, 0.85, 0.05), grain: 0.12 };
  const lt = lightOn(600, 900, 1100), ground = add("#3a3a30", "#0a0a06", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), ruins = add("#4a4a40", "#10100c", flat(0.4)), blade = add("#8a9a8a", "#2a302a", lt), rune = add("#8affb0", "#1a8a40", flat(0.9));
  const ri: PK.ManIds = { skin: add("#f0c8a8", "#7a5040", lt, 0.44), hair: add("#f4f4f0", "#9a9a94", lt), coat: add("#4a5a3a", "#121a0e", lt), legs: add("#2a2a26", "#0a0a08", lt), boots: add("#3a3020", "#0a0806", lt), hat: add("#000", "#000", lt), vest: add("#8a7a5a", "#2a2010", lt) };
  const ro: PK.ManOpts = { hat: "none", armR: "grip", armL: "hang" }, h = K.armPts("grip", true)[2];
  const bladeP: P[] = [[h[0] - 30, h[1] - 40], [h[0] + 220, h[1] - 300], [h[0] + 300, h[1] - 260], [h[0] + 250, h[1] - 180], [h[0] + 290, h[1] - 150], [h[0] + 60, h[1] + 30]];
  return {
    key: "yasuo:riven", seed: 137, regs, noLine: [1, rune],
    paint: (g, R) => { g.fillStyle = R(ruins); fillP(g, [[60, 1560], [80, 900], [160, 860], [200, 1560]]); fillP(g, [[860, 1560], [880, 1000], [1000, 1040], [1000, 1560]]); g.fillStyle = R(ground); fillP(g, [[0, 1560], [1080, 1540], [1080, 1920], [0, 1920]]);
      K.place(g, 480, 1790, 0.72, () => { PK.man(g, R, ri, ro); g.fillStyle = R(blade); fillP(g, bladeP); g.fillStyle = R(rune); fillP(g, band([[h[0] + 20, h[1] - 40], [h[0] + 200, h[1] - 240]], 14, 10)); g.fillStyle = R(ri.skin); K.hand(g, h, 28); }); },
    details: (c) => { K.place(c, 480, 1790, 0.72, () => { c.save(); c.beginPath(); c.rect(0, 0, 1080, 2000); c.clip(); PK.manLines(c, ro, { mood: "sad", mouth: "frown", iris: ["#3a2a1a", "#c08a40", "#0a0604"] }); c.restore(); }); },
    glow: (c) => glowOn(c, () => { halo(c, 480 + (h[0] + 140 - 520) * 0.72, 1790 + (h[1] - 140 - 1716) * 0.72, 300, 0.5, "120,255,170"); motes(c, 21, 50, "160,255,190"); }),
  };
};
// ---------------------------------------------------------------- 10 · alone under the maple at dusk
export const regret = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#c07a8a", shade: "#2a1430", cut: 0.4, tone: lin(0, 1300, 0, 0, 0.9, 0.2), grain: 0.1 };
  const lt = lightOn(800, 900, 1200), field = add("#6a4a5a", "#1a0e18", lin(0, 1500, 0, 1920, 0.7, 0.25), 0.5, 0.06), trunk = add("#3a2020", "#0e0606", flat(0.4)), crown = add("#c84a3a", "#4a1010", rad(400, 600, 700, 0.85, 0.3), 0.5, 0.1);
  const yi = yIds(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "hang", bladeAng: 1.5 };
  return {
    key: "yasuo:regret", seed: 139, regs, noLine: [1],
    paint: (g, R) => { maple(g, 300, 1580, 1.4, R, trunk, crown); g.fillStyle = R(field); fillP(g, [[0, 1580], [1080, 1560], [1080, 1920], [0, 1920]]); K.place(g, 600, 1790, 0.76, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 600, 1790, 0.76, () => YK.yasuoLines(c, yo, { mood: "sad", mouth: "frown" })); },
    glow: (c) => glowOn(c, () => { halo(c, 900, 1300, 500, 0.3, "255,170,140"); }),
    over: (c: Ctx) => leaves(c, 23, 30, "#d04a3a"),
  } as Scene;
};
// ---------------------------------------------------------------- 11 · in the snow: Taliyah and the maple seed
export const snow = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#d8e4f0", shade: "#5a6a8a", cut: 0.4, tone: rad(540, 400, 1400, 0.95, 0.3), grain: 0.08 };
  const lt = lightOn(540, 900, 1200), peaks = add("#f0f4fa", "#7a8aa0", lin(0, 700, 0, 1400, 0.9, 0.4), 0.5, 0.05), ground = add("#f4f8ff", "#9aa8c0", lin(0, 1500, 0, 1920, 0.95, 0.5), 0.5, 0.04), seed = add("#ffb040", "#a0400a", flat(0.9));
  const ti: PK.ManIds = { skin: add("#b07a4a", "#4a2a14", lt, 0.44), hair: add("#2a1a14", "#080404", lt), coat: add("#e0b050", "#6a4a10", lt), legs: add("#5a3a6a", "#1a0e20", lt), boots: add("#6a4a2a", "#1a0e06", lt), hat: add("#000", "#000", lt), vest: add("#4a7ab0", "#10203a", lt) };
  const to: PK.ManOpts = { hat: "none", armR: "reach", armL: "hang" }, yi = yIds(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "out", bladeAng: 1.4 }, sh = K.armPts("out", false)[2];
  return {
    key: "yasuo:snow", seed: 141, regs, noLine: [1, peaks],
    paint: (g, R) => { g.fillStyle = R(peaks); fillP(g, [[0, 1300], [260, 800], [420, 1000], [640, 700], [900, 1050], [1080, 900], [1080, 1500], [0, 1500]]); g.fillStyle = R(ground); fillP(g, [[0, 1560], [1080, 1540], [1080, 1920], [0, 1920]]);
      K.place(g, 290, 1800, 0.62, () => { g.fillStyle = R(ti.hair); fillP(g, band(curve([330, 900], [280, 1100], [320, 1300], [290, 1480], 12), 40, 24)); fillP(g, band(curve([710, 900], [760, 1100], [720, 1300], [750, 1480], 12), 40, 24)); PK.man(g, R, ti, to); }, true);
      K.place(g, 720, 1800, 0.72, () => { YK.yasuo(g, R, yi, yo); g.fillStyle = R(seed); fillP(g, [[sh[0] - 20, sh[1] - 30], [sh[0] - 90, sh[1] - 60], [sh[0] - 60, sh[1] - 10]]); fillP(g, ell(sh[0] - 20, sh[1] - 30, 16, 14, 10)); }); },
    details: (c) => { K.place(c, 290, 1800, 0.62, () => PK.manLines(c, to, { mood: "happy", mouth: "open", iris: ["#3a2a1a", "#8a6a3a", "#0a0604"] }), true); K.place(c, 720, 1800, 0.72, () => YK.yasuoLines(c, yo, { mood: "soft", mouth: "smile" })); },
    glow: (c) => glowOn(c, () => { halo(c, 720 + (sh[0] - 20 - 520) * 0.72, 1800 + (sh[1] - 30 - 1716) * 0.72, 100, 0.6, "255,190,90"); motes(c, 25, 140, "255,255,255", 0, 1920, 2, 6); }),
  };
};
// ---------------------------------------------------------------- 12 · Yone returned, masked, under the moon
export const yoneBack = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a7ab0", shade: "#040c1e", cut: 0.4, tone: rad(700, 400, 1300, 0.95, 0.05), grain: 0.12 };
  const lt = lightOn(700, 700, 1200), moon = add("#f4faff", "#a0c0e0", flat(0.95)), dunes = add("#3a3a5a", "#0a0a16", lin(0, 1400, 0, 1920, 0.6, 0.2), 0.5, 0.07);
  const oi = oIds(add, lt), oo: YK.YoneOpts = { armR: "sword", armL: "hang", masked: true, blades: 2, bladeAng: -1.45, spiritAng: 1.75 };
  return {
    key: "yasuo:yone", seed: 143, regs, noLine: [1, moon],
    paint: (g, R) => { g.fillStyle = R(moon); fillP(g, ell(760, 380, 150, 150, 40)); g.fillStyle = R(dunes); fillP(g, [[0, 1560], [400, 1500], [1080, 1580], [1080, 1920], [0, 1920]]); K.place(g, 520, 1790, 0.8, () => YK.yone(g, R, oi, oo)); },
    details: (c) => { K.place(c, 520, 1790, 0.8, () => YK.yoneLines(c, oo)); },
    glow: (c) => glowOn(c, () => { halo(c, 760, 380, 460, 0.35, "200,230,255"); const h = K.armPts("hang", false)[2]; halo(c, 520 + (h[0] - 520) * 0.8, 1790 + (h[1] + 200 - 1716) * 0.8, 260, 0.5, "255,60,160"); halo(c, 520 + (420 - 520) * 0.8, 1790 + (850 - 1716) * 0.8, 70, 0.8, "120,230,255"); halo(c, 520 + (620 - 520) * 0.8, 1790 + (850 - 1716) * 0.8, 70, 0.8, "120,230,255"); }),
    over: (c: Ctx) => leaves(c, 27, 24, "#e06a8a"),
  } as Scene;
};
// ---------------------------------------------------------------- 13 · the road home at sunset
export const road = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#f0a060", shade: "#5a2a3a", cut: 0.4, tone: lin(0, 1200, 0, 0, 0.98, 0.3), grain: 0.1 };
  const lt = lightOn(540, 900, 1200), sun = add("#fff0c0", "#ffb060", flat(0.95)), hills = add("#8a4a4a", "#2a0e14", flat(0.4)), houses = add("#5a2a2a", "#1a0808", flat(0.3)), path = add("#d8a070", "#5a3020", lin(0, 1300, 0, 1920, 0.85, 0.35), 0.5, 0.05), field = add("#a05a3a", "#3a1410", lin(0, 1300, 0, 1920, 0.8, 0.3), 0.5, 0.06);
  const yi = yIds(add, lt), yo: YK.YasOpts = { armR: "hang", armL: "hang", blade: false };
  return {
    key: "yasuo:road", seed: 145, regs, noLine: [1, sun, hills, houses],
    paint: (g, R) => { g.fillStyle = R(sun); fillP(g, ell(540, 1080, 160, 160, 40)); g.fillStyle = R(hills); fillP(g, [[0, 1160], [300, 1100], [700, 1140], [1080, 1080], [1080, 1300], [0, 1300]]); g.fillStyle = R(houses); roofs(g, 1220, 13);
      g.fillStyle = R(field); fillP(g, [[0, 1240], [1080, 1240], [1080, 1920], [0, 1920]]); g.fillStyle = R(path); fillP(g, [[500, 1240], [580, 1240], [700, 1500], [900, 1920], [180, 1920], [380, 1500]]); K.place(g, 540, 1830, 0.62, () => YK.yasuo(g, R, yi, yo)); },
    details: (c) => { K.place(c, 540, 1830, 0.62, () => YK.yasuoLines(c, yo, { mood: "soft", mouth: "flat" })); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1080, 600, 0.4, "255,200,120"); }),
    over: (c: Ctx) => leaves(c, 29, 20),
  } as Scene;
};

// boards may carry `over` (falling leaves drawn over the ink); fold it into details for coverKit
export const wo = (mk: () => Scene) => (): Scene => { const s = mk() as Scene & { over?: (c: Ctx) => void }; return s.over ? { ...s, details: (c: Ctx) => { s.details?.(c); s.over!(c); } } : s; };
export const ALL: [string, () => Scene][] = ([["hero", hero], ["brothers", brothers], ["souma", souma], ["drums", drums], ["dead", dead], ["fugitive", fugitive], ["duel", duel], ["fallen", fallen], ["riven", riven], ["regret", regret], ["snow", snow], ["yone", yoneBack], ["road", road]] as [string, () => Scene][]).map(([k, m]) => [k, wo(m)]);
