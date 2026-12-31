// AATROX LORE · the scene boards of LoL lore ep.4, in the series' cover hand (coverKit.ts) with the cast of
// aatroxKit.ts.
import type { Ctx } from "./core";
import { rng } from "./core";
import { lin, rad, flat } from "./scratchKit";
import type { CReg, Scene } from "./coverKit";
import { W } from "./coverKit";
import * as K from "./chibiKit";
import * as AK from "./aatroxKit";

const TAU = Math.PI * 2;
const { fillP, ell } = K;
type Tone = (x: number, y: number) => number;
const alloc = () => { let n = 2;
  const regs: Record<number, CReg> = {}; const add = (lit: string, shade: string, tone: Tone, cut = 0.5, grain = 0.05): number => { const id = n++; regs[id] = { lit, shade, tone, cut, grain }; return id; }; return { regs, add }; };
type Add = ReturnType<typeof alloc>["add"];
const lightOn = (x: number, y: number, r: number, hi = 0.92, lo = 0.28) => rad(x - 80, y - 120, r, hi, lo);
const halo = (c: Ctx, x: number, y: number, r: number, a: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const glowOn = (c: Ctx, fn: () => void) => { c.save(); c.globalCompositeOperation = "lighter"; fn(); c.restore(); };
const embers = (c: Ctx, seed: number, n: number, col: string, y0 = 0, y1 = 1920) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0), s = 2 + r() * 5; c.fillStyle = `rgba(${col},${0.3 + r() * 0.6})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } };
export const aIds = (add: Add, lt: Tone, asc = false): AK.AIds => { const C = asc ? AK.ascCols : AK.darkinCols; const m = (k: keyof typeof C, cut = 0.5) => add(C[k][0], C[k][1], lt, cut); return { skin: m("skin", 0.44), flesh: m("flesh"), armour: m("armour"), helm: m("helm"), horn: m("horn"), wing: m("wing"), wingBone: m("wingBone"), core: add(C.core[0], C.core[1], flat(0.85)), blade: m("blade"), edge: m("edge") }; };

// ---------------------------------------------------------------- 1 · the Darkin Blade on a battlefield (hook, title, end)
export const hero = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#c04030", shade: "#100408", cut: 0.4, tone: rad(700, 600, 1400, 0.9, 0.05), grain: 0.14 };
  const ground = add("#4a2a2e", "#0e0608", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), swords = add("#3a3438", "#0a080a", flat(0.4));
  const ai = aIds(add, lightOn(600, 900, 1100));
  const ao: AK.AOpts = { armR: "sword", armL: "claw" };
  return {
    key: "aatrox:hero", seed: 81, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(ground); fillP(g, [[0, 1600], [400, 1560], [1080, 1620], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(swords); [[90, 1620, 0.2], [230, 1600, -0.15], [880, 1640, 0.25], [1010, 1610, -0.1]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); fillP(g, [[-8, 0], [8, 0], [6, -160], [0, -190], [-6, -160]]); fillP(g, [[-30, -130], [30, -130], [30, -118], [-30, -118]]); g.restore(); });
      K.place(g, 540, 1760, 0.82, () => AK.aatrox(g, R, ai, ao));
    },
    details: (c) => { K.place(c, 540, 1760, 0.82, () => AK.aatroxLines(c, ao)); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1760 + (1170 - 1716) * 0.82, 200, 0.5, "255,70,40"); embers(c, 3, 70, "255,110,60"); }),
  };
};
// ---------------------------------------------------------------- 2 · the Ascended of Shurima (before the fall)
export const ascended = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#ffe0a0", shade: "#c0703a", cut: 0.4, tone: rad(540, 500, 1400, 0.98, 0.3), grain: 0.08 };
  const dunes = add("#f0c080", "#a0683a", lin(0, 1400, 0, 1920, 0.85, 0.4), 0.5, 0.05), disc = add("#fff4c0", "#ffc040", flat(0.9));
  const ai = aIds(add, lightOn(540, 900, 1200), true);
  const ao: AK.AOpts = { armR: "raise", armL: "out", ascended: true };
  return {
    key: "aatrox:ascended", seed: 83, regs, noLine: [1, disc],
    paint: (g, R) => {
      g.fillStyle = R(disc); fillP(g, ell(540, 520, 260, 260, 48));
      g.fillStyle = R(dunes); fillP(g, [[0, 1580], [300, 1520], [700, 1570], [1080, 1510], [1080, 1920], [0, 1920]]);
      K.place(g, 540, 1760, 0.8, () => AK.aatrox(g, R, ai, ao));
    },
    details: (c) => { K.place(c, 540, 1760, 0.8, () => AK.aatroxLines(c, ao)); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 520, 600, 0.4, "255,230,150"); embers(c, 5, 40, "255,240,190"); }),
  };
};
