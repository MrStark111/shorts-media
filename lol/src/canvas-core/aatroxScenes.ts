// AATROX LORE · the scene boards of LoL lore ep.4, in the series' cover hand (coverKit.ts) with the cast of
// aatroxKit.ts.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { lin, rad, flat } from "./scratchKit";
import type { CReg, Scene } from "./coverKit";
import { W } from "./coverKit";
import * as K from "./chibiKit";
import * as AK from "./aatroxKit";
import * as PK from "./pykeKit";

const TAU = Math.PI * 2;
const { fillP, ell, band } = K;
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

// ---------------------------------------------------------------- shared bits
const ruinsPillars = (g: Ctx, y: number, seed: number) => { const r = rng(seed); for (let x = 20; x < 1080; x += 150 + r() * 90) { const h = 160 + r() * 260, w = 50 + r() * 30, tilt = (r() - 0.5) * 0.25; g.save(); g.translate(x, y); g.rotate(tilt); fillP(g, [[-w / 2, 0], [w / 2, 0], [w / 2 - 6, -h], [w / 2 + 14, -h - 20], [-w / 2 - 14, -h - 20], [-w / 2 + 6, -h]]); if (r() < 0.5) fillP(g, [[-w / 2 - 14, -h - 20], [w / 2 + 14, -h - 20], [w / 2 + 4, -h - 60], [-w / 2 + 10, -h - 44]]); g.restore(); } };
const fleeing = (g: Ctx, xs: number[], y: number, s: number) => xs.forEach((x, i) => { const d = i % 2 ? 1 : -1; g.save(); g.translate(x, y); g.scale(s * d, s); fillP(g, ell(0, -230, 40, 44, 14)); fillP(g, [[-50, -190], [50, -190], [70, -60], [30, -60], [60, 0], [20, 0], [0, -50], [-30, 0], [-70, 0], [-50, -80]]); fillP(g, band([[30, -170], [120, -230]], 20, 14)); fillP(g, band([[-30, -170], [-110, -120]], 20, 14)); g.restore(); });
const voidBeast = (g: Ctx, x: number, y: number, s: number) => { g.save(); g.translate(x, y); g.scale(s, s); fillP(g, [[-260, 300], [-300, 60], [-220, -160], [-80, -300], [60, -320], [220, -220], [300, -40], [280, 300]]);
  [[-200, -160, -360, -420], [0, -300, -40, -560], [180, -220, 360, -480], [280, 0, 520, -120], [-290, 40, -520, -60]].forEach(([a, b, c2, d]) => fillP(g, [[a - 40, b + 20], [c2, d], [a + 40, b - 10]])); g.restore(); };
const voidEyes = (c: Ctx, x: number, y: number, s: number) => { [[-110, -80, 46], [60, -140, 36], [150, 10, 30], [-40, 60, 26], [-180, 90, 22]].forEach(([dx, dy, r]) => { c.fillStyle = "#ffd6ff"; c.beginPath(); c.ellipse(x + dx * s, y + dy * s, r * s, r * s * 0.6, 0, 0, TAU); c.fill(); c.fillStyle = "#3a0050"; c.beginPath(); c.ellipse(x + dx * s, y + dy * s, r * s * 0.25, r * s * 0.55, 0, 0, TAU); c.fill(); }); };
const stars = (c: Ctx, seed: number, n: number, y1 = 1100) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * y1, s = 1 + r() * 3; c.fillStyle = `rgba(255,250,235,${0.4 + r() * 0.6})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } };
const otherCols = { skin: ["#bfe0d0", "#3a6a5a"], flesh: ["#5aa08a", "#143a30"], armour: ["#4a7a8a", "#0e2228"], helm: ["#5a8a9a", "#102a30"], horn: ["#d8e8e0", "#5a6a66"], wing: ["#7ab8a8", "#183a34"], wingBone: ["#2a4a48", "#08100e"], core: ["#a0fff0", "#20a090"], blade: ["#3a5a60", "#0a1214"], edge: ["#80a8b0", "#203034"] } as const;

// ---------------------------------------------------------------- 3 · the Ascended against the Void (Icathia)
export const voidWar = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#8a4ab0", shade: "#14061e", cut: 0.4, tone: rad(300, 500, 1300, 0.9, 0.05), grain: 0.12 };
  const ground = add("#4a3050", "#0e0614", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), beast = add("#6a1a8a", "#12001e", rad(800, 900, 700, 0.8, 0.1), 0.5, 0.1);
  const ai = aIds(add, lightOn(300, 800, 1100), true), ao: AK.AOpts = { armR: "raise", armL: "claw", ascended: true, spread: 0.85 };
  return {
    key: "aatrox:void", seed: 85, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(beast); voidBeast(g, 820, 1160, 1.05); g.fillStyle = R(ground); fillP(g, [[0, 1620], [500, 1580], [1080, 1640], [1080, 1920], [0, 1920]]); K.place(g, 360, 1770, 0.7, () => AK.aatrox(g, R, ai, ao)); },
    details: (c) => { K.place(c, 360, 1770, 0.7, () => AK.aatroxLines(c, ao, { mood: "angry", mouth: "grit" })); voidEyes(c, 820, 1160, 1.05); },
    glow: (c) => glowOn(c, () => { halo(c, 360, 900, 420, 0.35, "255,220,140"); halo(c, 820, 1100, 500, 0.3, "200,60,255"); embers(c, 7, 50, "220,120,255"); }),
  };
};
// ---------------------------------------------------------------- 4 · Shurima falls: ruins under a broken Sun Disc
export const fall = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#e0904a", shade: "#3a1408", cut: 0.4, tone: rad(540, 500, 1300, 0.9, 0.15), grain: 0.12 };
  const disc = add("#ffd070", "#a05a10", rad(540, 560, 300, 0.9, 0.3)), ruins = add("#a0623a", "#2a120a", lin(0, 900, 0, 1600, 0.7, 0.2), 0.5, 0.08), sand = add("#c88a4a", "#4a2410", lin(0, 1500, 0, 1920, 0.8, 0.3), 0.5, 0.06);
  return {
    key: "aatrox:fall", seed: 87, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(disc); fillP(g, [[540, 300], [740, 380], [800, 560], [700, 600], [620, 520], [560, 640], [470, 560], [330, 640], [300, 460], [400, 330]]); fillP(g, [[700, 620], [800, 600], [780, 700]]); g.fillStyle = R(ruins); ruinsPillars(g, 1560, 4); fillP(g, [[200, 1560], [300, 1300], [420, 1240], [460, 1560]]); g.fillStyle = R(sand); fillP(g, [[0, 1540], [400, 1500], [1080, 1560], [1080, 1920], [0, 1920]]); },
    details: (c) => { c.strokeStyle = "#5a2a08"; c.lineWidth = 6; K.line(c, [[540, 300], [560, 420], [520, 500], [560, 640]]); K.line(c, [[740, 380], [640, 470], [620, 520]]); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 480, 500, 0.35, "255,190,90"); embers(c, 9, 60, "255,160,80", 600, 1700); }),
  };
};
// ---------------------------------------------------------------- 5 · the Ascended turn on each other; mortals flee
export const war = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#c05a30", shade: "#1a0606", cut: 0.4, tone: rad(540, 700, 1300, 0.9, 0.05), grain: 0.14 };
  const ground = add("#5a3020", "#120606", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), folk = add("#2a1410", "#0a0404", flat(0.3));
  const lt = lightOn(540, 800, 1200), ai = aIds(add, lt), C = otherCols, m = (k: keyof typeof C) => add(C[k][0], C[k][1], lt);
  const oi: AK.AIds = { skin: m("skin"), flesh: m("flesh"), armour: m("armour"), helm: m("helm"), horn: m("horn"), wing: m("wing"), wingBone: m("wingBone"), core: add(C.core[0], C.core[1], flat(0.85)), blade: m("blade"), edge: m("edge") };
  const ao: AK.AOpts = { armR: "out", armL: "claw", spread: 0.7 }, oo: AK.AOpts = { armR: "out", armL: "claw", spread: 0.7 };
  return {
    key: "aatrox:war", seed: 89, regs, noLine: [1, folk],
    paint: (g, R) => { g.fillStyle = R(ground); fillP(g, [[0, 1580], [540, 1540], [1080, 1600], [1080, 1920], [0, 1920]]); K.place(g, 790, 1560, 0.58, () => AK.aatrox(g, R, oi, oo), true); K.place(g, 290, 1560, 0.58, () => AK.aatrox(g, R, ai, ao)); g.fillStyle = R(folk); fleeing(g, [120, 300, 470, 640, 820, 980], 1880, 0.9); },
    details: (c) => { K.place(c, 790, 1560, 0.58, () => AK.aatroxLines(c, oo, { mood: "angry", iris: ["#0a4a40", "#60ffd0", "#021a16"], glow: "rgba(80,255,200,0.8)" }), true); K.place(c, 290, 1560, 0.58, () => AK.aatroxLines(c, ao, { mood: "angry" })); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 820, 260, 0.6, "255,240,200"); halo(c, 540, 820, 600, 0.2, "255,120,60"); embers(c, 11, 80, "255,120,60"); }),
  };
};
// ---------------------------------------------------------------- 6 · Targon's secret: mortals seal a blade in a circle of runes under the twilight star
export const targon = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a3a8a", shade: "#04041a", cut: 0.4, tone: lin(0, 0, 0, 1600, 0.2, 0.8), grain: 0.1 };
  const peak = add("#4a4a7a", "#0a0a20", lin(0, 500, 0, 1600, 0.7, 0.2), 0.5, 0.07), folk = add("#1a1430", "#06040e", flat(0.3)), blade = add("#8a8094", "#2a2430", flat(0.6)), vein = add("#ff5a3a", "#a00808", flat(0.85)), rune = add("#c0a0ff", "#6a40c0", flat(0.9));
  return {
    key: "aatrox:targon", seed: 91, regs, noLine: [1, folk, rune],
    paint: (g, R) => { g.fillStyle = R(peak); fillP(g, [[0, 1500], [300, 1100], [480, 620], [560, 560], [680, 760], [860, 1100], [1080, 1300], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(rune); fillP(g, ell(540, 1620, 330, 90, 48)); g.fillStyle = R(peak); fillP(g, ell(540, 1620, 300, 74, 48));
      g.fillStyle = R(blade); fillP(g, AK.bladeShape([540, 900], 1.57).body); g.fillStyle = R(vein); fillP(g, AK.bladeShape([540, 900], 1.57).vein); g.fillStyle = R(folk); [[230, 1720, 1], [850, 1720, -1], [140, 1800, 1], [940, 1800, -1]].forEach(([x, y, d]) => { g.save(); g.translate(x, y); g.scale(d * 0.9, 0.9); fillP(g, ell(0, -260, 44, 48, 14)); fillP(g, [[-30, -300], [0, -340], [30, -300]]); fillP(g, [[-70, -220], [70, -220], [100, 0], [-100, 0]]); fillP(g, band([[40, -190], [180, -260]], 22, 16)); g.restore(); }); },
    details: (c) => { c.strokeStyle = "rgba(220,200,255,0.8)"; c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, x = 540 + Math.cos(a) * 315, y = 1620 + Math.sin(a) * 82; K.line(c, [[x - 8, y - 10], [x, y + 10], [x + 8, y - 10]]); } },
    glow: (c) => glowOn(c, () => { stars(c, 13, 160); halo(c, 760, 330, 200, 0.6, "255,170,230"); halo(c, 760, 330, 60, 0.9, "255,240,250"); halo(c, 540, 1600, 400, 0.35, "180,140,255"); halo(c, 540, 1250, 260, 0.35, "255,80,60"); }),
  };
};
// ---------------------------------------------------------------- 7 · the prison: the blade alone in the dark, the eye open
export const sealed = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#2a0a10", shade: "#020002", cut: 0.4, tone: rad(540, 1000, 900, 0.7, 0.0), grain: 0.12 };
  const blade = add("#3e3440", "#060406", rad(500, 900, 700, 0.8, 0.2), 0.5, 0.06), edge = add("#6a5a66", "#14101a", flat(0.5)), core = add("#ff5a3a", "#a00808", flat(0.85)), hilt = add("#2a2430", "#060408", flat(0.4)), chain = add("#5a5660", "#141218", flat(0.5));
  const bs = AK.bladeShape([540, 520], 1.57);
  return {
    key: "aatrox:sealed", seed: 93, regs, noLine: [1],
    paint: (g, R) => { g.save(); g.translate(540, 900); g.scale(1.35, 1.35); g.translate(-540, -900); g.fillStyle = R(blade); fillP(g, bs.body); g.fillStyle = R(edge); fillP(g, bs.edge); g.fillStyle = R(core); fillP(g, bs.vein); g.fillStyle = R(hilt); fillP(g, bs.hilt); g.restore();
      g.fillStyle = R(chain); [[[-40, 700], [1120, 1100]], [[-40, 1200], [1120, 820]]].forEach(([a, b]) => { for (let k = 0; k <= 14; k++) { const t = k / 14, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * 60; fillP(g, ell(x, y, 34, 18, 14)); } }); },
    details: (c) => { c.fillStyle = "#ffcf40"; c.beginPath(); c.ellipse(540, 450, 22, 30, 0, 0, TAU); c.fill(); c.fillStyle = "#1a0000"; c.beginPath(); c.ellipse(540, 450, 6, 24, 0, 0, TAU); c.fill(); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 900, 520, 0.3, "255,40,30"); halo(c, 540, 450, 120, 0.7, "255,170,60"); embers(c, 15, 40, "255,80,50"); }),
  };
};
// ---------------------------------------------------------------- 8 · the first host: a desperate soldier takes the blade
export const host = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#8a5a5a", shade: "#160808", cut: 0.4, tone: rad(700, 600, 1300, 0.85, 0.1), grain: 0.14 };
  const lt = lightOn(600, 900, 1100), ground = add("#4a2e2a", "#0e0606", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), swords = add("#3a3438", "#0a080a", flat(0.4));
  const si: PK.ManIds = { skin: add("#e8b898", "#7a4a36", lt, 0.44), hair: add("#5a3a26", "#140a06", lt), coat: add("#6a7080", "#161a22", lt), legs: add("#4a4a52", "#101014", lt), boots: add("#3a2a20", "#0a0604", lt), hat: add("#8a8a92", "#2a2a30", lt), trim: add("#a0402a", "#3a0e08", lt) };
  const blade = add("#2e2a34", "#060408", lt), edge = add("#5a5260", "#14101a", lt), core = add("#ff6a3a", "#c01010", flat(0.85));
  const so: PK.ManOpts = { hat: "cap", armR: "reach", armL: "hang" }, h = K.armPts("reach", true)[2], bs = AK.bladeShape([h[0] + 10, h[1]], 1.3);
  return {
    key: "aatrox:host", seed: 95, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(ground); fillP(g, [[0, 1600], [500, 1570], [1080, 1620], [1080, 1920], [0, 1920]]); g.fillStyle = R(swords); [[90, 1640, 0.3], [960, 1630, -0.2], [820, 1700, 0.15]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); fillP(g, [[-8, 0], [8, 0], [6, -160], [0, -190], [-6, -160]]); g.restore(); });
      K.place(g, 440, 1780, 0.72, () => { PK.man(g, R, si, so); g.fillStyle = R(blade); fillP(g, bs.body); g.fillStyle = R(edge); fillP(g, bs.edge); g.fillStyle = R(core); fillP(g, bs.vein); g.fillStyle = R(si.skin); K.hand(g, h, 28); }); },
    details: (c) => { K.place(c, 440, 1780, 0.72, () => { PK.manLines(c, so, { mood: "shock", mouth: "open" }); c.strokeStyle = "rgba(220,30,30,0.95)"; c.lineWidth = 8; const s0 = K.armPts("reach", true); [[0, 0], [20, -30], [-24, 24]].forEach(([dx, dy]) => { c.beginPath(); c.moveTo(h[0] + dx, h[1] + dy); c.bezierCurveTo(s0[1][0] + 60 + dx, s0[1][1] - 60, s0[1][0] - 40, s0[1][1] + 40 + dy, s0[0][0] + dx, s0[0][1] + 20); c.stroke(); }); }); },
    glow: (c) => glowOn(c, () => { halo(c, 440 + (h[0] - 520) * 0.72, 1780 + (h[1] - 1716) * 0.72, 300, 0.5, "255,50,40"); embers(c, 17, 50, "255,90,60"); }),
  };
};
// ---------------------------------------------------------------- 9 · host after host: the Darkin among the husks
export const husks = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#5a2026", shade: "#0a0204", cut: 0.4, tone: rad(540, 700, 1200, 0.85, 0.05), grain: 0.14 };
  const ground = add("#3a2226", "#0a0406", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), ash = add("#8a7a76", "#2a2020", lin(0, 1500, 0, 1900, 0.7, 0.3), 0.5, 0.1);
  const ai = aIds(add, lightOn(540, 900, 1100)), ao: AK.AOpts = { armR: "plant", armL: "fist", spread: 0.8 };
  return {
    key: "aatrox:husks", seed: 97, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(ground); fillP(g, [[0, 1600], [540, 1570], [1080, 1610], [1080, 1920], [0, 1920]]); K.place(g, 540, 1720, 0.76, () => AK.aatrox(g, R, ai, ao)); g.fillStyle = R(ash); [[140, 1820, 1.2], [930, 1800, 1], [320, 1880, 0.8], [770, 1890, 0.9]].forEach(([x, y, s]) => { fillP(g, [[x - 120 * s, y], [x - 60 * s, y - 70 * s], [x, y - 110 * s], [x + 70 * s, y - 60 * s], [x + 130 * s, y]]); fillP(g, ell(x - 30 * s, y - 120 * s, 32 * s, 30 * s, 12)); }); },
    details: (c) => { K.place(c, 540, 1720, 0.76, () => AK.aatroxLines(c, ao, { mood: "angry", mouth: "grit" })); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1240, 300, 0.4, "255,60,40"); embers(c, 19, 90, "200,190,180"); }),
  };
};
// ---------------------------------------------------------------- 10 · Aatrox against the Aspect of War on Targon, the constellation going out
export type PanIds = PK.ManIds & { gold: number; plume: number; shield: number; spear: number };
export const pantheon = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#2a2a6a", shade: "#04041a", cut: 0.4, tone: lin(0, 0, 0, 1700, 0.25, 0.8), grain: 0.1 };
  const lt = lightOn(700, 900, 1200), slope = add("#4a4a6a", "#0a0a1a", lin(0, 1400, 0, 1920, 0.6, 0.2), 0.5, 0.07);
  const ai = aIds(add, lt), ao: AK.AOpts = { armR: "out", armL: "claw", spread: 0.7 };
  const pi = { skin: add("#e0a880", "#6a3a22", lt, 0.44), hair: add("#3a2a20", "#100a06", lt), coat: add("#a83030", "#2a0808", lt), legs: add("#6a4a30", "#1a100a", lt), boots: add("#c89a40", "#4a3008", lt), hat: add("#d0a040", "#4a3008", lt), gold: add("#f0c050", "#6a4408", lt), plume: add("#d02a2a", "#4a0606", lt), shield: add("#e0b040", "#5a3a08", lt), spear: add("#8a6a4a", "#2a1a0a", lt) };
  const po: PK.ManOpts = { hat: "none", armR: "spear", armL: "out" };
  const helm = (g: Ctx, R: K.R) => { g.fillStyle = R(pi.plume); fillP(g, [[480, 560], [520, 420], [640, 400], [780, 470], [700, 520], [600, 520]]); g.fillStyle = R(pi.gold); fillP(g, [[290, 900], [300, 740], [380, 650], [520, 610], [660, 650], [740, 740], [750, 900], [690, 880], [670, 780], [560, 770], [560, 980], [480, 980], [480, 770], [370, 780], [350, 880]]); };
  const shieldAt = K.armPts("out", false)[2], spearH = K.armPts("spear", true)[2];
  return {
    key: "aatrox:pantheon", seed: 99, regs, noLine: [1],
    paint: (g, R) => { g.fillStyle = R(slope); fillP(g, [[0, 1500], [540, 1420], [1080, 1460], [1080, 1920], [0, 1920]]);
      K.place(g, 790, 1720, 0.62, () => { PK.man(g, R, pi, po); helm(g, R); g.fillStyle = R(pi.spear); fillP(g, band([[spearH[0] - 20, spearH[1] + 260], [spearH[0] + 10, spearH[1] - 380]], 18, 14)); g.fillStyle = R(pi.gold); fillP(g, [[spearH[0] - 10, spearH[1] - 380], [spearH[0] + 40, spearH[1] - 420], [spearH[0] + 20, spearH[1] - 520], [spearH[0] - 20, spearH[1] - 410]]); g.fillStyle = R(pi.shield); fillP(g, ell(shieldAt[0] - 40, shieldAt[1], 170, 180, 40)); }, true);
      K.place(g, 270, 1720, 0.6, () => AK.aatrox(g, R, ai, ao)); },
    details: (c) => { K.place(c, 790, 1720, 0.62, () => { PK.manLines(c, po, { mood: "angry", mouth: "open" }); c.strokeStyle = "#7a4a08"; c.lineWidth = 6; c.beginPath(); c.arc(shieldAt[0] - 40, shieldAt[1], 120, 0, TAU); c.stroke(); c.beginPath(); c.arc(shieldAt[0] - 40, shieldAt[1], 40, 0, TAU); c.stroke(); }, true); K.place(c, 270, 1720, 0.6, () => AK.aatroxLines(c, ao, { mood: "angry", mouth: "grit" })); },
    glow: (c) => glowOn(c, () => { stars(c, 21, 140, 900); const pts: P[] = [[620, 200], [700, 280], [820, 250], [900, 360], [860, 480], [760, 430]]; c.strokeStyle = "rgba(255,210,120,0.35)"; c.lineWidth = 3; K.line(c, pts); pts.forEach(([x, y], i) => halo(c, x, y, 40, 0.7 - i * 0.1, "255,220,140")); halo(c, 640, 1250, 260, 0.45, "255,60,40"); }),
  };
};
// ---------------------------------------------------------------- 11 · oblivion: the Darkin opens his arms to the Void
export const oblivion = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#5a1a6a", shade: "#06000a", cut: 0.4, tone: rad(540, 500, 1200, 0.85, 0.0), grain: 0.14 };
  const ground = add("#2a1430", "#06020a", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08), beast = add("#4a0a6a", "#0a0014", flat(0.3));
  const ai = aIds(add, lightOn(540, 900, 1100)), ao: AK.AOpts = { armR: "reach", armL: "reach", spread: 1.05 };
  return {
    key: "aatrox:oblivion", seed: 101, regs, noLine: [1, beast],
    paint: (g, R) => { g.fillStyle = R(beast); voidBeast(g, 540, 520, 1.3); g.fillStyle = R(ground); fillP(g, [[0, 1620], [540, 1590], [1080, 1630], [1080, 1920], [0, 1920]]); K.place(g, 540, 1780, 0.74, () => AK.aatrox(g, R, ai, ao)); },
    details: (c) => { voidEyes(c, 540, 520, 1.3); K.place(c, 540, 1780, 0.74, () => AK.aatroxLines(c, ao)); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 520, 600, 0.35, "190,60,255"); halo(c, 540, 1150, 260, 0.45, "255,60,40"); embers(c, 23, 70, "210,120,255"); }),
  };
};
// ---------------------------------------------------------------- 12 · war wherever he goes: a burning village behind him
export const roam = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#e06a2a", shade: "#2a0804", cut: 0.4, tone: lin(0, 1300, 0, 0, 0.95, 0.2), grain: 0.14 };
  const houses = add("#3a1a14", "#0a0404", flat(0.3)), fire = add("#ffd060", "#ff4a10", flat(0.9)), ground = add("#4a2418", "#0e0404", lin(0, 1500, 0, 1920, 0.6, 0.2), 0.5, 0.08);
  const ai = aIds(add, lightOn(540, 1000, 1100)), ao: AK.AOpts = { armR: "sword", armL: "hang", spread: 0.9 };
  return {
    key: "aatrox:roam", seed: 103, regs, noLine: [1, houses, fire],
    paint: (g, R) => { const r = rng(5); g.fillStyle = R(fire); for (let x = 0; x < 1100; x += 140) { const h = 200 + r() * 260; fillP(g, [[x - 40, 1300], [x, 1300 - h], [x + 30, 1240 - h * 0.6], [x + 70, 1300 - h * 0.9], [x + 110, 1300]]); }
      g.fillStyle = R(houses); for (let x = -20; x < 1100; x += 200) { fillP(g, [[x, 1560], [x, 1360], [x + 80, 1280], [x + 170, 1360], [x + 170, 1560]]); }
      g.fillStyle = R(ground); fillP(g, [[0, 1560], [1080, 1560], [1080, 1920], [0, 1920]]); K.place(g, 540, 1800, 0.78, () => AK.aatrox(g, R, ai, ao)); },
    details: (c) => { K.place(c, 540, 1800, 0.78, () => AK.aatroxLines(c, ao)); },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1200, 700, 0.3, "255,130,40"); embers(c, 25, 120, "255,170,80"); }),
  };
};
