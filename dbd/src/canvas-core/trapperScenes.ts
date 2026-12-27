// THE TRAPPER (Evan MacMillan) · episode 4 scenes, in the series hand (scratchKit: coloured scratchboard).
// Lore sources (see voice/trapper_script.py, line by line): official bio, Tome 1 "Blood, Brass and Grit"
// (Memories 1235-1244), Tome 23 "Cradle and Grave" (Memories 6079-6083).
// Before the mask, Evan has no official art: he is drawn as a big young man in a grey work shirt and dark
// trousers, named by tags. Archie MacMillan, the miners and the uncle have no official art either: Archie
// is an older man in a charcoal suit with grey hair; the miners wear dusty blue shirts and soot. The mask,
// the cleaver, the bear trap and the hooks follow The Trapper's DBD design (trapperLook.ts).
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { TAU, clamp, path, lin, rad, flat, type Reg } from "./scratchKit";
import { SANS } from "./legionLooks";
import { tag, type SceneDef } from "./legionScenes";
import { bearTrap, MASK } from "./trapperLook";

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const still = (x: number, y: number, z = 1.06, dz = 0.08, dur = 5, dy = 0): SceneDef["cam"] => (t) => { const u = ease(clamp(t / dur)); return { z: z + dz * u, x, y: y + dy * u }; };
const glow = (c: Ctx, x: number, y: number, r: number, col: string, a: number) => {
  c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.4, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
};
const fog = (c: Ctx, f: number, y0: number, y1: number, a = 0.22, col = "220,224,220") => {
  for (let i = 0; i < 7; i++) { const y = mix(y0, y1, i / 6), x = ((f * (0.8 + i * 0.3) + i * 300) % 1600) - 300; const g = c.createRadialGradient(x, y, 0, x, y, 420); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - 420, y - 420, 840, 840); }
};
const dust = (c: Ctx, f: number, seed: number, n = 30, col = "230,220,200", a = 0.45) => { const r = rng(seed); for (let i = 0; i < n; i++) { const x = (r() * 1180 + f * (0.6 + r())) % 1180 - 50, y = (r() * 1920 + f * (0.3 + r() * 0.8)) % 1920; c.fillStyle = `rgba(${col},${a * (0.4 + r() * 0.6)})`; c.beginPath(); c.arc(x, y, 2 + r() * 4, 0, TAU); c.fill(); } };
const bubble = (c: Ctx, text: string, x: number, y: number, px: number, t: number, t0: number, red = false) => {
  if (t < t0) return; const u = clamp((t - t0) / 0.18), s = 0.6 + 0.4 * u + 0.06 * Math.sin((t - t0) * 30) * (1 - u);
  c.save(); c.translate(x, y); c.scale(s, s); c.font = SANS(px); const w = c.measureText(text).width + px, h = px * 1.6;
  c.fillStyle = red ? "#d8322a" : "#f6f1e6"; c.strokeStyle = "#0b0a09"; c.lineWidth = 6; c.beginPath(); c.ellipse(0, 0, w * 0.62, h * 0.7, 0, 0, TAU); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(-w * 0.2, h * 0.55); c.lineTo(-w * 0.34, h * 1.1); c.lineTo(-w * 0.02, h * 0.62); c.fill();
  c.fillStyle = red ? "#fff" : "#0b0a09"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 0, 2); c.restore();
};
const stamp = (c: Ctx, text: string, x: number, y: number, px: number, f: number, at: number, ang = -0.2, col = "200,30,30") => {
  if (f < at) return; const u = clamp((f - at) / 5), s = 1.8 - 0.8 * u; c.save(); c.translate(x, y); c.rotate(ang); c.scale(s, s); c.globalAlpha = Math.min(1, u * 1.5);
  c.font = SANS(px); const w = c.measureText(text).width + px * 0.8; c.strokeStyle = `rgb(${col})`; c.lineWidth = 8; c.strokeRect(-w / 2, -px * 0.75, w, px * 1.5); c.fillStyle = `rgb(${col})`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, 0, 4); c.restore();
};
const shake = (f: number, at: number, dur = 18, amp = 14) => (f < at || f > at + dur ? 0 : amp * (1 - (f - at) / dur) * Math.sin(f * 2.7));

// ---------------------------------------------------------------- people (feet at x,y; height h): flat shapes painted into a board's regions
type Fig = { x: number; y: number; h: number; shirt: string; pants: string; skin: string; hair: string; arms?: [number, number]; suit?: string; bald?: boolean };
const fig = (g: Ctx, o: Fig) => {
  const u = o.h / 100, X = (d: number) => o.x + d * u, Y = (d: number) => o.y - d * u, [aL, aR] = o.arms ?? [0.1, 0.1];
  g.fillStyle = o.pants; fillP(g, [[X(-10), Y(50)], [X(-1), Y(50)], [X(-1.5), Y(0)], [X(-8), Y(0)]]); fillP(g, [[X(1), Y(50)], [X(10), Y(50)], [X(8), Y(0)], [X(1.5), Y(0)]]);
  g.fillStyle = o.suit ?? o.shirt; fillP(g, [[X(-13), Y(84)], [X(13), Y(84)], [X(10.5), Y(48)], [X(-10.5), Y(48)]]);
  const arm = (sd: number, a: number) => { const sx = X(sd * 12), sy = Y(82), ex = sx + sd * Math.sin(a) * 36 * u, ey = sy + Math.cos(a) * 36 * u;
    g.lineCap = "round"; g.lineWidth = 5.6 * u; g.strokeStyle = o.suit ?? o.shirt; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = o.skin; g.beginPath(); g.arc(ex, ey, 3 * u, 0, TAU); g.fill(); };
  arm(-1, aL); arm(1, aR);
  g.fillStyle = o.skin; g.fillRect(X(-3), Y(88), 6 * u, 5 * u); g.beginPath(); g.ellipse(o.x, Y(93), 6.6 * u, 8 * u, 0, 0, TAU); g.fill();
  if (!o.bald) { g.fillStyle = o.hair; g.beginPath(); g.ellipse(o.x, Y(97.6), 7 * u, 4.4 * u, 0, Math.PI, TAU); g.fill(); }
};
const face = (c: Ctx, x: number, y: number, h: number, mood: "calm" | "shout" | "sad" | "mad" = "calm") => {
  const u = h / 100, ey = y - 93.5 * u; c.fillStyle = "#1a1210";
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 2.6 * u, ey, Math.max(1, 0.8 * u), 0, TAU); c.fill(); }
  c.strokeStyle = "#1a1210"; c.lineWidth = Math.max(1.4, 0.6 * u);
  if (mood === "shout" || mood === "mad") { c.beginPath(); c.moveTo(x - 4.6 * u, ey - 3.4 * u); c.lineTo(x - 1 * u, ey - 1.8 * u); c.moveTo(x + 4.6 * u, ey - 3.4 * u); c.lineTo(x + 1 * u, ey - 1.8 * u); c.stroke(); }
  if (mood === "shout") { c.fillStyle = "#3a0e0c"; c.beginPath(); c.ellipse(x, y - 88 * u, 2.6 * u, 2.2 * u, 0, 0, TAU); c.fill(); }
  else if (mood === "sad") { c.beginPath(); c.arc(x, y - 86.6 * u, 2 * u, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke(); }
  else { c.beginPath(); c.moveTo(x - 1.6 * u, y - 88.5 * u); c.lineTo(x + 1.6 * u, y - 88.5 * u); c.stroke(); }
};
// Archie's grey moustache, a miner's helmet and lamp
const tache = (c: Ctx, x: number, y: number, h: number) => { const u = h / 100; c.fillStyle = "#b8b4ac"; c.beginPath(); c.ellipse(x - 1.6 * u, y - 90 * u, 2.2 * u, 0.9 * u, 0.2, 0, TAU); c.ellipse(x + 1.6 * u, y - 90 * u, 2.2 * u, 0.9 * u, -0.2, 0, TAU); c.fill(); };
const helmet = (c: Ctx, x: number, y: number, h: number, f = 0) => { const u = h / 100; c.fillStyle = "#6a5a3a"; c.beginPath(); c.ellipse(x, y - 98 * u, 8 * u, 4.6 * u, 0, Math.PI, TAU); c.fill(); c.fillRect(x - 9 * u, y - 98.5 * u, 18 * u, 1.4 * u); c.fillStyle = "#ffe8a0"; c.beginPath(); c.arc(x, y - 100 * u, 1.4 * u, 0, TAU); c.fill(); };
// shared figure regions: 20 Evan's grey shirt, 21 dark trousers, 22 skin, 23 dark hair, 24 Archie's charcoal suit, 25 grey hair, 26 miners' blue, 27 sooty skin, 28 brown trousers
const FIG: Record<number, Reg> = {
  20: { lit: "#a8a49a", shade: "#44423c", cut: 0.42, tone: flat(0.7), flow: 1.45, grain: 0.15 },
  21: { lit: "#34302c", shade: "#100e0c", tone: flat(0.3), flow: Math.PI / 2 },
  22: { lit: "#e8c0a0", shade: "#9a6a52", cut: 0.35, tone: flat(0.85), flow: 1.2, grain: 0.05 },
  23: { lit: "#3a2c24", shade: "#120c0a", tone: flat(0.3), flow: 0.5, grain: 0.3 },
  24: { lit: "#4a4a50", shade: "#16161a", tone: flat(0.42), flow: 1.4 },
  25: { lit: "#c8c4bc", shade: "#6a665e", tone: flat(0.7), flow: 0.5, grain: 0.3 },
  26: { lit: "#5a6a7a", shade: "#1e242c", tone: flat(0.5), flow: 1.2, grain: 0.2 },
  27: { lit: "#a88a72", shade: "#4a3a2e", cut: 0.4, tone: flat(0.6), flow: 1.2 },
  28: { lit: "#5a4632", shade: "#1e160e", tone: flat(0.4), flow: Math.PI / 2 },
};
const ink: Reg = { lit: "#111", shade: "#000", tone: flat(0), ink: true };
const evan = (g: Ctx, R: (n: number) => string, x: number, y: number, h: number, arms?: [number, number]) => fig(g, { x, y, h, shirt: R(20), pants: R(21), skin: R(22), hair: R(23), arms });
const archie = (g: Ctx, R: (n: number) => string, x: number, y: number, h: number, arms?: [number, number]) => fig(g, { x, y, h, shirt: R(24), pants: R(21), skin: R(22), hair: R(25), suit: R(24), arms });
const miner = (g: Ctx, R: (n: number) => string, x: number, y: number, h: number, arms?: [number, number]) => fig(g, { x, y, h, shirt: R(26), pants: R(28), skin: R(27), hair: R(23), arms });
const tree = (g: Ctx, x: number, y: number, w: number, h: number, lean = 0) => fillP(g, [[x - w / 2 + lean, y - h], [x + w / 2 + lean, y - h], [x + w * 0.6, y], [x - w * 0.6, y]]);
const nightRegs = (sky: [string, string], a = 0.5): Record<number, Reg> => ({
  1: { lit: sky[0], shade: sky[1], tone: rad(540, 600, 1100, a, 0.05), flow: 0.06 }, 2: { lit: "#2a2624", shade: "#0a0808", tone: lin(0, 0, 0, 1500, 0.32, 0.08), flow: Math.PI / 2, grain: 0.3 },
  3: { lit: "#3a302a", shade: "#100c0a", tone: lin(0, 1250, 0, 1920, 0.36, 0.1), flow: 0.1 }, ...FIG,
});
// the estate: coal tower, mine head with its wheel, sheds
const estate = (g: Ctx, R: (n: number) => string, horizon = 1300) => {
  g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2);
  fillP(g, [[90, horizon], [120, 420], [180, 380], [240, 420], [270, horizon]]); fillP(g, [[60, 440], [300, 420], [300, 470], [60, 490]]);
  fillP(g, [[640, horizon], [700, 700], [900, 700], [960, horizon]]); fillP(g, [[690, 700], [800, 540], [910, 700]]);
  g.beginPath(); g.arc(800, 520, 70, 0, TAU); g.fill(); fillP(g, [[360, horizon], [360, 1020], [560, 960], [560, horizon]]);
  g.fillStyle = R(3); fillP(g, [[0, horizon], [1080, horizon - 30], [1080, 1920], [0, 1920]]);
};
const woods = (g: Ctx, R: (n: number) => string, seed: number, horizon = 1300) => {
  g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); const r = rng(seed); g.fillStyle = R(2);
  for (let i = 0; i < 9; i++) { const x = r() * 1080, w = 30 + r() * 90; tree(g, x, horizon + 20, w, horizon + 80, (r() - 0.5) * 50); }
  g.fillStyle = R(3); fillP(g, [[0, horizon], [1080, horizon - 30], [1080, 1920], [0, 1920]]);
};
// a sketch drawn line by line on paper (p 0..1)
const sketchLines = (c: Ctx, pts: P[][], p: number, col = "#2a2420", w = 4) => { const n = pts.length; c.strokeStyle = col; c.lineWidth = w; c.lineCap = "round"; c.lineJoin = "round";
  pts.forEach((pl, i) => { const q = clamp(p * n - i); if (q <= 0) return; const m = Math.max(2, Math.ceil(pl.length * q)); c.beginPath(); pl.slice(0, m).forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }); };
// a hook on its chain (live)
const hook = (c: Ctx, x: number, y: number, len: number, sw: number, s = 1) => { const a = sw, ex = x + Math.sin(a) * len, ey = y + Math.cos(a) * len; c.strokeStyle = "#4a3a30"; c.lineWidth = 6 * s; c.setLineDash([10 * s, 6 * s]); c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.stroke(); c.setLineDash([]);
  c.strokeStyle = "#7a5a44"; c.lineWidth = 10 * s; c.lineCap = "round"; c.beginPath(); c.moveTo(ex, ey); c.lineTo(ex, ey + 40 * s); c.arc(ex - 22 * s, ey + 40 * s, 22 * s, 0, Math.PI * 0.95); c.stroke(); };

// ======================================================================= MINE · heir to the MacMillan Estate, one of the most profitable mines in Seattle (bio, Memory 1235)
const mine = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:mine", focus: [540, 900], seed: 201, regs: { ...nightRegs(["#5a4a5a", "#140e14"], 0.55), 4: { lit: "#c89a4a", shade: "#5a3a1a", tone: flat(0.85) } },
    paint: (g, R) => { estate(g, R, 1300); g.fillStyle = R(4); for (const [x, y] of [[400, 1080], [470, 1080], [400, 1170], [470, 1170]]) g.fillRect(x, y, 40, 50); } },
  live: (c, t, f) => { // smoke from the coal tower, a mine cart running on its rail, the wheel turning
    for (let i = 0; i < 8; i++) { const k = ((f * 0.8 + i * 40) % 320) / 320, x = 180 + 60 * k + 30 * Math.sin(f * 0.03 + i), y = 380 - 360 * k, r = 40 + 120 * k; c.fillStyle = `rgba(60,52,56,${0.5 * (1 - k)})`; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.save(); c.translate(800, 520); c.rotate(f * 0.05); c.strokeStyle = "#5a4a40"; c.lineWidth = 6; for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(66, 0); c.stroke(); } c.restore();
    c.strokeStyle = "#3a2e26"; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 1480); c.lineTo(1080, 1440); c.stroke(); const cx = ((f - start) * 3) % 1300 - 160; c.fillStyle = "#4a3a30"; fillP(c, [[cx, 1380], [cx + 150, 1376], [cx + 130, 1450], [cx + 20, 1452]]); c.fillStyle = "#141010"; c.beginPath(); c.ellipse(cx + 75, 1376, 70, 18, 0, 0, TAU); c.fill();
    glow(c, 800, 980, 200, "255,60,40", 0.3 + 0.08 * Math.sin(f * 0.3)); tag(c, "DOMAINE MACMILLAN", 540, 300, t, 0.4, 56, -0.03); tag(c, "SEATTLE", 760, 1640, t, (ev.seattle - start) / 30 - 0.2, 50, 0.04); },
  cam: still(540, 960, 1.04, 0.1, 6),
});

// ======================================================================= FATHER · Archie runs his workers with an iron fist and calls them maggots (bio, Memories 1235, 1236)
const father = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:father", focus: [700, 900], seed: 203, regs: { 1: { lit: "#4a3a30", shade: "#120c08", tone: rad(300, 1100, 900, 0.55, 0.06), flow: 0.2, grain: 0.3 }, 2: { lit: "#3a2e24", shade: "#0e0a06", tone: lin(0, 1300, 0, 1920, 0.4, 0.12), flow: 0.05 }, 3: { lit: "#5a4a3a", shade: "#1a120c", tone: flat(0.45), flow: Math.PI / 2 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); for (const x of [80, 560, 1000]) fillP(g, [[x - 26, 0], [x + 26, 0], [x + 30, 1400], [x - 30, 1400]]); g.fillRect(0, 300, 1080, 50);
      g.fillStyle = R(2); g.fillRect(0, 1380, 1080, 540);
      for (const [x, y, h] of [[180, 1500, 300], [340, 1520, 320], [130, 1640, 330]] as number[][]) miner(g, R, x, y, h, [1.2, 0.9]);
      archie(g, R, 700, 2080, 1500, [0.3, 0.9]); } },
  live: (c, t, f) => { // the miners' pickaxes swing, lamps flicker, Archie's mouth roars
    for (const [x, y, h, ph] of [[180, 1500, 300, 0], [340, 1520, 320, 1.4], [130, 1640, 330, 2.7]] as number[][]) { const u = h / 100; helmet(c, x, y, h); face(c, x, y, h, "sad"); const a = -1.2 + 0.6 * Math.sin(f * 0.18 + ph), hx = x + 12 * u + Math.sin(0.9) * 36 * u, hy = y - 82 * u + Math.cos(0.9) * 36 * u; c.save(); c.translate(hx, hy); c.rotate(a); c.strokeStyle = "#5a3a22"; c.lineWidth = 2.4 * u; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -30 * u); c.stroke(); c.strokeStyle = "#7a7a80"; c.lineWidth = 2 * u; c.beginPath(); c.moveTo(-12 * u, -30 * u); c.quadraticCurveTo(0, -36 * u, 12 * u, -30 * u); c.stroke(); c.restore(); glow(c, x, y - 100 * u, 60, "255,230,160", 0.4 + 0.1 * Math.sin(f * 0.9 + ph)); }
    face(c, 700, 2080, 1500, (f - start) > ev.asticots - start - 10 ? "shout" : "mad"); tache(c, 700, 2080, 1500);
    tag(c, "ARCHIE MACMILLAN", 720, 280, t, (ev.archie - start) / 30 - 0.1, 50, 0.03); bubble(c, "ASTICOTS !", 360, 1060, 74, t, (ev.asticots - start) / 30 - 0.1, true); },
  cam: still(600, 980, 1.04, 0.1, 6),
});

// ======================================================================= JAW · with his son he is no softer: for showing weakness, a broken jaw (Memory 1236)
const jaw = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:jaw", focus: [540, 900], seed: 205, regs: { 1: { lit: "#6a4a3a", shade: "#1a0e0a", tone: rad(540, 900, 900, 0.6, 0.08), flow: 0.1 }, 2: { lit: "#4a3426", shade: "#140c08", tone: flat(0.35), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1500, 1080, 420);
      archie(g, R, 300, 1900, 1100, [0.5, 1.75]); evan(g, R, 800, 1860, 840, [0.25, 0.25]); } },
  live: (c, t, f) => { const lf = f - start, hit = ev.brise - start - 4, p = ease(clamp((lf - hit + 8) / 8));
    face(c, 300, 1900, 1100, "mad"); tache(c, 300, 1900, 1100); face(c, 800 + 10 * p, 1860, 840, lf > hit ? "sad" : "calm");
    // the fist travelling across to his son's jaw
    const fx = mix(560, 740, p), fy = mix(1060, 1100, p); c.fillStyle = "#e0b494"; c.strokeStyle = "#3a2216"; c.lineWidth = 4; c.beginPath(); c.ellipse(fx, fy, 46, 40, 0, 0, TAU); c.fill(); c.stroke();
    if (lf > hit) { const q = clamp((lf - hit) / 10); c.save(); c.globalAlpha = 1 - q; c.fillStyle = "#fff6d0"; c.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 60 : 150 + 40 * q; c.lineTo(760 + Math.cos(a) * r, 1090 + Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); }
    stamp(c, "CRAC", 760, 760, 110, lf, hit + 2, -0.15); tag(c, "SON FILS", 820, 1960 - 840 - 70, t, 0.5, 44, 0.04); },
  cam: (t) => ({ z: 1.06 + 0.06 * ease(clamp(t / 5)), x: 560, y: 1080 }),
});

// ======================================================================= SKETCH · in secret, Evan sketches; his father forbids it; sketching is defiance (Memory 1237)
const sketch = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:sketch", focus: [540, 1100], seed: 207, regs: { 1: { lit: "#3a2a1e", shade: "#0e0806", tone: rad(540, 1100, 900, 0.45, 0.04), flow: 0.3, grain: 0.3 }, 2: { lit: "#6a4a2a", shade: "#2a1a0c", tone: lin(0, 1300, 0, 1920, 0.5, 0.2), flow: 0.03 }, 3: { lit: "#f0e4c4", shade: "#a89a78", cut: 0.5, tone: rad(500, 1150, 520, 0.98, 0.6), flow: 0.02 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1300, 1080, 620);
      g.fillStyle = R(3); fillP(g, [[200, 860], [820, 820], [860, 1480], [230, 1520]]);
      // his big hand from the right, holding a pencil
      g.strokeStyle = R(20); g.lineCap = "round"; g.lineWidth = 170; g.beginPath(); g.moveTo(1240, 1700); g.lineTo(940, 1420); g.stroke(); g.fillStyle = R(22); g.beginPath(); g.ellipse(860, 1330, 90, 76, -0.7, 0, TAU); g.fill(); } },
  live: (c, t, f) => { const p = clamp(t / 3.2), r = rng(3);
    // what he draws: the mine head and a miner's face, line by line
    const L: P[][] = [[[300, 1300], [340, 1000], [460, 1000], [500, 1300]], [[320, 1000], [400, 900], [480, 1000]], [[600, 1060], [640, 980], [720, 970], [760, 1050], [740, 1160], [680, 1200], [620, 1160], [600, 1060]], [[640, 1060], [660, 1056]], [[700, 1056], [720, 1060]], [[660, 1130], [700, 1126]], [[580, 1000], [680, 940], [780, 990]], [[260, 1400], [800, 1380]]];
    sketchLines(c, L, p);
    const end = L[Math.min(L.length - 1, Math.floor(p * L.length))], q = clamp(p * L.length - Math.floor(p * L.length)), pt = end[Math.min(end.length - 1, Math.floor(q * (end.length - 1)))], [px, py] = p < 1 ? pt : [780, 1240];
    c.save(); c.translate(px, py); c.rotate(-0.7); c.fillStyle = "#e8c23a"; c.fillRect(0, -9, 170, 18); c.fillStyle = "#2a2420"; fillP(c, [[0, -9], [-26, 0], [0, 9]]); c.restore(); r();
    glow(c, 160, 700, 360, "255,190,110", 0.4 + 0.06 * Math.sin(f * 0.7)); c.fillStyle = "#f0e0b0"; c.beginPath(); c.ellipse(160, 640 + 4 * Math.sin(f * 0.9), 14, 30, 0, 0, TAU); c.fill(); c.fillStyle = "#e8d4a8"; c.fillRect(140, 680, 40, 200);
    tag(c, "EN CACHETTE", 540, 400, t, 0.3, 58, -0.03); tag(c, "INTERDIT", 760, 620, t, (ev.interdit - start) / 30 - 0.2, 46, 0.05); stamp(c, "RÉSISTER", 540, 1680, 76, f - start, ev.resister - start - 6, -0.1, "232,190,60"); },
  cam: still(540, 1080, 1.06, 0.1, 6),
});

// ======================================================================= UNION · friends among the miners, a union in the making; his father knows nothing (Memories 1235, 1236)
const union = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:union", focus: [540, 1100], seed: 209, regs: { 1: { lit: "#3a3428", shade: "#0e0c08", tone: rad(540, 1200, 900, 0.5, 0.05), flow: 0.2, grain: 0.3 }, 2: { lit: "#4a3a28", shade: "#140e08", tone: flat(0.35), flow: 0.05 }, 3: { lit: "#ece2c4", shade: "#a89a78", tone: flat(0.92) }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1500, 1080, 420);
      for (const [x, y, h] of [[180, 1700, 620], [880, 1700, 640], [330, 1620, 520], [740, 1620, 520]] as number[][]) miner(g, R, x, y, h, [0.6, 0.6]);
      evan(g, R, 540, 1780, 760, [0.9, 0.9]); g.fillStyle = R(3); fillP(g, [[400, 1060], [680, 1050], [690, 1250], [410, 1262]]); } },
  live: (c, t, f) => { for (const [x, y, h] of [[180, 1700, 620], [880, 1700, 640], [330, 1620, 520], [740, 1620, 520]]) { helmet(c, x, y, h); face(c, x, y, h); } face(c, 540, 1780, 760);
    c.save(); c.translate(545, 1150); c.rotate(-0.03); c.fillStyle = "#141110"; c.font = SANS(48); c.textAlign = "center"; c.fillText("SYNDICAT", 0, -20); c.font = SANS(26); c.fillText("× × × × ×", 0, 40); c.restore();
    glow(c, 540, 1180, 420, "255,200,120", 0.3 + 0.05 * Math.sin(f * 0.8)); tag(c, "SES AMIS", 540, 480, t, 0.3, 58, -0.03);
    bubble(c, "CHUT…", 820, 760, 64, t, (ev.rien - start) / 30 - 0.4); if (t > 2) { const k = Math.floor(f / 12) % 2; c.fillStyle = "rgba(10,8,6,0.4)"; c.fillRect(0, 0, 1080, 260 + k * 4); } },
  cam: still(540, 1150, 1.04, 0.1, 6),
});

// ======================================================================= BEAR · obsessed with bear hunting; he makes his son set traps in the forest (Memory 1239)
const bear = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:bear", focus: [540, 1300], seed: 211, regs: { ...nightRegs(["#3a4a50", "#0c1214"], 0.5) },
    paint: (g, R) => { woods(g, R, 21, 1320); archie(g, R, 800, 1560, 620, [0.4, 0.2]); evan(g, R, 380, 1700, 520, [1.6, 1.6]); } },
  live: (c, t, f) => { face(c, 800, 1560, 620, "mad"); tache(c, 800, 1560, 620); face(c, 380, 1700, 520, "sad");
    // the rifle on Archie's shoulder, the trap in the leaves being set
    c.strokeStyle = "#3a2a1e"; c.lineWidth = 14; c.beginPath(); c.moveTo(860, 1040); c.lineTo(980, 760); c.stroke();
    const set = ease(clamp((t - 0.6) / 1.8)); bearTrap(c, 400, 1760, 1.2, 1 - set);
    fog(c, f, 1300, 1800, 0.12); dust(c, f, 4, 20, "200,220,220", 0.3); tag(c, "CHASSE À L'OURS", 540, 360, t, 0.3, 58, -0.03); },
  cam: still(560, 1350, 1.04, 0.1, 6),
});

// ======================================================================= STORY · the grizzly that killed his brother; the story changes with every telling (Memory 1239)
const story = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:story", focus: [540, 1000], seed: 213, regs: { 1: { lit: "#4a2a1e", shade: "#120806", tone: rad(540, 1100, 1000, 0.5, 0.06), flow: 0.1 }, 2: { lit: "#2a1c14", shade: "#0a0604", tone: flat(0.2), flow: 0.4, grain: 0.4 }, 3: { lit: "#e0d6bc", shade: "#8a7e64", tone: flat(0.85) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920);
      // a grizzly reared up, a dark silhouette
      g.fillStyle = R(2); fillP(g, [[300, 1800], [320, 1300], [260, 1000], [300, 820], [400, 700], [460, 560], [560, 520], [660, 560], [720, 700], [820, 820], [860, 1000], [780, 1300], [800, 1800]]);
      g.beginPath(); g.arc(470, 520, 50, 0, TAU); g.arc(650, 520, 50, 0, TAU); g.fill(); fillP(g, [[240, 960], [130, 780], [180, 760], [300, 900]]); fillP(g, [[840, 960], [950, 780], [900, 760], [780, 900]]); } },
  live: (c, t, f) => { const lf = f - start, ch = ev.change - start, eye = 0.5 + 0.4 * Math.sin(f * 0.25); glow(c, 520, 640, 60, "255,200,150", eye); glow(c, 600, 640, 60, "255,200,150", eye); fog(c, f * 3, 1300, 1900, 0.16, "150,110,90");
    // the claws twitch; the distance in the story flips: 5 miles, 10 miles, ?
    for (const [x, y] of [[130, 780], [950, 780]] as P[]) { c.strokeStyle = "#e8dcc4"; c.lineWidth = 6; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 16, y); c.lineTo(x + i * 18 + 4 * Math.sin(f * 0.3), y - 40); c.stroke(); } }
    const labels = ["5 MILES ?", "10 MILES ?", "??"], k = lf < ch ? 0 : Math.min(2, Math.floor((lf - ch) / 14) + 1); tag(c, labels[k], 540, 1520, t, (ev.grizzly - start) / 30, 66, k % 2 ? 0.06 : -0.06);
    tag(c, "UN GRIZZLY ?", 540, 300, t, (ev.grizzly - start) / 30 - 0.3, 58, -0.03); dust(c, f, 6, 24, "255,200,160", 0.25); },
  cam: (t) => ({ z: 1.04 + 0.08 * ease(clamp(t / 5)), x: 540, y: 1000 + 10 * Math.sin(t * 1.4) }),
});

// ======================================================================= TRUTH · he is sure: his father killed his uncle; his mother did not vanish by accident (Memories 1240, 1242: his sketches)
const truth = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:truth", focus: [540, 1000], seed: 215, regs: { 1: { lit: "#3a2c22", shade: "#0e0806", tone: rad(540, 1000, 900, 0.45, 0.05), flow: 0.3, grain: 0.3 }, 2: { lit: "#efe4c6", shade: "#a8987a", cut: 0.5, tone: flat(0.92), flow: 0.02 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[90, 520], [520, 500], [540, 1100], [110, 1120]]); fillP(g, [[560, 900], [990, 880], [1000, 1480], [580, 1500]]); } },
  live: (c, t, f) => { const lf = f - start;
    // sketch 1: a figure in a bear suit over a tied man (the uncle); sketch 2: the bear-suited figure at the water, a woman under the waves (the mother)
    const p1 = clamp((lf - (ev.oncle - start) + 30) / 40), p2 = clamp((lf - (ev.mere - start) + 20) / 40);
    sketchLines(c, [[[200, 1000], [220, 760], [300, 680], [380, 700], [420, 780], [410, 1000]], [[290, 690], [270, 640], [300, 620]], [[370, 690], [400, 640], [420, 660]], [[180, 1040], [460, 1040]], [[220, 1060], [440, 1080], [460, 1060]]], p1, "#2a2420", 5);
    sketchLines(c, [[[640, 1360], [660, 1100], [740, 1020], [820, 1040], [850, 1120], [840, 1360]], [[730, 1030], [710, 980], [740, 960]], [[810, 1030], [840, 980], [860, 1000]], [[600, 1400], [700, 1380], [800, 1400], [900, 1380], [980, 1400]], [[860, 1420], [900, 1450], [940, 1420]]], p2, "#2a2420", 5);
    tag(c, "L'ONCLE", 310, 470, t, (ev.oncle - start) / 30 - 0.2, 50, -0.05); tag(c, "LA MÈRE", 780, 850, t, (ev.mere - start) / 30 - 0.1, 50, 0.05);
    if (p1 >= 1) { c.strokeStyle = "rgba(170,20,20,0.85)"; c.lineWidth = 10; c.beginPath(); c.arc(310, 860, 200, 0, TAU); c.stroke(); } if (p2 >= 1) { c.strokeStyle = "rgba(170,20,20,0.85)"; c.lineWidth = 10; c.beginPath(); c.arc(790, 1220, 220, 0, TAU); c.stroke(); }
    glow(c, 540, 900, 600, "255,200,140", 0.18 + 0.04 * Math.sin(f * 0.6)); tag(c, "SES DESSINS", 540, 1680, t, 0.3, 50, -0.03); },
  cam: (t) => ({ z: 1.04 + 0.1 * ease(clamp(t / 6)), x: 540, y: 980 + 60 * ease(clamp(t / 6)) }),
});

// ======================================================================= STONE · at night, over his father's bed with a stone; he can't; he still loves him (Memory 1241)
const stone = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:stone", focus: [540, 1000], seed: 217, regs: { 1: { lit: "#2a3044", shade: "#080a12", tone: rad(800, 400, 1200, 0.4, 0.04), flow: 0.1 }, 2: { lit: "#5a4a3a", shade: "#1a120c", tone: flat(0.4), flow: 0.05 }, 3: { lit: "#c8c4b8", shade: "#5a5650", tone: flat(0.7), flow: 0 }, 4: { lit: "#8a8a90", shade: "#2a2a30", cut: 0.45, tone: rad(300, 640, 120, 0.9, 0.3), flow: 0.6 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[460, 1300], [1080, 1260], [1080, 1600], [460, 1620]]);
      g.fillStyle = R(3); fillP(g, [[480, 1260], [1080, 1220], [1080, 1330], [480, 1360]]); g.fillStyle = R(22); g.beginPath(); g.ellipse(620, 1250, 60, 46, 0, 0, TAU); g.fill(); g.fillStyle = R(25); g.beginPath(); g.ellipse(600, 1230, 50, 32, 0, Math.PI, TAU); g.fill();
      evan(g, R, 280, 1860, 1100, [2.6, 2.6]); } },
  live: (c, t, f) => { const lf = f - start, down = ease(clamp((lf - (ev.arrive - start) + 4) / 20)), u = 11, sy = 1860 - 82 * u + Math.cos(2.6) * 36 * u;
    // the stone held high, then lowered
    const y = mix(sy - 60, sy + 420, down); c.fillStyle = "#7a7a80"; c.strokeStyle = "#1a1a1e"; c.lineWidth = 5; c.beginPath(); c.ellipse(280, y, 110, 80, 0.2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = "rgba(255,255,255,0.15)"; c.beginPath(); c.ellipse(250, y - 30, 40, 20, 0.2, 0, TAU); c.fill();
    face(c, 280, 1860, 1100, down > 0.3 ? "sad" : "mad"); c.strokeStyle = "#1a1210"; c.lineWidth = 3; c.beginPath(); c.moveTo(600, 1250); c.lineTo(620, 1250); c.moveTo(636, 1250); c.lineTo(656, 1250); c.stroke(); // Archie asleep
    const hb = Math.max(0, Math.sin(f * 0.35)); glow(c, 540, 960, 900, "160,20,20", 0.06 + 0.1 * hb * hb); glow(c, 860, 360, 300, "200,210,255", 0.25);
    tag(c, "UNE PIERRE", 300, 440, t, (ev.pierre - start) / 30 - 0.2, 54, -0.04); tag(c, "IL L'AIME ENCORE", 760, 1720, t, (ev.aime - start) / 30, 46, 0.03); },
  cam: (t) => ({ z: 1.06 + 0.06 * ease(clamp(t / 6)), x: 520, y: 1100 }),
});

// ======================================================================= SOLD · his friends sell him out to his father for a few dollars (Memory 1244)
const sold = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:sold", focus: [540, 1000], seed: 219, regs: { 1: { lit: "#4a3a2a", shade: "#120c06", tone: rad(700, 900, 900, 0.5, 0.06), flow: 0.2 }, 2: { lit: "#3a2a1e", shade: "#0e0a06", tone: flat(0.35), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1500, 1080, 420);
      archie(g, R, 780, 1900, 1080, [0.3, -1.4]); miner(g, R, 260, 1800, 700, [0.2, -1.1]); miner(g, R, 420, 1760, 620, [0.2, 0.3]); } },
  live: (c, t, f) => { const lf = f - start; face(c, 780, 1900, 1080); tache(c, 780, 1900, 1080); helmet(c, 260, 1800, 700); helmet(c, 420, 1760, 620); face(c, 260, 1800, 700); face(c, 420, 1760, 620, "sad");
    // a few bills passing from Archie's hand to theirs
    const r = rng(19); for (let i = 0; i < 5; i++) { const p = clamp((lf - 10 - i * 6) / 24), x = mix(620, 380, p) + 20 * Math.sin(f * 0.1 + i), y = mix(1100, 1240, p) - 80 * Math.sin(p * Math.PI) + i * 8; c.save(); c.translate(x, y); c.rotate(0.3 * Math.sin(f * 0.08 + i) + r()); c.fillStyle = "#7aa86a"; c.fillRect(-46, -20, 92, 40); c.strokeStyle = "#2a4a2a"; c.lineWidth = 3; c.strokeRect(-38, -13, 76, 26); c.fillStyle = "#2a4a2a"; c.font = SANS(22); c.textAlign = "center"; c.fillText("$", 0, 8); c.restore(); }
    stamp(c, "TRAHI", 540, 620, 110, lf, ev.dollars - start + 2, -0.12); tag(c, "SES AMIS", 330, 1880 - 700 - 120, t, 0.3, 44, -0.04); },
  cam: still(560, 1050, 1.04, 0.1, 4),
});

// ======================================================================= HATE · hatred for them; and for his father... admiration (Memory 1244)
const hate = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:hate", focus: [540, 900], seed: 221, regs: { 1: { lit: "#3a0e0c", shade: "#0a0202", tone: rad(540, 900, 1000, 0.5, 0.04), flow: 0.1 }, 2: { lit: "#e8b898", shade: "#5a3424", cut: 0.4, tone: lin(300, 900, 800, 900, 0.95, 0.1), flow: (x, y) => Math.atan2(y - 900, x - 540) + 1.5, grain: 0.05 }, 3: { lit: "#3a2c24", shade: "#120c0a", tone: flat(0.3), flow: 0.5, grain: 0.3 }, 4: { lit: "#8a867c", shade: "#2a2824", tone: lin(0, 1300, 1080, 1300, 0.6, 0.1), flow: 1.4 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(4); fillP(g, [[60, 1920], [140, 1440], [360, 1320], [540, 1340], [720, 1320], [940, 1440], [1020, 1920]]);
      g.fillStyle = R(2); g.fillRect(470, 1200, 140, 160); g.beginPath(); g.ellipse(540, 900, 270, 340, 0, 0, TAU); g.fill(); g.fillStyle = R(3); g.beginPath(); g.ellipse(540, 680, 286, 150, 0, Math.PI, TAU); g.fill(); } },
  live: (c, t, f) => { const lf = f - start, ad = lf > ev.admiration - start - 6;
    // half his face in shadow; the eyes narrow; red light on the lit side
    c.save(); c.fillStyle = "rgba(6,2,2,0.7)"; c.beginPath(); c.ellipse(540, 900, 272, 342, 0, Math.PI * 0.5, Math.PI * 1.5); c.fill(); c.restore();
    c.fillStyle = "#1a0c0a"; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(540 + s * 100, 880, 36, ad ? 18 : 12, 0, 0, TAU); c.fill(); } c.fillStyle = ad ? "#e8c23a" : "#c83a2a"; for (const s of [-1, 1]) { c.beginPath(); c.arc(540 + s * 100, 880, 9, 0, TAU); c.fill(); }
    c.strokeStyle = "#1a0c0a"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(400, 820 - (ad ? 10 : 0)); c.lineTo(500, 846); c.moveTo(680, 820 - (ad ? 10 : 0)); c.lineTo(580, 846); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(470, 1080); c.quadraticCurveTo(540, ad ? 1060 : 1090, 610, 1080); c.stroke();
    glow(c, 900, 900, 500, "255,40,30", 0.3 + 0.1 * Math.sin(f * 0.5)); tag(c, "HAINE", 260, 360, t, (ev.haine - start) / 30 - 0.1, 70, -0.06); tag(c, "ADMIRATION", 780, 1600, t, (ev.admiration - start) / 30 - 0.2, 58, 0.05); },
  cam: (t) => ({ z: 1.0 + 0.14 * ease(clamp(t / 4)), x: 540, y: 960 }),
});

// ======================================================================= SNAP · Archie sinks into madness; Evan becomes his enforcer (bio)
const snap = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:snap", focus: [540, 1000], seed: 223, regs: { 1: { lit: "#4a1a16", shade: "#100404", tone: rad(540, 1000, 1000, 0.5, 0.05), flow: 0.1 }, 2: { lit: "#2a1a16", shade: "#0a0404", tone: flat(0.3), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1600, 1080, 320);
      evan(g, R, 700, 1820, 1300, [0.3, 0.6]); archie(g, R, 300, 1900, 900, [1.2, 1.4]); } },
  live: (c, t, f) => { const lf = f - start; face(c, 700, 1820, 1300, "mad"); face(c, 300, 1900, 900, "shout"); tache(c, 300, 1900, 900);
    // Archie's wild eyes, Evan's cleaver
    c.fillStyle = "#f8f0d0"; for (const s of [-1, 1]) { c.beginPath(); c.arc(300 + s * 2.6 * 9, 1900 - 93.5 * 9, 9, 0, TAU); c.fill(); } c.fillStyle = "#000"; for (const s of [-1, 1]) { c.beginPath(); c.arc(300 + s * 2.6 * 9 + 2 * Math.sin(f * 0.6), 1900 - 93.5 * 9, 4, 0, TAU); c.fill(); }
    const u = 13, hx = 700 + 12 * u + Math.sin(0.6) * 36 * u, hy = 1820 - 82 * u + Math.cos(0.6) * 36 * u; c.save(); c.translate(hx, hy); c.rotate(-0.3 + 0.04 * Math.sin(f * 0.2)); c.fillStyle = "#5a3a22"; c.fillRect(-12, -20, 24, 120); c.fillStyle = "#9a8a7a"; fillP(c, [[-50, 100], [70, 100], [80, 280], [-60, 300]]); c.fillStyle = "rgba(130,20,16,0.7)"; c.beginPath(); c.ellipse(10, 240, 40, 22, 0, 0, TAU); c.fill(); c.restore();
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + f * 0.02; c.strokeStyle = `rgba(220,40,30,${0.25 + 0.15 * Math.sin(f * 0.3 + i)})`; c.lineWidth = 6; c.beginPath(); c.moveTo(300 + Math.cos(a) * 160, 1060 + Math.sin(a) * 160); c.lineTo(300 + Math.cos(a) * 240, 1060 + Math.sin(a) * 240); c.stroke(); }
    tag(c, "FOLIE", 300, 760, t, (ev.folie - start) / 30 - 0.2, 66, -0.06); tag(c, "SON BRAS ARMÉ", 700, 340, t, (ev.arme - start) / 30 - 0.4, 54, 0.03); },
  cam: (t) => ({ z: 1.04 + 0.08 * ease(clamp(t / 3)), x: 540, y: 1060 }),
});

// ======================================================================= TUNNEL · over a hundred workers led deep into the galleries (bio)
const tunnel = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:tunnel", focus: [540, 1100], seed: 225, regs: { 1: { lit: "#4a3a2c", shade: "#120c08", tone: rad(540, 1100, 900, 0.1, 0.5), flow: 0.2, grain: 0.35 }, 2: { lit: "#5a4632", shade: "#1a120a", tone: flat(0.5), flow: Math.PI / 2 }, 3: { lit: "#060404", shade: "#000", tone: flat(0), ink: true }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); g.beginPath(); g.ellipse(540, 1100, 260, 340, 0, 0, TAU); g.fill();
      g.fillStyle = R(2); fillP(g, [[220, 1500], [250, 760], [290, 760], [300, 1500]]); fillP(g, [[780, 1500], [790, 760], [830, 760], [860, 1500]]); fillP(g, [[220, 720], [860, 720], [860, 790], [220, 790]]);
      for (let i = 0; i < 5; i++) miner(g, R, 420 + i * 60, 1460 - i * 30, 330 - i * 30, [0.1, 0.1]); evan(g, R, 120, 1860, 880, [0.2, 0.9]); } },
  live: (c, t, f) => { for (let i = 0; i < 5; i++) { const x = 420 + i * 60 + ((f - start) * 0.4) % 20, h = 330 - i * 30; helmet(c, x, 1460 - i * 30, h); glow(c, x, 1460 - i * 30 - h, 40, "255,230,160", 0.5); }
    face(c, 120, 1860, 880, "mad"); const u = 8.8; glow(c, 120 + 12 * u + Math.sin(0.9) * 36 * u, 1860 - 82 * u + Math.cos(0.9) * 36 * u, 120, "255,200,120", 0.5 + 0.1 * Math.sin(f * 0.8)); dust(c, f, 7, 26, "200,180,150", 0.3);
    tag(c, "PLUS DE 100 OUVRIERS", 540, 400, t, 0.3, 50, -0.03); },
  cam: (t) => ({ z: 1.02 + 0.14 * ease(clamp(t / 3)), x: 540, y: 1100 }),
});

// ======================================================================= BLAST · the explosives go off; the tunnels close on them (bio)
const blast = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:blast", focus: [540, 1100], seed: 227, regs: { 1: { lit: "#4a3a2c", shade: "#120c08", tone: rad(540, 1100, 900, 0.1, 0.5), flow: 0.2, grain: 0.35 }, 2: { lit: "#5a4632", shade: "#1a120a", tone: flat(0.5), flow: Math.PI / 2 }, 3: { lit: "#060404", shade: "#000", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); g.beginPath(); g.ellipse(540, 1100, 260, 340, 0, 0, TAU); g.fill();
      g.fillStyle = R(2); fillP(g, [[220, 1500], [250, 760], [290, 760], [300, 1500]]); fillP(g, [[780, 1500], [790, 760], [830, 760], [860, 1500]]); fillP(g, [[220, 720], [860, 720], [860, 790], [220, 790]]); } },
  live: (c, t, f) => { const lf = f - start, at = ev.sautent - start - 4, sh = shake(lf, at, 30, 22); c.translate(sh, sh * 0.6);
    if (lf < at) { c.strokeStyle = "#c8202a"; c.lineWidth = 6; c.beginPath(); c.moveTo(1080, 1600); c.quadraticCurveTo(700, 1500, 560, 1300); c.stroke(); const sp = clamp(lf / Math.max(1, at)); const sx = mix(1080, 560, sp), sy = mix(1600, 1300, sp); glow(c, sx, sy, 50, "255,220,120", 0.9); }
    else { const q = clamp((lf - at) / 30); glow(c, 540, 1100, 900 * (0.4 + q), "255,180,80", 0.9 * (1 - q) + 0.1); const r = rng(13); for (let i = 0; i < 40; i++) { const a = r() * TAU, sp = 6 + r() * 20, d = (lf - at) * sp; c.fillStyle = ["#3a2a1e", "#5a4632", "#2a1c12"][i % 3]; c.beginPath(); c.ellipse(540 + Math.cos(a) * d, 1100 + Math.sin(a) * d + 0.3 * (lf - at) ** 2 * 0.2, 14 + r() * 26, 10 + r() * 18, a, 0, TAU); c.fill(); }
      const close = ease(clamp((lf - (ev.referment - start)) / 16)); c.fillStyle = "#1a120c"; c.beginPath(); c.ellipse(540, 1100, 262 * close, 342 * close, 0, 0, TAU); c.fill(); }
    stamp(c, "BOUM", 540, 560, 150, lf, at, -0.1, "240,170,40"); },
  cam: (t) => ({ z: 1.08, x: 540, y: 1100 }),
});

// ======================================================================= NEWS · "the worst mass murder in modern history"; it was never proven (bio)
const news = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:news", focus: [540, 1000], seed: 229, regs: { 1: { lit: "#2a2420", shade: "#0a0806", tone: flat(0.2), flow: 0.3, grain: 0.3 }, 2: { lit: "#e8dfc8", shade: "#9a8e74", cut: 0.5, tone: lin(200, 400, 900, 1600, 0.95, 0.6), flow: 0.02 }, 3: { lit: "#6a625a", shade: "#2a2620", tone: flat(0.5) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[130, 360], [960, 330], [980, 1620], [150, 1650]]); g.fillStyle = R(3); fillP(g, [[200, 860], [520, 850], [530, 1200], [210, 1210]]); } },
  live: (c, t, f) => { const lf = f - start; c.save(); c.translate(555, 500); c.rotate(-0.03); c.fillStyle = "#141110"; c.textAlign = "center"; c.font = `bold 44px Georgia, serif`; c.fillText("THE SEATTLE HERALD", 0, -40);
    c.fillRect(-400, -20, 800, 6); c.font = SANS(76); c.fillText("LE PIRE MASSACRE", 0, 80); c.font = SANS(52); c.fillText("DE L'HISTOIRE MODERNE", 0, 150); c.font = SANS(30); c.textAlign = "left";
    for (let i = 0; i < 9; i++) { c.fillStyle = "rgba(20,17,16,0.5)"; c.fillRect(20, 290 + i * 40, 360, 10); } c.restore();
    c.fillStyle = "#2a2420"; c.font = SANS(34); c.textAlign = "center"; c.fillText("MINE MACMILLAN", 365, 1260); c.textAlign = "left";
    stamp(c, "AUCUNE PREUVE", 560, 1420, 74, lf, ev.prouve - start - 4, -0.14); glow(c, 540, 900, 700, "255,220,170", 0.1 + 0.03 * Math.sin(f * 0.4)); dust(c, f, 9, 18, "230,220,200", 0.25); },
  cam: (t) => ({ z: 1.02 + 0.12 * ease(clamp(t / 5)), x: 550, y: 900 + 80 * ease(clamp(t / 5)) }),
});

// ======================================================================= CELLAR · he locks his father in the basement; he just wants to leave: no more mine, no more killing (Memory 6079)
const cellar = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:cellar", focus: [540, 1100], seed: 231, regs: { 1: { lit: "#4a4a48", shade: "#141412", cut: 0.45, tone: lin(0, 0, 0, 1920, 0.5, 0.15), flow: Math.PI / 2, grain: 0.2 }, 2: { lit: "#7a7e84", shade: "#2a2c30", cut: 0.45, tone: rad(700, 900, 600, 0.75, 0.3), flow: Math.PI / 2 }, 3: { lit: "#3a3028", shade: "#100c08", tone: flat(0.35), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[520, 480], [920, 470], [930, 1500], [510, 1510]]);
      g.fillStyle = R(3); for (let i = 0; i < 8; i++) fillP(g, [[0, 1500 + i * 60], [480 - i * 50, 1500 + i * 60], [480 - i * 50, 1560 + i * 60], [0, 1560 + i * 60]]);
      evan(g, R, 200, 1640, 760, [0.1, 0.1]); } },
  live: (c, t, f) => { const lf = f - start; face(c, 200, 1640, 760, "sad");
    c.strokeStyle = "#2a2c30"; c.lineWidth = 8; for (const y of [600, 1000, 1380]) { c.beginPath(); c.moveTo(530, y); c.lineTo(920, y - 8); c.stroke(); } c.fillStyle = "#1a1a1e"; c.fillRect(560, 960, 40, 80);
    // the door shakes, his father pounding
    const k = Math.floor(lf / 9) % 3; if (k === 0) { c.save(); c.translate(4 * Math.sin(f * 3), 0); bubble(c, "BAM !", 760, 820 + (lf % 18 < 9 ? 0 : 20), 60, 99, 0); c.restore(); }
    tag(c, "IL VEUT PARTIR", 540, 470, t, (ev.partir - start) / 30 - 0.3, 56, -0.03); tag(c, "PLUS DE MINE · PLUS DE MEURTRES", 540, 560, t, (ev.meurtres - start) / 30 - 0.6, 38, 0.02); glow(c, 200, 600, 300, "255,240,210", 0.2); },
  cam: still(540, 1100, 1.04, 0.1, 6),
});

// ======================================================================= FOG · on the stairs a black fog swallows him; another basement, blood and hooks (Memory 6079)
const fogScene = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:fog", focus: [540, 1000], seed: 233, regs: { 1: { lit: "#5a2a22", shade: "#120604", cut: 0.45, tone: lin(0, 0, 0, 1920, 0.5, 0.15), flow: Math.PI / 2, grain: 0.4 }, 2: { lit: "#3a1410", shade: "#0c0302", tone: flat(0.3), flow: 0.05 }, 3: { lit: "#4a2e22", shade: "#140a06", cut: 0.45, tone: flat(0.4), flow: Math.PI / 2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); for (let i = 0; i < 12; i++) g.fillRect(i * 96, 0, 8, 1600); g.fillStyle = R(2); g.fillRect(0, 1600, 1080, 320);
      // the hook structure in the middle
      g.fillStyle = R(3); fillP(g, [[500, 1620], [510, 700], [570, 700], [580, 1620]]); fillP(g, [[330, 720], [750, 720], [750, 780], [330, 780]]); } },
  live: (c, t, f) => { const lf = f - start, rev = clamp(0.15 + 0.85 * lf / (ev.autre - start + 20));
    // blood streaks down the planks, hooks swinging, pipes rattling
    const r = rng(23); for (let i = 0; i < 14; i++) { const x = r() * 1080, l = 200 + r() * 900 * rev; c.strokeStyle = "rgba(140,16,12,0.75)"; c.lineWidth = 8 + r() * 14; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 6 * Math.sin(i), l); c.stroke(); }
    for (const [x, ph] of [[360, 0], [540, 1], [720, 2]] as number[][]) hook(c, x, 780, 160, 0.12 * Math.sin(f * 0.07 + ph), 1.2);
    c.strokeStyle = "#5a5a5e"; c.lineWidth = 18; c.beginPath(); c.moveTo(0, 260 + 3 * Math.sin(f * 1.3)); c.lineTo(1080, 240 + 3 * Math.sin(f * 1.1)); c.stroke();
    // the black fog, thick at first, thinning to show the room
    c.save(); c.globalAlpha = 0.88 * (1 - rev * 0.85); c.fillStyle = "#050404"; c.fillRect(0, 0, 1080, 1920); c.restore(); for (let i = 0; i < 4; i++) fog(c, f * 4 + i * 170, 300 + i * 400, 1900, 0.22 * (1 - rev * 0.4), "90,80,80"); dust(c, f * 3, 41, 60, "220,70,50", 0.7);
    tag(c, "BROUILLARD NOIR", 540, 340, t, (ev.brouillard - start) / 30 - 0.2, 54, -0.03); tag(c, "DU SANG ET DES CROCHETS", 540, 1760, t, (ev.crochets - start) / 30 - 0.4, 44, 0.03); },
  cam: (t) => ({ z: 1.1 - 0.06 * ease(clamp(t / 6)), x: 540, y: 1000 }),
});

// ======================================================================= BEAST · a beast comes down the stairs and calls him "maggot", like his father (Memory 6083)
const beast = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:beast", focus: [600, 900], seed: 235, regs: { 1: { lit: "#4a1e18", shade: "#100404", cut: 0.45, tone: lin(0, 0, 0, 1920, 0.45, 0.12), flow: Math.PI / 2, grain: 0.4 }, 2: { lit: "#3a2a1a", shade: "#0e0804", tone: flat(0.3), flow: 0.05 }, 3: { lit: "#9a6a42", shade: "#2a160a", cut: 0.4, tone: lin(600, 400, 900, 1400, 0.75, 0.4), flow: 0.6, grain: 0.6 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); for (let i = 0; i < 9; i++) fillP(g, [[460 + i * 30, 300 + i * 120], [1080, 300 + i * 120], [1080, 360 + i * 120], [460 + i * 30, 360 + i * 120]]);
      // the beast: matted brown fur, a bear's snout, standing like a man (Memory 6083)
      g.fillStyle = R(3); fillP(g, [[640, 1400], [600, 900], [640, 640], [720, 560], [820, 560], [900, 640], [940, 900], [900, 1400]]); g.beginPath(); g.ellipse(770, 470, 110, 120, 0, 0, TAU); g.fill(); fillP(g, [[700, 500], [770, 640], [840, 500]]);
      g.beginPath(); g.arc(690, 380, 34, 0, TAU); g.arc(850, 380, 34, 0, TAU); g.fill();
      evan(g, R, 240, 1860, 900, [0.2, 0.3]); } },
  live: (c, t, f) => { const lf = f - start; face(c, 240, 1860, 900, "mad");
    c.fillStyle = "#8a1a14"; c.beginPath(); c.ellipse(770, 580, 36, 22, 0, 0, TAU); c.fill(); glow(c, 730, 450, 24, "255,60,40", 0.8); glow(c, 810, 450, 24, "255,60,40", 0.8);
    c.save(); c.translate(940, 900); c.rotate(0.4 + 0.1 * Math.sin(f * 0.15)); c.fillStyle = "#5a3a22"; c.fillRect(-10, -60, 20, 120); c.fillStyle = "#8a7a6a"; fillP(c, [[-40, 60], [60, 60], [80, 220], [-50, 240]]); c.restore();
    const breath = 0.5 + 0.5 * Math.sin(f * 0.2); c.fillStyle = `rgba(200,190,180,${0.2 * breath})`; c.beginPath(); c.ellipse(770, 640 + 20 * breath, 60 + 30 * breath, 24, 0, 0, TAU); c.fill();
    tag(c, "UNE BÊTE", 760, 300, t, 0.2, 56, 0.04); bubble(c, "ASTICOT.", 560, 760, 72, t, (ev.asticot - start) / 30 - 0.2, true); },
  cam: (t) => ({ z: 1.02 + 0.08 * ease(clamp(t / 4)), x: 620, y: 960 }),
});

// ======================================================================= SNAP TRAP · Evan sets his bear trap; the beast is crushed in it (Memory 6083)
const snapT = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:snapT", focus: [540, 1300], seed: 237, regs: { 1: { lit: "#3a1410", shade: "#0c0302", tone: rad(540, 1300, 900, 0.45, 0.05), flow: 0.1, grain: 0.3 }, 2: { lit: "#4a2e22", shade: "#140a06", cut: 0.45, tone: lin(0, 1100, 0, 1920, 0.5, 0.2), flow: 0.05 }, 3: { lit: "#5a3a22", shade: "#1a0e06", tone: flat(0.4), flow: 0.6, grain: 0.6 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1100); g.fillStyle = R(2); g.fillRect(0, 1100, 1080, 820); g.fillStyle = R(3); fillP(g, [[660, 1100], [720, 0], [1080, 0], [1080, 1100]]); } },
  live: (c, t, f) => { const lf = f - start, at = ev.broyer - start - 8, shut = ease(clamp((lf - at) / 4)), sh = shake(lf, at + 3, 16, 18); c.translate(sh, 0);
    // the beast's leg stepping down into the trap
    const step = ease(clamp((lf - at + 16) / 16)); c.fillStyle = "#4a3020"; fillP(c, [[760, 0], [900, 0], [700 - 60 * step + 120, 1040 + 260 * step], [600 - 60 * step + 120, 1060 + 260 * step]]);
    bearTrap(c, 560, 1440, 2.2, shut); if (shut > 0.5) { const q = clamp((lf - at - 4) / 12); c.save(); c.globalAlpha = 1 - q; c.fillStyle = "#c81a14"; c.fillRect(0, 0, 1080, 1920); c.restore(); const r = rng(5); for (let i = 0; i < 18; i++) { const a = -Math.PI * r(), d = (lf - at) * (6 + r() * 10); c.fillStyle = "#8a0e0a"; c.beginPath(); c.arc(560 + Math.cos(a) * d, 1400 + Math.sin(a) * d * 0.6 + 0.4 * (lf - at) ** 1.6, 6 + r() * 12, 0, TAU); c.fill(); } }
    stamp(c, "CLAC", 540, 600, 150, lf, at + 2, -0.12); tag(c, "SON PIÈGE À OURS", 540, 1800, t, (ev.piege - start) / 30 - 0.2, 50, -0.03); },
  cam: (t) => ({ z: 1.06 + 0.06 * ease(clamp(t / 3)), x: 540, y: 1200 }),
});

// ======================================================================= MASK · from the beast's bone he carves a mask: a smile, made of its teeth (Memory 6083)
const maskScene = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:mask", focus: [540, 520], seed: 239, regs: { 1: { lit: "#2a1210", shade: "#080202", tone: rad(540, 520, 1000, 0.5, 0.04), flow: 0.1, grain: 0.3 }, 2: { lit: "#e2d8c6", shade: "#5e5246", cut: 0.38, tone: rad(510, 360, 560, 0.95, 0.32), flow: (x, y) => Math.atan2(y - 520, x - 545) + 1.6, grain: 0.12 }, 3: { lit: "#2a0c0c", shade: "#080202", tone: flat(0.18) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.save(); g.translate(0, 260); g.fillStyle = R(2); fillP(g, MASK); g.fillStyle = R(3); fillP(g, [[404, 650], [470, 612], [540, 602], [612, 612], [678, 650], [664, 724], [614, 782], [544, 800], [474, 782], [420, 724]]); g.restore(); } },
  reveal: 1.6,
  live: (c, t, f) => { const lf = f - start; c.save(); c.translate(0, 260);
    c.fillStyle = "#0b0706"; for (const [x, a] of [[478, 0.25], [614, -0.25]] as [number, number][]) { c.save(); c.translate(x, 468); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 34, 20, 0, 0, TAU); c.fill(); c.restore(); }
    // the teeth set in one by one once he says "sourire"
    const n = Math.floor(clamp((lf - (ev.sourire - start) + 30) / 40) * 26); c.fillStyle = "#f2ead8"; c.strokeStyle = "#3a2a22"; c.lineWidth = 2;
    for (let i = 0; i < Math.min(14, n); i++) { const x = 424 + i * 18, y = 616 - Math.sin((i / 13) * Math.PI) * 8, l = 44 + Math.sin((i / 13) * Math.PI) * 28; path(c, [[x - 8, y], [x + 8, y], [x + 1, y + l]]); c.fill(); c.stroke(); }
    for (let i = 0; i < Math.max(0, n - 14); i++) { const x = 452 + i * 16, y = 786 - Math.sin((i / 11) * Math.PI) * 4, l = 34 + Math.sin((i / 11) * Math.PI) * 20; path(c, [[x - 7, y], [x + 7, y], [x, y - l]]); c.fill(); c.stroke(); }
    c.restore();
    // the cleaver carving: chips of bone flying
    const r = rng(31); if (lf < ev.sourire - start + 20) for (let i = 0; i < 10; i++) { const d = ((lf * 4 + i * 23) % 120); c.fillStyle = "rgba(230,220,200,0.8)"; c.fillRect(700 + d * (r() + 0.2), 800 - d * r() + 0.02 * d * d, 8, 5); }
    glow(c, 540, 800, 500, "255,60,40", 0.15 + 0.05 * Math.sin(f * 0.4)); tag(c, "UN MASQUE", 540, 260, t, (ev.masque - start) / 30 - 0.3, 58, -0.03); tag(c, "UN SOURIRE", 540, 1620, t, (ev.sourire - start) / 30, 58, 0.03); },
  cam: (t) => ({ z: 1.02 + 0.12 * ease(clamp(t / 5)), x: 540, y: 860 }),
});

// ======================================================================= FOUND · Archie found dead, abandoned in his warehouse basement; Evan, gone (bio)
const found = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "t:found", focus: [540, 1300], seed: 241, regs: { 1: { lit: "#3a3a38", shade: "#0e0e0c", cut: 0.45, tone: rad(540, 300, 1500, 0.55, 0.06), flow: Math.PI / 2, grain: 0.2 }, 2: { lit: "#4a4440", shade: "#141210", tone: lin(0, 1300, 0, 1920, 0.45, 0.15), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1300, 1080, 620);
      // Archie lying on the floor, a dark shape under the one window's light
      g.fillStyle = R(24); fillP(g, [[300, 1560], [740, 1520], [760, 1600], [310, 1640]]); g.fillStyle = R(22); g.beginPath(); g.ellipse(800, 1560, 50, 40, 0, 0, TAU); g.fill(); g.fillStyle = R(25); g.beginPath(); g.ellipse(830, 1550, 36, 34, 0, -1.2, 1.4); g.fill(); } },
  live: (c, t, f) => { const lf = f - start; c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(540, 200, 540, 1600); g.addColorStop(0, "rgba(200,210,230,0.3)"); g.addColorStop(1, "rgba(200,210,230,0)"); c.fillStyle = g; fillP(c, [[440, 200], [640, 200], [900, 1640], [200, 1640]]); c.restore();
    c.fillStyle = "#c8d0e0"; c.fillRect(440, 180, 200, 40); dust(c, f, 15, 30, "220,220,230", 0.4);
    tag(c, "ARCHIE : RETROUVÉ MORT", 540, 1760, t, (ev.retrouve - start) / 30 - 0.2, 44, -0.03); stamp(c, "EVAN : DISPARU", 540, 700, 70, lf, ev.disparu - start - 4, 0.1); },
  cam: (t) => ({ z: 1.04 + 0.1 * ease(clamp(t / 5)), x: 540, y: 1200 }),
});

export const scenes = (ev: Record<string, number>, st: Record<string, number>): Record<string, SceneDef> => ({
  mine: mine(ev, st.mine), father: father(ev, st.father), jaw: jaw(ev, st.jaw), sketch: sketch(ev, st.sketch), union: union(ev, st.union), bear: bear(ev, st.bear),
  story: story(ev, st.story), truth: truth(ev, st.truth), stone: stone(ev, st.stone), sold: sold(ev, st.sold), hate: hate(ev, st.hate), snap: snap(ev, st.snap),
  tunnel: tunnel(ev, st.tunnel), blast: blast(ev, st.blast), news: news(ev, st.news), cellar: cellar(ev, st.cellar), fog: fogScene(ev, st.fog), beast: beast(ev, st.beast),
  snapT: snapT(ev, st.snapT), mask: maskScene(ev, st.mask), found: found(ev, st.found),
});
