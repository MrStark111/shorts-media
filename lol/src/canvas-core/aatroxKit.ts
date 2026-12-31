// AATROX KIT · the cast of the Aatrox lore film (LoL lore ep.4), in the series' "baby" chibi cover hand
// (chibiKit.ts frame: face centre (520, 860), feet at y 1716). Canon looks, from the user's art (base
// splash and skins of Aatrox, the Darkin Blade):
//   Aatrox, Darkin: a black iron helm with two great curved horns and a crest, a grey face with glowing
//         red eyes and a fanged grin, crimson flesh corded with glowing red veins under black armour
//         plates, a burning core in the chest, clawed black gauntlets, two vast bat wings in red and
//         black, and the Darkin blade: a huge black sword, hooked like a crescent, a red vein of fire
//         down its heart.
//   Aatrox, Ascended (before the fall): the same silhouette in Shuriman gold: a gold helm with the same
//         horns, warm bronze skin, kind blue-gold eyes, white-gold feathered wings, a gold sword.
import type { Ctx, P } from "./core";
import * as K from "./chibiKit";
import * as B from "./viegoBaby";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP, mir, line } = K;
type R = K.R;

// ---------------------------------------------------------------- the helm and its horns
export const HORN_L: P[] = [...curve([440, 660], [260, 600], [150, 470], [170, 260], 16), ...curve([170, 260], [250, 380], [330, 480], [470, 560], 16)];
export const HORN_R: P[] = mir(HORN_L);
export const HELM: P[] = [[288, 900], [282, 780], [320, 690], [410, 620], [520, 596], [630, 620], [720, 690], [758, 780], [752, 900], [700, 850], [660, 770], [580, 744], [520, 760], [460, 744], [380, 770], [340, 850]];
export const CREST: P[] = [[490, 610], [500, 520], [520, 440], [540, 520], [550, 610]];
// cheek guards that come down past the jaw, framing the face
export const GUARD_L: P[] = [[288, 880], [330, 860], [360, 960], [352, 1060], [300, 1000]], GUARD_R: P[] = mir(GUARD_L);

// ---------------------------------------------------------------- the body
const SH_L: P = [350, 1104], SH_R: P = [690, 1104];
export type APose = "sword" | "raise" | "hang" | "claw" | "reach" | "out" | "plant" | "fist";
const POSES: Record<APose, [P, P]> = {
  sword: [[820, 1150], [860, 1010]], raise: [[820, 950], [860, 760]], hang: [[740, 1270], [740, 1400]], claw: [[830, 1200], [930, 1110]],
  reach: [[830, 1000], [930, 860]], out: [[850, 1150], [980, 1110]], plant: [[790, 1250], [850, 1330]], fist: [[800, 1240], [720, 1170]],
};
export const aArm = (pose: APose, right: boolean): [P, P, P] => { const [e, h] = POSES[pose]; return right ? [SH_R, e, h] : [SH_L, [1040 - e[0], e[1]], [1040 - h[0], h[1]]]; };
export const TORSO_A: P[] = [[360, 1060], [680, 1060], [730, 1160], [720, 1330], [690, 1470], [350, 1470], [320, 1330], [310, 1160]];
export const PLATE_C: P[] = [[420, 1080], [620, 1080], [640, 1180], [580, 1250], [520, 1270], [460, 1250], [400, 1180]];
export const CORE: P[] = ell(520, 1170, 40, 50, 20);
export const FAULD: P[] = [[340, 1430], [700, 1430], [740, 1560], [640, 1520], [600, 1590], [520, 1530], [440, 1590], [400, 1520], [300, 1560]];
export const LEG_A_L: P[] = [[370, 1460], [512, 1460], [506, 1640], [384, 1640]], LEG_A_R: P[] = mir(LEG_A_L);
export const GREAVE_L: P[] = [[366, 1560], [516, 1560], [520, 1716], [340, 1722], [346, 1660]], GREAVE_R: P[] = mir(GREAVE_L);
// spiked pauldrons
export const PAULD_A: P[] = [[220, 1170], [230, 1080], [290, 1020], [380, 1004], [450, 1040], [430, 1110], [360, 1140], [300, 1180]];
export const PAULD_SPK: P[] = [[250, 1060], [180, 990], [270, 1030], [300, 1020], [260, 940], [340, 1010]];
export const PAULD_A_R = mir(PAULD_A), PAULD_SPK_R = mir(PAULD_SPK);
// wings: a membrane in a fan of fingers, left (viewer); mirrored right
export const wing = (spread = 1): { bones: P[][]; skin: P[] } => {
  const root: P = [360, 1060], tips: P[] = [[-40, 380], [-80, 760], [-30, 1120], [80, 1400], [220, 1520]].map(([x, y]) => [root[0] + (x - root[0]) * spread, root[1] + (y - root[1]) * spread] as P);
  const skin: P[] = [root, [root[0] - 80, root[1] - 300 * spread], tips[0]];
  for (let i = 1; i < tips.length; i++) { const a = tips[i - 1], b = tips[i], m: P = [(a[0] + b[0]) / 2 + 60 * spread, (a[1] + b[1]) / 2 + 20]; skin.push(m, b); }
  skin.push([root[0] - 10, root[1] + 200]);
  return { bones: tips.map((t) => [root, [root[0] + (t[0] - root[0]) * 0.5 - 20, root[1] + (t[1] - root[1]) * 0.5 - 40], t] as P[]), skin };
};

export type AIds = { skin: number; flesh: number; armour: number; helm: number; horn: number; wing: number; wingBone: number; core: number; blade: number; edge: number; vein?: number };
export type AOpts = { armR: APose; armL: APose; ascended?: boolean; blade?: boolean; spread?: number };

// the Darkin blade, held in the viewer-right hand, rising from it
export const BLADE_LEN = 760;
export const bladeShape = (h: P, ang = -1.45): { body: P[]; edge: P[]; vein: P[]; hilt: P[] } => {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, at = (s: number, o: number): P => [h[0] + ux * s + nx * o, h[1] + uy * s + ny * o];
  const body: P[] = [at(60, -60), at(200, -80), at(300, -150), at(330, -90), at(500, -100), at(620, -160), at(700, -70), at(BLADE_LEN, 0), at(700, 70), at(620, 150), at(520, 100), at(330, 90), at(300, 150), at(200, 80), at(60, 60)];
  const edge: P[] = [at(220, -60), at(330, -70), at(520, -70), at(700, -40), at(BLADE_LEN - 20, 0), at(700, 40), at(520, 70), at(330, 70), at(220, 60)];
  const vein: P[] = [at(80, -14), at(400, -20), at(680, -8), at(720, 0), at(680, 8), at(400, 20), at(80, 14)];
  const hilt: P[] = [at(-110, -26), at(40, -30), at(60, -110), at(90, -110), at(80, 0), at(90, 110), at(60, 110), at(40, 30), at(-110, 26)];
  return { body, edge, vein, hilt };
};

export const aatrox = (g: Ctx, R: R, I: AIds, o: AOpts) => {
  const W1 = wing(o.spread ?? 1);
  // wings behind everything
  g.fillStyle = R(I.wing); fillP(g, W1.skin); fillP(g, mir(W1.skin));
  g.fillStyle = R(I.wingBone); W1.bones.forEach((b) => { fillP(g, band(curve(b[0], b[1], b[1], b[2], 10), 26, 8)); const m = mir(b); fillP(g, band(curve(m[0], m[1], m[1], m[2], 10), 26, 8)); });
  g.fillStyle = R(I.flesh); fillP(g, LEG_A_L); fillP(g, LEG_A_R);
  g.fillStyle = R(I.armour); fillP(g, GREAVE_L); fillP(g, GREAVE_R);
  g.fillStyle = R(I.flesh); fillP(g, TORSO_A);
  g.fillStyle = R(I.armour); fillP(g, PLATE_C); fillP(g, FAULD);
  g.fillStyle = R(I.core); fillP(g, CORE);
  g.fillStyle = R(I.horn); fillP(g, HORN_L); fillP(g, HORN_R);
  g.fillStyle = R(I.skin); fillP(g, B.FACE);
  g.fillStyle = R(I.helm); fillP(g, HELM); fillP(g, CREST); fillP(g, GUARD_L); fillP(g, GUARD_R);
  // arms: flesh, then a gauntlet over the forearm and the claw
  [false, true].forEach((right) => {
    const [s, e, h] = aArm(right ? o.armR : o.armL, right);
    g.fillStyle = R(I.flesh); fillP(g, K.arm(s, e, h, 96, 74));
    const fe: P = [e[0] + (h[0] - e[0]) * 0.2, e[1] + (h[1] - e[1]) * 0.2];
    g.fillStyle = R(I.armour); fillP(g, band([fe, h], 90, 84)); fillP(g, ell(h[0], h[1], 58, 52, 20));
    // claws
    const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
    for (let k = -1.5; k <= 1.5; k++) { const bx = h[0] + ux * 40 + nx * k * 22, by = h[1] + uy * 40 + ny * k * 22; fillP(g, [[bx - nx * 9, by - ny * 9], [bx + ux * 50 + nx * k * 6, by + uy * 50 + ny * k * 6], [bx + nx * 9, by + ny * 9]]); }
  });
  g.fillStyle = R(I.armour); fillP(g, PAULD_A); fillP(g, PAULD_A_R); g.fillStyle = R(I.horn); fillP(g, PAULD_SPK); fillP(g, PAULD_SPK_R);
  if (o.blade !== false) {
    const h = aArm(o.armR, true)[2], bs = bladeShape(h);
    g.fillStyle = R(I.blade); fillP(g, bs.body); g.fillStyle = R(I.edge); fillP(g, bs.edge); g.fillStyle = R(I.core); fillP(g, bs.vein); g.fillStyle = R(I.armour); fillP(g, bs.hilt);
    g.fillStyle = R(I.armour); fillP(g, ell(h[0], h[1], 58, 52, 20));
  }
};
export const aatroxLines = (c: Ctx, o: AOpts, f: Partial<K.Face> = {}) => {
  const asc = !!o.ascended; c.lineCap = "round"; c.lineJoin = "round";
  K.face(c, asc ? { iris: ["#1a3a6a", "#e8c060", "#0a1424"], mood: "soft", skin: "#d8a070", lash: 9, ...f } : { iris: ["#5a0606", "#ff3a2a", "#1a0202"], mood: "fierce", skin: "#8a8088", slit: true, glow: "rgba(255,40,30,0.85)", mouth: "grit", ...f });
  if (!asc) {
    // the fangs: two long ones over the grin
    c.fillStyle = "#fff4e8"; c.strokeStyle = "#1a1018"; c.lineWidth = 3; [[494, 1004], [546, 1004]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + 8, y); c.lineTo(x, y + 30); c.closePath(); c.fill(); c.stroke(); });
    // glowing veins over the flesh
    c.strokeStyle = "rgba(255,60,40,0.85)"; c.lineWidth = 4;
    [[[360, 1180], [400, 1240], [380, 1320], [420, 1400]], [[680, 1180], [640, 1250], [660, 1330], [620, 1400]], [[520, 1270], [500, 1340], [530, 1420]], [[330, 1240], [300, 1300]], [[700, 1250], [730, 1310]]].forEach((p) => line(c, p as P[]));
    // the gaps in the helm: the dark visor slots under the brow
    c.strokeStyle = "rgba(10,6,10,0.7)"; c.lineWidth = 5; line(c, [[330, 780], [420, 760], [520, 776], [620, 760], [710, 780]]);
  } else {
    c.strokeStyle = "rgba(140,90,20,0.8)"; c.lineWidth = 4; line(c, [[330, 780], [420, 760], [520, 776], [620, 760], [710, 780]]);
    c.fillStyle = "#4ad0ff"; c.beginPath(); c.arc(520, 680, 16, 0, TAU); c.fill(); // the Ascended mark of the sun on the helm
  }
  // armour seams and the plate's ridge
  c.strokeStyle = asc ? "rgba(120,80,20,0.7)" : "rgba(80,90,100,0.6)"; c.lineWidth = 4;
  line(c, [[520, 1090], [520, 1120]]); line(c, [[430, 1100], [470, 1180]]); line(c, [[610, 1100], [570, 1180]]);
  line(c, [[400, 1480], [440, 1580]]); line(c, [[640, 1480], [600, 1580]]); line(c, [[520, 1440], [520, 1530]]);
  // wing membrane veins
  const W1 = wing(o.spread ?? 1); c.strokeStyle = asc ? "rgba(255,240,200,0.6)" : "rgba(255,70,50,0.55)"; c.lineWidth = 3;
  W1.bones.forEach((b) => { line(c, [b[1], [(b[1][0] + b[2][0]) / 2 + 40, (b[1][1] + b[2][1]) / 2]]); line(c, mir([b[1], [(b[1][0] + b[2][0]) / 2 + 40, (b[1][1] + b[2][1]) / 2]])); });
  if (o.blade !== false) {
    const h = aArm(o.armR, true)[2], bs = bladeShape(h);
    c.strokeStyle = asc ? "rgba(255,250,220,0.8)" : "rgba(255,180,120,0.8)"; c.lineWidth = 3; line(c, bs.vein.slice(0, 4));
    c.fillStyle = asc ? "#4ad0ff" : "#ffcf40"; c.beginPath(); c.ellipse(...(bs.hilt[4] as [number, number]), 14, 18, 0, 0, TAU); c.fill(); // the eye at the guard
  }
};
// the palettes: Darkin and Ascended
export const darkinCols = { skin: ["#9a909a", "#2a242c"], flesh: ["#a8243a", "#2a0610"], armour: ["#3a3a46", "#08080c"], helm: ["#4a4a58", "#0a0a10"], horn: ["#5a5a68", "#0e0e14"], wing: ["#b0202e", "#200408"], wingBone: ["#2a2430", "#060408"], core: ["#ff6a3a", "#c01010"], blade: ["#2e2a34", "#060408"], edge: ["#5a5260", "#14101a"] } as const;
export const ascCols = { skin: ["#e8b07a", "#7a4a26"], flesh: ["#e0a870", "#7a4a26"], armour: ["#f0c860", "#7a5410"], helm: ["#ffd870", "#8a5a10"], horn: ["#fff0c0", "#a08040"], wing: ["#fff6e0", "#c0a070"], wingBone: ["#f0c860", "#8a6420"], core: ["#7ae0ff", "#2a80c0"], blade: ["#ffe8a0", "#a07820"], edge: ["#fffbe8", "#c0a060"] } as const;
