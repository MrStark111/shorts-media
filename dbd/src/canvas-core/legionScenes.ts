// THE LEGION · episode 1 scenes, in the series hand (scratchKit: coloured scratchboard).
// Every picture is a lore beat from the official backstory (DBD wiki, "Frank, Julie, Susie, Joey")
// or the Archives (Tome 3, "Soldiers of Mayhem", Julie's memories). Each scene names its source.
// Clothes and masks of the four follow the default outfits and Behaviour's concept art (DBD wiki):
// all four hooded; Frank and Julie in leather jackets; Susie in an oversized hoodie, pleated skirt,
// tights, long dyed hair out of the hood; Joey in a hoodie and baggy cargo trousers, yellow mask.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { type Spec, type Who, TAU, clamp, ss, path, lin, rad, flat, sum, figure, maskOn } from "./scratchKit";
import { SANS, SERIF } from "./legionLooks";

export type Live = (c: Ctx, t: number, f: number) => void;        // t: seconds into the shot, f: film frame
export type Cam = (t: number) => { z: number; x: number; y: number };
export type SceneDef = { spec?: Spec; live?: Live; cam: Cam; reveal?: number };

const CLAY = "#ece6d9", INK = "#0b0a09";
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const push = (z0: number, z1: number, x0: number, y0: number, x1: number, y1: number, dur: number): Cam => (t) => { const u = ease(clamp(t / dur)); return { z: mix(z0, z1, u), x: mix(x0, x1, u), y: mix(y0, y1, u) }; };
const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const stroke = (c: Ctx, pts: P[], w: number, col: string, close = false) => { c.strokeStyle = col; c.lineWidth = w; path(c, pts, close); c.stroke(); };
// a dead tree: a trunk that thins upward, a few branches; painted as region `col`
const tree = (g: Ctx, col: string, x: number, y: number, h: number, seed: number) => {
  const r = rng(seed); g.strokeStyle = col; g.fillStyle = col; g.lineCap = "round";
  fillP(g, [[x - h * 0.022, y], [x - h * 0.006, y - h], [x + h * 0.006, y - h], [x + h * 0.022, y]]);
  for (let i = 0; i < 7; i++) { const yy = y - h * (0.35 + r() * 0.6), s = r() < 0.5 ? -1 : 1, l = h * (0.08 + r() * 0.16); g.lineWidth = Math.max(1.5, h * 0.008 * (1 - (y - yy) / h) + 1); g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + s * l * 0.5, yy - l * 0.2, x + s * l, yy - l * (0.4 + r() * 0.5)); g.stroke(); }
};
const snow = (c: Ctx, f: number, seed: number, n = 120, wind = 0.25, a = 0.85) => {
  const r = rng(seed); c.lineCap = "round";
  for (let i = 0; i < n; i++) { const x0 = r() * 1080, y0 = r() * 2000, sp = 1.6 + r() * 2.8, sz = 1.2 + r() * 2.4, ph = r() * 6.28, near = r() < 0.2;
    const y = ((y0 + f * sp * (near ? 1.8 : 1)) % 2000) - 40, x = (((x0 + Math.sin(f * 0.04 + ph) * 14 + f * wind) % 1080) + 1080) % 1080, len = sz * (near ? 3 : 2);
    c.strokeStyle = near ? `rgba(236,241,245,${a})` : `rgba(205,216,226,${a * 0.85})`; c.lineWidth = sz * (near ? 1.5 : 1); c.beginPath(); c.moveTo(x, y); c.lineTo(x + len * 0.3, y + len); c.stroke(); }
};
const glow = (c: Ctx, x: number, y: number, r: number, col: string, a: number, sy = 1) => {
  c.save(); c.globalCompositeOperation = "lighter"; c.translate(x, y); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore();
};
// a yellow comic tag, slapped down at t0 (seconds), held after
export const tag = (c: Ctx, text: string, x: number, y: number, t: number, t0: number, px = 46, tilt = 0) => {
  if (t < t0) return; const u = clamp((t - t0) / 0.2), s = 1.25 - 0.25 * (1 + 2.9 * Math.pow(u - 1, 3) + 1.9 * Math.pow(u - 1, 2));
  c.save(); c.translate(x, y); c.rotate(tilt); c.scale(s, s); c.font = SANS(px); const w = c.measureText(text).width + px * 0.7, h = px * 1.3;
  c.fillStyle = "#f3e7b8"; c.strokeStyle = "#141110"; c.lineWidth = 4; c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.fill(); c.stroke();
  c.fillStyle = "#141110"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 0, px * 0.05); c.restore();
};
// rim light on a silhouette: a clay line traced along its moonlit side
const rim = (c: Ctx, pts: P[], w = 2.4, col = CLAY) => stroke(c, pts, w, col);
const sec = (f: number) => f / 30;

// ======================================================================= ROAD (backstory: "They'd been on the road for seven hours")
const road: SceneDef = {
  spec: { key: "road", focus: [540, 820], seed: 2,
    regs: { 1: { lit: "#9aa8b6", shade: "#46525e", tone: rad(540, 820, 900, 0.42, 0.04, 0.6), flow: 0 }, 2: { lit: "#dfe6ec", shade: "#8b98a4", cut: 0.55, tone: lin(0, 830, 0, 1920, 0.38, 0.82), flow: (x, y) => Math.atan2(y - 820, x - 540) * 0.15 },
      3: { lit: "#6b7078", shade: "#33363b", tone: lin(0, 830, 0, 1920, 0.12, 0.34), flow: (x, y) => Math.atan2(y - 820, x - 540) }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 840); g.fillStyle = R(2); g.fillRect(0, 820, 1080, 1100); g.fillStyle = R(3); fillP(g, [[528, 822], [552, 822], [1400, 1920], [-320, 1920]]);
      g.fillStyle = R(4); const r = rng(9); g.beginPath(); g.moveTo(0, 840); for (let x = 0; x <= 1080; x += 12) g.lineTo(x, 826 - (Math.abs(x - 540) < 40 ? 0 : 4 + r() * 16 * ss(0, 400, Math.abs(x - 540)))); g.lineTo(1080, 840); g.fill();
      for (let i = 0; i < 6; i++) { const t = Math.pow(0.62, i), x = 540 + 560 * t * 1.25, y = 830 + 1000 * t * 0.9, hh = 520 * t; g.fillRect(x - 3 * t - 1, y - hh, 6 * t + 2, hh); g.fillRect(x - 40 * t, y - hh + 10 * t, 80 * t, 5 * t + 1); } },
    over: (c) => { for (let i = 0; i < 9; i++) { const t0 = Math.pow(0.7, i), t1 = t0 * 0.8, y0 = 830 + 1100 * t0, y1 = 830 + 1100 * t1, w0 = 9 * t0, w1 = 9 * t1; c.fillStyle = "rgba(236,230,217,0.85)"; fillP(c, [[540 - w0, y0], [540 + w0, y0], [540 + w1, y1], [540 - w1, y1]]); }
      c.strokeStyle = "rgba(20,20,20,0.9)"; c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { const t = Math.pow(0.62, i), t2 = Math.pow(0.62, i + 1); c.beginPath(); c.moveTo(540 + 560 * t * 1.25, 830 + 1000 * t * 0.9 - 510 * t); c.quadraticCurveTo(540 + 560 * (t + t2) * 0.62, 830 + 900 * (t + t2) * 0.5 - 380 * (t + t2) * 0.5, 540 + 560 * t2 * 1.25, 830 + 1000 * t2 * 0.9 - 510 * t2); c.stroke(); } } },
  live: (c, t, f) => { // a car comes up the road toward us, headlights on
    const u = clamp(t / 6), d = 0.04 + 0.5 * u * u, x = 540 - 140 * d, y = 830 + 1000 * d, s = d * 1.4;
    glow(c, x, y + 30 * s, 700 * s, "255,226,160", 0.35, 0.35);
    c.fillStyle = INK; c.beginPath(); c.roundRect(x - 120 * s, y - 70 * s, 240 * s, 75 * s, 18 * s); c.fill(); c.beginPath(); c.roundRect(x - 80 * s, y - 120 * s, 160 * s, 60 * s, 22 * s); c.fill();
    c.fillStyle = "rgba(255,240,200,0.95)"; [-1, 1].forEach((sd) => { c.beginPath(); c.ellipse(x + sd * 82 * s, y - 38 * s, 16 * s, 10 * s, 0, 0, TAU); c.fill(); glow(c, x + sd * 82 * s, y - 38 * s, 120 * s, "255,236,190", 0.8); });
    snow(c, f, 31, 110, 0.6);
  },
  cam: push(1.02, 1.12, 540, 900, 540, 860, 6),
};

// ======================================================================= SIGN (backstory: "a small bungalow in Ormond"; "a remote town of six thousand inhabitants")
const sign: SceneDef = {
  spec: { key: "sign", focus: [380, 860], seed: 3,
    regs: { 1: { lit: "#7d8ea0", shade: "#2c3540", tone: rad(820, 420, 700, 0.36, 0.05), flow: 0 }, 2: { lit: "#c4ced8", shade: "#5e6b78", cut: 0.42, tone: lin(380, 560, 980, 1100, 0.62, 0.14), flow: (x) => (x < 700 ? 0.55 : -0.55) },
      3: { lit: "#e6ecf1", shade: "#9aa6b1", tone: lin(0, 1100, 0, 1920, 0.5, 0.86) }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true },
      5: { lit: "#3d8a5c", shade: "#1f5236", cut: 0.4, tone: lin(120, 700, 640, 1000, 0.62, 0.3), flow: -0.02 }, 6: { lit: "#8a8f94", shade: "#45494d", tone: flat(0.32), flow: Math.PI / 2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1200); g.fillStyle = R(2); fillP(g, [[-50, 1150], [260, 880], [520, 700], [700, 520], [760, 560], [880, 690], [1130, 900], [1130, 1150]]);
      g.fillStyle = R(3); g.beginPath(); g.moveTo(0, 1110); g.quadraticCurveTo(540, 1060, 1080, 1120); g.lineTo(1080, 1920); g.lineTo(0, 1920); g.fill();
      [[60, 1130, 420], [980, 1120, 520], [1040, 1140, 380], [900, 1110, 300], [150, 1120, 300]].forEach(([x, y, h], i) => tree(g, R(4), x, y, h, 20 + i));
      g.fillStyle = R(6); g.fillRect(220, 900, 18, 330); g.fillRect(560, 900, 18, 330); g.fillStyle = R(5); g.beginPath(); g.roundRect(130, 660, 540, 300, 18); g.fill(); },
    over: (c) => { c.strokeStyle = CLAY; c.lineWidth = 6; c.beginPath(); c.roundRect(146, 676, 508, 268, 12); c.stroke();
      c.fillStyle = CLAY; c.textAlign = "center"; c.font = SANS(96); c.fillText("ORMOND", 400, 806); c.font = SANS(40); c.fillText("ALBERTA", 400, 872); c.font = SANS(36); c.fillText("POP. 6 000", 400, 922);
      rim(c, [[520, 700], [700, 520], [760, 560], [880, 690]], 3); c.fillStyle = "rgba(236,230,217,0.9)"; c.beginPath(); c.ellipse(820, 300, 46, 46, 0, 0, TAU); c.fill(); } },
  live: (c, t, f) => { const u = clamp((t - 0.8) / 2.2); if (u > 0 && u < 1) { const x = mix(-200, 1300, u); c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(x - 160, 0, x + 160, 0); g.addColorStop(0, "rgba(255,236,190,0)"); g.addColorStop(0.5, "rgba(255,236,190,0.32)"); g.addColorStop(1, "rgba(255,236,190,0)"); c.fillStyle = g; c.fillRect(x - 160, 600, 320, 700); c.restore(); }
    snow(c, f, 32, 130, 0.5); },
  cam: push(1.16, 1.06, 620, 820, 470, 860, 5.5),
};

// ======================================================================= BAR (backstory: "Clive was too busy trading cheques from Family Services for drinks at the bar")
const bar: SceneDef = {
  spec: { key: "bar", focus: [540, 760], seed: 4,
    regs: { 1: { lit: "#3a4350", shade: "#15191f", tone: flat(0.12) }, 2: { lit: "#8a6a52", shade: "#3e2c20", cut: 0.4, tone: sum(lin(0, 300, 0, 1300, 0.22, 0.42), rad(540, 760, 520, 0.22, 0)), flow: 0.02 },
      3: { lit: "#f0b85a", shade: "#a86a22", cut: 0.6, tone: rad(540, 760, 260, 0.95, 0.66), flow: 0 }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 5: { lit: "#e2e8ee", shade: "#8b97a2", tone: lin(0, 1250, 0, 1920, 0.4, 0.8) },
      6: { lit: "#5b4433", shade: "#2a1e16", tone: flat(0.2), flow: Math.PI / 2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1300); g.fillStyle = R(2); fillP(g, [[60, 420], [1020, 420], [1020, 1280], [60, 1280]]); g.fillStyle = R(4); fillP(g, [[20, 430], [540, 250], [1060, 430]]);
      g.fillStyle = R(3); g.fillRect(250, 620, 560, 300); g.fillStyle = R(6); g.fillRect(820, 900, 150, 380); g.fillStyle = R(5); g.fillRect(0, 1260, 1080, 700);
      g.fillStyle = R(4); g.beginPath(); g.ellipse(470, 830, 46, 54, 0, 0, TAU); g.fill(); fillP(g, [[400, 920], [420, 860], [520, 860], [560, 920]]); fillP(g, [[250, 870], [810, 870], [810, 920], [250, 920]]);
      g.fillRect(610, 790, 14, 70); g.fillRect(604, 820, 26, 50); // bottle
      g.beginPath(); g.roundRect(-40, 1180, 520, 220, 30); g.fill(); g.beginPath(); g.roundRect(60, 1090, 260, 120, 24); g.fill(); },
    over: (c) => { c.strokeStyle = "#1a120c"; c.lineWidth = 8; c.strokeRect(250, 620, 560, 300); c.beginPath(); c.moveTo(530, 620); c.lineTo(530, 870); c.stroke();
      for (let y = 450; y < 1270; y += 38) { c.strokeStyle = "rgba(20,14,10,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(60, y); c.lineTo(250, y); c.moveTo(810, y); c.lineTo(1020, y); c.stroke(); } } },
  live: (c, t, f) => { const fl = (Math.floor(f / 3) * 7919) % 11 === 0 ? 0.25 : 1; c.save(); c.font = SERIF(150); c.textAlign = "center"; c.lineWidth = 7; c.shadowColor = `rgba(255,60,50,${0.9 * fl})`; c.shadowBlur = 40; c.strokeStyle = `rgba(255,110,90,${fl})`; c.strokeText("BAR", 540, 560); c.restore();
    glow(c, 540, 520, 320, "255,60,40", 0.35 * fl, 0.5); snow(c, f, 33, 90, 0.3); },
  cam: push(1.04, 1.16, 540, 780, 520, 760, 3),
};

// ======================================================================= SKETCH (Tome 3, Memory 471: Julie sketches Frank "standing in line for a hot chocolate")
const SK = (() => { // the drawing on the page, as pencil strokes in order: a hooded young man waiting in line
  const s: P[][] = [], cx = 520, top = 640;
  s.push(Array.from({ length: 24 }, (_, i) => { const a = Math.PI * 1.05 + (i / 23) * Math.PI * 0.9; return [cx + Math.cos(a) * 70, top + 80 + Math.sin(a) * 86] as P; }));
  s.push([[cx - 70, top + 80], [cx - 76, top + 150], [cx - 120, top + 200], [cx - 150, top + 330], [cx - 160, top + 520]]);
  s.push([[cx + 70, top + 80], [cx + 76, top + 150], [cx + 120, top + 200], [cx + 150, top + 330], [cx + 160, top + 520]]);
  s.push([[cx - 40, top + 110], [cx - 34, top + 160], [cx, top + 176], [cx + 34, top + 160], [cx + 40, top + 110]]);
  s.push([[cx - 20, top + 200], [cx - 10, top + 520]]); s.push([[cx + 20, top + 200], [cx + 12, top + 520]]);
  s.push([[cx - 150, top + 330], [cx - 110, top + 420], [cx - 60, top + 460]]); s.push([[cx + 150, top + 330], [cx + 115, top + 430], [cx + 70, top + 470]]);
  s.push([[cx - 160, top + 520], [cx - 140, top + 760]]); s.push([[cx + 160, top + 520], [cx + 140, top + 760]]); s.push([[cx - 10, top + 560], [cx, top + 760]]);
  for (let i = 0; i < 9; i++) s.push([[cx - 140 + i * 6, top + 240 + i * 34], [cx - 70 + i * 4, top + 222 + i * 34]]);
  s.push([[740, top + 480], [960, top + 480], [960, top + 520], [740, top + 520]]); s.push([[760, top + 520], [760, top + 760]]);
  return s;
})();
const sketch: SceneDef = {
  spec: { key: "sketch", focus: [520, 900], seed: 5,
    regs: { 1: { lit: "#9a6a45", shade: "#4a2e1b", cut: 0.4, tone: rad(520, 900, 900, 0.5, 0.12), flow: 0.18 }, 2: { lit: "#f1e8d2", shade: "#cbbd99", cut: 0.62, tone: rad(480, 820, 700, 0.95, 0.66), flow: -0.05, grain: 0.06 },
      3: { lit: "#c4473a", shade: "#6e221c", cut: 0.45, tone: lin(820, 260, 1000, 420, 0.7, 0.2), flow: Math.PI / 2 }, 4: { lit: "#6b3d22", shade: "#3a2112", tone: flat(0.32), flow: 0 }, 5: { lit: "#333", shade: "#111", tone: flat(0), ink: true },
      6: { lit: "#e8c25a", shade: "#9a7a2a", cut: 0.4, tone: lin(0, 1300, 0, 1500, 0.7, 0.3), flow: -0.6 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[120, 380], [960, 340], [990, 1500], [150, 1540]]);
      g.fillStyle = R(5); for (let y = 420; y < 1500; y += 46) { g.beginPath(); g.ellipse(132, y, 14, 9, 0, 0, TAU); g.fill(); }
      g.fillStyle = R(3); g.beginPath(); g.ellipse(900, 250, 120, 50, 0, 0, TAU); g.fill(); g.fillRect(780, 250, 240, 200); g.beginPath(); g.ellipse(900, 450, 120, 46, 0, 0, TAU); g.fill();
      g.fillStyle = R(4); g.beginPath(); g.ellipse(900, 250, 104, 40, 0, 0, TAU); g.fill();
      g.fillStyle = R(6); fillP(g, [[660, 1700], [1000, 1360], [1030, 1388], [690, 1730]]); },
    over: (c) => { c.fillStyle = "#3a2a20"; c.font = SERIF(40); c.save(); c.translate(250, 470); c.rotate(-0.04); c.fillText("Ormond, café du coin", 0, 0); c.restore();
      c.fillStyle = "#1a1210"; fillP(c, [[640, 1720], [660, 1700], [690, 1730], [672, 1752]]); } },
  live: (c, t) => { // the pencil draws the sketch, stroke by stroke, then shades
    const total = SK.length, prog = clamp(t / 3.6) * total; c.lineCap = "round"; c.lineJoin = "round"; let tip: P | null = null;
    for (let i = 0; i < total; i++) { if (prog <= i) break; const s = SK[i], part = clamp(prog - i), n = Math.max(2, Math.ceil(s.length * part)); const pts = s.slice(0, n); if (part < 1 && pts.length >= 2) { const a = s[n - 2], b = s[n - 1], lt = (s.length * part) % 1 || 1; pts[pts.length - 1] = [a[0] + (b[0] - a[0]) * lt, a[1] + (b[1] - a[1]) * lt]; }
      stroke(c, pts, i >= 11 && i < 20 ? 2 : 3.4, "rgba(38,30,26,0.85)"); tip = pts[pts.length - 1]; }
    if (!tip) tip = SK[0][0]; const px = tip[0], py = tip[1]; // the pencil follows the stroke (Julie's hand holds it from below)
    c.save(); c.translate(px, py); c.rotate(-0.75); c.strokeStyle = "#141110"; c.lineWidth = 3;
    c.fillStyle = "#3a3a3a"; fillP(c, [[0, 0], [10, 22], [-10, 22]]); c.fillStyle = "#e3c29a"; fillP(c, [[-10, 22], [10, 22], [16, 52], [-16, 52]]); c.stroke();
    c.fillStyle = "#e8c25a"; c.fillRect(-16, 52, 32, 230); c.strokeRect(-16, 52, 32, 230); c.fillStyle = "#c46a6a"; c.fillRect(-16, 282, 32, 30); c.strokeRect(-16, 282, 32, 30);
    c.fillStyle = "#e3b892"; c.beginPath(); c.roundRect(-70, 90, 120, 160, 50); c.fill(); c.stroke(); c.beginPath(); c.roundRect(-10, 70, 70, 46, 22); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-60, 140); c.lineTo(-10, 140); c.moveTo(-62, 180); c.lineTo(-12, 180); c.moveTo(-60, 216); c.lineTo(-14, 214); c.stroke(); c.restore();
  },
  cam: push(1.0, 1.1, 540, 960, 520, 980, 4),
};

// ======================================================================= DINER (backstory: Julie, "convinced that she deserved better than a life in Ormond")
const diner: SceneDef = {
  spec: { key: "diner", focus: [540, 820], seed: 6,
    regs: { 1: { lit: "#2f3844", shade: "#12161b", tone: flat(0.1) }, 2: { lit: "#9aa4ad", shade: "#3f474f", cut: 0.4, tone: lin(0, 400, 0, 1300, 0.38, 0.22), flow: 0 }, 3: { lit: "#f2c56a", shade: "#b07a2c", cut: 0.62, tone: rad(540, 860, 420, 0.95, 0.68) },
      4: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 5: { lit: "#e2e8ee", shade: "#8b97a2", tone: lin(0, 1250, 0, 1920, 0.4, 0.82) }, 6: { lit: "#b8433a", shade: "#5e1d18", cut: 0.5, tone: flat(0.55) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(40, 380, 1000, 900); g.fillStyle = R(3); g.fillRect(120, 620, 840, 440);
      g.fillStyle = R(6); g.fillRect(40, 1040, 1000, 40);
      g.fillStyle = R(4); // two in a booth: Frank, hood up, left; Julie, hair down, right
      g.beginPath(); g.ellipse(360, 830, 62, 72, 0, 0, TAU); g.fill(); fillP(g, [[250, 1060], [270, 920], [320, 890], [400, 890], [450, 920], [470, 1060]]);
      g.beginPath(); g.ellipse(720, 840, 50, 60, 0, 0, TAU); g.fill(); fillP(g, [[660, 820], [650, 960], [620, 1060], [820, 1060], [790, 960], [780, 820]]);
      fillP(g, [[500, 980], [580, 980], [580, 1000], [500, 1000]]); g.fillRect(120, 1040, 840, 20);
      g.fillStyle = R(5); g.fillRect(0, 1270, 1080, 700); },
    over: (c) => { c.strokeStyle = "#141110"; c.lineWidth = 10; c.strokeRect(120, 620, 840, 440); c.beginPath(); c.moveTo(540, 620); c.lineTo(540, 1060); c.stroke();
      c.fillStyle = "rgba(255,240,210,0.9)"; c.beginPath(); c.ellipse(522, 970, 18, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(560, 972, 18, 10, 0, 0, TAU); c.fill(); } },
  live: (c, t, f) => { c.save(); c.font = SANS(130); c.textAlign = "center"; c.lineWidth = 6; c.shadowColor = "rgba(90,200,255,0.9)"; c.shadowBlur = 36; c.strokeStyle = "rgba(170,230,255,1)"; c.strokeText("DINER", 540, 540); c.restore();
    glow(c, 540, 500, 340, "80,190,255", 0.3, 0.45); c.save(); c.globalAlpha = 0.5; c.fillStyle = "#f2c56a"; for (let i = 0; i < 3; i++) { const y = 940 - ((t * 40 + i * 30) % 90); c.beginPath(); c.ellipse(522 + Math.sin(t * 3 + i) * 6, y, 3, 8, 0, 0, TAU); c.fill(); } c.restore(); snow(c, f, 34, 100, 0.3); },
  cam: push(1.12, 1.02, 540, 860, 540, 900, 5),
};

// ======================================================================= CREW (backstory: "the impulsive Joey, who liked to show off, and the shy, naive Susie, who was Julie's best friend")
const CREW: [Who, number][] = [["frank", 215], ["julie", 425], ["joey", 650], ["susie", 870]];
const crew = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "crew", focus: [540, 760], seed: 7,
    regs: { 1: { lit: "#c9d3dc", shade: "#7e8c99", cut: 0.6, tone: sum(rad(540, 700, 900, 0.92, 0.38), lin(0, 0, 0, 1400, 0, -0.1)), flow: 0 }, 2: { lit: "#e3e9ee", shade: "#9aa6b1", tone: lin(0, 1250, 0, 1920, 0.55, 0.85) },
      3: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1300); g.fillStyle = R(2); g.beginPath(); g.moveTo(0, 1240); g.quadraticCurveTo(540, 1210, 1080, 1240); g.lineTo(1080, 1920); g.lineTo(0, 1920); g.fill();
      [[30, 1250, 900, 1], [1050, 1250, 980, 2], [120, 1230, 520, 3], [980, 1230, 600, 4]].forEach(([x, y, h, s]) => tree(g, R(4), x, y, h, 40 + s));
      CREW.forEach(([w, x]) => figure(g, R, 3, x, 1250, 640, w)); },
    over: (c) => { CREW.forEach(([w, x]) => { const u = 6.4, top = 1250 - 89 * u;
      c.strokeStyle = CLAY; c.lineWidth = 2.6; c.beginPath(); c.ellipse(x, top, 8.6 * u, 10.5 * u, 0, Math.PI * 0.95, Math.PI * 1.55); c.stroke();
      maskOn(c, x, 1250, 640, w);
      if (w === "susie") { c.lineWidth = 3; ["#d0679a", "#e48ab4", "#5fb8b0", "#d0679a"].forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.moveTo(x - 30 + i * 3, top + 20); c.quadraticCurveTo(x - 46 - i * 4, top + 120, x - 40 - i * 5, top + 210); c.stroke(); c.beginPath(); c.moveTo(x + 30 - i * 3, top + 20); c.quadraticCurveTo(x + 46 + i * 4, top + 120, x + 40 + i * 5, top + 210); c.stroke(); });
        c.strokeStyle = "rgba(236,230,217,0.6)"; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x + i * 9, 1250 - 36 * u); c.lineTo(x + i * 10.5, 1250 - 29 * u); c.stroke(); } }
      if (w === "joey") { c.strokeStyle = "rgba(236,230,217,0.7)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 60, 1250 - 78 * u); c.lineTo(x + 70, 1250 - 48 * u); c.stroke(); c.fillStyle = "#1c1c1c"; c.strokeStyle = CLAY; c.beginPath(); c.roundRect(x + 30, 1250 - 56 * u, 54, 40, 6); c.fill(); c.stroke(); }
      if (w === "frank" || w === "julie") { c.strokeStyle = "rgba(236,230,217,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, 1250 - 80 * u); c.lineTo(x, 1250 - 46 * u); c.stroke(); for (let i = 0; i < 9; i++) { c.fillStyle = "rgba(236,230,217,0.75)"; c.fillRect(x - 60 + i * 15, 1250 - 47 * u, 5, 5); } }
    }); } },
  live: (c, t, f) => { const T = (k: string) => sec(ev[k] - start);
    tag(c, "FRANK", 215, 560, t, 0.15, 40, -0.04); tag(c, "JULIE", 425, 560, t, 0.3, 40, 0.03); tag(c, "JOEY", 650, 560, t, T("joey"), 40, -0.03); tag(c, "SUSIE", 870, 560, t, T("susie"), 40, 0.04);
    snow(c, f, 35, 80, 0.2, 0.7); },
  cam: (t) => ({ z: 1.04 + 0.04 * clamp(t / 5), x: 540 + 30 * Math.sin(t * 0.6), y: 900 }),
});

// ======================================================================= LODGE (backstory: "an abandoned lodge up Mount Ormond")
const lodge: SceneDef = {
  spec: { key: "lodge", focus: [560, 900], seed: 8,
    regs: { 1: { lit: "#7f90a2", shade: "#2a333d", tone: rad(300, 300, 900, 0.4, 0.06) }, 2: { lit: "#bcc7d2", shade: "#55626f", cut: 0.4, tone: lin(100, 400, 1000, 900, 0.6, 0.15), flow: -0.5 },
      3: { lit: "#e8eef2", shade: "#97a3ae", tone: lin(0, 1000, 0, 1920, 0.45, 0.85), flow: 0.1 }, 4: { lit: "#8a6247", shade: "#3b281c", cut: 0.38, tone: lin(300, 800, 860, 1200, 0.5, 0.16), flow: 0.0 },
      5: { lit: "#eef2f5", shade: "#9aa6b1", tone: lin(300, 640, 800, 900, 0.88, 0.5), flow: 0.6 }, 6: { lit: "#f0b85a", shade: "#9a6420", cut: 0.55, tone: flat(0.8) }, 7: { lit: "#333", shade: "#111", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1100); g.fillStyle = R(2); fillP(g, [[-40, 900], [380, 360], [520, 240], [640, 330], [1120, 760], [1120, 1000], [-40, 1000]]);
      g.fillStyle = R(3); g.beginPath(); g.moveTo(0, 1000); g.quadraticCurveTo(500, 900, 1080, 1060); g.lineTo(1080, 1920); g.lineTo(0, 1920); g.fill();
      g.fillStyle = R(4); fillP(g, [[300, 1220], [300, 900], [560, 660], [820, 900], [820, 1220]]); g.fillStyle = R(5); fillP(g, [[250, 930], [560, 610], [870, 930], [840, 960], [560, 680], [280, 960]]);
      g.fillStyle = R(6); g.fillRect(380, 960, 110, 120); g.fillRect(630, 960, 110, 120); g.fillRect(520, 800, 80, 80);
      g.fillStyle = R(7); g.fillRect(510, 1060, 100, 160); [[80, 1120, 700, 1], [200, 1100, 420, 2], [960, 1160, 760, 3], [880, 1120, 480, 4], [1050, 1170, 560, 5]].forEach(([x, y, h, s]) => tree(g, R(7), x, y, h, 60 + s)); },
    over: (c) => { c.strokeStyle = "#1a120c"; c.lineWidth = 6; [[380, 960], [630, 960]].forEach(([x, y]) => { c.strokeRect(x, y, 110, 120); c.beginPath(); c.moveTo(x + 55, y); c.lineTo(x + 55, y + 120); c.moveTo(x, y + 60); c.lineTo(x + 110, y + 60); c.stroke(); });
      c.strokeStyle = "rgba(20,14,10,0.6)"; c.lineWidth = 2; for (let y = 930; y < 1220; y += 26) { c.beginPath(); c.moveTo(300, y); c.lineTo(820, y); c.stroke(); }
      c.strokeStyle = "#1a120c"; c.lineWidth = 4; c.beginPath(); c.moveTo(400, 1180); c.lineTo(460, 1120); c.moveTo(700, 1140); c.lineTo(760, 1190); c.stroke(); } },
  live: (c, t, f) => { const fl = 0.75 + 0.25 * Math.sin(f * 0.7) * Math.sin(f * 0.31); glow(c, 435, 1020, 160, "255,190,90", 0.4 * fl); glow(c, 685, 1020, 160, "255,190,90", 0.4 * fl); snow(c, f, 36, 120, 0.35); },
  cam: push(1.0, 1.16, 540, 960, 560, 960, 3.2),
};

// ======================================================================= WALL (Tome 3, Memories 475-477: stolen stop signs and car emblems on the cabin walls, Frank's snow globe)
const wall: SceneDef = {
  spec: { key: "wall", focus: [540, 820], seed: 9,
    regs: { 1: { lit: "#8a6247", shade: "#3b281c", cut: 0.4, tone: rad(500, 820, 900, 0.55, 0.12), flow: Math.PI / 2 }, 2: { lit: "#d8342a", shade: "#7a1712", cut: 0.45, tone: lin(200, 500, 700, 1000, 0.75, 0.3), flow: 0.3 },
      3: { lit: "#c9d0d6", shade: "#6d757c", cut: 0.5, tone: rad(0, 0, 1, 0.7, 0.7), flow: 0.8 }, 4: { lit: "#6b4a33", shade: "#33231a", tone: flat(0.4), flow: 0 }, 5: { lit: "#bfe0ee", shade: "#5a8ea6", cut: 0.55, tone: rad(820, 1060, 90, 0.95, 0.45) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); const oct = (cx: number, cy: number, r: number) => fillP(g, Array.from({ length: 8 }, (_, i) => [cx + Math.cos(Math.PI / 8 + (i * TAU) / 8) * r, cy + Math.sin(Math.PI / 8 + (i * TAU) / 8) * r] as P));
      g.fillStyle = R(2); oct(330, 560, 170); oct(760, 470, 120); oct(250, 1000, 110);
      g.fillStyle = R(3); [[600, 700, 50], [700, 760, 38], [560, 830, 34], [880, 690, 44], [480, 1060, 40], [640, 990, 36], [930, 860, 30], [420, 760, 30]].forEach(([x, y, r]) => { g.beginPath(); g.ellipse(x, y, r * 1.3, r, 0, 0, TAU); g.fill(); });
      g.fillStyle = R(4); g.fillRect(620, 1130, 400, 30); g.fillStyle = R(5); g.beginPath(); g.arc(820, 1060, 72, 0, TAU); g.fill(); g.fillStyle = R(4); g.fillRect(760, 1110, 120, 24); },
    over: (c) => { c.strokeStyle = "rgba(10,8,6,0.75)"; c.lineWidth = 4; for (let x = 0; x < 1080; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke(); }
      c.fillStyle = CLAY; c.textAlign = "center"; c.font = SANS(110); c.fillText("STOP", 330, 598); c.font = SANS(76); c.fillText("STOP", 760, 496); c.font = SANS(70); c.fillText("STOP", 250, 1024);
      c.strokeStyle = CLAY; c.lineWidth = 3; [[330, 560, 150], [760, 470, 105], [250, 1000, 96]].forEach(([x, y, r]) => { c.beginPath(); for (let i = 0; i <= 8; i++) { const a = Math.PI / 8 + (i * TAU) / 8; i ? c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.stroke(); });
      [[600, 700, 50], [700, 760, 38], [560, 830, 34], [880, 690, 44], [480, 1060, 40], [640, 990, 36], [930, 860, 30], [420, 760, 30]].forEach(([x, y, r], i) => { c.strokeStyle = "#1a1a1a"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, y, r * 0.9, r * 0.66, 0, 0, TAU); c.stroke(); if (i % 2) { c.beginPath(); c.moveTo(x - r * 0.6, y); c.lineTo(x + r * 0.6, y); c.moveTo(x, y - r * 0.5); c.lineTo(x, y + r * 0.5); c.stroke(); } });
      c.fillStyle = "#f4f6f8"; for (let i = 0; i < 14; i++) { const a = i * 2.4, d = 20 + (i * 13) % 40; c.beginPath(); c.arc(820 + Math.cos(a) * d, 1070 + Math.sin(a) * d * 0.6, 3, 0, TAU); c.fill(); } } },
  live: (c, t) => { // a flashlight sweeps the trophies
    const x = 300 + 500 * Math.sin(t * 0.9 - 0.6) * 0.5 + 250, y = 760 + 160 * Math.sin(t * 1.3); c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = "rgba(60,50,40,0.55)"; c.fillRect(0, 0, 1080, 1920); c.restore(); glow(c, x, y, 360, "255,230,180", 0.55); },
  cam: push(1.1, 1.0, 560, 760, 540, 820, 3),
};

// ======================================================================= FIRE (Tome 3, Memory 478: they set the Ormond Majestic Theatre on fire in a snowstorm)
const fire: SceneDef = {
  spec: { key: "fire", focus: [540, 900], seed: 10,
    regs: { 1: { lit: "#5a3a34", shade: "#1a1110", tone: lin(0, 200, 0, 1100, 0.08, 0.4) }, 2: { lit: "#a8553a", shade: "#4a2016", cut: 0.4, tone: lin(0, 500, 0, 1250, 0.2, 0.6), flow: 0 },
      3: { lit: "#f0c64a", shade: "#9a6a1a", cut: 0.5, tone: flat(0.7) }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 5: { lit: "#f2c9a0", shade: "#8a5a3a", tone: lin(0, 1250, 0, 1920, 0.8, 0.45) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1300); g.fillStyle = R(2); fillP(g, [[80, 1260], [80, 420], [300, 420], [300, 360], [780, 360], [780, 420], [1000, 420], [1000, 1260]]);
      g.fillStyle = R(3); g.fillRect(150, 660, 780, 170); g.fillStyle = R(4); [[200, 950], [420, 950], [640, 950], [830, 950]].forEach(([x, y]) => g.fillRect(x - 70, y, 140, 310)); fillP(g, [[150, 830], [930, 830], [980, 880], [100, 880]]);
      g.fillStyle = R(5); g.fillRect(0, 1250, 1080, 700); },
    over: (c) => { c.fillStyle = "#3a1a10"; c.textAlign = "center"; c.font = SERIF(120); c.fillText("MAJESTIC", 540, 790); c.strokeStyle = "#3a1a10"; c.lineWidth = 4; for (let x = 170; x < 920; x += 40) { c.beginPath(); c.arc(x, 680, 6, 0, TAU); c.stroke(); c.beginPath(); c.arc(x, 812, 6, 0, TAU); c.stroke(); } } },
  live: (c, t, f) => { glow(c, 540, 1000, 900, "255,120,30", 0.45 + 0.1 * Math.sin(f * 0.9));
    const r = rng(77); c.save(); c.globalCompositeOperation = "lighter";
    for (let layer = 0; layer < 3; layer++) for (let i = 0; i < 22; i++) { const x = 110 + r() * 860, base = 1060 + r() * 200 - layer * 40, h = (260 + r() * 360) * (1 - layer * 0.25), ph = r() * 6, w = (40 + r() * 46) * (1 - layer * 0.2);
      const k1 = Math.sin(f * 0.31 + ph), k2 = Math.sin(f * 0.53 + ph * 1.7), hh = h * (0.82 + 0.18 * k1), tipx = x + k2 * 34;
      const g = c.createLinearGradient(0, base, 0, base - hh); const cols = [["255,60,20", "255,140,30"], ["255,140,30", "255,210,90"], ["255,210,90", "255,250,200"]][layer];
      g.addColorStop(0, `rgba(${cols[0]},0.0)`); g.addColorStop(0.15, `rgba(${cols[0]},0.55)`); g.addColorStop(0.6, `rgba(${cols[1]},0.45)`); g.addColorStop(1, `rgba(${cols[1]},0)`); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - w, base); c.bezierCurveTo(x - w * 1.1, base - hh * 0.45, tipx - w * 0.5 + k1 * 16, base - hh * 0.7, tipx, base - hh); c.bezierCurveTo(tipx + w * 0.4 - k1 * 16, base - hh * 0.7, x + w * 1.1, base - hh * 0.45, x + w, base); c.closePath(); c.fill(); }
    c.restore(); c.fillStyle = "rgba(30,14,10,0.35)"; for (let i = 0; i < 6; i++) { const y = 600 - ((f * 1.5 + i * 160) % 700), x = 300 + i * 90 + Math.sin(f * 0.02 + i) * 60; c.beginPath(); c.ellipse(x, y, 160, 70, 0, 0, TAU); c.fill(); }
    c.fillStyle = "rgba(255,200,110,0.9)"; for (let i = 0; i < 40; i++) { const x0 = r() * 1080, sp = 2 + r() * 4, y = 1200 - ((f * sp + r() * 1200) % 1200); c.fillRect(x0 + Math.sin(f * 0.1 + i) * 20, y, 3, 3); }
    snow(c, f, 37, 140, 1.4, 0.8); },
  cam: (t) => ({ z: 1.08 + 0.01 * Math.sin(t * 20), x: 540 + 4 * Math.sin(t * 17), y: 900 + 4 * Math.cos(t * 13) }),
};

// ======================================================================= MASKS (backstory: "Nothing was off-limits when they put their masks on")
const MASKS: [Who, number, number][] = [["frank", 300, 760], ["julie", 760, 720], ["joey", 330, 1170], ["susie", 770, 1150]];
const masks: SceneDef = {
  spec: { key: "masks", focus: [540, 940], seed: 11,
    regs: { 1: { lit: "#8a6247", shade: "#3b281c", cut: 0.42, tone: rad(540, 900, 900, 0.62, 0.08), flow: 0.12 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); },
    over: (c) => { c.strokeStyle = "rgba(10,8,6,0.6)"; c.lineWidth = 3; for (let y = 120; y < 1920; y += 150) { c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y + 18); c.stroke(); }
      MASKS.forEach(([w, x, y]) => { c.save(); c.fillStyle = "rgba(0,0,0,0.45)"; c.beginPath(); c.ellipse(x + 18, y + 26, 150, 196, 0, 0, TAU); c.fill(); c.restore(); maskOn(c, x, y + 88 * 26, 2600, w);
        c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 10; c.beginPath(); c.ellipse(x, y, 140, 190, 0, Math.PI * 0.1, Math.PI * 0.6); c.stroke(); }); } },
  live: (c, t, f) => { glow(c, 540, 860, 700, "255,220,170", 0.18 + 0.03 * Math.sin(f * 0.5)); },
  cam: (t) => ({ z: 1.02 + 0.06 * clamp(t / 2.4), x: 540, y: 960 }),
};

// ======================================================================= NAME (Tome 3, Memory 480: Julie names the gang The Legion)
const name: SceneDef = {
  spec: { key: "name", focus: [540, 760], seed: 12,
    regs: { 1: { lit: "#8a6247", shade: "#3b281c", cut: 0.4, tone: rad(540, 800, 800, 0.5, 0.1), flow: Math.PI / 2 }, 2: { lit: "#b8b2a6", shade: "#5e5a52", cut: 0.5, tone: flat(0.6), flow: Math.PI / 2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(760, 1080, 150, 170); },
    over: (c) => { c.strokeStyle = "rgba(10,8,6,0.75)"; c.lineWidth = 4; for (let x = 0; x < 1080; x += 120) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke(); } c.fillStyle = "#b3121a"; c.fillRect(760, 1080, 150, 20); } },
  live: (c, t) => { // red paint, letter by letter, then the drips run
    const u = clamp(t / 1.6); c.save(); c.beginPath(); c.rect(0, 0, 160 + 820 * u, 1920); c.clip(); c.fillStyle = "#b3121a"; c.textAlign = "center"; c.font = SERIF(120); c.save(); c.translate(540, 640); c.rotate(-0.05); c.fillText("THE", 0, 0); c.font = SERIF(200); c.fillText("LEGION", 0, 210); c.restore(); c.restore();
    const r = rng(5); for (let i = 0; i < 16; i++) { const x = 170 + r() * 760, y0 = 790 - (x - 540) * 0.05, td = 0.2 + ((x - 160) / 820) * 1.6, l = 30 + r() * 220; const d = clamp((t - td) / 1.2) * l; if (d <= 0) continue; c.strokeStyle = "#b3121a"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y0 + d); c.stroke(); c.fillStyle = "#b3121a"; c.beginPath(); c.arc(x, y0 + d, 5, 0, TAU); c.fill(); } },
  cam: push(1.12, 1.04, 520, 780, 540, 820, 2.4),
};

// ======================================================================= STORE (Tome 3, Memory 480: fired from the hardware store over a chocolate bar)
const storeSpec = (key: string, people: boolean): Spec => ({ key, focus: [540, 900], seed: people ? 14 : 13,
  regs: { 1: { lit: "#2f3844", shade: "#12161b", tone: flat(0.1) }, 2: { lit: "#8e969e", shade: "#3c4249", cut: 0.4, tone: rad(160, 380, 1100, 0.6, 0.15), flow: 0 }, 3: { lit: "#3a4a56", shade: "#18222a", cut: 0.4, tone: flat(0.3), flow: 0.6 },
    4: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 5: { lit: "#e2e8ee", shade: "#8b97a2", tone: lin(0, 1250, 0, 1920, 0.45, 0.82) }, 6: { lit: "#d8b04a", shade: "#7a5a1a", cut: 0.5, tone: flat(0.65) } },
  paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(40, 420, 1000, 860); g.fillStyle = R(6); g.fillRect(80, 470, 920, 150);
    g.fillStyle = R(3); g.fillRect(110, 700, 480, 400); g.fillRect(660, 700, 300, 560); g.fillStyle = R(5); g.fillRect(0, 1260, 1080, 700);
    g.fillStyle = R(4); g.fillRect(1010, 300, 16, 980); fillP(g, [[1018, 300], [860, 300], [860, 320], [1018, 320]]);
    if (people) { figure(g, R, 4, 700, 1262, 430, "frank"); figure(g, R, 4, 820, 1268, 440, "joey"); figure(g, R, 4, 930, 1264, 400, "susie"); figure(g, R, 4, 590, 1266, 410, "julie"); } },
  over: (c) => { c.fillStyle = "#2a1c08"; c.textAlign = "center"; c.font = SANS(104); c.fillText("HARDWARE", 540, 582); c.strokeStyle = "#141110"; c.lineWidth = 8; c.strokeRect(110, 700, 480, 400); c.strokeRect(660, 700, 300, 560);
    c.fillStyle = "#f3e7b8"; c.fillRect(730, 760, 160, 64); c.fillStyle = "#b3121a"; c.font = SANS(40); c.fillText("CLOSED", 810, 806);
    c.strokeStyle = "rgba(236,230,217,0.35)"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(140 + i * 80, 720); c.lineTo(110 + i * 80, 1090); c.stroke(); } } });
const store: SceneDef = { spec: storeSpec("store", false),
  live: (c, t, f) => { const fl = (Math.floor(f / 2) * 131) % 17 === 0 ? 0.2 : 1; glow(c, 900, 330, 260, "255,236,190", 0.5 * fl); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(255,236,190,${0.08 * fl})`; fillP(c, [[880, 330], [940, 330], [1080, 1300], [600, 1300]]); c.restore(); snow(c, f, 38, 110, 0.3); },
  cam: push(1.02, 1.1, 540, 860, 560, 880, 3) };
const choc: SceneDef = {
  spec: { key: "choc", focus: [540, 900], seed: 15,
    regs: { 1: { lit: "#7a8a96", shade: "#2c343b", cut: 0.4, tone: rad(540, 900, 900, 0.5, 0.1), flow: 0.7 }, 2: { lit: "#c4372c", shade: "#5e1610", cut: 0.45, tone: lin(300, 500, 800, 1300, 0.75, 0.25), flow: -0.7 },
      3: { lit: "#6b3d22", shade: "#2e180c", cut: 0.4, tone: lin(300, 500, 800, 1300, 0.55, 0.2), flow: -0.7 }, 4: { lit: "#e6e2d8", shade: "#8a867e", cut: 0.6, tone: flat(0.85), flow: 0.8 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(540, 900); g.rotate(-0.5); g.fillStyle = R(3); g.fillRect(-380, -150, 300, 300); g.fillStyle = R(4); fillP(g, [[-80, -160], [-40, -130], [-70, -60], [-30, 0], [-60, 80], [-30, 160], [-80, 160]]); g.fillStyle = R(2); g.fillRect(-60, -160, 440, 320); g.restore(); },
    over: (c) => { c.save(); c.translate(540, 900); c.rotate(-0.5); c.strokeStyle = "#1a0c06"; c.lineWidth = 6; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-380 + i * 100, -150); c.lineTo(-380 + i * 100, 150); c.stroke(); } c.beginPath(); c.moveTo(-380, 0); c.lineTo(-90, 0); c.stroke();
      c.fillStyle = "#f3e7b8"; c.textAlign = "center"; c.font = SERIF(84); c.fillText("CHOCO", 160, 30); c.restore(); } },
  live: (c, t) => { tag(c, "ACCUSÉ DE VOL", 540, 520, t, 0.15, 52, -0.05); },
  cam: (t) => ({ z: 1.0 + 0.1 * ease(clamp(t / 2.5)), x: 540, y: 900 }),
};
const breakin: SceneDef = { spec: storeSpec("breakin", true),
  live: (c, t, f) => { [[640, 1000, 0.6], [520, 900, 1.3]].forEach(([x, y, ph], i) => { const a = -0.4 + 0.25 * Math.sin(t * 1.7 + ph); c.save(); c.globalCompositeOperation = "lighter"; c.translate(x, y); c.rotate(a + Math.PI); const g = c.createLinearGradient(0, 0, 520, 0); g.addColorStop(0, "rgba(255,240,200,0.5)"); g.addColorStop(1, "rgba(255,240,200,0)"); c.fillStyle = g; fillP(c, [[0, -8], [520, -110], [520, 110], [0, 8]]); c.restore(); });
    snow(c, f, 39, 110, 0.3); },
  cam: push(1.15, 1.25, 700, 960, 760, 1000, 2.4) };

// ======================================================================= AISLE (backstory: "a cleaner who was still there grabbed Julie")
const aisle: SceneDef = {
  spec: { key: "aisle", focus: [540, 760], seed: 16,
    regs: { 1: { lit: "#f4efe2", shade: "#c9c0a8", cut: 0.6, tone: rad(540, 760, 120, 1, 0.7) }, 2: { lit: "#5a6a76", shade: "#1e262c", cut: 0.4, tone: (x, y) => 0.42 - 0.3 * clamp(Math.abs(x - 540) / 540) + 0.1 * Math.sin(y * 0.08), flow: (x, y) => Math.atan2(760 - y, 540 - x) },
      3: { lit: "#9aa4ac", shade: "#3a4248", cut: 0.45, tone: lin(0, 760, 0, 1920, 0.7, 0.2), flow: (x, y) => Math.atan2(y - 760, x - 540) }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 5: { lit: "#e2c23a", shade: "#7a6410", cut: 0.5, tone: flat(0.6), flow: Math.PI / 2 },
      6: { lit: "#1e252b", shade: "#0e1215", tone: flat(0.08) }, 7: { lit: "#4a3a52", shade: "#1a1420", cut: 0.4, tone: rad(420, 900, 420, 0.42, 0.05), flow: 1.2 } },
    paint: (g, R) => { g.fillStyle = R(6); g.fillRect(0, 0, 1080, 760); g.fillStyle = R(3); fillP(g, [[480, 760], [600, 760], [1080, 1920], [0, 1920]]); g.fillStyle = R(2); fillP(g, [[0, 0], [480, 640], [480, 760], [0, 1920]]); fillP(g, [[1080, 0], [600, 640], [600, 760], [1080, 1920]]);
      g.fillStyle = R(1); g.fillRect(480, 640, 120, 120);
      g.fillStyle = R(5); fillP(g, [[150, 1600], [330, 1600], [310, 1800], [170, 1800]]);
      g.fillStyle = R(4); g.beginPath(); g.ellipse(700, 520, 70, 84, 0, 0, TAU); g.fill(); fillP(g, [[600, 600], [800, 600], [860, 780], [850, 1060], [820, 1380], [580, 1380], [560, 1060], [570, 780]]);
      figure(g, R, 7, 450, 1360, 700, "julie"); g.fillStyle = R(4); fillP(g, [[600, 660], [480, 760], [420, 800], [430, 840], [500, 820], [640, 730]]); g.fillRect(232, 1300, 10, 300); },
    over: (c) => { for (let i = 0; i < 9; i++) { const t = i / 9, y0 = 30 + t * 610, y1 = 1900 - t * 1140; c.strokeStyle = "rgba(10,10,10,0.8)"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, mix(0, 1920, t * 0.5) * 0 + y0 * 1.2); c.lineTo(480, 640 + t * 120); c.stroke(); c.beginPath(); c.moveTo(1080, y0 * 1.2); c.lineTo(600, 640 + t * 120); c.stroke(); void y1; }
      rim(c, [[392, 1010], [380, 820], [396, 760], [420, 740]], 2.6); rim(c, [[630, 450], [660, 436], [720, 440]], 2.4); rim(c, [[572, 1000], [566, 800], [600, 610]], 2.4);
      c.strokeStyle = "#ece6d9"; c.lineWidth = 3; c.beginPath(); c.ellipse(450, 1360 - 89 * 7, 8.6 * 7, 10.5 * 7, 0, Math.PI * 0.95, Math.PI * 1.6); c.stroke(); } },
  live: (c, t, f) => { const fl = (Math.floor(f / 2) * 97) % 13 === 0 ? 0.3 : 1; glow(c, 540, 700, 220, "255,250,230", 0.35 * fl); },
  cam: push(1.2, 1.06, 560, 980, 560, 1000, 3),
};

// ======================================================================= STAB (backstory: "He rushed to her aid, knife in hand, and without hesitating, planted the blade into the cleaner's back")
const stab = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "stab", focus: [520, 760], seed: 17,
    regs: { 1: { lit: "#6a1c1a", shade: "#230807", cut: 0.4, tone: rad(560, 600, 900, 0.5, 0.04), flow: 0.6 }, 2: { lit: "#666a75", shade: "#2c2e34", cut: 0.4, tone: lin(200, 1200, 600, 1700, 0.45, 0.1), flow: 1.0 },
      3: { lit: "#e7bf9b", shade: "#8a5a3e", cut: 0.5, tone: rad(440, 980, 220, 0.75, 0.3), flow: 0.1 }, 4: { lit: "#b6c4cf", shade: "#5e6c77", cut: 0.5, tone: lin(500, 300, 560, 900, 0.95, 0.5), flow: -1.35 }, 5: { lit: "#333", shade: "#111", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[150, 1920], [300, 1180], [560, 1100], [700, 1200], [560, 1920]]);
      g.fillStyle = R(4); fillP(g, [[452, 900], [480, 380], [520, 300], [528, 420], [510, 900]]); g.fillStyle = R(5); fillP(g, [[400, 900], [580, 890], [586, 930], [404, 940]]);
      g.fillStyle = R(3); g.beginPath(); g.roundRect(330, 930, 260, 220, 60); g.fill(); },
    over: (c) => { c.strokeStyle = "#1a1110"; c.lineWidth = 4; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(350, 930 + i * 52); c.lineTo(560, 925 + i * 52); c.stroke(); } c.fillStyle = "#e7bf9b"; fillP(c, [[570, 950], [640, 1000], [610, 1060], [560, 1040]]); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 3; c.beginPath(); c.moveTo(474, 880); c.lineTo(500, 400); c.stroke(); } },
  live: (c, t) => { const tp = sec(ev.plante - start); if (t >= tp) { const u = clamp((t - tp) / 0.3); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(255,30,20,${0.55 * (1 - u)})`; c.fillRect(0, 0, 1080, 1920); c.restore();
      const r = rng(3); c.fillStyle = "#b3121a"; for (let i = 0; i < 46; i++) { const a = -Math.PI * 0.9 + r() * Math.PI * 0.8, d = (60 + r() * 380) * clamp(u * 3), s = 3 + r() * 12; c.beginPath(); c.ellipse(500 + Math.cos(a) * d, 360 + Math.sin(a) * d * 0.7, s, s * 1.3, a, 0, TAU); c.fill(); } } },
  cam: (t) => { const tp = sec(ev.plante - start), j = t >= tp && t < tp + 0.25 ? 12 * Math.sin(t * 90) : 0; return { z: 1.0 + 0.08 * clamp(t / 1.5) + (t >= tp ? 0.1 : 0), x: 540 + j, y: 760 + j * 0.5 }; },
});

// ======================================================================= KNIFE (backstory: Joey, then Julie, then Susie, Frank forcing her hands)
const hand = (c: Ctx, x: number, y: number, s: number, rot: number, skin = "#e7bf9b") => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = skin; c.strokeStyle = "#141110"; c.lineWidth = 5 / s;
  c.beginPath(); c.roundRect(-70, -60, 140, 120, 40); c.fill(); c.stroke(); for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(-60, -60 + i * 30); c.lineTo(50, -60 + i * 30); c.stroke(); } c.beginPath(); c.moveTo(-70, 60); c.lineTo(-90, 200); c.lineTo(80, 200); c.lineTo(70, 60); c.fill(); c.stroke(); c.restore(); };
const knifeDraw = (c: Ctx, x: number, y: number, rot: number) => { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = "#1a1a1a"; c.fillRect(-14, -20, 28, 150); c.fillRect(-46, -26, 92, 14); c.fillStyle = "#b6c4cf"; fillP(c, [[-14, -26], [-20, -300], [0, -360], [14, -26]]); c.fillStyle = "#b3121a"; fillP(c, [[-15, -60], [-19, -260], [-5, -300], [13, -180], [10, -60]]); c.restore(); };
const knife = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "knife", focus: [540, 960], seed: 18,
    regs: { 1: { lit: "#5a6670", shade: "#1c2227", cut: 0.4, tone: rad(540, 960, 900, 0.45, 0.06), flow: (x, y) => (Math.floor(x / 160) + Math.floor(y / 160)) % 2 ? 0 : Math.PI / 2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); },
    over: (c) => { c.strokeStyle = "rgba(10,10,10,0.7)"; c.lineWidth = 4; for (let x = 0; x <= 1080; x += 160) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 1920); c.stroke(); } for (let y = 0; y <= 1920; y += 160) { c.beginPath(); c.moveTo(0, y); c.lineTo(1080, y); c.stroke(); }
      c.fillStyle = "#7a0c10"; c.beginPath(); c.ellipse(560, 1500, 300, 90, 0.05, 0, TAU); c.fill(); } },
  live: (c, t) => { const tj = sec(ev.k_joey - start), tu = sec(ev.k_julie - start), ts = sec(ev.k_susie - start);
    // the knife travels from hand to hand: Frank's (left), Joey's, Julie's, then Susie's with Frank's over them
    const keys: [number, number, number, number][] = [[0, 260, 1000, -0.3], [tj, 540, 900, 0.1], [tu, 800, 1000, 0.35], [ts, 540, 1040, 0]];
    let k = 0; while (k + 1 < keys.length && t >= keys[k + 1][0]) k++; const a = keys[k], b = keys[Math.min(k + 1, keys.length - 1)], mv = k + 1 < keys.length ? clamp((t - (b[0] - 0.35)) / 0.35) : 0, e = ease(mv);
    const x = mix(a[1], b[1], e) + 14 * Math.sin(t * 2.3), y = mix(a[2], b[2], e) - Math.sin(e * Math.PI) * 120 + 18 * Math.sin(t * 3.1), rot = mix(a[3], b[3], e), shake = t >= ts ? 6 * Math.sin(t * 70) : 0;
    knifeDraw(c, x + shake, y - 40, rot); hand(c, x + shake, y, 1, rot);
    if (t >= ts) hand(c, x + 30 + shake, y + 50, 1.15, rot + 0.2, "#d9ad88");
    tag(c, "JOEY", 300, 540, t, tj, 52, -0.05); tag(c, "JULIE", 540, 450, t, tu, 52, 0.04); tag(c, "SUSIE", 780, 540, t, ts, 52, -0.03); },
  cam: (t) => ({ z: 1.0 + 0.05 * clamp(t / 6), x: 540, y: 960 }),
});

// ======================================================================= DIG (backstory: "stashed the body in the trunk of Joey's car, and drove up Mount Ormond ... digging in the muddy snow")
const dig: SceneDef = {
  spec: { key: "dig", focus: [540, 1000], seed: 19,
    regs: { 1: { lit: "#6f8296", shade: "#202932", tone: rad(820, 300, 900, 0.36, 0.04) }, 2: { lit: "#e3e9ee", shade: "#8e9aa6", cut: 0.5, tone: lin(0, 900, 0, 1920, 0.4, 0.8), flow: 0.1 }, 3: { lit: "#333", shade: "#111", tone: flat(0), ink: true },
      4: { lit: "#6b5a4a", shade: "#2c241c", cut: 0.4, tone: flat(0.35), flow: 0.3 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1100); g.fillStyle = R(2); g.beginPath(); g.moveTo(0, 980); g.quadraticCurveTo(600, 900, 1080, 1000); g.lineTo(1080, 1920); g.lineTo(0, 1920); g.fill();
      g.fillStyle = R(4); g.beginPath(); g.ellipse(560, 1260, 260, 60, 0, 0, TAU); g.fill();
      g.fillStyle = R(3); [[60, 1000, 800, 1], [180, 980, 520, 2], [1000, 1020, 900, 3], [900, 990, 560, 4]].forEach(([x, y, h, s]) => tree(g, R(3), x, y, h, 80 + s));
      g.beginPath(); g.roundRect(600, 980, 420, 150, 30); g.fill(); g.beginPath(); g.roundRect(660, 900, 280, 110, 30); g.fill(); fillP(g, [[600, 1000], [560, 860], [640, 850], [660, 990]]);
      [["frank", 380, 1250], ["joey", 520, 1230], ["julie", 680, 1260], ["susie", 300, 1270]].forEach(([w, x, y]) => figure(g, R, 3, x as number, y as number, 400, w as Who)); },
    over: (c) => { c.fillStyle = "rgba(236,230,217,0.9)"; c.beginPath(); c.ellipse(820, 300, 44, 44, 0, 0, TAU); c.fill(); rim(c, [[606, 990], [700, 980], [1010, 990]], 2.4); } },
  live: (c, t, f) => { glow(c, 1000, 1080, 90, "255,30,20", 0.7); glow(c, 620, 1090, 70, "255,30,20", 0.6);
    const r = rng(8); [[380, 1250], [520, 1230], [680, 1260], [300, 1270]].forEach(([x, y], i) => { const ph = (t * 1.6 + i * 0.37) % 1, a = -0.5 + Math.sin(ph * TAU) * 0.6; c.strokeStyle = "#141110"; c.lineWidth = 7; c.beginPath(); c.moveTo(x + 20, y - 230); c.lineTo(x + 20 + Math.cos(a + 1.2) * 200, y - 230 + Math.sin(a + 1.2) * 200); c.stroke(); c.strokeStyle = CLAY; c.lineWidth = 2; c.stroke();
      if (ph > 0.55 && ph < 0.85) { const u = (ph - 0.55) / 0.3; for (let j = 0; j < 4; j++) { c.fillStyle = "rgba(236,230,217,0.9)"; c.beginPath(); c.arc(x + 60 + u * 120 + r() * 30, y - 40 - Math.sin(u * Math.PI) * 120 + r() * 20, 5 + r() * 5, 0, TAU); c.fill(); } } });
    snow(c, f, 40, 100, 0.3); },
  cam: push(1.12, 1.02, 640, 1080, 560, 1020, 5),
};

// ======================================================================= FOG (backstory: "Frank spotted something moving through the woods. He grabbed his knife ... The Fog thickened around Frank")
const fogSpec: Spec = { key: "fog", focus: [540, 900], seed: 20,
  regs: { 1: { lit: "#c9d3dc", shade: "#7e8c99", cut: 0.55, tone: rad(540, 820, 800, 0.95, 0.35), flow: 0 }, 2: { lit: "#e3e9ee", shade: "#9aa6b1", tone: lin(0, 1100, 0, 1920, 0.6, 0.85), flow: 0.05 }, 3: { lit: "#333", shade: "#111", tone: flat(0), ink: true }, 4: { lit: "#56606a", shade: "#2a3036", cut: 0.4, tone: flat(0.42), flow: Math.PI / 2 } },
  paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1150); g.fillStyle = R(2); g.fillRect(0, 1100, 1080, 900);
    [[300, 1110, 520, 1], [760, 1110, 560, 2], [460, 1100, 300, 3], [640, 1100, 330, 4]].forEach(([x, y, h, s]) => tree(g, R(4), x, y, h, 100 + s));
    [[40, 1300, 1500, 5], [190, 1200, 1100, 6], [1040, 1300, 1600, 7], [900, 1220, 1100, 8]].forEach(([x, y, h, s]) => tree(g, R(3), x, y, h, 100 + s)); } };
const fog: SceneDef = { spec: fogSpec,
  live: (c, t, f) => { const u = clamp(t / 6), s = mix(1, 0.42, ease(u)), x = 540 + 30 * Math.sin(t * 0.8), y = mix(1700, 1180, ease(u));
    if (t > 2.2 && t < 3.6) { const v = (t - 2.2) / 1.4; c.fillStyle = "rgba(20,22,26,0.7)"; c.beginPath(); c.ellipse(mix(380, 700, v), 980, 30, 150, 0, 0, TAU); c.fill(); }
    const step = Math.sin(t * 7) * 6 * s; c.save(); figure(c, () => INK, 0, x, y + Math.abs(step) * 0.5, 820 * s, "frank", true); c.restore();
    c.strokeStyle = CLAY; c.lineWidth = 2.4 * s + 0.6; c.beginPath(); c.ellipse(x, y - 89 * 8.2 * s, 8.6 * 8.2 * s, 10.5 * 8.2 * s, 0, Math.PI * 0.95, Math.PI * 1.5); c.stroke();
    c.fillStyle = "#b6c4cf"; fillP(c, [[x + 120 * s, y - 440 * s], [x + 130 * s, y - 440 * s], [x + 134 * s, y - 300 * s], [x + 125 * s, y - 280 * s]]);
    for (let i = 0; i < 5; i++) { const a = 0.12 + 0.16 * u, yy = 700 + i * 160, dx = ((f * (0.6 + i * 0.2) + i * 300) % 1600) - 300; const g = c.createLinearGradient(0, yy - 120, 0, yy + 120); g.addColorStop(0, "rgba(220,228,235,0)"); g.addColorStop(0.5, `rgba(220,228,235,${a})`); g.addColorStop(1, "rgba(220,228,235,0)"); c.fillStyle = g; c.fillRect(dx - 900, yy - 120, 2200, 240); }
    c.fillStyle = `rgba(220,228,235,${0.4 * ease(clamp((t - 3.5) / 2.5))})`; c.fillRect(0, 0, 1080, 1920); },
  cam: push(1.04, 1.12, 540, 1100, 540, 1000, 6) };

// ======================================================================= TRACKS (backstory: "Julie spotted his muddy footsteps in the snow and the three of them followed the trail")
const tracks: SceneDef = {
  spec: { key: "tracks", focus: [540, 1400], seed: 21,
    regs: { 1: { lit: "#d4dde5", shade: "#8996a2", cut: 0.6, tone: rad(540, 760, 600, 0.98, 0.5), flow: 0 }, 2: { lit: "#e8eef2", shade: "#9aa6b1", cut: 0.55, tone: lin(0, 800, 0, 1920, 0.62, 0.9), flow: (x, y) => Math.atan2(y - 780, x - 540) * 0.2 },
      3: { lit: "#4a3a2c", shade: "#1e1812", tone: flat(0.2), flow: 0 }, 4: { lit: "#56606a", shade: "#2a3036", cut: 0.4, tone: flat(0.48), flow: Math.PI / 2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 820); g.fillStyle = R(2); g.fillRect(0, 780, 1080, 1200); [[200, 800, 360, 1], [880, 800, 380, 2], [60, 820, 620, 3], [1020, 820, 640, 4]].forEach(([x, y, h, s]) => tree(g, R(4), x, y, h, 120 + s));
      g.fillStyle = R(3); for (let i = 0; i < 26; i++) { const t = Math.pow(0.9, i), y = 790 + 1150 * t, x = 540 + Math.sin(i * 0.5) * 60 * t + (i % 2 ? 26 : -26) * t, s = t; g.beginPath(); g.ellipse(x, y, 22 * s + 2, 40 * s + 3, (i % 2 ? 0.1 : -0.1), 0, TAU); g.fill(); } },
    over: (c) => { c.strokeStyle = "rgba(236,230,217,0.7)"; c.lineWidth = 2; for (let i = 0; i < 26; i += 2) { const t = Math.pow(0.9, i), y = 790 + 1150 * t, x = 540 + Math.sin(i * 0.5) * 60 * t - 26 * t; c.beginPath(); c.ellipse(x, y, 22 * t + 4, 40 * t + 5, -0.1, Math.PI * 0.8, Math.PI * 1.4); c.stroke(); } } },
  live: (c, t, f) => { const u = clamp(t / 4); [[0, "julie"], [1, "susie"], [2, "joey"]].forEach(([i, w]) => { const d = clamp(0.3 + 0.55 * u - (i as number) * 0.08), s = mix(0.5, 0.12, d), y = mix(1500, 860, d); figure(c, () => INK, 0, 540 + ((i as number) - 1) * 70 * s * 4 + Math.sin(i as number) * 10, y, 700 * s, w as Who); });
    c.fillStyle = `rgba(214,221,229,${0.25 + 0.4 * u})`; c.fillRect(0, 0, 1080, 900); snow(c, f, 41, 90, 0.2); },
  cam: push(1.0, 1.14, 540, 1120, 540, 980, 4),
};

// ======================================================================= PAPER (backstory: "their parents thought they'd run away with Frank ... a body was found by an abandoned lodge up Mount Ormond")
// (the paper's name is invented for the film: the lore names none)
const paper: SceneDef = {
  spec: { key: "paper", focus: [540, 760], seed: 22,
    regs: { 1: { lit: "#e3e9ee", shade: "#8e9aa6", cut: 0.5, tone: rad(540, 900, 900, 0.8, 0.4), flow: 0.2 }, 2: { lit: "#efe8d6", shade: "#bdb39a", cut: 0.55, tone: lin(200, 300, 900, 1600, 0.95, 0.62), flow: 0.02, grain: 0.05 },
      3: { lit: "#9aa6b1", shade: "#3e4852", cut: 0.5, tone: rad(540, 980, 260, 0.75, 0.2), flow: 0 }, 4: { lit: "#333", shade: "#111", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[110, 260], [990, 300], [960, 1640], [80, 1600]]); g.fillStyle = R(3); g.fillRect(200, 820, 680, 400);
      g.fillStyle = R(4); fillP(g, [[380, 1150], [380, 1020], [540, 900], [700, 1020], [700, 1150]]); [[260, 1210, 300, 1], [820, 1210, 340, 2]].forEach(([x, y, h, s]) => tree(g, R(4), x, y, h, 140 + s)); },
    over: (c) => { c.save(); c.translate(540, 950); c.rotate(0.012); c.translate(-540, -950); c.fillStyle = "#141110"; c.textAlign = "center"; c.font = SERIF(64); c.fillText("ORMOND GAZETTE", 540, 360); c.fillRect(150, 384, 800, 5);
      c.font = SANS(118); c.fillText("4 ADOS", 540, 520); c.fillText("DISPARUS", 540, 640); c.font = SANS(38); c.fillStyle = "#b3121a"; c.fillText("UN CORPS RETROUVÉ PRÈS DU CHALET", 540, 730); c.fillStyle = "#141110"; c.font = SANS(34); c.fillText("ABANDONNÉ DU MONT ORMOND", 540, 776);
      c.strokeStyle = "#141110"; c.lineWidth = 4; c.strokeRect(200, 820, 680, 400); c.fillStyle = "rgba(20,17,16,0.5)"; for (let col = 0; col < 3; col++) for (let i = 0; i < 12; i++) c.fillRect(170 + col * 260, 1260 + i * 26, 220 - ((i * 37 + col * 11) % 60), 9); c.restore(); } },
  live: (c, t, f) => { snow(c, f, 42, 120, 0.3); },
  cam: (t) => ({ z: 1.16 - 0.1 * ease(clamp(t / 5)), x: 540, y: 820 + 60 * ease(clamp(t / 5)) }),
};

// ======================================================================= ENTITY (DBD premise: the Entity takes those who wander into its Fog)
const entity: SceneDef = {
  spec: { key: "entity", focus: [540, 1200], seed: 23,
    regs: { 1: { lit: "#b0545a", shade: "#3a1a1e", cut: 0.4, tone: rad(540, 900, 1100, 0.78, 0.22), flow: 0 }, 2: { lit: "#c9b0b0", shade: "#5a4648", tone: lin(0, 1300, 0, 1920, 0.4, 0.7), flow: 0.05 }, 3: { lit: "#333", shade: "#111", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1340); g.fillStyle = R(2); g.fillRect(0, 1300, 1080, 700); [["frank", 380], ["julie", 490], ["joey", 600], ["susie", 710]].forEach(([w, x]) => figure(g, R, 3, x as number, 1330, 300, w as Who)); } },
  live: (c, t, f) => { // the Entity's legs come down out of the dark: long, jointed, spined
    const u = ease(clamp(t / 2.2)); [[-1, 0], [1, 0.2], [-1, 0.5], [1, 0.7], [-1, 0.9], [1, 1.1]].forEach(([sd, d], i) => { const reach = u * clamp(1.4 - d * 0.6), x0 = 540 + sd * (620 - i * 40), y0 = -100 + i * 60, kx = 540 + sd * (380 - i * 30), ky = 400 + i * 90, tx = 540 + sd * (120 + i * 26), ty = 820 + i * 70;
      const jx = mix(x0, kx, clamp(reach * 1.6)), jy = mix(y0, ky, clamp(reach * 1.6)), ex = mix(jx, tx, clamp(reach * 1.6 - 0.6)), ey = mix(jy, ty, clamp(reach * 1.6 - 0.6));
      c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,70,60,0.8)"; c.lineWidth = 50 - i * 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(jx, jy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = "#060404"; c.lineWidth = 42 - i * 4; c.stroke();
      for (let k = 1; k < 6; k++) { const px = mix(x0, jx, k / 6), py = mix(y0, jy, k / 6); c.strokeStyle = "#060404"; c.lineWidth = 8; c.beginPath(); c.moveTo(px, py); c.lineTo(px + sd * 40, py - 46); c.stroke(); } });
    glow(c, 540, 1150, 600, "255,40,40", 0.2 + 0.08 * Math.sin(f * 0.4)); },
  cam: (t) => ({ z: 1.0 + 0.08 * clamp(t / 2.4), x: 540, y: 1000 }),
};

export const scenes = (ev: Record<string, number>, starts: Record<string, number>): Record<string, SceneDef> => ({
  road, sign, bar, sketch, diner, crew: crew(ev, starts.crew), lodge, wall, fire, masks, name, store, choc, breakin, aisle, stab: stab(ev, starts.stab), knife: knife(ev, starts.knife), dig, fog, tracks, paper, entity,
});
