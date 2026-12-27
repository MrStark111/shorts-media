// OLIVIA · the student who investigates the Unknown (DBD lore "All Things Wicked"). She has no official art, so she is
// drawn as the story gives her: a young graduate student, sceptical and stubborn, on the road in a cheap motel. Design
// kept identical in every shot: dark brown hair in a high ponytail with a loose fringe, an olive field jacket (stand
// collar, zip, four flap pockets, rolled cuffs) over a white tee, slim jeans, white sneakers, a canvas satchel strap.
// Built in the series hand: her body is painted into the scene's board as regions (scratched like everything else),
// the seams and folds are inked over it, and her face (eyes, brows, mouth) is drawn live so her expression can change.
// Local units: feet at (0, 0), top of the head at (0, -1000); x right. Placed at (x, y) and scaled by k.
import type { Ctx, P } from "./core";
import { TAU, path, lin, flat, type Reg } from "./scratchKit";

type Pose = { arms?: [number, number, number, number]; back?: boolean }; // [left shoulder, left elbow, right shoulder, right elbow], radians, 0 = hanging
const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const SH = 128, UA = 235, FA = 215; // shoulder half-width, upper arm, forearm
const armPts = (side: number, a: number, e: number) => { const sx = side * SH, sy = -800, ex = sx + side * Math.sin(a) * UA, ey = sy + Math.cos(a) * UA, b = a + e, hx = ex + side * Math.sin(b) * FA, hy = ey + Math.cos(b) * FA; return { sx, sy, ex, ey, hx, hy, b }; };

// her regions (ids 20-27), with gradients that follow where she stands
export const oliviaRegs = (x: number, y: number, k: number): Record<number, Reg> => ({
  20: { lit: "#8a9a52", shade: "#262e10", cut: 0.42, tone: lin(x - 200 * k, y - 900 * k, x + 200 * k, y - 400 * k, 0.78, 0.4), flow: 1.45, grain: 0.18 }, // olive jacket
  21: { lit: "#56688a", shade: "#141c2c", cut: 0.42, tone: lin(x, y - 500 * k, x, y, 0.6, 0.3), flow: Math.PI / 2, grain: 0.25 },                       // jeans
  22: { lit: "#f0caa8", shade: "#9a6a52", cut: 0.35, tone: lin(x - 80 * k, y - 980 * k, x + 80 * k, y - 820 * k, 0.92, 0.62), flow: 1.2, grain: 0.05 }, // skin
  23: { lit: "#4a2e20", shade: "#120806", cut: 0.4, tone: lin(x - 60 * k, y - 1000 * k, x + 60 * k, y - 860 * k, 0.5, 0.2), flow: 1.35, grain: 0.35 }, // dark brown hair
  24: { lit: "#f4f0e6", shade: "#9a948a", cut: 0.45, tone: flat(0.85), flow: 0.1 },                                                                    // white tee
  25: { lit: "#eceae4", shade: "#6a6660", tone: flat(0.8), flow: 0.05 },                                                                                // sneakers
  26: { lit: "#7a5a3a", shade: "#2a1a0c", tone: flat(0.5), flow: 0.6 },                                                                                 // satchel strap
});

export const oliviaPaint = (g: Ctx, R: (n: number) => string, x: number, y: number, k: number, pose: Pose = {}) => {
  const [la, le, ra, re] = pose.arms ?? [0.12, 0.1, 0.12, 0.1]; g.save(); g.translate(x, y); g.scale(k, k); g.lineCap = "round"; g.lineJoin = "round";
  // ponytail and the back of the hair, behind everything
  g.fillStyle = R(23); fillP(g, [[30, -985], [96, -1010], [130, -960], [124, -860], [104, -780], [80, -740], [70, -820], [78, -900]]);
  // legs: jeans, slightly apart, sneakers
  g.fillStyle = R(21); fillP(g, [[-98, -470], [-4, -470], [-14, -250], [-26, -40], [-82, -40], [-96, -250]]); fillP(g, [[6, -470], [98, -470], [96, -250], [84, -40], [28, -40], [16, -250]]);
  g.fillStyle = R(25); fillP(g, [[-92, -46], [-22, -46], [-10, -14], [-14, 0], [-104, 0], [-102, -20]]); fillP(g, [[22, -46], [90, -46], [104, -20], [104, 0], [14, 0], [12, -14]]);
  // the far arm first when seen from the back
  const arm = (side: number, a: number, e: number) => { const A = armPts(side, a, e);
    g.strokeStyle = R(20); g.lineWidth = 74; g.beginPath(); g.moveTo(A.sx, A.sy); g.lineTo(A.ex, A.ey); g.stroke(); g.lineWidth = 64; g.beginPath(); g.moveTo(A.ex, A.ey); g.lineTo(A.ex + (A.hx - A.ex) * 0.8, A.ey + (A.hy - A.ey) * 0.8); g.stroke();
    g.fillStyle = R(22); g.save(); g.translate(A.hx, A.hy); g.rotate(-side * A.b); // the hand: palm, fingers together, the thumb
    fillP(g, [[-26, -26], [26, -26], [30, 10], [24, 50], [8, 62], [-10, 60], [-24, 44], [-30, 8]]); fillP(g, [[side * 22, -16], [side * 44, 6], [side * 40, 26], [side * 24, 18]]); g.restore(); };
  arm(-1, la, le); arm(1, ra, re);
  // torso: jacket open over the tee, to the hips
  g.fillStyle = R(20); fillP(g, [[-SH - 20, -800], [-60, -830], [60, -830], [SH + 20, -800], [130, -620], [118, -440], [-118, -440], [-130, -620]]);
  if (!pose.back) { g.fillStyle = R(24); fillP(g, [[-44, -826], [44, -826], [34, -640], [26, -456], [-26, -456], [-34, -640]]); }
  g.fillStyle = R(26); fillP(g, [[-110, -800], [-86, -812], [100, -500], [80, -486]]);
  // neck, head, ears
  g.fillStyle = R(22); fillP(g, [[-24, -860], [24, -860], [28, -816], [-28, -816]]);
  if (!pose.back) {
    fillP(g, [[-60, -940], [-62, -900], [-54, -866], [-34, -842], [0, -832], [34, -842], [54, -866], [62, -900], [60, -940], [48, -985], [0, -1000], [-48, -985]]);
    g.beginPath(); g.ellipse(-62, -906, 10, 18, 0, 0, TAU); g.ellipse(62, -906, 10, 18, 0, 0, TAU); g.fill();
    // hair: the crown pulled back, the loose fringe falling over the forehead, strands by the ears
    g.fillStyle = R(23); fillP(g, [[-66, -930], [-64, -972], [-40, -1000], [0, -1010], [42, -1002], [66, -974], [66, -930], [50, -950], [24, -958], [6, -944], [-14, -962], [-40, -950]]);
    fillP(g, [[-66, -934], [-58, -940], [-56, -880], [-64, -866]]); fillP(g, [[66, -934], [58, -940], [58, -884], [66, -872]]);
  } else { g.fillStyle = R(23); fillP(g, [[-62, -940], [-60, -980], [-36, -1004], [0, -1010], [36, -1004], [60, -980], [62, -940], [56, -880], [30, -852], [-30, -852], [-56, -880]]); }
  g.restore();
};

// seams, folds and stitching, inked over the scratched board (static)
export const oliviaOver = (c: Ctx, x: number, y: number, k: number, pose: Pose = {}) => {
  const [la, le, ra, re] = pose.arms ?? [0.12, 0.1, 0.12, 0.1]; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = "round"; c.lineJoin = "round";
  const ink = (w: number, a = 0.8) => { c.strokeStyle = `rgba(22,18,12,${a})`; c.lineWidth = w; };
  const line = (pts: P[]) => { path(c, pts, false); c.stroke(); };
  ink(4); line([[-40, -470], [-48, -60]]); line([[48, -470], [56, -60]]); line([[-90, -290], [-30, -276]]); line([[28, -280], [90, -294]]); // jeans seams, knees
  c.fillStyle = "rgba(30,26,20,0.9)"; c.fillRect(-104, -10, 92, 10); c.fillRect(14, -10, 90, 10); ink(3); line([[-80, -36], [-36, -30]]); line([[36, -30], [80, -36]]); // soles, laces
  for (const [side, a, e] of [[-1, la, le], [1, ra, re]] as number[][]) { const A = armPts(side, a, e); ink(4, 0.6); const mx = A.ex + (A.hx - A.ex) * 0.78, my = A.ey + (A.hy - A.ey) * 0.78; // rolled cuff, elbow crease
    const nx = -(A.hy - A.ey), ny = A.hx - A.ex, nl = Math.hypot(nx, ny); line([[mx + nx / nl * 32, my + ny / nl * 32], [mx - nx / nl * 32, my - ny / nl * 32]]); line([[A.ex - 14, A.ey - 6], [A.ex + 14, A.ey + 6]]);
    c.save(); c.translate(A.hx, A.hy); c.rotate(-side * A.b); ink(2.5, 0.55); for (const fx of [-12, 2, 16]) line([[fx, 34], [fx, 58]]); c.restore(); }
  if (!pose.back) {
    ink(5); line([[-46, -826], [-60, -790], [-50, -640], [-40, -446]]); line([[46, -826], [60, -790], [50, -640], [40, -446]]); // the open jacket's edges
    ink(6); line([[-46, -830], [-74, -800], [-60, -780]]); line([[46, -830], [74, -800], [60, -780]]); // stand collar
    c.fillStyle = "rgba(200,190,150,0.9)"; for (let i = 0; i < 14; i++) c.fillRect(-52 - (i % 2) * 4, -770 + i * 22, 6, 10); // zip teeth
    ink(4); for (const sx of [-1, 1]) { line([[sx * 64, -720], [sx * 116, -720], [sx * 114, -650], [sx * 66, -650], [sx * 64, -720]]); line([[sx * 64, -720], [sx * 116, -720], [sx * 112, -696], [sx * 68, -696]]); line([[sx * 60, -580], [sx * 118, -580], [sx * 116, -480], [sx * 62, -480], [sx * 60, -580]]); }
    ink(3, 0.5); line([[-30, -820], [0, -800], [30, -820]]); line([[-118, -460], [118, -460]]); // tee neckline, jacket hem
    // ears and fringe strands
    ink(2.5, 0.6); line([[-64, -916], [-58, -900], [-64, -892]]); line([[64, -916], [58, -900], [64, -892]]);
    c.strokeStyle = "rgba(30,14,8,0.85)"; c.lineWidth = 3; for (const [x0, y0, x1, y1] of [[-30, -990], [-58, -940], [-6, -1000], [-24, -948], [18, -998], [40, -950], [44, -990], [60, -930]].reduce((a: number[][], v, i, arr) => (i % 2 ? a : [...a, [...v, ...arr[i + 1]]]), [])) line([[x0, y0], [(x0 + x1) / 2 + 6, (y0 + y1) / 2], [x1, y1]]);
    c.fillStyle = "#c8a23a"; c.beginPath(); c.arc(78, -990, 9, 0, TAU); c.fill(); // the hair tie
  } else { ink(5); line([[0, -830], [0, -450]]); ink(3, 0.5); line([[-90, -700], [-30, -680]]); line([[30, -680], [90, -700]]); c.strokeStyle = "rgba(30,14,8,0.8)"; c.lineWidth = 3; for (let i = 0; i < 9; i++) line([[-50 + i * 12, -1000], [-46 + i * 11, -900], [-40 + i * 10, -856]]); c.fillStyle = "#c8a23a"; c.beginPath(); c.arc(78, -990, 9, 0, TAU); c.fill(); }
  c.restore();
};

export type Mood = "calm" | "focus" | "laugh" | "scared" | "terror";
// her face, live: eyes (white, iris, pupil, lashes), brows, nose, mouth; look = pupil offset (-1..1)
export const oliviaFace = (c: Ctx, x: number, y: number, k: number, mood: Mood = "calm", look = 0, blink = false) => {
  c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = "round"; c.lineJoin = "round";
  const wide = mood === "scared" || mood === "terror", open = mood === "terror" ? 1.35 : wide ? 1.2 : mood === "laugh" ? 0.25 : 1;
  for (const sd of [-1, 1]) { const ex = sd * 26, ey = -912;
    if (blink || mood === "laugh") { c.strokeStyle = "#2a1410"; c.lineWidth = 4; c.beginPath(); c.arc(ex, ey + (mood === "laugh" ? 4 : 0), 12, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
    else { c.fillStyle = "#fbf8f2"; c.beginPath(); c.ellipse(ex, ey, 15, 9 * open, 0, 0, TAU); c.fill();
      c.fillStyle = "#5a3a22"; c.beginPath(); c.arc(ex + look * 5, ey + 1, wide ? 6 : 7.5, 0, TAU); c.fill(); c.fillStyle = "#0e0806"; c.beginPath(); c.arc(ex + look * 5, ey + 1, wide ? 2.6 : 3.6, 0, TAU); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(ex + look * 5 + 2.5, ey - 2, 1.8, 0, TAU); c.fill();
      c.strokeStyle = "#1a0c08"; c.lineWidth = 3.5; c.beginPath(); c.ellipse(ex, ey, 15, 9 * open, 0, 1.05 * Math.PI, 1.95 * Math.PI); c.stroke(); c.beginPath(); c.moveTo(ex + sd * 14, ey - 4); c.lineTo(ex + sd * 20, ey - 8); c.stroke(); }
    // brows: level and soft (calm), drawn down (focus), raised and pinched (scared)
    c.strokeStyle = "#2a160c"; c.lineWidth = 5; c.beginPath();
    const by = ey - (wide ? 24 : 19), inner = mood === "focus" ? 5 : wide ? -8 : 0; c.moveTo(ex - sd * 13, by + inner); c.quadraticCurveTo(ex, by - 5 - (wide ? 3 : 0), ex + sd * 14, by + 2); c.stroke(); }
  c.strokeStyle = "rgba(120,60,40,0.7)"; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -900); c.lineTo(-4, -880); c.lineTo(5, -878); c.stroke(); // nose
  c.fillStyle = "rgba(230,120,110,0.25)"; c.beginPath(); c.ellipse(-36, -882, 12, 7, 0, 0, TAU); c.ellipse(36, -882, 12, 7, 0, 0, TAU); c.fill(); // cheeks
  c.strokeStyle = "#8a3a30"; c.fillStyle = "#5a1810"; c.lineWidth = 3.5;
  if (mood === "terror") { c.beginPath(); c.ellipse(0, -860, 13, 15, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (mood === "scared") { c.beginPath(); c.ellipse(0, -861, 9, 7, 0, 0, TAU); c.fill(); c.stroke(); }
  else if (mood === "laugh") { c.beginPath(); c.moveTo(-17, -866); c.quadraticCurveTo(0, -846, 17, -866); c.closePath(); c.fill(); c.stroke(); }
  else if (mood === "focus") { c.beginPath(); c.moveTo(-12, -862); c.lineTo(12, -863); c.stroke(); }
  else { c.beginPath(); c.moveTo(-13, -864); c.quadraticCurveTo(0, -857, 14, -866); c.stroke(); }
  c.restore();
};
