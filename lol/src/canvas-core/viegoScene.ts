// VIEGO, THE RUINED KING · hero board for the League of Legends lore series (opening).
//
// ONE picture, many hands: this file holds GEOMETRY (regions), LIGHT (a tone per region) and the
// marks every hand shares after its own pass (face, trim, glow). viegoLooks.ts makes the marks.
//
// SUBJECT & REFERENCE (default skin; description gathered 2026-12-29 from search summaries of
// Riot's champion page and splash; the splash itself could not be opened from this session):
//  · a tall, jagged, broken black-iron crown with thorny spikes and a faint green glow;
//  · tousled pale silver-white hair to the jaw and shoulders;
//  · ashen grey-blue undead skin, glowing emerald-teal eyes, dark hollows, gaunt, anguished;
//  · ornate Camavoran plate, black / gunmetal, tarnished silver trim, big angular pauldrons,
//    green-glowing cracks; a long tattered black-green cape dissolving into mist;
//  · the Blade of the Ruined King: a huge black angular greatsword, ornate silver crossguard,
//    luminous green cracks along it, mist trailing off it;
//  · the Black Mist: dark teal-green smoke with brighter wisps.
// LORE MOMENT (opening): the king after the Ruination, Helia's spires drowned in the Black Mist
//    behind him. Hook (canon): he wanted to save his wife; he damned the world.
// VIEW: frontal, chest up, a touch from below; the sword planted point-down at his left hand
//    (viewer's right), gauntlet on the grip.
// LIGHT: the Black Mist glows behind him (rim and halo, teal) + a cold key from the upper left.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum } from "./scratchKit";

export { W, H };
const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const mirror = (pts: P[]): P[] => pts.map(([x, y]) => [W - x, y] as P).reverse();

// ---------------------------------------------------------------- head, face
export const HEAD_C: P = [540, 840];
// a gaunt face, built from landmarks: temples, cheekbones, hollow cheeks, a hard jaw, a long chin
export const HEAD: P[] = (() => { const L: P[] = [[540, 704], [494, 712], [460, 740], [446, 790], [448, 846], [454, 880], [462, 914], [474, 946], [494, 970], [518, 986], [540, 992]]; return [...L, ...L.slice(1, -1).reverse().map(([x, y]) => [1080 - x, y] as P)]; })();
export const NECK: P[] = [[496, 930], [584, 930], [592, 1050], [488, 1050]];
// hair: falls from under the crown past the ears to the shoulders, ragged ends
export const HAIR: P[] = (() => {
  const r = rng(51), L: P[] = [[452, 712], [420, 760], [404, 840], [400, 930], [392, 1010]];
  for (let i = 0; i < 6; i++) L.push([392 + i * 14 + (r() - 0.5) * 8, 1050 + (i % 2 ? -40 : 0) + r() * 30]);
  L.push([470, 960], [452, 860], [460, 780], [500, 730], [540, 720], [580, 730], [620, 780], [628, 860], [610, 960]);
  const R: P[] = []; for (let i = 0; i < 6; i++) R.push([618 + i * 14 + (r() - 0.5) * 8, 1060 - (i % 2 ? 40 : 0) + r() * 30]);
  return [...L, ...R, [688, 1010], [680, 930], [676, 840], [660, 760], [628, 712], [540, 692]];
})();
// fringe: strands that cross the forehead from under the crown
export const FRINGE: P[][] = [
  [[456, 724], [462, 770], [446, 830]], [[476, 722], [490, 762], [470, 800]], [[604, 722], [592, 762], [612, 800]], [[624, 724], [620, 770], [636, 830]],
];
// the face's marks (relative to the head, viewer's left eye L)
export const EYE_L: P = [498, 820], EYE_R: P = [582, 820];
// ---------------------------------------------------------------- crown: band and broken spikes
export const CROWN_BAND: P[] = [[436, 728], [452, 694], [540, 680], [628, 694], [644, 728], [540, 712]];
export const SPIKES: P[][] = (() => {
  const tips: [number, number, number][] = [[450, 600, 14], [478, 540, 16], [508, 500, 15], [540, 438, 20], [572, 496, 15], [604, 552, 16], [632, 590, 14]];
  return tips.map(([x, y, w], i) => {
    const base = 700 - Math.abs(x - 540) * 0.12, lean = (x - 540) * 0.18, broken = i === 2 || i === 5; // two spikes snapped off, jagged
    const top: P[] = broken ? [[x + lean - w * 0.6, y + 26], [x + lean - w * 0.1, y + 8], [x + lean + w * 0.2, y + 22], [x + lean + w * 0.6, y + 4]] : [[x + lean, y]];
    return [[x - w, base], [x - w * 0.55 + lean * 0.5, (base + y) / 2 + 10], [x - w * 0.9 + lean * 0.5, (base + y) / 2 - 6], ...top, [x + w * 0.8 + lean * 0.5, (base + y) / 2 - 2], [x + w * 0.5 + lean * 0.5, (base + y) / 2 + 12], [x + w, base]] as P[];
  });
})();
// thorns off the spikes
export const THORNS: P[][] = [[[478, 600], [458, 584], [480, 590]], [[604, 620], [626, 600], [606, 610]], [[540, 560], [522, 540], [542, 548]], [[540, 520], [560, 498], [542, 512]], [[508, 600], [490, 586], [510, 592]]];

// ---------------------------------------------------------------- armour
export const GORGET: P[] = [[430, 1000], [488, 980], [540, 1012], [592, 980], [650, 1000], [676, 1090], [540, 1120], [404, 1090]];
export const PAULD_L: P[] = [[120, 1250], [140, 1130], [210, 1060], [320, 1020], [430, 1030], [470, 1090], [440, 1180], [380, 1250], [300, 1300], [210, 1310]];
export const PAULD_L2: P[] = [[150, 1330], [180, 1260], [290, 1240], [380, 1260], [330, 1340], [230, 1370]]; // the lame under it
export const PAULD_R: P[] = mirror(PAULD_L), PAULD_R2: P[] = mirror(PAULD_L2);
export const CHEST: P[] = [[330, 1100], [540, 1130], [750, 1100], [800, 1500], [770, 1920], [310, 1920], [280, 1500]];
export const ARM_L: P[] = [[150, 1320], [330, 1330], [320, 1600], [300, 1920], [110, 1920], [130, 1600]];
// his left arm (viewer's right) bends up to the grip: upper arm down from the pauldron, forearm across to the fist
export const ARM_R: P[] = [[930, 1320], [760, 1330], [742, 1440], [770, 1370], [880, 1360], [968, 1520], [990, 1920], [1080, 1920], [1080, 1500], [1010, 1350]];
// the cape, behind: from the shoulders out to the frame's edges, ragged where it turns to mist
export const CAPE: P[] = (() => { const r = rng(9), pts: P[] = [[200, 1060], [40, 1300], [0, 1500]]; for (let x = 0; x <= W; x += 54) pts.push([x, 1640 + r() * 200 - (x % 108 ? 60 : 0)]); pts.push([W, 1500], [1040, 1300], [880, 1060]); return pts; })();

// ---------------------------------------------------------------- the Blade of the Ruined King
export const SW_X = 820;
export const POMMEL: P[] = [[790, 1180], [820, 1140], [850, 1180], [820, 1214]];
export const GRIP: P[] = [[800, 1210], [840, 1210], [844, 1420], [796, 1420]];
export const GUARD: P[] = [[680, 1430], [706, 1396], [760, 1418], [820, 1404], [880, 1418], [934, 1396], [960, 1430], [912, 1462], [820, 1452], [728, 1462]];
// a black angular greatsword, serrated toward the point: notches step down both edges
export const BLADE: P[] = [[752, 1456], [888, 1456], [900, 1560], [884, 1600], [906, 1660], [890, 1700], [912, 1770], [894, 1810], [914, 1880], [900, 1920], [740, 1920], [726, 1880], [746, 1810], [728, 1770], [750, 1700], [734, 1660], [756, 1600], [740, 1560]];
export const FIST: P[] = [[756, 1250], [870, 1244], [896, 1300], [880, 1380], [764, 1392], [738, 1320]];
export const CRACKS: P[][] = [[[820, 1470], [810, 1540], [828, 1600], [812, 1680], [830, 1760], [816, 1840], [824, 1920]], [[810, 1540], [784, 1576]], [[828, 1600], [856, 1630]], [[812, 1680], [786, 1712]], [[830, 1760], [860, 1790]], [[816, 1840], [790, 1872]]];

// ---------------------------------------------------------------- far: Helia's spires under the mist
export const SPIRES: P[] = [[0, 1250], [60, 1220], [80, 1120], [96, 1220], [150, 1200], [170, 1060], [186, 980], [202, 1060], [224, 1190], [290, 1180], [300, 1110], [318, 1180], [760, 1180], [790, 1100], [806, 1030], [822, 1100], [850, 1170], [920, 1160], [940, 1040], [956, 960], [972, 1040], [990, 1170], [1040, 1180], [1050, 1120], [1066, 1190], [1080, 1200], [1080, 1920], [0, 1920]];

export const R = { mist: 1, spires: 2, cape: 3, hair: 4, skin: 5, crown: 6, armour: 7, pauld: 8, gorget: 9, arm: 10, fist: 11, blade: 12, guard: 13, grip: 14, chest: 15 } as const;
export const NO_LINE = new Set<number>([R.mist]);

const armourTone = sum(lin(200, 1000, 900, 1700, 0.62, 0.12), rad(540, 1200, 600, 0.08, 0));
export const spec: Spec = {
  key: "viego:hero", seed: 3, focus: EYE_L,
  regs: {
    [R.mist]: { lit: "#4fd6b4", shade: "#0c2a28", cut: 0.42, tone: sum(rad(540, 860, 760, 0.86, 0.1, 1.15), lin(0, 1100, 0, 1500, 0, 0.12)), grain: 0.16 },
    [R.spires]: { lit: "#2c5f58", shade: "#0a1716", cut: 0.4, tone: rad(540, 900, 700, 0.5, 0.18), flow: Math.PI / 2, grain: 0.2 },
    [R.cape]: { lit: "#1f4a42", shade: "#071311", cut: 0.4, tone: sum(lin(0, 1100, 0, 1900, 0.42, 0.12), rad(540, 1100, 700, 0.1, 0)), flow: (x) => Math.PI / 2 + (x - 540) * 0.0007, grain: 0.18 },
    [R.hair]: { lit: "#e6efea", shade: "#7c9590", cut: 0.44, tone: sum(lin(410, 0, 680, 0, 0.88, 0.4), lin(0, 700, 0, 1060, 0.05, -0.08)), flow: (x, y) => Math.PI / 2 + (x < 540 ? 0.25 : -0.25) * (1 - (y - 700) / 400), grain: 0.16 },
    [R.skin]: { lit: "#b9c7c6", shade: "#556469", cut: 0.5, tone: sum(rad(500, 820, 230, 0.92, 0.36, 1.25)), flow: (x, y) => Math.atan2(y - HEAD_C[1], x - HEAD_C[0]) + Math.PI / 2, grain: 0.06 },
    [R.crown]: { lit: "#6c7a79", shade: "#0e1313", cut: 0.5, tone: lin(440, 0, 650, 0, 0.56, 0.16), flow: Math.PI / 2, grain: 0.1 },
    [R.armour]: { lit: "#56666a", shade: "#111718", cut: 0.44, tone: armourTone, flow: Math.PI / 2, grain: 0.05 },
    [R.chest]: { lit: "#56666a", shade: "#111718", cut: 0.44, tone: sum(lin(300, 1100, 780, 1700, 0.58, 0.1), rad(540, 1180, 220, 0.1, 0)), flow: (x) => Math.PI / 2 + (x - 540) * -0.0015, grain: 0.05 },
    [R.pauld]: { lit: "#637378", shade: "#121819", cut: 0.44, tone: sum(lin(140, 1060, 900, 1300, 0.76, 0.16)), flow: (x, y) => Math.atan2(y - 1300, x - (x < 540 ? 300 : 780)) + Math.PI / 2, grain: 0.05 },
    [R.gorget]: { lit: "#637378", shade: "#121819", cut: 0.44, tone: lin(420, 1000, 680, 1080, 0.7, 0.2), flow: 0.1, grain: 0.1 },
    [R.arm]: { lit: "#4e5d61", shade: "#0f1415", cut: 0.5, tone: lin(110, 1300, 400, 1900, 0.62, 0.2), flow: Math.PI / 2, grain: 0.05 },
    [R.fist]: { lit: "#6b7b80", shade: "#151b1c", cut: 0.44, tone: lin(740, 1250, 890, 1390, 0.72, 0.25), flow: 0.15, grain: 0.1 },
    [R.blade]: { lit: "#3c4a49", shade: "#080c0c", cut: 0.4, tone: sum(lin(730, 0, 910, 0, 0.5, 0.12), flat(0)), flow: Math.PI / 2, grain: 0.12 },
    [R.guard]: { lit: "#cfd8d9", shade: "#5e6a6d", cut: 0.46, tone: lin(680, 0, 960, 0, 0.82, 0.35), flow: 0.05, grain: 0.1 },
    [R.grip]: { lit: "#4a382a", shade: "#130c08", cut: 0.4, tone: flat(0.4), flow: 0.6, grain: 0.2 },
  },
  paint: (g, Rr) => {
    g.fillStyle = Rr(R.mist); g.fillRect(0, 0, W, H);
    g.fillStyle = Rr(R.spires); fillP(g, SPIRES);
    g.fillStyle = Rr(R.cape); fillP(g, CAPE);
    g.fillStyle = Rr(R.arm); fillP(g, ARM_L); fillP(g, ARM_R);
    g.fillStyle = Rr(R.chest); fillP(g, CHEST);
    g.fillStyle = Rr(R.pauld); fillP(g, PAULD_L2); fillP(g, PAULD_R2); fillP(g, PAULD_L); fillP(g, PAULD_R);
    g.fillStyle = Rr(R.hair); fillP(g, HAIR);
    g.fillStyle = Rr(R.skin); fillP(g, NECK);
    g.fillStyle = Rr(R.gorget); fillP(g, GORGET);
    g.fillStyle = Rr(R.skin); fillP(g, HEAD);
    g.fillStyle = Rr(R.crown); fillP(g, CROWN_BAND); SPIKES.forEach((s) => fillP(g, s)); THORNS.forEach((t) => fillP(g, t));
    g.fillStyle = Rr(R.blade); fillP(g, BLADE);
    g.fillStyle = Rr(R.guard); fillP(g, GUARD); fillP(g, POMMEL);
    g.fillStyle = Rr(R.grip); fillP(g, GRIP);
    g.fillStyle = Rr(R.fist); fillP(g, FIST);
  },
};

// ---------------------------------------------------------------- shared marks after any hand's pass
// LINE: the drawing every hand states the same way (face, trim, strands), in the hand's own ink colour
export const drawFace = (c: Ctx, ink: string, pale: string) => {
  c.lineCap = "round"; c.lineJoin = "round";
  const sh = (pts: P[], a: number) => { c.fillStyle = `rgba(16,26,30,${a})`; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); };
  // planes in shadow: the sunken cheeks under the cheekbones, the far side of the nose, under the lip, the eye sockets
  sh([[454, 868], [474, 872], [490, 896], [486, 926], [466, 916]], 0.2);
  sh([[626, 868], [606, 872], [590, 896], [594, 926], [614, 916]], 0.32);
  sh([[556, 832], [566, 878], [562, 896], [552, 896], [550, 850]], 0.35);
  
  [EYE_L, EYE_R].forEach(([x, y], i) => sh([[x - 34, y - 6], [x - 10, y - 20], [x + 22, y - 18], [x + 36, y], [x + 26, y + 22], [x - 4, y + 26], [x - 30, y + 14]].map(([px, py]) => [i ? px : 2 * x - px, py] as P), i ? 0.5 : 0.38));
  // eyes: dark almonds, heavy upper lids, a lower lid line
  [EYE_L, EYE_R].forEach(([x, y], i) => {
    const o = i ? 1 : -1, ex = (dx: number) => x + dx * o;
    c.fillStyle = "#0b1214"; c.beginPath(); c.moveTo(ex(-22), y + 1); c.quadraticCurveTo(ex(-4), y - 12, ex(22), y - 3); c.quadraticCurveTo(ex(4), y + 10, ex(-22), y + 1); c.fill();
    c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(ex(-24), y + 2); c.quadraticCurveTo(ex(-4), y - 14, ex(24), y - 4); c.stroke();
    c.lineWidth = 2.5; c.beginPath(); c.moveTo(ex(-20), y - 13); c.quadraticCurveTo(ex(0), y - 22, ex(20), y - 12); c.stroke(); // the lid's crease
    c.lineWidth = 2; c.beginPath(); c.moveTo(ex(-16), y + 8); c.quadraticCurveTo(ex(2), y + 12, ex(20), y + 4); c.stroke();
    // brows: filled, heavy, inner heads lifted and pinched (grief), tails falling
    c.fillStyle = ink; c.beginPath(); c.moveTo(ex(-30), y - 26); c.quadraticCurveTo(ex(-8), y - 50, ex(28), y - 38); c.lineTo(ex(32), y - 30); c.quadraticCurveTo(ex(-6), y - 36, ex(-24), y - 16); c.closePath(); c.fill();
  });
  c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(532, 786); c.quadraticCurveTo(536, 798, 534, 808); c.moveTo(548, 786); c.quadraticCurveTo(544, 798, 546, 808); c.stroke(); // the pinch
  // nose: the bridge on the shadow side, a narrow tip, the wings
  c.lineWidth = 3.5; c.beginPath(); c.moveTo(552, 826); c.quadraticCurveTo(560, 860, 562, 884); c.stroke();
  c.lineWidth = 3; c.beginPath(); c.moveTo(524, 890); c.quadraticCurveTo(530, 898, 540, 897); c.quadraticCurveTo(552, 898, 560, 889); c.stroke();
  c.beginPath(); c.moveTo(522, 878); c.quadraticCurveTo(516, 888, 524, 892); c.moveTo(560, 878); c.quadraticCurveTo(566, 888, 558, 892); c.stroke();
  // mouth: a hard, thin upper lip with its bow, corners turned down; the lower lip catching the light
  c.lineWidth = 4.5; c.beginPath(); c.moveTo(506, 934); c.quadraticCurveTo(522, 926, 534, 928); c.lineTo(540, 931); c.lineTo(546, 928); c.quadraticCurveTo(558, 926, 574, 934); c.stroke();
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(506, 934); c.lineTo(500, 942); c.moveTo(574, 934); c.lineTo(580, 942); c.moveTo(530, 914); c.lineTo(532, 924); c.moveTo(550, 914); c.lineTo(548, 924); c.stroke();
  c.strokeStyle = pale; c.lineWidth = 2.5; c.beginPath(); c.moveTo(522, 944); c.quadraticCurveTo(540, 950, 558, 944); c.stroke();
  // cheekbone ridges and the jaw's corner, the chin
  c.strokeStyle = ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(452, 858); c.quadraticCurveTo(476, 864, 494, 884); c.moveTo(628, 858); c.quadraticCurveTo(604, 864, 586, 884); c.moveTo(528, 972); c.quadraticCurveTo(540, 978, 552, 972); c.stroke();
};
export const drawTrim = (c: Ctx, silver: string, ink: string) => {
  c.lineCap = "round"; c.lineJoin = "round";
  // silver trim along the pauldrons' edges and the gorget
  c.strokeStyle = silver; c.lineWidth = 4.5;
  const edge = (pts: P[], a: number, b: number) => { c.beginPath(); pts.slice(a, b).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
  edge(PAULD_L, 0, 6); edge(PAULD_R, 4, 10); edge(GORGET, 3, 8); edge([...GORGET.slice(5), GORGET[0]], 0, 4);
  c.lineWidth = 4; edge(PAULD_L2, 0, 4); edge(PAULD_R2, 2, 6);
  // filigree on the breastplate: two mirrored scrolls round a central ridge, and a crowned crest
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(540, 1140); c.lineTo(540, 1520); c.stroke();
  [-1, 1].forEach((s) => { c.beginPath(); c.moveTo(540, 1200); c.bezierCurveTo(540 + s * 90, 1190, 540 + s * 150, 1260, 540 + s * 110, 1320); c.bezierCurveTo(540 + s * 80, 1360, 540 + s * 40, 1330, 540 + s * 60, 1300); c.stroke();
    c.beginPath(); c.moveTo(540, 1400); c.bezierCurveTo(540 + s * 120, 1380, 540 + s * 190, 1470, 540 + s * 150, 1540); c.stroke(); });
  // rivets along the trim
  c.fillStyle = silver; [[210, 1090], [300, 1040], [380, 1030], [700, 1030], [780, 1040], [870, 1090]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y + 22, 5, 0, TAU); c.fill(); });
  // plate seams: dark
  c.strokeStyle = ink; c.lineWidth = 4; c.beginPath(); c.moveTo(300, 1500); c.quadraticCurveTo(540, 1560, 780, 1500); c.moveTo(300, 1700); c.quadraticCurveTo(540, 1760, 770, 1700); c.stroke();
  // the guard's engraving and the grip's wrap
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(706, 1430); c.quadraticCurveTo(820, 1414, 934, 1430); c.stroke();
  c.beginPath(); c.arc(820, 1432, 12, 0, TAU); c.stroke(); // the guard's boss
  for (let y = 1396; y < 1420; y += 9) { c.beginPath(); c.moveTo(798, y); c.lineTo(842, y + 8); c.stroke(); }
  // the gauntlet: four armoured fingers wrapped over the grip, knuckle plates, the thumb over them
  c.lineWidth = 3.5; for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(748, 1250 + i * 34); c.quadraticCurveTo(820, 1244 + i * 34, 888, 1252 + i * 34); c.stroke(); }
  c.beginPath(); c.moveTo(760, 1262); c.quadraticCurveTo(800, 1240, 846, 1262); c.quadraticCurveTo(812, 1290, 770, 1292); c.stroke();
  // the blade's fuller and the serrations' bevels
  c.lineWidth = 2; c.beginPath(); c.moveTo(800, 1470); c.lineTo(796, 1920); c.moveTo(842, 1470); c.lineTo(846, 1920); c.stroke();
  // the pauldrons' lames: curved bands stepping down, each with its silver edge
  c.strokeStyle = silver; c.lineWidth = 3;
  [[300, 1180, 150], [300, 1140, 120], [300, 1100, 90]].forEach(([cx, cy, rr]) => { [-1, 1].forEach((sd) => { const x = sd < 0 ? cx : 1080 - cx; c.beginPath(); c.ellipse(x, cy + 60, rr, rr * 0.5, sd * 0.25, Math.PI * 1.05, Math.PI * 1.95); c.stroke(); }); });
  // the couter on the bent arm, the vambrace edges on the hanging arm
  c.beginPath(); c.ellipse(900, 1420, 46, 34, 0.4, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(140, 1560); c.quadraticCurveTo(230, 1580, 322, 1560); c.moveTo(130, 1700); c.quadraticCurveTo(220, 1720, 312, 1700); c.stroke();
  c.strokeStyle = ink; c.lineWidth = 3;
  // the crown: cracks and a darker inner edge
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(452, 712); c.quadraticCurveTo(540, 698, 628, 712); c.stroke();
};
export const drawStrands = (c: Ctx, light: string, dark: string) => {
  const r = rng(71); c.lineCap = "round";
  // fine locks falling over the temples from under the crown
  FRINGE.forEach((f, i) => { for (let j = 0; j < 7; j++) { const o = (j - 3) * 3; c.strokeStyle = j % 3 ? light : dark; c.lineWidth = 1.6; c.beginPath(); c.moveTo(f[0][0] + o, f[0][1]); c.quadraticCurveTo(f[1][0] + o * 1.4, f[1][1], f[2][0] + o * 1.8 + (i < 2 ? -4 : 4), f[2][1] + (j % 2) * 10); c.stroke(); } });
  for (let i = 0; i < 70; i++) {
    const side = i % 2 ? 1 : -1, x0 = 540 + side * (70 + r() * 66), y0 = 720 + r() * 60, len = 160 + r() * 200, sway = side * (6 + r() * 16);
    c.strokeStyle = r() < 0.55 ? light : dark; c.lineWidth = 1.5 + r() * 2;
    c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + sway * 0.6, y0 + len * 0.3, x0 + sway * 1.2, y0 + len * 0.6, x0 + sway * 0.9 + (r() - 0.5) * 20, y0 + len); c.stroke();
  }
};
// GLOW: what lights itself, drawn with additive light (eyes, crown, cracks, the mist's wisps)
export const drawGlow = (c: Ctx, k = 1) => {
  c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round"; c.lineJoin = "round";
  const halo = (x: number, y: number, r: number, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(80,255,200,${a})`); g.addColorStop(1, "rgba(80,255,200,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  [EYE_L, EYE_R].forEach(([x, y]) => { halo(x, y, 34, 0.5 * k); c.fillStyle = "#c8fff0"; c.beginPath(); c.ellipse(x, y - 1, 11, 5, 0, 0, TAU); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.arc(x, y - 1, 3, 0, TAU); c.fill(); });
  // crown: a sick green light down each spike's inner edge
  c.strokeStyle = `rgba(70,240,180,${0.65 * k})`; c.lineWidth = 2.5;
  SPIKES.forEach((s) => { const m = Math.floor(s.length / 2); c.beginPath(); c.moveTo(s[1][0] + 4, s[1][1]); c.lineTo(s[m][0], s[m][1] + 6); c.stroke(); });
  halo(540, 600, 140, 0.18 * k);
  // the blade's cracks: the brightest light in the picture after the eyes
  CRACKS.forEach((cr, i) => { c.strokeStyle = `rgba(60,255,190,${(i ? 0.6 : 0.85) * k})`; c.lineWidth = i ? 3 : 5; c.beginPath(); cr.forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
  for (let y = 1480; y < 1920; y += 70) halo(820, y, 80, 0.14 * k);
  // cracks in the plate
  c.strokeStyle = `rgba(60,240,180,${0.5 * k})`; c.lineWidth = 2;
  [[[420, 1600], [446, 1640], [436, 1690], [460, 1740]], [[650, 1240], [672, 1270], [664, 1310]], [[230, 1140], [252, 1170], [246, 1200]]].forEach((cr) => { c.beginPath(); (cr as P[]).forEach(([x, y], j) => (j ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); });
  // wisps of the Black Mist curling off the cape and the blade
  const r = rng(13);
  for (let i = 0; i < 26; i++) {
    const x = r() * W, y = 1300 + r() * 620, l = 80 + r() * 160, a = -Math.PI / 2 + (r() - 0.5) * 1.2;
    c.strokeStyle = `rgba(70,230,180,${(0.08 + r() * 0.16) * k})`; c.lineWidth = 2 + r() * 6;
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + Math.cos(a) * l * 0.4 + 30, y + Math.sin(a) * l * 0.4, x + Math.cos(a) * l * 0.7 - 30, y + Math.sin(a) * l * 0.7, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
  }
  c.restore();
};
