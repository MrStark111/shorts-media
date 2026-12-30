// SETT KIT · the cast of the Sett lore film (LoL lore ep.3), in the series' "baby" chibi cover hand
// (chibiKit.ts frame: face centre (520, 860), feet at y 1716). Canon looks, from the user's art (Sett,
// base splash and skins) and the official bio:
//   Sett, the Boss: swept-back crimson hair with one lock over the brow, tall pointed vastaya ears tufted
//         at the tips, amber eyes, a scar over the nose, a stick in the mouth, a gold V collar, bare chest,
//         an open sleeveless jacket of midnight blue under a huge plum fur mantle, two gold beast-head
//         pauldrons, white trousers with a gold stripe and a gold V belt, wrapped forearms, black
//         fingerless gloves banded in gold, bare wrapped feet.
//   Sett, the boy: the same hair and ears, a patched brown tunic, bare feet, a plaster on the cheek.
//   His mother: an Ionian vastaya, crimson hair in a low bun, the same tall ears, soft amber eyes, a plum
//         Ionian robe with a sage sash, claws (his voiceline: she dried his tears with her claws).
//   His father: a Noxian pitfighter, always seen from behind or in shadow (the bio never shows his face):
//         a shaved head, a red-and-black harness, one spiked iron pauldron.
import type { Ctx, P } from "./core";
import * as K from "./chibiKit";
import * as B from "./viegoBaby";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP, mir, line, scallop } = K;
type R = K.R;

// ---------------------------------------------------------------- shared vastaya parts
// a tall pointed ear on top of the head, tilted out; the inner fur and the tuft at the tip
const earAt = (bx: number, by: number, tx: number, ty: number, w: number): P[] => {
  const dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  return [[bx + nx * w, by + ny * w], [bx + dx * 0.55 + nx * w * 0.8, by + dy * 0.55 + ny * w * 0.8], [tx, ty], [bx + dx * 0.55 - nx * w * 0.7, by + dy * 0.55 - ny * w * 0.7], [bx - nx * w, by - ny * w]];
};
export const EAR_TOP_L: P[] = earAt(360, 690, 250, 440, 70), EAR_TOP_R: P[] = mir(EAR_TOP_L);
export const EAR_IN_L: P[] = earAt(364, 676, 278, 492, 34), EAR_IN_R: P[] = mir(EAR_IN_L);
const tuft = (tx: number, ty: number, flip: boolean): P[] => { const s = flip ? -1 : 1; return [[tx + s * 30, ty + 70], [tx - s * 4, ty - 40], [tx + s * 10, ty + 10], [tx + s * 26, ty - 30], [tx + s * 30, ty + 20], [tx + s * 50, ty - 10], [tx + s * 46, ty + 60]]; };
export const EAR_TUFT_L: P[] = tuft(250, 470, false), EAR_TUFT_R: P[] = mir(EAR_TUFT_L);

// Sett's hair: swept back and up in big flame-like locks, short at the nape, one lock over the brow
export const SETT_HAIR_BACK: P[] = [[296, 940], [278, 820], [300, 700], [350, 626], [420, 580], [410, 530], [490, 556], [540, 500], [580, 556], [660, 530], [650, 580], [730, 600], [710, 630], [760, 700], [780, 820], [770, 940], [740, 1000], [720, 900], [320, 900], [300, 1000]];
export const SETT_HAIR_TOP: P[] = [[300, 860], [300, 770], [330, 690], [400, 630], [470, 600], [560, 598], [650, 620], [720, 670], [748, 760], [744, 850], [716, 780], [690, 720], [640, 690], [596, 740], [560, 690], [500, 700], [470, 750], [430, 700], [372, 760], [346, 820]];
// the lock falling over the viewer-left brow, as in the splash
export const SETT_LOCK: P[] = [[470, 640], [440, 700], [400, 770], [370, 850], [360, 920], [390, 860], [420, 800], [470, 740], [520, 690], [540, 650]];
// boy: shorter, messier
const BOY_HAIR: P[] = scallop([[300, 880], [296, 760], [340, 670], [430, 610], [520, 596], [610, 610], [700, 670], [744, 760], [740, 880], [710, 800], [670, 760], [620, 790], [590, 730], [540, 780], [500, 724], [460, 784], [420, 734], [380, 800], [340, 790]], 14);

// ---------------------------------------------------------------- Sett, the Boss
const SH_L: P = [350, 1104], SH_R: P = [690, 1104];
export type SettPose = "guard" | "punch" | "flex" | "hang" | "cross" | "hip" | "out" | "point" | "thumb" | "fistup" | "rest" | "hold";
const POSES: Record<SettPose, [P, P]> = { // [elbow, fist] for the viewer-right arm; mirrored for the left
  guard: [[820, 1240], [720, 1070]], punch: [[840, 1060], [990, 990]], flex: [[850, 980], [770, 850]], hang: [[740, 1270], [736, 1400]],
  cross: [[760, 1250], [430, 1210]], hip: [[780, 1220], [700, 1330]], out: [[840, 1150], [960, 1110]], point: [[820, 1090], [940, 980]],
  thumb: [[800, 1200], [700, 1150]], fistup: [[820, 950], [840, 760]], rest: [[780, 1260], [880, 1330]], hold: [[790, 1200], [880, 1220]],
};
export const settArm = (pose: SettPose, right: boolean): [P, P, P] => { const [e, h] = POSES[pose]; return right ? [SH_R, e, h] : [SH_L, [1040 - e[0], e[1]], [1040 - h[0], h[1]]]; };

export const SETT_CHEST: P[] = [[372, 1060], [668, 1060], [716, 1150], [712, 1320], [676, 1462], [364, 1462], [328, 1320], [324, 1150]];
export const SETT_JACKET_L: P[] = [[318, 1086], [452, 1080], [430, 1200], [414, 1330], [404, 1486], [318, 1478], [292, 1330], [296, 1160]];
export const SETT_JACKET_R: P[] = mir(SETT_JACKET_L);
// the fur mantle: a ragged mass over the shoulders and down the back
const furRim = (cx: number, cy: number, rx: number, ry: number, a0: number, a1: number, n: number, d: number): P[] => { const o: P[] = []; for (let i = 0; i <= n * 2; i++) { const a = a0 + ((a1 - a0) * i) / (n * 2), k = i % 2 ? 1 : 1 + d; o.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return o; };
export const SETT_MANTLE: P[] = [[250, 1500], [216, 1330], ...furRim(520, 1170, 330, 150, Math.PI * 1.02, Math.PI * 1.98, 11, 0.16), [824, 1330], [790, 1500], [740, 1440], [700, 1520], [660, 1450], [380, 1450], [340, 1520], [300, 1440]];
export const SETT_FUR_L: P[] = [[300, 1170], ...furRim(420, 1110, 150, 70, Math.PI * 0.95, Math.PI * 1.9, 7, 0.24), [470, 1110], [452, 1180], [440, 1260], [420, 1360], [400, 1250], [360, 1210]];
export const SETT_FUR_R: P[] = mir(SETT_FUR_L);
// gold beast-head pauldron (a snarling wolf-dragon snout pointing out and up), left; mirrored right
export const PAULD_S: P[] = [[214, 1190], [210, 1130], [238, 1080], [288, 1044], [360, 1030], [418, 1042], [442, 1080], [424, 1120], [388, 1132], [366, 1164], [318, 1190], [268, 1204]];
export const PAULD_HORN: P[] = [[288, 1050], [254, 970], [238, 900], [288, 960], [338, 1036]];
export const PAULD_JAW: P[] = [[214, 1190], [228, 1230], [278, 1236], [328, 1210], [318, 1190]];
export const PAULD_S_R = mir(PAULD_S), PAULD_HORN_R = mir(PAULD_HORN), PAULD_JAW_R = mir(PAULD_JAW);
export const COLLAR: P[] = band([[430, 1064], [476, 1100], [520, 1128], [564, 1100], [610, 1064]], 22, 22);
export const PENDANT: P[] = [[500, 1124], [540, 1124], [520, 1170]];
export const BELT: P[] = [[352, 1432], [688, 1432], [692, 1476], [348, 1476]];
export const BUCKLE: P[] = [[470, 1424], [570, 1424], [548, 1470], [520, 1520], [492, 1470]];
// white trousers, baggy, gathered at the ankle
export const PANT_L: P[] = [[356, 1470], [518, 1470], [510, 1560], [500, 1650], [376, 1660], [350, 1580]];
export const PANT_R: P[] = mir(PANT_L);
export const FOOT_L: P[] = [[386, 1640], [494, 1640], [506, 1690], [496, 1720], [356, 1722], [356, 1694], [380, 1676]];
export const FOOT_R: P[] = mir(FOOT_L);
export const ANKLE_L: P[] = [[382, 1630], [500, 1630], [498, 1668], [384, 1668]], ANKLE_R: P[] = mir(ANKLE_L);

// the pauldrons sit out on the shoulders: drawn in their own frame, scaled about their centre
const PK_T = (g: Ctx, right: boolean, fn: () => void) => { const ox = right ? 710 : 330, oy = 1110; g.save(); g.translate(right ? 744 : 296, 1150); g.scale(0.74, 0.74); g.translate(-ox, -oy); fn(); g.restore(); };
export type SettIds = { skin: number; hair: number; ear: number; earIn: number; fur: number; jacket: number; gold: number; pants: number; wrap: number; glove: number; stick?: number };
export type SettOpts = { armR: SettPose; armL: SettPose; mantle?: boolean; plain?: boolean; bruised?: boolean };

const fist = (g: Ctx, R: R, I: SettIds, [hx, hy]: P, right: boolean) => {
  g.fillStyle = R(I.glove); fillP(g, ell(hx, hy, 60, 54, 24));
  g.fillStyle = R(I.skin); fillP(g, ell(hx, hy - 40, 44, 18, 16)); // bare knuckles above the band
  g.fillStyle = R(I.gold); fillP(g, band([[hx - 54, hy - 18], [hx + 54, hy - 18]], 20, 20)); fillP(g, band([[hx - 50, hy + 28], [hx + 50, hy + 28]], 12, 12)); // bare knuckles above the band
};
const settArms = (g: Ctx, R: R, I: SettIds, o: SettOpts) => {
  [false, true].forEach((right) => {
    const [s, e, h] = settArm(right ? o.armR : o.armL, right);
    g.fillStyle = R(I.skin); fillP(g, K.arm(s, e, h, 92, 70));
    // the forearm wraps: from just below the elbow to the wrist
    const fe: P = [e[0] + (h[0] - e[0]) * 0.25, e[1] + (h[1] - e[1]) * 0.25];
    g.fillStyle = R(I.wrap); fillP(g, band([fe, h], 70, 64));
    g.fillStyle = R(I.gold); fillP(g, band([[fe[0] + (h[0] - fe[0]) * 0.72, fe[1] + (h[1] - fe[1]) * 0.72], [fe[0] + (h[0] - fe[0]) * 0.86, fe[1] + (h[1] - fe[1]) * 0.86]], 74, 74));
  });
};
const settFists = (g: Ctx, R: R, I: SettIds, o: SettOpts) => [false, true].forEach((right) => fist(g, R, I, settArm(right ? o.armR : o.armL, right)[2], right));
export const sett = (g: Ctx, R: R, I: SettIds, o: SettOpts) => {
  if (o.mantle !== false && !o.plain) { g.fillStyle = R(I.fur); fillP(g, SETT_MANTLE); }
  g.fillStyle = R(I.hair); fillP(g, SETT_HAIR_BACK);
  g.fillStyle = R(I.pants); fillP(g, PANT_L); fillP(g, PANT_R);
  g.fillStyle = R(I.skin); fillP(g, FOOT_L); fillP(g, FOOT_R);
  g.fillStyle = R(I.wrap); fillP(g, ANKLE_L); fillP(g, ANKLE_R);
  if (!o.plain) { g.fillStyle = R(I.gold); fillP(g, band([[372, 1480], [378, 1640]], 12, 12)); fillP(g, band(mir([[372, 1480], [378, 1640]]), 12, 12)); }
  g.fillStyle = R(I.skin); fillP(g, SETT_CHEST);
  if (o.plain) { g.fillStyle = R(I.wrap); fillP(g, BELT); }
  else {
  g.fillStyle = R(I.jacket); fillP(g, SETT_JACKET_L); fillP(g, SETT_JACKET_R);
  g.fillStyle = R(I.gold); fillP(g, band(SETT_JACKET_L.slice(1, 5), 14, 14)); fillP(g, band(SETT_JACKET_R.slice(1, 5), 14, 14));
  g.fillStyle = R(I.gold); fillP(g, BELT); fillP(g, BUCKLE);
  g.fillStyle = R(I.fur); fillP(g, SETT_FUR_L); fillP(g, SETT_FUR_R);
  g.fillStyle = R(I.gold); fillP(g, COLLAR); fillP(g, PENDANT);
  }
  // ears behind the head, the face, the hair over it
  g.fillStyle = R(I.ear); fillP(g, EAR_TOP_L); fillP(g, EAR_TOP_R);
  g.fillStyle = R(I.earIn); fillP(g, EAR_IN_L); fillP(g, EAR_IN_R);
  g.fillStyle = R(I.hair); fillP(g, EAR_TUFT_L); fillP(g, EAR_TUFT_R);
  g.fillStyle = R(I.skin); fillP(g, B.FACE);
  g.fillStyle = R(I.hair); fillP(g, SETT_HAIR_TOP); fillP(g, SETT_LOCK);
  // the stick, from the viewer-right corner of the mouth
  if (I.stick && !o.plain) { g.fillStyle = R(I.stick); fillP(g, band([[548, 1010], [640, 1040]], 9, 7)); }
  settArms(g, R, I, o);
  if (!o.plain) { g.fillStyle = R(I.gold); [[PAULD_JAW, PAULD_S, PAULD_HORN], [PAULD_JAW_R, PAULD_S_R, PAULD_HORN_R]].forEach((ps, i) => PK_T(g, i === 1, () => ps.forEach((p) => fillP(g, p)))); }
  settFists(g, R, I, o);
};
export const settLines = (c: Ctx, o: SettOpts, f: Partial<K.Face> = {}) => {
  c.lineCap = "round"; c.lineJoin = "round";
  K.face(c, { iris: ["#5a3208", "#f0a030", "#1e0e02"], mood: "sly", skin: "#e8a878", lash: 9, ...f });
  // the scar over the nose, two stitches
  c.strokeStyle = "rgba(120,50,30,0.8)"; c.lineWidth = 5; line(c, [[470, 940], [580, 958]]); c.lineWidth = 3; line(c, [[500, 930], [496, 956]]); line(c, [[548, 940], [544, 966]]);
  // stubble
  c.fillStyle = "rgba(120,60,30,0.35)"; for (let i = 0; i < 26; i++) { const a = Math.PI * (0.15 + 0.7 * (i / 25)), r = 170 + (i % 3) * 8; c.beginPath(); c.arc(520 + Math.cos(a) * r * 0.8, 880 + Math.sin(a) * r * 0.82, 2.4, 0, TAU); c.fill(); }
  // hair strands
  c.strokeStyle = "rgba(80,10,14,0.65)"; c.lineWidth = 4;
  [[[400, 640], [470, 610], [540, 612]], [[600, 630], [660, 650], [710, 700]], [[340, 720], [380, 670], [430, 640]], [[560, 560], [600, 520], [630, 490]], [[460, 560], [440, 530], [400, 505]], [[440, 700], [410, 760], [390, 830]]].forEach((p) => line(c, p as P[]));
  // ear fur lines
  c.strokeStyle = "rgba(60,10,10,0.5)"; c.lineWidth = 3; [[[300, 560], [320, 620]], [[740, 560], [720, 620]]].forEach((p) => line(c, p as P[]));
  // chest: collarbones, pecs, abs, navel
  c.strokeStyle = "rgba(120,60,36,0.75)"; c.lineWidth = 4;
  line(c, [[440, 1080], [480, 1090]]); line(c, [[600, 1090], [640, 1080]]);
  c.beginPath(); c.moveTo(456, 1150); c.quadraticCurveTo(470, 1230, 518, 1222); c.moveTo(584, 1150); c.quadraticCurveTo(570, 1230, 522, 1222); c.stroke();
  line(c, [[520, 1226], [520, 1410]]);
  [1270, 1320, 1370].forEach((y) => { line(c, [[470, y], [508, y + 4]]); line(c, [[532, y + 4], [570, y]]); });
  c.beginPath(); c.arc(520, 1420, 6, 0, TAU); c.stroke();
  if (!o.plain) {
  // fur strands
  c.strokeStyle = "rgba(20,10,30,0.55)"; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) { const x = 300 + i * 18; line(c, [[x, 1090 + (i % 2) * 20], [x + 14, 1140 + (i % 3) * 18]]); line(c, [[1040 - x, 1090 + (i % 2) * 20], [1026 - x, 1140 + (i % 3) * 18]]); }
  // pauldrons: eye, teeth, plate seams
  [false, true].forEach((m) => PK_T(c, m, () => {
    const X = (x: number) => (m ? 1040 - x : x);
    c.strokeStyle = "#6a3e08"; c.lineWidth = 4; line(c, [[X(248), 1100], [X(318), 1080], [X(388), 1086]]); line(c, [[X(288), 1140], [X(368), 1130]]);
    c.fillStyle = "#fff6d0"; for (let i = 0; i < 4; i++) { const x = X(238 + i * 22); c.beginPath(); c.moveTo(x, 1190); c.lineTo(x + (m ? -10 : 10), 1190); c.lineTo(x + (m ? -5 : 5), 1210); c.closePath(); c.fill(); }
    c.fillStyle = "#3a1a04"; c.beginPath(); c.ellipse(X(318), 1098, 14, 8, m ? 0.3 : -0.3, 0, TAU); c.fill();
    c.fillStyle = "#ffe9a0"; c.beginPath(); c.arc(X(322), 1095, 4, 0, TAU); c.fill();
  }));
  }
  if (o.bruised) { c.fillStyle = "rgba(120,40,120,0.35)"; c.beginPath(); c.ellipse(400, 960, 40, 26, 0, 0, TAU); c.fill(); c.fillStyle = "#f2e2c0"; c.fillRect(600, 940, 70, 26); c.strokeStyle = "rgba(120,90,60,0.7)"; c.lineWidth = 3; line(c, [[620, 940], [626, 966]]); line(c, [[646, 940], [652, 966]]); c.strokeStyle = "#b0202a"; c.lineWidth = 5; line(c, [[560, 1018], [566, 1046]]); }
  // trouser folds
  c.strokeStyle = "rgba(120,110,100,0.6)"; c.lineWidth = 3; [[[420, 1500], [440, 1600]], [[470, 1490], [460, 1580]], [[620, 1500], [600, 1600]], [[570, 1490], [580, 1580]]].forEach((p) => line(c, p as P[]));
  // wraps: crossing bands
  [false, true].forEach((right) => {
    const [, e, h] = settArm(right ? o.armR : o.armL, right), fe: P = [e[0] + (h[0] - e[0]) * 0.25, e[1] + (h[1] - e[1]) * 0.25];
    c.strokeStyle = "rgba(140,130,110,0.8)"; c.lineWidth = 3; for (let t = 0.12; t < 0.7; t += 0.14) { const x = fe[0] + (h[0] - fe[0]) * t, y = fe[1] + (h[1] - fe[1]) * t; line(c, [[x - 30, y - 10], [x + 30, y + 10]]); }
    c.strokeStyle = "rgba(120,60,36,0.8)"; c.lineWidth = 3; for (let i = -1; i <= 1; i++) line(c, [[h[0] + i * 22, h[1] - 54], [h[0] + i * 22, h[1] - 28]]);
  });
};

// ---------------------------------------------------------------- Sett, the boy
export type BoyIds = { skin: number; hair: number; ear: number; earIn: number; tunic: number; patch: number; pants: number };
export const boy = (g: Ctx, R: R, I: BoyIds, o: { armR: K.ArmPose; armL: K.ArmPose }) => {
  const T = B;
  g.fillStyle = R(I.pants); fillP(g, T.LEG_L.map(([x, y]) => [x, Math.min(y, 1580)] as P)); fillP(g, T.LEG_R.map(([x, y]) => [x, Math.min(y, 1580)] as P));
  g.fillStyle = R(I.skin); fillP(g, [[414, 1560], [506, 1560], [510, 1716], [380, 1720], [384, 1680], [410, 1660]]); fillP(g, mir([[414, 1560], [506, 1560], [510, 1716], [380, 1720], [384, 1680], [410, 1660]]));
  g.fillStyle = R(I.tunic); fillP(g, [[388, 1060], [652, 1060], [690, 1160], [704, 1340], [690, 1480], [640, 1460], [600, 1500], [540, 1470], [480, 1500], [420, 1466], [350, 1480], [336, 1340], [350, 1160]]);
  g.fillStyle = R(I.patch); fillP(g, [[580, 1300], [650, 1296], [654, 1360], [584, 1366]]); fillP(g, [[400, 1180], [446, 1176], [448, 1220], [402, 1224]]);
  g.fillStyle = R(I.ear); fillP(g, EAR_TOP_L); fillP(g, EAR_TOP_R); g.fillStyle = R(I.earIn); fillP(g, EAR_IN_L); fillP(g, EAR_IN_R);
  g.fillStyle = R(I.hair); fillP(g, EAR_TUFT_L); fillP(g, EAR_TUFT_R);
  g.fillStyle = R(I.skin); fillP(g, T.FACE);
  g.fillStyle = R(I.hair); fillP(g, BOY_HAIR);
  [false, true].forEach((right) => { const [s, e, h] = K.armPts(right ? o.armR : o.armL, right); g.fillStyle = R(I.skin); fillP(g, K.arm(s, e, h, 52, 42)); K.hand(g, h, 28); });
  g.fillStyle = R(I.patch); fillP(g, [[612, 950], [672, 940], [676, 966], [616, 976]]); // the plaster
};
export const boyLines = (c: Ctx, o: { armR: K.ArmPose; armL: K.ArmPose }, f: Partial<K.Face> = {}) => {
  K.face(c, { iris: ["#5a3208", "#f0a030", "#1e0e02"], mood: "sad", skin: "#e8a878", ...f });
  c.strokeStyle = "rgba(120,90,60,0.7)"; c.lineWidth = 3; line(c, [[630, 948], [636, 970]]); line(c, [[650, 945], [656, 967]]);
  c.strokeStyle = "rgba(90,50,20,0.6)"; [[[584, 1300], [650, 1366]], [[650, 1296], [584, 1366]]].forEach((p) => line(c, p as P[]));
  c.strokeStyle = "rgba(80,10,14,0.6)"; c.lineWidth = 4; line(c, [[420, 650], [470, 630], [520, 640]]); line(c, [[580, 640], [640, 660]]);
  [o.armR, o.armL].forEach((p, i) => K.fingers(c, K.armPts(p, i === 0)[2], "#a0603a"));
};

// ---------------------------------------------------------------- his mother
export type MomIds = { skin: number; hair: number; ear: number; earIn: number; robe: number; sash: number; trim: number };
const MOM_BACK: P[] = scallop([[290, 1020], [270, 880], [290, 740], [370, 650], [520, 610], [670, 650], [750, 740], [770, 880], [750, 1020], [700, 1080], [340, 1080]], 14);
const MOM_BANGS: P[] = scallop([[298, 900], [304, 770], [360, 680], [460, 636], [580, 636], [680, 680], [736, 770], [742, 900], [708, 820], [660, 740], [560, 700], [520, 740], [480, 700], [380, 740], [332, 820]], 10);
const MOM_BUN: P[] = ell(520, 1040, 120, 60, 30);
export const ROBE: P[] = [[388, 1060], [652, 1060], [700, 1200], [740, 1460], [780, 1716], [260, 1716], [300, 1460], [340, 1200]];
export const mom = (g: Ctx, R: R, I: MomIds, o: { armR: K.ArmPose; armL: K.ArmPose }) => {
  g.fillStyle = R(I.hair); fillP(g, MOM_BACK); fillP(g, MOM_BUN);
  g.fillStyle = R(I.robe); fillP(g, ROBE);
  g.fillStyle = R(I.trim); fillP(g, band([[430, 1060], [520, 1190], [520, 1700]], 26, 26)); fillP(g, band([[610, 1060], [520, 1190]], 26, 26));
  g.fillStyle = R(I.sash); fillP(g, [[338, 1260], [702, 1260], [712, 1340], [328, 1340]]); fillP(g, band(curve([620, 1330], [680, 1400], [660, 1480], [700, 1560], 10), 44, 26));
  g.fillStyle = R(I.ear); fillP(g, EAR_TOP_L); fillP(g, EAR_TOP_R); g.fillStyle = R(I.earIn); fillP(g, EAR_IN_L); fillP(g, EAR_IN_R);
  g.fillStyle = R(I.skin); fillP(g, B.FACE);
  g.fillStyle = R(I.hair); fillP(g, MOM_BANGS);
  [false, true].forEach((right) => { const [s, e, h] = K.armPts(right ? o.armR : o.armL, right); g.fillStyle = R(I.robe); fillP(g, K.arm(s, e, h, 70, 60)); g.fillStyle = R(I.skin); K.hand(g, h, 28); });
};
export const momLines = (c: Ctx, o: { armR: K.ArmPose; armL: K.ArmPose }, f: Partial<K.Face> = {}) => {
  K.face(c, { iris: ["#5a3208", "#e8a040", "#1e0e02"], mood: "soft", skin: "#f0c09a", lash: 12, blush: true, ...f });
  c.strokeStyle = "rgba(80,10,14,0.6)"; c.lineWidth = 4; line(c, [[400, 680], [470, 660], [520, 690]]); line(c, [[560, 680], [630, 670], [690, 710]]);
  // claws: dark curved points on each hand
  [o.armR, o.armL].forEach((p, i) => { const [hx, hy] = K.armPts(p, i === 0)[2]; c.fillStyle = "#2a1a1a"; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(hx + k * 14 - 4, hy - 24); c.quadraticCurveTo(hx + k * 16, hy - 50, hx + k * 14 + 6, hy - 26); c.closePath(); c.fill(); } });
  c.strokeStyle = "rgba(60,40,50,0.5)"; c.lineWidth = 3; line(c, [[460, 1400], [470, 1700]]); line(c, [[600, 1400], [590, 1700]]);
};

// ---------------------------------------------------------------- his father (from behind)
export type DadIds = { skin: number; hair: number; harness: number; iron: number; cloth: number; boots: number };
export const dad = (g: Ctx, R: R, I: DadIds) => {
  const T = B;
  g.fillStyle = R(I.cloth); fillP(g, [[330, 1420], [710, 1420], [740, 1660], [300, 1660]]);
  g.fillStyle = R(I.boots); fillP(g, T.BOOT_L); fillP(g, T.BOOT_R);
  g.fillStyle = R(I.skin); fillP(g, [[320, 1060], [720, 1060], [770, 1180], [740, 1440], [300, 1440], [270, 1180]]);
  g.fillStyle = R(I.harness); fillP(g, band([[330, 1080], [520, 1280], [720, 1440]], 50, 50)); fillP(g, [[300, 1380], [740, 1380], [744, 1440], [296, 1440]]);
  [false, true].forEach((right) => { const [s, e, h] = K.armPts("hang", right); g.fillStyle = R(I.skin); fillP(g, K.arm([s[0] + (right ? 40 : -40), s[1]], [e[0] + (right ? 50 : -50), e[1]], [h[0] + (right ? 50 : -50), h[1]], 100, 80)); K.hand(g, [h[0] + (right ? 50 : -50), h[1]], 40); });
  g.fillStyle = R(I.iron); fillP(g, [[200, 1150], [230, 1050], [300, 1000], [400, 1010], [420, 1090], [330, 1160]]); fillP(g, [[230, 1050], [170, 960], [270, 1020]]); fillP(g, [[300, 1000], [280, 900], [350, 1005]]);
  g.fillStyle = R(I.skin); fillP(g, ell(520, 860, 200, 200, 48));
  g.fillStyle = R(I.hair); fillP(g, ell(520, 820, 190, 170, 48).filter(([, y]) => y < 900));
};
export const dadLines = (c: Ctx) => {
  c.strokeStyle = "rgba(90,40,30,0.7)"; c.lineWidth = 5; line(c, [[430, 900], [480, 960]]); line(c, [[600, 1200], [680, 1300]]); line(c, [[400, 1250], [440, 1320]]);
  c.strokeStyle = "rgba(120,60,40,0.6)"; c.lineWidth = 4; line(c, [[520, 1080], [520, 1380]]);
};

// ---------------------------------------------------------------- the crowd: rows of heads and raised fists, a silhouette band
export const crowd = (g: Ctx, y0: number, rows: number, seed: number, raise = 0.35): void => {
  let s = seed; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * 70, sz = 34 + row * 6;
    for (let x = -30 + (row % 2) * 40; x < 1110; x += sz * 1.9) {
      const xx = x + r() * 20, yy = y + r() * 12;
      fillP(g, ell(xx, yy, sz * 0.62, sz * 0.7, 14)); fillP(g, [[xx - sz, yy + sz * 0.5], [xx + sz, yy + sz * 0.5], [xx + sz * 1.1, yy + 200], [xx - sz * 1.1, yy + 200]]);
      if (r() < raise) { const side = r() < 0.5 ? -1 : 1; fillP(g, band([[xx + side * sz * 0.8, yy + sz * 0.6], [xx + side * sz * 1.1, yy - sz * 0.8]], 18, 14)); fillP(g, ell(xx + side * sz * 1.1, yy - sz * 0.9, 13, 13, 10)); }
      if (r() < 0.3) { fillP(g, [[xx - sz * 0.5, yy - sz * 0.4], [xx - sz * 0.62, yy - sz * 1.3], [xx - sz * 0.1, yy - sz * 0.6]]); fillP(g, [[xx + sz * 0.5, yy - sz * 0.4], [xx + sz * 0.62, yy - sz * 1.3], [xx + sz * 0.1, yy - sz * 0.6]]); } // vastaya ears in the crowd
    }
  }
};
