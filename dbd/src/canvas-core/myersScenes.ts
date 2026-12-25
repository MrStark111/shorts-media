// MICHAEL MYERS · episode 2 scenes, in the series hand (scratchKit: coloured scratchboard).
// Lore sources: DBD wiki "Michael Myers — The Shape" (his lore text: the silent boy dressed as a clown
// found by the police after he took his sister's life; the institution, failed therapy, nightly
// screams; the escape; Dr. Loomis's quote: eight years trying to reach him, seven keeping him locked
// up, "purely and simply evil"; the note on his arrival: "does not strike me as someone who even went
// unwillingly"), "Laurie Strode" (a simple night of babysitting; she won't give up), "Haddonfield"
// (a calm Illinois town; the Entity's warped version of it), "Lampkin Lane" (the Myers house), and
// Halloween (1978), which DBD's lore follows (Judith, Smith's Grove, 30 Oct. 1978, the hardware store
// break-in, Annie, Bob and Lynda, six shots, the balcony, the body gone).
// Looks follow DBD's models: Michael's pale blank mask, brown hair, navy coveralls, kitchen knife;
// Laurie's light blue shirt, jeans, shoulder-length brown hair; Loomis's beige trench coat, grey hair.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { TAU, clamp, path, lin, rad, flat, sum } from "./scratchKit";
import { SANS } from "./legionLooks";
import { tag, type SceneDef } from "./legionScenes";
import { heroSpec } from "./myersLook";

const CLAY = "#ece6d9", NAVY = "#24314d", MASK = "#ece6d6";
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const still = (x: number, y: number, z = 1.06, dz = 0.08, dur = 5, dy = 0): SceneDef["cam"] => (t) => { const u = ease(clamp(t / dur)); return { z: z + dz * u, x, y: y + dy * u }; };
const glow = (c: Ctx, x: number, y: number, r: number, col: string, a: number, sy = 1) => {
  c.save(); c.globalCompositeOperation = "lighter"; c.translate(x, y); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
};
const rain = (c: Ctx, f: number, seed: number, n = 160, a = 0.5) => {
  const r = rng(seed); c.lineCap = "round";
  for (let i = 0; i < n; i++) { const x0 = r() * 1180, y0 = r() * 2000, sp = 26 + r() * 22, l = 30 + r() * 40, y = ((y0 + f * sp) % 2100) - 100, x = ((x0 - f * sp * 0.18) % 1180 + 1180) % 1180 - 50;
    c.strokeStyle = `rgba(200,212,226,${a * (0.5 + r() * 0.5)})`; c.lineWidth = 1.4 + r() * 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * 0.18, y + l); c.stroke(); }
};
const leaves = (c: Ctx, f: number, seed: number, n = 40) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const x0 = r() * 1080, y0 = r() * 1920, sp = 1.4 + r() * 2.2, ph = r() * TAU, s = 8 + r() * 10, col = ["#c8642a", "#e09a36", "#9b3c1f"][i % 3];
    const y = ((y0 + f * sp) % 2000) - 40, x = x0 + Math.sin(f * 0.05 + ph) * 40; c.save(); c.translate(x, y); c.rotate(f * 0.06 + ph); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, s, s * 0.5, 0, 0, TAU); c.fill(); c.restore(); }
};
const fog = (c: Ctx, f: number, y0: number, y1: number, a = 0.22, col = "220,214,210") => {
  for (let i = 0; i < 7; i++) { const y = mix(y0, y1, i / 6), x = ((f * (0.8 + i * 0.3) + i * 300) % 1600) - 300; const g = c.createRadialGradient(x, y, 0, x, y, 420); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - 420, y - 420, 840, 840); }
};

// ---------------------------------------------------------------- people, as silhouettes (feet at x,y; height h)
type Who = "shape" | "laurie" | "loomis" | "clown" | "kid";
const person = (g: Ctx, body: string, head: string, x: number, y: number, h: number, who: Who) => {
  const u = h / 100, X = (dx: number) => x + dx * u, Y = (dy: number) => y - dy * u;
  g.fillStyle = body;
  if (who === "shape") fillP(g, [[X(-7), Y(82)], [X(-17), Y(78)], [X(-20), Y(66)], [X(-21), Y(44)], [X(-17), Y(42)], [X(-15), Y(50)], [X(-13), Y(4)], [X(-11), Y(0)], [X(-2), Y(0)], [X(-1), Y(42)], [X(1), Y(42)], [X(2), Y(0)], [X(11), Y(0)], [X(13), Y(4)], [X(15), Y(50)], [X(17), Y(42)], [X(21), Y(44)], [X(20), Y(66)], [X(17), Y(78)], [X(7), Y(82)]]);
  else if (who === "laurie") fillP(g, [[X(-6), Y(82)], [X(-14), Y(79)], [X(-16), Y(66)], [X(-17), Y(46)], [X(-13), Y(45)], [X(-12), Y(52)], [X(-11), Y(4)], [X(-9), Y(0)], [X(-2), Y(0)], [X(-1), Y(43)], [X(1), Y(43)], [X(2), Y(0)], [X(9), Y(0)], [X(11), Y(4)], [X(12), Y(52)], [X(13), Y(45)], [X(17), Y(46)], [X(16), Y(66)], [X(14), Y(79)], [X(6), Y(82)]]);
  else if (who === "loomis") fillP(g, [[X(-7), Y(82)], [X(-16), Y(78)], [X(-19), Y(64)], [X(-20), Y(40)], [X(-19), Y(22)], [X(-8), Y(21)], [X(-8), Y(3)], [X(-10), Y(0)], [X(-2), Y(0)], [X(-1), Y(22)], [X(1), Y(22)], [X(2), Y(0)], [X(10), Y(0)], [X(8), Y(3)], [X(8), Y(21)], [X(19), Y(22)], [X(20), Y(40)], [X(19), Y(64)], [X(16), Y(78)], [X(7), Y(82)]]);
  else if (who === "clown") fillP(g, [[X(-7), Y(72)], [X(-19), Y(68)], [X(-24), Y(52)], [X(-26), Y(36)], [X(-20), Y(34)], [X(-18), Y(42)], [X(-17), Y(6)], [X(-14), Y(0)], [X(-3), Y(0)], [X(-2), Y(30)], [X(2), Y(30)], [X(3), Y(0)], [X(14), Y(0)], [X(17), Y(6)], [X(18), Y(42)], [X(20), Y(34)], [X(26), Y(36)], [X(24), Y(52)], [X(19), Y(68)], [X(7), Y(72)]]);
  else fillP(g, [[X(-6), Y(70)], [X(-14), Y(66)], [X(-16), Y(40)], [X(-12), Y(40)], [X(-11), Y(4)], [X(-2), Y(0)], [X(0), Y(30)], [X(2), Y(0)], [X(11), Y(4)], [X(12), Y(40)], [X(16), Y(40)], [X(14), Y(66)], [X(6), Y(70)]]);
  g.fillStyle = head; g.beginPath();
  if (who === "clown" || who === "kid") g.ellipse(x, Y(82), 10 * u, 11 * u, 0, 0, TAU); else g.ellipse(x, Y(90), 7.4 * u, 9 * u, 0, 0, TAU);
  g.fill();
  if (who === "clown") { fillP(g, [[X(-9), Y(90)], [X(9), Y(90)], [X(2), Y(112)], [X(0), Y(114)], [X(-2), Y(112)]]); }
};
// small faces, painted after the wash
const maskFace = (c: Ctx, x: number, y: number, h: number) => { const u = h / 100, my = y - 90 * u; c.fillStyle = MASK; c.beginPath(); c.ellipse(x, my + u, 6 * u, 8 * u, 0, 0, TAU); c.fill(); c.fillStyle = "#5a3e28"; c.beginPath(); c.ellipse(x, my - 5.5 * u, 7 * u, 3.8 * u, 0, Math.PI, TAU); c.fill(); c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(x - 2.4 * u, my - u, 1.4 * u, u, 0, 0, TAU); c.ellipse(x + 2.4 * u, my - u, 1.4 * u, u, 0, 0, TAU); c.fill(); };
const clownFace = (c: Ctx, x: number, y: number, h: number) => { const u = h / 100, my = y - 82 * u; c.fillStyle = "#f2ece0"; c.beginPath(); c.ellipse(x, my, 7.6 * u, 8.6 * u, 0, 0, TAU); c.fill(); c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(x - 3 * u, my - 1.5 * u, 1.6 * u, 1.2 * u, 0, 0, TAU); c.ellipse(x + 3 * u, my - 1.5 * u, 1.6 * u, 1.2 * u, 0, 0, TAU); c.fill(); c.fillStyle = "#c8202a"; c.beginPath(); c.arc(x, my + 1.5 * u, 1.4 * u, 0, TAU); c.fill(); c.strokeStyle = "#c8202a"; c.lineWidth = Math.max(1.5, 0.8 * u); c.beginPath(); c.arc(x, my + 2.4 * u, 3.6 * u, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); };
const knife = (c: Ctx, x: number, y: number, len: number, ang: number, blood = true) => { c.save(); c.translate(x, y); c.rotate(ang); c.fillStyle = "#3a2a1e"; c.fillRect(-len * 0.32, -len * 0.05, len * 0.32, len * 0.1); c.fillStyle = "#dfe4ea"; fillP(c, [[0, -len * 0.06], [len * 0.78, -len * 0.04], [len, len * 0.02], [len * 0.7, len * 0.07], [0, len * 0.06]]); if (blood) { c.fillStyle = "#b3141b"; fillP(c, [[len * 0.5, -len * 0.04], [len * 0.95, 0], [len * 0.7, len * 0.06], [len * 0.45, len * 0.05]]); } c.restore(); };
const house = (g: Ctx, x: number, y: number, w: number, h: number, wall: string, roof: string, win: string, porch = true) => {
  g.fillStyle = roof; fillP(g, [[x - w * 0.08, y - h * 0.62], [x + w * 0.5, y - h * 1.02], [x + w * 1.08, y - h * 0.62]]);
  g.fillStyle = wall; fillP(g, [[x, y - h * 0.64], [x + w, y - h * 0.64], [x + w, y], [x, y]]);
  if (porch) { g.fillStyle = roof; fillP(g, [[x - w * 0.06, y - h * 0.36], [x + w * 1.06, y - h * 0.36], [x + w * 1.06, y - h * 0.32], [x - w * 0.06, y - h * 0.32]]); }
  g.fillStyle = win; for (const [wx, wy] of [[0.14, 0.56], [0.62, 0.56], [0.14, 0.26], [0.62, 0.26]]) fillP(g, [[x + w * wx, y - h * wy], [x + w * (wx + 0.22), y - h * wy], [x + w * (wx + 0.22), y - h * (wy - 0.16)], [x + w * wx, y - h * (wy - 0.16)]]);
  fillP(g, [[x + w * 0.42, y - h * 0.24], [x + w * 0.56, y - h * 0.24], [x + w * 0.56, y], [x + w * 0.42, y]]);
};
const bareTree = (g: Ctx, col: string, x: number, y: number, h: number, seed: number) => {
  const r = rng(seed); g.strokeStyle = col; g.fillStyle = col; g.lineCap = "round"; fillP(g, [[x - h * 0.025, y], [x - h * 0.006, y - h], [x + h * 0.006, y - h], [x + h * 0.025, y]]);
  for (let i = 0; i < 9; i++) { const yy = y - h * (0.3 + r() * 0.66), s = r() < 0.5 ? -1 : 1, l = h * (0.1 + r() * 0.2); g.lineWidth = Math.max(2, h * 0.01); g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + s * l * 0.5, yy - l * 0.3, x + s * l, yy - l * (0.4 + r() * 0.5)); g.stroke(); }
};
const ink = { lit: "#111", shade: "#000", tone: flat(0), ink: true };
const pumpkin = (c: Ctx, x: number, y: number, s: number, f: number) => { glow(c, x, y, 90 * s, "255,140,40", 0.4 + 0.08 * Math.sin(f * 0.7)); c.fillStyle = "#e07a1f"; c.beginPath(); c.ellipse(x, y, 30 * s, 24 * s, 0, 0, TAU); c.fill(); c.fillStyle = "#ffd35a"; fillP(c, [[x - 16 * s, y - 6 * s], [x - 8 * s, y - 16 * s], [x - 2 * s, y - 4 * s]]); fillP(c, [[x + 2 * s, y - 4 * s], [x + 8 * s, y - 16 * s], [x + 16 * s, y - 6 * s]]); fillP(c, [[x - 16 * s, y + 6 * s], [x + 16 * s, y + 6 * s], [x + 8 * s, y + 14 * s], [x, y + 9 * s], [x - 8 * s, y + 14 * s]]); };
const sign = (c: Ctx, text: string, x: number, y: number, px: number, col = "#2c6b3e") => { c.save(); c.font = SANS(px); const w = c.measureText(text).width + px; c.fillStyle = col; c.strokeStyle = CLAY; c.lineWidth = 5; c.beginPath(); c.roundRect(x - w / 2, y - px * 0.85, w, px * 1.5, 10); c.fill(); c.stroke(); c.fillStyle = CLAY; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, x, y - px * 0.08); c.restore(); };

// ======================================================================= TOWN · Haddonfield, Illinois: a calm little town (DBD "Haddonfield")
const town: SceneDef = {
  spec: { key: "m:town", focus: [540, 900], seed: 41,
    regs: { 1: { lit: "#e3a06a", shade: "#7a4a3a", tone: lin(0, 0, 0, 900, 0.75, 0.25), flow: 0 }, 2: { lit: "#c9c0b0", shade: "#6c6458", cut: 0.45, tone: lin(0, 700, 540, 900, 0.7, 0.3), flow: 0 }, 3: { lit: "#8f7e6e", shade: "#3d342e", tone: flat(0.35), flow: -0.4 },
      4: { lit: "#c8642a", shade: "#5e2a16", tone: rad(540, 600, 600, 0.7, 0.2), flow: 1.2, grain: 0.3 }, 5: { lit: "#6f7a4a", shade: "#2c321c", tone: lin(0, 1100, 0, 1920, 0.5, 0.2), flow: 0 }, 6: { lit: "#8c8a86", shade: "#3a3a3c", tone: lin(0, 1000, 0, 1920, 0.3, 0.6), flow: (x, y) => Math.atan2(y - 950, x - 540) }, 7: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1000); house(g, -60, 1090, 380, 520, R(2), R(3), R(7)); house(g, 700, 1100, 420, 540, R(2), R(3), R(7)); house(g, 380, 960, 200, 260, R(2), R(3), R(7)); house(g, 600, 970, 150, 200, R(2), R(3), R(7));
      g.fillStyle = R(5); fillP(g, [[0, 1080], [1080, 1080], [1080, 1920], [0, 1920]]); g.fillStyle = R(6); fillP(g, [[500, 960], [580, 960], [1300, 1920], [-220, 1920]]);
      g.fillStyle = R(4); for (const [x, y, r] of [[150, 540, 180], [960, 520, 200], [470, 760, 90], [640, 780, 80]] as number[][]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.arc(x + r * 0.6, y + r * 0.3, r * 0.7, 0, TAU); g.arc(x - r * 0.6, y + r * 0.3, r * 0.7, 0, TAU); g.fill(); }
      g.fillStyle = R(7); for (let x = 0; x < 360; x += 26) g.fillRect(x, 1130, 10, 70); g.fillRect(0, 1150, 360, 8); for (let x = 760; x < 1080; x += 26) g.fillRect(x, 1140, 10, 70); g.fillRect(760, 1160, 320, 8); },
    over: (c) => { c.fillStyle = "#3b3a3a"; c.fillRect(330, 1200, 20, 300); sign(c, "HADDONFIELD", 340, 1170, 54); },
  },
  live: (c, t, f) => { leaves(c, f, 3, 46); pumpkin(c, 240, 1100, 0.9, f); pumpkin(c, 880, 1112, 0.9, f + 9); tag(c, "ILLINOIS", 340, 1060, t, 1.4, 48, 0.04); },
  cam: still(540, 980, 1.04, 0.1, 5),
};

// ======================================================================= HOUSE 1963 · Halloween night, the Myers house (DBD "Lampkin Lane": Myers' House)
const house63: SceneDef = {
  spec: { key: "m:house63", focus: [540, 900], seed: 43,
    regs: { 1: { lit: "#3e4f6e", shade: "#121a2b", tone: rad(860, 260, 900, 0.55, 0.05), flow: 0.05 }, 2: { lit: "#d9d3c4", shade: "#6c6a68", cut: 0.42, tone: lin(200, 0, 900, 0, 0.66, 0.24), flow: 0 }, 3: { lit: "#5a5552", shade: "#211f22", tone: flat(0.3), flow: -0.5 },
      4: { lit: "#2c3326", shade: "#0f130c", tone: lin(0, 1300, 0, 1920, 0.36, 0.1), flow: 0 }, 5: ink, 6: { lit: "#e8e2c9", shade: "#8f8c7c", tone: flat(0.9) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1400); g.fillStyle = R(6); g.beginPath(); g.arc(860, 260, 70, 0, TAU); g.fill(); house(g, 170, 1340, 740, 980, R(2), R(3), R(5)); g.fillStyle = R(4); fillP(g, [[0, 1330], [1080, 1330], [1080, 1920], [0, 1920]]); bareTree(g, R(5), 80, 1400, 1000, 4); bareTree(g, R(5), 1010, 1420, 900, 5); } },
  live: (c, t, f) => { const fl = 0.75 + 0.25 * Math.sin(f * 0.9) * Math.sin(f * 0.37); c.fillStyle = `rgba(255,186,90,${0.7 * fl})`; c.fillRect(170 + 740 * 0.14, 1340 - 980 * 0.56, 740 * 0.22, 980 * 0.16); glow(c, 170 + 740 * 0.25, 1340 - 980 * 0.48, 200, "255,170,70", 0.35 * fl);
    pumpkin(c, 300, 1220, 1.2, f); tag(c, "31 OCTOBRE 1963", 540, 260, t, 0.3, 58, -0.03); tag(c, "6 ANS", 760, 400, t, 2.6, 60, 0.05); },
  cam: still(540, 960, 1.02, 0.08, 4.5),
};

// ======================================================================= CLOWN · six years old, in a clown costume, the kitchen knife (DBD lore; Halloween 1978)
const clown: SceneDef = {
  spec: { key: "m:clown", focus: [540, 760], seed: 45,
    regs: { 1: { lit: "#4a3a34", shade: "#140e0c", tone: rad(540, 700, 900, 0.4, 0.04), flow: Math.PI / 2 }, 2: { lit: "#6a4a32", shade: "#241a12", tone: lin(0, 0, 1080, 1920, 0.5, 0.1), flow: -0.6 },
      3: { lit: "#f0ebe0", shade: "#a49f94", cut: 0.5, tone: rad(480, 900, 520, 0.95, 0.4), flow: Math.PI / 2 }, 4: { lit: "#d23a2e", shade: "#6a1712", cut: 0.45, tone: rad(480, 900, 520, 0.85, 0.3), flow: Math.PI / 2 },
      5: { lit: "#f2ece0", shade: "#b3ab9c", cut: 0.4, tone: rad(500, 600, 220, 1, 0.55), flow: 0.2, grain: 0.05 }, 6: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); for (let i = 0; i < 9; i++) fillP(g, [[0, 1500 - i * 150], [1080, 1900 - i * 150], [1080, 1960 - i * 150], [0, 1560 - i * 150]]);
      // the boy, big: satin clown suit in red and white diamonds, ruffled collar, pointed hat
      person(g, R(3), R(5), 540, 1880, 1500, "clown");
      g.fillStyle = R(4); for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) if ((i + j) % 2) { const cx = 230 + i * 120, cy = 960 + j * 120; fillP(g, [[cx, cy - 60], [cx + 60, cy], [cx, cy + 60], [cx - 60, cy]]); }
      g.fillStyle = R(1); fillP(g, [[0, 0], [0, 1920], [150, 1920], [160, 900], [240, 860], [180, 0]]); fillP(g, [[1080, 0], [1080, 1920], [930, 1920], [920, 900], [840, 860], [900, 0]]); g.fillRect(540 - 30, 1430, 60, 500);
      g.fillStyle = R(4); fillP(g, [[540 - 140, 540 - 210], [540 + 140, 540 - 210], [540, 540 - 520]]); },
    over: (c) => { // ruffled collar, pom-poms, the mask's face
      c.fillStyle = "#f2ece0"; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); c.beginPath(); c.arc(540 + Math.cos(a) * 190, 840 - Math.sin(a) * 30 + 20, 48, 0, TAU); c.fill(); } c.strokeStyle = "#a49f94"; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); c.beginPath(); c.arc(540 + Math.cos(a) * 190, 860 - Math.sin(a) * 30, 48, 0.2, 2.9); c.stroke(); }
      c.fillStyle = "#d23a2e"; c.beginPath(); c.arc(540, 1060, 30, 0, TAU); c.arc(540, 1240, 30, 0, TAU); c.arc(540, 20, 34, 0, TAU); c.fill();
      clownFace(c, 540, 1880, 1500); },
  },
  live: (c, t, f) => { const lift = ease(clamp((t - 0.4) / 1.4)); knife(c, 780, 1230 - 260 * lift, 420, -Math.PI / 2 + 0.15 + 0.1 * Math.sin(t), false); if (t > 1.2) { const g = clamp((t - 1.2) / 0.5); glow(c, 790, 980 - 260 * lift, 120, "255,255,255", 0.5 * (1 - Math.abs(g - 0.5) * 2)); } },
  cam: still(540, 900, 1.0, 0.12, 2.5, -40),
};

// ======================================================================= JUDITH · upstairs, his big sister: a shadow on the wall (Halloween 1978)
const judith = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:judith", focus: [540, 900], seed: 47,
    regs: { 1: { lit: "#d8b98a", shade: "#5a4630", cut: 0.45, tone: rad(700, 700, 800, 0.85, 0.2), flow: 0 }, 2: { lit: "#6a3a3a", shade: "#2a1414", tone: lin(0, 1300, 0, 1920, 0.4, 0.15), flow: 0.1 }, 3: { lit: "#f0e0c0", shade: "#a08a70", tone: flat(0.9) }, 4: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1400); g.fillStyle = R(2); g.fillRect(0, 1360, 1080, 600); g.fillStyle = R(3); fillP(g, [[680, 300], [960, 300], [960, 700], [680, 700]]); g.fillStyle = R(4); g.fillRect(812, 300, 16, 400); g.fillRect(680, 492, 280, 16); fillP(g, [[60, 1300], [620, 1300], [640, 1460], [40, 1460]]); g.fillRect(60, 1180, 30, 280); } },
  live: (c, t, f) => { // the small shadow, the knife raised and falling; a red flash on "tue"
    const lf = f - start, at = ev.tue - start, u = lf < at ? clamp(lf / at) : 1, st = lf >= at ? Math.sin((lf - at) * 0.5) : 0;
    c.save(); c.globalAlpha = 0.82; c.fillStyle = "#1a0c0a"; c.translate(460, 1350); const s = 2.2 + 0.4 * u; c.scale(s, s); person(c, "#1a0c0a", "#1a0c0a", 0, 0, 300, "clown");
    c.save(); c.translate(26, -230 + (st > 0 ? 60 * st : 0)); c.rotate(-Math.PI / 2 - 0.3 + (st > 0 ? 1.4 * st : 0)); c.fillRect(0, -6, 110, 12); c.restore(); c.restore();
    if (lf >= at && lf < at + 6) { c.fillStyle = `rgba(200,20,24,${0.55 * (1 - (lf - at) / 6)})`; c.fillRect(0, 0, 1080, 1920); }
    tag(c, "JUDITH", 340, 1240, (f - start) / 30, (ev.judith - start) / 30, 66, 0.04); },
  cam: still(540, 960, 1.02, 0.1, 4),
});

// ======================================================================= BOY · the police find a silent boy in a clown costume (DBD lore text)
const boy: SceneDef = {
  spec: { key: "m:boy", focus: [540, 1100], seed: 49,
    regs: { 1: { lit: "#2f3c58", shade: "#0e1420", tone: flat(0.25), flow: 0 }, 2: { lit: "#2c3a26", shade: "#0f150c", tone: lin(0, 1200, 0, 1920, 0.45, 0.15), flow: 0 }, 3: { lit: "#a4a09a", shade: "#3c3a3a", tone: flat(0.4), flow: 0 },
      4: { lit: "#f0ebe0", shade: "#8a857c", cut: 0.5, tone: rad(540, 1000, 400, 0.9, 0.3), flow: Math.PI / 2 }, 5: { lit: "#d23a2e", shade: "#6a1712", cut: 0.45, tone: rad(540, 1000, 400, 0.8, 0.3), flow: Math.PI / 2 }, 6: { lit: "#e8c8a8", shade: "#8a6a58", cut: 0.4, tone: rad(530, 760, 120, 1, 0.5) }, 7: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1200); house(g, 160, 1180, 760, 900, R(3), R(7), R(7)); g.fillStyle = R(2); g.fillRect(0, 1170, 1080, 800);
      person(g, R(4), R(6), 540, 1700, 1000, "clown"); g.fillStyle = R(5); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) if ((i + j) % 2) { const cx = 420 + i * 80, cy = 1110 + j * 80; fillP(g, [[cx, cy - 40], [cx + 40, cy], [cx, cy + 40], [cx - 40, cy]]); } },
    over: (c) => { // a bare child's face, no expression: two dark eyes, a flat mouth; the clown mask in the other hand
      const y = 1700 - 820; c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(512, y - 10, 9, 6, 0, 0, TAU); c.ellipse(568, y - 10, 9, 6, 0, 0, TAU); c.fill(); c.strokeStyle = "#5a3a30"; c.lineWidth = 4; c.beginPath(); c.moveTo(522, y + 40); c.lineTo(558, y + 40); c.stroke();
      c.fillStyle = "#5a3e28"; c.beginPath(); c.ellipse(540, y - 62, 104, 46, 0, Math.PI, TAU); c.fill();
      knife(c, 742, 1300, 220, Math.PI / 2 - 0.1); c.fillStyle = "#f2ece0"; c.beginPath(); c.ellipse(330, 1320, 50, 58, 0.2, 0, TAU); c.fill(); c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(312, 1310, 10, 7, 0, 0, TAU); c.ellipse(348, 1316, 10, 7, 0, 0, TAU); c.fill(); } },
  live: (c, t, f) => { const ph = Math.floor(f / 6) % 2; glow(c, ph ? 140 : 940, 700, 600, ph ? "255,40,40" : "60,90,255", 0.32); c.fillStyle = "#b3141b"; const d = (f * 2) % 60; c.beginPath(); c.ellipse(742 + 6, 1530 + d, 5, 8, 0, 0, TAU); c.fill(); tag(c, "MUET", 780, 560, t, 2.0, 64, -0.04); },
  cam: still(540, 1150, 1.02, 0.1, 4),
};

// ======================================================================= ASYLUM · Smith's Grove (Halloween 1978; DBD: "a mental institution")
const asylum: SceneDef = {
  spec: { key: "m:asylum", focus: [540, 900], seed: 51,
    regs: { 1: { lit: "#56606e", shade: "#1a1f26", tone: lin(0, 0, 0, 900, 0.45, 0.12), flow: 0.1 }, 2: { lit: "#a59d90", shade: "#3c3834", cut: 0.42, tone: lin(0, 600, 1080, 900, 0.6, 0.2), flow: 0 }, 3: { lit: "#4a4640", shade: "#1a1816", tone: flat(0.3), flow: -0.3 }, 4: { lit: "#2c3326", shade: "#0f130c", tone: flat(0.25), flow: 0 }, 5: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1200); g.fillStyle = R(3); fillP(g, [[60, 560], [540, 360], [1020, 560]]); g.fillStyle = R(2); g.fillRect(80, 560, 920, 640);
      g.fillStyle = R(5); for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const x = 130 + i * 124, y = 620 + j * 180; g.fillRect(x, y, 70, 120); } g.fillRect(470, 1020, 140, 180);
      g.fillStyle = R(4); g.fillRect(0, 1190, 1080, 800); g.fillStyle = R(5); for (let x = 0; x < 1080; x += 40) g.fillRect(x, 1240, 10, 420); g.fillRect(0, 1260, 1080, 14); g.fillRect(0, 1620, 1080, 14); for (let x = 0; x < 1080; x += 40) fillP(g, [[x - 6, 1240], [x + 16, 1240], [x + 5, 1210]]); },
    over: (c) => { c.strokeStyle = "#8a8378"; c.lineWidth = 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const x = 130 + i * 124, y = 620 + j * 180; for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + k * 17.5, y); c.lineTo(x + k * 17.5, y + 120); c.stroke(); } } sign(c, "SMITH'S GROVE", 540, 1150, 54, "#3a3a3a"); } },
  live: (c, t, f) => { rain(c, f, 7, 150, 0.45); if (Math.floor(f / 40) % 5 === 2) { c.fillStyle = "rgba(255,240,200,0.5)"; c.fillRect(130 + 3 * 124, 800, 70, 120); } },
  cam: still(540, 960, 1.02, 0.1, 4),
};

// ======================================================================= CELL · failed therapy, screams at night: he closes in on himself (DBD lore text)
const cell = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:cell", focus: [700, 700], seed: 53,
    regs: { 1: { lit: "#8c9094", shade: "#2a2d30", cut: 0.42, tone: rad(700, 600, 900, 0.62, 0.12), flow: Math.PI / 2 }, 2: { lit: "#6c6e70", shade: "#222426", tone: lin(0, 1300, 0, 1920, 0.5, 0.2), flow: 0 }, 3: { lit: "#e8ecef", shade: "#9aa0a6", tone: flat(0.9) },
      4: { lit: "#e6e6e0", shade: "#7a7a74", cut: 0.4, tone: lin(0, 1100, 0, 1500, 0.66, 0.3), flow: 0 }, 5: { lit: "#7a7a74", shade: "#2a2a28", tone: flat(0.35) }, 6: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1350); g.fillStyle = R(2); g.fillRect(0, 1340, 1080, 600); g.fillStyle = R(3); g.fillRect(620, 260, 220, 260); g.fillStyle = R(6); for (let i = 1; i < 5; i++) g.fillRect(620 + i * 44 - 5, 260, 10, 260);
      g.fillStyle = R(5); g.fillRect(140, 1260, 560, 60); g.fillStyle = R(4); g.fillRect(140, 1200, 560, 70); person(g, R(6), R(6), 460, 1240, 420, "kid"); } },
  live: (c, t, f) => { const at = (ev.hurler - start) / 30; if (t > at) { const u = clamp((t - at) / 0.6); c.strokeStyle = `rgba(220,40,40,${0.9 * (1 - u * 0.5)})`; c.lineWidth = 7; for (let k = 0; k < 4; k++) { const r0 = 60 + k * 60 + u * 80; c.beginPath(); for (let a = -0.9; a <= 0.9; a += 0.15) { const rr = r0 + (Math.round(a * 20) % 2 ? 14 : -14); const x = 460 + Math.cos(a - Math.PI / 2) * rr, y = 860 + Math.sin(a - Math.PI / 2) * rr * 0.6; a === -0.9 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } } },
  cam: still(560, 1000, 1.04, 0.12, 5),
});

// ======================================================================= LOOMIS · Dr. Sam Loomis: 8 years trying to reach him, 7 keeping him locked up (the DBD quote)
const loomis = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:loomis", focus: [420, 700], seed: 55,
    regs: { 1: { lit: "#6a7480", shade: "#1e242a", tone: rad(800, 600, 800, 0.5, 0.08), flow: 0 }, 2: { lit: "#c8b48c", shade: "#5a4a32", cut: 0.42, tone: lin(100, 800, 700, 1500, 0.7, 0.2), flow: 1.4 }, 3: { lit: "#e2c0a0", shade: "#7c5a48", cut: 0.4, tone: rad(380, 620, 220, 0.95, 0.3), flow: 1.2 },
      4: { lit: "#cfcac2", shade: "#6c6862", tone: lin(300, 400, 500, 600, 0.8, 0.3), flow: 0.4, grain: 0.3 }, 5: { lit: "#8aa0b0", shade: "#2a343c", tone: flat(0.45), flow: 0 }, 6: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(5); g.fillRect(640, 360, 380, 640); g.fillStyle = R(6); g.fillRect(632, 352, 396, 14); g.fillRect(632, 994, 396, 14); g.fillRect(820, 352, 14, 650); person(g, R(6), R(6), 760, 960, 300, "kid");
      // Loomis, three-quarter, looking right into the observation glass: trench coat, collar up, grey receding hair
      g.fillStyle = R(2); fillP(g, [[60, 1920], [80, 1300], [140, 1040], [260, 940], [380, 900], [500, 930], [600, 1020], [640, 1300], [660, 1920]]); g.fillStyle = R(3); g.beginPath(); g.ellipse(390, 680, 150, 190, 0.05, 0, TAU); g.fill(); g.fillRect(330, 820, 120, 120);
      g.fillStyle = R(4); fillP(g, [[240, 640], [250, 560], [290, 520], [330, 530], [300, 600], [270, 700], [250, 760]]); fillP(g, [[460, 520], [520, 540], [540, 610], [520, 640], [490, 560]]); },
    over: (c) => { c.fillStyle = "#d8b090"; fillP(c, [[528, 640], [572, 726], [530, 742]]); c.strokeStyle = "#5a3a2c"; c.lineWidth = 4; path(c, [[528, 640], [572, 726], [530, 742]], false); c.stroke();
      c.fillStyle = "#c89a7c"; c.beginPath(); c.ellipse(300, 690, 26, 44, 0, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = "#6c6862"; c.lineWidth = 9; c.beginPath(); c.moveTo(436, 622); c.quadraticCurveTo(476, 606, 516, 620); c.stroke();
      c.strokeStyle = "rgba(90,58,44,0.6)"; c.lineWidth = 3; c.beginPath(); c.moveTo(440, 700); c.quadraticCurveTo(470, 760, 520, 770); c.stroke(); c.beginPath(); c.moveTo(330, 790); c.quadraticCurveTo(420, 860, 500, 830); c.stroke();
      c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(470, 660, 16, 10, 0, 0, TAU); c.fill(); c.strokeStyle = "#5a3e30"; c.lineWidth = 4; c.beginPath(); c.moveTo(450, 630); c.lineTo(500, 626); c.stroke(); c.beginPath(); c.moveTo(470, 790); c.lineTo(522, 786); c.stroke();
      c.strokeStyle = "#3a2e1c"; c.lineWidth = 5; c.beginPath(); c.moveTo(380, 900); c.lineTo(250, 1180); c.moveTo(390, 900); c.lineTo(470, 1200); c.stroke(); c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(746, 690, 4, 3, 0, 0, TAU); c.ellipse(774, 690, 4, 3, 0, 0, TAU); c.fill(); } },
  live: (c, t, f) => { tag(c, "8 ANS", 760, 1180, (f - start) / 30, (ev.huit - start) / 30, 72, -0.05); tag(c, "+ 7 ANS", 800, 1320, (f - start) / 30, (ev.sept - start) / 30, 72, 0.04); },
  cam: still(500, 900, 1.04, 0.1, 6),
});

// ======================================================================= EYES · "the blackest eyes... purely and simply evil" (the DBD quote)
const eyes: SceneDef = {
  spec: { key: "m:eyes", focus: [540, 900], seed: 57,
    regs: { 1: { lit: "#f0e6da", shade: "#a6988a", cut: 0.4, tone: sum(rad(540, 860, 700, 0.96, 0.4), flat(0)), flow: (x, y) => Math.atan2(y - 900, x - 540) + Math.PI / 2, grain: 0.06 }, 2: ink, 3: { lit: "#5a3e28", shade: "#22160e", tone: flat(0.35), flow: 1.4 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); fillP(g, [[0, 0], [1080, 0], [1080, 420], [900, 520], [700, 440], [540, 520], [360, 430], [160, 520], [0, 430]]); g.fillStyle = R(2); g.beginPath(); g.ellipse(330, 900, 150, 90, 0.05, 0, TAU); g.ellipse(750, 900, 150, 90, -0.05, 0, TAU); g.fill(); },
    over: (c) => { for (const x of [330, 750]) { const gr = c.createRadialGradient(x, 900, 80, x, 900, 240); gr.addColorStop(0, "rgba(30,10,10,0.5)"); gr.addColorStop(1, "rgba(30,10,10,0)"); c.fillStyle = gr; c.fillRect(x - 240, 660, 480, 480); } } },
  live: (c, t, f) => { const p = 0.5 + 0.5 * Math.sin(t * 2.4); for (const x of [330, 750]) { c.fillStyle = `rgba(0,0,0,${0.3 + 0.2 * p})`; c.beginPath(); c.ellipse(x, 900, 160, 100, 0, 0, TAU); c.fill(); } tag(c, "LE MAL À L'ÉTAT PUR", 540, 600, t, 1.2, 60, -0.02); },
  cam: (t) => ({ z: 1.0 + 0.22 * ease(clamp(t / 4)), x: 540, y: 920 }),
};

// ======================================================================= ESCAPE · 30 Oct. 1978, the night he gets out (Halloween 1978; DBD: "he escaped")
const escape = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:escape", focus: [540, 1000], seed: 59,
    regs: { 1: { lit: "#3a4656", shade: "#0e131a", tone: flat(0.2), flow: 0.1 }, 2: { lit: "#2c3326", shade: "#0f130c", tone: lin(0, 1100, 0, 1920, 0.4, 0.1), flow: 0 }, 3: { lit: "#e8e4da", shade: "#7c786e", cut: 0.45, tone: flat(0.6), flow: Math.PI / 2 }, 4: ink, 5: { lit: "#6a6458", shade: "#22201c", tone: flat(0.3) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1100); g.fillStyle = R(2); g.fillRect(0, 1080, 1080, 900); g.fillStyle = R(5); g.fillRect(-20, 700, 1120, 380); g.fillStyle = R(4); for (let i = 0; i < 9; i++) g.fillRect(40 + i * 120, 780, 60, 90);
      g.fillStyle = R(4); for (let x = 0; x < 1080; x += 38) g.fillRect(x, 1050, 8, 260); g.fillRect(0, 1070, 1080, 10);
      // patients in white gowns wandering in the rain
      for (const [x, y, h] of [[180, 1500, 380], [330, 1400, 300], [820, 1560, 420], [700, 1380, 260]] as number[][]) person(g, R(3), R(3), x, y, h, "kid"); } },
  live: (c, t, f) => { rain(c, f, 9, 180, 0.55); glow(c, 540, 1100, 500, "255,240,200", 0.15 + 0.08 * Math.sin(f * 0.3)); tag(c, "30 OCTOBRE 1978", 540, 330, (f - start) / 30, (ev.oct - start) / 30, 64, -0.03); },
  cam: still(540, 1100, 1.04, 0.1, 3.5),
});

// ======================================================================= CAR · he steals a car and drives home (Halloween 1978)
const car: SceneDef = {
  spec: { key: "m:car", focus: [540, 820], seed: 61,
    regs: { 1: { lit: "#2a3446", shade: "#0b0f16", tone: rad(540, 820, 900, 0.36, 0.04, 0.6), flow: 0 }, 2: { lit: "#2c3326", shade: "#0b0f08", tone: lin(0, 830, 0, 1920, 0.2, 0.4), flow: 0 }, 3: { lit: "#4a4e56", shade: "#1a1c20", tone: lin(0, 830, 0, 1920, 0.12, 0.4), flow: (x, y) => Math.atan2(y - 820, x - 540) }, 4: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 840); g.fillStyle = R(2); g.fillRect(0, 820, 1080, 1100); g.fillStyle = R(3); fillP(g, [[520, 822], [560, 822], [1400, 1920], [-320, 1920]]); g.fillStyle = R(4); for (let i = 0; i < 7; i++) { const tt = Math.pow(0.66, i); bareTree(g, R(4), 540 - 700 * tt, 830 + 1000 * tt * 0.8, 900 * tt, 10 + i); bareTree(g, R(4), 540 + 700 * tt, 830 + 1000 * tt * 0.8, 860 * tt, 20 + i); } } },
  live: (c, t, f) => { const u = clamp(t / 4.4), d = 0.42 * (1 - u) * (1 - u) + 0.14, x = 540 + 120 * d, y = 830 + 1000 * d, s = d * 1.6;
    c.fillStyle = "#1a1c22"; c.beginPath(); c.roundRect(x - 220 * s, y - 120 * s, 440 * s, 120 * s, 20 * s); c.fill(); c.fillRect(x - 160 * s, y - 190 * s, 320 * s, 80 * s);
    for (const sx of [-1, 1]) { c.fillStyle = "#ff2a2a"; c.fillRect(x + sx * 180 * s - 20 * s, y - 90 * s, 40 * s, 22 * s); glow(c, x + sx * 180 * s, y - 80 * s, 90 * s, "255,40,40", 0.55); }
    rain(c, f, 11, 120, 0.4); tag(c, "HADDONFIELD · 241 KM", 540, 420, t, 1.0, 50, 0.03); },
  cam: still(540, 960, 1.02, 0.06, 4),
};

// ======================================================================= STORE · a hardware store broken into: a white mask and knives gone (Halloween 1978)
const store = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:store", focus: [540, 900], seed: 63,
    regs: { 1: { lit: "#6c5a4a", shade: "#241c16", tone: flat(0.35), flow: 0 }, 2: { lit: "#2a3446", shade: "#0b0f16", tone: rad(540, 900, 600, 0.45, 0.1), flow: 0 }, 3: { lit: "#a88a5a", shade: "#3c2c1a", tone: flat(0.5), flow: Math.PI / 2 }, 4: { lit: "#56606e", shade: "#1a1f26", tone: lin(0, 1500, 0, 1920, 0.4, 0.15) }, 5: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(120, 560, 840, 820); g.fillStyle = R(3); for (let i = 0; i < 4; i++) g.fillRect(170, 700 + i * 160, 740, 16); g.fillStyle = R(4); g.fillRect(0, 1500, 1080, 420); g.fillStyle = R(5); g.fillRect(100, 540, 880, 22); g.fillRect(100, 1370, 880, 22); g.fillRect(530, 540, 20, 850); },
    over: (c) => { sign(c, "HARDWARE", 540, 420, 80, "#8a2a1e");
      // masks on hooks along the top shelf (rubber masks, a pumpkin, a witch), one hook empty; knives on the board below
      const masks: [number, string][] = [[220, "#3c7a3c"], [330, "#e07a1f"], [440, "#8a6aa8"], [660, "#c84040"], [770, "#3c7a3c"]];
      for (const [x, col] of masks) { c.fillStyle = col; c.beginPath(); c.ellipse(x, 640, 40, 52, 0, 0, TAU); c.fill(); c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(x - 14, 630, 8, 6, 0, 0, TAU); c.ellipse(x + 14, 630, 8, 6, 0, 0, TAU); c.fill(); }
      c.strokeStyle = "#cfc6b0"; c.lineWidth = 4; c.beginPath(); c.moveTo(880, 580); c.lineTo(880, 600); c.arc(880, 608, 8, -Math.PI / 2, Math.PI); c.stroke();
      c.strokeStyle = "rgba(236,230,217,0.6)"; c.setLineDash([6, 6]); c.beginPath(); c.ellipse(880, 650, 40, 52, 0, 0, TAU); c.stroke(); c.setLineDash([]);
      for (let i = 0; i < 6; i++) { if (i === 2 || i === 4) { c.strokeStyle = "rgba(236,230,217,0.5)"; c.setLineDash([6, 6]); c.strokeRect(220 + i * 110, 960, 30, 150); c.setLineDash([]); continue; } knife(c, 235 + i * 110, 960, 160, Math.PI / 2, false); } } },
  live: (c, t, f) => { // the broken pane: cracks spread on "cambriolée", shards on the pavement
    const u = clamp(t / 0.5), r = rng(5); c.strokeStyle = "rgba(240,244,248,0.85)"; c.lineWidth = 3; for (let i = 0; i < 14; i++) { const a = r() * TAU, l = (120 + r() * 320) * u; c.beginPath(); c.moveTo(330, 1180); c.lineTo(330 + Math.cos(a) * l, 1180 + Math.sin(a) * l * 0.8); c.stroke(); }
    c.fillStyle = "rgba(220,230,240,0.8)"; for (let i = 0; i < 18; i++) fillP(c, [[160 + r() * 400, 1560 + r() * 200], [180 + r() * 400, 1580 + r() * 200], [170 + r() * 400, 1600 + r() * 200]]);
    tag(c, "MASQUE BLANC : VOLÉ", 680, 820, (f - start) / 30, (ev.masque - start) / 30, 46, 0.04); },
  cam: still(540, 900, 1.04, 0.08, 4),
});

// ======================================================================= MASK · the coveralls and the expressionless mask: the Shape (the hero board)
const mask: SceneDef = {
  spec: heroSpec(),
  live: (c, t, f) => { const u = clamp((t - 0.8) / 1.2); if (u > 0 && u < 1) { c.save(); c.globalCompositeOperation = "lighter"; const y = 1020 + 420 * u, x = 380 + 420 * u, g = c.createRadialGradient(x, y, 0, x, y, 80); g.addColorStop(0, "rgba(255,255,255,0.7)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(x - 80, y - 80, 160, 160); c.restore(); } },
  cam: (t) => { const u = ease(clamp(t / 5)); return { z: 1.5 - 0.42 * u, x: 560, y: 680 + 220 * u }; },
};

// ======================================================================= LAURIE · Laurie Strode, a teen like any other (DBD "Laurie Strode")
const laurie = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:laurie", focus: [520, 900], seed: 65,
    regs: { 1: { lit: "#e8b47a", shade: "#8a5a3a", tone: lin(0, 0, 0, 900, 0.8, 0.4), flow: 0 }, 2: { lit: "#c8642a", shade: "#5e2a16", tone: rad(300, 500, 500, 0.7, 0.2), flow: 1.0, grain: 0.3 }, 3: { lit: "#b8b0a4", shade: "#5a5650", tone: lin(0, 1300, 0, 1920, 0.6, 0.3), flow: 0 },
      4: { lit: "#a8c4e0", shade: "#4a6684", cut: 0.45, tone: lin(380, 700, 700, 1000, 0.85, 0.3), flow: Math.PI / 2 }, 5: { lit: "#4a5e86", shade: "#1e2840", tone: lin(0, 1100, 0, 1700, 0.6, 0.2), flow: Math.PI / 2 }, 6: { lit: "#e2b496", shade: "#8a5a48", tone: rad(520, 520, 120, 1, 0.5) }, 7: { lit: "#7a5434", shade: "#2e1e12", tone: flat(0.45), flow: Math.PI / 2, grain: 0.3 }, 8: { lit: "#5a7a3a", shade: "#1e2a14", tone: flat(0.35), flow: 0.3 }, 9: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1300); g.fillStyle = R(2); for (const [x, y, r] of [[160, 420, 260], [900, 380, 240]] as number[][]) { g.beginPath(); g.arc(x, y, r, 0, TAU); g.arc(x + r * 0.6, y + r * 0.4, r * 0.7, 0, TAU); g.arc(x - r * 0.6, y + r * 0.4, r * 0.7, 0, TAU); g.fill(); } g.fillStyle = R(8); g.fillRect(0, 1050, 1080, 260); g.fillStyle = R(3); g.fillRect(0, 1290, 1080, 700);
      // Laurie, walking toward us, books against her chest; Michael small and far, half behind a hedge
      g.fillStyle = R(7); fillP(g, [[520 - 112, 1820 - 1190], [520 - 100, 1820 - 1270], [520, 1820 - 1310], [520 + 100, 1820 - 1270], [520 + 112, 1820 - 1190], [520 + 120, 1820 - 980], [520 + 86, 1820 - 990], [520 + 70, 1820 - 1170], [520 - 70, 1820 - 1170], [520 - 86, 1820 - 990], [520 - 120, 1820 - 980]]);
      person(g, R(4), R(6), 520, 1820, 1300, "laurie"); g.fillStyle = R(5); fillP(g, [[520 - 13 * 13, 1820 - 52 * 13], [520 + 13 * 13, 1820 - 52 * 13], [520 + 11 * 13, 1820 - 4 * 13], [520 + 9 * 13, 1820], [520 + 2 * 13, 1820], [520 + 13, 1820 - 43 * 13], [520 - 13, 1820 - 43 * 13], [520 - 2 * 13, 1820], [520 - 9 * 13, 1820], [520 - 11 * 13, 1820 - 4 * 13]]);
      person(g, R(9), R(9), 930, 1120, 150, "shape"); },
    over: (c) => { const y = 1820 - 1170; c.fillStyle = "#3a2418"; c.beginPath(); c.ellipse(484, y, 9, 6, 0, 0, TAU); c.ellipse(556, y, 9, 6, 0, 0, TAU); c.fill(); c.strokeStyle = "#8a4a40"; c.lineWidth = 4; c.beginPath(); c.moveTo(500, y + 70); c.quadraticCurveTo(520, y + 76, 540, y + 70); c.stroke(); c.strokeStyle = "#8a5a48"; c.lineWidth = 3; c.beginPath(); c.moveTo(522, y + 10); c.lineTo(530, y + 44); c.lineTo(516, y + 46); c.stroke();
      c.fillStyle = "#6a4a2a"; c.fillRect(380, 1820 - 820, 240, 60); c.fillStyle = "#3c5a32"; c.fillRect(392, 1820 - 860, 220, 44); c.fillStyle = "#4a3420"; c.fillRect(396, 1820 - 760, 230, 30); maskFace(c, 930, 1120, 150); } },
  live: (c, t, f) => { leaves(c, f, 13, 36); tag(c, "LAURIE STRODE", 540, 300, (f - start) / 30, (ev.laurie - start) / 30, 64, -0.03); },
  cam: still(540, 980, 1.02, 0.1, 4),
});

// ======================================================================= HEDGE · he watches her: behind a hedge, at a corner, without a sound (Halloween 1978)
const hedge: SceneDef = {
  spec: { key: "m:hedge", focus: [540, 900], seed: 67,
    regs: { 1: { lit: "#e8b47a", shade: "#8a5a3a", tone: lin(0, 0, 0, 1000, 0.8, 0.45), flow: 0 }, 2: { lit: "#4a6a2e", shade: "#16220c", cut: 0.45, tone: lin(0, 900, 0, 1500, 0.65, 0.2), flow: (x, y) => 1.2 + Math.sin(x * 0.02) * 0.6, grain: 0.35 }, 3: { lit: "#b8b0a4", shade: "#5a5650", tone: flat(0.5), flow: 0 }, 4: { lit: "#d9d3c4", shade: "#6c6a68", tone: flat(0.55) }, 5: { lit: "#5a5552", shade: "#211f22", tone: flat(0.3) }, 6: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1100); house(g, 560, 1000, 460, 560, R(4), R(5), R(6)); g.fillStyle = R(3); g.fillRect(0, 1480, 1080, 500);
      g.fillStyle = R(2); g.beginPath(); g.moveTo(-20, 1500); for (let x = -20; x <= 1100; x += 40) g.lineTo(x, 980 + Math.sin(x * 0.05) * 22 + ((x / 40) % 2) * 14); g.lineTo(1100, 1500); g.fill(); } },
  live: (c, t, f) => { // the mask rises above the hedge, holds, then sinks out of sight
    const up = ease(clamp((t - 0.3) / 0.6)) * (1 - ease(clamp((t - 2.4) / 0.5))); c.save(); c.beginPath(); c.rect(0, 0, 1080, 990); c.clip(); const y = 1500 - 470 * up; person(c, NAVY, MASK, 320, y + 600, 900, "shape"); maskFace(c, 320, y + 600, 900); c.restore(); },
  cam: still(420, 960, 1.04, 0.14, 3),
};

// ======================================================================= BABYSIT · Halloween night, Laurie babysits (DBD "Laurie Strode": a simple night of babysitting)
const babysit: SceneDef = {
  spec: { key: "m:babysit", focus: [540, 900], seed: 69,
    regs: { 1: { lit: "#2f3c58", shade: "#0e1420", tone: rad(900, 250, 900, 0.5, 0.06), flow: 0.05 }, 2: { lit: "#c8c0b0", shade: "#4c4844", cut: 0.42, tone: lin(100, 0, 1000, 0, 0.6, 0.25), flow: 0 }, 3: { lit: "#4a4644", shade: "#1a1818", tone: flat(0.3), flow: -0.4 }, 4: { lit: "#2c3326", shade: "#0f130c", tone: flat(0.25), flow: 0 }, 5: ink, 6: { lit: "#f2c56a", shade: "#b07a2c", tone: flat(0.85) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1400); house(g, 120, 1360, 840, 1000, R(2), R(3), R(5)); g.fillStyle = R(6); fillP(g, [[120 + 840 * 0.14, 1360 - 1000 * 0.26], [120 + 840 * 0.36, 1360 - 1000 * 0.26], [120 + 840 * 0.36, 1360 - 1000 * 0.1], [120 + 840 * 0.14, 1360 - 1000 * 0.1]]);
      g.fillStyle = R(4); g.fillRect(0, 1350, 1080, 600); bareTree(g, R(5), 960, 1700, 1300, 31); person(g, R(5), R(5), 960, 1720, 300, "shape");
      // inside the lit window: Laurie and two children on the sofa, watching TV
      const wx = 120 + 840 * 0.14, wy = 1360 - 1000 * 0.1; person(g, R(5), R(5), wx + 60, wy, 150, "laurie"); person(g, R(5), R(5), wx + 120, wy, 100, "kid"); person(g, R(5), R(5), wx + 160, wy, 90, "kid"); },
    over: (c) => { maskFace(c, 960, 1720, 300); } },
  live: (c, t, f) => { const fl = 0.7 + 0.3 * Math.sin(f * 1.3) * Math.sin(f * 0.41); glow(c, 120 + 840 * 0.25, 1360 - 1000 * 0.18, 260, "120,170,255", 0.3 * fl); pumpkin(c, 380, 1300, 1.2, f); pumpkin(c, 720, 1306, 1.0, f + 5); tag(c, "31 OCTOBRE 1978", 540, 280, t, 0.8, 58, -0.03); },
  cam: still(540, 1000, 1.02, 0.1, 4),
};

// ======================================================================= FRIENDS · Annie, Bob and Lynda fall one by one (Halloween 1978)
const friends = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:friends", focus: [540, 900], seed: 71,
    regs: { 1: { lit: "#2f3c58", shade: "#0e1420", tone: flat(0.22), flow: 0.05 }, 2: { lit: "#c8c0b0", shade: "#4c4844", cut: 0.42, tone: lin(0, 0, 1080, 0, 0.55, 0.25), flow: 0 }, 3: { lit: "#4a4644", shade: "#1a1818", tone: flat(0.3), flow: -0.4 }, 4: { lit: "#2c3326", shade: "#0f130c", tone: flat(0.25) }, 5: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1500); g.fillStyle = R(3); fillP(g, [[40, 500], [540, 220], [1040, 500]]); g.fillStyle = R(2); g.fillRect(80, 500, 920, 1000); g.fillStyle = R(5); for (const x of [150, 450, 750]) g.fillRect(x, 760, 180, 260); g.fillStyle = R(4); g.fillRect(0, 1480, 1080, 500); } },
  live: (c, t, f) => { // three lit windows, a silhouette in each; each one goes dark on its name, a red tag
    const names: [string, number, number][] = [["ANNIE", ev.annie, 150], ["BOB", ev.bob, 450], ["LYNDA", ev.lynda, 750]];
    names.forEach(([n, at, x], i) => { const lf = f - at, on = lf < 0; c.fillStyle = on ? "rgba(255,196,96,0.9)" : lf < 4 ? "rgba(255,40,40,0.9)" : "rgba(20,10,10,0.95)"; c.fillRect(x, 760, 180, 260); if (on) { person(c, "#1a0c0a", "#1a0c0a", x + 90, 1020, 200, i === 1 ? "shape" : "laurie"); }
      if (!on) { c.save(); c.font = SANS(54); c.fillStyle = "#ff4a3a"; c.strokeStyle = "#0b0a09"; c.lineWidth = 8; c.textAlign = "center"; const s = 1.2 - 0.2 * clamp(lf / 5); c.translate(x + 90, 1120); c.scale(s, s); c.strokeText(n, 0, 0); c.fillText(n, 0, 0); c.restore(); c.strokeStyle = "#ff4a3a"; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 10, 1080); c.lineTo(x + 170, 1150); c.stroke(); } }); },
  cam: still(540, 960, 1.04, 0.08, 3),
});

// ======================================================================= FIGHT · he turns on Laurie, but she fights back (DBD "Laurie Strode": she won't give up)
const fight: SceneDef = {
  spec: { key: "m:fight", focus: [700, 900], seed: 73,
    regs: { 1: { lit: "#3c3226", shade: "#140f0a", tone: flat(0.18), flow: Math.PI / 2 }, 2: { lit: "#a8c4e0", shade: "#3a5674", cut: 0.45, tone: rad(720, 900, 500, 0.85, 0.25), flow: Math.PI / 2 }, 3: { lit: "#e2b496", shade: "#7a4a38", cut: 0.45, tone: rad(700, 640, 140, 1, 0.4) }, 4: { lit: "#7a5434", shade: "#2e1e12", tone: flat(0.4), grain: 0.3, flow: Math.PI / 2 }, 5: { lit: "#4a5e86", shade: "#1e2840", tone: flat(0.4), flow: Math.PI / 2 }, 6: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920);
      // Laurie, right, braced, a wire hanger in her fist; her shadow behind her
      g.fillStyle = R(4); fillP(g, [[720 - 120, 1900 - 1290], [720 - 104, 1900 - 1380], [720, 1900 - 1420], [720 + 104, 1900 - 1380], [720 + 120, 1900 - 1290], [720 + 130, 1900 - 1060], [720 + 94, 1900 - 1070], [720 + 76, 1900 - 1270], [720 - 76, 1900 - 1270], [720 - 94, 1900 - 1070], [720 - 130, 1900 - 1060]]);
      person(g, R(2), R(3), 720, 1900, 1400, "laurie"); g.fillStyle = R(5); fillP(g, [[720 - 170, 1900 - 730], [720 + 170, 1900 - 730], [720 + 150, 1900 - 50], [720 + 120, 1900], [720 + 30, 1900], [720 + 14, 1900 - 600], [720 - 14, 1900 - 600], [720 - 30, 1900], [720 - 120, 1900], [720 - 150, 1900 - 50]]);
      g.fillStyle = R(6); for (let i = 0; i < 9; i++) g.fillRect(0, 200 + i * 90, 260, 40); },
    over: (c) => { const y = 1900 - 1270; c.fillStyle = "#2a1812"; c.beginPath(); c.ellipse(680, y, 10, 7, 0, 0, TAU); c.ellipse(760, y, 10, 7, 0, 0, TAU); c.fill(); c.strokeStyle = "#5a2a20"; c.lineWidth = 5; c.beginPath(); c.moveTo(690, y + 80); c.lineTo(750, y + 80); c.stroke();
      c.strokeStyle = "#cfd6dc"; c.lineWidth = 6; c.beginPath(); c.moveTo(480, 930); c.lineTo(380, 780); c.lineTo(300, 860); c.moveTo(380, 780); c.lineTo(420, 740); c.stroke(); c.fillStyle = "#e2b496"; c.beginPath(); c.ellipse(500, 950, 40, 34, 0.4, 0, TAU); c.fill(); } },
  live: (c, t, f) => { // the Shape steps into the doorway, left; the knife comes down; she strikes first
    const s = ease(clamp(t / 0.9)); c.save(); c.globalAlpha = 0.95; person(c, NAVY, MASK, -200 + 360 * s, 1900, 1500, "shape"); maskFace(c, -200 + 360 * s, 1900, 1500); c.restore();
    const k = clamp((t - 1.4) / 0.25); knife(c, 260 + 360 * s - 360, 560 + 220 * k, 300, -0.6 + 1.6 * k);
    if (t > 1.7 && t < 1.85) { c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(0, 0, 1080, 1920); } tag(c, "ELLE SE BAT", 760, 300, t, 1.8, 66, 0.04); },
  cam: still(540, 960, 1.02, 0.08, 3),
};

// ======================================================================= SHOTS · Loomis arrives and fires six times (Halloween 1978)
const shots = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:shots", focus: [300, 900], seed: 75,
    regs: { 1: { lit: "#3c3226", shade: "#140f0a", tone: rad(300, 900, 700, 0.4, 0.06), flow: Math.PI / 2 }, 2: { lit: "#c8b48c", shade: "#4a3c28", cut: 0.42, tone: lin(100, 900, 500, 1500, 0.65, 0.2), flow: 1.4 }, 3: { lit: "#cfcac2", shade: "#6c6862", tone: flat(0.5), grain: 0.3 }, 4: { lit: "#d2b090", shade: "#6a4a38", tone: rad(300, 600, 120, 0.9, 0.4) }, 5: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(5); g.fillRect(40, 300, 30, 1620); g.fillRect(560, 300, 30, 1620); g.fillRect(40, 280, 550, 30); person(g, R(2), R(4), 300, 1880, 1300, "loomis");
      g.fillStyle = R(3); fillP(g, [[300 - 100, 1880 - 1120], [300 - 96, 1880 - 1210], [300 - 70, 1880 - 1230], [300 - 76, 1880 - 1110]]); fillP(g, [[300 + 100, 1880 - 1120], [300 + 96, 1880 - 1210], [300 + 70, 1880 - 1230], [300 + 76, 1880 - 1110]]);
      g.fillStyle = R(2); fillP(g, [[300 + 200, 1880 - 1000], [300 + 520, 1880 - 980], [300 + 520, 1880 - 900], [300 + 200, 1880 - 880]]); g.fillStyle = R(5); fillP(g, [[820, 880], [900, 880], [900, 910], [850, 910], [840, 960], [810, 960]]); } },
  live: (c, t, f) => { const fy = 1880 - 1170; c.fillStyle = "#0b0a09"; c.beginPath(); c.ellipse(268, fy, 12, 8, 0, 0, TAU); c.ellipse(332, fy, 12, 8, 0, 0, TAU); c.fill(); c.strokeStyle = "#5a5652"; c.lineWidth = 8; c.beginPath(); c.moveTo(244, fy - 26); c.lineTo(288, fy - 20); c.moveTo(312, fy - 20); c.lineTo(356, fy - 26); c.stroke(); c.strokeStyle = "#4a2e22"; c.lineWidth = 5; c.beginPath(); c.moveTo(276, fy + 70); c.lineTo(324, fy + 70); c.moveTo(300, fy + 4); c.lineTo(306, fy + 40); c.stroke();
    c.fillStyle = "#9aa2aa"; fillP(c, [[800, 872], [920, 872], [920, 900], [850, 900], [846, 960], [806, 960], [812, 900], [800, 900]]); c.strokeStyle = "#0b0a09"; c.lineWidth = 4; path(c, [[800, 872], [920, 872], [920, 900], [850, 900], [846, 960], [806, 960], [812, 900], [800, 900]]); c.stroke();
    const lf = f - ev.six; for (let i = 0; i < 6; i++) { const at = i * 5; if (lf >= at) { if (lf < at + 3) { glow(c, 920, 895, 260, "255,220,140", 0.9); c.fillStyle = "rgba(255,240,200,0.18)"; c.fillRect(0, 0, 1080, 1920); } c.save(); c.font = SANS(64); c.fillStyle = "#f3d34a"; c.strokeStyle = "#0b0a09"; c.lineWidth = 8; c.textAlign = "center"; c.strokeText(String(i + 1), 760 + (i % 3) * 110, 1220 + Math.floor(i / 3) * 110); c.fillText(String(i + 1), 760 + (i % 3) * 110, 1220 + Math.floor(i / 3) * 110); c.restore(); } } },
  cam: still(500, 960, 1.02, 0.1, 2.5),
});

// ======================================================================= BALCONY · he falls backward over the balcony (Halloween 1978)
const balcony = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:balcony", focus: [540, 700], seed: 77,
    regs: { 1: { lit: "#2f3c58", shade: "#0e1420", tone: rad(800, 200, 900, 0.5, 0.06), flow: 0.05 }, 2: { lit: "#a8a49c", shade: "#3c3a38", cut: 0.42, tone: lin(0, 0, 1080, 0, 0.6, 0.25), flow: 0 }, 3: { lit: "#2c3326", shade: "#0f130c", tone: lin(0, 1300, 0, 1920, 0.4, 0.15), flow: 0 }, 4: ink, 5: { lit: "#f2c56a", shade: "#b07a2c", tone: flat(0.85) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1500); g.fillStyle = R(2); g.fillRect(140, 200, 800, 1300); g.fillStyle = R(5); g.fillRect(400, 260, 280, 360); g.fillStyle = R(4); g.fillRect(100, 640, 880, 30); for (let x = 120; x < 970; x += 40) g.fillRect(x, 520, 10, 120); g.fillRect(100, 510, 880, 14); g.fillRect(400, 900, 280, 600); g.fillStyle = R(3); g.fillRect(0, 1480, 1080, 500); } },
  live: (c, t, f) => { const lf = f - ev.bascule, u = clamp(lf / 18); const y = 640 + 700 * u * u, a = -0.2 - 1.4 * u; c.save(); c.translate(540 + 160 * u, y); c.rotate(a); person(c, NAVY, MASK, 0, 0, 520, "shape"); maskFace(c, 0, 0, 520); c.restore(); if (lf >= 18 && lf < 24) { c.fillStyle = "rgba(255,255,255,0.3)"; c.fillRect(0, 0, 1080, 1920); } person(c, "#2a2218", "#c8b090", 300, 640, 340, "loomis"); },
  cam: still(540, 960, 1.02, 0.06, 2),
});

// ======================================================================= GONE · Loomis looks down: the body is gone (Halloween 1978)
const gone = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:gone", focus: [540, 1300], seed: 79,
    regs: { 1: { lit: "#2c3a26", shade: "#0f150c", cut: 0.45, tone: rad(540, 1300, 800, 0.6, 0.1), flow: (x, y) => Math.PI / 2 + Math.sin(x * 0.03) * 0.3, grain: 0.3 }, 2: { lit: "#1c2416", shade: "#080a06", tone: flat(0.1) }, 3: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); person(g, R(2), R(2), 540, 1640, 760, "shape"); g.fillStyle = R(3); fillP(g, [[0, 0], [1080, 0], [1080, 240], [0, 320]]); },
    over: (c) => { c.strokeStyle = "rgba(236,230,217,0.6)"; c.lineWidth = 4; c.setLineDash([14, 10]); c.beginPath(); c.ellipse(540, 1300, 230, 420, 0, 0, TAU); c.stroke(); c.setLineDash([]); } },
  live: (c, t, f) => { fog(c, f, 1000, 1700, 0.16); tag(c, "DISPARU", 540, 700, (f - start) / 30, (ev.disparu - start) / 30, 86, -0.04); },
  cam: (t) => ({ z: 1.3 - 0.25 * ease(clamp(t / 2.5)), x: 540, y: 1200 }),
});

// ======================================================================= ENTITY · in the Fog, the Entity was waiting (DBD premise)
const entity: SceneDef = {
  spec: { key: "m:entity", focus: [540, 1200], seed: 81,
    regs: { 1: { lit: "#b0545a", shade: "#3a1a1e", cut: 0.4, tone: rad(540, 900, 1100, 0.78, 0.22), flow: 0 }, 2: { lit: "#8a7070", shade: "#3a2a2c", tone: lin(0, 1300, 0, 1920, 0.4, 0.7), flow: 0.05 }, 3: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1340); g.fillStyle = R(2); g.fillRect(0, 1300, 1080, 700); person(g, R(3), R(3), 540, 1400, 640, "shape"); bareTree(g, R(3), 140, 1360, 900, 41); bareTree(g, R(3), 960, 1360, 1000, 42); } },
  live: (c, t, f) => { const u = ease(clamp(t / 2.2)); [[-1, 0], [1, 0.2], [-1, 0.5], [1, 0.7], [-1, 0.9], [1, 1.1]].forEach(([sd, d], i) => { const reach = u * clamp(1.4 - d * 0.6), x0 = 540 + sd * (620 - i * 40), y0 = -100 + i * 60, kx = 540 + sd * (380 - i * 30), ky = 400 + i * 90, tx = 540 + sd * (140 + i * 26), ty = 760 + i * 70;
      const jx = mix(x0, kx, clamp(reach * 1.6)), jy = mix(y0, ky, clamp(reach * 1.6)), ex = mix(jx, tx, clamp(reach * 1.6 - 0.6)), ey = mix(jy, ty, clamp(reach * 1.6 - 0.6));
      c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,70,60,0.8)"; c.lineWidth = 50 - i * 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(jx, jy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = "#060404"; c.lineWidth = 42 - i * 4; c.stroke(); });
    fog(c, f, 1100, 1800, 0.22, "230,200,200"); glow(c, 540, 1150, 600, "255,40,40", 0.2 + 0.08 * Math.sin(f * 0.4)); },
  cam: (t) => ({ z: 1.0 + 0.08 * clamp(t / 2.4), x: 540, y: 1000 }),
};

// ======================================================================= NOTES · a note found in the realm: "not unwillingly", "a grasp of the hunt" (DBD quote, potentially Benedict Baker)
const notes: SceneDef = {
  spec: { key: "m:notes", focus: [540, 900], seed: 83,
    regs: { 1: { lit: "#4a3a3a", shade: "#160e0e", tone: rad(540, 900, 900, 0.4, 0.05), flow: 0.3 }, 2: { lit: "#efe2bc", shade: "#a8946a", cut: 0.5, tone: lin(200, 300, 900, 1500, 0.95, 0.6), flow: 0.02, grain: 0.05 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[170, 340], [900, 300], [930, 1500], [190, 1560], [200, 1300], [160, 1280], [196, 1240]]); },
    over: (c) => { c.save(); c.translate(540, 920); c.rotate(-0.03); c.fillStyle = "rgba(40,28,20,0.85)"; c.font = `italic 700 52px Georgia, serif`; c.textAlign = "center";
      ["Quelqu'un est là.", "Un homme derrière un masque.", "", "Il n'a pas l'air d'être", "venu contre son gré.", "", "Il semble déjà", "connaître la chasse..."].forEach((l, i) => c.fillText(l, 0, -420 + i * 84)); c.restore();
      c.strokeStyle = "rgba(40,28,20,0.35)"; c.lineWidth = 2; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(220, 420 + i * 70); c.lineTo(880, 404 + i * 70); c.stroke(); } c.fillStyle = "rgba(140,20,20,0.6)"; c.beginPath(); c.ellipse(780, 1380, 50, 34, 0.4, 0, TAU); c.fill(); } },
  live: (c, t, f) => { fog(c, f, 300, 1700, 0.12, "200,180,180"); tag(c, "NOTE TROUVÉE DANS LE BROUILLARD", 540, 230, t, 0.6, 40, -0.02); },
  cam: (t) => ({ z: 1.08 + 0.1 * ease(clamp(t / 6)), x: 540, y: 820 + 120 * ease(clamp(t / 6)) }),
};

// ======================================================================= REALM · the Entity's Haddonfield: Lampkin Lane, the Myers house (DBD "Haddonfield", "Lampkin Lane")
const realm = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "m:realm", focus: [540, 900], seed: 85,
    regs: { 1: { lit: "#8a3a3a", shade: "#2a0e10", tone: rad(540, 500, 1000, 0.6, 0.1), flow: 0.05 }, 2: { lit: "#a8a09a", shade: "#3c3634", cut: 0.42, tone: lin(100, 0, 1000, 0, 0.6, 0.22), flow: 0 }, 3: { lit: "#4a3a38", shade: "#1a1212", tone: flat(0.3), flow: -0.4 }, 4: { lit: "#3a2c26", shade: "#120c0a", tone: flat(0.25), flow: 0 }, 5: ink },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1400); house(g, 200, 1360, 680, 920, R(2), R(3), R(5)); g.fillStyle = R(4); g.fillRect(0, 1350, 1080, 600); bareTree(g, R(5), 90, 1500, 1200, 51); bareTree(g, R(5), 1000, 1480, 1100, 52);
      g.fillStyle = R(5); g.fillRect(890, 1000, 14, 600); g.beginPath(); g.arc(897, 1010, 40, Math.PI, TAU); g.lineWidth = 12; g.strokeStyle = R(5); g.stroke(); } },
  live: (c, t, f) => { pumpkin(c, 330, 1250, 1.2, f); fog(c, f, 1200, 1800, 0.18, "230,190,190"); glow(c, 540, 400, 700, "255,40,40", 0.12 + 0.05 * Math.sin(f * 0.3)); tag(c, "LAMPKIN LANE", 540, 300, (f - start) / 30, (ev.lampkin - start) / 30, 66, -0.03); },
  cam: still(540, 960, 1.04, 0.1, 4.5),
});

export const scenes = (ev: Record<string, number>, st: Record<string, number>): Record<string, SceneDef> => ({
  town, house63, clown, judith: judith(ev, st.judith), boy, asylum, cell: cell(ev, st.cell), loomis: loomis(ev, st.loomis), eyes, escape: escape(ev, st.escape), car, store: store(ev, st.store), mask,
  laurie: laurie(ev, st.laurie), hedge, babysit, friends: friends(ev, st.friends), fight, shots: shots(ev, st.shots), balcony: balcony(ev, st.balcony), gone: gone(ev, st.gone), entity, notes, realm: realm(ev, st.realm),
});
