// VIEGO, THE RUINED KING · chibi hero board (LoL lore series, opening). Same contract as
// viegoScene.ts: GEOMETRY + LIGHT as a scratchKit Spec, plus the marks every hand shares.
//
// REFERENCE (opened: the official base splash, supplied by the user 2026-12-29):
//  · white, tousled hair swept to his left, locks over the brow; a crown of thin glowing teal
//    spikes rising out of the hair (spectral, not iron);
//  · pale skin, glowing teal eyes, a sly, half-lidded look;
//  · a black open coat with a tall spiked collar, bare chest and stomach, a spiked belt, dark
//    trousers; black thorny armour over the shoulders and his left arm, a clawed black gauntlet;
//  · the Blade of the Ruined King: a huge translucent glowing teal greatsword, ornate curling
//    crossguard, held out in his right hand;
//  · black thorny tendrils whipping round him; Shadow Isles rock, blue-grey stone, green mist.
// PROPORTIONS: "a bit chibi" (user): head with hair ~ 2/5 of the figure, short body and legs,
//    hands and feet small, the sword oversized. Full figure, frontal, a slight contrapposto.
// LIGHT: cold blue-grey key from the upper left; the blade and the crown light him in teal from below/above.
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum } from "./scratchKit";

const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const mir = (pts: P[]): P[] => pts.map(([x, y]) => [1080 - x, y] as P);
const line = (c: Ctx, pts: P[]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
// a thick tapering band along a polyline (tendrils, claws, spikes)
const band = (pts: P[], w0: number, w1: number): P[] => {
  const L: P[] = [], R: P[] = [], n = pts.length;
  pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (n - 1))) / 2; L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]); });
  return [...L, ...R.reverse()];
};
const curve = (a: P, b: P, c2: P, d: P, n = 16): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c2[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c2[1] + t * t * t * d[1]] as P; });

// ---------------------------------------------------------------- head
export const FACE: P[] = (() => { const L: P[] = [[540, 690], [452, 702], [394, 752], [370, 830], [378, 902], [410, 962], [462, 1004], [540, 1032]]; return [...L, ...L.slice(1, -1).reverse().map(([x, y]) => [1080 - x, y] as P)]; })();
// tousled: the crown of the head is a ring of tufts, each a point flicked outward and swept to his left
export const HAIR_BACK: P[] = (() => { const r = rng(21), pts: P[] = [[300, 980], [292, 880], [296, 790]];
  for (let i = 0; i <= 12; i++) { const a = Math.PI * (1.08 + (i / 12) * 0.84), rr = i % 2 ? 236 + r() * 14 : 282 + r() * 26, sw = i % 2 ? 0 : 0.07; pts.push([540 + Math.cos(a + sw) * rr * 1.04, 800 + Math.sin(a + sw) * rr * 0.92] as P); }
  pts.push([796, 790], [800, 880], [790, 990]);
  const ends: P[] = [[772, 1070], [744, 1006], [716, 1084], [690, 1000], [660, 1050], [420, 1060], [400, 1010], [372, 1084], [350, 1000], [316, 1066]]; ends.forEach(([x, y]) => pts.push([x + (r() - 0.5) * 8, y]));
  return pts; })();
// side-swept fringe: locks from the crown line sweeping to his left (viewer's right), jagged tips
export const BANGS: P[] = [[346, 790], [356, 700], [410, 638], [540, 608], [676, 636], [732, 700], [740, 790], [700, 806], [668, 750], [626, 816], [596, 756], [552, 832], [516, 764], [476, 808], [444, 754], [410, 812], [384, 752]];
export const LOCK_L: P[] = [[350, 760], [392, 790], [378, 900], [352, 990], [336, 900]];
export const LOCK_R: P[] = [[690, 760], [736, 770], [752, 880], [736, 970], [714, 880]];
export const EYE_L: P = [468, 868], EYE_R: P = [612, 868];
// the crown: five thin spectral prongs rising out of the hair, curving outward
export const PRONGS: P[][] = [[420, 520, 12], [478, 470, 14], [540, 420, 16], [602, 470, 14], [660, 520, 12]].map(([x, y, w]) => {
  const base: P = [540 + (x - 540) * 0.75, 640 - Math.abs(x - 540) * 0.25], mid: P = [(base[0] + x) / 2 + (x - 540) * 0.08, (base[1] + y) / 2];
  return [[base[0] - w, base[1]], [mid[0] - w * 0.5, mid[1]], [x, y], [mid[0] + w * 0.5, mid[1]], [base[0] + w, base[1]]] as P[];
});

// ---------------------------------------------------------------- body
export const NECK: P[] = [[504, 1000], [576, 1000], [582, 1084], [498, 1084]];
export const COLLAR: P[] = [[386, 1090], [364, 960], [414, 1012], [424, 930], [470, 1030], [540, 1066], [610, 1030], [656, 930], [666, 1012], [716, 960], [694, 1090]];
export const CHEST: P[] = [[474, 1078], [606, 1078], [574, 1190], [552, 1284], [528, 1284], [506, 1190]];
export const COAT_L: P[] = [[372, 1084], [478, 1080], [508, 1190], [488, 1290], [462, 1440], [430, 1600], [330, 1560], [348, 1400], [356, 1200]];
export const COAT_R: P[] = mir(COAT_L);
export const TAILS: P[] = [[372, 1160], [708, 1160], [776, 1480], [822, 1660], [764, 1612], [736, 1700], [682, 1604], [560, 1590], [400, 1604], [346, 1700], [318, 1612], [258, 1660], [304, 1480]];
export const BELT: P[] = [[452, 1270], [628, 1270], [632, 1312], [448, 1312]];
export const LEG_L: P[] = [[456, 1300], [538, 1300], [530, 1662], [470, 1662]];
export const LEG_R: P[] = [[542, 1300], [624, 1300], [612, 1662], [552, 1662]];
export const BOOT_L: P[] = [[464, 1636], [532, 1636], [536, 1722], [424, 1726], [430, 1700], [460, 1690]];
export const BOOT_R: P[] = [[548, 1636], [616, 1636], [622, 1690], [650, 1700], [656, 1726], [546, 1722]];
// his right arm (viewer's left), bent, the hand out at the grip
export const ARM_L: P[] = [[378, 1086], [424, 1118], [398, 1226], [344, 1292], [296, 1272], [348, 1196], [356, 1110]];
export const HAND_L: P = [306, 1270];
// his left arm (viewer's right): black thorny armour to a clawed gauntlet, hanging
export const ARM_R: P[] = [[700, 1086], [738, 1112], [768, 1250], [780, 1334], [738, 1346], [718, 1252], [692, 1130]];
export const CLAWS: P[][] = [[736, 1332], [752, 1340], [768, 1344], [782, 1336]].map(([x, y], i) => band(curve([x, y], [x + 2 + i, y + 30], [x + 6 + i * 2, y + 56], [x - 4 + i * 4, y + 86], 8), 13, 1));
export const SPIKES: P[][] = [band(curve([706, 1090], [722, 1060], [744, 1036], [778, 1004], 6), 26, 1), band(curve([730, 1120], [756, 1104], [784, 1092], [818, 1084], 6), 22, 1), band(curve([744, 1200], [770, 1196], [794, 1196], [820, 1206], 6), 16, 1), band(curve([760, 1270], [784, 1268], [806, 1272], [826, 1284], 6), 14, 1)];

// ---------------------------------------------------------------- the Blade of the Ruined King
const G0: P = [272, 1304], TIP: P = [96, 1812];
const U: P = (() => { const dx = TIP[0] - G0[0], dy = TIP[1] - G0[1], l = Math.hypot(dx, dy); return [dx / l, dy / l]; })(), V: P = [-U[1], U[0]];
const at = (s: number, t: number): P => [G0[0] + U[0] * s + V[0] * t, G0[1] + U[1] * s + V[1] * t]; // s along the blade, t across
const BL = Math.hypot(TIP[0] - G0[0], TIP[1] - G0[1]);
export const BLADE: P[] = (() => { const L: P[] = [], R: P[] = []; for (let i = 0; i <= 12; i++) { const s = (i / 12) * BL, w = 62 * (1 - 0.55 * (i / 12)) + (i % 3 === 1 ? 10 : 0); L.push(at(s, -w)); R.push(at(s, w * 0.92)); } return [...L.slice(0, -1), at(BL + 30, 0), ...R.slice(0, -1).reverse()]; })();
export const CORE: P[] = [at(20, -8), at(BL - 60, -3), at(BL - 60, 3), at(20, 8)];
export const GUARD: P[] = (() => { const pts: P[] = []; const half = (sd: number) => { const out: P[] = [at(-6, sd * 40), at(-24, sd * 96), at(-60, sd * 150), at(-30, sd * 176), at(4, sd * 150), at(-6, sd * 120), at(18, sd * 70), at(14, sd * 20)]; return out; }; pts.push(...half(-1), ...half(1).reverse()); return pts; })();
export const GRIP: P[] = [at(-10, -14), at(-120, -12), at(-120, 12), at(-10, 14)];
export const POMMEL: P[] = [at(-118, -24), at(-150, 0), at(-118, 24), at(-104, 0)];

// ---------------------------------------------------------------- world
export const TENDRILS: P[][] = [
  band(curve([420, 1320], [300, 1300], [150, 1180], [130, 1020], 20), 46, 2),
  band(curve([680, 1240], [820, 1220], [960, 1120], [990, 960], 20), 44, 2),
  band(curve([700, 1520], [840, 1560], [950, 1660], [1030, 1600], 20), 40, 2),
  band(curve([380, 1560], [300, 1640], [250, 1600], [200, 1660], 20), 30, 2),
];
export const THORNS: P[][] = [[150, 1180, -1], [210, 1260, 1], [820, 1220, 1], [930, 1130, -1], [880, 1610, 1], [960, 1650, -1]].map(([x, y, s]) => [[x - 10, y], [x + s * 24, y - 30], [x + 10, y]] as P[]);
// floating shards of the Shadow Isles: jagged, chipped, each a little rotated
const shard = (cx: number, cy: number, r0: number, seed: number): P[] => { const r = rng(seed), n = 9; return Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + r() * 0.3, rr = r0 * (i % 2 ? 0.55 + r() * 0.25 : 0.9 + r() * 0.35); return [cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr * 0.8] as P; }); };
export const ROCKS: P[][] = [shard(120, 510, 90, 1), shard(960, 600, 95, 2), shard(190, 780, 34, 3), shard(915, 830, 32, 4), shard(100, 1310, 40, 5), shard(1000, 1400, 28, 6)];
export const GROUND: P[] = [[0, 1700], [180, 1680], [360, 1716], [540, 1702], [740, 1718], [900, 1690], [1080, 1704], [1080, 1920], [0, 1920]];

export const R = { mist: 1, rock: 2, ground: 3, tendril: 4, tails: 5, coat: 6, collar: 7, skin: 8, hair: 9, legs: 10, boots: 11, armour: 12, crown: 13, blade: 14, guard: 15, belt: 16, glove: 17 } as const;
export const NO_LINE = new Set<number>([R.mist]);

export const spec: Spec = {
  key: "viego:chibi", seed: 5, focus: EYE_L,
  regs: {
    [R.mist]: { lit: "#6f8fa0", shade: "#1a2531", cut: 0.4, tone: sum(rad(300, 700, 900, 0.85, 0.2), lin(0, 1300, 0, 1800, 0, -0.1)), grain: 0.18 },
    [R.rock]: { lit: "#8496a6", shade: "#2a3542", cut: 0.5, tone: lin(0, 400, 200, 700, 0.7, 0.3), flow: -0.5, grain: 0.12 },
    [R.ground]: { lit: "#56677a", shade: "#1a222c", cut: 0.45, tone: lin(0, 1700, 0, 1920, 0.6, 0.25), flow: 0.05, grain: 0.15 },
    [R.tendril]: { lit: "#2b2f3c", shade: "#08090d", cut: 0.6, tone: flat(0.35), grain: 0.1 },
    [R.tails]: { lit: "#2c3242", shade: "#0b0d14", cut: 0.5, tone: lin(300, 0, 800, 0, 0.55, 0.25), flow: Math.PI / 2, grain: 0.06 },
    [R.coat]: { lit: "#363d50", shade: "#0e1018", cut: 0.5, tone: lin(330, 1100, 760, 1500, 0.72, 0.22), flow: Math.PI / 2, grain: 0.05 },
    [R.collar]: { lit: "#3b4256", shade: "#0e1018", cut: 0.5, tone: lin(360, 0, 720, 0, 0.7, 0.3), flow: -Math.PI / 2, grain: 0.05 },
    [R.skin]: { lit: "#f1e4de", shade: "#a8959c", cut: 0.45, tone: sum(rad(470, 820, 360, 0.95, 0.4, 1.3)), flow: 0.2, grain: 0.04 },
    [R.hair]: { lit: "#f4f7f8", shade: "#9fadbd", cut: 0.46, tone: sum(lin(320, 600, 780, 1000, 0.92, 0.36)), flow: (x) => Math.PI / 2 + (x - 540) * -0.002, grain: 0.06 },
    [R.legs]: { lit: "#2c3142", shade: "#0b0d14", cut: 0.5, tone: lin(450, 0, 630, 0, 0.65, 0.3), flow: Math.PI / 2, grain: 0.05 },
    [R.boots]: { lit: "#3a3f50", shade: "#0b0c12", cut: 0.5, tone: lin(420, 0, 660, 0, 0.66, 0.3), grain: 0.05 },
    [R.armour]: { lit: "#2f3444", shade: "#07080c", cut: 0.55, tone: lin(690, 1080, 830, 1350, 0.66, 0.3), flow: Math.PI / 2, grain: 0.06 },
    [R.crown]: { lit: "#d4fff1", shade: "#35e8b0", cut: 0.5, tone: lin(0, 420, 0, 640, 0.9, 0.3), flow: Math.PI / 2, grain: 0.04 },
    [R.blade]: { lit: "#9bffe0", shade: "#20b48c", cut: 0.5, tone: (x, y) => 0.75 - 0.5 * Math.min(1, Math.abs((x - G0[0]) * V[0] + (y - G0[1]) * V[1]) / 60) * (((x - G0[0]) * V[0] + (y - G0[1]) * V[1]) > 0 ? 1 : 0.2), flow: Math.atan2(U[1], U[0]), grain: 0.05 },
    [R.guard]: { lit: "#7dffd6", shade: "#147a60", cut: 0.5, tone: rad(272, 1304, 180, 0.85, 0.35), grain: 0.05 },
    [R.belt]: { lit: "#4a4458", shade: "#120f18", cut: 0.5, tone: lin(450, 0, 630, 0, 0.7, 0.3), grain: 0.05 },
    [R.glove]: { lit: "#3a3f50", shade: "#0b0c12", cut: 0.5, tone: flat(0.55), grain: 0.05 },
  },
  paint: (g, Rr) => {
    g.fillStyle = Rr(R.mist); g.fillRect(0, 0, W, H);
    g.fillStyle = Rr(R.rock); ROCKS.forEach((r) => fillP(g, r));
    g.fillStyle = Rr(R.ground); fillP(g, GROUND);
    g.fillStyle = Rr(R.tendril); TENDRILS.forEach((t) => fillP(g, t)); THORNS.forEach((t) => fillP(g, t));
    g.fillStyle = Rr(R.tails); fillP(g, TAILS);
    g.fillStyle = Rr(R.legs); fillP(g, LEG_L); fillP(g, LEG_R);
    g.fillStyle = Rr(R.boots); fillP(g, BOOT_L); fillP(g, BOOT_R);
    g.fillStyle = Rr(R.hair); fillP(g, HAIR_BACK);
    g.fillStyle = Rr(R.skin); fillP(g, CHEST); fillP(g, NECK);
    g.fillStyle = Rr(R.belt); fillP(g, BELT);
    g.fillStyle = Rr(R.coat); fillP(g, COAT_L); fillP(g, COAT_R);
    g.fillStyle = Rr(R.collar); fillP(g, COLLAR);
    g.fillStyle = Rr(R.skin); fillP(g, NECK); fillP(g, FACE);
    g.fillStyle = Rr(R.crown); PRONGS.forEach((p) => fillP(g, p));
    g.fillStyle = Rr(R.hair); fillP(g, BANGS); fillP(g, LOCK_L); fillP(g, LOCK_R);
    g.fillStyle = Rr(R.armour); fillP(g, ARM_R); SPIKES.forEach((s) => fillP(g, s)); CLAWS.forEach((c) => fillP(g, c));
    g.fillStyle = Rr(R.coat); fillP(g, ARM_L);
    g.fillStyle = Rr(R.blade); fillP(g, BLADE);
    g.fillStyle = Rr(R.guard); fillP(g, GUARD); fillP(g, POMMEL);
    g.fillStyle = Rr(R.belt); fillP(g, GRIP);
    g.fillStyle = Rr(R.glove); g.beginPath(); g.ellipse(HAND_L[0], HAND_L[1], 36, 30, -0.5, 0, TAU); g.fill();
  },
};

// ---------------------------------------------------------------- shared marks after any hand's pass
export const drawDetails = (c: Ctx, ink: string, pale: string, silver: string) => {
  c.lineCap = "round"; c.lineJoin = "round";
  // FACE · big chibi eyes, half-lidded and sly: a heavy upper lash line flicked up at the outer corner
  [EYE_L, EYE_R].forEach(([x, y], i) => {
    const o = i ? 1 : -1, ex = (dx: number) => x + dx * o;
    c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(ex(-34), y + 4); c.quadraticCurveTo(ex(0), y - 18, ex(38), y - 6); c.quadraticCurveTo(ex(30), y + 30, ex(0), y + 32); c.quadraticCurveTo(ex(-28), y + 28, ex(-34), y + 4); c.fill();
    c.fillStyle = "#0e3b35"; c.beginPath(); c.ellipse(ex(4), y + 10, 22, 24, 0, 0, TAU); c.fill(); // the iris (the glow lights it later)
    c.fillStyle = "#29d9a6"; c.beginPath(); c.ellipse(ex(4), y + 13, 17, 18, 0, 0, TAU); c.fill();
    c.fillStyle = "#06221e"; c.beginPath(); c.ellipse(ex(4), y + 10, 6, 11, 0, 0, TAU); c.fill(); // a slit pupil
    c.fillStyle = "rgba(160,150,170,0.55)"; c.beginPath(); c.moveTo(ex(-36), y + 2); c.quadraticCurveTo(ex(0), y - 20, ex(40), y - 8); c.quadraticCurveTo(ex(4), y + 2, ex(-36), y + 2); c.fill(); // the heavy lid's shadow
    c.strokeStyle = ink; c.lineWidth = 8; c.beginPath(); c.moveTo(ex(-38), y + 4); c.quadraticCurveTo(ex(0), y - 20, ex(40), y - 8); c.lineTo(ex(52), y - 18); c.stroke();
    c.lineWidth = 3; c.beginPath(); c.moveTo(ex(-26), y + 28); c.quadraticCurveTo(ex(4), y + 36, ex(28), y + 24); c.stroke();
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(ex(-6), y + 2, 6, 5, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(ex(12), y + 20, 3, 0, TAU); c.fill();
    // brows: thin, the outer ends cocked up (sly), half hidden by the fringe
    c.lineWidth = 5; c.beginPath(); c.moveTo(ex(-30), y - 30); c.quadraticCurveTo(ex(6), y - 42, ex(40), y - 46); c.stroke();
  });
  c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.moveTo(546, 920); c.lineTo(540, 934); c.lineTo(548, 936); c.stroke(); // a small nose
  c.lineWidth = 4; c.beginPath(); c.moveTo(516, 972); c.quadraticCurveTo(540, 980, 566, 966); c.lineTo(574, 960); c.stroke(); // a lopsided smirk
  // the gloved hand on the grip: four fingers wrapped round it, the thumb over the top
  { const [hx, hy] = HAND_L; c.strokeStyle = "#5a6276"; c.lineWidth = 2.5; for (let i = -1; i <= 1; i++) line(c, [[hx - 30, hy + i * 14 - 4], [hx - 4, hy + i * 14 - 10], [hx + 26, hy + i * 14 - 2]]); c.lineWidth = 3; line(c, [[hx + 6, hy - 26], [hx + 30, hy - 14], [hx + 34, hy + 4]]); void pale; }
  // HAIR · strands following each lock
  c.strokeStyle = "rgba(120,135,155,0.7)"; c.lineWidth = 2.5;
  [[[420, 650], [430, 720], [412, 800]], [[480, 626], [496, 700], [478, 800]], [[560, 618], [580, 690], [556, 820]], [[620, 630], [640, 700], [624, 806]], [[680, 650], [700, 720], [700, 796]], [[330, 720], [310, 860], [326, 1040]], [[760, 720], [780, 860], [762, 1050]], [[370, 800], [360, 900], [356, 980]], [[720, 800], [736, 880], [734, 960]]].forEach((s) => line(c, s as P[]));
  // BODY · collarbones, sternum, abs: a few marks, chibi-simple
  c.strokeStyle = "rgba(120,100,110,0.8)"; c.lineWidth = 3;
  line(c, [[500, 1100], [522, 1108], [536, 1104]]); line(c, [[580, 1100], [558, 1108], [544, 1104]]);
  line(c, [[540, 1130], [540, 1270]]); line(c, [[520, 1190], [536, 1196]]); line(c, [[560, 1190], [544, 1196]]); line(c, [[524, 1230], [536, 1234]]); line(c, [[556, 1230], [544, 1234]]);
  // coat: lapel edge, seams; collar spikes' ridges; belt studs and its spikes
  c.strokeStyle = silver; c.lineWidth = 3.5; line(c, [[478, 1082], [508, 1190], [488, 1290], [462, 1440], [432, 1598]]); line(c, mir([[478, 1082], [508, 1190], [488, 1290], [462, 1440], [432, 1598]]));
  c.strokeStyle = ink; c.lineWidth = 2.5; line(c, [[424, 932], [432, 1010]]); line(c, [[656, 932], [648, 1010]]); line(c, [[380, 1300], [360, 1540]]); line(c, mir([[380, 1300], [360, 1540]]));
  c.fillStyle = silver; for (let x = 470; x <= 610; x += 28) { c.beginPath(); c.moveTo(x - 6, 1290); c.lineTo(x, 1272); c.lineTo(x + 6, 1290); c.fill(); }
  // trousers: a fold at each knee; boots: the cuff
  line(c, [[480, 1470], [500, 1478]]); line(c, [[600, 1470], [580, 1478]]); c.lineWidth = 3; line(c, [[464, 1652], [532, 1652]]); line(c, [[548, 1652], [616, 1652]]);
  // thorny armour: plate edges and thorns on the bent arm
  c.strokeStyle = "#5a6276"; c.lineWidth = 2.5; line(c, [[700, 1150], [740, 1160]]); line(c, [[712, 1210], [756, 1220]]); line(c, [[722, 1270], [768, 1282]]);
  // the blade's engraving: a rune run along its core, the guard's curls
  c.strokeStyle = "rgba(10,70,55,0.7)"; c.lineWidth = 3; line(c, CORE.slice(0, 2));
  for (let s = 60; s < BL - 80; s += 70) { const p = at(s, 0), q = at(s + 22, 14), r = at(s + 40, -10); line(c, [p, q, r]); }
  c.lineWidth = 2.5; c.strokeStyle = "rgba(10,70,55,0.6)"; line(c, [at(-8, -150), at(-30, -110), at(-8, -60)]); line(c, [at(-8, 150), at(-30, 110), at(-8, 60)]);
};
export const drawGlow = (c: Ctx, k = 1) => {
  c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  const halo = (x: number, y: number, r: number, a: number) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(70,255,190,${a})`); g.addColorStop(1, "rgba(70,255,190,0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  [EYE_L, EYE_R].forEach(([x, y], i) => halo(x + (i ? 4 : -4), y + 12, 30, 0.45 * k));
  PRONGS.forEach((p) => halo(p[2][0], p[2][1] + 30, 50, 0.35 * k)); halo(540, 560, 160, 0.16 * k);
  // the blade: an aura along its length, brightest by the guard
  for (let s = -20; s < BL; s += 46) { const p = at(s, 0); halo(p[0], p[1], 110 - s * 0.06, (0.2 - s * 0.0002) * k); }
  c.strokeStyle = `rgba(200,255,235,${0.75 * k})`; c.lineWidth = 3; line(c, [at(30, -30), at(BL - 40, -10)]);
  // green light on the gauntlet's cracks and claws
  c.strokeStyle = `rgba(70,240,180,${0.6 * k})`; c.lineWidth = 2.5; line(c, [[712, 1130], [726, 1170], [720, 1200]]); line(c, [[740, 1240], [752, 1290], [746, 1320]]);
  // motes of mist drifting up
  const r = rng(31); for (let i = 0; i < 60; i++) { const x = r() * W, y = 400 + r() * 1400, s = 2 + r() * 6; c.fillStyle = `rgba(80,255,200,${(0.15 + r() * 0.5) * k})`; c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s, y); c.lineTo(x, y + s * 2); c.lineTo(x - s, y); c.closePath(); c.fill(); }
  // a soft shadow pool under him on the ground (drawn as darkening, so not additive)
  c.restore();
  c.save(); c.fillStyle = "rgba(5,8,12,0.35)"; c.beginPath(); c.ellipse(540, 1724, 200, 22, 0, 0, TAU); c.fill(); c.restore();
};
