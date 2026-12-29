// PYKE KIT · the cast of the Pyke lore film, in the series' "baby" chibi cover hand (chibiKit.ts frame:
// face centre (520, 860), feet at y 1716). Canon looks, from the user's splash art (LoL, Pyke):
//   Pyke, dead (the Bloodharbor Ripper): bald grey-teal scalp scored with scars, a red bandana with two
//         tails, a ragged red mask over the jaw, glowing blue eyes, a dark teal coat, white shark-bone
//         spikes on the shoulders, round bronze medallions on the straps, a red sash, an ornate blade.
//   Pyke, alive (the harpooner of the slaughter docks): the same bald head and red bandana, warm brown
//         skin, an open leather vest, bare arms, a harpoon.
//   Bilgewater folk: a ship's captain (tricorn, beard, blue coat), a rich merchant (top hat, fat waistcoat).
import type { Ctx, P } from "./core";
import * as K from "./chibiKit";
import * as B from "./viegoBaby";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP, mir, line } = K;
type R = K.R;

// a ring of spikes: radius r0 inside, r1 at the tips, over angles a0..a1
export const spikes = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, n: number, sy = 1): P[] => {
  const out: P[] = [[cx, cy]];
  for (let i = 0; i <= n * 2; i++) { const a = a0 + ((a1 - a0) * i) / (n * 2), r = i % 2 ? r1 : r0; out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy]); }
  return out;
};
const SCALP: P[] = ell(520, 846, 222, 212, 64, 0.1);
const BANDANA: P[] = band(curve([296, 790], [400, 716], [640, 716], [744, 790], 16), 38, 38);
const BTAIL_1: P[] = band(curve([730, 760], [820, 700], [880, 760], [960, 690], 14), 34, 10);
const BTAIL_2: P[] = band(curve([730, 790], [830, 800], [870, 880], [940, 860], 14), 30, 8);
// the mask: from under the eyes to below the chin, its lower edge torn into fangs
export const MASK: P[] = (() => {
  const top: P[] = curve([304, 940], [400, 960], [640, 960], [736, 940], 12), bottom: P[] = [];
  for (let i = 0; i <= 12; i++) { const x = 720 - i * 33, y = 1050 + (i % 2 ? 70 : 0) + Math.sin(i * 1.7) * 10 - Math.abs(i - 6) * 8; bottom.push([x, y]); }
  return [...top, ...bottom];
})();
const PAULD_L: P[] = spikes(380, 1110, 92, 200, Math.PI * 0.95, Math.PI * 1.75, 5, 0.85);
const PAULD_R: P[] = mir(spikes(380, 1110, 92, 200, Math.PI * 0.95, Math.PI * 1.75, 5, 0.85));
const SASH: P[] = [[352, 1286], [688, 1286], [700, 1378], [340, 1378]];
const SASH_TAIL: P[] = band(curve([640, 1370], [690, 1440], [660, 1520], [700, 1600], 10), 40, 22);
const COAT_TAILS: P[] = [[350, 1240], [690, 1240], [760, 1520], [800, 1690], [730, 1640], [690, 1700], [640, 1600], [400, 1600], [350, 1700], [310, 1640], [240, 1690], [280, 1520]];

export type PykeIds = { skin: number; band: number; mask?: number; coat: number; legs: number; boots: number; sash: number; bone?: number; medal?: number; vest?: number; steel?: number; shaft?: number };
export type Weapon = { kind: "harpoon" | "blade" | "knife"; from: P; to: P };
export type PykeOpts = { dead: boolean; armR: K.ArmPose; armL: K.ArmPose; weapon?: Weapon };

const weapon = (g: Ctx, R: R, I: PykeIds, w: Weapon) => {
  const [a, b] = [w.from, w.to], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  if (w.kind === "harpoon") {
    g.fillStyle = R(I.shaft ?? I.legs); fillP(g, band([a, b], 18, 18));
    g.fillStyle = R(I.steel ?? I.boots); const t: P = [b[0] + ux * 120, b[1] + uy * 120];
    fillP(g, [[b[0] + nx * 22, b[1] + ny * 22], t, [b[0] - nx * 22, b[1] - ny * 22], [b[0] - ux * 10, b[1] - uy * 10]]);
    fillP(g, [[b[0] + nx * 14, b[1] + ny * 14], [b[0] + nx * 52 - ux * 40, b[1] + ny * 52 - uy * 40], [b[0] + nx * 10 + ux * 30, b[1] + ny * 10 + uy * 30]]);
    fillP(g, [[b[0] - nx * 14, b[1] - ny * 14], [b[0] - nx * 52 - ux * 40, b[1] - ny * 52 - uy * 40], [b[0] - nx * 10 + ux * 30, b[1] - ny * 10 + uy * 30]]);
  } else if (w.kind === "blade") {
    // Pyke's blade: a broad, ornate, slightly hooked sword, the edge notched like teeth
    const P2 = (s: number, o: number): P => [a[0] + ux * s + nx * o, a[1] + uy * s + ny * o], L = l;
    g.fillStyle = R(I.shaft ?? I.legs); fillP(g, band([P2(-60, 0), P2(40, 0)], 22, 22));
    g.fillStyle = R(I.medal ?? I.boots); fillP(g, [P2(30, -70), P2(60, -40), P2(60, 40), P2(30, 70), P2(48, 0)]);
    const edge: P[] = []; for (let i = 0; i <= 10; i++) edge.push(P2(60 + (L - 60) * (i / 10), 46 + Math.sin(i * 1.3) * 8 + (i % 2 ? 10 : 0)));
    g.fillStyle = R(I.steel ?? I.boots); fillP(g, [P2(60, -40), P2(L * 0.7, -50), P2(L + 40, -10), ...edge.reverse()]);
  } else {
    g.fillStyle = R(I.shaft ?? I.legs); fillP(g, band([a, [a[0] + ux * 50, a[1] + uy * 50]], 18, 18));
    g.fillStyle = R(I.steel ?? I.boots); fillP(g, [[a[0] + ux * 50 + nx * 18, a[1] + uy * 50 + ny * 18], b, [a[0] + ux * 50 - nx * 10, a[1] + uy * 50 - ny * 10]]);
  }
};

export const pyke = (g: Ctx, R: R, I: PykeIds, o: PykeOpts) => {
  const T = B;
  g.fillStyle = R(I.band); fillP(g, BTAIL_1); fillP(g, BTAIL_2);
  if (o.dead) { g.fillStyle = R(I.coat); fillP(g, COAT_TAILS); }
  if (o.weapon && o.weapon.kind === "harpoon") weapon(g, R, I, o.weapon);
  g.fillStyle = R(I.legs); fillP(g, T.LEG_L); fillP(g, T.LEG_R);
  g.fillStyle = R(I.boots); fillP(g, T.BOOT_L); fillP(g, T.BOOT_R);
  if (o.dead) { g.fillStyle = R(I.coat); fillP(g, T.TORSO); }
  else { g.fillStyle = R(I.skin); fillP(g, T.TORSO); g.fillStyle = R(I.vest ?? I.coat); fillP(g, T.COAT_L.map(([x, y]) => [x, Math.min(y, 1380)] as P)); fillP(g, T.COAT_R.map(([x, y]) => [x, Math.min(y, 1380)] as P)); }
  g.fillStyle = R(I.sash); fillP(g, SASH); fillP(g, SASH_TAIL);
  if (o.dead && I.medal) { g.fillStyle = R(I.coat); fillP(g, band([[380, 1060], [520, 1200], [660, 1290]], 34, 34)); g.fillStyle = R(I.medal); fillP(g, ell(436, 1150, 44, 44, 24)); fillP(g, ell(612, 1236, 44, 44, 24)); fillP(g, ell(520, 1332, 40, 36, 24)); }
  g.fillStyle = R(I.skin); fillP(g, T.EAR_L); fillP(g, T.EAR_R); fillP(g, SCALP);
  g.fillStyle = R(I.band); fillP(g, BANDANA);
  if (o.dead && I.mask) { g.fillStyle = R(I.mask); fillP(g, MASK); }
  // arms
  [false, true].forEach((right) => {
    const pose = right ? o.armR : o.armL, [s, e, h] = K.armPts(pose, right);
    g.fillStyle = R(o.dead ? I.coat : I.skin); fillP(g, K.arm(s, e, h, 58, 46));
    if (!o.dead && I.vest) { g.fillStyle = R(I.vest); fillP(g, ell(s[0] + (right ? 6 : -6), s[1] + 10, 40, 40, 18)); }
    g.fillStyle = R(o.dead ? I.boots : I.skin); K.hand(g, h, 32);
  });
  if (o.dead && I.bone) { g.fillStyle = R(I.bone); fillP(g, PAULD_L); fillP(g, PAULD_R); }
  if (o.weapon && o.weapon.kind !== "harpoon") weapon(g, R, I, o.weapon);
};
export const pykeLines = (c: Ctx, o: PykeOpts, f: Partial<K.Face> = {}) => {
  const dead = o.dead;
  c.save(); if (dead) { c.beginPath(); c.rect(0, 0, 1080, 952); c.clip(); }
  K.face(c, { iris: dead ? ["#0c2a52", "#6ad8ff", "#061226"] : ["#3a2414", "#8a5a34", "#140a04"], mood: "fierce", skin: dead ? "#7a8e8c" : "#a8754e", glow: dead ? "rgba(90,200,255,0.75)" : undefined, lash: 8, ...f });
  c.restore();
  // scars on the scalp, stitched
  c.strokeStyle = dead ? "rgba(30,40,44,0.75)" : "rgba(60,30,16,0.6)"; c.lineWidth = 5;
  line(c, [[430, 680], [470, 640], [520, 668], [560, 640]]); line(c, [[600, 700], [650, 676]]);
  c.lineWidth = 3; for (let i = 0; i < 4; i++) line(c, [[446 + i * 30, 640 + (i % 2) * 14], [452 + i * 30, 672 + (i % 2) * 6]]);
  c.strokeStyle = "rgba(120,20,20,0.6)"; c.lineWidth = 3; line(c, [[310, 790], [420, 736], [620, 736], [730, 790]]);
  if (dead) {
    // the mask's folds and its fangs' shadows
    c.strokeStyle = "rgba(70,10,16,0.75)"; c.lineWidth = 4; [[400, 980, 380, 1090], [470, 990, 460, 1120], [560, 990, 570, 1120], [640, 980, 660, 1090]].forEach(([a, b, d, e]) => line(c, [[a, b], [d, e]]));
    c.strokeStyle = "#c9b8a0"; c.lineWidth = 3; for (let x = 360; x <= 680; x += 36) line(c, [[x, 1006], [x + 8, 1030]]);
    // the bone spikes' grain
    c.strokeStyle = "rgba(120,110,90,0.7)"; c.lineWidth = 3; [[300, 1060, 340, 1100], [360, 1000, 380, 1070], [740, 1060, 700, 1100], [680, 1000, 660, 1070]].forEach(([a, b, d, e]) => line(c, [[a, b], [d, e]]));
    // the medallions' sigils
    c.strokeStyle = "#5a3a1a"; c.lineWidth = 4; [[436, 1150], [612, 1236]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 26, 0, TAU); c.stroke(); line(c, [[x - 14, y], [x + 14, y]]); line(c, [[x, y - 14], [x, y + 14]]); });
  } else {
    c.strokeStyle = "rgba(60,30,16,0.6)"; c.lineWidth = 3; line(c, [[480, 1120], [520, 1160], [560, 1120]]);
  }
  K.fingers(c, K.armPts(o.armR, true)[2], dead ? "#4a5a60" : "#6a3e24"); K.fingers(c, K.armPts(o.armL, false)[2], dead ? "#4a5a60" : "#6a3e24");
};

// ---------------------------------------------------------------- Bilgewater folk
export type ManIds = { skin: number; hair: number; coat: number; legs: number; boots: number; hat: number; trim?: number; vest?: number };
export type ManOpts = { hat: "tricorn" | "top" | "cap" | "none"; fat?: boolean; beard?: boolean; armR: K.ArmPose; armL: K.ArmPose };
export const man = (g: Ctx, R: R, I: ManIds, o: ManOpts) => {
  const T = B;
  g.fillStyle = R(I.legs); fillP(g, T.LEG_L); fillP(g, T.LEG_R); g.fillStyle = R(I.boots); fillP(g, T.BOOT_L); fillP(g, T.BOOT_R);
  g.fillStyle = R(I.coat); fillP(g, o.fat ? ell(520, 1290, 230, 220, 40) : T.TORSO);
  if (I.vest) { g.fillStyle = R(I.vest); fillP(g, o.fat ? ell(520, 1300, 120, 170, 30) : T.SHIRT); }
  if (I.trim) { g.fillStyle = R(I.trim); fillP(g, band([[372, 1300], [668, 1300]], 18, 18)); }
  g.fillStyle = R(I.skin); fillP(g, T.EAR_L); fillP(g, T.EAR_R); fillP(g, T.FACE);
  g.fillStyle = R(I.hair); fillP(g, K.scallop([[300, 860], [304, 740], [380, 680], [520, 660], [660, 680], [736, 740], [740, 860], [700, 780], [600, 740], [440, 740], [340, 780], [300, 860]], 10));
  if (o.beard) fillP(g, K.scallop([[330, 930], [400, 1040], [520, 1090], [640, 1040], [710, 930], [660, 1010], [580, 1040], [460, 1040], [380, 1010], [330, 930]], 10));
  g.fillStyle = R(I.hat);
  if (o.hat === "tricorn") fillP(g, [[220, 760], [340, 640], [420, 520], [520, 490], [620, 520], [700, 640], [820, 760], [700, 720], [520, 700], [340, 720]]);
  else if (o.hat === "top") { fillP(g, [[380, 700], [400, 420], [640, 420], [660, 700]]); fillP(g, ell(520, 706, 230, 36, 30)); }
  else if (o.hat === "cap") fillP(g, ell(520, 700, 220, 90, 30, 0).filter(([, y]) => y < 720));
  [false, true].forEach((right) => { const pose = right ? o.armR : o.armL, [s, e, h] = K.armPts(pose, right); g.fillStyle = R(I.coat); fillP(g, K.arm(s, e, h, 54, 44)); g.fillStyle = R(I.skin); K.hand(g, h, 28); });
};
export const manLines = (c: Ctx, o: ManOpts, f: Partial<K.Face> = {}) => {
  c.save(); if (o.beard) { c.beginPath(); c.rect(0, 0, 1080, 990); c.clip(); }
  K.face(c, { iris: ["#2a2a3a", "#6a6a8a", "#0a0a14"], mood: "shock", skin: "#e8b898", ...f }); c.restore();
  if (o.hat === "tricorn") { c.strokeStyle = "#e0c070"; c.lineWidth = 6; line(c, [[240, 756], [340, 724], [520, 706], [700, 724], [800, 756]]); }
  if (o.hat === "top") { c.fillStyle = "#7a1a20"; c.fillRect(400, 640, 240, 30); }
  if (o.fat) { c.fillStyle = "#e0c070"; [1220, 1290, 1360].forEach((y) => { c.beginPath(); c.arc(520, y, 10, 0, TAU); c.fill(); }); c.strokeStyle = "#e0c070"; c.lineWidth = 4; c.beginPath(); c.moveTo(520, 1260); c.quadraticCurveTo(600, 1300, 640, 1250); c.stroke(); }
  [o.armR, o.armL].forEach((p, i) => K.fingers(c, K.armPts(p, i === 0)[2], "#a06a50"));
};
