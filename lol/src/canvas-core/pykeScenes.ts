// PYKE LORE · the scene boards of LoL lore ep.2, in the series' cover hand (coverKit.ts) with the cast of
// pykeKit.ts. Canon beats (official bio and "ORIGINS: Pyke"): the slaughter docks of Bilgewater, the
// harpooner, the jaull-fish and its gem sacs, swallowed while the captain cut his line in fear, the
// return as a spectre of vengeance, the endless list, the ship "the Terror" no one ever saw dock.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { lin, rad, flat } from "./scratchKit";
import type { CReg, Scene } from "./coverKit";
import { W, H } from "./coverKit";
import * as K from "./chibiKit";
import * as PK from "./pykeKit";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP, scallop } = K;
type Tone = (x: number, y: number) => number;
const alloc = () => { let n = 2; // id 1 is the background, set by each scene
  const regs: Record<number, CReg> = {}; const add = (lit: string, shade: string, tone: Tone, cut = 0.5, grain = 0.05): number => { const id = n++; regs[id] = { lit, shade, tone, cut, grain }; return id; }; return { regs, add }; };
type Add = ReturnType<typeof alloc>["add"];
const lightOn = (x: number, y: number, r: number, hi = 0.92, lo = 0.28) => rad(x - 80, y - 120, r, hi, lo);
const halo = (c: Ctx, x: number, y: number, r: number, a: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const glowOn = (c: Ctx, fn: () => void) => { c.save(); c.globalCompositeOperation = "lighter"; fn(); c.restore(); };
const bubbles = (c: Ctx, seed: number, n: number, y0 = 200, y1 = 1800, a = 0.5) => { const r = rng(seed); c.lineWidth = 3; for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0), s = 4 + r() * 16; c.strokeStyle = `rgba(200,250,255,${a * (0.4 + r() * 0.6)})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.stroke(); c.fillStyle = `rgba(230,255,255,${a * 0.6})`; c.beginPath(); c.arc(x - s * 0.35, y - s * 0.35, s * 0.25, 0, TAU); c.fill(); } };
const rays = (c: Ctx, x: number, n: number, a: number, seed: number) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x0 = x + (r() - 0.5) * 500, w = 40 + r() * 90, dx = (r() - 0.5) * 500; const g = c.createLinearGradient(0, 0, 0, 1500); g.addColorStop(0, `rgba(190,255,250,${a})`); g.addColorStop(1, "rgba(190,255,250,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + w, 0); c.lineTo(x0 + w + dx, 1500); c.lineTo(x0 + dx, 1500); c.closePath(); c.fill(); } };

// the cast's palettes
const deadIds = (add: Add, lt: Tone): PK.PykeIds => ({
  skin: add("#94aaa4", "#2a3a3c", lt, 0.44), band: add("#e0303e", "#5a0a14", lt), mask: add("#c02434", "#3a0610", lt, 0.5), coat: add("#2e525a", "#081418", lt, 0.52),
  legs: add("#2e3a3e", "#0a1012", lt), boots: add("#3e3e44", "#0e0e12", lt), sash: add("#a8202e", "#3a0810", lt), bone: add("#f6f0de", "#a09a84", lt, 0.44),
  medal: add("#d09a52", "#4a2a10", lt), steel: add("#e2f0ee", "#4a6a6c", lt, 0.5), shaft: add("#6a4428", "#1e1008", lt),
});
const liveIds = (add: Add, lt: Tone): PK.PykeIds => ({
  skin: add("#c08a5e", "#4e2c18", lt, 0.44), band: add("#e0303e", "#5a0a14", lt), coat: add("#6a4a2e", "#2a1a0e", lt), vest: add("#7a5432", "#2a180a", lt, 0.5),
  legs: add("#5e6274", "#1e1e28", lt), boots: add("#55361f", "#1a0e06", lt), sash: add("#b02634", "#3a0810", lt), steel: add("#e8eef0", "#6a7a84", lt, 0.5), shaft: add("#8a5a32", "#2e1608", lt),
});
const captainIds = (add: Add, lt: Tone): PK.ManIds => ({ skin: add("#f0c4a0", "#a8705a", lt, 0.44), hair: add("#5a3a2a", "#1e100a", lt), coat: add("#34508a", "#0e1a34", lt), legs: add("#d8ccb0", "#6a5e48", lt), boots: add("#2e2a30", "#0c0a10", lt), hat: add("#2a2430", "#08060a", lt), trim: add("#e8c060", "#8a6420", lt) });
const merchantIds = (add: Add, lt: Tone): PK.ManIds => ({ skin: add("#f2caa8", "#a8745e", lt, 0.44), hair: add("#8a8a90", "#3a3a40", lt), coat: add("#6a2a5a", "#200a1c", lt), vest: add("#e8c060", "#8a6420", lt), legs: add("#3a3446", "#121018", lt), boots: add("#1e1a22", "#08060a", lt), hat: add("#2a2430", "#08060a", lt) });
const ink = "#1a1018";

// ---------------------------------------------------------------- 1 · the Bloodharbor Ripper (hook, title, end)
export const hero = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3aa8a0", shade: "#04161a", cut: 0.4, tone: rad(540, 300, 1500, 0.85, 0.05), grain: 0.14 };
  const floor = add("#2a5a56", "#061416", lin(0, 1500, 0, 1920, 0.6, 0.2)), coin = add("#e8c060", "#6a4818", flat(0.7)), cup = add("#e8f2ee", "#7a9090", flat(0.66));
  const pi = deadIds(add, lightOn(540, 1000, 900));
  const po: PK.PykeOpts = { dead: true, armR: "sword", armL: "out", weapon: { kind: "blade", from: [810, 900], to: [900, 330] } };
  return {
    key: "pyke:hero", seed: 31, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(floor); fillP(g, [[0, 1560], [400, 1530], [1080, 1580], [1080, 1920], [0, 1920]]);
      K.place(g, 540, 1720, 0.84, () => PK.pyke(g, R, pi, po));
      g.fillStyle = R(coin); [[120, 1660, 0.2], [930, 1700, -0.3], [200, 1200, 0.6], [880, 1080, 1.1]].forEach(([x, y, a]) => fillP(g, ell(x, y, 34, 14 + Math.abs(Math.sin(a)) * 18, 20)));
      g.fillStyle = R(cup); fillP(g, [[60, 1500], [150, 1490], [140, 1580], [80, 1590]]); fillP(g, ell(980, 1460, 50, 20, 20));
    },
    details: (c) => {
      K.place(c, 540, 1720, 0.84, () => PK.pykeLines(c, po));
      c.strokeStyle = "rgba(10,30,30,0.6)"; c.lineWidth = 3; for (let x = 40; x < 1080; x += 110) K.line(c, [[x, 1580], [x - 20, 1920]]);
    },
    glow: (c) => glowOn(c, () => { rays(c, 540, 7, 0.12, 5); bubbles(c, 9, 40); halo(c, 540, 1000, 500, 0.12, "120,240,255"); }),
  };
};

// ---------------------------------------------------------------- 2 · the slaughter docks (N1, V2)
export const docks = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#f08a5a", shade: "#3a1426", cut: 0.4, tone: lin(0, 200, 0, 1300, 0.95, 0.2), grain: 0.12 };
  const town = add("#5a2a3a", "#1e0a14", flat(0.4), 0.5, 0.02), sea = add("#7a4a5a", "#241020", lin(0, 1200, 0, 1450, 0.8, 0.3)), planks = add("#9a6a46", "#3a2014", lin(0, 1400, 0, 1920, 0.8, 0.35), 0.45, 0.04);
  const crane = add("#5a3a28", "#1e100a", flat(0.5)), rope = add("#c8a070", "#5a3a1a", flat(0.6)), hook = add("#b8c0c8", "#4a5058", flat(0.6));
  const beast = add("#7a9aa0", "#26343a", lin(80, 300, 500, 1300, 0.85, 0.3), 0.45), belly = add("#c8b8a0", "#6a5a48", lin(400, 500, 560, 1200, 0.7, 0.3)), teeth = add("#fff8e8", "#a89a80", flat(0.75)), blood = add("#b01828", "#4a0610", flat(0.6));
  const pi = liveIds(add, lightOn(760, 1200, 700));
  const po: PK.PykeOpts = { dead: false, armR: "hold", armL: "hip", weapon: { kind: "knife", from: [880, 1210], to: [990, 1120] } };
  return {
    key: "pyke:docks", seed: 33, regs, noLine: [1, town],
    paint: (g, R) => {
      g.fillStyle = R(town); fillP(g, [[0, 1250], [0, 980], [80, 980], [80, 900], [150, 860], [220, 900], [220, 1000], [330, 1000], [330, 860], [380, 820], [440, 860], [440, 960], [600, 960], [600, 880], [700, 840], [780, 880], [780, 1000], [900, 1000], [900, 900], [980, 870], [1080, 900], [1080, 1250]]);
      g.fillStyle = R(sea); g.fillRect(0, 1200, W, 300);
      g.fillStyle = R(planks); fillP(g, [[0, 1400], [1080, 1360], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(crane); fillP(g, band([[150, 1420], [150, 300]], 40, 36)); fillP(g, band([[130, 320], [560, 300]], 34, 30));
      g.fillStyle = R(rope); fillP(g, band([[480, 310], [480, 420]], 10, 10));
      g.fillStyle = R(hook); fillP(g, band(curve([480, 420], [480, 480], [430, 500], [440, 450], 8), 16, 10));
      // the carcass: a huge sea beast hung by the tail, jaws gaping at the planks
      g.fillStyle = R(beast); fillP(g, [[440, 440], [520, 440], [620, 640], [660, 900], [620, 1120], [560, 1260], [420, 1290], [300, 1240], [250, 1100], [280, 860], [360, 620]]);
      g.fillStyle = R(beast); fillP(g, [[440, 450], [380, 330], [480, 400], [520, 300], [540, 450]]); fillP(g, [[290, 900], [180, 980], [270, 1020]]); fillP(g, [[640, 860], [760, 940], [650, 980]]);
      g.fillStyle = R(belly); fillP(g, [[490, 560], [530, 720], [540, 950], [510, 1160], [470, 1190], [460, 980], [466, 720]]);
      g.fillStyle = R(blood); fillP(g, [[300, 1240], [560, 1260], [520, 1330], [340, 1320]]); fillP(g, ell(420, 1560, 180, 40, 30)); fillP(g, ell(760, 1700, 90, 22, 20));
      g.fillStyle = R(teeth); for (let i = 0; i < 7; i++) { const x = 310 + i * 36; fillP(g, [[x, 1250], [x + 16, 1300], [x + 30, 1252]]); }
      K.place(g, 760, 1760, 0.6, () => PK.pyke(g, R, pi, po), true);
    },
    details: (c) => {
      K.place(c, 760, 1760, 0.6, () => PK.pykeLines(c, po, { mood: "fierce", look: [-14, 0] }), true);
      c.strokeStyle = "rgba(30,14,10,0.55)"; c.lineWidth = 4; for (let y = 1440; y < 1920; y += 70) K.line(c, [[0, y + 20], [1080, y - 10]]);
      c.strokeStyle = "rgba(20,30,34,0.6)"; c.lineWidth = 4; for (let i = 0; i < 6; i++) K.line(c, [[300 + i * 20, 700 + i * 80], [600 - i * 10, 680 + i * 90]]);
      c.fillStyle = ink; c.beginPath(); c.arc(330, 1180, 14, 0, TAU); c.fill();
    },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1000, 700, 0.18, "255,150,100"); }),
  };
};

// ---------------------------------------------------------------- the jaull-fish (canon: a huge fish hunted for the gem sacs in its maw)
const jaull = (g: Ctx, R: K.R, I: { body: number; belly: number; mouth: number; gem: number; teeth: number; fin: number }, open: number) => {
  g.fillStyle = R(I.fin); fillP(g, [[300, 560], [420, 380], [520, 560]]); fillP(g, [[60, 620], [-40, 480], [-20, 760]]);
  g.fillStyle = R(I.body); fillP(g, ell(330, 680, 330, 200, 48));
  g.fillStyle = R(I.belly); fillP(g, ell(360, 770, 260, 90, 40));
  g.fillStyle = R(I.mouth); fillP(g, [[560, 640 - open * 0.3], [700, 560 - open], [700, 720 + open * 0.5], [560, 720]]);
  g.fillStyle = R(I.gem); [[630, 600], [650, 700], [600, 650]].forEach(([x, y]) => fillP(g, ell(x, y, 22, 26, 16)));
  g.fillStyle = R(I.teeth); for (let i = 0; i < 4; i++) { fillP(g, [[580 + i * 30, 610 - open * 0.5 - i * 10], [592 + i * 30, 640 - i * 6], [604 + i * 30, 606 - open * 0.5 - i * 10]]); }
};

// ---------------------------------------------------------------- 3 · the best harpooner of the port (N2, N3)
export const harpoon = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#9ad0e0", shade: "#2a4a6a", cut: 0.4, tone: lin(0, 200, 0, 1100, 0.95, 0.35), grain: 0.1 };
  const sea = add("#3a7a9a", "#0c2440", lin(0, 1000, 0, 1920, 0.8, 0.3), 0.45, 0.04), foam = add("#eaf8ff", "#9ac4dc", flat(0.8)), hull = add("#8a5a32", "#2e1608", lin(0, 1400, 700, 1920, 0.8, 0.3)), rail = add("#c8964a", "#5a3a14", flat(0.65));
  const J = { body: add("#5a8aa0", "#14303e", lin(300, 400, 300, 900, 0.85, 0.3)), belly: add("#d8e4e0", "#7a9090", flat(0.62)), mouth: add("#8a2a3a", "#2a0810", flat(0.5)), gem: add("#9ae0ff", "#2a7ab0", flat(0.8)), teeth: add("#fff8e8", "#a89a80", flat(0.75)), fin: add("#3a6a80", "#0e2430", flat(0.5)) };
  const pi = liveIds(add, lightOn(380, 1200, 700));
  const po: PK.PykeOpts = { dead: false, armR: "up", armL: "out", weapon: { kind: "harpoon", from: [560, 1180], to: [860, 560] } };
  return {
    key: "pyke:harpoon", seed: 35, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(sea); g.fillRect(0, 1000, W, H);
      g.fillStyle = R(foam); for (let i = 0; i < 9; i++) { const y = 1060 + i * 80, x0 = (i * 211) % 900; fillP(g, band(curve([x0, y], [x0 + 60, y - 18], [x0 + 120, y - 18], [x0 + 180, y], 8), 10, 4)); }
      K.place(g, 800, 700, 0.9, () => jaull(g, R, J, 70), false, -0.35, 330, 680);
      g.fillStyle = R(foam); fillP(g, scallop([[600, 1020], [720, 950], [900, 960], [1040, 1020], [900, 1050], [720, 1050], [600, 1020]], 14));
      g.fillStyle = R(hull); fillP(g, [[0, 1560], [700, 1500], [1080, 1460], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(rail); fillP(g, band([[0, 1540], [700, 1480], [1080, 1450]], 22, 18));
      K.place(g, 290, 1540, 0.62, () => PK.pyke(g, R, pi, po));
    },
    details: (c) => {
      K.place(c, 290, 1540, 0.62, () => PK.pykeLines(c, po, { mood: "fierce", look: [18, -12] }));
      c.strokeStyle = "rgba(40,20,10,0.6)"; c.lineWidth = 4; for (let x = 60; x < 1080; x += 90) K.line(c, [[x, 1600 - x * 0.08], [x + 30, 1920]]);
      K.place(c, 800, 700, 0.9, () => { c.strokeStyle = "rgba(10,30,40,0.6)"; c.lineWidth = 4; for (let i = 0; i < 5; i++) K.line(c, [[150 + i * 70, 560], [180 + i * 70, 800]]); c.fillStyle = ink; c.beginPath(); c.arc(520, 640, 16, 0, TAU); c.fill(); }, false, -0.35, 330, 680);
    },
    glow: (c) => glowOn(c, () => { K.place(c, 800, 700, 0.9, () => { [[630, 600], [650, 700], [600, 650]].forEach(([x, y]) => halo(c, x, y, 70, 0.6, "140,230,255")); }, false, -0.35, 330, 680); halo(c, 540, 200, 600, 0.25, "255,255,230"); }),
  };
};

// ---------------------------------------------------------------- 4 · into the maw (N3 end, N4)
export const maw = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#6a1a2a", shade: "#12030a", cut: 0.4, tone: rad(540, 1000, 700, 0.85, 0.05), grain: 0.12 };
  const jaw = add("#5a8aa0", "#14303e", lin(0, 0, 0, 1920, 0.75, 0.3), 0.45), gum = add("#c04858", "#4a0e1a", lin(0, 300, 0, 1000, 0.8, 0.3)), teeth = add("#fff8e8", "#a89a80", lin(0, 200, 0, 1800, 0.85, 0.4)), gem = add("#a8ecff", "#2a7ab0", flat(0.85)), rope = add("#d8b07a", "#6a4a20", flat(0.65));
  const pi = liveIds(add, lightOn(540, 900, 600));
  const po: PK.PykeOpts = { dead: false, armR: "reach", armL: "out" };
  const UP: P[] = [[0, 0], [1080, 0], [1080, 480], [800, 400], [540, 380], [280, 400], [0, 480]], LO: P[] = [[0, 1920], [1080, 1920], [1080, 1460], [800, 1540], [540, 1570], [280, 1540], [0, 1460]];
  return {
    key: "pyke:maw", seed: 37, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(jaw); fillP(g, UP); fillP(g, LO);
      g.fillStyle = R(gum); fillP(g, band([[0, 470], [280, 392], [540, 372], [800, 392], [1080, 470]], 60, 60)); fillP(g, band([[0, 1470], [280, 1548], [540, 1578], [800, 1548], [1080, 1470]], 60, 60));
      g.fillStyle = R(teeth); for (let i = 0; i < 9; i++) { const x = 30 + i * 125, y = 430 - Math.sin((i / 8) * Math.PI) * 60; fillP(g, [[x, y], [x + 50, y + 220], [x + 100, y]]); const y2 = 1500 + Math.sin((i / 8) * Math.PI) * 70; fillP(g, [[x, y2], [x + 50, y2 - 200], [x + 100, y2]]); }
      g.fillStyle = R(gem); [[150, 700], [940, 760], [880, 1260], [190, 1300], [820, 640]].forEach(([x, y]) => fillP(g, ell(x, y, 40, 48, 18)));
      g.fillStyle = R(rope); fillP(g, band(curve([540, 0], [520, 200], [580, 500], [540, 980], 12), 12, 12));
      K.place(g, 540, 1460, 0.42, () => PK.pyke(g, R, pi, po));
    },
    details: (c) => {
      K.place(c, 540, 1460, 0.42, () => PK.pykeLines(c, po, { mood: "fierce", look: [20, -16] }));
      c.strokeStyle = "rgba(90,20,30,0.5)"; c.lineWidth = 5; for (let i = 0; i < 6; i++) K.line(c, [[200 + i * 130, 560], [260 + i * 110, 1380]]);
    },
    glow: (c) => glowOn(c, () => { [[150, 700], [940, 760], [880, 1260], [190, 1300], [820, 640]].forEach(([x, y]) => halo(c, x, y, 110, 0.55, "140,230,255")); }),
  };
};

// ---------------------------------------------------------------- 5 · the captain cuts the line (N4 end, V3, V4)
export const cutLine = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#5a6a8a", shade: "#0c1020", cut: 0.4, tone: lin(0, 0, 0, 1100, 0.8, 0.2), grain: 0.14 };
  const sea = add("#2a4a6a", "#060e1a", lin(0, 1100, 0, 1920, 0.7, 0.2)), foam = add("#cce4f0", "#6a8aa0", flat(0.7)), deck = add("#8a5a32", "#2e1608", lin(0, 1300, 0, 1920, 0.8, 0.3), 0.45, 0.04), rail = add("#c8964a", "#5a3a14", flat(0.6));
  const rope = add("#d8b07a", "#6a4a20", flat(0.65)), knife = add("#eef4f6", "#7a8a94", flat(0.75)), crew = add("#3a3446", "#0e0c14", flat(0.35), 0.5, 0.02), mast = add("#6a4428", "#1e1008", flat(0.5)), sail = add("#d8ccb0", "#5a5040", lin(0, 0, 600, 900, 0.7, 0.3));
  const ci = captainIds(add, lightOn(420, 1200, 700));
  const co: PK.ManOpts = { hat: "tricorn", beard: true, armR: "out", armL: "hold" };
  return {
    key: "pyke:cut", seed: 39, regs, noLine: [1, crew],
    paint: (g, R) => {
      g.fillStyle = R(sea); g.fillRect(0, 1100, W, H);
      g.fillStyle = R(foam); for (let i = 0; i < 7; i++) { const y = 1160 + i * 70, x0 = (i * 241) % 900; fillP(g, band(curve([x0, y], [x0 + 60, y - 18], [x0 + 120, y - 18], [x0 + 180, y], 8), 8, 3)); }
      g.fillStyle = R(mast); fillP(g, band([[160, 1400], [160, 0]], 44, 40)); g.fillStyle = R(sail); fillP(g, [[200, 120], [620, 180], [600, 900], [200, 940]]);
      g.fillStyle = R(crew); fillP(g, [[40, 1500], [60, 1280], [110, 1220], [160, 1280], [170, 1500]]); fillP(g, ell(110, 1200, 46, 50, 20)); fillP(g, [[230, 1480], [250, 1300], [290, 1250], [330, 1300], [340, 1480]]); fillP(g, ell(290, 1230, 40, 44, 20));
      g.fillStyle = R(deck); fillP(g, [[0, 1500], [760, 1460], [880, 1440], [880, 1920], [0, 1920]]);
      g.fillStyle = R(rail); fillP(g, band([[0, 1490], [760, 1452], [900, 1430]], 22, 18)); fillP(g, band([[900, 1430], [900, 1920]], 26, 26));
      g.fillStyle = R(rope); fillP(g, band([[560, 1250], [800, 1300], [900, 1420]], 12, 12)); fillP(g, band(curve([900, 1420], [960, 1500], [1000, 1700], [1040, 1920], 10), 12, 12));
      K.place(g, 420, 1820, 0.66, () => { PK.man(g, R, ci, co); g.fillStyle = R(knife); fillP(g, [[900, 1070], [960, 1000], [1010, 1000], [930, 1090]]); });
    },
    details: (c) => {
      K.place(c, 420, 1820, 0.66, () => { PK.manLines(c, co, { mood: "shock", look: [22, 10], tears: false }); c.fillStyle = "rgba(160,220,255,0.9)"; c.beginPath(); c.ellipse(700, 760, 14, 24, 0.3, 0, TAU); c.fill(); });
      c.strokeStyle = "rgba(40,20,10,0.55)"; c.lineWidth = 4; for (let y = 1540; y < 1920; y += 70) K.line(c, [[0, y], [880, y - 30]]);
      c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 4; K.line(c, [[820, 1260], [850, 1300]]); K.line(c, [[850, 1250], [870, 1290]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 900, 200, 400, 0.18, "200,220,255"); }),
  };
};

// ---------------------------------------------------------------- 6 · left at the bottom of the sea (N5)
export const sink = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a8aa8", shade: "#010408", cut: 0.4, tone: lin(0, 0, 0, 1920, 0.95, 0.0), grain: 0.12 };
  const ship = add("#14202a", "#05080c", flat(0.4), 0.5, 0.02), rope = add("#c8a070", "#4a3016", flat(0.6));
  const pi = liveIds(add, lightOn(540, 900, 600, 0.7, 0.2));
  const po: PK.PykeOpts = { dead: false, armR: "up", armL: "up" };
  return {
    key: "pyke:sink", seed: 41, regs, noLine: [1, ship],
    paint: (g, R) => {
      g.fillStyle = R(ship); fillP(g, [[360, 60], [720, 60], [660, 130], [420, 130]]);
      g.fillStyle = R(rope); fillP(g, band(curve([540, 130], [500, 300], [600, 500], [560, 700], 12), 10, 10));
      K.place(g, 540, 1500, 0.56, () => PK.pyke(g, R, pi, po), false, 0.25);
    },
    details: (c) => {
      K.place(c, 540, 1500, 0.56, () => PK.pykeLines(c, po, { mood: "closed", mouth: "o" }), false, 0.25);
    },
    glow: (c) => glowOn(c, () => { rays(c, 540, 6, 0.1, 7); bubbles(c, 13, 26, 200, 1100, 0.5); halo(c, 540, 0, 500, 0.3, "180,240,255"); }),
  };
};

// ---------------------------------------------------------------- 7 · the spectre comes back to the harbour (N6)
export const rise = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a5a7a", shade: "#04080e", cut: 0.4, tone: rad(820, 300, 1200, 0.85, 0.05), grain: 0.14 };
  const moon = add("#f4fbff", "#c8e0ea", flat(0.9)), town = add("#1a2430", "#05080c", flat(0.4), 0.5, 0.02), pier = add("#5a4030", "#140c08", lin(0, 1100, 0, 1300, 0.7, 0.3)), water = add("#1a4a5a", "#020a0e", lin(0, 1250, 0, 1920, 0.7, 0.15), 0.45, 0.04), lamp = add("#ffe8a0", "#c8902a", flat(0.85));
  const pi = deadIds(add, lightOn(540, 900, 700, 0.8, 0.2));
  const po: PK.PykeOpts = { dead: true, armR: "hold", armL: "hang", weapon: { kind: "harpoon", from: [760, 1500], to: [940, 700] } };
  return {
    key: "pyke:rise", seed: 43, regs, noLine: [1, moon, town],
    paint: (g, R) => {
      g.fillStyle = R(moon); fillP(g, ell(820, 300, 110, 110, 40));
      g.fillStyle = R(town); fillP(g, [[0, 1150], [0, 900], [120, 900], [120, 820], [200, 780], [260, 840], [260, 940], [400, 940], [400, 800], [480, 760], [540, 800], [540, 1000], [700, 1000], [700, 900], [800, 860], [880, 920], [880, 1000], [1080, 1000], [1080, 1150]]);
      g.fillStyle = R(pier); fillP(g, [[0, 1150], [1080, 1150], [1080, 1220], [0, 1220]]); for (let x = 40; x < 1080; x += 160) fillP(g, [[x, 1220], [x + 30, 1220], [x + 30, 1340], [x, 1340]]);
      g.fillStyle = R(lamp); fillP(g, ell(120, 1080, 24, 30, 16));
      K.place(g, 540, 1960, 0.78, () => PK.pyke(g, R, pi, po));
      g.fillStyle = R(water); fillP(g, [[0, 1480], [300, 1460], [540, 1490], [800, 1460], [1080, 1480], [1080, 1920], [0, 1920]]);
    },
    details: (c) => {
      K.place(c, 540, 1960, 0.78, () => PK.pykeLines(c, po, { mood: "fierce", look: [0, 4] }));
      c.strokeStyle = "rgba(180,230,240,0.5)"; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const y = 1520 + i * 50; K.line(c, [[(i * 137) % 900, y], [(i * 137) % 900 + 160, y]]); }
    },
    glow: (c) => glowOn(c, () => { halo(c, 820, 300, 360, 0.3, "200,230,255"); halo(c, 120, 1080, 160, 0.5, "255,220,140"); bubbles(c, 17, 14, 1480, 1900, 0.4); }),
  };
};

// ---------------------------------------------------------------- 8 · the alleys of Bilgewater (N7, V6)
export const alley = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a4a5a", shade: "#06080c", cut: 0.4, tone: rad(200, 500, 1300, 0.8, 0.05), grain: 0.14 };
  const wallL = add("#4a3a3a", "#120c0e", lin(0, 0, 400, 0, 0.7, 0.2), 0.45, 0.05), wallR = add("#3a3440", "#0c0a10", lin(1080, 0, 700, 0, 0.6, 0.2), 0.45, 0.05), ground = add("#3a3a40", "#0a0a0e", lin(0, 1500, 0, 1920, 0.7, 0.2)), lamp = add("#ffe8a0", "#c8902a", flat(0.85)), coin = add("#f0c860", "#7a5418", flat(0.75)), puddle = add("#5a7a90", "#14202a", flat(0.6));
  const mi = merchantIds(add, lightOn(300, 1200, 700)), pi = deadIds(add, lightOn(700, 1000, 700, 0.75, 0.18));
  const mo: PK.ManOpts = { hat: "top", fat: true, armR: "up", armL: "up" };
  const po: PK.PykeOpts = { dead: true, armR: "sword", armL: "reach", weapon: { kind: "blade", from: [810, 900], to: [900, 330] } };
  return {
    key: "pyke:alley", seed: 45, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(wallL); fillP(g, [[0, 0], [300, 0], [380, 1500], [0, 1600]]); g.fillStyle = R(wallR); fillP(g, [[780, 0], [1080, 0], [1080, 1600], [700, 1500]]);
      g.fillStyle = R(ground); fillP(g, [[0, 1600], [380, 1500], [700, 1500], [1080, 1600], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(puddle); fillP(g, ell(540, 1820, 220, 40, 30));
      g.fillStyle = R(lamp); fillP(g, ell(250, 520, 34, 44, 16));
      K.place(g, 290, 1800, 0.5, () => PK.man(g, R, mi, mo));
      g.fillStyle = R(coin); [[200, 1840], [260, 1870], [330, 1830], [400, 1880], [150, 1890]].forEach(([x, y]) => fillP(g, ell(x, y, 22, 10, 16)));
      K.place(g, 760, 1800, 0.66, () => PK.pyke(g, R, pi, po), true);
    },
    details: (c) => {
      K.place(c, 290, 1800, 0.5, () => PK.manLines(c, mo, { mood: "shock", mouth: "wail", look: [20, 0], tears: true }));
      K.place(c, 760, 1800, 0.66, () => PK.pykeLines(c, po, { mood: "angry", look: [-20, 4] }), true);
      c.strokeStyle = "rgba(10,8,10,0.5)"; c.lineWidth = 4; for (let y = 120; y < 1500; y += 110) { K.line(c, [[0, y + 40], [300 + y * 0.05, y]]); K.line(c, [[780 - y * 0.05, y], [1080, y + 30]]); }
    },
    glow: (c) => glowOn(c, () => { halo(c, 250, 520, 360, 0.35, "255,210,140"); }),
  };
};

// ---------------------------------------------------------------- 9 · the list that never ends (N8, V8)
export const list = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#5a3a2a", shade: "#0c0604", cut: 0.4, tone: rad(540, 900, 1100, 0.8, 0.05), grain: 0.12 };
  const table = add("#7a5034", "#1e1008", lin(0, 0, 1080, 1920, 0.75, 0.3), 0.45, 0.05), paper = add("#f2e6c8", "#9a8664", lin(300, 300, 700, 1900, 0.85, 0.4), 0.42), candle = add("#f4ecd8", "#a8987a", flat(0.7)), flame = add("#fff0a0", "#ff9a30", flat(0.9)), steel = add("#e2f0ee", "#4a6a6c", flat(0.7)), grip = add("#6a4428", "#1e1008", flat(0.5));
  const SCROLL: P[] = [[260, 260], [820, 240], [800, 700], [840, 1200], [780, 1700], [820, 1920], [240, 1920], [280, 1500], [230, 1000], [270, 600]];
  return {
    key: "pyke:list", seed: 47, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(table); g.fillRect(0, 0, W, H);
      g.fillStyle = R(paper); fillP(g, SCROLL); fillP(g, band([[250, 250], [830, 230]], 50, 50));
      g.fillStyle = R(candle); fillP(g, [[900, 600], [980, 600], [980, 900], [900, 900]]); g.fillStyle = R(flame); fillP(g, [[940, 500], [970, 570], [940, 600], [910, 570]]);
      g.fillStyle = R(steel); fillP(g, [[600, 1000], [940, 700], [960, 720], [620, 1030]]); g.fillStyle = R(grip); fillP(g, band([[950, 710], [1040, 630]], 30, 30));
    },
    details: (c) => {
      const r = rng(5); c.lineCap = "round";
      for (let i = 0; i < 26; i++) {
        const y = 360 + i * 60, x0 = 320 + Math.sin(i * 0.7) * 20, w = 260 + r() * 160;
        c.strokeStyle = "rgba(40,24,16,0.85)"; c.lineWidth = 6; c.beginPath(); c.moveTo(x0, y); for (let x = x0; x < x0 + w; x += 18) c.lineTo(x, y + Math.sin(x * 0.2 + i) * 6); c.stroke();
        if (i < 22) { c.strokeStyle = "rgba(170,20,30,0.9)"; c.lineWidth = 7; K.line(c, [[x0 - 10, y + 4], [x0 + w + 10, y - 6]]); }
      }
    },
    glow: (c) => glowOn(c, () => { halo(c, 940, 560, 340, 0.4, "255,200,120"); }),
  };
};

// ---------------------------------------------------------------- 10 · the Terror, the ship no one saw dock (N9)
export const terror = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#6a8a8a", shade: "#0a1414", cut: 0.4, tone: rad(540, 700, 1100, 0.8, 0.1), grain: 0.16 };
  const sea = add("#2a4a4a", "#040a0a", lin(0, 1200, 0, 1920, 0.6, 0.15)), hull = add("#3a3a40", "#0a0a0e", flat(0.4), 0.5, 0.03), sail = add("#2a2a30", "#08080a", lin(0, 300, 0, 1100, 0.5, 0.2), 0.5, 0.06), mast = add("#2a2420", "#080604", flat(0.4));
  const pi = deadIds(add, lightOn(700, 1300, 600, 0.7, 0.18));
  const po: PK.PykeOpts = { dead: true, armR: "hang", armL: "hang" };
  return {
    key: "pyke:terror", seed: 49, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(mast); fillP(g, band([[420, 1180], [420, 300]], 22, 18)); fillP(g, band([[640, 1180], [640, 380]], 20, 16));
      g.fillStyle = R(sail); fillP(g, [[300, 360], [540, 380], [560, 760], [520, 700], [470, 800], [420, 720], [360, 820], [300, 740]]); fillP(g, [[560, 440], [760, 460], [770, 820], [720, 760], [680, 860], [620, 780], [560, 820]]);
      g.fillStyle = R(hull); fillP(g, [[180, 1100], [880, 1100], [800, 1260], [260, 1260]]);
      g.fillStyle = R(sea); fillP(g, [[0, 1240], [1080, 1240], [1080, 1920], [0, 1920]]);
      K.place(g, 840, 1900, 0.44, () => PK.pyke(g, R, pi, po), true);
    },
    details: (c) => {
      K.place(c, 840, 1900, 0.44, () => PK.pykeLines(c, po, { mood: "sad", look: [-20, -14] }), true);
      c.fillStyle = "#d8e8e0"; c.font = "bold 34px serif"; c.textAlign = "center"; c.fillText("LA TERREUR", 530, 1200);
    },
    glow: (c) => glowOn(c, () => { halo(c, 540, 700, 600, 0.12, "180,255,240"); }),
  };
};
