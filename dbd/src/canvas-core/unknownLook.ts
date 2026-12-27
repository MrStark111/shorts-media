// THE UNKNOWN · the hero board (look still for episode 5), in the series hand (scratchKit).
// Reference opened: DBD wiki "The Unknown", store render "Store Unknown.png" and the portrait
// "K35_TheUnknown_Portrait.png": a man's body in a pale blue-grey button-up shirt, torn open over a pale
// belly and streaked with bloody claw marks, sleeves rolled on long greyish arms; out of the collar rises a
// long, ribbed, worm-like neck that bends forward so the head hangs to one side; the head is a stretched
// imitation of a human face, pale lilac-grey and deeply wrinkled, two hollow black eye sockets, an
// enormous grin of crooked yellow-brown teeth with blood running from the mouth down the neck, and messy
// spiky dark hair. Over its shoulder, a red fire axe on a worn wooden haft (its weapon, the "gently-used
// axe"). Behind it: Greenville at night, the old cinema's marquee (the Greenville Square map), fog.
// View: chest up, the neck and head leaning to the viewer's left, a little from below.
import type { Ctx, Env, P } from "./core";
import { rng } from "./core";
import type { Film } from "./film";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum, board, reveal } from "./scratchKit";
import { SANS } from "./legionLooks";

const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
// the neck's spine: a quadratic from the collar, up and over to the head (t 0..1), with its width
const S0: P = [500, 1040], S1: P = [640, 640], S2: P = [400, 560];
const spine = (t: number): P => { const u = 1 - t; return [u * u * S0[0] + 2 * u * t * S1[0] + t * t * S2[0], u * u * S0[1] + 2 * u * t * S1[1] + t * t * S2[1]]; };
const tangent = (t: number): P => { const u = 1 - t; const dx = 2 * u * (S1[0] - S0[0]) + 2 * t * (S2[0] - S1[0]), dy = 2 * u * (S1[1] - S0[1]) + 2 * t * (S2[1] - S1[1]); const l = Math.hypot(dx, dy); return [dx / l, dy / l]; };
const neckW = (t: number) => 100 - 34 * t + 9 * Math.sin(t * 11);
export const NECK: P[] = (() => { const L: P[] = [], Rr: P[] = []; for (let i = 0; i <= 40; i++) { const t = i / 40, [x, y] = spine(t), [tx, ty] = tangent(t), w = neckW(t); L.push([x - ty * w, y + tx * w]); Rr.push([x + ty * w, y - tx * w]); } return [...L, ...Rr.reverse()]; })();
// the head: hangs at the end of the neck, tilted, face to the viewer
export const HEAD = { x: 330, y: 420, rot: -0.38 };
const headPts = (): P[] => { const pts: P[] = []; for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU, rx = 150, ry = a > 0 && a < Math.PI ? 230 : 170; // a long chin, the jaw hanging
  const x = Math.cos(a) * rx * (a > 0.4 && a < 2.7 ? 0.82 : 1) * (1 + 0.04 * Math.sin(a * 5)), y = Math.sin(a) * ry; const c = Math.cos(HEAD.rot), s = Math.sin(HEAD.rot); pts.push([HEAD.x + x * c - y * s, HEAD.y + x * s + y * c]); } return pts; };
const local = (x: number, y: number): P => { const c = Math.cos(HEAD.rot), s = Math.sin(HEAD.rot); return [HEAD.x + x * c - y * s, HEAD.y + x * s + y * c]; };
const LP = (pts: P[]): P[] => pts.map(([x, y]) => local(x, y));
const MOUTH: P[] = [[-128, 40], [-80, 18], [-20, 12], [40, 14], [96, 22], [130, 46], [118, 120], [70, 186], [0, 204], [-70, 188], [-116, 124]];
const SHIRT: P[] = [[150, 1920], [150, 1500], [80, 1480], [70, 1200], [120, 1050], [260, 990], [430, 980], [560, 1010], [700, 980], [880, 1000], [1000, 1080], [1040, 1300], [1000, 1480], [930, 1500], [930, 1920]];
const BELLY: P[] = [[560, 1330], [600, 1380], [580, 1440], [640, 1500], [620, 1580], [680, 1660], [700, 1920], [470, 1920], [500, 1760], [480, 1660], [530, 1560], [510, 1450]];
// the Unknown's own regions, for a copy of its figure placed at (tx, ty) and scaled by k (gradients and grain follow it)
export const unknownRegs = (tx: number, ty: number, k: number): Spec["regs"] => { const X = (x: number) => tx + x * k, Y = (y: number) => ty + y * k, ix = (x: number) => (x - tx) / k, iy = (y: number) => (y - ty) / k; return {
    4: { lit: "#c8b6c2", shade: "#3e2e3c", cut: 0.4, tone: sum(rad(X(310), Y(360), 330 * k, 0.9, 0.3), lin(X(200), Y(0), X(700), Y(0), 0.04, -0.12)), flow: (x, y) => Math.atan2(iy(y) - 400, ix(x) - 330) + 1.6, grain: 0.16 }, // pale lilac skin, face
    5: { lit: "#9aaabb", shade: "#2e3644", cut: 0.42, tone: sum(lin(X(200), Y(900), X(900), Y(1700), 0.82, 0.36), rad(X(300), Y(1100), 300 * k, 0.1, 0)), flow: (x) => 1.45 + (ix(x) - 540) * 0.0012, grain: 0.2 }, // blue-grey shirt
    6: { lit: "#6a4a36", shade: "#1a100a", tone: flat(0.5), flow: -1.2, grain: 0.5 },                                            // messy dark hair
    7: { lit: "#3a0c0c", shade: "#0a0202", tone: flat(0.16) },                                                                     // inside the mouth
    8: { lit: "#c8302a", shade: "#4a0a08", cut: 0.4, tone: lin(X(860), Y(560), X(1060), Y(560), 0.55, 0.95), flow: 0.3, grain: 0.15 },          // the red axe head
    9: { lit: "#a07a4a", shade: "#3a2610", tone: flat(0.55), flow: -1.1, grain: 0.3 },                                             // the worn haft
    10: { lit: "#b8a8b4", shade: "#3e2e3c", cut: 0.42, tone: lin(X(0), Y(600), X(0), Y(1920), 0.6, 0.3), flow: (x, y) => tangentFlow(iy(y)), grain: 0.18 }, // the ribbed neck
    12: { lit: "#b8a8b2", shade: "#40303c", cut: 0.4, tone: lin(X(0), Y(1100), X(0), Y(1900), 0.75, 0.35), flow: Math.PI / 2, grain: 0.2 },  // arms and belly skin
}; };
export const heroSpec = (): Spec => ({
  key: "unknown:hero", seed: 35, focus: [330, 420],
  regs: {
    1: { lit: "#2a3044", shade: "#080a12", tone: sum(rad(700, 500, 1100, 0.48, 0.04), flat(0)), flow: 0.05 },                     // night sky over Greenville
    2: { lit: "#2e2a2c", shade: "#0a0809", tone: lin(0, 300, 0, 1300, 0.36, 0.1), flow: Math.PI / 2, grain: 0.3 },                // the street's facades
    3: { lit: "#e8c070", shade: "#5a3a18", cut: 0.4, tone: rad(850, 230, 240, 0.9, 0.4), flow: 0.02 },                             // the cinema marquee, lit
    11: { lit: "#2a2624", shade: "#0a0808", tone: lin(0, 1500, 0, 1920, 0.3, 0.1), flow: 0.05 },                                   // the street
    ...unknownRegs(0, 0, 1),
  },
  paint: (g, R) => {
    g.fillStyle = R(1); g.fillRect(0, 0, W, H);
    // Greenville: low facades, and the old cinema on the right with its marquee
    g.fillStyle = R(2); fillP(g, [[0, 1500], [0, 640], [200, 640], [200, 560], [330, 560], [330, 1500]]); fillP(g, [[600, 1500], [600, 80], [1080, 80], [1080, 1500]]);
    g.fillStyle = R(3); fillP(g, [[640, 160], [1060, 160], [1044, 300], [656, 300]]);
    g.fillStyle = R(11); fillP(g, [[0, 1480], [1080, 1460], [1080, 1920], [0, 1920]]);
    figPaint(g, R);
  },
  over: (c) => {
    figOver(c);
    // lit windows on the facades; the marquee's letters
    c.fillStyle = "rgba(230,200,120,0.55)"; for (const [x, y] of [[60, 760], [140, 760], [60, 900], [680, 400], [780, 400]] as P[]) c.fillRect(x, y, 50, 70);
    c.fillStyle = "#3a2210"; c.font = SANS(44); c.textAlign = "center"; c.fillText("GREENVILLE", 850, 248); c.textAlign = "left";
  },
});
const figPaint = (g: Ctx, R: (n: number) => string) => {
    // arms: the long one hanging (viewer's left), the forearm raised to grip the haft (viewer's right)
    g.fillStyle = R(12); fillP(g, [[80, 1460], [170, 1470], [180, 1920], [60, 1920]]);
    // the red axe head behind the shoulder
    g.fillStyle = R(8); fillP(g, [[858, 524], [906, 512], [990, 480], [1046, 450], [1066, 540], [1060, 620], [1040, 676], [980, 640], [906, 612], [858, 602]]);
    // the shirt, its torn opening over the belly
    g.fillStyle = R(5); fillP(g, SHIRT);
    g.fillStyle = R(12); fillP(g, BELLY);
    // the haft over the shoulder, held by the raised forearm and fist (viewer's right)
    g.fillStyle = R(9); fillP(g, [[730, 1290], [764, 1300], [930, 590], [900, 580]]);
    g.fillStyle = R(12); fillP(g, [[1010, 1330], [1000, 1250], [840, 1170], [800, 1250]]);
    g.beginPath(); g.ellipse(790, 1210, 60, 52, -0.5, 0, TAU); g.fill();
    // the neck out of the collar, then the head, hair, mouth
    g.fillStyle = R(10); fillP(g, NECK);
    g.fillStyle = R(4); fillP(g, headPts());
    g.fillStyle = R(6); { const hr = rng(17), pts: P[] = []; for (let i = 0; i <= 22; i++) { const t = i / 22, x = -170 + 340 * t, base = -100 - Math.sin(t * Math.PI) * 70; pts.push([x + (hr() - 0.5) * 20, base + (hr() - 0.5) * 16]); pts.push([x + 8 + (hr() - 0.5) * 30, base - 40 - hr() * 70]); }
      pts.push([170, -90], [120, -120], [40, -136], [-40, -134], [-120, -116], [-170, -90]); fillP(g, LP(pts)); }
    g.fillStyle = R(7); fillP(g, LP(MOUTH));
};
const figOver = (c: Ctx) => {
    // the neck's rings: ribs across the spine, tighter near the head
    c.lineCap = "round";
    for (let i = 0; i < 26; i++) { const t = 0.04 + (i / 25) * 0.9, [x, y] = spine(t), [tx, ty] = tangent(t), w = neckW(t) * 0.96; c.strokeStyle = `rgba(60,36,52,${0.55 - 0.2 * Math.sin(i)})`; c.lineWidth = 4 + (i % 3);
      c.beginPath(); c.moveTo(x - ty * w, y + tx * w); c.quadraticCurveTo(x + tx * 16, y + ty * 16, x + ty * w, y - tx * w); c.stroke(); }
    // the face: forehead and cheek wrinkles, hollow eyes, the nose
    c.strokeStyle = "rgba(70,46,62,0.7)"; c.lineWidth = 4;
    for (const yy of [-120, -98, -76]) { const a = local(-80, yy), b = local(0, yy - 12), d = local(84, yy + 4); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); c.stroke(); }
    for (const s of [-1, 1]) for (const o of [0, 18]) { const a = local(s * (110 + o), -20), b = local(s * (140 + o), 50), d = local(s * (126 + o), 130); c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); c.stroke(); }
    for (const [ex, ey, rx, ry, a] of [[-58, -40, 24, 30, 0.3], [60, -34, 20, 25, -0.2]] as number[][]) { const [x, y] = local(ex, ey);
      c.fillStyle = "rgba(60,30,52,0.55)"; c.beginPath(); c.ellipse(x, y + 6, rx + 22, ry + 18, HEAD.rot + a, 0, TAU); c.fill(); // the sunken socket
      c.fillStyle = "#040203"; c.beginPath(); c.ellipse(x, y, rx, ry, HEAD.rot + a, 0, TAU); c.fill();
      c.strokeStyle = "rgba(4,2,3,0.8)"; c.lineWidth = 5; c.beginPath(); c.moveTo(x, y + ry - 4); c.lineTo(x + 3, y + ry + 26); c.stroke(); } // darkness running from the eyes
    { const a = local(-100, -78), b = local(-50, -96), d = local(-14, -70); c.strokeStyle = "rgba(60,34,50,0.85)"; c.lineWidth = 8; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0], b[1], d[0], d[1]); c.stroke();
      const e = local(20, -66), g2 = local(60, -88), h = local(104, -70); c.beginPath(); c.moveTo(e[0], e[1]); c.quadraticCurveTo(g2[0], g2[1], h[0], h[1]); c.stroke(); }
    { const [x, y] = local(0, 0); c.fillStyle = "#2a1620"; c.beginPath(); c.ellipse(x - 8, y + 4, 6, 10, HEAD.rot, 0, TAU); c.ellipse(x + 10, y + 4, 6, 10, HEAD.rot, 0, TAU); c.fill(); }
    // the grin: red gums, crooked yellow-brown teeth, upper and lower rows
    c.save(); path(c, LP(MOUTH)); c.clip(); const tr = rng(9);
    c.fillStyle = "#8a2a28"; path(c, LP([[-128, 40], [-80, 18], [-20, 12], [40, 14], [96, 22], [130, 46], [120, 60], [0, 34], [-120, 58]])); c.fill(); path(c, LP([[-116, 124], [0, 176], [118, 120], [70, 186], [0, 204], [-70, 188]])); c.fill();
    for (let i = 0; i < 14; i++) { const lx = -114 + i * 17.5, ly = 26 + Math.abs(lx) * 0.16 + (tr() - 0.5) * 6, l = 24 + tr() * 18, w = 13 + tr() * 5, tilt = (tr() - 0.5) * 8; c.fillStyle = tr() < 0.35 ? "#a8843a" : "#d6c088"; c.strokeStyle = "#3a2210"; c.lineWidth = 2; path(c, LP([[lx - w / 2, ly], [lx + w / 2, ly], [lx + w / 2 - 2 + tilt, ly + l], [lx - w / 2 + 2 + tilt, ly + l - 4]])); c.fill(); c.stroke(); }
    for (let i = 0; i < 12; i++) { const lx = -96 + i * 17.5, ly = 170 - Math.abs(lx) * 0.3 + (tr() - 0.5) * 6, l = 20 + tr() * 14, w = 13 + tr() * 4, tilt = (tr() - 0.5) * 8; c.fillStyle = tr() < 0.35 ? "#9a7a34" : "#c8b27a"; c.strokeStyle = "#3a2210"; c.lineWidth = 2; path(c, LP([[lx - w / 2, ly], [lx + w / 2, ly], [lx + w / 2 - 2 + tilt, ly - l], [lx - w / 2 + 2 + tilt, ly - l + 4]])); c.fill(); c.stroke(); }
    c.restore();
    c.strokeStyle = "rgba(60,30,40,0.8)"; c.lineWidth = 5; path(c, LP(MOUTH)); c.stroke();
    // blood: from the mouth down the chin and the neck; claw streaks on the shirt
    const b = rng(53); c.fillStyle = "rgba(130,16,16,0.75)";
    for (let i = 0; i < 7; i++) { const [x, y] = local(-90 + b() * 180, 186 + b() * 30); c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.lineTo(x + 3, y + 60 + b() * 120); c.lineTo(x - 3, y + 60 + b() * 120); c.closePath(); c.fill(); }
    for (let i = 0; i < 10; i++) { const [x, y] = spine(0.6 + b() * 0.35); c.beginPath(); c.ellipse(x + (b() - 0.5) * 80, y, 6 + b() * 16, 10 + b() * 24, 0.3, 0, TAU); c.fill(); }
    c.strokeStyle = "rgba(120,16,16,0.7)"; for (let k = 0; k < 4; k++) { c.lineWidth = 11 - k * 2; c.beginPath(); c.moveTo(620 + k * 30, 1180 + k * 8); c.quadraticCurveTo(630 + k * 26, 1300, 610 + k * 22, 1420 + k * 10); c.stroke(); }
    for (let i = 0; i < 26; i++) { c.fillStyle = b() < 0.6 ? "rgba(110,20,20,0.5)" : "rgba(60,40,50,0.35)"; c.beginPath(); c.ellipse(80 + b() * 920, 980 + b() * 900, 6 + b() * 22, 4 + b() * 12, b() * 3, 0, TAU); c.fill(); }
    // the shirt: collar flaps, the button placket and its buttons, the torn edge
    c.strokeStyle = "rgba(36,44,58,0.85)"; c.lineWidth = 6; path(c, [[330, 990], [420, 1130], [470, 1050]], false); c.stroke(); path(c, [[580, 1040], [640, 1150], [720, 990]], false); c.stroke();
    c.lineWidth = 4; path(c, [[560, 1330], [600, 1380], [580, 1440], [640, 1500], [620, 1580], [680, 1660], [700, 1920]], false); c.stroke(); path(c, [[510, 1450], [530, 1560], [480, 1660], [500, 1760], [470, 1920]], false); c.stroke();
    path(c, [[545, 1060], [560, 1330]], false); c.stroke();
    c.fillStyle = "#d8dde4"; for (const [x, y] of [[552, 1130], [556, 1230], [470, 1560], [460, 1720]] as P[]) { c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.strokeStyle = "#5a6070"; c.lineWidth = 2; c.stroke(); }
    c.strokeStyle = "rgba(60,40,56,0.5)"; c.lineWidth = 3; for (const y of [1600, 1680]) { c.beginPath(); c.moveTo(520, y); c.quadraticCurveTo(580, y - 14, 650, y); c.stroke(); } c.fillStyle = "#3a2430"; c.beginPath(); c.ellipse(590, 1820, 8, 14, 0, 0, TAU); c.fill();
    c.strokeStyle = "rgba(36,44,58,0.9)"; c.lineWidth = 10; c.beginPath(); c.moveTo(78, 1470); c.lineTo(174, 1480); c.stroke(); c.beginPath(); c.moveTo(895, 1452); c.lineTo(1000, 1470); c.stroke(); // rolled sleeves
    c.strokeStyle = "rgba(60,30,50,0.8)"; c.lineWidth = 5; for (const d of [-30, -8, 14, 36]) { c.beginPath(); c.moveTo(750 + d, 1180 + d * 0.4); c.quadraticCurveTo(780 + d, 1160, 820 + d, 1190 + d * 0.4); c.stroke(); } c.strokeStyle = "rgba(36,44,58,0.9)"; c.lineWidth = 14; c.beginPath(); c.moveTo(1000, 1240); c.lineTo(1014, 1340); c.stroke();
    // the axe: edge glint, blood on the blade, the haft's wear
    c.strokeStyle = "rgba(255,230,200,0.75)"; c.lineWidth = 5; c.beginPath(); c.moveTo(1048, 458); c.quadraticCurveTo(1072, 560, 1044, 668); c.stroke();
    c.fillStyle = "rgba(90,10,8,0.75)"; for (const [x, y, r] of [[1000, 580, 22], [1030, 620, 13], [960, 560, 11], [1016, 520, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    c.strokeStyle = "rgba(60,36,16,0.6)"; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const t = 0.15 + i * 0.13, x = 656 + (915 - 656) * (1 - t), y = 1645 - (1645 - 585) * (1 - t); c.beginPath(); c.moveTo(x - 10, y); c.lineTo(x + 10, y + 30); c.stroke(); }
};
// the Unknown's figure alone (no street), placed at (tx, ty), scaled by k: for the episode's scenes. Its regions: unknownRegs(tx, ty, k)
// (ids 4-10 and 12, so a scene using it keeps its own regions to 1-3, 11 and 13+).
export const unknownPaint = (g: Ctx, R: (n: number) => string, tx: number, ty: number, k: number) => { g.save(); g.translate(tx, ty); g.scale(k, k); figPaint(g, R); g.restore(); };
export const unknownOver = (c: Ctx, tx: number, ty: number, k: number) => { c.save(); c.translate(tx, ty); c.scale(k, k); figOver(c); c.restore(); };
const tangentFlow = (y: number) => { const t = Math.min(1, Math.max(0, (1040 - y) / 480)); const [tx, ty] = tangent(t); return Math.atan2(ty, tx) + Math.PI / 2; };

// the marquee bulbs, chasing (live)
export const bulbs = (c: Ctx, f: number) => { for (let i = 0; i < 22; i++) { const t = i / 21, x = 650 + t * 400, top = i % 2 === 0; const on = (Math.floor(f / 4) + i) % 3 !== 0;
  c.fillStyle = on ? "#fff2b0" : "#6a5020"; c.beginPath(); c.arc(x, 152, 7, 0, TAU); c.arc(x + 6 - 12 * t, 308, 7, 0, TAU); c.fill(); if (on && top) { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = "rgba(255,220,140,0.18)"; c.beginPath(); c.arc(x, 152, 22, 0, TAU); c.fill(); c.restore(); } } };

const draw = (ctx: Ctx, f: number, env: Env) => {
  const B = board(env, heroSpec()), L = env.canvas(Math.round(W * env.scale), Math.round(H * env.scale)); reveal(env, B, Math.min(1, f / 40), L);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
  const k = env.scale; ctx.setTransform(k, 0, 0, k, 0, 0); if (f > 30) bulbs(ctx, f);
  if (f > 44) { ctx.fillStyle = "#f3e7a8"; ctx.strokeStyle = "#0b0a09"; ctx.lineWidth = 5; ctx.fillRect(300, 1700, 480, 120); ctx.strokeRect(300, 1700, 480, 120); ctx.fillStyle = "#0b0a09"; ctx.font = SANS(62); ctx.textAlign = "center"; ctx.fillText("L'INCONNU.", 540, 1782); ctx.textAlign = "left"; }
};
export const unknownLook: Film = {
  meta: { title: "The Unknown · look", W, H, fps: 30, bpm: 120, durationFrames: 60, kind: "story", raster: "cpu" },
  assets: { images: {} }, shots: [{ id: "look", start: 0, end: 60, draw }],
};
