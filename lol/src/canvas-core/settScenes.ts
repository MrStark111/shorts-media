// SETT LORE · the scene boards of LoL lore ep.3, in the series' cover hand (coverKit.ts) with the cast of
// settKit.ts. Canon beats (official bio, Champion Insights, his own voicelines): an Ionian vastaya mother
// and a Noxian pitfighter father, a taboo union cast out by her tribe; the father buys out his contract
// and leaves for richer pits abroad; the half-beast boy despised; the pits of Navori at night; endless
// punishment taken and given back; winnings handed to his mother in secret; the doors barred, the
// Noxian owners maimed, "the half-beast is the new boss"; the underworld empire; the father still gone.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { lin, rad, flat } from "./scratchKit";
import type { CReg, Scene } from "./coverKit";
import { W } from "./coverKit";
import * as K from "./chibiKit";
import * as SK from "./settKit";
import * as PK from "./pykeKit";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP } = K;
type Tone = (x: number, y: number) => number;
const alloc = () => { let n = 2; // id 1 is the background, set by each scene
  const regs: Record<number, CReg> = {}; const add = (lit: string, shade: string, tone: Tone, cut = 0.5, grain = 0.05): number => { const id = n++; regs[id] = { lit, shade, tone, cut, grain }; return id; }; return { regs, add }; };
type Add = ReturnType<typeof alloc>["add"];
const lightOn = (x: number, y: number, r: number, hi = 0.92, lo = 0.28) => rad(x - 80, y - 120, r, hi, lo);
const halo = (c: Ctx, x: number, y: number, r: number, a: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const glowOn = (c: Ctx, fn: () => void) => { c.save(); c.globalCompositeOperation = "lighter"; fn(); c.restore(); };
const sparks = (c: Ctx, seed: number, n: number, col: string, y0 = 0, y1 = 1920) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0), s = 2 + r() * 5; c.fillStyle = `rgba(${col},${0.3 + r() * 0.6})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); } };
const petals = (c: Ctx, seed: number, n: number, a = 0.8) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * 1800, s = 8 + r() * 10, ang = r() * TAU; c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = `rgba(255,${160 + r() * 50},${190 + r() * 30},${a * (0.5 + r() * 0.5)})`; c.beginPath(); c.ellipse(0, 0, s, s * 0.55, 0, 0, TAU); c.fill(); c.restore(); } };
const ink = "#1a1018";

// the cast's palettes
export const settIds = (add: Add, lt: Tone): SK.SettIds => ({
  skin: add("#f0b488", "#8a4a2c", lt, 0.44), hair: add("#e0343a", "#5a0a14", lt, 0.48), ear: add("#d8443e", "#5a1014", lt), earIn: add("#f4c0a8", "#a0605a", lt),
  fur: add("#5a4a8a", "#120c26", lt, 0.5, 0.12), jacket: add("#25305a", "#080a1a", lt), gold: add("#ffd870", "#8a5410", lt, 0.5), pants: add("#f6f0e6", "#9a9088", lt, 0.42),
  wrap: add("#f2e8d4", "#9a8a70", lt, 0.44), glove: add("#34303a", "#0a080c", lt), stick: add("#d8b880", "#6a5030", lt),
});
export const boyIds = (add: Add, lt: Tone): SK.BoyIds => ({ skin: add("#f0b488", "#8a4a2c", lt, 0.44), hair: add("#e0343a", "#5a0a14", lt, 0.48), ear: add("#d8443e", "#5a1014", lt), earIn: add("#f4c0a8", "#a0605a", lt), tunic: add("#8a6a4a", "#2e1e10", lt), patch: add("#c8a878", "#6a5236", lt), pants: add("#5a5048", "#1e1a16", lt) });
export const momIds = (add: Add, lt: Tone): SK.MomIds => ({ skin: add("#f6cca8", "#a8705a", lt, 0.44), hair: add("#c83440", "#4a0a14", lt, 0.48), ear: add("#c83c40", "#4a0e14", lt), earIn: add("#f8c8b8", "#a8706a", lt), robe: add("#8a4a7a", "#2a0e24", lt), sash: add("#9ab88a", "#3a5034", lt), trim: add("#f0d8a0", "#8a7040", lt) });
export const dadIds = (add: Add, lt: Tone): SK.DadIds => ({ skin: add("#c8906a", "#4a2614", lt, 0.44), hair: add("#2a201c", "#0a0806", lt), harness: add("#8a1a20", "#2a0408", lt), iron: add("#7a7a84", "#1e1e24", lt, 0.5), cloth: add("#2a2226", "#0a0808", lt), boots: add("#3a2a20", "#0e0a06", lt) });

// ---------------------------------------------------------------- 1 · the Boss in his arena (hook, title, end)
export const hero = (angry = false) => (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#f0a050", shade: "#2a0e10", cut: 0.4, tone: rad(540, 700, 1300, 0.95, 0.05), grain: 0.12 };
  const crowdR = add("#4a1e1e", "#120606", flat(0.4), 0.5, 0.02), wall = add("#6a3a28", "#1e0c08", lin(0, 1250, 0, 1500, 0.7, 0.3)), sand = add("#e8b878", "#6a4020", rad(540, 1700, 700, 0.85, 0.3), 0.45, 0.08);
  const rope = add("#c84a3a", "#4a1010", flat(0.6)), post = add("#8a5a34", "#2a1408", flat(0.55));
  const si = settIds(add, lightOn(540, 1000, 1000));
  const so: SK.SettOpts = { armR: "punch", armL: "guard" };
  return {
    key: `sett:hero:${angry}`, seed: 41, regs, noLine: [1, crowdR],
    paint: (g, R) => {
      g.fillStyle = R(crowdR); SK.crowd(g, 900, 5, 7, 0.5);
      g.fillStyle = R(wall); fillP(g, [[0, 1280], [1080, 1280], [1080, 1560], [0, 1560]]);
      g.fillStyle = R(sand); fillP(g, [[0, 1500], [1080, 1500], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(post); fillP(g, [[40, 1100], [90, 1100], [96, 1700], [34, 1700]]); fillP(g, [[990, 1100], [1040, 1100], [1046, 1700], [984, 1700]]);
      g.fillStyle = R(rope); [1180, 1300, 1420].forEach((y) => { fillP(g, band([[60, y], [540, y + 30], [1020, y]], 16, 16)); });
      K.place(g, 540, 1800, 0.9, () => SK.sett(g, R, si, so));
    },
    details: (c) => {
      K.place(c, 540, 1800, 0.9, () => SK.settLines(c, so, angry ? { mood: "angry", mouth: "grit" } : { mood: "fierce", mouth: "smirk" }));
      c.strokeStyle = "rgba(90,50,20,0.5)"; c.lineWidth = 3; for (let i = 0; i < 14; i++) K.line(c, [[60 + i * 75, 1820], [100 + i * 75, 1840]]);
    },
    glow: (c) => glowOn(c, () => { if (angry) halo(c, 540, 1000, 600, 0.25, "255,80,40"); halo(c, 540, 500, 700, 0.22, "255,190,110"); sparks(c, 4, 50, "255,210,120", 0, 1500); }),
  };
};

// ---------------------------------------------------------------- cast sheet (look check)
export const cast = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#e8dcc8", shade: "#9a8a78", cut: 0.4, tone: flat(0.7), grain: 0.05 };
  const lt = lightOn(540, 900, 1400);
  const bi = boyIds(add, lt), mi = momIds(add, lt), di = dadIds(add, lt);
  const bo = { armR: "hang" as K.ArmPose, armL: "hang" as K.ArmPose }, mo = { armR: "chest" as K.ArmPose, armL: "hang" as K.ArmPose };
  return {
    key: "sett:cast", seed: 43, regs, noLine: [1],
    paint: (g, R) => {
      K.place(g, 270, 900, 0.45, () => SK.mom(g, R, mi, mo));
      K.place(g, 800, 900, 0.45, () => SK.dad(g, R, di));
      K.place(g, 300, 1800, 0.4, () => SK.boy(g, R, bi, bo));
    },
    details: (c) => {
      K.place(c, 270, 900, 0.45, () => SK.momLines(c, mo));
      K.place(c, 800, 900, 0.45, () => SK.dadLines(c));
      K.place(c, 300, 1800, 0.4, () => SK.boyLines(c, bo, { tears: true }));
    },
  };
};
export { ink, petals, curve, band, ell };

// ---------------------------------------------------------------- shared settings
const ionianRoofs = (g: Ctx, y: number, seed: number) => { const r = rng(seed); for (let x = -40; x < 1120; x += 160 + r() * 80) { const w = 120 + r() * 60, h = 80 + r() * 60; fillP(g, [[x, y], [x + w, y], [x + w, y - h], [x + w + 30, y - h - 10], [x + w / 2, y - h - 60], [x - 30, y - h - 10], [x, y - h]]); } };
const tree = (g: Ctx, x: number, y: number, s: number) => { fillP(g, band(curve([x, y], [x - 20 * s, y - 200 * s], [x + 40 * s, y - 300 * s], [x + 10 * s, y - 420 * s], 12), 40 * s, 14 * s)); };
const bloom = (g: Ctx, x: number, y: number, s: number, seed: number) => { const r = rng(seed); for (let i = 0; i < 9; i++) fillP(g, K.scallop(ell(x + (r() - 0.5) * 260 * s, y + (r() - 0.5) * 140 * s, (70 + r() * 50) * s, (50 + r() * 30) * s, 18), 8)); };
const baby = (g: Ctx, R: (id: number) => string, wrap: number, skin: number, hair: number, x: number, y: number) => { g.fillStyle = R(wrap); fillP(g, ell(x, y + 40, 90, 70, 24)); g.fillStyle = R(hair); fillP(g, [[x - 40, y - 40], [x - 56, y - 110], [x - 14, y - 60]]); fillP(g, [[x + 40, y - 40], [x + 56, y - 110], [x + 14, y - 60]]); g.fillStyle = R(skin); fillP(g, ell(x, y - 10, 56, 50, 24)); g.fillStyle = R(hair); fillP(g, ell(x, y - 46, 50, 20, 16)); };
const babyFace = (c: Ctx, x: number, y: number) => { c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.arc(x - 20, y - 6, 9, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.arc(x + 20, y - 6, 9, 0.2, Math.PI - 0.2); c.stroke(); c.beginPath(); c.arc(x, y + 14, 6, 0.1, Math.PI - 0.1); c.stroke(); c.fillStyle = "rgba(230,110,110,0.4)"; c.beginPath(); c.ellipse(x - 34, y + 10, 10, 6, 0, 0, TAU); c.ellipse(x + 34, y + 10, 10, 6, 0, 0, TAU); c.fill(); };
const silhouettes = (g: Ctx, xs: number[], y: number, s: number, ears: boolean, pointing = false) => xs.forEach((x, i) => { const h = (200 + (i % 3) * 30) * s; fillP(g, ell(x, y - h, 46 * s, 50 * s, 16)); fillP(g, [[x - 60 * s, y - h + 40 * s], [x + 60 * s, y - h + 40 * s], [x + 76 * s, y], [x - 76 * s, y]]); if (ears) { fillP(g, [[x - 36 * s, y - h - 20 * s], [x - 50 * s, y - h - 100 * s], [x - 10 * s, y - h - 40 * s]]); fillP(g, [[x + 36 * s, y - h - 20 * s], [x + 50 * s, y - h - 100 * s], [x + 10 * s, y - h - 40 * s]]); } if (pointing) { const d = x < 540 ? 1 : -1; fillP(g, band([[x + d * 40 * s, y - h + 70 * s], [x + d * 170 * s, y - h + 30 * s]], 22 * s, 16 * s)); } });

// ---------------------------------------------------------------- 2 · the taboo union (N1)
export const union = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#ffc89a", shade: "#7a3a5a", cut: 0.4, tone: lin(0, 200, 0, 1200, 0.95, 0.25), grain: 0.1 };
  const hills = add("#8a6a8a", "#3a2a44", flat(0.45), 0.5, 0.03), roofs = add("#5a3a54", "#241628", flat(0.4), 0.5, 0.02), grass = add("#9ac08a", "#3a5a3a", lin(0, 1400, 0, 1920, 0.8, 0.35), 0.45, 0.06);
  const trunk = add("#6a4434", "#24140e", flat(0.5)), blossom = add("#ffc0d4", "#c0708a", flat(0.62)), tribe = add("#4a3a5a", "#1e1428", flat(0.35), 0.5, 0.02), folk = add("#5a4048", "#1e1218", flat(0.35), 0.5, 0.02), wrapB = add("#f0e0c8", "#8a7a60", flat(0.65));
  const lt = lightOn(540, 1100, 1000), mi = momIds(add, lt), di = dadIds(add, lt);
  const mo = { armR: "clutch" as K.ArmPose, armL: "clutch" as K.ArmPose };
  return {
    key: "sett:union", seed: 51, regs, noLine: [1, hills, roofs, tribe, folk],
    paint: (g, R) => {
      g.fillStyle = R(hills); fillP(g, [[0, 1100], [200, 980], [420, 1040], [700, 940], [1080, 1020], [1080, 1400], [0, 1400]]);
      g.fillStyle = R(roofs); ionianRoofs(g, 1200, 5);
      g.fillStyle = R(grass); fillP(g, [[0, 1300], [1080, 1260], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(tribe); silhouettes(g, [80, 170, 250], 1330, 0.9, true);
      g.fillStyle = R(folk); silhouettes(g, [860, 950, 1030], 1320, 0.9, false, true);
      g.fillStyle = R(trunk); tree(g, 960, 1300, 1.4); g.fillStyle = R(blossom); bloom(g, 900, 640, 1.4, 3);
      K.place(g, 720, 1800, 0.62, () => SK.dad(g, R, di));
      K.place(g, 400, 1820, 0.6, () => SK.mom(g, R, mi, mo));
      baby(g, R, wrapB, mi.skin, mi.hair, 400 + (520 - 520) * 0.6 - 30, 1820 - (1716 - 1170) * 0.6);
    },
    details: (c) => {
      K.place(c, 720, 1800, 0.62, () => SK.dadLines(c));
      K.place(c, 400, 1820, 0.6, () => SK.momLines(c, mo, { mood: "happy" }));
      babyFace(c, 370, 1820 - (1716 - 1170) * 0.6);
    },
    glow: (c) => glowOn(c, () => { halo(c, 300, 500, 500, 0.25, "255,220,160"); petals(c, 7, 40, 0.6); }),
  };
};

// ---------------------------------------------------------------- 3 · the father leaves (N2, V father)
export const leave = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#ff9a5a", shade: "#3a1428", cut: 0.4, tone: lin(0, 300, 0, 1150, 0.95, 0.2), grain: 0.1 };
  const sun = add("#fff0c0", "#ffb070", flat(0.9)), sea = add("#a05a6a", "#2a1020", lin(0, 1100, 0, 1500, 0.85, 0.3), 0.5, 0.04), ship = add("#3a1a1e", "#0e0608", flat(0.3), 0.5, 0.02), sail = add("#9a1a24", "#3a060c", flat(0.45));
  const pier = add("#8a5a3a", "#2a160c", lin(0, 1400, 0, 1920, 0.8, 0.35), 0.45, 0.05), purse = add("#c8a050", "#5a4018", flat(0.6));
  const lt = lightOn(540, 900, 1100), di = dadIds(add, lt), bi = boyIds(add, lt), mi = momIds(add, lt);
  const bo = { armR: "reach" as K.ArmPose, armL: "hang" as K.ArmPose }, mo = { armR: "chest" as K.ArmPose, armL: "hang" as K.ArmPose };
  return {
    key: "sett:leave", seed: 53, regs, noLine: [1, sun, ship],
    paint: (g, R) => {
      g.fillStyle = R(sun); fillP(g, ell(700, 1060, 150, 150, 40));
      g.fillStyle = R(sea); g.fillRect(0, 1100, W, 400);
      g.fillStyle = R(ship); fillP(g, [[500, 1110], [980, 1110], [940, 1180], [540, 1180]]); fillP(g, band([[640, 1110], [640, 720]], 12, 12)); fillP(g, band([[820, 1110], [820, 760]], 12, 12));
      g.fillStyle = R(sail); fillP(g, [[560, 760], [720, 760], [700, 1060], [580, 1060]]); fillP(g, [[750, 800], [890, 800], [870, 1060], [770, 1060]]);
      g.fillStyle = R(pier); fillP(g, [[0, 1440], [1080, 1380], [1080, 1920], [0, 1920]]);
      K.place(g, 720, 1640, 0.5, () => SK.dad(g, R, di));
      g.fillStyle = R(purse); fillP(g, ell(900, 1500, 30, 36, 16)); fillP(g, [[884, 1466], [916, 1466], [906, 1448], [894, 1448]]);
      K.place(g, 220, 1860, 0.5, () => SK.mom(g, R, mi, mo));
      K.place(g, 360, 1880, 0.42, () => SK.boy(g, R, bi, bo));
    },
    details: (c) => {
      K.place(c, 720, 1640, 0.5, () => SK.dadLines(c));
      K.place(c, 220, 1860, 0.5, () => SK.momLines(c, mo, { mood: "sad" }));
      K.place(c, 360, 1880, 0.42, () => SK.boyLines(c, bo, { mood: "cry", tears: true }));
      c.strokeStyle = "rgba(60,20,20,0.5)"; c.lineWidth = 3; for (let i = 0; i < 8; i++) K.line(c, [[0, 1500 + i * 55], [1080, 1450 + i * 60]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 700, 1060, 500, 0.35, "255,190,120"); }),
  };
};

// ---------------------------------------------------------------- 4 · the half-beast boy, despised (N3)
export const bully = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#7a8aa0", shade: "#1e2430", cut: 0.4, tone: lin(0, 0, 0, 1300, 0.85, 0.3), grain: 0.12 };
  const roofs = add("#3a404e", "#12141a", flat(0.4), 0.5, 0.02), street = add("#6a6a70", "#22222a", lin(0, 1300, 0, 1920, 0.75, 0.3), 0.45, 0.06), folk = add("#2a2e3a", "#0a0c10", flat(0.3), 0.5, 0.02), stone = add("#9a9aa0", "#3a3a44", flat(0.6));
  const lt = lightOn(540, 1200, 900), bi = boyIds(add, lt);
  const bo = { armR: "chest" as K.ArmPose, armL: "chest" as K.ArmPose };
  return {
    key: "sett:bully", seed: 55, regs, noLine: [1, roofs, folk],
    paint: (g, R) => {
      g.fillStyle = R(roofs); ionianRoofs(g, 1250, 9); g.fillRect(0, 1240, W, 80);
      g.fillStyle = R(street); fillP(g, [[0, 1300], [1080, 1300], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(folk); silhouettes(g, [70, 180, 290], 1560, 1.3, false, true); silhouettes(g, [800, 910, 1020], 1560, 1.3, false, true);
      g.fillStyle = R(stone); [[420, 1700], [700, 1740], [620, 1640], [300, 1760]].forEach(([x, y]) => fillP(g, ell(x, y, 18, 13, 10)));
      K.place(g, 540, 1820, 0.62, () => SK.boy(g, R, bi, bo));
    },
    details: (c) => {
      K.place(c, 540, 1820, 0.62, () => SK.boyLines(c, bo, { mood: "cry", tears: true }));
      c.strokeStyle = "rgba(200,220,255,0.35)"; c.lineWidth = 2; const r = rng(3); for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * 1900; K.line(c, [[x, y], [x - 10, y + 40]]); }
    },
  };
};

// ---------------------------------------------------------------- 5 · her claws dry his tears (V first fight)
export const hut = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#8a5a3a", shade: "#1a0c08", cut: 0.4, tone: rad(820, 1000, 1100, 0.9, 0.05), grain: 0.12 };
  const wall = add("#7a5034", "#22120a", rad(820, 1000, 1000, 0.8, 0.2), 0.5, 0.08), floor = add("#5a3a24", "#1a0c06", lin(0, 1500, 0, 1920, 0.7, 0.3)), mat = add("#c8a878", "#5a4228", flat(0.6)), candle = add("#fff4d8", "#c8a070", flat(0.85)), flame = add("#ffe070", "#ff8a20", flat(0.9)), win = add("#2a3a6a", "#0a1020", flat(0.4));
  const lt = lightOn(820, 1100, 900), bi = boyIds(add, lt), mi = momIds(add, lt);
  const bo = { armR: "hang" as K.ArmPose, armL: "hang" as K.ArmPose }, mo = { armR: "reach" as K.ArmPose, armL: "hang" as K.ArmPose };
  return {
    key: "sett:hut", seed: 57, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(wall); g.fillRect(0, 0, W, 1500);
      g.fillStyle = R(win); fillP(g, [[120, 500], [380, 500], [380, 800], [120, 800]]);
      g.fillStyle = R(floor); fillP(g, [[0, 1480], [1080, 1480], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(mat); fillP(g, [[100, 1620], [980, 1620], [1040, 1860], [40, 1860]]);
      K.place(g, 330, 1800, 0.66, () => SK.mom(g, R, mi, mo));
      K.place(g, 690, 1800, 0.48, () => SK.boy(g, R, bi, bo));
      g.fillStyle = R(candle); fillP(g, [[930, 1500], [970, 1500], [970, 1620], [930, 1620]]); g.fillStyle = R(flame); fillP(g, [[950, 1430], [970, 1480], [950, 1500], [930, 1480]]);
    },
    details: (c) => {
      K.place(c, 330, 1800, 0.66, () => SK.momLines(c, mo, { mood: "sad", mouth: "smile" }));
      K.place(c, 690, 1800, 0.48, () => SK.boyLines(c, bo, { mood: "cry", tears: true }));
      c.strokeStyle = "rgba(30,15,8,0.5)"; c.lineWidth = 4; K.line(c, [[250, 500], [250, 800]]); K.line(c, [[120, 650], [380, 650]]);
      c.fillStyle = "#e8f0ff"; c.beginPath(); c.arc(300, 560, 22, 0, TAU); c.fill();
    },
    glow: (c) => glowOn(c, () => { halo(c, 950, 1460, 420, 0.4, "255,190,110"); }),
  };
};

// ---------------------------------------------------------------- 6 · the pits of Navori at night (N4)
export const night = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a3a6a", shade: "#06060e", cut: 0.4, tone: rad(540, 200, 1300, 0.85, 0.05), grain: 0.12 };
  const moon = add("#f4f0e0", "#c8c0a0", flat(0.9)), arena = add("#4a2e2a", "#14080a", lin(0, 700, 0, 1500, 0.6, 0.2), 0.5, 0.06), gate = add("#2a1208", "#0a0402", flat(0.3)), inside = add("#ffb050", "#a04010", rad(540, 1300, 300, 0.95, 0.4), 0.5, 0.04);
  const crowdR = add("#3a1a10", "#120604", flat(0.3), 0.5, 0.02), banner = add("#a01a20", "#3a0408", flat(0.5)), street = add("#3a3444", "#0e0c12", lin(0, 1500, 0, 1920, 0.6, 0.3)), torch = add("#ffd070", "#ff7020", flat(0.9)), pole = add("#5a3a28", "#1a0e08", flat(0.5));
  const lt = rad(540, 1300, 900, 0.9, 0.25), bi = boyIds(add, lt);
  const bo = { armR: "chest" as K.ArmPose, armL: "hang" as K.ArmPose };
  return {
    key: "sett:night", seed: 59, regs, noLine: [1, moon, crowdR],
    paint: (g, R) => {
      g.fillStyle = R(moon); fillP(g, ell(820, 300, 90, 90, 32));
      g.fillStyle = R(arena); fillP(g, [[0, 1500], [0, 760], [140, 700], [540, 660], [940, 700], [1080, 760], [1080, 1500]]);
      g.fillStyle = R(gate); fillP(g, [[330, 1500], [330, 1060], [400, 960], [540, 920], [680, 960], [750, 1060], [750, 1500]]);
      g.fillStyle = R(inside); fillP(g, [[370, 1500], [370, 1080], [430, 1000], [540, 970], [650, 1000], [710, 1080], [710, 1500]]);
      g.fillStyle = R(crowdR); SK.crowd(g, 1180, 3, 3, 0.7);
      g.fillStyle = R(banner); fillP(g, [[150, 780], [270, 780], [270, 1100], [210, 1050], [150, 1100]]); fillP(g, [[810, 780], [930, 780], [930, 1100], [870, 1050], [810, 1100]]);
      g.fillStyle = R(street); fillP(g, [[0, 1480], [1080, 1480], [1080, 1920], [0, 1920]]);
      g.fillStyle = R(pole); fillP(g, [[290, 1100], [310, 1100], [314, 1480], [286, 1480]]); fillP(g, [[770, 1100], [790, 1100], [794, 1480], [766, 1480]]);
      g.fillStyle = R(torch); [[300, 1060], [780, 1060]].forEach(([x, y]) => fillP(g, [[x, y - 60], [x + 26, y + 10], [x, y + 40], [x - 26, y + 10]]));
      K.place(g, 900, 1880, 0.5, () => SK.boy(g, R, bi, bo), true);
    },
    details: (c) => {
      K.place(c, 900, 1880, 0.5, () => SK.boyLines(c, bo, { mood: "shock", look: [-14, 0] }), true);
      c.strokeStyle = "#e0a040"; c.lineWidth = 6; [[210, 900], [870, 900]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 34, 0, TAU); c.stroke(); K.line(c, [[x - 24, y - 24], [x + 24, y + 24]]); K.line(c, [[x + 24, y - 24], [x - 24, y + 24]]); });
    },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1250, 420, 0.35, "255,170,90"); halo(c, 300, 1050, 160, 0.5, "255,200,120"); halo(c, 780, 1050, 160, 0.5, "255,200,120"); sparks(c, 6, 30, "255,200,120", 900, 1300); }),
  };
};

// ---------------------------------------------------------------- 7 · endless punishment (N5, V get up)
export const pit = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#d88a4a", shade: "#2a0e08", cut: 0.4, tone: rad(540, 600, 1300, 0.9, 0.05), grain: 0.12 };
  const crowdR = add("#4a2016", "#120604", flat(0.35), 0.5, 0.02), wall = add("#6a4028", "#1e0e06", lin(0, 1150, 0, 1400, 0.7, 0.3)), sand = add("#e0b070", "#6a4020", rad(540, 1700, 700, 0.85, 0.3), 0.45, 0.08), star = add("#fff8c0", "#ffd060", flat(0.95));
  const lt = lightOn(500, 900, 1000), si = settIds(add, lt);
  const brute: PK.ManIds = { skin: add("#d8a080", "#6a3a26", lt, 0.44), hair: add("#3a2a20", "#100a06", lt), coat: add("#c88a68", "#5a2e1c", lt, 0.44), legs: add("#4a3a30", "#14100c", lt), boots: add("#2a1e16", "#0a0604", lt), hat: add("#2a2a2a", "#0a0a0a", lt) };
  const so: SK.SettOpts = { armR: "guard", armL: "hang", plain: true };
  return pitScene(regs, add, crowdR, wall, sand, star, si, brute, so);
};
const pitScene = (regs: Record<number, CReg>, _add: Add, crowdR: number, wall: number, sand: number, star: number, si: SK.SettIds, brute: PK.ManIds, so: SK.SettOpts): Scene => {
  const bo: PK.ManOpts = { hat: "none", beard: true, armR: "reach", armL: "out" };
  return {
    key: "sett:pit", seed: 61, regs, noLine: [1, crowdR],
    paint: (g, R) => {
      g.fillStyle = R(crowdR); SK.crowd(g, 780, 6, 11, 0.6);
      g.fillStyle = R(wall); fillP(g, [[0, 1200], [1080, 1200], [1080, 1420], [0, 1420]]);
      g.fillStyle = R(sand); fillP(g, [[0, 1380], [1080, 1380], [1080, 1920], [0, 1920]]);
      K.place(g, 800, 1820, 0.88, () => PK.man(g, R, brute, bo), true);
      K.place(g, 330, 1830, 0.72, () => SK.sett(g, R, si, so), false, -0.08);
      g.fillStyle = R(star); fillP(g, PK.spikes(470, 1000, 40, 110, 0, TAU, 8));
    },
    details: (c) => {
      K.place(c, 800, 1820, 0.88, () => PK.manLines(c, bo, { mood: "angry", mouth: "grit", iris: ["#2a1a10", "#6a4a2a", "#0a0604"], skin: "#d8a080" }), true);
      K.place(c, 330, 1830, 0.72, () => SK.settLines(c, so, { mood: "fierce", mouth: "grit" }), false, -0.08);
      K.place(c, 330, 1830, 0.72, () => { c.fillStyle = "rgba(120,40,120,0.35)"; c.beginPath(); c.ellipse(400, 960, 40, 26, 0, 0, TAU); c.fill(); c.strokeStyle = "#b0202a"; c.lineWidth = 5; K.line(c, [[560, 1018], [566, 1046]]); }, false, -0.08);
      c.strokeStyle = ink; c.lineWidth = 6; [[380, 900, 300, 840], [560, 900, 640, 830], [380, 1100, 300, 1150], [580, 1110, 660, 1170]].forEach(([a, b, d, e]) => K.line(c, [[a, b], [d, e]]));
    },
    glow: (c) => glowOn(c, () => { halo(c, 470, 1000, 300, 0.5, "255,230,150"); halo(c, 540, 400, 700, 0.2, "255,170,90"); }),
  };
};

// ---------------------------------------------------------------- 8 · every coin to his mother (N6)
export const coins = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3a3a64", shade: "#08060e", cut: 0.4, tone: rad(540, 1000, 1200, 0.8, 0.05), grain: 0.12 };
  const wall = add("#6a4a3a", "#1a0e0a", lin(0, 800, 0, 1500, 0.6, 0.3), 0.5, 0.08), door = add("#ffcc80", "#c07030", rad(540, 1100, 400, 0.95, 0.5), 0.5, 0.04), ground = add("#4a3e4a", "#120e14", lin(0, 1500, 0, 1920, 0.6, 0.3)), purse = add("#e0b860", "#6a4818", flat(0.62)), coin = add("#ffe080", "#a07010", flat(0.8));
  const lt = rad(540, 1100, 900, 0.92, 0.3), si = settIds(add, lt), mi = momIds(add, lt);
  const so: SK.SettOpts = { armR: "hold", armL: "hang", plain: true, bruised: true }, mo = { armR: "reach" as K.ArmPose, armL: "chest" as K.ArmPose };
  return {
    key: "sett:coins", seed: 63, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(wall); g.fillRect(0, 300, W, 1250);
      g.fillStyle = R(door); fillP(g, [[360, 1550], [360, 900], [540, 820], [720, 900], [720, 1550]]);
      g.fillStyle = R(ground); fillP(g, [[0, 1520], [1080, 1520], [1080, 1920], [0, 1920]]);
      K.place(g, 760, 1820, 0.6, () => SK.mom(g, R, mi, mo), true);
      K.place(g, 330, 1840, 0.62, () => SK.sett(g, R, si, so));
      g.fillStyle = R(purse); fillP(g, ell(560, 1500, 50, 58, 20)); fillP(g, [[530, 1446], [590, 1446], [574, 1420], [546, 1420]]);
      g.fillStyle = R(coin); [[520, 1580], [600, 1590], [560, 1610]].forEach(([x, y]) => fillP(g, ell(x, y, 18, 10, 12)));
    },
    details: (c) => {
      K.place(c, 760, 1820, 0.6, () => SK.momLines(c, mo, { mood: "happy", look: [-10, 0] }), true);
      K.place(c, 330, 1840, 0.62, () => SK.settLines(c, so, { mood: "happy", mouth: "smile", look: [10, 0] }));
      c.strokeStyle = "#8a5a10"; c.lineWidth = 3; K.line(c, [[530, 1460], [590, 1460]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1100, 500, 0.3, "255,190,110"); sparks(c, 8, 20, "255,230,140", 1400, 1650); }),
  };
};

// ---------------------------------------------------------------- 9 · the doors barred (N7-N8)
export const doors = (open: boolean) => (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#7a3a2a", shade: "#12060a", cut: 0.4, tone: rad(540, 900, 1300, 0.85, 0.05), grain: 0.12 };
  const stone = add("#7a5a4a", "#22140e", lin(0, 300, 0, 1500, 0.75, 0.3), 0.5, 0.1), wood = add("#7a4a2a", "#241208", lin(0, 700, 0, 1500, 0.75, 0.35), 0.45, 0.08), bar = add("#5a5a64", "#18181e", flat(0.55)), light = add("#fff0c0", "#ffb060", rad(540, 1100, 500, 0.98, 0.6), 0.5, 0.02), floor = add("#5a3a2a", "#140a06", lin(0, 1500, 0, 1920, 0.7, 0.3));
  const banner = add("#a01a20", "#3a0408", flat(0.5)), shadow = add("#1e0c08", "#060202", flat(0.3), 0.5, 0.02);
  const lt = lightOn(540, 1300, 900), owner: PK.ManIds = { skin: add("#e8b898", "#8a5a46", lt, 0.44), hair: add("#2a2020", "#0a0808", lt), coat: add("#8a1a22", "#2a0408", lt), legs: add("#2a2a30", "#0a0a0e", lt), boots: add("#1a1418", "#060406", lt), hat: add("#2a2a2a", "#0a0a0a", lt), trim: add("#c8a050", "#5a4018", lt) };
  const oo: PK.ManOpts = { hat: "none", armR: "hang", armL: "reach" };
  return {
    key: `sett:doors:${open}`, seed: 65, regs, noLine: [1, shadow],
    paint: (g, R) => {
      g.fillStyle = R(stone); fillP(g, [[0, 1500], [0, 300], [1080, 300], [1080, 1500]]);
      g.fillStyle = R(banner); fillP(g, [[60, 340], [220, 340], [220, 900], [140, 820], [60, 900]]); fillP(g, [[860, 340], [1020, 340], [1020, 900], [940, 820], [860, 900]]);
      g.fillStyle = R(floor); fillP(g, [[0, 1480], [1080, 1480], [1080, 1920], [0, 1920]]);
      if (!open) {
        g.fillStyle = R(wood); fillP(g, [[270, 1500], [270, 700], [400, 580], [540, 550], [680, 580], [810, 700], [810, 1500]]);
        g.fillStyle = R(bar); fillP(g, [[230, 1040], [850, 1040], [850, 1110], [230, 1110]]); [[300, 1000], [780, 1000]].forEach(([x, y]) => fillP(g, [[x - 30, y], [x + 30, y], [x + 30, y + 150], [x - 30, y + 150]]));
      } else {
        g.fillStyle = R(light); fillP(g, [[270, 1500], [270, 700], [400, 580], [540, 550], [680, 580], [810, 700], [810, 1500]]);
        g.fillStyle = R(wood); fillP(g, [[150, 1560], [270, 1500], [270, 700], [170, 760]]); fillP(g, [[930, 1560], [810, 1500], [810, 700], [910, 760]]);
        g.fillStyle = R(shadow); K.place(g, 540, 1500, 0.62, () => { fillP(g, SK.SETT_MANTLE); fillP(g, SK.SETT_HAIR_BACK); fillP(g, SK.EAR_TOP_L); fillP(g, SK.EAR_TOP_R); fillP(g, ell(520, 860, 230, 210, 40)); fillP(g, SK.SETT_CHEST); fillP(g, SK.PANT_L); fillP(g, SK.PANT_R); fillP(g, SK.PAULD_S); fillP(g, SK.PAULD_S_R); fillP(g, SK.PAULD_HORN); fillP(g, SK.PAULD_HORN_R); [false, true].forEach((r) => { const [s, e, h] = SK.settArm("hang", r); fillP(g, K.arm(s, e, h, 92, 70)); fillP(g, ell(h[0], h[1], 46, 42, 20)); }); });
        K.place(g, 250, 1830, 0.5, () => PK.man(g, R, owner, oo), false, -1.2, 520, 1300);
        K.place(g, 820, 1850, 0.5, () => PK.man(g, R, owner, oo), true, 1.15, 520, 1300);
      }
    },
    details: (c) => {
      if (!open) { c.strokeStyle = "rgba(30,12,4,0.7)"; c.lineWidth = 5; for (let x = 340; x < 800; x += 70) K.line(c, [[x, 620 + Math.abs(540 - x) * 0.2], [x, 1500]]); K.line(c, [[540, 550], [540, 1500]]); }
      else {
        K.place(c, 250, 1830, 0.5, () => PK.manLines(c, oo, { mood: "pain", tears: true }), false, -1.2, 520, 1300);
        K.place(c, 820, 1850, 0.5, () => PK.manLines(c, oo, { mood: "closed", mouth: "wail" }), true, 1.15, 520, 1300);
        c.fillStyle = "#ffcc60"; [[466, 1023], [614, 1023]].forEach(([x, y]) => { const X = 540 + (x - 520) * 0.62, Y = 1500 + (y - 1716) * 0.62; c.beginPath(); c.ellipse(X, Y, 16, 10, 0, 0, TAU); c.fill(); });
      }
      c.strokeStyle = "#e0c060"; c.lineWidth = 6; [[140, 560], [940, 560]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 40, 0, TAU); c.stroke(); K.line(c, [[x - 28, y - 28], [x + 28, y + 28]]); K.line(c, [[x + 28, y - 28], [x - 28, y + 28]]); });
    },
    glow: (c) => glowOn(c, () => { if (open) { halo(c, 540, 1100, 650, 0.45, "255,220,150"); [[466, 1023], [614, 1023]].forEach(([x, y]) => halo(c, 540 + (x - 520) * 0.62, 1500 + (y - 1716) * 0.62, 50, 0.7, "255,200,90")); } else halo(c, 540, 1500, 400, 0.12, "255,160,90"); }),
  };
};

// ---------------------------------------------------------------- 10 · the throne of the underworld (N9, V perfected)
export const throne = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#a05a3a", shade: "#14060a", cut: 0.4, tone: rad(540, 700, 1300, 0.9, 0.05), grain: 0.12 };
  const seat = add("#4a2030", "#12060c", lin(0, 300, 0, 1500, 0.7, 0.3), 0.5, 0.06), trim = add("#ffd870", "#8a5410", flat(0.62)), fur = add("#5a4a8a", "#120c26", lin(0, 900, 0, 1500, 0.8, 0.3), 0.5, 0.12), pile = add("#ffd060", "#8a5a10", rad(540, 1500, 700, 0.95, 0.4), 0.5, 0.1), floor = add("#3a1e1e", "#0e0606", flat(0.4)), crowdR = add("#2a1010", "#0a0404", flat(0.3), 0.5, 0.02);
  const lt = lightOn(540, 900, 1000), si = settIds(add, lt);
  const so: SK.SettOpts = { armR: "rest", armL: "rest" };
  return {
    key: "sett:throne", seed: 67, regs, noLine: [1, crowdR],
    paint: (g, R) => {
      g.fillStyle = R(seat); fillP(g, [[150, 1600], [150, 520], [260, 380], [380, 440], [540, 300], [700, 440], [820, 380], [930, 520], [930, 1600]]);
      g.fillStyle = R(trim); fillP(g, band([[150, 520], [260, 380], [380, 440], [540, 300], [700, 440], [820, 380], [930, 520]], 26, 26)); fillP(g, PK.spikes(540, 360, 30, 80, Math.PI * 1.1, Math.PI * 1.9, 4));
      g.fillStyle = R(fur); fillP(g, K.scallop([[120, 1400], [140, 1240], [240, 1220], [240, 1460], [120, 1460]], 14)); fillP(g, K.scallop([[960, 1400], [940, 1240], [840, 1220], [840, 1460], [960, 1460]], 14));
      g.fillStyle = R(floor); fillP(g, [[0, 1580], [1080, 1580], [1080, 1920], [0, 1920]]);
      K.place(g, 540, 1760, 0.82, () => SK.sett(g, R, si, so));
      g.fillStyle = R(pile); fillP(g, K.scallop([[0, 1920], [0, 1660], [200, 1560], [420, 1620], [540, 1580], [700, 1610], [880, 1550], [1080, 1640], [1080, 1920]], 22));
      g.fillStyle = R(crowdR); SK.crowd(g, 1800, 2, 19, 0.6);
    },
    details: (c) => {
      K.place(c, 540, 1760, 0.82, () => SK.settLines(c, so, { mood: "sly", mouth: "smirk" }));
      c.strokeStyle = "#8a5a10"; c.lineWidth = 3; const r = rng(4); for (let i = 0; i < 60; i++) { const x = r() * W, y = 1620 + r() * 200; c.beginPath(); c.ellipse(x, y, 16, 8, 0, 0, TAU); c.stroke(); }
    },
    glow: (c) => glowOn(c, () => { halo(c, 540, 1600, 600, 0.3, "255,200,90"); sparks(c, 12, 60, "255,220,120", 1450, 1900); halo(c, 540, 600, 500, 0.15, "255,160,120"); }),
  };
};

// ---------------------------------------------------------------- 11 · waiting for his father, at sea's edge (N10, V old man)
export const dock = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#ffc080", shade: "#3a3a6a", cut: 0.4, tone: lin(1000, 600, 300, 1300, 0.95, 0.25), grain: 0.1 };
  const sun = add("#fff4d0", "#ffb870", flat(0.92)), sea = add("#5a6a9a", "#141a3a", lin(0, 1150, 0, 1600, 0.85, 0.25), 0.5, 0.05), rail = add("#6a4a34", "#1e120a", lin(0, 1450, 0, 1920, 0.8, 0.35), 0.45, 0.06);
  const lt = lightOn(800, 900, 1100), si = settIds(add, lt);
  const so: SK.SettOpts = { armR: "cross", armL: "cross" };
  return {
    key: "sett:dock", seed: 69, regs, noLine: [1, sun],
    paint: (g, R) => {
      g.fillStyle = R(sun); fillP(g, ell(900, 1120, 120, 120, 40));
      g.fillStyle = R(sea); g.fillRect(0, 1150, W, 500);
      g.fillStyle = R(rail); fillP(g, [[0, 1560], [1080, 1500], [1080, 1920], [0, 1920]]);
      K.place(g, 470, 1780, 0.8, () => SK.sett(g, R, si, so));
    },
    details: (c) => {
      K.place(c, 470, 1780, 0.8, () => SK.settLines(c, so, { mood: "fierce", mouth: "flat", look: [14, 0] }));
      c.strokeStyle = "rgba(255,230,180,0.6)"; c.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = 1200 + i * 40, w = 160 - i * 10; K.line(c, [[900 - w, y], [900 + w, y]]); }
      c.strokeStyle = "rgba(40,20,10,0.5)"; c.lineWidth = 3; for (let i = 0; i < 6; i++) K.line(c, [[0, 1620 + i * 50], [1080, 1560 + i * 55]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 900, 1120, 520, 0.4, "255,200,140"); }),
  };
};

// ---------------------------------------------------------------- 12 · the boy no one wanted, and his mother (N11)
export const home = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#ffd8a8", shade: "#7a4a3a", cut: 0.4, tone: rad(540, 700, 1200, 0.95, 0.3), grain: 0.08 };
  const wall = add("#f0d0a8", "#a0704a", rad(540, 800, 1000, 0.9, 0.4), 0.5, 0.06), floor = add("#c89a6a", "#6a4a2a", lin(0, 1500, 0, 1920, 0.8, 0.35)), silk = add("#7ac0b8", "#2a6a64", flat(0.6)), silk2 = add("#e86a8a", "#8a2a40", flat(0.6)), lamp = add("#ffe8a0", "#e0a040", flat(0.9)), bloomR = add("#ffc0d4", "#c0708a", flat(0.62));
  const lt = lightOn(540, 1000, 1000), si = settIds(add, lt), mi = momIds(add, lt);
  const so: SK.SettOpts = { armR: "thumb", armL: "hip" }, mo = { armR: "chest" as K.ArmPose, armL: "hold" as K.ArmPose };
  return {
    key: "sett:home", seed: 71, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(wall); g.fillRect(0, 200, W, 1350);
      g.fillStyle = R(bloomR); bloom(g, 880, 520, 0.9, 11);
      g.fillStyle = R(lamp); fillP(g, [[110, 440], [190, 440], [210, 600], [90, 600]]);
      g.fillStyle = R(floor); fillP(g, [[0, 1520], [1080, 1520], [1080, 1920], [0, 1920]]);
      K.place(g, 330, 1820, 0.6, () => SK.mom(g, R, mi, mo));
      g.fillStyle = R(silk); fillP(g, [[60, 1560], [260, 1560], [250, 1660], [70, 1660]]); g.fillStyle = R(silk2); fillP(g, band([[150, 1560], [150, 1660]], 30, 30)); fillP(g, band([[60, 1600], [260, 1600]], 26, 26));
      K.place(g, 750, 1840, 0.64, () => SK.sett(g, R, si, so));
    },
    details: (c) => {
      K.place(c, 330, 1820, 0.6, () => SK.momLines(c, mo, { mood: "happy" }));
      K.place(c, 750, 1840, 0.64, () => SK.settLines(c, so, { mood: "happy", mouth: "open" }));
    },
    glow: (c) => glowOn(c, () => { halo(c, 150, 520, 300, 0.4, "255,220,150"); petals(c, 13, 18, 0.5); }),
  };
};
