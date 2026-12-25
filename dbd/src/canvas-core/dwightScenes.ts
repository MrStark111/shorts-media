// DWIGHT FAIRFIELD · episode 3 scenes, in the series hand (scratchKit: coloured scratchboard).
// Lore sources: DBD wiki "Dwight Fairfield" (official bio), Tome 3 "A Story By Any Other Name"
// (Memories 2112-2121), Arcus 723 and Arcus 732. See voice/dwight_script.py for the line-by-line sources.
// Dwight's look follows his DBD model (off-white short-sleeved shirt, dark tie with thin orange stripes,
// black glasses, messy dark hair, black trousers). Lazar, Rose, the boss and the coworkers have no official
// art: they are drawn as plain office figures, named by tags.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { TAU, clamp, path, lin, rad, flat, sum, type Reg } from "./scratchKit";
import { SANS } from "./legionLooks";
import { tag, type SceneDef } from "./legionScenes";

const CLAY = "#ece6d9";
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

// ---------------------------------------------------------------- people (feet at x,y; height h): flat shapes painted into a board's regions
type Fig = { x: number; y: number; h: number; shirt: string; pants: string; skin: string; hair: string; arms?: [number, number]; long?: boolean; skirt?: boolean; hairLong?: boolean; suit?: string };
const fig = (g: Ctx, o: Fig) => {
  const u = o.h / 100, X = (d: number) => o.x + d * u, Y = (d: number) => o.y - d * u, [aL, aR] = o.arms ?? [0.1, 0.1];
  g.fillStyle = o.pants;
  if (o.skirt) fillP(g, [[X(-9), Y(50)], [X(9), Y(50)], [X(12), Y(26)], [X(-12), Y(26)]]);
  fillP(g, [[X(-9), Y(50)], [X(-1), Y(50)], [X(-1.5), Y(0)], [X(-7), Y(0)]]); fillP(g, [[X(1), Y(50)], [X(9), Y(50)], [X(7), Y(0)], [X(1.5), Y(0)]]);
  g.fillStyle = o.suit ?? o.shirt; fillP(g, [[X(-11), Y(84)], [X(11), Y(84)], [X(9.5), Y(48)], [X(-9.5), Y(48)]]);
  const arm = (sd: number, a: number) => { const sx = X(sd * 10.4), sy = Y(82), ex = sx + sd * Math.sin(a) * 36 * u, ey = sy + Math.cos(a) * 36 * u, mx = mix(sx, ex, o.long || o.suit ? 1 : 0.32), my = mix(sy, ey, o.long || o.suit ? 1 : 0.32);
    g.lineCap = "round"; g.lineWidth = 4.4 * u; g.strokeStyle = o.skin; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = o.suit ?? o.shirt; g.lineWidth = 4.8 * u; g.beginPath(); g.moveTo(sx, sy); g.lineTo(mx, my); g.stroke();
    g.fillStyle = o.skin; g.beginPath(); g.arc(ex, ey, 2.6 * u, 0, TAU); g.fill(); };
  arm(-1, aL); arm(1, aR);
  g.fillStyle = o.skin; g.fillRect(X(-2.4), Y(88), 4.8 * u, 5 * u); g.beginPath(); g.ellipse(o.x, Y(93), 6.4 * u, 8 * u, 0, 0, TAU); g.fill();
  g.fillStyle = o.hair; g.beginPath(); g.ellipse(o.x, Y(97.5), 7 * u, 4.6 * u, 0, Math.PI, TAU); g.fill();
  if (o.hairLong) fillP(g, [[X(-7), Y(98)], [X(-8.5), Y(80)], [X(-5), Y(80)], [X(-5), Y(95)], [X(5), Y(95)], [X(5), Y(80)], [X(8.5), Y(80)], [X(7), Y(98)]]);
  else { for (let i = -3; i <= 3; i++) fillP(g, [[X(i * 2 - 1.6), Y(100)], [X(i * 2 + 0.4), Y(104 + (i % 2 ? 1.4 : 0))], [X(i * 2 + 1.8), Y(100)]]); }
};
// Dwight's marks, after the wash: tie with stripes, glasses, eyes
const dwightMarks = (c: Ctx, x: number, y: number, h: number, look = 0) => {
  const u = h / 100, Y = (d: number) => y - d * u;
  c.fillStyle = "#24242c"; fillP(c, [[x - 1.3 * u, Y(87)], [x + 1.3 * u, Y(87)], [x + 2 * u, Y(58)], [x, Y(55)], [x - 2 * u, Y(58)]]);
  if (u > 2.2) { c.strokeStyle = "rgba(232,150,70,0.9)"; c.lineWidth = Math.max(1, 0.35 * u); for (let d = 62; d < 86; d += 3.4) { c.beginPath(); c.moveTo(x - 1.8 * u, Y(d - 1)); c.lineTo(x + 1.8 * u, Y(d + 1)); c.stroke(); } }
  c.fillStyle = "#f3ecd8"; fillP(c, [[x - 3.6 * u, Y(86)], [x, Y(84)], [x - 1 * u, Y(80.5)]]); fillP(c, [[x + 3.6 * u, Y(86)], [x, Y(84)], [x + 1 * u, Y(80.5)]]);
  const ey = Y(93.5), lw = Math.max(1.6, 0.9 * u);
  c.fillStyle = "#3a2216"; for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 2.7 * u + look * u, ey, Math.max(1, 0.9 * u), 0, TAU); c.fill(); }
  c.strokeStyle = "#0b0a09"; c.lineWidth = lw; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(x + s * 2.7 * u - 2.4 * u, ey - 1.7 * u, 4.8 * u, 3.4 * u, 0.8 * u); c.stroke(); }
  c.beginPath(); c.moveTo(x - 0.3 * u, ey - 0.6 * u); c.lineTo(x + 0.3 * u, ey - 0.6 * u); c.stroke();
};
const face = (c: Ctx, x: number, y: number, h: number, mood: "calm" | "shout" | "laugh" | "sad" = "calm") => {
  const u = h / 100, ey = y - 93.5 * u; c.fillStyle = "#1a1210";
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 2.6 * u, ey, Math.max(1, 0.8 * u), 0, TAU); c.fill(); }
  c.strokeStyle = "#1a1210"; c.lineWidth = Math.max(1.4, 0.6 * u);
  if (mood === "shout") { c.beginPath(); c.moveTo(x - 4.6 * u, ey - 3.4 * u); c.lineTo(x - 1 * u, ey - 1.8 * u); c.moveTo(x + 4.6 * u, ey - 3.4 * u); c.lineTo(x + 1 * u, ey - 1.8 * u); c.stroke(); c.fillStyle = "#3a0e0c"; c.beginPath(); c.ellipse(x, y - 88 * u, 2.6 * u, 2.2 * u, 0, 0, TAU); c.fill(); }
  else if (mood === "laugh") { c.fillStyle = "#3a0e0c"; c.beginPath(); c.arc(x, y - 89 * u, 2.6 * u, 0, Math.PI); c.fill(); }
  else if (mood === "sad") { c.beginPath(); c.arc(x, y - 86.6 * u, 2 * u, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke(); }
  else { c.beginPath(); c.moveTo(x - 1.6 * u, y - 88.5 * u); c.lineTo(x + 1.6 * u, y - 88.5 * u); c.stroke(); }
};
// shared figure regions: 20 Dwight's shirt, 21 trousers, 22 skin, 23 dark hair, 24 suit grey, 25 blouse, 26 kids' tones, 27 skin 2, 28 hair 2
const FIG: Record<number, Reg> = {
  20: { lit: "#ece4cc", shade: "#9a917a", cut: 0.42, tone: flat(0.85), flow: 1.45, grain: 0.15 },
  21: { lit: "#34343c", shade: "#121216", tone: flat(0.3), flow: Math.PI / 2 },
  22: { lit: "#f0c8a8", shade: "#a8735a", cut: 0.35, tone: flat(0.9), flow: 1.2, grain: 0.05 },
  23: { lit: "#3a2c24", shade: "#120c0a", tone: flat(0.3), flow: 0.5, grain: 0.3 },
  24: { lit: "#6a6e78", shade: "#2a2c34", tone: flat(0.5), flow: 1.4 },
  25: { lit: "#c86a7a", shade: "#5e2a34", tone: flat(0.62), flow: 1.4 },
  26: { lit: "#6a8ab8", shade: "#2a3a5a", tone: flat(0.55), flow: 1.2 },
  27: { lit: "#b98260", shade: "#6a4430", cut: 0.4, tone: flat(0.75), flow: 1.2 },
  28: { lit: "#8a5a2a", shade: "#3a2410", tone: flat(0.5), flow: 0.5, grain: 0.3 },
};
const ink: Reg = { lit: "#111", shade: "#000", tone: flat(0), ink: true };
const dw = (x: number, y: number, h: number, arms?: [number, number]): Fig => ({ x, y, h, shirt: "", pants: "", skin: "", hair: "", arms });
const paintDw = (g: Ctx, R: (n: number) => string, o: Fig) => fig(g, { ...o, shirt: R(20), pants: R(21), skin: R(22), hair: R(23) });
const tree = (g: Ctx, x: number, y: number, w: number, h: number, lean = 0) => fillP(g, [[x - w / 2 + lean, y - h], [x + w / 2 + lean, y - h], [x + w * 0.6, y], [x - w * 0.6, y]]);
const woodsRegs = (seed: number, sky: [string, string], a = 0.5): Record<number, Reg> => ({
  1: { lit: sky[0], shade: sky[1], tone: rad(540, 700, 1100, a, 0.05), flow: 0.06 }, 2: { lit: "#2e3a30", shade: "#0b0f0c", tone: lin(0, 0, 0, 1500, 0.32, 0.08), flow: Math.PI / 2, grain: 0.3 },
  3: { lit: "#465034", shade: "#141810", tone: lin(0, 1250, 0, 1920, 0.4, 0.1), flow: 0.1 }, ...FIG,
});
const paintWoods = (g: Ctx, R: (n: number) => string, seed: number, horizon = 1300) => {
  g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); const r = rng(seed); g.fillStyle = R(2);
  for (let i = 0; i < 9; i++) { const x = r() * 1080, w = 30 + r() * 90; tree(g, x, horizon + 20, w, horizon + 80, (r() - 0.5) * 50); }
  g.fillStyle = R(3); fillP(g, [[0, horizon], [1080, horizon - 30], [1080, 1920], [0, 1920]]);
};

// ======================================================================= FOLLOW · in the fog, the others walk behind him (DBD bio: others follow his firm directions)
const follow: SceneDef = {
  spec: { key: "d:follow", focus: [540, 1000], seed: 101, regs: { ...woodsRegs(1, ["#5a6e70", "#141e20"], 0.6) },
    paint: (g, R) => { paintWoods(g, R, 11, 1250);
      fig(g, { x: 250, y: 1420, h: 360, shirt: R(26), pants: R(21), skin: R(27), hair: R(23), arms: [0.1, 0.2] });
      fig(g, { x: 830, y: 1400, h: 340, shirt: R(25), pants: R(26), skin: R(22), hair: R(28), hairLong: true, arms: [0.2, 0.1] });
      fig(g, { x: 400, y: 1360, h: 280, shirt: R(24), pants: R(21), skin: R(22), hair: R(28) });
      paintDw(g, R, dw(560, 1700, 640, [0.15, 1.2])); },
    over: (c) => { dwightMarks(c, 560, 1700, 640, 0.4); face(c, 250, 1420, 360); face(c, 830, 1400, 340); face(c, 400, 1360, 280); } },
  live: (c, t, f) => { const u = 640 / 100, hx = 560 + 10.4 * u + Math.sin(1.2) * 36 * u, hy = 1700 - 82 * u + Math.cos(1.2) * 36 * u; c.save(); c.globalCompositeOperation = "lighter";
    const fl = 0.8 + 0.2 * Math.sin(f * 1.7) * Math.sin(f * 0.43), g = c.createLinearGradient(hx, hy, hx + 700, hy - 300); g.addColorStop(0, `rgba(255,245,210,${0.5 * fl})`); g.addColorStop(1, "rgba(255,245,210,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(hx, hy - 8); c.lineTo(hx + 760, hy - 560); c.lineTo(hx + 760, hy + 80); c.lineTo(hx, hy + 8); c.fill(); c.restore();
    fog(c, f, 900, 1800, 0.2); },
  cam: (t) => ({ z: 1.12 - 0.06 * ease(clamp(t / 3.5)), x: 560, y: 1080 }),
};

// ======================================================================= SCHOOL · high school, scrawny, invisible (bio)
const school = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:school", focus: [540, 1000], seed: 103,
    regs: { 1: { lit: "#d8d0b4", shade: "#7a7058", cut: 0.45, tone: lin(0, 0, 0, 1300, 0.85, 0.45), flow: 0 }, 2: { lit: "#4a7a8a", shade: "#1a2e36", cut: 0.45, tone: lin(0, 600, 0, 1400, 0.72, 0.3), flow: Math.PI / 2 }, 3: { lit: "#a89070", shade: "#4a3a28", tone: lin(0, 1400, 0, 1920, 0.6, 0.25), flow: 0.05 }, 4: ink, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1400); g.fillStyle = R(2); for (let i = 0; i < 9; i++) fillP(g, [[i * 124 - 20, 560], [i * 124 + 96, 560], [i * 124 + 96, 1400], [i * 124 - 20, 1400]]);
      g.fillStyle = R(4); for (let i = 0; i < 9; i++) { g.fillRect(i * 124 - 24, 560, 8, 840); for (let k = 0; k < 4; k++) g.fillRect(i * 124 + 10, 600 + k * 16, 60, 6); }
      g.fillStyle = R(3); g.fillRect(0, 1400, 1080, 520);
      // the cool kids in a group on the right, laughing; him alone on the left with his books
      fig(g, { x: 760, y: 1640, h: 560, shirt: R(25), pants: R(26), skin: R(22), hair: R(28), hairLong: true, arms: [0.2, 0.3] });
      fig(g, { x: 900, y: 1660, h: 600, shirt: R(26), pants: R(21), skin: R(27), hair: R(23), arms: [0.5, 0.1] });
      fig(g, { x: 640, y: 1620, h: 540, shirt: R(24), pants: R(26), skin: R(22), hair: R(23), arms: [0.1, 0.6] });
      paintDw(g, R, dw(260, 1780, 620, [0.5, 0.5])); },
    over: (c) => { dwightMarks(c, 260, 1780, 620, 1); face(c, 760, 1640, 560, "laugh"); face(c, 900, 1660, 600, "laugh"); face(c, 640, 1620, 540, "laugh");
      c.fillStyle = "#8a2a1e"; c.fillRect(200, 1780 - 64 * 6.2, 120, 34); c.fillStyle = "#2a4a3a"; c.fillRect(210, 1780 - 69.5 * 6.2, 104, 32); } },
  live: (c, t, f) => { tag(c, "LYCÉE", 420, 560, t, 0.3, 66, -0.03); const p = clamp((t - 2.2) / 1.2); if (p > 0) { c.save(); c.globalAlpha = 0.5 * p; c.fillStyle = "#0b0a09"; c.fillRect(0, 0, 1080, 1920); c.restore(); glow(c, 260, 1200, 360, "255,240,200", 0.3 * p); } },
  cam: still(420, 1100, 1.06, 0.1, 5),
});

// ======================================================================= TRYOUT · cut from football, ignored by basketball, grades below average (bio)
const tryout = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:tryout", focus: [540, 900], seed: 105,
    regs: { 1: { lit: "#3a6a3a", shade: "#12240f", tone: lin(0, 0, 0, 1920, 0.55, 0.2), flow: 0.02 }, 2: { lit: "#e8dcb8", shade: "#a08e66", cut: 0.5, tone: lin(150, 300, 900, 1300, 0.95, 0.65), flow: 0.02, grain: 0.05 }, 3: { lit: "#e8e0c8", shade: "#8a8270", tone: flat(0.9) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); for (let y = 140; y < 1920; y += 260) g.fillRect(0, y, 1080, 10); g.fillStyle = R(2); fillP(g, [[150, 300], [930, 280], [940, 1300], [160, 1320]]); },
    over: (c) => { c.save(); c.translate(545, 360); c.rotate(-0.02); c.fillStyle = "#141110"; c.textAlign = "center"; c.font = SANS(58); c.fillText("ÉQUIPE DE FOOTBALL", 0, 0);
      c.font = `italic 600 48px Georgia, serif`; c.textAlign = "left"; ["M. Johnson", "T. Reed", "K. Miller", "B. Hart", "D. Fairfield", "S. Cole"].forEach((n, i) => c.fillText(`${i + 1}.  ${n}`, -300, 110 + i * 92)); c.restore(); } },
  live: (c, t, f) => { const lf = f - start;
    if (lf >= ev.football - start) { const p = clamp((lf - (ev.football - start)) / 8); c.strokeStyle = "#c8202a"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(220, 826); c.lineTo(220 + 420 * p, 820); c.stroke(); }
    stamp(c, "RECALÉ", 700, 900, 84, lf, ev.football - start + 6);
    bubble(c, "BASKET : NON.", 560, 1080, 54, t, (ev.basket - start) / 30);
    if (lf >= ev.moyenne - start - 6) { const p = ease(clamp((lf - (ev.moyenne - start - 6)) / 10)); c.save(); c.translate(540, 2300 - 760 * p); c.rotate(0.06); c.fillStyle = "#f3ecd8"; c.strokeStyle = "#0b0a09"; c.lineWidth = 5; c.fillRect(-300, -170, 600, 340); c.strokeRect(-300, -170, 600, 340);
      c.fillStyle = "#141110"; c.font = SANS(44); c.textAlign = "center"; c.fillText("BULLETIN", 0, -100); c.font = SANS(36); c.textAlign = "left"; ["Maths", "Anglais", "Histoire"].forEach((m, i) => c.fillText(m, -250, -30 + i * 62));
      c.fillStyle = "#c8202a"; c.font = SANS(54); ["D", "D-", "F"].forEach((m, i) => c.fillText(m, 160, -26 + i * 62)); c.restore(); } },
  cam: still(540, 900, 1.04, 0.08, 6),
});

// ======================================================================= COSTUME · odd jobs, costumes at kids' birthday parties ("kids can be so cruel", Memory 2112)
const costume: SceneDef = {
  spec: { key: "d:costume", focus: [540, 1000], seed: 107,
    regs: { 1: { lit: "#e0b86a", shade: "#7a5a2a", cut: 0.45, tone: rad(540, 700, 900, 0.85, 0.35), flow: 0 }, 2: { lit: "#8a5a3a", shade: "#3a2414", tone: lin(0, 1400, 0, 1920, 0.5, 0.2), flow: 0.05 },
      3: { lit: "#f2d24a", shade: "#9a7a18", cut: 0.45, tone: rad(540, 1100, 400, 0.9, 0.45), flow: 1.4, grain: 0.2 }, 4: { lit: "#f0e8d8", shade: "#a8a090", tone: flat(0.9) }, 5: { lit: "#e05a8a", shade: "#7a2a44", tone: flat(0.7) }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1420); g.fillStyle = R(2); g.fillRect(0, 1400, 1080, 520);
      // him in a yellow chick costume, the head off, under his arm: just his face out of the suit
      g.fillStyle = R(3); fillP(g, [[360, 1820], [330, 1400], [360, 1100], [460, 1000], [620, 1000], [720, 1100], [750, 1400], [720, 1820]]); g.beginPath(); g.ellipse(840, 1250, 120, 110, 0, 0, TAU); g.fill();
      g.fillStyle = R(22); g.beginPath(); g.ellipse(540, 900, 92, 112, 0, 0, TAU); g.fill(); g.fillStyle = R(23); g.beginPath(); g.ellipse(540, 820, 96, 52, 0, Math.PI, TAU); g.fill();
      g.fillStyle = R(4); fillP(g, [[60, 1500], [300, 1500], [300, 1660], [60, 1660]]); g.fillStyle = R(5); fillP(g, [[60, 1480], [300, 1480], [300, 1520], [60, 1520]]);
      for (const [x, h, col] of [[140, 380, 26], [960, 360, 25], [250, 330, 27]] as [number, number, number][]) fig(g, { x, y: 1900, h, shirt: R(col), pants: R(21), skin: R(22), hair: R(28), arms: [0.3, 1.3] }); },
    over: (c) => { c.fillStyle = "#f08a1a"; fillP(c, [[810, 1260], [900, 1240], [810, 1290]]); c.fillStyle = "#0b0a09"; c.beginPath(); c.arc(820, 1210, 12, 0, TAU); c.arc(870, 1210, 12, 0, TAU); c.fill();
      dwightGlasses(c, 540, 900, 1.6); c.strokeStyle = "#1a1210"; c.lineWidth = 4; c.beginPath(); c.arc(540, 980, 26, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke();
      for (const [x, h] of [[140, 380], [960, 360], [250, 330]]) face(c, x, 1900, h, "laugh"); } },
  live: (c, t, f) => { const r = rng(5); for (let i = 0; i < 6; i++) { const x = 120 + i * 170 + 20 * Math.sin(f * 0.04 + i), y = 340 + 40 * Math.sin(f * 0.05 + i * 2); c.strokeStyle = "rgba(20,16,12,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 70); c.lineTo(x + 10, y + 300); c.stroke(); c.fillStyle = ["#d8322a", "#3a7ad8", "#f2c82a", "#3ab86a"][i % 4]; c.beginPath(); c.ellipse(x, y, 52, 64, 0, 0, TAU); c.fill(); r(); }
    tag(c, "PETITS BOULOTS", 540, 230, t, 0.3, 60, 0.03); if (t > 2.6) { const k = Math.floor(t * 4) % 2; c.fillStyle = "#0b0a09"; c.font = SANS(56); c.fillText("HA", 60 + k * 10, 1240); c.fillText("HA", 880, 1350 - k * 10); } },
  cam: still(540, 1000, 1.04, 0.1, 5),
};
const dwightGlasses = (c: Ctx, x: number, y: number, s: number) => { c.strokeStyle = "#0b0a09"; c.lineWidth = 7 * s; c.fillStyle = "rgba(170,210,230,0.18)"; for (const d of [-1, 1]) { c.beginPath(); c.roundRect(x + d * 26 * s - 22 * s, y - 16 * s, 44 * s, 32 * s, 7 * s); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(x - 4 * s, y - 4 * s); c.lineTo(x + 4 * s, y - 4 * s); c.stroke();
  c.fillStyle = "#3a2216"; for (const d of [-1, 1]) { c.beginPath(); c.arc(x + d * 26 * s, y, 6 * s, 0, TAU); c.fill(); } };

// ======================================================================= OFFICE · Peak 22, an ad agency; his job: fake profiles, glowing reviews of the boss (Memories 2112, 2115)
const office = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:office", focus: [540, 1000], seed: 109,
    regs: { 1: { lit: "#b8c0c4", shade: "#4a5256", cut: 0.45, tone: lin(0, 0, 0, 1300, 0.8, 0.4), flow: 0 }, 2: { lit: "#7a6a58", shade: "#2a221a", tone: flat(0.4), flow: 0.02 }, 3: { lit: "#2a2c30", shade: "#0c0c0e", tone: flat(0.25), flow: 0.2 }, 4: { lit: "#dfe8f0", shade: "#8a98a8", tone: flat(0.95) }, 5: ink, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(5); fillP(g, [[60, 200], [1020, 200], [1020, 360], [60, 360]]);
      paintDw(g, R, dw(330, 1900, 900, [0.6, -0.4]));
      g.fillStyle = R(2); fillP(g, [[0, 1360], [1080, 1360], [1080, 1460], [0, 1460]]); g.fillStyle = R(3); fillP(g, [[520, 760], [1000, 760], [1000, 1180], [520, 1180]]); g.fillRect(740, 1180, 40, 180); fillP(g, [[640, 1340], [880, 1340], [860, 1360], [660, 1360]]);
      g.fillStyle = R(4); fillP(g, [[548, 788], [972, 788], [972, 1152], [548, 1152]]); },
    over: (c) => { c.fillStyle = "#f3e7b8"; c.font = SANS(92); c.textAlign = "center"; c.fillText("PEAK 22", 540, 312); c.textAlign = "left"; dwightMarks(c, 330, 1900, 900, 1.6);
      c.fillStyle = "#3a4a5a"; c.font = SANS(32); c.fillText("AVIS CLIENTS", 580, 840); } },
  live: (c, t, f) => { const lf = f - start, at = ev.avis - start - 12;
    for (let i = 0; i < 3; i++) { const p = clamp((lf - at - i * 14) / 6); if (p <= 0) continue; const y = 900 + i * 86; c.fillStyle = "#e8a81a"; c.font = SANS(44); c.fillText("★★★★★".slice(0, Math.ceil(5 * p)), 580, y); c.fillStyle = "#2a3440"; c.font = SANS(26); c.fillText(["« Lazar est un génie »", "« Un visionnaire ! »", "« Meilleur patron »"][i], 580, y + 34); }
    const k = Math.floor(f / 4) % 2; c.fillStyle = "rgba(20,20,24,0.9)"; c.fillRect(560, 1300 - k * 6, 180, 26); c.font = SANS(30); c.fillStyle = "#0b0a09"; if (k) c.fillText("clac clac", 760, 1290);
    tag(c, "AGENCE DE PUB", 540, 470, t, 0.6, 52, -0.03); },
  cam: still(560, 1000, 1.04, 0.1, 6),
});

// ======================================================================= LAZAR · the narcissist boss: slams desks, screams, calls him "Dwitch" (Memories 2112, 2115)
const lazar = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:lazar", focus: [700, 900], seed: 111,
    regs: { 1: { lit: "#a8b0b4", shade: "#3a4246", cut: 0.45, tone: rad(700, 700, 900, 0.75, 0.3), flow: 0 }, 2: { lit: "#6a5644", shade: "#241a12", tone: flat(0.4), flow: 0.02 }, 3: { lit: "#e0e0e0", shade: "#909090", tone: flat(0.85), flow: 1.4 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920);
      fig(g, { x: 700, y: 2050, h: 1500, shirt: R(3), pants: R(21), skin: R(22), hair: R(28), suit: R(24), arms: [0.4, 0.9] });
      g.fillStyle = R(3); fillP(g, [[640, 2050 - 84 * 15], [760, 2050 - 84 * 15], [700, 2050 - 62 * 15]]);
      paintDw(g, R, dw(170, 1900, 520, [0.3, 0.3]));
      g.fillStyle = R(2); fillP(g, [[0, 1600], [1080, 1560], [1080, 1920], [0, 1920]]); },
    over: (c) => { face(c, 700, 2050, 1500, "shout"); dwightMarks(c, 170, 1900, 520, 1.5); c.fillStyle = "#8a1a1a"; fillP(c, [[690, 2050 - 82 * 15], [710, 2050 - 82 * 15], [716, 2050 - 60 * 15], [700, 2050 - 56 * 15], [684, 2050 - 60 * 15]]); } },
  live: (c, t, f) => { const lf = f - start, hs = (ev.hurle - start) / 30;
    if (t > hs) { const k = Math.sin(f * 2.4) * 6; c.strokeStyle = "#0b0a09"; c.lineWidth = 9; c.lineCap = "round"; for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.32, r0 = 330 + k; c.beginPath(); c.moveTo(700 + Math.cos(a) * r0, 800 + Math.sin(a) * r0 * 0.6); c.lineTo(700 + Math.cos(a) * (r0 + 120), 800 + Math.sin(a) * (r0 + 120) * 0.6); c.stroke(); } }
    tag(c, "LAZAR", 760, 260, t, 0.3, 70, 0.03); bubble(c, "DWITCH !", 330, 1180, 80, t, (ev.dwitch - start) / 30 - 0.15, true);
    if (lf > 0) { const sh = lf % 40 < 3 ? 8 : 0; c.translate(sh, 0); } },
  cam: (t) => ({ z: 1.04 + 0.08 * ease(clamp(t / 5)) + (Math.floor(t * 30) % 40 < 3 ? 0.01 : 0), x: 560, y: 960 }),
});

// ======================================================================= ROSE · he wastes the investors' money; Rose, his friend, takes the fall (Memories 2118, 2119)
const rose = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:rose", focus: [540, 1000], seed: 113,
    regs: { 1: { lit: "#9aa4a8", shade: "#343c40", cut: 0.45, tone: lin(0, 0, 0, 1400, 0.7, 0.3), flow: 0 }, 2: { lit: "#6a5644", shade: "#241a12", tone: lin(0, 1400, 0, 1920, 0.5, 0.2), flow: 0.05 }, 3: { lit: "#b8945a", shade: "#5a4424", tone: flat(0.6), flow: 0.1 }, 4: { lit: "#3a8a4a", shade: "#14361c", tone: flat(0.6) }, 5: ink, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1400); g.fillStyle = R(2); g.fillRect(0, 1400, 1080, 520); g.fillStyle = R(5); fillP(g, [[820, 500], [1060, 500], [1060, 1420], [820, 1420]]);
      fig(g, { x: 560, y: 1700, h: 820, shirt: R(25), pants: R(21), skin: R(27), hair: R(28), hairLong: true, skirt: true, arms: [0.5, 0.5] });
      g.fillStyle = R(3); fillP(g, [[440, 1180], [680, 1180], [690, 1360], [430, 1360]]);
      fig(g, { x: 870, y: 1700, h: 700, shirt: R(24), pants: R(21), skin: R(22), hair: R(23), suit: R(24), arms: [0.2, 0.2] });
      paintDw(g, R, dw(160, 1760, 560, [0.1, 0.1])); },
    over: (c) => { face(c, 560, 1700, 820, "sad"); face(c, 870, 1700, 700); dwightMarks(c, 160, 1760, 560, 1.4); c.fillStyle = "#c9a24a"; c.fillRect(440, 1260, 250, 10); c.fillStyle = "#c8c0a8"; c.fillRect(480, 1150, 60, 40); c.fillStyle = "#5a7a3a"; c.beginPath(); c.arc(620, 1150, 30, 0, TAU); c.fill(); } },
  live: (c, t, f) => { const r = rng(17); for (let i = 0; i < 26; i++) { const x0 = r() * 1080, sp = 3 + r() * 3, ph = r() * TAU, y = ((r() * 1900 + f * sp) % 2000) - 60, x = x0 + Math.sin(f * 0.06 + ph) * 50; c.save(); c.translate(x, y); c.rotate(f * 0.05 + ph); c.fillStyle = "#6aa86a"; c.fillRect(-34, -16, 68, 32); c.strokeStyle = "#2a5a2a"; c.lineWidth = 3; c.strokeRect(-28, -11, 56, 22); c.fillStyle = "#2a5a2a"; c.font = SANS(18); c.textAlign = "center"; c.fillText("$", 0, 7); c.restore(); }
    tag(c, "ROSE", 560, 760, t, (ev.rose - start) / 30, 64, -0.04); stamp(c, "VIRÉE", 560, 520, 78, f - start, ev.renvoyer - start + 4, 0.12); },
  cam: still(540, 1100, 1.04, 0.1, 6),
});

// ======================================================================= COFFEE · the laughing drug in Lazar's coffee; "nothing bad will happen" (Memories 2120, 2121)
const coffee = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:coffee", focus: [540, 1100], seed: 115,
    regs: { 1: { lit: "#5a4a3a", shade: "#1a120c", tone: rad(540, 1000, 900, 0.5, 0.08), flow: 0.1 }, 2: { lit: "#8a6a4a", shade: "#3a2818", tone: lin(0, 1300, 0, 1920, 0.6, 0.25), flow: 0.03 }, 3: { lit: "#f0ece4", shade: "#a8a49c", cut: 0.5, tone: rad(440, 1100, 300, 0.95, 0.55), flow: Math.PI / 2 }, 4: { lit: "#5a3418", shade: "#22120a", tone: flat(0.35) }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1300); g.fillStyle = R(2); g.fillRect(0, 1300, 1080, 620);
      g.fillStyle = R(3); fillP(g, [[300, 900], [700, 900], [670, 1500], [330, 1500]]); g.lineWidth = 54; g.strokeStyle = R(3); g.beginPath(); g.ellipse(720, 1160, 90, 140, 0, -1.3, 1.3); g.stroke();
      g.fillStyle = R(4); g.beginPath(); g.ellipse(500, 910, 196, 34, 0, 0, TAU); g.fill();
      // his hand and forearm come in from the top right, a little vial tipped over the mug
      g.lineCap = "round"; g.strokeStyle = R(22); g.lineWidth = 110; g.beginPath(); g.moveTo(1200, 260); g.lineTo(800, 560); g.stroke(); g.strokeStyle = R(20); g.lineWidth = 120; g.beginPath(); g.moveTo(1300, 180); g.lineTo(1080, 340); g.stroke();
      g.fillStyle = R(22); g.beginPath(); g.ellipse(760, 600, 80, 64, -0.6, 0, TAU); g.fill(); },
    over: (c) => { c.fillStyle = "#c8202a"; c.font = SANS(76); c.textAlign = "center"; c.fillText("BOSS", 500, 1240); c.textAlign = "left"; c.fillStyle = "#4a2a5a"; c.save(); c.translate(860, 520); c.rotate(-0.65); c.fillRect(-60, -18, 120, 36); c.restore(); } },
  live: (c, t, f) => { const lf = f - start, at = ev.verse - start, tip = ease(clamp((lf - at + 20) / 14));
    c.save(); c.translate(690, 640); c.rotate(-0.4 + 1.9 * tip); c.fillStyle = "rgba(200,240,210,0.6)"; c.strokeStyle = "#0b0a09"; c.lineWidth = 4; c.fillRect(-20, -90, 40, 110); c.strokeRect(-20, -90, 40, 110); c.fillStyle = "#4ad88a"; c.fillRect(-16, -30, 32, 46); c.fillStyle = "#6a4a2a"; c.fillRect(-22, -110, 44, 22); c.restore();
    if (lf > at) { const r = rng(9); for (let i = 0; i < 40; i++) { const d = (lf - at) * (3 + r() * 5) - i * 6; if (d < 0 || d > 260) continue; c.fillStyle = "#6ae8a0"; c.beginPath(); c.arc(600 + (r() - 0.5) * 40 + Math.sin(d * 0.05 + i) * 10, 700 + d, 6 + r() * 6, 0, TAU); c.fill(); }
      const bub = clamp((lf - at - 20) / 20); for (let i = 0; i < 8; i++) { const y = 900 - ((lf * 2 + i * 30) % 180); c.strokeStyle = `rgba(150,240,190,${0.7 * bub})`; c.lineWidth = 3; c.beginPath(); c.arc(400 + i * 28, y, 10 + (i % 3) * 5, 0, TAU); c.stroke(); } }
    if (lf > ev.rire - start) { const k = Math.floor(f / 5) % 2; c.fillStyle = "#4ad88a"; c.strokeStyle = "#0b0a09"; c.lineWidth = 8; c.font = SANS(96); for (const [x, y, s] of [[110, 380, 0], [240, 1700, 1], [760, 1720, 0]]) { const yy = y + (k === s ? -12 : 0); c.strokeText("HA HA", x, yy); c.fillText("HA HA", x, yy); } }
    bubble(c, "RIEN DE GRAVE !", 360, 260, 54, t, (ev.promet - start) / 30 - 0.9); },
  cam: still(540, 1000, 1.06, 0.1, 7),
});

// ======================================================================= CRASH · it all goes wrong: the agency shuts down, colleagues lose their jobs (Arcus 723)
const crash = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:crash", focus: [540, 1000], seed: 117,
    regs: { 1: { lit: "#4a5256", shade: "#14181a", tone: lin(0, 0, 0, 1500, 0.4, 0.12), flow: 0 }, 2: { lit: "#3a3028", shade: "#120e0a", tone: flat(0.3), flow: 0.05 }, 3: { lit: "#b8945a", shade: "#5a4424", tone: flat(0.6), flow: 0.1 }, 5: ink, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1500); g.fillStyle = R(2); g.fillRect(0, 1500, 1080, 420); g.fillStyle = R(5); fillP(g, [[300, 420], [780, 420], [780, 1500], [300, 1500]]);
      for (const [x, h, col, hl] of [[160, 900, 26, false], [900, 940, 25, true], [700, 760, 24, false]] as [number, number, number, boolean][]) { fig(g, { x, y: 1880, h, shirt: R(col), pants: R(21), skin: R(x > 800 ? 27 : 22), hair: R(28), hairLong: hl, arms: [0.5, 0.5] }); g.fillStyle = R(3); fillP(g, [[x - h * 0.14, 1880 - h * 0.62], [x + h * 0.14, 1880 - h * 0.62], [x + h * 0.15, 1880 - h * 0.44], [x - h * 0.15, 1880 - h * 0.44]]); }
      paintDw(g, R, dw(470, 1700, 540, [0.05, 0.05])); },
    over: (c) => { for (const [x, h] of [[160, 900], [900, 940], [700, 760]]) face(c, x, 1880, h, "sad"); dwightMarks(c, 470, 1700, 540, 0); c.fillStyle = "#f3e7b8"; c.font = SANS(70); c.textAlign = "center"; c.fillText("PEAK 22", 540, 360); c.textAlign = "left"; } },
  live: (c, t, f) => { const lf = f - start, at = ev.ferme - start; if (lf > at - 6) { const p = ease(clamp((lf - at + 6) / 10)); c.save(); c.strokeStyle = "#e8c02a"; c.lineWidth = 60; c.lineCap = "butt"; for (const [a, y] of [[0.35, 700], [-0.3, 980]] as [number, number][]) { c.save(); c.translate(540, y); c.rotate(a); c.beginPath(); c.moveTo(-700 * p, 0); c.lineTo(700 * p, 0); c.stroke(); c.fillStyle = "#0b0a09"; c.font = SANS(34); c.textAlign = "center"; for (let x = -600; x < 600 * p; x += 260) c.fillText("FERMÉ", x + 130, 12); c.restore(); } c.restore(); }
    stamp(c, "FERMÉ", 540, 1180, 120, lf, at + 10, -0.12); },
  cam: still(540, 1050, 1.04, 0.1, 5),
});

// ======================================================================= SETTLE · millions to keep quiet; he wants a letter of apology; they refuse; he refuses the money (Arcus 732)
const settle = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:settle", focus: [540, 1000], seed: 119,
    regs: { 1: { lit: "#3a3a44", shade: "#101014", tone: rad(540, 900, 900, 0.5, 0.1), flow: 0.1 }, 2: { lit: "#6a4a32", shade: "#2a1c12", tone: lin(0, 1200, 0, 1920, 0.6, 0.3), flow: 0.02 }, 3: { lit: "#6aa86a", shade: "#2a4a2a", cut: 0.45, tone: flat(0.7), flow: 0 }, 4: { lit: "#f0e8d4", shade: "#a8a088", tone: flat(0.92) }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920);
      paintDw(g, R, dw(540, 1500, 760, [0.4, 0.4]));
      g.fillStyle = R(2); fillP(g, [[-40, 1180], [1120, 1180], [1120, 1920], [-40, 1920]]);
      g.fillStyle = R(3); for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) fillP(g, [[120 + s * 150, 1500 - i * 40], [250 + s * 150, 1500 - i * 40], [250 + s * 150, 1530 - i * 40], [120 + s * 150, 1530 - i * 40]]);
      g.fillStyle = R(4); fillP(g, [[690, 900], [960, 880], [975, 1260], [705, 1275]]); },
    over: (c) => { dwightMarks(c, 540, 1500, 760, 0); c.strokeStyle = "rgba(20,40,20,0.7)"; c.lineWidth = 2; for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) c.strokeRect(126 + s * 150, 1504 - i * 40, 118, 22);
      c.save(); c.translate(832, 1080); c.rotate(-0.06); c.fillStyle = "#141110"; c.font = SANS(36); c.textAlign = "center"; c.fillText("LETTRE", 0, -60); c.fillText("D'EXCUSES", 0, -16); c.font = SANS(110); c.fillStyle = "#c8202a"; c.fillText("?", 0, 110); c.restore(); } },
  live: (c, t, f) => { const lf = f - start; tag(c, "DES MILLIONS", 300, 1250, t, (ev.millions - start) / 30, 52, -0.05);
    stamp(c, "REFUSÉ", 832, 1120, 54, lf, ev.excuses - start + 30, 0.2);
    if (lf > ev.refuse - start - 8) { const p = ease(clamp((lf - (ev.refuse - start - 8)) / 14)); c.save(); c.globalAlpha = 0.9; c.fillStyle = "#0b0a09"; c.font = SANS(90); c.textAlign = "center"; c.strokeStyle = "#f3e7b8"; c.lineWidth = 10; c.strokeText("NON.", 540, 520 - 30 * p); c.fillText("NON.", 540, 520 - 30 * p); c.restore(); c.strokeStyle = "#c8202a"; c.lineWidth = 14; c.beginPath(); c.moveTo(100, 1300); c.lineTo(100 + 520 * p, 1560); c.moveTo(620, 1300); c.lineTo(620 - 520 * p, 1560); c.stroke(); } },
  cam: still(540, 1100, 1.04, 0.1, 8),
});

// ======================================================================= WOODS · years of odd jobs later, the boss leads the team into the woods (bio)
const woods: SceneDef = {
  spec: { key: "d:woods", focus: [540, 1100], seed: 121, regs: { ...woodsRegs(2, ["#c89a5a", "#4a3420"], 0.75) },
    paint: (g, R) => { paintWoods(g, R, 22, 1320);
      const cols: [number, number, number][] = [[26, 21, 22], [25, 26, 27], [24, 21, 22], [26, 24, 27]];
      fig(g, { x: 820, y: 1440, h: 360, shirt: R(24), pants: R(21), skin: R(22), hair: R(28), arms: [0.2, 1.6] });
      cols.forEach(([s, p, k], i) => fig(g, { x: 640 - i * 120, y: 1500 + i * 40, h: 330 + i * 20, shirt: R(s), pants: R(p), skin: R(k), hair: R(i % 2 ? 28 : 23), hairLong: i === 1, arms: [0.15, 0.15] }));
      paintDw(g, R, dw(160, 1720, 460, [0.1, 0.2])); },
    over: (c) => { face(c, 820, 1440, 360, "laugh"); dwightMarks(c, 160, 1720, 460, 1); c.fillStyle = "#6a4a2a"; c.fillRect(560 - 30, 1500 - 66 * 3.3, 60, 70); } },
  live: (c, t, f) => { tag(c, "WEEK-END DE COHÉSION", 540, 300, t, 1.2, 50, -0.03); tag(c, "LE PATRON", 820, 880, t, 0.6, 40, 0.04); fog(c, f, 1200, 1700, 0.1, "255,220,180"); },
  cam: (t) => ({ z: 1.06 + 0.06 * ease(clamp(t / 6)), x: 520 + 40 * ease(clamp(t / 6)), y: 1180 }),
};

// ======================================================================= MOONSHINE · deep in the woods, the boss's family moonshine; Dwight takes a sip (bio)
const moonshine = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:moon", focus: [540, 1100], seed: 123,
    regs: { ...woodsRegs(3, ["#2a3a4a", "#0a1016"], 0.4), 4: { lit: "#c8b890", shade: "#5a4c30", cut: 0.45, tone: rad(760, 1200, 260, 0.9, 0.4), flow: Math.PI / 2 }, 5: { lit: "#e89a3a", shade: "#7a3a10", tone: flat(0.9) } },
    paint: (g, R) => { paintWoods(g, R, 33, 1340);
      paintDw(g, R, dw(360, 1900, 1000, [0.2, 2.6]));
      g.fillStyle = R(4); fillP(g, [[660, 1420], [700, 1300], [700, 1240], [820, 1240], [820, 1300], [860, 1420], [860, 1700], [660, 1700]]); g.lineWidth = 26; g.strokeStyle = R(4); g.beginPath(); g.ellipse(870, 1360, 60, 90, 0, -1.4, 1.4); g.stroke(); },
    over: (c) => { dwightMarks(c, 360, 1900, 1000, 0.5); c.fillStyle = "#141110"; c.font = SANS(78); c.textAlign = "center"; c.fillText("XXX", 760, 1530); c.textAlign = "left"; c.fillStyle = "#3a2a1a"; c.fillRect(705, 1206, 110, 40); } },
  live: (c, t, f) => { const lf = f - start, at = ev.gorgee - start; glow(c, 760, 1500, 520, "255,170,80", 0.3 + 0.06 * Math.sin(f * 0.8)); glow(c, 540, 1800, 400, "255,150,60", 0.25 + 0.08 * Math.sin(f * 1.3));
    const u = 10, hx = 360 + 10.4 * u + Math.sin(2.6) * 36 * u, hy = 1900 - 82 * u + Math.cos(2.6) * 36 * u; c.fillStyle = "#e8e4dc"; c.strokeStyle = "#0b0a09"; c.lineWidth = 4; fillP(c, [[hx - 40, hy - 70], [hx + 40, hy - 70], [hx + 30, hy + 30], [hx - 30, hy + 30]]); c.stroke();
    tag(c, "L'ALCOOL DU PATRON", 640, 1110, t, (ev.alcool - start) / 30, 42, 0.04);
    if (lf > at) { const p = clamp((lf - at) / 40); c.save(); c.globalAlpha = 0.22 * p; c.translate(18 * Math.sin(f * 0.2), 0); c.fillStyle = "#e8e0c8"; c.fillRect(0, 0, 1080, 1920); c.restore(); c.save(); c.globalAlpha = 0.6 * clamp((lf - at - 30) / 30); c.fillStyle = "#000"; c.fillRect(0, 0, 1080, 1920); c.restore(); } },
  cam: (t) => ({ z: 1.06 + 0.06 * ease(clamp(t / 5)), x: 540 + 20 * Math.sin(t * 1.3) * clamp(t - 3), y: 1100 }),
});

// ======================================================================= ALONE · he wakes late the next morning, alone: the others abandoned him (bio)
const alone = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:alone", focus: [540, 1300], seed: 125, regs: { ...woodsRegs(4, ["#d8d8c4", "#6a7060"], 0.8), 4: { lit: "#6a8a5a", shade: "#2a3a22", tone: flat(0.5) }, 5: { lit: "#7a6a4a", shade: "#2a2418", tone: flat(0.4) } },
    paint: (g, R) => { paintWoods(g, R, 44, 1200);
      g.fillStyle = R(5); for (const [x, y, a] of [[220, 1560, 0.6], [800, 1640, -0.4], [640, 1480, 1.2]] as number[][]) { g.save(); g.translate(x, y); g.rotate(a); g.fillRect(-14, -50, 28, 100); g.fillRect(-7, -70, 14, 22); g.restore(); }
      // him sitting up on the ground, legs out
      g.fillStyle = R(21); fillP(g, [[420, 1600], [760, 1620], [770, 1680], [420, 1680]]); g.fillStyle = R(20); fillP(g, [[400, 1640], [400, 1420], [460, 1360], [540, 1380], [560, 1640]]);
      g.fillStyle = R(22); g.beginPath(); g.ellipse(478, 1290, 54, 66, 0, 0, TAU); g.fill(); g.fillStyle = R(23); g.beginPath(); g.ellipse(478, 1244, 58, 34, 0, Math.PI, TAU); g.fill();
      g.strokeStyle = R(22); g.lineWidth = 30; g.lineCap = "round"; g.beginPath(); g.moveTo(520, 1420); g.lineTo(600, 1500); g.lineTo(560, 1600); g.stroke(); },
    over: (c) => { dwightGlasses(c, 478, 1290, 0.95); c.fillStyle = "#24242c"; fillP(c, [[470, 1372], [486, 1372], [494, 1500], [478, 1512], [462, 1500]]);
      c.fillStyle = "rgba(60,50,40,0.5)"; for (let i = 0; i < 9; i++) { const x = 600 + i * 56, y = 1500 - i * 30 - (i % 2) * 20; c.beginPath(); c.ellipse(x, y, 12, 7, -0.5, 0, TAU); c.fill(); } } },
  live: (c, t, f) => { glow(c, 900, 200, 600, "255,250,220", 0.3); tag(c, "SEUL.", 478, 1060, t, (ev.seul - (start)) / 30, 76, -0.04); tag(c, "ABANDONNÉ", 760, 1780, t, (ev.abandonne - start) / 30 - 0.1, 50, 0.04);
    const r = rng(3); for (let i = 0; i < 5; i++) { const x = (r() * 1080 + f * (1 + r())) % 1180 - 50, y = 400 + r() * 600 + 10 * Math.sin(f * 0.1 + i); c.strokeStyle = "rgba(30,30,30,0.6)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 14, y); c.lineTo(x, y + 6 + 4 * Math.sin(f * 0.6 + i)); c.lineTo(x + 14, y); c.stroke(); } },
  cam: still(540, 1300, 1.0, 0.14, 6),
});

// ======================================================================= HIKE · the laughing stock once again, he tries to hike out of the woods (bio)
const hike: SceneDef = {
  spec: { key: "d:hike", focus: [540, 1300], seed: 127, regs: { ...woodsRegs(5, ["#8a7a6a", "#2a2420"], 0.55) },
    paint: (g, R) => { paintWoods(g, R, 55, 1400); g.fillStyle = R(2); for (const [x, w] of [[90, 200], [990, 220]]) tree(g, x, 1940, w, 2000); paintDw(g, R, dw(560, 1560, 300, [0.25, 0.25])); },
    over: (c) => dwightMarks(c, 560, 1560, 300, 0) },
  live: (c, t, f) => { fog(c, f, 1300, 1700, 0.16, "220,210,200"); const r = rng(8); for (let i = 0; i < 14; i++) { const x = r() * 1080, y = (r() * 1900 + f * (1 + r() * 2)) % 1960 - 20; c.fillStyle = ["#a8642a", "#6a4a2a", "#c89a3a"][i % 3]; c.beginPath(); c.ellipse(x + 20 * Math.sin(f * 0.05 + i), y, 10, 5, f * 0.05 + i, 0, TAU); c.fill(); } },
  cam: (t) => ({ z: 1.0 + 0.16 * ease(clamp(t / 4)), x: 560, y: 1260 }),
};

// ======================================================================= FOG · the fog rises; nobody ever heard from Dwight Fairfield again (bio)
const fogScene = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:fog", focus: [540, 1200], seed: 129, regs: { ...woodsRegs(6, ["#6a7a7a", "#1a2224"], 0.5) },
    paint: (g, R) => { paintWoods(g, R, 66, 1380); paintDw(g, R, dw(540, 1560, 380, [0.1, 0.1])); },
    over: (c) => dwightMarks(c, 540, 1560, 380, 0) },
  live: (c, t, f) => { const lf = f - start, p = clamp(lf / ((ev.jamais - start) || 60)); for (let i = 0; i < 3; i++) fog(c, f + i * 200, 600 + i * 300, 1900, 0.16 + 0.22 * p, "226,230,228");
    c.save(); c.globalAlpha = 0.75 * p; c.fillStyle = "#d8dcda"; c.fillRect(0, 1000, 1080, 920); c.restore(); if (lf % 70 < 10) glow(c, 540, 1560 - 93.5 * 3.8, 30, "255,255,255", 0.8 * (1 - p));
    const r = rng(12); for (let i = 0; i < 40; i++) { const x = (r() * 1180 + f * (1.5 + r() * 2)) % 1180 - 50, y = (r() * 1920 + f * (0.6 + r())) % 1920; c.fillStyle = "rgba(250,252,250,0.5)"; c.beginPath(); c.arc(x, y, 3 + r() * 4, 0, TAU); c.fill(); }
    tag(c, "PLUS JAMAIS REVU", 540, 520, t, (ev.jamais - start) / 30 - 0.3, 58, -0.03); },
  cam: (t) => ({ z: 1.12 - 0.08 * ease(clamp(t / 5)), x: 540, y: 1200 }),
});

// ======================================================================= ENTITY · the Entity took him into its realm, for its trials
const entity: SceneDef = {
  spec: { key: "d:entity", focus: [540, 1200], seed: 131, regs: { 1: { lit: "#5a1a1a", shade: "#140606", tone: rad(540, 1300, 1100, 0.6, 0.05), flow: 0.05 }, 2: { lit: "#2a1214", shade: "#0a0404", tone: lin(0, 1500, 0, 1920, 0.3, 0.1), flow: 0.1 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[0, 1500], [1080, 1460], [1080, 1920], [0, 1920]]); paintDw(g, R, dw(540, 1560, 300, [0.5, 0.5])); },
    over: (c) => dwightMarks(c, 540, 1560, 300, 0) },
  live: (c, t, f) => { const u = ease(clamp(t / 2.4)); [[-1, 0], [1, 0.2], [-1, 0.5], [1, 0.7], [-1, 0.9], [1, 1.1]].forEach(([sd, d], i) => { const reach = u * clamp(1.4 - d * 0.6), x0 = 540 + sd * (620 - i * 40), y0 = -100 + i * 60, kx = 540 + sd * (380 - i * 30), ky = 500 + i * 90, tx = 540 + sd * (100 + i * 20), ty = 1100 + i * 50;
      const jx = mix(x0, kx, clamp(reach * 1.6)), jy = mix(y0, ky, clamp(reach * 1.6)), ex = mix(jx, tx, clamp(reach * 1.6 - 0.6)), ey = mix(jy, ty, clamp(reach * 1.6 - 0.6));
      c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = "rgba(255,70,60,0.8)"; c.lineWidth = 50 - i * 4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(jx, jy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = "#060404"; c.lineWidth = 42 - i * 4; c.stroke(); });
    fog(c, f, 1300, 1800, 0.22, "230,200,200"); glow(c, 540, 1300, 600, "255,40,40", 0.2 + 0.08 * Math.sin(f * 0.4)); tag(c, "L'ENTITÉ", 540, 300, t, 0.2, 66, -0.03); },
  cam: (t) => ({ z: 1.0 + 0.1 * clamp(t / 3), x: 540, y: 1060 }),
};

// ======================================================================= TRIAL · years of making himself invisible in high school now keep him alive (bio)
const trial = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:trial", focus: [540, 1200], seed: 133, regs: { ...woodsRegs(7, ["#3a4a3a", "#0c120c"], 0.45), 4: { lit: "#8a7a5a", shade: "#2e281c", tone: flat(0.5), cut: 0.45, flow: 0 }, 5: { lit: "#6a4a2a", shade: "#2a1a0e", tone: flat(0.45), flow: 0.2 }, 6: { lit: "#1a1416", shade: "#060404", tone: flat(0.1), ink: true } },
    paint: (g, R) => { paintWoods(g, R, 77, 1300);
      g.fillStyle = R(4); fillP(g, [[620, 1200], [900, 1190], [910, 1480], [610, 1490]]); fillP(g, [[640, 1150], [880, 1144], [900, 1190], [620, 1200]]);
      // the killer passing behind the generator: a big dark shape, no face shown
      g.fillStyle = R(6); fillP(g, [[860, 1460], [880, 900], [940, 800], [1040, 780], [1120, 820], [1120, 1460]]); g.beginPath(); g.ellipse(1010, 720, 70, 86, 0, 0, TAU); g.fill();
      // him crouched behind a pallet, low in the grass
      g.fillStyle = R(20); fillP(g, [[200, 1660], [210, 1500], [270, 1440], [350, 1450], [380, 1660]]); g.fillStyle = R(22); g.beginPath(); g.ellipse(300, 1390, 50, 60, 0, 0, TAU); g.fill(); g.fillStyle = R(23); g.beginPath(); g.ellipse(300, 1350, 54, 30, 0, Math.PI, TAU); g.fill();
      g.fillStyle = R(5); for (let i = 0; i < 5; i++) fillP(g, [[120 + i * 70, 1500], [168 + i * 70, 1500], [190 + i * 70, 1760], [140 + i * 70, 1760]]); fillP(g, [[100, 1560], [500, 1540], [500, 1580], [100, 1600]]); },
    over: (c) => { dwightGlasses(c, 300, 1390, 0.9); c.fillStyle = "rgba(255,40,30,0.85)"; c.beginPath(); c.arc(990, 710, 8, 0, TAU); c.arc(1030, 712, 8, 0, TAU); c.fill(); } },
  live: (c, t, f) => { glow(c, 1000, 1000, 420, "220,40,30", 0.32);  glow(c, 680, 1150, 80, "255,230,160", 0.6); glow(c, 860, 1146, 80, "255,230,160", 0.6); const hb = Math.max(0, Math.sin(f * 0.42)); glow(c, 540, 960, 900, "200,20,20", 0.08 + 0.12 * hb * hb);
    tag(c, "INVISIBLE", 330, 1180, t, (ev.invisible - start) / 30 - 0.1, 54, -0.04); const r = rng(4); for (let i = 0; i < 30; i++) { const x = r() * 1080, h = 60 + r() * 80, sway = 8 * Math.sin(f * 0.08 + i); c.strokeStyle = "#2a3a20"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 1920); c.quadraticCurveTo(x + sway, 1920 - h * 0.6, x + sway * 2, 1720 - h); c.stroke(); } },
  cam: (t) => ({ z: 1.08 + 0.08 * ease(clamp(t / 6)), x: 520, y: 1260 }),
});

// ======================================================================= LEADER · the boy nobody saw gives the orders, and the others follow (bio)
const leader = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:leader", focus: [400, 1000], seed: 135, regs: { ...woodsRegs(8, ["#4a5a60", "#10181a"], 0.55), 4: { lit: "#8a7a5a", shade: "#2e281c", tone: flat(0.5), cut: 0.45, flow: 0 } },
    paint: (g, R) => { paintWoods(g, R, 88, 1350); g.fillStyle = R(4); fillP(g, [[740, 1250], [1000, 1240], [1010, 1480], [730, 1490]]);
      fig(g, { x: 700, y: 1620, h: 420, shirt: R(26), pants: R(21), skin: R(27), hair: R(23), arms: [0.2, 0.2] });
      fig(g, { x: 880, y: 1660, h: 440, shirt: R(25), pants: R(26), skin: R(22), hair: R(28), hairLong: true, arms: [0.3, 0.2] });
      fig(g, { x: 1000, y: 1600, h: 380, shirt: R(24), pants: R(21), skin: R(22), hair: R(23), arms: [0.1, 0.2] });
      paintDw(g, R, dw(330, 1880, 860, [0.2, -2.1])); },
    over: (c) => { dwightMarks(c, 330, 1880, 860, 1.6); face(c, 700, 1620, 420); face(c, 880, 1660, 440); face(c, 1000, 1600, 380); } },
  live: (c, t, f) => { bubble(c, "PAR ICI !", 700, 560, 76, t, (ev.ordres - start) / 30 - 0.2); tag(c, "LE MENEUR", 330, 560, t, 0.4, 66, -0.03); glow(c, 870, 1230, 120, "255,230,160", 0.5); },
  cam: still(520, 1100, 1.04, 0.1, 5),
});

// ======================================================================= GLASSES · without his glasses he's more or less blind (bio); he picks them up and goes on
const glasses = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "d:glasses", focus: [540, 1000], seed: 137, regs: { 1: { lit: "#3a4230", shade: "#0e120a", tone: rad(540, 1000, 900, 0.45, 0.08), flow: 0.3, grain: 0.3 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.strokeStyle = R(22); g.lineWidth = 150; g.lineCap = "round"; g.beginPath(); g.moveTo(1200, 1700); g.lineTo(900, 1300); g.stroke(); g.fillStyle = R(22); g.beginPath(); g.ellipse(860, 1250, 110, 90, -0.9, 0, TAU); g.fill(); } },
  live: (c, t, f) => { const lf = f - start, lift = ease(clamp((t - 1.6) / 1.6)); glow(c, 540, 1000 - 260 * lift, 520, "210,226,210", 0.42);
    c.save(); c.translate(540, 1000 - 260 * lift); c.rotate(0.08 - 0.08 * lift); const s = 3.6; c.strokeStyle = "#0b0a09"; c.lineWidth = 9 * s; c.fillStyle = "rgba(170,210,230,0.16)";
    for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * 26 * s - 22 * s, -16 * s, 44 * s, 32 * s, 7 * s); c.fill(); c.stroke(); } c.beginPath(); c.moveTo(-4 * s, -4 * s); c.lineTo(4 * s, -4 * s); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 5; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * 26 * s - 16 * s, -10 * s); c.lineTo(d * 26 * s - 4 * s, -12 * s); c.stroke(); }
    c.strokeStyle = "rgba(255,255,255,0.85)"; c.lineWidth = 3; c.beginPath(); c.moveTo(60, -40); c.lineTo(100, 0); c.lineTo(84, 30); c.moveTo(100, 0); c.lineTo(140, 10); c.stroke(); c.restore();
    if (lf < ev.aveugle - start + 20) { c.save(); c.globalAlpha = 0.35; for (let i = 0; i < 4; i++) { c.fillStyle = "#c8d0c0"; c.beginPath(); c.arc(540 + 40 * Math.sin(f * 0.07 + i), 1000 + 30 * Math.cos(f * 0.05 + i * 2), 380 - i * 60, 0, TAU); c.fill(); } c.restore(); }
    tag(c, "PRESQUE AVEUGLE", 540, 360, t, (ev.aveugle - start) / 30 - 0.4, 56, -0.03); },
  cam: (t) => ({ z: 1.04 + 0.08 * ease(clamp(t / 5)), x: 540, y: 960 }),
});

export const scenes = (ev: Record<string, number>, st: Record<string, number>): Record<string, SceneDef> => ({
  follow, school: school(ev, st.school), tryout: tryout(ev, st.tryout), costume, office: office(ev, st.office), lazar: lazar(ev, st.lazar), rose: rose(ev, st.rose),
  coffee: coffee(ev, st.coffee), crash: crash(ev, st.crash), settle: settle(ev, st.settle), woods, moonshine: moonshine(ev, st.moonshine), alone: alone(ev, st.alone), hike,
  fog: fogScene(ev, st.fog), entity, trial: trial(ev, st.trial), leader: leader(ev, st.leader), glasses: glasses(ev, st.glasses),
});
