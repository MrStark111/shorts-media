// THE TRAPPER (Evan MacMillan) · the hero board (look still for episode 4), in the series hand (scratchKit).
// Reference opened: DBD wiki "Evan MacMillan", store render "New Store Trapper.png" and the portrait
// "K01_TheTrapper_Portrait.png": a huge, bald, bare-chested man, skin grey and caked with dried blood;
// a bone-white mask, long and cracked, with a ridge over the crown, two small dark eye holes and an
// enormous open grin full of long pointed teeth; rusted hooks hanging from his neck down his chest; dark
// leather overalls, the bib held by one wide strap over his left shoulder with a steel buckle; a long
// rusted cleaver resting on his right shoulder, gripped in a blood-red fist. Behind him: the MacMillan
// Estate at night, the coal tower, a mine head lit red. View: chest up, frontal, a little from below.
import type { Ctx, Env, P } from "./core";
import { rng } from "./core";
import type { Film } from "./film";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum, board, reveal } from "./scratchKit";
import { SANS } from "./legionLooks";

const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
// the mask: long, crowned by a ridge, wide at the jaw
export const MASK: P[] = [[556, 150], [592, 190], [640, 262], [672, 360], [690, 450], [714, 520], [708, 600], [724, 660], [706, 740], [660, 800], [600, 836], [540, 846], [480, 836], [420, 800], [374, 740], [358, 660], [376, 600], [372, 520], [396, 450], [416, 360], [450, 262], [500, 192]];
const MOUTH: P[] = [[404, 650], [470, 612], [540, 602], [612, 612], [678, 650], [664, 724], [614, 782], [544, 800], [474, 782], [420, 724]];
const TORSO: P[] = [[40, 1920], [60, 1360], [110, 1080], [220, 920], [400, 830], [540, 850], [690, 830], [880, 900], [1000, 1040], [1060, 1300], [1080, 1920]];
const BIB: P[] = [[300, 1440], [800, 1430], [830, 1920], [270, 1920]];
const STRAP: P[] = [[690, 840], [840, 900], [760, 1440], [640, 1440]];
export const heroSpec = (): Spec => ({
  key: "trapper:hero", seed: 61, focus: [540, 560],
  regs: {
    1: { lit: "#4a3a40", shade: "#120c10", tone: sum(rad(540, 420, 1100, 0.5, 0.04), flat(0)), flow: 0.06 },           // night sky over the estate
    2: { lit: "#2c2624", shade: "#0a0808", tone: lin(0, 200, 0, 1300, 0.34, 0.1), flow: Math.PI / 2, grain: 0.3 },      // the coal tower, the mine head
    3: { lit: "#3a302a", shade: "#0e0a08", tone: lin(0, 1200, 0, 1920, 0.3, 0.08), flow: 0.1 },                          // slag ground
    4: { lit: "#9a8884", shade: "#241c1c", cut: 0.42, tone: sum(lin(100, 900, 1000, 1600, 0.62, 0.22), rad(380, 1000, 380, 0.12, 0)), flow: (x) => 1.5 + (x - 540) * 0.001, grain: 0.22 }, // grey, blood-caked skin
    5: { lit: "#3a302c", shade: "#0e0b0a", cut: 0.45, tone: lin(300, 1440, 800, 1920, 0.42, 0.2), flow: Math.PI / 2, grain: 0.3 },              // dark leather overalls
    6: { lit: "#e2d8c6", shade: "#5e5246", cut: 0.38, tone: sum(rad(510, 360, 560, 0.95, 0.32), lin(388, 500, 702, 500, 0.04, -0.14)), flow: (x, y) => Math.atan2(y - 520, x - 545) + 1.6, grain: 0.12 }, // bone mask
    7: { lit: "#2a0c0c", shade: "#080202", tone: flat(0.18) },                                                              // the mouth's dark
    8: { lit: "#8a3a30", shade: "#2e0e0c", cut: 0.4, tone: lin(0, 600, 300, 1100, 0.7, 0.35), flow: Math.PI / 2, grain: 0.2 },                  // blood-red forearm and fist
    9: { lit: "#a89888", shade: "#3a2e26", cut: 0.4, tone: lin(700, 200, 980, 200, 0.95, 0.6), flow: -0.7, grain: 0.3 },                // the cleaver's blade, rusted
    10: { lit: "#5a3a22", shade: "#1e120a", tone: flat(0.4), flow: -0.5 },                                                  // its wooden haft
    11: { lit: "#6a3a26", shade: "#22100a", tone: flat(0.5), flow: Math.PI / 2 },                                           // rusted hooks
  },
  paint: (g, R) => {
    g.fillStyle = R(1); g.fillRect(0, 0, W, H);
    // the estate behind him: the coal tower on the left, a mine head on the right
    g.fillStyle = R(2); fillP(g, [[60, 1300], [80, 420], [130, 380], [190, 420], [210, 1300]]); fillP(g, [[30, 440], [240, 420], [240, 470], [30, 490]]);
    fillP(g, [[820, 1300], [860, 720], [1040, 700], [1080, 1300]]); fillP(g, [[870, 720], [950, 560], [1030, 700]]);
    g.fillStyle = R(3); fillP(g, [[0, 1220], [1080, 1180], [1080, 1920], [0, 1920]]);
    // the cleaver across his right shoulder (viewer's left), blade up behind his head
    g.fillStyle = R(9); fillP(g, [[690, 300], [900, 100], [1010, 230], [760, 440]]);
    g.fillStyle = R(10); fillP(g, [[700, 440], [120, 900], [96, 860], [670, 400]]);
    // the body, then the overalls
    g.fillStyle = R(4); fillP(g, TORSO); fillP(g, [[470, 760], [610, 760], [640, 880], [440, 880]]); // neck
    g.fillStyle = R(5); fillP(g, BIB); fillP(g, STRAP);
    // the raised right arm and fist (viewer's left) holding the haft
    g.fillStyle = R(8); fillP(g, [[60, 1500], [40, 1160], [110, 900], [230, 860], [300, 940], [240, 1180], [190, 1520]]);
    g.beginPath(); g.ellipse(200, 860, 110, 96, -0.4, 0, TAU); g.fill();
    // hooks on chains hanging from his neck
    g.strokeStyle = R(11); g.lineWidth = 16; g.lineCap = "round";
    for (const [x, len] of [[500, 500], [580, 560]]) { g.beginPath(); g.moveTo(x, 800); g.lineTo(x + 4, 800 + len); g.stroke(); g.beginPath(); g.arc(x - 26, 800 + len, 30, 0, Math.PI); g.stroke(); }
    // the mask
    g.fillStyle = R(6); fillP(g, MASK); g.fillStyle = R(7); fillP(g, MOUTH);
  },
  over: (c) => {
    // the mask's ridge, cracks and grain
    c.strokeStyle = "rgba(40,30,24,0.8)"; c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(560, 172); c.quadraticCurveTo(552, 260, 548, 360); c.stroke();
    const r = rng(41); for (let i = 0; i < 14; i++) { const x = 420 + r() * 260, y = 260 + r() * 340; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - 0.5) * 30, y + 30 + r() * 50); c.lineTo(x + (r() - 0.5) * 40, y + 80 + r() * 50); c.stroke(); }
    c.fillStyle = "rgba(60,46,36,0.35)"; for (const [x, a] of [[430, 0.4], [660, -0.4]] as [number, number][]) { c.save(); c.translate(x, 560); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 30, 70, 0, 0, TAU); c.fill(); c.restore(); }
    // the eye holes, small and deep, under a heavy brow
    c.fillStyle = "#0b0706"; for (const [x, a] of [[478, 0.25], [614, -0.25]] as [number, number][]) { c.save(); c.translate(x, 468); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 34, 20, 0, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = "rgba(70,56,46,0.8)"; c.lineWidth = 6; c.beginPath(); c.moveTo(430, 432); c.quadraticCurveTo(480, 412, 520, 440); c.moveTo(664, 432); c.quadraticCurveTo(612, 412, 572, 440); c.stroke();
    // nose slits
    c.fillStyle = "#1a0e0c"; c.beginPath(); c.ellipse(532, 560, 7, 16, 0.2, 0, TAU); c.ellipse(562, 560, 7, 16, -0.2, 0, TAU); c.fill();
    // the grin: long pointed teeth top and bottom
    c.fillStyle = "#f2ead8"; c.strokeStyle = "#3a2a22"; c.lineWidth = 2;
    for (let i = 0; i < 14; i++) { const x = 424 + i * 18, y = 616 - Math.sin((i / 13) * Math.PI) * 8, l = 44 + Math.sin((i / 13) * Math.PI) * 28; path(c, [[x - 8, y], [x + 8, y], [x + 1, y + l]]); c.fill(); c.stroke(); }
    for (let i = 0; i < 12; i++) { const x = 452 + i * 16, y = 786 - Math.sin((i / 11) * Math.PI) * 4, l = 34 + Math.sin((i / 11) * Math.PI) * 20; path(c, [[x - 7, y], [x + 7, y], [x, y - l]]); c.fill(); c.stroke(); }
    // dried blood on the mask, the chest, the strap's steel buckle and the bib's stitching
    const b = rng(77); for (let i = 0; i < 36; i++) { const x = 100 + b() * 880, y = 880 + b() * 900; c.fillStyle = b() < 0.6 ? "rgba(120,20,18,0.6)" : "rgba(60,30,26,0.35)"; c.beginPath(); c.ellipse(x, y, 6 + b() * 26, 4 + b() * 14, b() * 3, 0, TAU); c.fill(); }
    for (let i = 0; i < 6; i++) { c.fillStyle = "rgba(130,18,16,0.55)"; c.beginPath(); c.ellipse(450 + b() * 200, 680 + b() * 140, 4 + b() * 12, 6 + b() * 18, 0, 0, TAU); c.fill(); }
    c.strokeStyle = "#a8a8ac"; c.lineWidth = 12; c.strokeRect(700, 1040, 120, 70); c.strokeStyle = "#5a5a60"; c.lineWidth = 5; c.beginPath(); c.moveTo(760, 1030); c.lineTo(760, 1120); c.stroke();
    c.strokeStyle = "rgba(150,130,110,0.5)"; c.lineWidth = 3; c.setLineDash([12, 10]); path(c, [[318, 1460], [784, 1450], [810, 1900], [290, 1900]]); c.stroke(); c.setLineDash([]);
    // knuckles round the haft, the cleaver's edge glint
    c.strokeStyle = "rgba(40,10,8,0.8)"; c.lineWidth = 5; for (const d of [-36, -10, 16, 42]) { c.beginPath(); c.moveTo(150 + d, 800 + d * 0.3); c.quadraticCurveTo(190 + d, 780, 230 + d, 820 + d * 0.3); c.stroke(); }
    c.strokeStyle = "rgba(255,240,220,0.5)"; c.lineWidth = 4; c.beginPath(); c.moveTo(906, 108); c.lineTo(1004, 226); c.stroke(); c.fillStyle = "rgba(110,40,20,0.6)"; for (const [x, y, r] of [[820, 250, 26], [880, 300, 18], [930, 190, 14]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    // the mine head's red lamp
    c.save(); c.globalCompositeOperation = "lighter"; const hg = c.createRadialGradient(950, 760, 0, 950, 760, 300); hg.addColorStop(0, "rgba(255,50,30,0.4)"); hg.addColorStop(1, "rgba(255,30,20,0)"); c.fillStyle = hg; c.fillRect(650, 460, 600, 600); c.restore();
  },
});

// a bear trap, open or shut (s = scale, shut 0..1), drawn live
export const bearTrap = (c: Ctx, x: number, y: number, s: number, shut = 0, rot = 0) => {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "#2a2220"; c.lineWidth = 10; c.beginPath(); c.ellipse(0, 0, 120, 34, 0, 0, TAU); c.stroke(); // base ring
  c.strokeStyle = "#6a5a50"; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, 120, 34, 0, 0, TAU); c.stroke();
  c.fillStyle = "#8a7a6a"; c.beginPath(); c.ellipse(0, 0, 30, 12, 0, 0, TAU); c.fill(); // pan
  const a = (1 - shut) * 1.25; // jaw opening
  for (const sd of [-1, 1]) { c.save(); c.scale(1, sd); c.rotate(0); const hy = -Math.sin(a) * 120, hx = Math.cos(a);
    c.strokeStyle = "#3a302a"; c.lineWidth = 12; c.beginPath(); c.moveTo(-118, 0); c.quadraticCurveTo(0, hy * 1.2 - 10, 118, 0); c.stroke();
    c.fillStyle = "#c8bcae"; for (let i = -4; i <= 4; i++) { const t = (i + 4) / 8, px = -110 + 220 * t, py = (1 - Math.pow(2 * t - 1, 2)) * (hy * 0.6 - 5); c.beginPath(); c.moveTo(px - 9, py); c.lineTo(px + 9, py); c.lineTo(px, py + 24 * (shut > 0.9 ? 0.4 : 1) * hx + 6); c.closePath(); c.fill(); }
    c.restore(); }
  c.strokeStyle = "#4a4240"; c.lineWidth = 6; c.beginPath(); c.moveTo(118, 0); c.lineTo(200, 30); c.stroke(); for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(212 + i * 22, 34 + i * 6, 12, 7, 0.3, 0, TAU); c.stroke(); }
  c.restore();
};

const draw = (ctx: Ctx, local: number, env: Env) => {
  const B = board(env, heroSpec()), L = env.canvas(Math.round(W * env.scale), Math.round(H * env.scale)); reveal(env, B, Math.min(1, local / 40), L);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
  const k = env.scale; ctx.setTransform(k, 0, 0, k, 0, 0);
  bearTrap(ctx, 540, 1760, 1.4, local > 50 ? 1 : 0);
  if (local > 44) { ctx.fillStyle = "#f3e7a8"; ctx.strokeStyle = "#0b0a09"; ctx.lineWidth = 5; ctx.fillRect(70, 1000 - 840, 560, 120); ctx.strokeRect(70, 160, 560, 120); ctx.fillStyle = "#0b0a09"; ctx.font = SANS(62); ctx.fillText("LE TRAPPEUR.", 96, 242); }
};
export const trapperLook: Film = {
  meta: { title: "The Trapper · look", W, H, fps: 30, bpm: 120, durationFrames: 60, kind: "story", raster: "cpu" },
  assets: { images: {} }, shots: [{ id: "look", start: 0, end: 60, draw }],
};
