// VIEGO LORE · the scene boards of episode 1, in the cover hand (coverKit.ts) with the cast of chibiKit.ts.
// One board per beat of the story; the film moves a camera over them, adds mist, motes and captions.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { lin, rad, flat, sum } from "./scratchKit";
import type { CReg, Scene } from "./coverKit";
import { W, H } from "./coverKit";
import * as K from "./chibiKit";
import * as B from "./viegoBaby";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP, scallop } = K;
type Tone = (x: number, y: number) => number;
// a small region allocator: each scene names its regions, ids from 1 (1 = the background)
const alloc = () => { let n = 1; const regs: Record<number, CReg> = {}; const add = (lit: string, shade: string, tone: Tone, cut = 0.5, grain = 0.05): number => { const id = n++; regs[id] = { lit, shade, tone, cut, grain }; return id; }; return { regs, add }; };
const lightOn = (x: number, y: number, r: number, hi = 0.92, lo = 0.28) => rad(x - 80, y - 120, r, hi, lo);
const halo = (c: Ctx, x: number, y: number, r: number, a: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
const glowOn = (c: Ctx, fn: () => void) => { c.save(); c.globalCompositeOperation = "lighter"; fn(); c.restore(); };
const motesIn = (c: Ctx, seed: number, n: number, col: string, y0 = 200, y1 = 1700, diamond = false) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = r() * W, y = y0 + r() * (y1 - y0), s = 2 + r() * 5; c.fillStyle = `rgba(${col},${0.2 + r() * 0.5})`; c.beginPath(); if (diamond) { c.moveTo(x, y - s * 2); c.lineTo(x + s, y); c.lineTo(x, y + s * 2); c.lineTo(x - s, y); } else c.arc(x, y, s, 0, TAU); c.fill(); } };
// Viego's palettes, by state
const viegoIds = (add: ReturnType<typeof alloc>["add"], v: B.Variant, lt: Tone, opts: { sword?: boolean } = {}): K.ViegoIds => v === "alive" ? {
  coat: add("#5f86c2", "#22325a", lt, 0.48), shirt: add("#e8c766", "#8e6a2a", flat(0.62), 0.45), skin: add("#f4c9a6", "#b47a66", lt, 0.42), hair: add("#a86a3a", "#4a2614", lt, 0.46),
  legs: add("#c8a476", "#6a4c2e", lt), boots: add("#3f3a4c", "#141018", lt), armour: add("#46506e", "#12141e", lt), crown: add("#ffe08a", "#a8761e", lt), belt: add("#7a5236", "#2e1c12", lt),
  glove: add("#f4c9a6", "#b47a66", flat(0.7), 0.45), gem: add("#8fc8ff", "#1c4c9a", lt), trim: add("#ffd877", "#9a6c1c", lt),
  ...(opts.sword ? { blade: add("#eef3f6", "#8592a0", lt), guard: add("#f7dc8a", "#8a6420", lt) } : {}),
} : {
  tails: add("#2c3242", "#0b0d14", lt), coat: add("#363d50", "#0e1018", lt), collar: add("#3b4256", "#0e1018", lt), skin: add("#f1e4de", "#a8959c", lt, 0.42), hair: add("#f4f7f8", "#9fadbd", lt, 0.44),
  legs: add("#2c3142", "#0b0d14", lt), boots: add("#3a3f50", "#0b0c12", lt), armour: add("#2f3444", "#07080c", lt, 0.55), crown: add("#d4fff1", "#35e8b0", flat(0.8)), belt: add("#4a4458", "#120f18", lt),
  glove: add("#3a3f50", "#0b0c12", flat(0.55)),
  ...(opts.sword ? { blade: add("#9bffe0", "#20b48c", flat(0.8)), guard: add("#7dffd6", "#147a60", flat(0.8)) } : {}),
};
const isoldeIds = (add: ReturnType<typeof alloc>["add"], lt: Tone, mode: "live" | "pale" | "soul" = "live"): K.IsoldeIds => mode === "soul" ? {
  skin: add("#f4fbff", "#9cc4e8", lt, 0.4), hair: add("#e8f4ff", "#88b4dc", lt, 0.42), dress: add("#ffffff", "#a8cdea", lt, 0.4), bodice: add("#d8ecff", "#7aa8d8", lt), sleeve: add("#ffffff", "#a8cdea", lt, 0.4), trim: add("#ffffff", "#b8dcff", flat(0.8)), shoes: add("#ffffff", "#a8cdea", lt),
} : {
  skin: mode === "pale" ? add("#e8e0dc", "#9a9098", lt, 0.42) : add("#f6d8c4", "#b8806c", lt, 0.42), hair: add("#a2482a", "#4a1a10", lt, 0.46), dress: add("#f6ecd8", "#a8906e", lt, 0.46),
  bodice: add("#4f7cc2", "#1e3462", lt, 0.48), sleeve: add("#fbf4e6", "#b49c7a", lt, 0.46), trim: add("#e0c070", "#8a6a28", lt), shoes: add("#6a4a3a", "#2a1a12", lt),
};
const kalistaIds = (add: ReturnType<typeof alloc>["add"], lt: Tone): K.KalistaIds => ({
  skin: add("#c89068", "#7a4a30", lt, 0.42), hair: add("#2a2430", "#08060a", lt, 0.46), armour: add("#3c5a9a", "#121e40", lt, 0.5), trim: add("#f0c860", "#8a5a14", lt), tabard: add("#7a2838", "#2a0812", lt), legs: add("#4a5468", "#14161e", lt), boots: add("#2c2a34", "#0c0b10", lt),
  shaft: add("#8a5a32", "#3a200e", lt), tip: add("#e8eef2", "#7a8896", lt),
});
const ink = "#1a1018";

// ---------------------------------------------------------------- 1 · the seamstress (N3: Isolde, V3)
export const isoldeMeet = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#f6c49c", shade: "#7a4458", cut: 0.4, tone: rad(540, 700, 900, 0.95, 0.2), grain: 0.12 };
  const win = add("#fff2cc", "#f0a970", rad(540, 640, 460, 0.95, 0.45), 0.4, 0.06), floor = add("#c98f6e", "#5a3640", lin(0, 1560, 0, 1920, 0.8, 0.5), 0.45, 0.03), rug = add("#b8343a", "#5a1420", lin(0, 1600, 0, 1920, 0.8, 0.4));
  const li = isoldeIds(add, lightOn(330, 1150, 700)), vi = viegoIds(add, "alive", lightOn(760, 1150, 700));
  const cloth = add("#6a9ad8", "#24447a", lin(400, 1250, 620, 1350, 0.9, 0.3)), rose = add("#e83a4a", "#7a0e1a", flat(0.7)), stem = add("#4a9a4a", "#1a4a1a", flat(0.6)), spool = add("#e8d6a8", "#8a6a3a", flat(0.6));
  const WIN: P[] = (() => { const pts: P[] = [[260, 1560], [260, 700]]; for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; pts.push([540 + Math.cos(a) * 280, 700 + Math.sin(a) * 320]); } pts.push([820, 700], [820, 1560]); return pts; })();
  const iso: K.IsoldeOpts = { armR: "sew", armL: "sew" }, vo: K.ViegoOpts = { v: "alive", armR: "out", armL: "hang" };
  return {
    key: "lore:isolde", seed: 3, regs, noLine: [1, win],
    paint: (g, R) => {
      g.fillStyle = R(win); fillP(g, WIN); g.fillStyle = R(floor); g.fillRect(0, 1560, W, H); g.fillStyle = R(rug); fillP(g, ell(540, 1700, 470, 110, 40));
      K.place(g, 330, 1690, 0.56, () => { K.isolde(g, R, li, iso); g.fillStyle = R(cloth); fillP(g, [[400, 1180], [640, 1170], [660, 1300], [600, 1420], [470, 1430], [390, 1320]]); });
      K.place(g, 770, 1690, 0.56, () => { K.viego(g, R, vi, vo); g.fillStyle = R(stem); fillP(g, band([[920, 1080], [940, 960]], 10, 8)); g.fillStyle = R(rose); fillP(g, scallop(ell(944, 930, 46, 40, 10), 8)); }, true);
      g.fillStyle = R(spool); fillP(g, ell(150, 1640, 50, 34, 20));
    },
    details: (c) => {
      K.place(c, 330, 1690, 0.56, () => { K.isoldeLines(c, iso, { mood: "soft", look: [12, 0], blush: true }); c.strokeStyle = "#f4f4f4"; c.lineWidth = 3; K.line(c, [[620, 1210], [700, 1110]]); c.strokeStyle = "#c8d8f0"; c.lineWidth = 2; c.beginPath(); c.moveTo(700, 1110); c.bezierCurveTo(760, 1060, 720, 1300, 640, 1260); c.stroke(); c.strokeStyle = "rgba(20,30,60,0.6)"; c.setLineDash([10, 8]); c.lineWidth = 3; K.line(c, [[420, 1240], [630, 1230]]); c.setLineDash([]); });
      K.place(c, 770, 1690, 0.56, () => { K.viegoLines(c, vo, { mood: "love", look: [10, 0] }); c.strokeStyle = "#7a0e1a"; c.lineWidth = 3; c.beginPath(); c.arc(944, 930, 18, 0.5, 5); c.stroke(); }, true);
      c.strokeStyle = "#8a6a3a"; c.lineWidth = 3; K.line(c, [[110, 1630], [190, 1630]]); K.line(c, [[110, 1650], [190, 1650]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 540, 650, 460, 0.22, "255,220,170"); [[540, 300], [470, 330], [610, 330]].forEach(([x, y]) => halo(c, x, y, 40, 0.3, "255,240,210")); motesIn(c, 41, 40, "255,235,200"); c.fillStyle = "rgba(255,110,140,0.85)"; [[540, 860, 26], [600, 760, 18], [480, 720, 14]].forEach(([x, y, s]) => { c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 1.8, y - s * 0.3, x - s * 0.8, y - s * 1.6, x, y - s * 0.5); c.bezierCurveTo(x + s * 0.8, y - s * 1.6, x + s * 1.8, y - s * 0.3, x, y + s); c.fill(); }); }),
  };
};

// ---------------------------------------------------------------- 2 · the assassin's blade (N4)
export const poison = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#3e4878", shade: "#0e1024", cut: 0.4, tone: rad(540, 600, 900, 0.75, 0.1), grain: 0.12 };
  const win = add("#b8c8f0", "#4a5a90", rad(540, 560, 330, 0.9, 0.35), 0.45), moon = add("#fffbe8", "#e8dca8", flat(0.9)), curtain = add("#a8283a", "#3a0812", (x) => 0.6 + 0.3 * Math.sin(x * 0.06), 0.5, 0.04), floor = add("#4a4a6a", "#12121e", lin(0, 1600, 0, 1920, 0.7, 0.4), 0.45, 0.03);
  const ki = kalistaIds(add, lightOn(200, 1150, 600)), li = isoldeIds(add, lightOn(540, 1150, 700)), ai = { cloak: add("#3a3048", "#0c0a12", lightOn(900, 1150, 600)), mask: add("#1e1a26", "#08060c", flat(0.4)), dagger: add("#c8ffd0", "#3aa050", flat(0.8)) };
  const WIN: P[] = (() => { const pts: P[] = [[340, 1300], [340, 560]]; for (let i = 0; i <= 16; i++) { const a = Math.PI + (i / 16) * Math.PI; pts.push([540 + Math.cos(a) * 200, 560 + Math.sin(a) * 230]); } pts.push([740, 560], [740, 1300]); return pts; })();
  const iso: K.IsoldeOpts = { armR: "clutch", armL: "hang" };
  return {
    key: "lore:poison", seed: 9, regs, noLine: [1, win],
    paint: (g, R) => {
      g.fillStyle = R(win); fillP(g, WIN); g.fillStyle = R(moon); fillP(g, ell(600, 520, 70, 70, 30));
      g.fillStyle = R(curtain); fillP(g, [[0, 0], [260, 0], [300, 400], [250, 900], [300, 1500], [0, 1560]]); fillP(g, [[1080, 0], [820, 0], [780, 400], [830, 900], [780, 1500], [1080, 1560]]);
      g.fillStyle = R(floor); g.fillRect(0, 1560, W, H);
      K.place(g, 900, 1620, 0.46, () => K.assassin(g, R, ai), true);
      K.place(g, 190, 1660, 0.5, () => K.kalista(g, R, ki, { armR: "spear", armL: "spear", spear: [[600, 1300], [980, 760]] }));
      K.place(g, 560, 1720, 0.6, () => K.isolde(g, R, li, iso));
      // the dagger, knocked spinning into the air
      g.fillStyle = R(ai.dagger); fillP(g, [[700, 560], [800, 430], [812, 444], [716, 574]]); g.fillStyle = R(ai.cloak); fillP(g, band([[690, 578], [716, 600]], 22, 22));
    },
    details: (c) => {
      K.place(c, 900, 1620, 0.46, () => K.assassinLines(c), true);
      K.place(c, 190, 1660, 0.5, () => K.kalistaLines(c, { mood: "fierce", look: [14, -6] }));
      K.place(c, 560, 1720, 0.6, () => { K.isoldeLines(c, iso, { mood: "pain", tears: true, blush: false }); c.strokeStyle = "#3adc6a"; c.lineWidth = 4; [[[400, 1300], [380, 1250], [392, 1200]], [[410, 1310], [440, 1260], [430, 1220]], [[396, 1290], [360, 1280]]].forEach((s) => K.line(c, s as P[])); });
      c.strokeStyle = "#ffffff"; c.lineWidth = 6; [[[640, 640], [700, 560]], [[600, 600], [670, 520]], [[820, 400], [860, 360]]].forEach((s) => K.line(c, s as P[]));
      c.fillStyle = "#3adc6a"; [[730, 600], [742, 640], [720, 680]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 12); c.quadraticCurveTo(x + 9, y + 4, x, y + 10); c.quadraticCurveTo(x - 9, y + 4, x, y - 12); c.fill(); });
    },
    glow: (c) => glowOn(c, () => { halo(c, 600, 520, 260, 0.3, "200,220,255"); halo(c, 760, 500, 120, 0.5, "90,255,140"); halo(c, 420, 1470, 90, 0.4, "90,255,140"); }),
  };
};

// ---------------------------------------------------------------- 3 · the sickbed (N5 + V4), and her death (N6 end)
export const bed = (dead: boolean): Scene => {
  const { regs, add } = alloc();
  regs[1] = dead ? { lit: "#6a7a94", shade: "#141a2a", cut: 0.4, tone: rad(300, 500, 1000, 0.7, 0.15), grain: 0.12 } : { lit: "#e6a07a", shade: "#5a2a3a", cut: 0.4, tone: rad(250, 600, 1000, 0.9, 0.2), grain: 0.12 };
  const wall = add(dead ? "#56627a" : "#c8805e", dead ? "#121826" : "#4a2030", lin(0, 300, 0, 1200, 0.7, 0.3), 0.45, 0.05);
  const head = add(dead ? "#5a4a4a" : "#8a5236", dead ? "#1a1212" : "#2e140a", lin(0, 700, 300, 1100, 0.75, 0.3)), sheet = add(dead ? "#c8ccd8" : "#f4ead6", dead ? "#4a5068" : "#a8906e", lin(100, 1100, 900, 1600, 0.9, 0.35), 0.45, 0.04), blanket = add(dead ? "#5a6a9a" : "#4f7cc2", dead ? "#161c34" : "#1e3462", lin(100, 1250, 1000, 1700, 0.85, 0.3), 0.48, 0.04);
  const pillow = add(dead ? "#e0e4ee" : "#fffaf0", dead ? "#7a8098" : "#c8b89a", lin(80, 1000, 400, 1250, 0.9, 0.4)), floor = add(dead ? "#3a4256" : "#6a3e30", dead ? "#0c1018" : "#241210", lin(0, 1650, 0, 1920, 0.7, 0.4), 0.45, 0.03);
  const li = isoldeIds(add, lightOn(300, 1100, 500), dead ? "pale" : "live"), vi = viegoIds(add, "alive", lightOn(720, 1100, 700));
  const glass = add("#7affa8", "#1a7a3a", flat(0.75)), glass2 = add("#c48aff", "#4a1a8a", flat(0.75)), coin = add("#ffe08a", "#a8761e", flat(0.75)), candle = add("#fff4dc", "#c8a870", flat(0.7)), stool = add("#7a4a2a", "#2a160a", flat(0.5));
  const vo: K.ViegoOpts = { v: "alive", armR: "hold", armL: "hang" };
  const HEADBOARD: P[] = [[60, 1260], [60, 760], [120, 700], [240, 680], [360, 700], [420, 760], [420, 1260]];
  return {
    key: `lore:bed:${dead ? "dead" : "sick"}`, seed: dead ? 13 : 11, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(wall); g.fillRect(0, 0, W, 1660); g.fillStyle = R(floor); g.fillRect(0, 1640, W, H);
      g.fillStyle = R(head); fillP(g, HEADBOARD);
      K.place(g, 760, 1560, 0.64, () => K.viego(g, R, vi, vo), true);
      g.fillStyle = R(sheet); fillP(g, [[60, 1200], [1000, 1220], [1010, 1640], [50, 1640]]);
      g.fillStyle = R(pillow); fillP(g, scallop([[90, 1060], [200, 1010], [380, 1030], [440, 1120], [400, 1240], [200, 1260], [80, 1200], [90, 1060]], 10));
      K.placeHead(g, 270, 1110, 0.5, () => { g.fillStyle = R(li.hair); fillP(g, K.ISOLDE_BACK.filter(([, y]) => y < 1200)); g.fillStyle = R(li.skin); fillP(g, B.FACE); g.fillStyle = R(li.hair); fillP(g, K.ISOLDE_BANGS); }, false, -0.35);
      g.fillStyle = R(blanket); fillP(g, scallop([[180, 1240], [420, 1200], [700, 1230], [990, 1250], [1010, 1560], [70, 1560], [80, 1300], [180, 1240]], 12));
      g.fillStyle = R(li.skin); fillP(g, ell(560, 1250, 30, 24, 20));
      g.fillStyle = R(stool); fillP(g, [[840, 1500], [1040, 1500], [1020, 1540], [860, 1540]]); fillP(g, band([[870, 1540], [860, 1700]], 16, 16)); fillP(g, band([[1010, 1540], [1020, 1700]], 16, 16));
      if (!dead) { g.fillStyle = R(glass); fillP(g, [[870, 1500], [870, 1430], [890, 1400], [890, 1370], [910, 1370], [910, 1400], [930, 1430], [930, 1500]]); g.fillStyle = R(glass2); fillP(g, [[950, 1500], [950, 1450], [990, 1450], [990, 1500]]); fillP(g, band([[960, 1450], [980, 1420]], 14, 14)); g.fillStyle = R(coin); [[160, 1720], [240, 1760], [320, 1730], [420, 1780], [120, 1800], [560, 1760], [680, 1800]].forEach(([x, y]) => fillP(g, ell(x, y, 26, 14, 16))); }
      g.fillStyle = R(candle); fillP(g, [[1000, 1500], [1000, 1380], [1024, 1380], [1024, 1500]]);
    },
    details: (c) => {
      K.place(c, 760, 1560, 0.64, () => K.viegoLines(c, vo, dead ? { mood: "cry", tears: true, blush: false, look: [12, 10] } : { mood: "sad", blush: false, look: [14, 12] }), true);
      K.placeHead(c, 270, 1110, 0.5, () => { K.face(c, { iris: ["#2e5a36", "#7cc488", "#10200f"], mood: dead ? "closed" : "sad", skin: dead ? "#e8e0dc" : "#f6d8c4", lash: 11, look: [10, -4], mouth: dead ? "flat" : "frown" }); if (!dead) { c.strokeStyle = "#3adc6a"; c.lineWidth = 4; K.line(c, [[640, 1020], [690, 1060], [680, 1100]]); K.line(c, [[600, 1040], [620, 1090]]); c.fillStyle = "rgba(160,210,255,0.8)"; c.beginPath(); c.ellipse(330, 760, 12, 18, 0, 0, TAU); c.fill(); } }, false, -0.35);
      c.strokeStyle = dead ? "rgba(30,40,70,0.6)" : "rgba(30,50,100,0.5)"; c.lineWidth = 3; [[[300, 1300], [400, 1500]], [[600, 1290], [640, 1520]], [[820, 1300], [860, 1520]]].forEach((s) => K.line(c, s as P[]));
      if (dead) { c.strokeStyle = "rgba(200,210,230,0.6)"; c.lineWidth = 3; c.beginPath(); c.moveTo(1012, 1370); c.bezierCurveTo(990, 1320, 1040, 1280, 1010, 1220); c.stroke(); c.fillStyle = "#e8eef8"; [[300, 1580, 0.3], [460, 1600, -0.5], [640, 1590, 0.8]].forEach(([x, y, a]) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 18, 9, 0, 0, TAU); c.fill(); c.restore(); }); }
    },
    glow: (c) => glowOn(c, () => { if (!dead) { halo(c, 1012, 1350, 200, 0.45, "255,200,120"); halo(c, 900, 1440, 90, 0.4, "90,255,140"); motesIn(c, 51, 30, "255,220,170", 900, 1600); } else { halo(c, 300, 1100, 300, 0.18, "180,200,255"); motesIn(c, 52, 24, "200,215,255", 300, 1500); } }),
  };
};

// ---------------------------------------------------------------- 4 · Kalista sails for the Blessed Isles (N6)
export const ship = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#ffd8a0", shade: "#6a3a5a", cut: 0.4, tone: lin(0, 200, 0, 1100, 0.95, 0.25), grain: 0.1 };
  const sun = add("#fff6d8", "#ffcf80", flat(0.9)), isle = add("#fff4e0", "#c8a0b0", lin(800, 900, 1000, 1000, 0.9, 0.4)), sea = add("#5a7ab8", "#1a2650", lin(0, 1000, 0, 1920, 0.8, 0.3), 0.45, 0.04), foam = add("#eaf4ff", "#9ab4dc", flat(0.8)), hull = add("#8a5a32", "#2e1608", lin(0, 1300, 700, 1920, 0.8, 0.3)), rail = add("#c8964a", "#5a3a14", flat(0.65)), sail = add("#e8dcc8", "#8a7a6a", lin(0, 300, 400, 900, 0.85, 0.35));
  const ki = kalistaIds(add, lightOn(420, 1200, 600));
  const ko = { armR: "spear" as K.ArmPose, armL: "spear" as K.ArmPose, spear: [[560, 1340], [1000, 980]] as [P, P] };
  return {
    key: "lore:ship", seed: 17, regs, noLine: [1, sun],
    paint: (g, R) => {
      g.fillStyle = R(sun); fillP(g, ell(880, 860, 120, 120, 40));
      g.fillStyle = R(isle); fillP(g, [[760, 990], [800, 940], [830, 900], [850, 860], [870, 900], [900, 880], [930, 930], [980, 960], [1020, 990]]);
      g.fillStyle = R(sea); g.fillRect(0, 980, W, H);
      g.fillStyle = R(foam); for (let i = 0; i < 9; i++) { const y = 1080 + i * 90, x0 = (i * 173) % 900; fillP(g, band(curve([x0, y], [x0 + 60, y - 20], [x0 + 120, y - 20], [x0 + 180, y], 8), 10, 4)); }
      g.fillStyle = R(sail); fillP(g, [[60, 120], [380, 220], [420, 900], [40, 980]]);
      g.fillStyle = R(hull); fillP(g, [[0, 1520], [560, 1460], [900, 1380], [700, 1700], [0, 1920]]);
      g.fillStyle = R(rail); fillP(g, band([[0, 1500], [560, 1440], [910, 1372]], 22, 18));
      K.place(g, 420, 1480, 0.62, () => K.kalista(g, R, ki, ko));
    },
    details: (c) => {
      K.place(c, 420, 1480, 0.62, () => K.kalistaLines(c, { mood: "fierce", look: [18, -4] }));
      c.strokeStyle = "rgba(40,20,10,0.6)"; c.lineWidth = 4; for (let x = 60; x < 700; x += 80) K.line(c, [[x, 1560 - x * 0.1], [x + 40, 1900]]);
      c.strokeStyle = "rgba(90,70,60,0.5)"; c.lineWidth = 3; K.line(c, [[60, 400], [400, 470]]); K.line(c, [[50, 700], [410, 720]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 880, 860, 420, 0.35, "255,230,180"); halo(c, 880, 950, 160, 0.5, "255,255,220"); motesIn(c, 61, 30, "255,240,210", 500, 1100); }),
  };
};

// ---------------------------------------------------------------- 5 · the Blessed Isles: invaded (N7), then ruined (N9)
export const isles = (ruined: boolean): Scene => {
  const { regs, add } = alloc();
  regs[1] = ruined ? { lit: "#3a6a5a", shade: "#050c0a", cut: 0.4, tone: rad(540, 500, 1100, 0.6, 0.05), grain: 0.16 } : { lit: "#fff0c8", shade: "#c88a6a", cut: 0.4, tone: lin(0, 0, 0, 1100, 0.95, 0.45), grain: 0.1 };
  const rockC = ruined ? add("#3a4a48", "#0a1010", lin(0, 700, 0, 1300, 0.6, 0.25)) : add("#8ac07a", "#2e5a3a", lin(200, 700, 900, 1300, 0.85, 0.3));
  const tower = ruined ? add("#4a5a5a", "#0e1414", lin(300, 400, 800, 900, 0.6, 0.25)) : add("#ffffff", "#b8b0c0", lin(300, 400, 800, 900, 0.92, 0.45), 0.45);
  const dome = ruined ? add("#2e6a5a", "#06120e", flat(0.5)) : add("#7ad8c8", "#2a7a70", lin(0, 400, 0, 700, 0.9, 0.4));
  const fount = ruined ? add("#3affb8", "#0a5a40", flat(0.8)) : add("#e8fff8", "#7ae8d0", flat(0.9));
  const sea = ruined ? add("#1a3a34", "#020806", lin(0, 1250, 0, 1920, 0.6, 0.2), 0.45, 0.04) : add("#5ab0c8", "#1a4a70", lin(0, 1250, 0, 1920, 0.85, 0.35), 0.45, 0.04);
  const hull = add("#3a2a26", "#0c0806", lin(0, 1400, 0, 1800, 0.7, 0.3)), sailB = add("#2a2630", "#060508", lin(0, 1000, 0, 1600, 0.6, 0.3)), flag = add("#b8343a", "#4a0e14", flat(0.6));
  const ISLE: P[] = [[60, 1260], [160, 1100], [260, 1040], [360, 900], [460, 860], [600, 860], [700, 920], [820, 1020], [940, 1120], [1040, 1260]];
  const TOWERS: [number, number, number][] = [[300, 1040, 70], [430, 900, 90], [560, 760, 100], [690, 880, 86], [820, 1020, 70]];
  const ships: [number, number, number][] = [[200, 1560, 0.8], [600, 1650, 1], [920, 1520, 0.7]];
  return {
    key: `lore:isles:${ruined ? "ruin" : "fair"}`, seed: ruined ? 23 : 21, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(rockC); fillP(g, ISLE);
      TOWERS.forEach(([x, y, w], i) => { const h = 260 + (i === 2 ? 160 : 0), broken = ruined && i % 2 === 1; g.fillStyle = R(tower); fillP(g, broken ? [[x - w / 2, y], [x - w / 2, y - h * 0.6], [x - w / 6, y - h * 0.7], [x + w / 8, y - h * 0.5], [x + w / 2, y - h * 0.62], [x + w / 2, y]] : [[x - w / 2, y], [x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y]]); if (!broken) { g.fillStyle = R(dome); fillP(g, ell(x, y - h, w * 0.62, w * 0.62, 24).filter(([, yy]) => yy <= y - h + 2)); } });
      g.fillStyle = R(fount); fillP(g, [[540, 560], [560, 520], [580, 560]]); fillP(g, ell(560, 470, 26, 50, 20));
      g.fillStyle = R(sea); g.fillRect(0, 1240, W, H);
      ships.forEach(([x, y, s]) => { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = R(sailB); fillP(g, [[-10, -60], [-10, -380], [150, -300], [170, -80]]); fillP(g, [[-30, -60], [-30, -330], [-170, -250], [-180, -90]]); g.fillStyle = R(flag); fillP(g, [[-10, -380], [-10, -440], [60, -420]]); g.fillStyle = R(hull); fillP(g, [[-260, -60], [260, -60], [200, 40], [-200, 40]]); g.restore(); });
    },
    details: (c) => {
      c.strokeStyle = ruined ? "rgba(10,30,25,0.8)" : "rgba(120,100,120,0.5)"; c.lineWidth = 3; TOWERS.forEach(([x, y, w]) => { for (let k = 1; k < 4; k++) K.line(c, [[x - w / 2, y - k * 60], [x + w / 2, y - k * 60]]); c.fillStyle = ruined ? "#0a1612" : "#4a6aa0"; c.fillRect(x - 10, y - 150, 20, 40); });
      ships.forEach(([x, y, s]) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = ruined ? "#3affb8" : "#e8c068"; [-180, -90, 0, 90, 180].forEach((dx) => { c.beginPath(); c.arc(dx, -20, 9, 0, TAU); c.fill(); }); c.fillStyle = "#ffe08a"; c.beginPath(); c.arc(70, -200, 30, 0, TAU); c.fill(); c.restore(); });
      c.strokeStyle = ruined ? "rgba(60,255,180,0.35)" : "rgba(255,255,255,0.55)"; c.lineWidth = 4; for (let i = 0; i < 8; i++) { const y = 1300 + i * 70; K.line(c, [[(i * 211) % 900, y], [(i * 211) % 900 + 120, y]]); }
    },
    glow: (c) => glowOn(c, () => { if (!ruined) { halo(c, 560, 480, 300, 0.5, "220,255,245"); for (let i = 0; i < 12; i++) { const a = -Math.PI / 2 + (i - 5.5) * 0.18; c.strokeStyle = "rgba(255,255,230,0.18)"; c.lineWidth = 30; K.line(c, [[560, 480], [560 + Math.cos(a) * 900, 480 + Math.sin(a) * 900]]); } } else { halo(c, 560, 480, 380, 0.5, "60,255,180"); motesIn(c, 71, 70, "70,255,190", 200, 1700, true); } }),
  };
};

// ---------------------------------------------------------------- 6 · the Waters of Life give her back (N8 start)
export const rise = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#d8fff4", shade: "#2a6a74", cut: 0.4, tone: rad(420, 700, 1000, 0.95, 0.2), grain: 0.12 };
  const pool = add("#9af4e0", "#1a7a80", rad(400, 1500, 600, 0.95, 0.4), 0.45, 0.04), rim = add("#e8e4dc", "#7a7470", lin(0, 1500, 0, 1920, 0.85, 0.35)), pillar = add("#ffffff", "#9aa8b4", lin(0, 0, 200, 0, 0.9, 0.4));
  const li = isoldeIds(add, lightOn(400, 1100, 700)), vi = viegoIds(add, "alive", lightOn(820, 1150, 700));
  const iso: K.IsoldeOpts = { armR: "out", armL: "out" }, vo: K.ViegoOpts = { v: "alive", armR: "reach", armL: "hang" };
  return {
    key: "lore:rise", seed: 27, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(pillar); g.fillRect(40, 0, 120, 1500); g.fillRect(920, 0, 120, 1500);
      g.fillStyle = R(pool); fillP(g, ell(420, 1560, 420, 140, 48));
      K.place(g, 400, 1580, 0.6, () => K.isolde(g, R, li, iso));
      g.fillStyle = R(pool); fillP(g, [[0, 1520], [1080, 1520], [1080, 1640], [0, 1640]]);
      K.place(g, 860, 1940, 0.62, () => K.viego(g, R, vi, vo), true);
      g.fillStyle = R(rim); fillP(g, [[0, 1620], [1080, 1620], [1080, 1920], [0, 1920]]);
    },
    details: (c) => {
      K.place(c, 400, 1580, 0.6, () => K.isoldeLines(c, iso, { mood: "shock", blush: false, look: [16, 0] }));
      K.place(c, 860, 1940, 0.62, () => K.viegoLines(c, vo, { mood: "happy", tears: true, mouth: "open", look: [-10, -8] }), true);
      c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 4; for (let i = 0; i < 6; i++) K.line(c, [[60 + i * 160, 1580], [140 + i * 160, 1580]]);
      c.strokeStyle = "rgba(90,90,100,0.6)"; c.lineWidth = 3; for (let x = 0; x < 1080; x += 120) K.line(c, [[x, 1620], [x, 1920]]);
    },
    glow: (c) => glowOn(c, () => { halo(c, 400, 1200, 520, 0.4, "200,255,240"); halo(c, 400, 1560, 360, 0.4, "150,255,230"); motesIn(c, 81, 60, "220,255,245", 400, 1600, true); }),
  };
};

// ---------------------------------------------------------------- 7 · his own blade (N8 end + V5)
export const stab = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#eafff6", shade: "#1a5a5a", cut: 0.4, tone: (x, y) => 0.5 + 0.45 * Math.cos(Math.atan2(y - 1200, x - 620) * 14), grain: 0.06 };
  const li = isoldeIds(add, lightOn(320, 1150, 700)), vi = viegoIds(add, "alive", lightOn(780, 1150, 700));
  const blade = add("#eef3f6", "#8592a0", lin(0, 1270, 0, 1310, 0.9, 0.35)), guard = add("#f7dc8a", "#8a6420", flat(0.7)), grip = add("#7a5236", "#2e1c12", flat(0.55)), floor = add("#c8f0e8", "#3a6a6a", lin(0, 1650, 0, 1920, 0.8, 0.4));
  const iso: K.IsoldeOpts = { armR: "grip", armL: "grip" }, vo: K.ViegoOpts = { v: "alive", armR: "chest", armL: "out" };
  // the sword runs level from her hands (screen) through his chest; the tip comes out of his back
  const Y = 1300;
  return {
    key: "lore:stab", seed: 31, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(floor); g.fillRect(0, 1660, W, H);
      g.fillStyle = R(blade); fillP(g, [[440, Y - 20], [980, Y - 16], [1030, Y], [980, Y + 16], [440, Y + 20]]);
      K.place(g, 790, 1720, 0.6, () => K.viego(g, R, vi, vo), true);
      g.fillStyle = R(blade); fillP(g, [[905, Y - 17], [980, Y - 16], [1030, Y], [980, Y + 16], [905, Y + 17]]);
      K.place(g, 300, 1720, 0.6, () => K.isolde(g, R, li, iso));
      g.fillStyle = R(guard); fillP(g, [[440, Y - 70], [462, Y - 70], [470, Y - 30], [470, Y + 30], [462, Y + 70], [440, Y + 70], [430, Y + 30], [430, Y - 30]]); g.fillStyle = R(grip); fillP(g, [[330, Y - 15], [432, Y - 15], [432, Y + 15], [330, Y + 15]]); g.fillStyle = R(guard); fillP(g, ell(320, Y, 18, 22, 16));
    },
    details: (c) => {
      K.place(c, 300, 1720, 0.6, () => K.isoldeLines(c, iso, { mood: "cry", tears: true, blush: false, look: [14, 0], mouth: "grit" }));
      K.place(c, 790, 1720, 0.6, () => K.viegoLines(c, vo, { mood: "shock", tears: true, blush: false, look: [10, 6] }), true);
      c.strokeStyle = "rgba(120,80,20,0.8)"; c.lineWidth = 3; K.line(c, [[480, Y], [900, Y]]);
      c.fillStyle = "#c8203a"; [[700, Y + 30], [712, Y + 60], [694, Y + 90]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x, y - 10); c.quadraticCurveTo(x + 8, y + 4, x, y + 10); c.quadraticCurveTo(x - 8, y + 4, x, y - 10); c.fill(); });
    },
    glow: (c) => glowOn(c, () => { halo(c, 700, Y, 260, 0.6, "200,255,235"); halo(c, 700, Y, 90, 0.8, "255,255,255"); }),
  };
};

// ---------------------------------------------------------------- 8 · Thresh wakes him (N10)
export const threshWakes = (): Scene => {
  const { regs, add } = alloc();
  regs[1] = { lit: "#2a5a48", shade: "#020806", cut: 0.4, tone: rad(380, 1100, 900, 0.7, 0.05), grain: 0.16 };
  const ground = add("#2a3a36", "#040a08", lin(0, 1680, 0, 1920, 0.6, 0.3), 0.45, 0.03);
  const ti = { hood: add("#3a4248", "#0a0c10", lightOn(380, 900, 700), 0.5), face: add("#8affc0", "#1a8a5a", rad(520, 880, 200, 0.95, 0.5)), robe: add("#2a3230", "#060a08", lightOn(380, 1300, 700)), trim: add("#6a7a70", "#1a2420", flat(0.55)), chain: add("#8a9a96", "#2a3432", flat(0.6)), lantern: add("#5a6a64", "#141c1a", flat(0.55)), glass: add("#c8ffd8", "#3aff9a", flat(0.85)) };
  const vi = viegoIds(add, "ruined", lightOn(800, 1150, 700));
  const vo: K.ViegoOpts = { v: "ruined", armR: "hang", armL: "hang" };
  return {
    key: "lore:thresh", seed: 37, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(ground); g.fillRect(0, 1660, W, H);
      K.place(g, 800, 1600, 0.5, () => K.viego(g, R, vi, vo), true);
      K.place(g, 360, 1760, 0.74, () => K.thresh(g, R, ti, { armR: "lantern", armL: "hang" }));
    },
    details: (c) => {
      K.place(c, 800, 1600, 0.5, () => K.viegoLines(c, vo, { mood: "closed", glow: undefined }), true);
      K.place(c, 360, 1760, 0.74, () => K.threshLines(c));
      c.strokeStyle = "#8a9a96"; c.lineWidth = 5; for (let i = 0; i < 14; i++) { const x = 560 + i * 34, y = 1700 - Math.sin(i * 0.4) * 60; c.beginPath(); c.ellipse(x, y, 14, 9, i % 2 ? 0 : 1.2, 0, TAU); c.stroke(); }
    },
    glow: (c) => glowOn(c, () => { const lx = 360 + (860 - 520) * 0.74, ly = 1760 - (1716 - 1260 - 130) * 0.74; halo(c, lx, ly, 300, 0.55, "90,255,160"); halo(c, 360, 1110, 260, 0.3, "90,255,160"); motesIn(c, 91, 60, "70,255,190", 300, 1700, true); }),
  };
};

// ---------------------------------------------------------------- 9 · her soul goes, without him (N11), and he is alone (V8)
export const soul = (gone: boolean): Scene => {
  const { regs, add } = alloc();
  regs[1] = gone ? { lit: "#2a3a48", shade: "#03060a", cut: 0.4, tone: rad(700, 1200, 900, 0.6, 0.05), grain: 0.16 } : { lit: "#c8e8ff", shade: "#141e34", cut: 0.4, tone: rad(380, 600, 1100, 0.95, 0.12), grain: 0.14 };
  const ruin = add("#4a5466", "#0a0e16", lin(0, 800, 0, 1700, 0.6, 0.25)), rock = add("#3a4252", "#06080e", lightOn(700, 1600, 600)), ground = add("#2a303e", "#05070c", lin(0, 1700, 0, 1920, 0.6, 0.3), 0.45, 0.03);
  const li = gone ? null : isoldeIds(add, lightOn(380, 900, 700), "soul"), vi = viegoIds(add, "ruined", lightOn(720, 1300, 700));
  const iso: K.IsoldeOpts = { armR: "out", armL: "out", soul: true }, vo: K.ViegoOpts = { v: "ruined", armR: gone ? "hang" : "reach", armL: "hang" };
  return {
    key: `lore:soul:${gone ? "gone" : "up"}`, seed: gone ? 43 : 41, regs, noLine: [1],
    paint: (g, R) => {
      g.fillStyle = R(ruin); fillP(g, [[0, 1700], [0, 600], [90, 600], [90, 520], [180, 520], [180, 1700]]); fillP(g, [[880, 1700], [880, 760], [960, 700], [1000, 820], [1080, 780], [1080, 1700]]);
      g.fillStyle = R(ground); g.fillRect(0, 1700, W, H);
      if (li) K.place(g, 380, 1160, 0.5, () => K.isolde(g, R, li, iso), false, -0.08);
      K.place(g, 720, 1960, 0.7, () => K.viego(g, R, vi, vo), true);
      g.fillStyle = R(rock); fillP(g, [[380, 1920], [420, 1740], [520, 1680], [700, 1700], [860, 1660], [1000, 1720], [1080, 1700], [1080, 1920]]);
    },
    details: (c) => {
      if (li) K.place(c, 380, 1160, 0.5, () => K.isoldeLines(c, iso, { mood: "closed", mouth: "smile", blush: false }), false, -0.08);
      K.place(c, 720, 1960, 0.7, () => K.viegoLines(c, vo, gone ? { mood: "sad", tears: true, look: [0, 10] } : { mood: "sad", tears: true, look: [-14, -14], mouth: "o" }), true);
      c.strokeStyle = "rgba(10,14,22,0.8)"; c.lineWidth = 3; [[[480, 1760], [560, 1800]], [[760, 1720], [800, 1790]]].forEach((s) => K.line(c, s as P[]));
    },
    glow: (c) => glowOn(c, () => { if (!gone) { for (let i = 0; i < 9; i++) { const x = 160 + i * 70; c.strokeStyle = "rgba(255,250,220,0.12)"; c.lineWidth = 50; K.line(c, [[x + 200, -50], [x - 100, 1500]]); } halo(c, 380, 900, 420, 0.5, "220,240,255"); motesIn(c, 101, 50, "230,245,255", 200, 1300); } else { halo(c, 700, 1300, 300, 0.2, "70,255,190"); motesIn(c, 102, 50, "70,255,190", 900, 1800, true); } }),
  };
};
