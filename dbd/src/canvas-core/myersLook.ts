// MICHAEL MYERS · the hero board (look still for episode 2), in the series hand (scratchKit).
// Reference opened: DBD wiki, "Michael Myers — The Shape" (SH_charPreview.png, New Store Shape.png):
// a pale, blank, high-cheeked mask with dark hollow eyes and a thin mouth, messy brown hair over it,
// dark navy mechanic's coveralls with a wide pointed collar and a front zip, a big kitchen knife
// held overhand in a bare right fist, blade down and across the body. Behind him: the Myers house
// on Lampkin Lane (Haddonfield), two storeys, a porch, a jack-o'-lantern on it; bare trees, a moon.
// View: waist up, slightly low, head tipped a little to his left (the famous tilt).
import type { Ctx, Env, P } from "./core";
import { rng } from "./core";
import type { Film } from "./film";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum, board, reveal } from "./scratchKit";
import { SANS } from "./legionLooks";

const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
// the mask outline (face plate), head centre ~ (560, 640), tipped ~ -0.12 rad
const rot = (pts: P[], cx: number, cy: number, a: number): P[] => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);
const HX = 560, HY = 650, TILT = -0.12;
const MASK: P[] = rot([[452, 520], [490, 480], [560, 468], [630, 480], [668, 522], [676, 600], [664, 690], [640, 760], [600, 812], [560, 826], [520, 812], [480, 760], [456, 690], [444, 600]], HX, HY, TILT);
const EYE_L: P[] = rot([[484, 614], [500, 596], [530, 592], [550, 606], [544, 626], [520, 634], [496, 630]], HX, HY, TILT);
const EYE_R: P[] = rot([[572, 606], [592, 592], [622, 596], [638, 614], [626, 630], [602, 634], [578, 626]], HX, HY, TILT);
const HAIR: P[] = rot([[404, 700], [396, 600], [404, 520], [432, 462], [480, 420], [540, 398], [610, 400], [672, 428], [716, 480], [732, 560], [728, 650], [712, 730], [690, 770], [680, 690], [660, 610], [560, 600], [460, 610], [440, 690], [426, 770]], HX, HY, TILT);
// the knife axis: the fist at F, the blade down and across the body along D, its flat facing us
const F: P = [372, 996], D: P = [0.731, 0.682], N: P = [-0.682, 0.731];
const at = (a: number, b: number): P => [F[0] + D[0] * a + N[0] * b, F[1] + D[1] * a + N[1] * b];
const BLADE: P[] = [at(50, -24), at(70, -30), at(420, -26), at(600, -12), at(660, 6), at(600, 22), at(300, 30), at(70, 30), at(50, 26)];
const HANDLE: P[] = [at(-150, -20), at(-160, 0), at(-150, 22), at(-40, 26), at(-40, -24)];
const FIST: P[] = [at(-58, -40), at(-30, -62), at(20, -64), at(54, -50), at(64, -16), at(62, 36), at(46, 60), at(10, 68), at(-30, 64), at(-56, 46), at(-66, 0)];
const FRINGE: P[] = rot([[448, 560], [462, 494], [516, 460], [590, 454], [650, 476], [676, 526], [668, 560], [650, 534], [628, 518], [600, 522], [578, 540], [560, 560], [552, 532], [530, 520], [500, 528], [474, 548]], HX, HY, TILT);
export const heroSpec = (): Spec => ({
  key: "myers:hero", seed: 31, focus: [560, 640],
  regs: {
    1: { lit: "#4a5f86", shade: "#18213a", tone: sum(rad(800, 330, 900, 0.62, -0.15), flat(0)), flow: 0.06 },              // night sky, moon top right
    2: { lit: "#e8e2c9", shade: "#8f8c7c", tone: rad(840, 300, 120, 1.2, 0.4), flow: 0.0 },                                // moon
    3: { lit: "#9a958d", shade: "#3a3a40", tone: lin(0, 600, 360, 600, 0.62, 0.22), flow: 0.0, cut: 0.42 },                // the Myers house siding
    4: { lit: "#5a5752", shade: "#24232a", tone: flat(0.32), flow: -0.5 },                                                  // its roofs
    5: { lit: "#2c3326", shade: "#12160f", tone: lin(0, 1150, 0, 1920, 0.4, 0.08), flow: 0.0 },                            // lawn, hedge
    6: { lit: "#1a1c22", shade: "#0b0b0e", tone: flat(0.12), ink: false, flow: 1.5 },                                       // bare trees
    10: { lit: "#41567c", shade: "#1a2338", tone: sum(lin(240, 900, 900, 1500, 0.66, 0.12), rad(330, 980, 380, 0.12, 0)), flow: (x, y) => 1.35 + (x - 560) * 0.0006 }, // coveralls
    11: { lit: "#52688f", shade: "#1e2840", tone: lin(300, 820, 820, 1000, 0.72, 0.2), flow: 0.7 },                         // the wide collar
    12: { lit: "#ece6d6", shade: "#b3ae9c", cut: 0.4, grain: 0.06, tone: sum(rad(520, 600, 300, 0.84, 0.5, 1.25), lin(600, 650, 690, 650, 0, -0.3)), flow: (x, y) => 1.45 + (x - 560) * 0.003 }, // the mask: clean, pale, a shade only down its far side
    13: { lit: "#7b5a3a", shade: "#33241a", tone: lin(420, 460, 700, 680, 0.62, 0.14), flow: (x, y) => Math.atan2(y - 420, x - 560) + 1.4, grain: 0.3 }, // hair
    14: { lit: "#e3e8ee", shade: "#8792a0", tone: sum(lin(420, 1040, 820, 1420, 0.98, 0.55), rad(420, 1040, 60, -0.2, 0)), flow: Math.atan2(0.682, 0.731), cut: 0.6 }, // the blade
    15: { lit: "#6a4a32", shade: "#2a1c14", tone: flat(0.36), flow: Math.atan2(0.682, 0.731) },                                  // handle
    16: { lit: "#d9a88a", shade: "#86574a", tone: rad(340, 950, 150, 0.95, 0.35), flow: Math.atan2(0.731, -0.682) },
    18: { lit: "#5a70a0", shade: "#1e2944", tone: sum(lin(60, 1100, 360, 1100, 0.78, 0.3), rad(110, 1230, 80, -0.15, 0)), flow: (x, y) => (y > 1150 ? -0.75 : 2.0) },             // the raised right sleeve                                // the fist
    17: { lit: "#000000", shade: "#000000", tone: flat(0), ink: true },                                                      // eye holes, windows
  },
  paint: (g, R) => {
    g.fillStyle = R(1); g.fillRect(0, 0, W, H);
    g.fillStyle = R(2); g.beginPath(); g.arc(840, 300, 92, 0, TAU); g.fill();
    // bare trees on the right, behind him
    const r = rng(7); g.strokeStyle = R(6); g.fillStyle = R(6); g.lineCap = "round";
    for (const [x, h] of [[930, 900], [1010, 760], [860, 640]] as [number, number][]) { fillP(g, [[x - 16, 1250], [x - 3, 1250 - h], [x + 3, 1250 - h], [x + 16, 1250]]); for (let i = 0; i < 9; i++) { const yy = 1250 - h * (0.3 + r() * 0.65), s = r() < 0.5 ? -1 : 1, l = 60 + r() * 120; g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + s * l * 0.5, yy - l * 0.3, x + s * l, yy - l * (0.5 + r() * 0.5)); g.stroke(); } }
    // the Myers house, left: two storeys, gable roof, porch roof
    g.fillStyle = R(4); fillP(g, [[-40, 700], [140, 520], [330, 700]]); fillP(g, [[-40, 1000], [360, 1000], [380, 1040], [-40, 1040]]);
    g.fillStyle = R(3); fillP(g, [[-20, 700], [300, 700], [300, 1000], [-20, 1000]]); fillP(g, [[-20, 1040], [340, 1040], [340, 1260], [-20, 1260]]);
    g.fillStyle = R(17); fillP(g, [[40, 760], [110, 760], [110, 880], [40, 880]]); fillP(g, [[180, 760], [250, 760], [250, 880], [180, 880]]); fillP(g, [[110, 600], [170, 600], [170, 670], [110, 670]]); fillP(g, [[40, 1080], [120, 1080], [120, 1200], [40, 1200]]); fillP(g, [[200, 1070], [290, 1070], [290, 1260], [200, 1260]]);
    g.fillStyle = R(5); fillP(g, [[0, 1250], [1080, 1220], [1080, 1920], [0, 1920]]);
    // the body: coveralls, shoulders wide, collar flaps, then hair, mask
    g.fillStyle = R(10); fillP(g, [[150, 1920], [170, 1300], [206, 1050], [250, 930], [340, 860], [470, 820], [560, 812], [650, 820], [780, 862], [870, 930], [920, 1060], [946, 1300], [960, 1920]]);
    g.fillStyle = R(11); fillP(g, [[360, 860], [480, 806], [560, 900], [520, 1060]]); fillP(g, [[760, 860], [640, 806], [560, 900], [610, 1060]]);
    g.fillStyle = R(13); fillP(g, HAIR);
    g.fillStyle = R(12); fillP(g, MASK);
    g.fillStyle = R(17); fillP(g, EYE_L); fillP(g, EYE_R);
    g.fillStyle = R(13); fillP(g, FRINGE);
    // the raised right arm: upper arm out and down to the elbow, forearm back up to the fist
    g.strokeStyle = R(18); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 118; g.beginPath(); g.moveTo(290, 950); g.lineTo(110, 1230); g.lineTo(320, 1070); g.stroke();
    // the knife, overhand in the right fist (viewer's left), blade across the body
    g.fillStyle = R(14); fillP(g, BLADE); g.fillStyle = R(15); fillP(g, HANDLE); g.fillStyle = R(16); fillP(g, FIST);
  },
  over: (c) => {
    // the mask's few marks: the nose ridge and its shadow, the thin flat mouth, the cheekbone hollows
    const q = (pts: P[]) => rot(pts, HX, HY, TILT);
    c.strokeStyle = "rgba(60,52,40,0.7)"; c.lineWidth = 3; path(c, q([[566, 632], [572, 690], [578, 706], [562, 714]]), false); c.stroke();
    c.strokeStyle = "rgba(40,30,24,0.85)"; c.lineWidth = 3.5; path(c, q([[530, 758], [560, 756], [592, 760]]), false); c.stroke();
    c.strokeStyle = "rgba(90,80,64,0.45)"; c.lineWidth = 2; path(c, q([[486, 650], [500, 700], [520, 730]]), false); c.stroke(); path(c, q([[638, 650], [626, 700], [606, 730]]), false); c.stroke();
    // the brow line over the eye holes
    c.strokeStyle = "rgba(70,60,48,0.6)"; c.lineWidth = 2.5; path(c, q([[486, 594], [520, 584], [550, 600]]), false); c.stroke(); path(c, q([[572, 600], [602, 584], [636, 594]]), false); c.stroke();
    // the zip down the coveralls, a seam, a chest pocket line
    c.strokeStyle = "rgba(8,10,16,0.9)"; c.lineWidth = 4; path(c, [[560, 900], [566, 1920]], false); c.stroke();
    // blood on the blade, a drop near the tip
    c.fillStyle = "#b3141b"; const b = rng(19);
    for (let i = 0; i < 22; i++) { const t = 0.45 + b() * 0.5, x = 380 + (790 - 380) * t + (b() - 0.5) * 24, y = 1000 + (1430 - 1000) * t + (b() - 0.5) * 24; c.beginPath(); c.ellipse(x, y, 3 + b() * 7, 2 + b() * 4, 0.8, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(812, 1458); c.quadraticCurveTo(822, 1490, 812, 1500); c.quadraticCurveTo(802, 1490, 812, 1458); c.fill();
    // the jack-o'-lantern on the Myers porch, lit from inside
    c.save(); c.globalCompositeOperation = "lighter"; const gl = c.createRadialGradient(40, 1250, 0, 40, 1250, 110); gl.addColorStop(0, "rgba(255,150,40,0.55)"); gl.addColorStop(1, "rgba(255,120,20,0)"); c.fillStyle = gl; c.fillRect(-70, 1140, 220, 220); c.restore();
    c.save(); c.translate(-210, 6); c.fillStyle = "#e07a1f"; c.beginPath(); c.ellipse(250, 1244, 34, 28, 0, 0, TAU); c.fill(); c.fillStyle = "#ffd35a"; fillP(c, [[234, 1236], [242, 1226], [248, 1238]]); fillP(c, [[256, 1238], [262, 1226], [270, 1236]]); fillP(c, [[232, 1252], [268, 1252], [260, 1262], [250, 1256], [240, 1262]]); c.fillStyle = "#3b2a12"; c.fillRect(246, 1212, 8, 8); c.restore();
    // two lit windows upstairs (the bedroom where it began)
    c.save(); c.globalCompositeOperation = "lighter"; const wl = c.createRadialGradient(140, 635, 0, 140, 635, 70); wl.addColorStop(0, "rgba(255,170,70,0.5)"); wl.addColorStop(1, "rgba(255,150,40,0)"); c.fillStyle = wl; c.fillRect(70, 565, 140, 140); c.restore();
    // the fist: four fingers wrapped round the handle (creases across it), the thumb over the top, knuckles lit
    c.strokeStyle = "rgba(70,36,28,0.85)"; c.lineWidth = 3.5;
    for (const a of [-30, 0, 30]) { path(c, [at(a, -60), at(a + 4, 10), at(a, 66)], false); c.stroke(); }
    c.fillStyle = "#e6b89a"; path(c, [at(-58, -46), at(-20, -66), at(30, -60), at(36, -40), at(-10, -36), at(-52, -24)]); c.fill(); c.stroke();
    c.fillStyle = "rgba(255,230,210,0.55)"; for (const a of [-45, -15, 15, 45]) { c.beginPath(); c.ellipse(at(a, 50)[0], at(a, 50)[1], 9, 6, Math.atan2(D[1], D[0]), 0, TAU); c.fill(); }
    // the bolster where the blade leaves the fist
    c.fillStyle = "#59616b"; path(c, [at(64, -32), at(78, -32), at(78, 32), at(64, 32)]); c.fill();
    // soft dark around the eye holes, like the mask in the films
    c.save(); for (const [ex, ey] of rot([[516, 612], [604, 612]], HX, HY, TILT)) { const eg = c.createRadialGradient(ex, ey, 10, ex, ey, 52); eg.addColorStop(0, "rgba(20,16,12,0.55)"); eg.addColorStop(1, "rgba(20,16,12,0)"); c.fillStyle = eg; c.fillRect(ex - 56, ey - 56, 112, 112); } c.restore();
  },
});

const draw = (ctx: Ctx, local: number, env: Env) => {
  const B = board(env, heroSpec()), L = env.canvas(Math.round(W * env.scale), Math.round(H * env.scale)); reveal(env, B, Math.min(1, local / 40), L);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
  const k = env.scale; ctx.setTransform(k, 0, 0, k, 0, 0);
  if (local > 44) { ctx.fillStyle = "#f3e7a8"; ctx.strokeStyle = "#0b0a09"; ctx.lineWidth = 5; ctx.fillRect(70, 160, 520, 190); ctx.strokeRect(70, 160, 520, 190); ctx.fillStyle = "#0b0a09"; ctx.font = SANS(62); ctx.fillText("HALLOWEEN.", 100, 240); ctx.fillText("1963.", 100, 316); }
};
export const myersLook: Film = {
  meta: { title: "Michael Myers · look", W, H, fps: 30, bpm: 120, durationFrames: 60, kind: "story", raster: "cpu" },
  assets: { images: {} }, shots: [{ id: "look", start: 0, end: 60, draw }],
};
