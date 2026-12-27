// THE UNKNOWN · episode 5 scenes, in the series hand (scratchKit: coloured scratchboard).
// Lore source: deadbydaylight.wiki.gg "The Unknown" (Lore: the official All Things Wicked story) and
// "Greenville Square" (map text). See voice/unknown_script.py, line by line.
// Olivia, her friends, the woman on stage and the projectionist have no official art: Olivia is drawn as a
// young student (dark hair in a ponytail, olive jacket, jeans), the others as plain figures named by tags.
// The Unknown itself follows its DBD design (unknownLook.ts): ribbed neck, stretched grin, red axe. The
// "bulky shape with frenzied tentacles" in the bathroom is drawn as the story says, a dark mass of tentacles.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { TAU, clamp, path, lin, rad, flat, type Reg } from "./scratchKit";
import { SANS } from "./legionLooks";
import { tag, type SceneDef } from "./legionScenes";
import { heroSpec, bulbs, unknownRegs, unknownPaint, unknownOver } from "./unknownLook";
import { oliviaRegs, oliviaPaint, oliviaOver, oliviaFace } from "./oliviaArt";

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

// ---------------------------------------------------------------- people (feet at x,y; height h), painted into a board's regions
type Fig = { x: number; y: number; h: number; shirt: string; pants: string; skin: string; hair: string; arms?: [number, number]; pony?: boolean; long?: boolean };
const fig = (g: Ctx, o: Fig) => {
  const u = o.h / 100, X = (d: number) => o.x + d * u, Y = (d: number) => o.y - d * u, [aL, aR] = o.arms ?? [0.1, 0.1];
  g.fillStyle = o.pants; fillP(g, [[X(-9), Y(50)], [X(-1), Y(50)], [X(-1.5), Y(0)], [X(-7.5), Y(0)]]); fillP(g, [[X(1), Y(50)], [X(9), Y(50)], [X(7.5), Y(0)], [X(1.5), Y(0)]]);
  g.fillStyle = o.shirt; fillP(g, [[X(-12), Y(84)], [X(12), Y(84)], [X(10), Y(48)], [X(-10), Y(48)]]);
  const arm = (sd: number, a: number) => { const sx = X(sd * 11), sy = Y(82), ex = sx + sd * Math.sin(a) * 34 * u, ey = sy + Math.cos(a) * 34 * u;
    g.lineCap = "round"; g.lineWidth = 5 * u; g.strokeStyle = o.shirt; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke();
    g.fillStyle = o.skin; g.beginPath(); g.arc(ex, ey, 2.8 * u, 0, TAU); g.fill(); };
  arm(-1, aL); arm(1, aR);
  g.fillStyle = o.skin; g.fillRect(X(-2.6), Y(88), 5.2 * u, 5 * u); g.beginPath(); g.ellipse(o.x, Y(93), 6.2 * u, 7.6 * u, 0, 0, TAU); g.fill();
  g.fillStyle = o.hair; g.beginPath(); g.ellipse(o.x, Y(97.4), 6.8 * u, 4.6 * u, 0, Math.PI, TAU); g.fill();
  if (o.pony) { fillP(g, [[X(4), Y(99)], [X(10), Y(96)], [X(11), Y(84)], [X(7), Y(86)]]); }
  if (o.long) { fillP(g, [[X(-7), Y(98)], [X(-8), Y(84)], [X(-4), Y(86)], [X(4), Y(86)], [X(8), Y(84)], [X(7), Y(98)]]); }
};
const face = (c: Ctx, x: number, y: number, h: number, mood: "calm" | "scared" | "sad" | "laugh" = "calm") => {
  const u = h / 100, ey = y - 93.5 * u; c.fillStyle = "#1a1210";
  for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * 2.4 * u, ey, Math.max(1, (mood === "scared" ? 1.1 : 0.75) * u), 0, TAU); c.fill(); }
  c.strokeStyle = "#1a1210"; c.lineWidth = Math.max(1.4, 0.55 * u);
  if (mood === "scared") { c.fillStyle = "#3a0e0c"; c.beginPath(); c.ellipse(x, y - 88 * u, 1.6 * u, 2.2 * u, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 4.4 * u, ey - 2.4 * u); c.lineTo(x - 1 * u, ey - 3.4 * u); c.moveTo(x + 4.4 * u, ey - 2.4 * u); c.lineTo(x + 1 * u, ey - 3.4 * u); c.stroke(); }
  else if (mood === "sad") { c.beginPath(); c.arc(x, y - 86.6 * u, 1.8 * u, 1.1 * Math.PI, 1.9 * Math.PI); c.stroke(); }
  else if (mood === "laugh") { c.beginPath(); c.arc(x, y - 89.4 * u, 2.2 * u, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); }
  else { c.beginPath(); c.moveTo(x - 1.6 * u, y - 88.5 * u); c.lineTo(x + 1.6 * u, y - 88.5 * u); c.stroke(); }
};
// 20 Olivia's olive jacket, 21 jeans, 22 skin, 23 dark hair, 24 grey clothes (others), 25 pale clothes
const FIG: Record<number, Reg> = {
  20: { lit: "#7a8a4a", shade: "#2a3214", cut: 0.42, tone: flat(0.62), flow: 1.45, grain: 0.15 },
  21: { lit: "#4a5a7a", shade: "#141c2a", tone: flat(0.45), flow: Math.PI / 2 },
  22: { lit: "#e8c4a6", shade: "#9a6a52", cut: 0.35, tone: flat(0.85), flow: 1.2, grain: 0.05 },
  23: { lit: "#3a261c", shade: "#100806", tone: flat(0.3), flow: 0.5, grain: 0.3 },
  24: { lit: "#6a6a70", shade: "#1e1e22", tone: flat(0.45), flow: 1.4 },
  25: { lit: "#c8b8a0", shade: "#5a4a3a", tone: flat(0.7), flow: 1.4 },
};
const olivia = (g: Ctx, R: (n: number) => string, x: number, y: number, h: number, arms?: [number, number]) => fig(g, { x, y, h, shirt: R(20), pants: R(21), skin: R(22), hair: R(23), arms, pony: true });
const other = (g: Ctx, R: (n: number) => string, x: number, y: number, h: number, arms?: [number, number], long = false) => fig(g, { x, y, h, shirt: R(long ? 25 : 24), pants: R(21), skin: R(22), hair: R(23), arms, long });
// the Unknown, small, as a live drawing (for silhouettes in the dark): body, ribbed neck, hanging head, grin
const creature = (c: Ctx, x: number, y: number, s: number, f: number, a = 1, lean = 0) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = a;
  c.fillStyle = "#8a98aa"; path(c, [[-80, 0], [-70, -180], [-40, -230], [60, -230], [86, -180], [90, 0]]); c.fill();
  const sw = Math.sin(f * 0.08) * 10 + lean; c.strokeStyle = "#b4a2b0"; c.lineWidth = 42; c.lineCap = "round"; c.beginPath(); c.moveTo(0, -220); c.quadraticCurveTo(60 + sw, -360, -40 + sw, -400); c.stroke();
  c.strokeStyle = "rgba(60,36,52,0.6)"; c.lineWidth = 3; for (let i = 1; i < 9; i++) { const t = i / 9, px = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * (60 + sw) + t * t * (-40 + sw), py = (1 - t) * (1 - t) * -220 + 2 * (1 - t) * t * -360 + t * t * -400; c.beginPath(); c.moveTo(px - 20, py - 4); c.lineTo(px + 20, py + 4); c.stroke(); }
  c.save(); c.translate(-60 + sw, -430); c.rotate(-0.4); c.fillStyle = "#c8b6c2"; c.beginPath(); c.ellipse(0, 0, 48, 64, 0, 0, TAU); c.fill(); c.fillStyle = "#5a3a2a"; c.beginPath(); c.ellipse(0, -52, 44, 20, 0, Math.PI, TAU); c.fill();
  c.fillStyle = "#050304"; c.beginPath(); c.ellipse(-18, -12, 9, 11, 0, 0, TAU); c.ellipse(18, -10, 8, 10, 0, 0, TAU); c.fill(); c.fillStyle = "#3a0c0c"; c.beginPath(); c.ellipse(0, 26, 34, 22, 0, 0, TAU); c.fill();
  c.fillStyle = "#d6c088"; for (let i = 0; i < 8; i++) { c.fillRect(-28 + i * 7, 8, 5, 10); c.fillRect(-24 + i * 6.4, 36, 5, -9); } c.restore();
  c.restore();
};
const CORK: Reg = { lit: "#a87a4a", shade: "#3a2412", cut: 0.4, tone: rad(540, 900, 900, 0.75, 0.3), flow: 0.3, grain: 0.6 };
const room = (warm: [string, string]): Record<number, Reg> => ({ 1: { lit: warm[0], shade: warm[1], cut: 0.45, tone: rad(540, 700, 1000, 0.55, 0.12), flow: Math.PI / 2, grain: 0.35 }, 2: { lit: "#4a3a2a", shade: "#120c08", tone: lin(0, 1400, 0, 1920, 0.4, 0.15), flow: 0.05 }, ...FIG });

// ======================================================================= LEGEND · an urban legend; investigating it is signing your death warrant
const legend = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:legend", focus: [540, 900], seed: 501, regs: { 1: { lit: "#2a2a3a", shade: "#08080e", tone: rad(540, 900, 1100, 0.4, 0.04), flow: 0.1 }, 2: { lit: "#e8dcc0", shade: "#8a7a5e", cut: 0.5, tone: flat(0.9), flow: 0.02 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[200, 560], [880, 540], [900, 1320], [180, 1340]]); } },
  live: (c, t, f) => { const lf = f - start;
    // a missing poster: "AVEZ-VOUS VU…?" with a dark scribbled shape where the face should be
    c.save(); c.translate(540, 940); c.rotate(-0.02); c.fillStyle = "#141110"; c.textAlign = "center"; c.font = SANS(66); c.fillText("DISPARU", 0, -300); c.font = SANS(30); c.fillText("AVEZ-VOUS VU…", 0, -250);
    const r = rng(5); c.strokeStyle = "rgba(20,17,16,0.85)"; c.lineWidth = 6; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.9 + lf * 0.02, rr = 60 + r() * 120; c.lineTo(Math.cos(a) * rr, -20 + Math.sin(a) * rr * 1.2); } c.stroke();
    c.font = SANS(110); c.fillStyle = "#c8262a"; c.fillText("?", 0, 30); c.font = SANS(28); c.fillStyle = "#141110"; for (let i = 0; i < 4; i++) c.fillRect(-220, 230 + i * 34, 440 - i * 60, 10); c.restore();
    fog(c, f * 2, 1300, 1900, 0.16, "180,180,200"); dust(c, f, 2, 20, "220,220,230", 0.3);
    tag(c, "UNE LÉGENDE URBAINE", 540, 380, t, 0.3, 54, -0.03); stamp(c, "ARRÊT DE MORT", 560, 1540, 70, lf, ev.mort - start - 6, -0.12); },
  cam: still(540, 960, 1.04, 0.1, 6),
});

// ======================================================================= THESIS · Olivia, a student; her thesis on urban legends; she wants to prove it is only modern myth
const thesis = (ev: Record<string, number>, start: number): SceneDef => { const O = { x: 360, y: 1960, k: 1.2 }, pose = { arms: [0.14, 0.12, 0.3, -2.0] as [number, number, number, number] }; return {
  spec: { key: "u:thesis2", focus: [380, 900], seed: 503, regs: { ...room(["#5a4a36", "#140e08"]), 4: { lit: "#6a4a2a", shade: "#1e1208", tone: flat(0.45), flow: 0.03 }, ...oliviaRegs(O.x, O.y, O.k) },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1560, 1080, 360);
      g.fillStyle = R(4); for (const y of [500, 760, 1020]) fillP(g, [[600, y], [1040, y], [1040, y + 20], [600, y + 20]]);
      oliviaPaint(g, R, O.x, O.y, O.k, pose); },
    over: (c) => oliviaOver(c, O.x, O.y, O.k, pose) },
  live: (c, t, f) => { const lf = f - start, r = rng(8);
    for (let i = 0; i < 14; i++) { const x = 610 + i * 30, h = 90 + r() * 60; c.fillStyle = ["#7a2a22", "#2a4a6a", "#6a5a2a", "#3a5a3a"][i % 4]; c.fillRect(x, 500 - h, 24, h); c.fillRect(x, 760 - h * 0.8, 24, h * 0.8); c.fillRect(x, 1020 - h * 0.7, 24, h * 0.7); }
    oliviaFace(c, O.x, O.y, O.k, lf > ev.mythe - start - 10 ? "focus" : "calm", 0.6, (f % 70) < 3);
    // her thesis, clutched to her chest
    c.save(); c.translate(400, 1250); c.rotate(-0.12); c.fillStyle = "#efe6cc"; c.strokeStyle = "#141110"; c.lineWidth = 4; c.fillRect(-110, -140, 220, 280); c.strokeRect(-110, -140, 220, 280);
    c.fillStyle = "#141110"; c.font = SANS(22); c.textAlign = "center"; c.fillText("MÉMOIRE", 0, -96); c.font = SANS(17); c.fillText("LÉGENDES URBAINES", 0, -66); for (let i = 0; i < 5; i++) c.fillRect(-80, -30 + i * 30, 160 - (i % 2) * 40, 7); c.textAlign = "left"; c.restore();
    glow(c, 260, 600, 320, "255,210,140", 0.3 + 0.04 * Math.sin(f * 0.7)); dust(c, f, 41, 18, "255,230,190", 0.3); tag(c, "OLIVIA", 360, 660, t, 0.3, 54, -0.04);
    tag(c, "« UN MYTHE MODERNE »", 760, 1180, t, (ev.mythe - start) / 30 - 0.3, 42, 0.04); },
  cam: still(480, 1000, 1.04, 0.1, 6),
}; };

// ======================================================================= STAGE · in Greenville a woman vanishes on stage, in front of a room full of witnesses
const stage = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:stage", focus: [540, 1000], seed: 505, regs: { 1: { lit: "#5a1a1e", shade: "#140406", tone: rad(540, 900, 900, 0.5, 0.05), flow: Math.PI / 2, grain: 0.4 }, 2: { lit: "#6a4a2a", shade: "#1a0e06", tone: flat(0.45), flow: 0.03 }, 3: { lit: "#141010", shade: "#000", tone: flat(0), ink: true }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[0, 1180], [1080, 1180], [1080, 1300], [0, 1300]]);
      g.fillStyle = R(3); for (let i = 0; i < 9; i++) { const x = 60 + i * 120; g.beginPath(); g.ellipse(x, 1700, 54, 64, 0, 0, TAU); g.fill(); g.fillRect(x - 70, 1720, 140, 200); } for (let i = 0; i < 8; i++) { const x = 120 + i * 120; g.beginPath(); g.ellipse(x, 1500, 44, 54, 0, 0, TAU); g.fill(); g.fillRect(x - 58, 1520, 116, 120); } } },
  live: (c, t, f) => { const lf = f - start, at = ev.scene - start, gone = clamp((lf - at) / 14);
    // the spotlight, the woman in it: she flickers and is gone
    c.save(); c.globalCompositeOperation = "lighter"; const g = c.createLinearGradient(540, 0, 540, 1200); g.addColorStop(0, "rgba(255,240,200,0.4)"); g.addColorStop(1, "rgba(255,240,200,0.1)"); c.fillStyle = g; path(c, [[480, 0], [600, 0], [760, 1200], [320, 1200]]); c.fill(); c.restore();
    c.fillStyle = "rgba(255,240,210,0.25)"; c.beginPath(); c.ellipse(540, 1200, 240, 40, 0, 0, TAU); c.fill();
    const vis = gone < 1 && (gone === 0 || Math.floor(lf / 2) % 2 === 0); if (vis) { c.save(); c.globalAlpha = 1 - gone * 0.7; c.fillStyle = "#c8b8a0"; path(c, [[500, 1200], [580, 1200], [570, 980], [600, 900], [480, 900], [510, 980]]); c.fill(); c.fillStyle = "#e8c4a6"; c.beginPath(); c.arc(540, 860, 40, 0, TAU); c.fill(); c.fillStyle = "#3a261c"; path(c, [[496, 860], [500, 940], [520, 880], [560, 880], [580, 940], [584, 860], [540, 814]]); c.fill(); c.restore(); }
    if (lf > at) for (let i = 0; i < 9; i++) { c.fillStyle = "#f6f1e6"; c.beginPath(); c.arc(60 + i * 120 - 14, 1690, 7, 0, TAU); c.arc(60 + i * 120 + 14, 1690, 7, 0, TAU); c.fill(); }
    tag(c, "GREENVILLE", 540, 300, t, 0.2, 58, -0.03); tag(c, "DEVANT TOUT LE MONDE", 540, 400, t, (ev.temoins - start) / 30 - 0.4, 44, 0.03); dust(c, f, 3, 26, "255,240,210", 0.4); },
  cam: still(540, 1050, 1.04, 0.1, 4),
});

// ======================================================================= FRIEND · weeks later her friend vanishes too, investigating; the police have no lead
const friend = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:friend", focus: [540, 1100], seed: 507, regs: { 1: { lit: "#2a3040", shade: "#080a10", tone: rad(540, 900, 1100, 0.4, 0.05), flow: 0.06 }, 2: { lit: "#3a3430", shade: "#0c0a08", tone: lin(0, 1300, 0, 1920, 0.4, 0.1), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[0, 1320], [1080, 1300], [1080, 1920], [0, 1920]]); } },
  live: (c, t, f) => { const lf = f - start; fog(c, f * 1.5, 1000, 1700, 0.18, "170,175,190");
    // her flashlight beam, swinging, then dropped on the ground, still lit; police tape
    const drop = ev.amie - start + 40, fall = clamp((lf - drop) / 10);
    if (lf < drop) { const a = -0.3 + 0.25 * Math.sin(f * 0.1); c.save(); c.translate(540, 1300); c.fillStyle = "#c8b8a0"; path(c, [[-30, 0], [30, 0], [26, -230], [-26, -230]]); c.fill(); c.fillStyle = "#e8c4a6"; c.beginPath(); c.arc(0, -264, 34, 0, TAU); c.fill(); c.fillStyle = "#3a261c"; path(c, [[-36, -270], [-38, -200], [-20, -250], [20, -250], [38, -200], [36, -270], [0, -306]]); c.fill(); c.restore();
      c.save(); c.globalCompositeOperation = "lighter"; c.translate(580, 1130); c.rotate(a); const g = c.createLinearGradient(0, 0, 700, 0); g.addColorStop(0, "rgba(255,240,190,0.5)"); g.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = g; path(c, [[0, -10], [700, -160], [700, 160], [0, 10]]); c.fill(); c.restore(); }
    else { c.save(); c.translate(560, 1360); c.rotate(1.3 * fall); c.fillStyle = "#3a3a40"; c.fillRect(-40, -12, 80, 24); c.restore(); c.save(); c.globalCompositeOperation = "lighter"; c.translate(600, 1360); const g = c.createLinearGradient(0, 0, 500, 0); g.addColorStop(0, "rgba(255,240,190,0.45)"); g.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = g; path(c, [[0, -8], [500, -60], [500, 60], [0, 8]]); c.fill(); c.restore(); }
    if (lf > ev.piste - start - 20) { c.save(); c.translate(540, 1500); c.rotate(-0.12); c.fillStyle = "#e8c23a"; c.fillRect(-700, -30, 1400, 60); c.fillStyle = "#141110"; c.font = SANS(34); for (let i = -3; i <= 3; i++) c.fillText("POLICE", i * 200 - 60, 12); c.restore(); }
    tag(c, "SON AMIE", 540, 760, t, 0.3, 54, -0.03); stamp(c, "AUCUNE PISTE", 540, 400, 72, lf, ev.piste - start - 4, -0.1); },
  cam: still(540, 1150, 1.04, 0.08, 5),
});

// ======================================================================= MOTEL · she goes to Greenville; a cheap motel that smells of cigarettes and mould
const motel = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:motel", focus: [540, 900], seed: 509, regs: { 1: { lit: "#2a2a40", shade: "#06060e", tone: rad(700, 300, 1200, 0.4, 0.04), flow: 0.05 }, 2: { lit: "#5a4a3a", shade: "#160e08", cut: 0.45, tone: lin(0, 700, 0, 1400, 0.5, 0.2), flow: Math.PI / 2, grain: 0.3 }, 3: { lit: "#2a2622", shade: "#0a0808", tone: flat(0.3), flow: 0.05 }, 4: { lit: "#3a3a3e", shade: "#0e0e10", tone: flat(0.35), flow: 0.04 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[0, 1400], [0, 760], [1080, 760], [1080, 1400]]); g.fillStyle = R(4); fillP(g, [[0, 740], [1080, 740], [1080, 790], [0, 790]]);
      g.fillStyle = R(3); g.fillRect(0, 1400, 1080, 520); g.fillStyle = R(4); for (const x of [120, 420, 720]) g.fillRect(x, 960, 160, 440);
      // the car in the lot
      g.fillStyle = R(4); fillP(g, [[600, 1700], [640, 1600], [760, 1560], [960, 1560], [1060, 1640], [1080, 1700]]); } },
  live: (c, t, f) => { const lf = f - start;
    // the motel sign, its neon buzzing: one letter dead
    c.save(); c.translate(300, 420); c.fillStyle = "#1a1a20"; c.fillRect(-20, 0, 40, 340); c.strokeStyle = "#3a3a40"; c.lineWidth = 8; c.strokeRect(-200, -200, 400, 200); c.font = SANS(96); c.textAlign = "center";
    "MOTEL".split("").forEach((ch, i) => { const on = !(i === 3 && Math.floor(f / 5) % 4 === 0) && !(i === 1 && (f % 47) < 3); c.fillStyle = on ? "#ff5a6a" : "#4a1a20"; c.fillText(ch, -150 + i * 75, -60); if (on) glow(c, -150 + i * 75, -90, 70, "255,80,100", 0.22); }); c.restore();
    c.fillStyle = "#ffcf7a"; c.fillRect(440, 1000, 120, 160); glow(c, 500, 1080, 200, "255,200,120", 0.25); c.fillStyle = "#c8c0b0"; c.font = SANS(40); c.fillText("12", 470, 940);
    for (let i = 0; i < 5; i++) { const k = ((lf * 0.8 + i * 40) % 200) / 200; c.fillStyle = `rgba(160,160,170,${0.3 * (1 - k)})`; c.beginPath(); c.arc(520 + 40 * Math.sin(f * 0.05 + i), 1000 - k * 300, 20 + 60 * k, 0, TAU); c.fill(); }
    tag(c, "UN MOTEL MITEUX", 680, 1820, t, (ev.motel - start) / 30 - 0.2, 50, 0.03); },
  cam: still(520, 1000, 1.04, 0.1, 6),
});

// ======================================================================= BOARD · articles, theories, all tied with red string
const board = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:board2", focus: [540, 900], seed: 511, regs: { ...oliviaRegs(190, 2080, 0.92), 1: CORK, 2: { lit: "#ece2c8", shade: "#9a8e72", cut: 0.5, tone: flat(0.9), flow: 0.02 }, 3: { lit: "#d8d0b8", shade: "#8a8068", cut: 0.5, tone: flat(0.85), flow: 1.4 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); const r = rng(13); const bk = () => oliviaPaint(g, R, 190, 2080, 0.92, { back: true, arms: [0.1, 0.1, 2.3, 0.4] });
      for (const [x, y, w, h] of [[80, 300, 300, 380], [700, 260, 300, 340], [420, 560, 260, 300], [100, 900, 320, 300], [700, 860, 300, 380], [380, 1220, 340, 300], [60, 1400, 260, 300], [760, 1420, 260, 320]] as number[][]) { g.fillStyle = r() < 0.5 ? R(2) : R(3); g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((r() - 0.5) * 0.12); g.fillRect(-w / 2, -h / 2, w, h); g.restore(); } bk(); },
    over: (c) => oliviaOver(c, 190, 2080, 0.92, { back: true, arms: [0.1, 0.1, 2.3, 0.4] }) },
  live: (c, t, f) => { const lf = f - start, P: P[] = [[230, 320], [850, 280], [550, 580], [260, 920], [850, 880], [550, 1240], [190, 1420], [890, 1440]];
    const r = rng(17); c.fillStyle = "#141110"; c.font = SANS(30); const heads = ["DISPARUS", "1958", "HÔPITAL", "GREENVILLE", "SÉANCE", "ZONE 51", "?", "APPLE-PIE"];
    P.forEach(([x, y], i) => { c.fillText(heads[i], x - 90, y + 60); for (let k = 0; k < 4; k++) c.fillRect(x - 90, y + 90 + k * 30, 170 - r() * 60, 8); });
    // red string drawn pin to pin, one by one
    const n = Math.floor(clamp((lf - 6) / 70) * 9); const links: [number, number][] = [[0, 2], [2, 1], [2, 4], [4, 5], [5, 3], [3, 0], [5, 6], [5, 7], [7, 4]];
    c.strokeStyle = "#c8202a"; c.lineWidth = 5; links.slice(0, n).forEach(([a, b]) => { c.beginPath(); c.moveTo(P[a][0], P[a][1]); c.quadraticCurveTo((P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2 + 30, P[b][0], P[b][1]); c.stroke(); });
    if (n < 9) { const [a, b] = links[n], q = clamp(((lf - 6) / 70) * 9 - n); c.beginPath(); c.moveTo(P[a][0], P[a][1]); c.lineTo(mix(P[a][0], P[b][0], q), mix(P[a][1], P[b][1], q)); c.stroke(); }
    P.forEach(([x, y]) => { c.fillStyle = "#e8c23a"; c.beginPath(); c.arc(x, y, 14, 0, TAU); c.fill(); c.strokeStyle = "#5a4a10"; c.lineWidth = 3; c.stroke(); });
    glow(c, 540, 900, 700, "255,220,160", 0.1 + 0.03 * Math.sin(f * 0.5)); tag(c, "LE MUR D'INDICES", 540, 180, t, 0.3, 50, -0.03); },
  cam: (t) => ({ z: 1.0 + 0.12 * ease(clamp(t / 5)), x: 540, y: 900 + 100 * Math.sin(t * 0.3) }),
});

// ======================================================================= SEANCE · first trace, the 1800s: a disappearance during a séance
const seance = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:seance", focus: [540, 1100], seed: 513, regs: { 1: { lit: "#3a2a1e", shade: "#0c0806", tone: rad(540, 1100, 900, 0.5, 0.04), flow: 0.2, grain: 0.4 }, 2: { lit: "#5a3a22", shade: "#160c06", tone: lin(0, 1200, 0, 1500, 0.55, 0.3), flow: 0.03 }, 3: { lit: "#141010", shade: "#000", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.beginPath(); g.ellipse(540, 1260, 440, 120, 0, 0, TAU); g.fill(); g.fillRect(500, 1260, 80, 500);
      g.fillStyle = R(3); for (const [x, y, s] of [[180, 1120, 1], [900, 1120, 1], [380, 1060, 0.8], [700, 1060, 0.8]] as number[][]) { g.beginPath(); g.ellipse(x, y - 120 * s, 50 * s, 60 * s, 0, 0, TAU); g.fill(); fillP(g, [[x - 80 * s, y + 140 * s], [x - 70 * s, y - 60 * s], [x + 70 * s, y - 60 * s], [x + 80 * s, y + 140 * s]]); } } },
  live: (c, t, f) => { const lf = f - start, at = ev.seance - start;
    // the candle; its flame bends, the empty chair; hands on the table
    const bend = lf > at ? 0.6 * Math.sin(f * 0.6) : 0.1 * Math.sin(f * 0.3); c.fillStyle = "#e8dcc0"; c.fillRect(526, 1110, 28, 130); c.save(); c.translate(540, 1110); c.rotate(bend); c.fillStyle = "#ffcf6a"; c.beginPath(); c.ellipse(0, -24, 12, 28, 0, 0, TAU); c.fill(); c.restore(); glow(c, 540, 1080, 520, "255,190,110", 0.35 + 0.08 * Math.sin(f * 0.9));
    if (lf > at) { c.save(); c.globalAlpha = clamp((lf - at) / 20); c.strokeStyle = "#e8dcc0"; c.lineWidth = 5; c.setLineDash([12, 10]); c.strokeRect(470, 860, 140, 200); c.setLineDash([]); c.restore(); }
    else { c.fillStyle = "#141010"; c.beginPath(); c.ellipse(540, 900, 46, 56, 0, 0, TAU); c.fill(); fillP(c, [[470, 1100], [480, 960], [600, 960], [610, 1100]]); }
    tag(c, "ANNÉES 1800", 540, 380, t, (ev.annees - start) / 30 - 0.3, 58, -0.03); tag(c, "SÉANCE DE SPIRITISME", 540, 1640, t, (ev.seance - start) / 30 - 0.2, 44, 0.03); dust(c, f, 7, 20, "255,220,180", 0.3); },
  cam: still(540, 1100, 1.04, 0.1, 5),
});

// ======================================================================= CINEMA · the 50s, students vanish in a cinema; lights up, the seats are empty
const cinema = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:cinema", focus: [540, 600], seed: 515, regs: { 1: { lit: "#3a1418", shade: "#0c0204", tone: rad(540, 500, 1200, 0.4, 0.04), flow: Math.PI / 2, grain: 0.4 }, 2: { lit: "#d8d4c8", shade: "#6a665a", tone: flat(0.85), flow: 0.02 }, 3: { lit: "#7a1a1e", shade: "#240406", cut: 0.4, tone: lin(0, 1100, 0, 1920, 0.6, 0.3), flow: 0.05 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[140, 260], [940, 260], [920, 760], [160, 760]]);
      g.fillStyle = R(3); for (let row = 0; row < 4; row++) for (let i = 0; i < 7; i++) { const x = 60 + i * 150 + (row % 2) * 30, y = 1180 + row * 190; g.beginPath(); g.ellipse(x, y, 60, 30, 0, Math.PI, TAU); g.fill(); g.fillRect(x - 60, y, 120, 120); } } },
  live: (c, t, f) => { const lf = f - start, lit = clamp((lf - (ev.lumiere - start)) / 10), gone = lf > ev.evaporent - start + 10;
    // flickering projection on the screen, the students' heads in the seats, gone when the lights come up
    c.fillStyle = `rgba(255,255,240,${0.25 + 0.1 * Math.sin(f * 1.7)})`; c.fillRect(160, 280, 760, 460); c.fillStyle = "rgba(20,20,20,0.6)"; c.beginPath(); c.arc(540 + 80 * Math.sin(f * 0.07), 520, 90, 0, TAU); c.fill();
    if (!gone) for (const [x, y] of [[210, 1150], [360, 1150], [690, 1340], [540, 1530], [840, 1150]] as P[]) { c.fillStyle = "#141010"; c.beginPath(); c.ellipse(x, y - 40, 34, 42, 0, 0, TAU); c.fill(); }
    c.save(); c.globalAlpha = 0.5 * (1 - lit); c.fillStyle = "#000"; c.fillRect(0, 900, 1080, 1020); c.restore(); if (lit > 0) glow(c, 540, 300, 800, "255,230,180", 0.25 * lit);
    c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(255,250,220,0.1)"; path(c, [[520, 1920], [560, 1920], [940, 260], [140, 260]]); c.fill(); c.restore(); dust(c, f, 9, 30, "255,250,220", 0.35);
    tag(c, "ANNÉES 50", 540, 160, t, 0.2, 58, -0.03); stamp(c, "VIDES", 540, 1000, 100, lf, ev.vides - start - 4, -0.1); },
  cam: still(540, 960, 1.02, 0.08, 6),
});

// ======================================================================= VOICES · that night the projectionist hears voices in the empty hall
const voices = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:voices2", focus: [540, 1000], seed: 517, regs: { ...unknownRegs(560, 1920 - 1920 * 0.5, 0.5), 1: { lit: "#2a0e10", shade: "#060102", tone: rad(540, 1000, 1000, 0.3, 0.02), flow: Math.PI / 2, grain: 0.4 }, 3: { lit: "#5a1418", shade: "#160304", tone: lin(0, 1100, 0, 1920, 0.4, 0.2), flow: 0.05 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); for (let row = 0; row < 5; row++) for (let i = 0; i < 7; i++) { const x = 60 + i * 150 + (row % 2) * 30, y = 900 + row * 210; g.beginPath(); g.ellipse(x, y, 60, 30, 0, Math.PI, TAU); g.fill(); g.fillRect(x - 60, y, 120, 140); } unknownPaint(g, R, 560, 960, 0.5); g.fillStyle = R(3); g.fillRect(0, 1530, 1080, 400); for (let i = 0; i < 8; i++) { const x = 20 + i * 150; g.beginPath(); g.ellipse(x, 1530, 66, 34, 0, Math.PI, TAU); g.fill(); } },
    over: (c) => { c.save(); c.beginPath(); c.rect(0, 0, 1080, 1500); c.clip(); unknownOver(c, 560, 960, 0.5); c.restore(); } },
  live: (c, t, f) => { const lf = f - start;
    // the projection booth window high up, his silhouette; whisper words drifting over empty seats
    c.fillStyle = "#ffe8a8"; c.fillRect(440, 220, 200, 120); c.fillStyle = "#141010"; c.beginPath(); c.ellipse(560, 300, 30, 36, 0, 0, TAU); c.fill(); glow(c, 540, 280, 240, "255,220,150", 0.3);
    const W = ["…aide-moi…", "…ici…", "…viens…", "…j'ai froid…", "…ici…"], r = rng(21); c.font = SANS(40); c.textAlign = "center";
    W.forEach((w, i) => { const t0 = 6 + i * 16, k = clamp((lf - t0) / 60); if (k <= 0 || k >= 1) return; c.fillStyle = `rgba(230,220,230,${Math.sin(k * Math.PI) * 0.8})`; c.fillText(w, 160 + r() * 760 + 40 * Math.sin(f * 0.05 + i), 1400 - r() * 400 - k * 200); }); c.textAlign = "left";
    c.fillStyle = `rgba(6,2,3,${0.5 + 0.12 * Math.sin(f * 0.11)})`; c.fillRect(560, 1100, 520, 440); fog(c, f * 2, 1100, 1800, 0.08, "200,180,200"); tag(c, "LE PROJECTIONNISTE", 540, 450, t, 0.3, 46, -0.03); },
  cam: still(540, 900, 1.04, 0.1, 4),
});

// ======================================================================= HOSPITAL · the 60s, teens vanish in an abandoned hospital
const hospital = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:hospital", focus: [540, 900], seed: 519, regs: { 1: { lit: "#2a3a3a", shade: "#080e0e", tone: rad(540, 600, 1100, 0.4, 0.04), flow: 0.06 }, 2: { lit: "#6a7068", shade: "#1a1e1a", cut: 0.45, tone: lin(0, 500, 0, 1400, 0.55, 0.25), flow: Math.PI / 2, grain: 0.35 }, 3: { lit: "#2a2a26", shade: "#0a0a08", tone: flat(0.3), flow: 0.05 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[80, 1400], [80, 600], [540, 420], [1000, 600], [1000, 1400]]); g.fillStyle = R(3); g.fillRect(0, 1400, 1080, 520); } },
  live: (c, t, f) => { const lf = f - start, r = rng(25);
    // broken windows; one with a flashlight moving inside; the teens' flashlights, one going out
    for (let row = 0; row < 3; row++) for (let i = 0; i < 5; i++) { const x = 150 + i * 170, y = 700 + row * 220; c.fillStyle = "#0a0c0c"; c.fillRect(x, y, 110, 140); if (r() < 0.4) { c.strokeStyle = "#4a5050"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 10, y + 10); c.lineTo(x + 60, y + 70); c.lineTo(x + 30, y + 130); c.stroke(); } }
    const wi = Math.floor(lf / 25) % 5, wx = 150 + wi * 170 + 55, wy = 920 + 70; glow(c, wx + 30 * Math.sin(f * 0.2), wy, 80, "255,240,190", 0.5);
    for (let i = 0; i < 3; i++) { const on = !(i === 2 && lf > 50); if (!on) continue; const x = 300 + i * 220; c.save(); c.globalCompositeOperation = "lighter"; c.translate(x, 1600); c.rotate(-Math.PI / 2 + 0.3 * Math.sin(f * 0.07 + i)); const g = c.createLinearGradient(0, 0, 500, 0); g.addColorStop(0, "rgba(255,240,190,0.35)"); g.addColorStop(1, "rgba(255,240,190,0)"); c.fillStyle = g; path(c, [[0, -8], [500, -80], [500, 80], [0, 8]]); c.fill(); c.restore(); }
    fog(c, f, 1300, 1900, 0.14, "180,200,200"); tag(c, "ANNÉES 60", 540, 300, t, 0.2, 58, -0.03); tag(c, "HÔPITAL ABANDONNÉ", 540, 1760, t, (ev.hopital - start) / 30 - 0.3, 46, 0.03); },
  cam: still(540, 1000, 1.04, 0.08, 4),
});

// ======================================================================= THEORIES · a demon summoned by a cult? an alien escaped from Area 51?
const theories = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:theories", focus: [540, 900], seed: 521, regs: { 1: { lit: "#1e1a2a", shade: "#06040a", tone: rad(540, 900, 1100, 0.4, 0.03), flow: 0.06 }, 2: { lit: "#3a1a1a", shade: "#0c0404", tone: flat(0.35), flow: 0.4, grain: 0.4 }, 3: { lit: "#2a3a2a", shade: "#080c08", tone: flat(0.35), flow: 0.1 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 0, 1080, 960); g.fillStyle = R(3); g.fillRect(0, 960, 1080, 960); } },
  live: (c, t, f) => { const lf = f - start, z = ev.zone - start;
    // top: hooded cultists round a glowing circle; bottom: a saucer's beam over the desert fence
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + f * 0.01, x = 540 + Math.cos(a) * 280, y = 620 + Math.sin(a) * 90; c.fillStyle = "#0a0606"; path(c, [[x - 50, y + 120], [x - 30, y - 60], [x, y - 110], [x + 30, y - 60], [x + 50, y + 120]]); c.fill(); }
    c.strokeStyle = `rgba(255,60,40,${0.6 + 0.3 * Math.sin(f * 0.4)})`; c.lineWidth = 6; c.beginPath(); c.ellipse(540, 680, 200, 56, 0, 0, TAU); c.stroke(); c.beginPath(); for (let i = 0; i < 6; i++) { const a = (i / 5) * TAU * 2 - Math.PI / 2; c.lineTo(540 + Math.cos(a) * 180, 680 + Math.sin(a) * 50); } c.stroke(); glow(c, 540, 680, 300, "255,60,40", 0.3);
    const sx = 540 + 120 * Math.sin(f * 0.04); c.fillStyle = "#8a9090"; c.beginPath(); c.ellipse(sx, 1230, 200, 46, 0, 0, TAU); c.fill(); c.fillStyle = "#b8d0c8"; c.beginPath(); c.ellipse(sx, 1205, 80, 46, 0, Math.PI, TAU); c.fill();
    c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(160,255,190,${0.18 + 0.06 * Math.sin(f * 0.5)})`; path(c, [[sx - 60, 1260], [sx + 60, 1260], [sx + 240, 1800], [sx - 240, 1800]]); c.fill(); c.restore();
    c.strokeStyle = "#3a3a30"; c.lineWidth = 4; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(i * 100, 1700); c.lineTo(i * 100, 1820); c.stroke(); } c.beginPath(); c.moveTo(0, 1720); c.lineTo(1080, 1720); c.moveTo(0, 1780); c.lineTo(1080, 1780); c.stroke();
    tag(c, "UNE SECTE ?", 540, 300, t, 0.2, 56, -0.04); tag(c, "ZONE 51 ?", 540, 1100, t, z / 30 - 0.4, 56, 0.04); },
  cam: (t) => ({ z: 1.02, x: 540, y: mix(780, 1160, ease(clamp((t - 1.2) / 1.6))) }),
});

// ======================================================================= APPLE · or a secret government project, Apple-Pie, opening doors to other dimensions
const apple = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:apple", focus: [540, 800], seed: 523, regs: { 1: { lit: "#2a2a24", shade: "#0a0a08", tone: flat(0.2), flow: 0.3, grain: 0.3 }, 2: { lit: "#d8c89a", shade: "#7a6a42", cut: 0.5, tone: lin(200, 300, 900, 1400, 0.92, 0.6), flow: 0.02 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[140, 260], [940, 240], [960, 1340], [160, 1360]]); } },
  live: (c, t, f) => { const lf = f - start;
    // a classified file, black redaction bars, then a door of light opening on it
    c.save(); c.translate(550, 400); c.rotate(-0.02); c.fillStyle = "#141110"; c.font = SANS(36); c.textAlign = "center"; c.fillText("OFFICE OF STRATEGIC SERVICES", 0, 0); c.font = SANS(70); c.fillText("PROJET APPLE-PIE", 0, 100); c.textAlign = "left";
    const r = rng(27); for (let i = 0; i < 12; i++) { const w = 200 + r() * 400, red = r() < 0.45; c.fillStyle = red ? "#0a0806" : "rgba(20,17,16,0.5)"; c.fillRect(-340, 180 + i * 56, w, red ? 34 : 10); } c.restore();
    stamp(c, "CLASSIFIÉ", 760, 1220, 64, lf, 10, 0.12);
    const open = ease(clamp((lf - (ev.portes - start) + 6) / 24)); if (open > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = `rgba(190,170,255,${0.6 * open})`; c.fillRect(540 - 120 * open, 600, 240 * open, 520); glow(c, 540, 860, 500 * open, "170,140,255", 0.5 * open); c.restore();
      for (let i = 0; i < 20; i++) { const a = i * 0.9 + f * 0.05, d = (lf * 6 + i * 40) % 600; c.fillStyle = `rgba(200,180,255,${0.5 * open})`; c.beginPath(); c.arc(540 + Math.cos(a) * d, 860 + Math.sin(a) * d, 4, 0, TAU); c.fill(); } }
    tag(c, "D'AUTRES DIMENSIONS ?", 540, 1560, t, (ev.portes - start) / 30 - 0.1, 46, -0.03); },
  cam: still(540, 900, 1.02, 0.1, 6),
});

// ======================================================================= DARK · it lives in darkness, imitates its victims, steals their voices
const dark = (ev: Record<string, number>, start: number): SceneDef => { const U = { x: 170, y: 1920 - 1920 * 0.78, k: 0.78 }; return {
  spec: { key: "u:dark2", focus: [430, 800], seed: 525, regs: { 1: { lit: "#141418", shade: "#020203", tone: rad(540, 1000, 900, 0.22, 0.01), flow: 0.06 }, ...unknownRegs(U.x, U.y, U.k) },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); unknownPaint(g, R, U.x, U.y, U.k); },
    over: (c) => unknownOver(c, U.x, U.y, U.k) },
  live: (c, t, f) => { const lf = f - start, im = ev.imite - start, vo = ev.vole - start;
    // the dark closes over it: only a breathing pool of light shows the face, wider as the narration names what it does
    const open = 260 + 120 * clamp((lf - im + 10) / 30) + 30 * Math.sin(f * 0.09), hx = U.x + 330 * U.k, hy = U.y + 420 * U.k + 80;
    const g = c.createRadialGradient(hx, hy, open * 0.35, hx, hy, open * 1.6); g.addColorStop(0, "rgba(2,2,3,0)"); g.addColorStop(0.55, "rgba(2,2,3,0.65)"); g.addColorStop(1, "rgba(2,2,3,0.97)"); c.fillStyle = g; c.fillRect(0, 0, 1080, 1920);
    fog(c, f * 2.5, 1300, 1900, 0.08, "150,150,170"); dust(c, f, 33, 30, "200,200,220", 0.3);
    tag(c, "IL VIT DANS LE NOIR", 540, 200, t, (ev.noir - start) / 30 - 0.4, 50, -0.03); tag(c, "IL IMITE", 820, 300, t, im / 30, 44, 0.04);
    bubble(c, "« AIDE-MOI… »", 780, 560, 50, t, vo / 30 + 0.3); },
  cam: still(500, 900, 1.06, 0.1, 6),
}; };

// ======================================================================= FOG · but in Greenville there is one more detail: a fog, thick, unnatural
const fogScene = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:fog", focus: [540, 1000], seed: 527, regs: { 1: { lit: "#2a3040", shade: "#080a10", tone: rad(540, 700, 1200, 0.4, 0.04), flow: 0.06 }, 2: { lit: "#2e2a2c", shade: "#0a0809", tone: lin(0, 600, 0, 1400, 0.36, 0.1), flow: Math.PI / 2, grain: 0.3 }, 3: { lit: "#e8c070", shade: "#5a3a18", cut: 0.4, tone: rad(540, 820, 300, 0.9, 0.4), flow: 0.02 }, 4: { lit: "#2a2624", shade: "#0a0808", tone: flat(0.3), flow: 0.05 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[0, 1400], [0, 760], [260, 760], [260, 640], [380, 640], [380, 1400]]); fillP(g, [[300, 1400], [300, 600], [780, 600], [780, 1400]]); fillP(g, [[720, 1400], [720, 700], [1080, 700], [1080, 1400]]);
      g.fillStyle = R(3); fillP(g, [[320, 760], [760, 760], [740, 880], [340, 880]]); g.fillStyle = R(4); fillP(g, [[0, 1380], [1080, 1380], [1080, 1920], [0, 1920]]); } },
  live: (c, t, f) => { const lf = f - start, k = clamp((lf - (ev.brouillard - start) + 10) / 60);
    c.fillStyle = "#3a2210"; c.font = SANS(44); c.textAlign = "center"; c.fillText("GREENVILLE", 540, 836); c.textAlign = "left"; for (let i = 0; i < 18; i++) { const on = (Math.floor(f / 4) + i) % 3 !== 0; c.fillStyle = on ? "#fff2b0" : "#6a5020"; c.beginPath(); c.arc(330 + i * 24, 754, 6, 0, TAU); c.fill(); }
    for (let i = 0; i < 4; i++) fog(c, f * (1.5 + i * 0.4) + i * 300, mix(1900, 600, k) + i * 120, 1920, 0.12 + 0.18 * k, "200,200,210");
    tag(c, "UN BROUILLARD", 540, 300, t, (ev.brouillard - start) / 30 - 0.2, 56, -0.03); tag(c, "ÉPAIS. ANORMAL.", 540, 400, t, (ev.brouillard - start) / 30 + 0.8, 44, 0.03); },
  cam: (t) => ({ z: 1.02 + 0.1 * ease(clamp(t / 6)), x: 540, y: 1000 }),
});

// ======================================================================= SKETCH · she laughs, draws what the Unknown might look like, pins it in the middle, and waits
const sketch = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:sketch", focus: [540, 900], seed: 529, regs: { 1: CORK, 2: { lit: "#efe6cc", shade: "#a89a78", cut: 0.5, tone: flat(0.92), flow: 0.02 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[290, 500], [800, 480], [820, 1260], [280, 1280]]); } },
  live: (c, t, f) => { const lf = f - start, p = clamp((lf - (ev.dessine - start)) / 80);
    // her sketch of the Unknown, drawn stroke by stroke in pencil: the long neck, the hanging head, the grin
    const L: P[][] = [[[400, 1240], [420, 1020], [480, 960], [640, 960], [700, 1020], [720, 1240]], [[540, 980], [600, 860], [620, 760], [560, 680], [480, 660]], [[580, 980], [650, 860], [660, 750], [600, 660]], [[480, 660], [420, 620], [400, 540], [440, 480], [520, 470], [580, 520], [600, 600], [560, 660], [480, 660]], [[440, 540], [460, 556]], [[520, 536], [540, 552]], [[430, 600], [470, 630], [540, 630], [580, 600]], [[440, 470], [460, 430], [480, 460], [500, 420], [520, 460], [550, 430], [560, 476]]];
    c.strokeStyle = "#2a2420"; c.lineWidth = 5; c.lineCap = "round"; const n = L.length; L.forEach((pl, i) => { const q = clamp(p * n - i); if (q <= 0) return; const m = Math.max(2, Math.ceil(pl.length * q)); c.beginPath(); pl.slice(0, m).forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
    for (let i = 0; i < 8 && p > 0.7; i++) { c.beginPath(); c.moveTo(590 + i * 6, 700 + i * 30); c.lineTo(640 + i * 2, 710 + i * 30); c.stroke(); }
    const pin = lf > ev.croquis - start; if (pin) { c.fillStyle = "#e8c23a"; c.beginPath(); c.arc(550, 500, 16, 0, TAU); c.fill(); }
    if (lf > ev.attend - start - 10) { c.fillStyle = "#141110"; c.font = SANS(60); c.textAlign = "center"; c.fillText("?", 760 + 10 * Math.sin(f * 0.2), 1400); c.textAlign = "left"; }
    c.strokeStyle = "#c8202a"; c.lineWidth = 5; for (const [x, y] of [[100, 300], [980, 260], [120, 1600], [960, 1600]] as P[]) { c.beginPath(); c.moveTo(550, 500); c.lineTo(x, y); c.stroke(); }
    tag(c, "SON CROQUIS", 540, 1440, t, (ev.croquis - start) / 30 - 0.2, 48, -0.03); bubble(c, "HA HA…", 860, 360, 48, t, 0.2); },
  cam: still(540, 900, 1.04, 0.12, 6),
});

// ======================================================================= NOTHING · nothing happens (a beat of stillness: the clock)
const nothing = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:nothing", focus: [540, 900], seed: 531, regs: { 1: { lit: "#3a3028", shade: "#0c0a08", tone: rad(540, 900, 900, 0.45, 0.05), flow: 0.2 }, 2: { lit: "#1a1a1a", shade: "#000", tone: flat(0.1) } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[290, 700], [790, 700], [790, 1060], [290, 1060]]); } },
  live: (c, t, f) => { const lf = f - start; c.fillStyle = "#ff3a2a"; c.font = SANS(150); c.textAlign = "center"; c.fillText(lf % 30 < 20 ? "1:59" : "1 59", 540, 940); c.textAlign = "left"; glow(c, 540, 880, 300, "255,60,40", 0.2); tag(c, "RIEN.", 540, 560, t, 0.1, 60, -0.03); fog(c, f * 3, 1200, 1900, 0.12, "200,200,210"); dust(c, f, 31, 30, "255,120,100", 0.35); },
  cam: (t) => ({ z: 1.04 + 0.04 * t, x: 540, y: 900 }),
});

// ======================================================================= WHISPER · 2 a.m., a whisper from the bathroom: "Olivia… help…"
const whisper = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:whisper2", focus: [700, 1000], seed: 533, regs: { ...room(["#3a3a44", "#0a0a10"]), ...oliviaRegs(280, 1880, 0.95), 3: { lit: "#6a6460", shade: "#1a1816", cut: 0.45, tone: flat(0.5), flow: Math.PI / 2, grain: 0.2 }, 4: { lit: "#060606", shade: "#000", tone: flat(0), ink: true } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1500, 1080, 420); g.fillStyle = R(3); fillP(g, [[600, 600], [940, 600], [940, 1500], [600, 1500]]);
      oliviaPaint(g, R, 280, 1880, 0.95, { arms: [0.14, 0.1, 0.4, -1.7] }); },
    over: (c) => oliviaOver(c, 280, 1880, 0.95, { arms: [0.14, 0.1, 0.4, -1.7] }) },
  live: (c, t, f) => { const lf = f - start; oliviaFace(c, 280, 1880, 0.95, lf > ev.aide - start ? "terror" : lf > ev.olivia - start ? "scared" : "calm", lf > ev.olivia - start ? 1 : 0, lf < ev.olivia - start && (f % 60) < 3); c.fillStyle = "#c8c0b0"; c.beginPath(); c.arc(640, 1060, 14, 0, TAU); c.fill();
    // the light under the door, the words seeping out
    c.fillStyle = `rgba(255,240,200,${0.5 + 0.2 * Math.sin(f * 0.3)})`; c.fillRect(600, 1494, 340, 6); glow(c, 770, 1500, 200, "255,240,200", 0.2);
    c.font = SANS(52); c.textAlign = "center"; const w1 = clamp((lf - (ev.olivia - start)) / 20), w2 = clamp((lf - (ev.aide - start)) / 20); c.fillStyle = `rgba(230,220,240,${w1})`; c.fillText("« Olivia… »", 770 + 6 * Math.sin(f * 0.4), 900 - 30 * w1); c.fillStyle = `rgba(255,120,110,${w2})`; c.fillText("« Aide-moi… »", 770 + 6 * Math.sin(f * 0.5), 1180 - 30 * w2); c.textAlign = "left";
    c.fillStyle = "#ff3a2a"; c.font = SANS(44); c.fillText("2:00", 120, 560); tag(c, "LA SALLE DE BAIN", 770, 480, t, 0.3, 42, 0.03); },
  cam: still(560, 1100, 1.04, 0.1, 6),
});

// ======================================================================= FLICKER · the lights flicker; "Ariella? Sean? Stop messing around…"
const flicker = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:flicker2", focus: [540, 900], seed: 535, regs: { ...room(["#4a4a50", "#0e0e12"]), ...oliviaRegs(330, 1900, 1.04), 3: { lit: "#6a6460", shade: "#1a1816", cut: 0.45, tone: flat(0.5), flow: Math.PI / 2, grain: 0.2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); g.fillRect(0, 1500, 1080, 420); g.fillStyle = R(3); fillP(g, [[600, 600], [940, 600], [940, 1500], [600, 1500]]); oliviaPaint(g, R, 330, 1900, 1.04, { arms: [0.5, -1.9, 0.5, -1.9] }); },
    over: (c) => oliviaOver(c, 330, 1900, 1.04, { arms: [0.5, -1.9, 0.5, -1.9] }) },
  live: (c, t, f) => { const lf = f - start, off = (f % 13 < 3) || (f % 29 < 2); oliviaFace(c, 330, 1900, 1.04, "terror", Math.sin(f * 0.13));
    c.fillStyle = "#e8e0c0"; c.beginPath(); c.arc(540, 140, 30, 0, TAU); c.fill(); c.strokeStyle = "#1a1a1a"; c.lineWidth = 4; c.beginPath(); c.moveTo(540, 0); c.lineTo(540, 110); c.stroke(); if (!off) glow(c, 540, 140, 600, "255,240,200", 0.35);
    if (off) { c.fillStyle = "rgba(0,0,0,0.75)"; c.fillRect(0, 0, 1080, 1920); }
    bubble(c, "ARIELLA ?", 560, 560, 50, t, (ev.ariella - start) / 30 - 0.1); bubble(c, "SEAN ?", 800, 760, 50, t, (ev.sean - start) / 30 - 0.1); },
  cam: (t) => ({ z: 1.04 + 0.06 * ease(clamp(t / 4)), x: 520 + 4 * Math.sin(t * 20) * (t % 1 < 0.1 ? 1 : 0), y: 1000 }),
});

// ======================================================================= CRY · the voice breaks; panicked screams, as if the creature behind the door were under attack
const cry = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:cry", focus: [540, 1000], seed: 537, regs: { 1: { lit: "#4a3a3a", shade: "#0e0808", cut: 0.45, tone: flat(0.4), flow: Math.PI / 2, grain: 0.3 }, 2: { lit: "#6a6460", shade: "#1a1816", cut: 0.45, tone: rad(540, 1000, 600, 0.6, 0.3), flow: Math.PI / 2, grain: 0.2 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[240, 300], [840, 300], [840, 1800], [240, 1800]]); } },
  live: (c, t, f) => { const lf = f - start, at = ev.brise - start, sh = lf > at ? shake(lf % 20, 0, 20, 10) : 0; c.save(); c.translate(sh, 0);
    c.strokeStyle = "#3a3634"; c.lineWidth = 8; c.strokeRect(300, 380, 480, 600); c.strokeRect(300, 1060, 480, 680); c.fillStyle = "#c8c0b0"; c.beginPath(); c.arc(320 + 440, 1060, 20, 0, TAU); c.fill(); c.restore();
    // the scream written across the door, jagged
    if (lf > at) { const sd = Math.floor(lf / 3), r = rng(sd); c.font = SANS(110); c.textAlign = "center"; c.fillStyle = "#ff3a2a"; c.save(); c.translate(540 + (r() - 0.5) * 20, 1000 + (r() - 0.5) * 20); c.rotate((r() - 0.5) * 0.15); c.fillText("AAAAH !", 0, 0); c.restore(); c.textAlign = "left";
      c.strokeStyle = "rgba(255,60,40,0.7)"; c.lineWidth = 6; for (let i = 0; i < 8; i++) { const a = r() * TAU; c.beginPath(); c.moveTo(540 + Math.cos(a) * 300, 1000 + Math.sin(a) * 300); c.lineTo(540 + Math.cos(a) * 420, 1000 + Math.sin(a) * 420); c.stroke(); } }
    c.fillStyle = `rgba(255,240,200,${lf % 8 < 4 ? 0.7 : 0.2})`; c.fillRect(240, 1794, 600, 6); tag(c, "ATTAQUÉE ?", 540, 220, t, (ev.hurle - start) / 30 + 0.6, 52, -0.03); },
  cam: (t) => ({ z: 1.0 + 0.12 * ease(clamp(t / 3)), x: 540, y: 1000 }),
});

// ======================================================================= DOOR · black fog seeps under the door; Olivia opens it
const door = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:door", focus: [540, 1400], seed: 539, regs: { 1: { lit: "#3a3a40", shade: "#0a0a0e", cut: 0.45, tone: flat(0.35), flow: Math.PI / 2, grain: 0.3 }, 2: { lit: "#6a6460", shade: "#1a1816", cut: 0.45, tone: flat(0.5), flow: Math.PI / 2, grain: 0.2 }, 3: { lit: "#3a2e26", shade: "#0e0a08", tone: flat(0.3), flow: 0.05 }, ...FIG },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(3); g.fillRect(0, 1500, 1080, 420); } },
  live: (c, t, f) => { const lf = f - start, op = ease(clamp((lf - (ev.ouvre - start) + 4) / 20));
    // the door swinging open onto pure black; the black fog creeping over the floor towards us
    c.fillStyle = "#020202"; c.fillRect(300, 400, 480, 1100); c.fillStyle = "#6a6460"; path(c, [[300, 400], [300 + 480 * (1 - op), 400 + 60 * op], [300 + 480 * (1 - op), 1500 - 60 * op], [300, 1500]]); c.fill();
    c.fillStyle = "#c8c0b0"; c.beginPath(); c.arc(300 + 440 * (1 - op), 1000, 16, 0, TAU); c.fill(); // the knob
    for (let i = 0; i < 16; i++) { const k = clamp((lf - i * 3) / 70), x = 300 + (i * 61) % 480, y = 1500 + k * 300 * (0.5 + (i % 3) * 0.3); c.fillStyle = `rgba(6,4,6,${0.85 * k})`; c.beginPath(); c.ellipse(x + 60 * Math.sin(f * 0.05 + i), y, 120 * k + 20, 50 * k + 10, 0, 0, TAU); c.fill(); }
    c.fillStyle = "#e8c4a6"; c.beginPath(); c.ellipse(820 - 80 * op, 1000, 50, 36, 0, 0, TAU); c.fill(); c.fillStyle = "#7a8a4a"; c.fillRect(840 - 80 * op, 970, 260, 60); // her hand on the knob
    tag(c, "BROUILLARD NOIR", 540, 300, t, 0.2, 54, -0.03); },
  cam: (t) => ({ z: 1.02 + 0.12 * ease(clamp(t / 4)), x: 540, y: 1100 }),
});

// ======================================================================= TENTACLES · a bulky shape with frenzied tentacles dragged into the fog; then silence
const tentacles = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:tentacles", focus: [540, 1000], seed: 541, regs: { 1: { lit: "#141218", shade: "#020203", tone: rad(540, 1000, 900, 0.3, 0.02), flow: 0.1 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); } },
  live: (c, t, f) => { const lf = f - start, pull = ease(clamp((lf - (ev.aspiree - start) + 6) / 40)), quiet = lf > ev.arretent - start;
    const cx = 540, cy = mix(1000, 600, pull), s = 1 - 0.8 * pull;
    // the black fog vortex pulling it in
    for (let i = 0; i < 40; i++) { const a = i * 0.5 + f * 0.08, d = 120 + ((i * 37 + lf * 4) % 520); c.strokeStyle = `rgba(60,50,70,${0.4 * (1 - d / 640)})`; c.lineWidth = 14; c.beginPath(); c.arc(540, 600, d, a, a + 0.6); c.stroke(); }
    if (pull < 1) { c.save(); c.translate(cx, cy); c.scale(s, s);
      // the bulky mass, frenzied tentacles thrashing (frenetic until it goes quiet): ribbed like its neck, the same pale lilac skin
      const sp = quiet ? 0.05 : 0.42, tr = rng(61);
      for (let i = 0; i < 12; i++) { const a0 = (i / 12) * TAU + 0.25, len = 14 + (i % 3) * 3, pts: P[] = [[0, 0]];
        for (let k = 1; k <= len; k++) { const r = k * 24, w = Math.sin(f * sp + i * 1.7 + k * 0.3) * 0.5 * k / 8; pts.push([Math.cos(a0 + w) * r, Math.sin(a0 + w) * r + k * 6]); }
        const WD = (k: number) => 46 * (1 - k / (len + 1)) + 6; c.lineCap = "round";
        for (const pass of [0, 1]) for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], wd = WD(k);
          c.strokeStyle = pass ? "#b4a2b0" : "#3e2e3c"; c.lineWidth = pass ? wd : wd + 8; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
        c.strokeStyle = "rgba(60,36,52,0.7)"; c.lineWidth = 3; for (let k = 2; k < pts.length; k += 2) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], wd = WD(k), nx = -(y1 - y0), ny = x1 - x0, nl = Math.hypot(nx, ny) || 1; // the rings
          c.beginPath(); c.moveTo(x1 + nx / nl * wd / 2, y1 + ny / nl * wd / 2); c.quadraticCurveTo(x1 + (x1 - x0) * 0.3, y1 + (y1 - y0) * 0.3, x1 - nx / nl * wd / 2, y1 - ny / nl * wd / 2); c.stroke(); }
        const [ex, ey] = pts[pts.length - 1]; c.fillStyle = "rgba(130,16,16,0.8)"; c.beginPath(); c.arc(ex, ey, 6, 0, TAU); c.fill(); }
      // the body: wrinkled pale skin, torn blue-grey shirt rags, several hollow eyes and the stretched grin
      c.fillStyle = "#3e2e3c"; c.beginPath(); c.ellipse(0, 0, 214, 184, 0, 0, TAU); c.fill(); c.fillStyle = "#c8b6c2"; c.beginPath(); c.ellipse(0, 0, 204, 174, 0, 0, TAU); c.fill();
      c.fillStyle = "#8a9aaa"; path(c, [[-200, 40], [-150, 120], [-60, 170], [-90, 110], [-140, 60]]); c.fill(); path(c, [[190, 60], [120, 150], [150, 80]]); c.fill();
      c.strokeStyle = "rgba(70,46,62,0.7)"; c.lineWidth = 4; for (const yy of [-130, -108, -86]) { c.beginPath(); c.moveTo(-90, yy); c.quadraticCurveTo(0, yy - 14, 90, yy + 4); c.stroke(); }
      for (const [ex2, ey2, r] of [[-70, -50, 24], [60, -54, 20], [140, -10, 11], [-140, -6, 10]] as number[][]) { c.fillStyle = "rgba(60,30,52,0.55)"; c.beginPath(); c.ellipse(ex2, ey2 + 5, r + 14, r + 16, 0, 0, TAU); c.fill(); c.fillStyle = "#040203"; c.beginPath(); c.ellipse(ex2, ey2, r, r * 1.2, 0, 0, TAU); c.fill(); }
      const M: P[] = [[-130, 20], [-60, 6], [0, 4], [60, 6], [130, 24], [110, 96], [40, 140], [-40, 140], [-110, 96]];
      c.fillStyle = "#3a0c0c"; path(c, M); c.fill(); c.save(); path(c, M); c.clip(); c.fillStyle = "#8a2a28"; c.fillRect(-140, 0, 280, 30); c.fillRect(-140, 118, 280, 30);
      for (let i = 0; i < 13; i++) { const lx = -114 + i * 19, l = 22 + tr() * 18, tilt = (tr() - 0.5) * 8; c.fillStyle = tr() < 0.35 ? "#a8843a" : "#d6c088"; path(c, [[lx - 7, 14], [lx + 7, 14], [lx + 5 + tilt, 14 + l], [lx - 5 + tilt, 10 + l]]); c.fill(); }
      for (let i = 0; i < 11; i++) { const lx = -96 + i * 19, l = 18 + tr() * 14, tilt = (tr() - 0.5) * 8; c.fillStyle = tr() < 0.35 ? "#9a7a34" : "#c8b27a"; path(c, [[lx - 7, 132], [lx + 7, 132], [lx + 5 + tilt, 132 - l], [lx - 5 + tilt, 136 - l]]); c.fill(); }
      c.restore(); c.strokeStyle = "rgba(60,30,40,0.85)"; c.lineWidth = 5; path(c, M); c.stroke();
      c.fillStyle = "rgba(130,16,16,0.75)"; for (let i = 0; i < 6; i++) { const x = -80 + tr() * 160; c.fillRect(x - 5, 130, 10, 40 + tr() * 70); }
      c.restore(); }
    glow(c, 540, 600, 200, "120,90,160", 0.2 + 0.1 * Math.sin(f * 0.3)); if (!quiet) stamp(c, "AAAAAH", 540, 1600, 90, lf, 4, -0.1, "255,60,40"); else tag(c, "… SILENCE.", 540, 1600, t, (ev.arretent - start) / 30, 52, -0.03); },
  cam: (t) => ({ z: 1.06, x: 540 + 6 * Math.sin(t * 9), y: 960 }),
});

// ======================================================================= ABYSS · a black abyss; dozens of voices calling her, promising the impossible
const abyss = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: { key: "u:abyss2", focus: [540, 900], seed: 543, regs: { 3: { lit: "#050304", shade: "#000", tone: flat(0), ink: true }, 1: { lit: "#3a3a40", shade: "#0a0a0e", cut: 0.45, tone: flat(0.32), flow: Math.PI / 2, grain: 0.3 }, 2: { lit: "#6a6460", shade: "#1a1816", cut: 0.45, tone: flat(0.5), flow: Math.PI / 2 }, ...FIG, ...oliviaRegs(540, 2150, 1.3), 23: { lit: "#8a6048", shade: "#24120a", cut: 0.4, tone: flat(0.66), flow: 1.35, grain: 0.35 } },
    paint: (g, R) => { g.fillStyle = R(1); g.fillRect(0, 0, 1080, 1920); g.fillStyle = R(2); fillP(g, [[200, 300], [880, 300], [880, 1500], [200, 1500]]); g.fillStyle = R(3); g.fillRect(260, 360, 560, 1140); oliviaPaint(g, R, 540, 2150, 1.3, { back: true }); },
    over: (c) => oliviaOver(c, 540, 2150, 1.3, { back: true }) },
  live: (c, t, f) => { const lf = f - start;
    // the doorway is a black pit with a faint red Entity glow; voices spiral out of it towards her
    glow(c, 540, 930, 380, "220,40,50", 0.32 + 0.08 * Math.sin(f * 0.2));
    const W = ["…Olivia…", "…viens…", "…tu sauras…", "…l'impossible…", "…par ici…", "…Olivia…", "…l'inconnu…"], r = rng(29); c.font = SANS(40); c.textAlign = "center";
    for (let i = 0; i < 14; i++) { const k = ((lf * 1.2 + i * 28) % 160) / 160, a = r() * TAU + k * 2, d = 40 + k * 420; c.fillStyle = `rgba(230,210,230,${Math.sin(k * Math.PI) * 0.8})`; c.fillText(W[i % W.length], 540 + Math.cos(a) * d, 900 + Math.sin(a) * d * 0.9); } c.textAlign = "left";
    tag(c, "UN GOUFFRE NOIR", 540, 220, t, (ev.gouffre - start) / 30 - 0.3, 52, -0.03); },
  cam: (t) => ({ z: 1.02 + 0.16 * ease(clamp(t / 6)), x: 540, y: 960 }),
});

// ======================================================================= SQUARE · the Entity took the Unknown; now it wanders the streets of Greenville
const square = (ev: Record<string, number>, start: number): SceneDef => ({
  spec: heroSpec(), reveal: 0.9,
  live: (c, t, f) => { const lf = f - start; bulbs(c, f);
    // the Entity's red glow over Greenville, its fog rolling in, the call at the end
    glow(c, 860, 120, 700, "200,30,40", 0.16 + 0.05 * Math.sin(f * 0.15)); fog(c, f * 2, 1300, 1900, 0.16, "200,190,200");
    bubble(c, "« …TON NOM… »", 340, 860, 40, t, (ev.nom - start) / 30 - 0.2, true); stamp(c, "NE RÉPONDS PAS", 540, 1800, 62, lf, ev.reponds - start - 6, -0.08); },
  cam: (t) => ({ z: 1.12 - 0.08 * ease(clamp(t / 9)), x: 540, y: 900 + 60 * ease(clamp(t / 9)) }),
});

export const scenes = (ev: Record<string, number>, st: Record<string, number>): Record<string, SceneDef> => ({
  legend: legend(ev, st.legend), thesis: thesis(ev, st.thesis), stage: stage(ev, st.stage), friend: friend(ev, st.friend), motel: motel(ev, st.motel), board: board(ev, st.board),
  seance: seance(ev, st.seance), cinema: cinema(ev, st.cinema), voices: voices(ev, st.voices), hospital: hospital(ev, st.hospital), theories: theories(ev, st.theories), apple: apple(ev, st.apple),
  dark: dark(ev, st.dark), fog: fogScene(ev, st.fog), sketch: sketch(ev, st.sketch), nothing: nothing(ev, st.nothing), whisper: whisper(ev, st.whisper), flicker: flicker(ev, st.flicker),
  cry: cry(ev, st.cry), door: door(ev, st.door), tentacles: tentacles(ev, st.tentacles), abyss: abyss(ev, st.abyss), square: square(ev, st.square),
});
