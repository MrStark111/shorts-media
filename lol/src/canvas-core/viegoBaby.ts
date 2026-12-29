// VIEGO · "baby" chibi boards (LoL lore series, opening). Two states of one character on ONE pose,
// so the film can turn the living king into the Ruined King:
//   "alive"  the king of Camavor before the Ruination (reference: the user's skin art, 2026-12-29):
//            wavy chestnut hair, a gold crown of points, blue eyes, an easy smile; a blue coat with
//            gold trim and gold chevrons, a mustard shirt, a blue gem in a gold setting at the chest,
//            a dark plate pauldron edged in gold, tan breeches, dark boots;
//   "ruined" the base splash and the throne art: white tousled hair, a crown of thin glowing teal
//            prongs, glowing teal eyes, half-lidded and sly; open black coat with a spiked collar, bare
//            chest, spiked belt, black thorny armour and a clawed gauntlet, black tendrils, green mist.
// The Blade of the Ruined King (reference: the user's sword art): a T pommel with curled ends, a long
// grip, a wide crossguard whose wings flare down like axe blades, a smaller second guard with curls,
// a long straight blade with a fuller. Silver and gold while he lives; glowing teal once ruined.
// STYLE: "chibi like Superior Iron Man" (user) = the Skottie Young "baby" variant covers: a huge
// round head about half the figure, a stubby body, tiny limbs, enormous shiny eyes, an oversized prop.
// POSE: standing, frontal, the sword planted point-down at his left (viewer's right), his left hand
// up on the grip; the other hand on his hip (alive) or hanging, clawed (ruined).
import type { Ctx, P } from "./core";
import { rng } from "./core";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum } from "./scratchKit";

export type Variant = "alive" | "ruined";
export const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
export const mir = (pts: P[], cx = 520): P[] => pts.map(([x, y]) => [2 * cx - x, y] as P);
export const line = (c: Ctx, pts: P[]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
export const band = (pts: P[], w0: number, w1: number): P[] => { const L: P[] = [], R: P[] = [], n = pts.length; pts.forEach((p, i) => { const q = pts[Math.min(n - 1, i + 1)], o = pts[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * (i / (n - 1))) / 2; L.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]); R.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]); }); return [...L, ...R.reverse()]; };
export const curve = (a: P, b: P, c2: P, d: P, n = 16): P[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c2[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c2[1] + t * t * t * d[1]] as P; });
export const ell = (cx: number, cy: number, rx: number, ry: number, n = 48, squash = 0): P[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU, s = Math.sin(a); return [cx + Math.cos(a) * rx * (s > 0 ? 1 - squash * s * s : 1), cy + s * ry] as P; });

// ---------------------------------------------------------------- the head: half the figure
export const HC: P = [520, 850];
export const FACE: P[] = ell(520, 860, 218, 196, 64, 0.12); // round, the cheeks full, a small soft chin
export const EAR_L: P[] = ell(300, 880, 30, 40, 20), EAR_R: P[] = ell(740, 880, 30, 40, 20);
export const EYE_L: P = [432, 886], EYE_R: P = [608, 886];
// hair masses per variant
export const tufts = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number, n: number, seed: number, sw = 0.06): P[] => { const r = rng(seed), out: P[] = []; for (let i = 0; i <= n; i++) { const a = a0 + (i / n) * (a1 - a0), rr = i % 2 ? r0 + r() * 12 : r1 + r() * 22; out.push([cx + Math.cos(a + (i % 2 ? 0 : sw)) * rr, cy + Math.sin(a + (i % 2 ? 0 : sw)) * rr * 0.94]); } return out; };
export const HAIR_BACK_RUINED: P[] = [[270, 1050], [262, 930], [272, 820], ...tufts(520, 840, 268, 318, Math.PI * 1.06, Math.PI * 1.94, 14, 21), [772, 820], [782, 930], [774, 1050], [752, 1130], [730, 1060], [706, 1140], [682, 1066], [360, 1066], [334, 1140], [310, 1060], [288, 1130]];
export const BANGS_RUINED: P[] = [[296, 860], [300, 740], [360, 660], [520, 624], [680, 660], [744, 740], [748, 860], [712, 820], [684, 742], [640, 830], [604, 752], [556, 846], [520, 760], [474, 836], [438, 752], [394, 830], [356, 752], [326, 840]];
// wavy chestnut hair: soft scallops, curls falling over the ears to the jaw
export const scallop = (pts: P[], depth: number): P[] => { const out: P[] = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; out.push(a, [mx + (dy / l) * depth, my - (dx / l) * depth]); } out.push(pts[pts.length - 1]); return out; };
export const HAIR_BACK_ALIVE: P[] = scallop([[276, 1040], [262, 930], [270, 800], [320, 690], [420, 616], [520, 596], [620, 616], [720, 690], [770, 800], [778, 930], [764, 1040], [720, 1090], [680, 1030], [360, 1030], [320, 1090], [276, 1040]], 18);
export const BANGS_ALIVE: P[] = scallop([[300, 880], [302, 760], [350, 676], [450, 636], [560, 632], [670, 668], [740, 750], [744, 880], [716, 830], [700, 760], [660, 800], [632, 730], [588, 776], [548, 716], [500, 772], [448, 722], [410, 790], [372, 742], [342, 830], [300, 880]], 12);
// crowns
export const PRONGS: P[][] = [[400, 560, 12], [460, 510, 14], [520, 462, 17], [580, 510, 14], [640, 560, 12]].map(([x, y, w]) => { const base: P = [520 + (x - 520) * 0.8, 650 - Math.abs(x - 520) * 0.25], mid: P = [(base[0] + x) / 2 + (x - 520) * 0.08, (base[1] + y) / 2]; return [[base[0] - w, base[1]], [mid[0] - w * 0.5, mid[1]], [x, y], [mid[0] + w * 0.5, mid[1]], [base[0] + w, base[1]]] as P[]; });
export const GOLD_CROWN: P[] = [[388, 664], [400, 600], [424, 640], [452, 566], [482, 630], [520, 520], [558, 630], [588, 566], [616, 640], [640, 600], [652, 664], [600, 652], [520, 646], [440, 652]];

// ---------------------------------------------------------------- the stubby body
export const TORSO: P[] = [[388, 1060], [652, 1060], [690, 1160], [700, 1330], [680, 1470], [360, 1470], [340, 1330], [350, 1160]];
export const COAT_L: P[] = [[380, 1060], [500, 1060], [512, 1150], [500, 1300], [480, 1560], [338, 1530], [334, 1330], [346, 1160]];
export const COAT_R: P[] = mir(COAT_L);
export const CHEST: P[] = [[490, 1056], [550, 1056], [538, 1170], [526, 1290], [514, 1290], [502, 1170]].map(([x, y]) => [x, y] as P);
export const SHIRT: P[] = [[478, 1056], [562, 1056], [560, 1300], [480, 1300]];
export const BELT: P[] = [[372, 1300], [668, 1300], [672, 1346], [368, 1346]];
export const LEG_L: P[] = [[408, 1440], [512, 1440], [506, 1640], [416, 1640]];
export const LEG_R: P[] = mir(LEG_L);
export const BOOT_L: P[] = [[402, 1610], [510, 1610], [516, 1716], [372, 1720], [376, 1676], [400, 1660]];
export const BOOT_R: P[] = mir(BOOT_L);
export const COLLAR: P[] = [[356, 1090], [330, 980], [384, 1020], [394, 950], [446, 1036], [520, 1064], [594, 1036], [646, 950], [656, 1020], [710, 980], [684, 1090]];
export const TAILS: P[] = [[350, 1200], [690, 1200], [750, 1500], [790, 1660], [736, 1620], [712, 1700], [664, 1610], [560, 1600], [380, 1610], [330, 1700], [304, 1620], [250, 1660], [290, 1500]];
// arms: his right (viewer's left) on the hip / hanging; his left (viewer's right) up on the grip
export const ARM_L_HIP: P[] = [[352, 1080], [392, 1110], [370, 1220], [400, 1300], [356, 1320], [312, 1240], [318, 1140]];
export const ARM_L_HANG: P[] = [[352, 1080], [392, 1112], [384, 1260], [376, 1340], [324, 1346], [316, 1250], [322, 1140]];
export const ARM_R: P[] = [[650, 1080], [700, 1090], [748, 1010], [784, 900], [830, 914], [800, 1030], [740, 1140], [680, 1160]];
export const HAND_R: P = [810, 886], HAND_L_HIP: P = [386, 1300], HAND_L_HANG: P = [350, 1350];
export const CLAWS: P[][] = [[326, 1340], [342, 1350], [358, 1354], [374, 1346]].map(([x, y], i) => band(curve([x, y], [x + 2 + i, y + 24], [x + 6 + i * 2, y + 44], [x - 4 + i * 4, y + 70], 8), 12, 1));
export const SPIKES: P[][] = [band(curve([352, 1090], [334, 1060], [312, 1040], [282, 1010], 6), 24, 1), band(curve([330, 1130], [304, 1116], [278, 1108], [250, 1104], 6), 20, 1), band(curve([322, 1200], [298, 1198], [276, 1200], [254, 1210], 6), 14, 1)];
export const PAULD: P[] = [[300, 1150], [318, 1076], [372, 1046], [440, 1056], [452, 1110], [420, 1160], [352, 1186]];
export const BROOCH: P[] = [[502, 1110], [538, 1110], [552, 1140], [520, 1176], [488, 1140]];

// ---------------------------------------------------------------- the Blade, vertical, point down, taller than he is
export const SX = 816;
export const sym = (half: P[]): P[] => [...half, ...half.slice().reverse().map(([x, y]) => [2 * SX - x, y] as P)];
export const POMMEL: P[] = sym([[SX, 660], [SX - 30, 668], [SX - 62, 650], [SX - 70, 676], [SX - 40, 700], [SX - 16, 700]]);
export const GRIP: P[] = [[SX - 15, 698], [SX + 15, 698], [SX + 16, 1000], [SX - 16, 1000]];
export const GUARD: P[] = sym([[SX, 996], [SX - 40, 1000], [SX - 96, 990], [SX - 140, 968], [SX - 166, 1000], [SX - 150, 1060], [SX - 120, 1100], [SX - 110, 1058], [SX - 70, 1040], [SX - 30, 1046], [SX - 26, 1070]]);
export const GUARD2: P[] = sym([[SX, 1068], [SX - 28, 1074], [SX - 70, 1092], [SX - 82, 1120], [SX - 60, 1116], [SX - 40, 1104], [SX - 30, 1132]]);
export const BLADE: P[] = sym([[SX, 1126], [SX - 40, 1132], [SX - 42, 1620], [SX - 30, 1700], [SX, 1770]]);
export const FULLER: P[] = [[SX - 8, 1150], [SX + 8, 1150], [SX + 8, 1640], [SX, 1670], [SX - 8, 1640]];

// ---------------------------------------------------------------- worlds
export const TENDRILS: P[][] = [band(curve([380, 1320], [260, 1300], [140, 1180], [120, 1010], 20), 44, 2), band(curve([680, 1360], [900, 1380], [980, 1240], [1000, 1080], 20), 40, 2), band(curve([700, 1560], [860, 1600], [950, 1680], [1040, 1620], 20), 36, 2), band(curve([360, 1560], [280, 1640], [220, 1600], [170, 1660], 20), 30, 2)];
export const THORNS: P[][] = [[140, 1180, -1], [200, 1270, 1], [900, 1380, 1], [975, 1250, -1], [880, 1610, 1], [960, 1660, -1]].map(([x, y, s]) => [[x - 10, y], [x + s * 24, y - 30], [x + 10, y]] as P[]);
export const shard = (cx: number, cy: number, r0: number, seed: number): P[] => { const r = rng(seed), n = 9; return Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU + r() * 0.3, rr = r0 * (i % 2 ? 0.55 + r() * 0.25 : 0.9 + r() * 0.35); return [cx + Math.cos(a) * rr * 1.2, cy + Math.sin(a) * rr * 0.8] as P; }); };
export const ROCKS: P[][] = [shard(110, 520, 80, 1), shard(990, 470, 70, 2), shard(150, 760, 30, 3), shard(1000, 760, 30, 4), shard(90, 1390, 36, 5)];
export const GROUND: P[] = [[0, 1700], [180, 1684], [360, 1716], [540, 1704], [740, 1716], [900, 1692], [1080, 1704], [1080, 1920], [0, 1920]];
// the palace: a tall arched window full of evening light behind him, a floor of polished stone
export const WINDOW: P[] = (() => { const pts: P[] = [[250, 1500], [250, 700]]; for (let i = 0; i <= 20; i++) { const a = Math.PI + (i / 20) * Math.PI; pts.push([520 + Math.cos(a) * 270, 700 + Math.sin(a) * 300]); } pts.push([790, 700], [790, 1500]); return pts; })();
export const FLOOR: P[] = [[0, 1600], [1080, 1600], [1080, 1920], [0, 1920]];

export const R = { bg: 1, rock: 2, ground: 3, tendril: 4, tails: 5, coat: 6, collar: 7, skin: 8, hair: 9, legs: 10, boots: 11, armour: 12, crown: 13, blade: 14, guard: 15, belt: 16, glove: 17, shirt: 18, gem: 19, window: 20, trim: 21 } as const;

const hilt = (alive: boolean) => alive ? { lit: "#f7dc8a", shade: "#8a6420" } : { lit: "#7dffd6", shade: "#147a60" };
export const specFor = (v: Variant): Spec => {
  const alive = v === "alive";
  const regs: Spec["regs"] = alive ? {
    [R.bg]: { lit: "#f2b98e", shade: "#6b3f52", cut: 0.4, tone: sum(rad(520, 760, 820, 0.95, 0.15)), grain: 0.14 },
    [R.window]: { lit: "#fff1c8", shade: "#f0a970", cut: 0.4, tone: rad(520, 700, 420, 0.95, 0.4), grain: 0.08 },
    [R.ground]: { lit: "#c98f6e", shade: "#5a3640", cut: 0.45, tone: lin(0, 1600, 0, 1920, 0.8, 0.5), flow: 0.02, grain: 0.03 },
    [R.coat]: { lit: "#5f86c2", shade: "#22325a", cut: 0.48, tone: lin(330, 1060, 720, 1500, 0.82, 0.25), flow: Math.PI / 2, grain: 0.05 },
    [R.shirt]: { lit: "#e8c766", shade: "#8e6a2a", cut: 0.45, tone: flat(0.62), grain: 0.05 },
    [R.skin]: { lit: "#f4c9a6", shade: "#b47a66", cut: 0.45, tone: rad(440, 800, 380, 0.96, 0.4, 1.25), flow: 0.2, grain: 0.04 },
    [R.hair]: { lit: "#a86a3a", shade: "#4a2614", cut: 0.46, tone: lin(300, 600, 760, 1000, 0.85, 0.3), flow: Math.PI / 2, grain: 0.06 },
    [R.legs]: { lit: "#c8a476", shade: "#6a4c2e", cut: 0.5, tone: lin(400, 0, 640, 0, 0.75, 0.3), flow: Math.PI / 2, grain: 0.05 },
    [R.boots]: { lit: "#3f3a4c", shade: "#141018", cut: 0.5, tone: lin(370, 0, 680, 0, 0.7, 0.3), grain: 0.05 },
    [R.armour]: { lit: "#46506e", shade: "#12141e", cut: 0.5, tone: lin(300, 1050, 450, 1180, 0.8, 0.3), grain: 0.05 },
    [R.crown]: { lit: "#ffe08a", shade: "#a8761e", cut: 0.5, tone: lin(390, 0, 650, 0, 0.85, 0.35), grain: 0.04 },
    [R.blade]: { lit: "#eef3f6", shade: "#8592a0", cut: 0.5, tone: (x) => (x < SX ? 0.85 : 0.3), flow: Math.PI / 2, grain: 0.04 },
    [R.guard]: hilt(true) as Spec["regs"][number] & { tone: (x: number, y: number) => number },
    [R.belt]: { lit: "#7a5236", shade: "#2e1c12", cut: 0.5, tone: lin(370, 0, 670, 0, 0.7, 0.3), grain: 0.05 },
    [R.glove]: { lit: "#f4c9a6", shade: "#b47a66", cut: 0.45, tone: flat(0.7), grain: 0.04 },
    [R.gem]: { lit: "#8fc8ff", shade: "#1c4c9a", cut: 0.5, tone: lin(490, 1110, 550, 1170, 0.9, 0.2), grain: 0.02 },
  } : {
    [R.bg]: { lit: "#6f8fa0", shade: "#1a2531", cut: 0.4, tone: sum(rad(400, 700, 900, 0.85, 0.2), lin(0, 1300, 0, 1800, 0, -0.1)), grain: 0.18 },
    [R.rock]: { lit: "#8496a6", shade: "#2a3542", cut: 0.5, tone: lin(0, 400, 200, 700, 0.7, 0.3), flow: -0.5, grain: 0.12 },
    [R.ground]: { lit: "#56677a", shade: "#1a222c", cut: 0.45, tone: lin(0, 1700, 0, 1920, 0.7, 0.5), flow: 0.05, grain: 0.03 },
    [R.tendril]: { lit: "#2b2f3c", shade: "#08090d", cut: 0.6, tone: flat(0.35), grain: 0.1 },
    [R.tails]: { lit: "#2c3242", shade: "#0b0d14", cut: 0.5, tone: lin(300, 0, 800, 0, 0.55, 0.25), flow: Math.PI / 2, grain: 0.06 },
    [R.coat]: { lit: "#363d50", shade: "#0e1018", cut: 0.5, tone: lin(330, 1060, 720, 1500, 0.72, 0.22), flow: Math.PI / 2, grain: 0.05 },
    [R.collar]: { lit: "#3b4256", shade: "#0e1018", cut: 0.5, tone: lin(330, 0, 710, 0, 0.7, 0.3), flow: -Math.PI / 2, grain: 0.05 },
    [R.skin]: { lit: "#f1e4de", shade: "#a8959c", cut: 0.45, tone: rad(440, 800, 380, 0.95, 0.4, 1.25), flow: 0.2, grain: 0.04 },
    [R.hair]: { lit: "#f4f7f8", shade: "#9fadbd", cut: 0.46, tone: lin(300, 600, 760, 1000, 0.92, 0.36), flow: Math.PI / 2, grain: 0.06 },
    [R.legs]: { lit: "#2c3142", shade: "#0b0d14", cut: 0.5, tone: lin(400, 0, 640, 0, 0.65, 0.3), flow: Math.PI / 2, grain: 0.05 },
    [R.boots]: { lit: "#3a3f50", shade: "#0b0c12", cut: 0.5, tone: lin(370, 0, 680, 0, 0.66, 0.3), grain: 0.05 },
    [R.armour]: { lit: "#2f3444", shade: "#07080c", cut: 0.55, tone: lin(250, 1050, 400, 1350, 0.66, 0.3), flow: Math.PI / 2, grain: 0.06 },
    [R.crown]: { lit: "#d4fff1", shade: "#35e8b0", cut: 0.5, tone: lin(0, 460, 0, 650, 0.9, 0.3), flow: Math.PI / 2, grain: 0.04 },
    [R.blade]: { lit: "#9bffe0", shade: "#20b48c", cut: 0.5, tone: (x) => (x < SX ? 0.8 : 0.35), flow: Math.PI / 2, grain: 0.04 },
    [R.guard]: hilt(false) as Spec["regs"][number] & { tone: (x: number, y: number) => number },
    [R.belt]: { lit: "#4a4458", shade: "#120f18", cut: 0.5, tone: lin(370, 0, 670, 0, 0.7, 0.3), grain: 0.05 },
    [R.glove]: { lit: "#3a3f50", shade: "#0b0c12", cut: 0.5, tone: flat(0.55), grain: 0.05 },
  };
  regs[R.guard] = { ...hilt(alive), cut: 0.5, tone: (x, y) => 0.85 - 0.5 * Math.min(1, Math.hypot(x - SX + 30, y - 990) / 200), grain: 0.04 };
  if (alive) regs[R.trim] = { lit: "#ffd877", shade: "#9a6c1c", cut: 0.5, tone: lin(300, 1000, 760, 1500, 0.85, 0.35), grain: 0.03 };
  return {
    key: `viego:baby:${v}`, seed: alive ? 7 : 5, focus: EYE_L, regs,
    paint: (g, Rr) => {
      g.fillStyle = Rr(R.bg); g.fillRect(0, 0, W, H);
      if (alive) { g.fillStyle = Rr(R.window); fillP(g, WINDOW); g.fillStyle = Rr(R.ground); fillP(g, FLOOR); }
      else { g.fillStyle = Rr(R.rock); ROCKS.forEach((r) => fillP(g, r)); g.fillStyle = Rr(R.ground); fillP(g, GROUND); g.fillStyle = Rr(R.tendril); TENDRILS.forEach((t) => fillP(g, t)); THORNS.forEach((t) => fillP(g, t)); g.fillStyle = Rr(R.tails); fillP(g, TAILS); }
      // the blade stands behind his raised hand but in front of the body
      g.fillStyle = Rr(R.legs); fillP(g, LEG_L); fillP(g, LEG_R);
      g.fillStyle = Rr(R.boots); fillP(g, BOOT_L); fillP(g, BOOT_R);
      g.fillStyle = Rr(R.hair); fillP(g, alive ? HAIR_BACK_ALIVE : HAIR_BACK_RUINED);
      if (alive) { g.fillStyle = Rr(R.shirt); fillP(g, SHIRT); } else { g.fillStyle = Rr(R.skin); fillP(g, CHEST); }
      g.fillStyle = Rr(R.belt); fillP(g, BELT);
      g.fillStyle = Rr(R.coat); fillP(g, COAT_L); fillP(g, COAT_R);
      if (alive) { g.fillStyle = Rr(R.trim); [COAT_L, COAT_R].forEach((cl, i) => { const edge = i ? cl.slice(1, 5) : cl.slice(1, 5); fillP(g, band(edge, 16, 16)); }); fillP(g, band([[338, 1530], [480, 1560]], 14, 14)); fillP(g, band(mir([[338, 1530], [480, 1560]]), 14, 14)); }
      else { g.fillStyle = Rr(R.collar); fillP(g, COLLAR); }
      g.fillStyle = Rr(R.skin); fillP(g, EAR_L); fillP(g, EAR_R); fillP(g, FACE);
      g.fillStyle = Rr(R.hair); fillP(g, alive ? BANGS_ALIVE : BANGS_RUINED);
      g.fillStyle = Rr(R.crown); if (alive) fillP(g, GOLD_CROWN); else PRONGS.forEach((p) => fillP(g, p));
      if (alive) { g.fillStyle = Rr(R.coat); fillP(g, ARM_L_HANG); g.fillStyle = Rr(R.armour); fillP(g, PAULD); g.fillStyle = Rr(R.trim); fillP(g, band(PAULD.slice(0, 5), 12, 12)); g.fillStyle = Rr(R.trim); fillP(g, ell(520, 1142, 44, 46, 24)); g.fillStyle = Rr(R.gem); fillP(g, BROOCH); g.fillStyle = Rr(R.trim); fillP(g, band([[322, 1310], [378, 1314]], 18, 18)); g.fillStyle = Rr(R.glove); fillP(g, ell(HAND_L_HANG[0], HAND_L_HANG[1] - 6, 30, 28, 20)); }
      else { g.fillStyle = Rr(R.armour); fillP(g, ARM_L_HANG); SPIKES.forEach((s) => fillP(g, s)); CLAWS.forEach((c) => fillP(g, c)); }
      g.fillStyle = Rr(R.blade); fillP(g, BLADE);
      g.fillStyle = Rr(R.guard); fillP(g, GUARD); fillP(g, GUARD2); fillP(g, POMMEL);
      g.fillStyle = Rr(R.belt); fillP(g, GRIP);
      g.fillStyle = Rr(R.coat); fillP(g, ARM_R);
      g.fillStyle = Rr(R.glove); fillP(g, ell(HAND_R[0], HAND_R[1], 32, 30, 20));
    },
  };
};
export const NO_LINE = new Set<number>([R.bg]);

// ---------------------------------------------------------------- shared marks
export const drawDetails = (v: Variant) => (c: Ctx, ink: string) => {
  const alive = v === "alive"; c.lineCap = "round"; c.lineJoin = "round";
  // EYES · huge and shiny: a big iris, a pupil, two highlights; the upper lash line heavy
  [EYE_L, EYE_R].forEach(([x, y], i) => {
    const o = i ? 1 : -1, ex = (dx: number) => x + dx * o, lid = alive ? 0 : 26; // ruined: half-lidded
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(x, y + 10, 50, 58, 0, 0, TAU); c.fill();
    c.fillStyle = alive ? "#1d4f9e" : "#0e3b35"; c.beginPath(); c.ellipse(ex(6), y + 18, 38, 44, 0, 0, TAU); c.fill();
    c.fillStyle = alive ? "#5aa0ec" : "#2ee0ac"; c.beginPath(); c.ellipse(ex(6), y + 24, 30, 34, 0, 0, TAU); c.fill();
    c.fillStyle = alive ? "#0c1830" : "#06221e"; c.beginPath(); if (alive) c.ellipse(ex(6), y + 18, 16, 18, 0, 0, TAU); else c.ellipse(ex(6), y + 18, 7, 20, 0, 0, TAU); c.fill();
    if (lid) { c.fillStyle = alive ? "#f4c9a6" : "#e6d8d2"; c.beginPath(); c.moveTo(x - 56, y - 54); c.lineTo(x + 56, y - 54); c.lineTo(x + 56, y - 48 + lid + (o > 0 ? 8 : 0)); c.quadraticCurveTo(x, y - 52 + lid * 1.6, x - 56, y - 48 + lid + (o < 0 ? 8 : 0)); c.closePath(); c.fill(); }
    c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(ex(-10), y - 2 + lid * 0.7, 13, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(ex(20), y + 36, 6, 0, TAU); c.fill();
    c.strokeStyle = ink; c.lineWidth = 9; c.beginPath(); c.moveTo(ex(-52), y - 6 + lid * 0.9); c.quadraticCurveTo(ex(0), y - 52 + lid * 1.4, ex(52), y - 20 + lid * 0.8); c.lineTo(ex(64), y - 34 + lid * 0.8); c.stroke();
    c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y + 10, 50, 58, 0, 0.2, Math.PI - 0.2); c.stroke();
    // brows: alive, lifted and easy; ruined, the outer end cocked up
    c.lineWidth = 7; c.beginPath(); if (alive) { c.moveTo(ex(-40), y - 76); c.quadraticCurveTo(ex(0), y - 96, ex(44), y - 84); } else { c.moveTo(ex(-40), y - 50); c.quadraticCurveTo(ex(4), y - 62, ex(48), y - 80); } c.stroke();
  });
  // nose, mouth, cheeks
  c.strokeStyle = ink; c.lineWidth = 4; line(c, [[526, 960], [518, 976], [530, 978]]);
  if (alive) { c.fillStyle = "#6e2a2a"; c.beginPath(); c.moveTo(474, 1004); c.quadraticCurveTo(520, 1060, 568, 1000); c.quadraticCurveTo(520, 1016, 474, 1004); c.fill(); c.lineWidth = 4.5; c.stroke(); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(486, 1008); c.quadraticCurveTo(520, 1018, 556, 1006); c.lineTo(552, 1016); c.quadraticCurveTo(520, 1024, 490, 1016); c.fill();
    c.fillStyle = "rgba(230,110,110,0.35)"; c.beginPath(); c.ellipse(380, 966, 34, 18, 0, 0, TAU); c.ellipse(660, 966, 34, 18, 0, 0, TAU); c.fill(); }
  else { c.lineWidth = 5; line(c, [[488, 1012], [516, 1022], [548, 1012], [566, 1000]]); }
  // hair strands
  c.strokeStyle = alive ? "rgba(60,30,16,0.6)" : "rgba(120,135,155,0.7)"; c.lineWidth = 3;
  const strands: P[][] = alive ? [[[360, 700], [330, 760], [344, 820]], [[440, 650], [420, 700], [440, 740]], [[600, 650], [626, 700], [610, 750]], [[690, 710], [720, 770], [704, 830]], [[290, 900], [276, 960], [296, 1020]], [[752, 900], [768, 960], [748, 1020]]]
    : [[[380, 690], [396, 760], [376, 820]], [[460, 650], [480, 720], [460, 820]], [[560, 646], [580, 720], [556, 830]], [[640, 670], [664, 740], [646, 810]], [[290, 760], [270, 900], [288, 1080]], [[756, 760], [776, 900], [758, 1090]]];
  strands.forEach((s) => line(c, s));
  if (alive) {
    // gold chevrons down the coat's front, the cuffs; seams; the brooch's facet
    c.strokeStyle = "#b8862c"; c.lineWidth = 4; for (let y = 1180; y < 1520; y += 46) { line(c, [[446, y], [460, y + 14], [474, y]]); line(c, [[566, y], [580, y + 14], [594, y]]); }
    c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 3; line(c, [[506, 1120], [520, 1112], [532, 1124]]);
    c.strokeStyle = ink; c.lineWidth = 3; line(c, [[370, 1420], [360, 1520]]); line(c, mir([[370, 1420], [360, 1520]]));
  } else {
    c.strokeStyle = "rgba(120,100,110,0.8)"; c.lineWidth = 3; line(c, [[520, 1110], [520, 1280]]); line(c, [[500, 1200], [516, 1206]]); line(c, [[540, 1200], [524, 1206]]);
    c.strokeStyle = "#8a93a8"; c.lineWidth = 3.5; line(c, COAT_L.slice(1, 5)); line(c, COAT_R.slice(1, 5));
    c.fillStyle = "#8a93a8"; for (let x = 390; x <= 650; x += 30) { c.beginPath(); c.moveTo(x - 7, 1324); c.lineTo(x, 1302); c.lineTo(x + 7, 1324); c.fill(); }
  }
  // fingers on the grip and the hip hand
  c.strokeStyle = alive ? "#9a5c48" : "#5a6276"; c.lineWidth = 3; const [hx, hy] = HAND_R; for (let i = -1; i <= 1; i++) line(c, [[hx - 28, hy + i * 13], [hx, hy + i * 13 - 4], [hx + 26, hy + i * 13]]);
  // the blade: guard engraving, a diamond at the crossing, the fuller's edge
  c.strokeStyle = alive ? "rgba(120,80,20,0.8)" : "rgba(10,70,55,0.75)"; c.lineWidth = 3;
  line(c, [[SX - 14, 1010], [SX, 990], [SX + 14, 1010], [SX, 1030], [SX - 14, 1010]]); line(c, FULLER.concat([FULLER[0]]));
  line(c, [[SX - 120, 1000], [SX - 70, 1016], [SX - 40, 1010]]); line(c, [[SX + 120, 1000], [SX + 70, 1016], [SX + 40, 1010]]);
};
export const drawGlow = (v: Variant) => (c: Ctx) => {
  const alive = v === "alive";
  c.save(); c.globalCompositeOperation = "lighter";
  const halo = (x: number, y: number, r: number, a: number, col: string) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  if (alive) {
    // warm sun through the window, sparkles on the gold
    halo(520, 640, 420, 0.22, "255,220,170"); [[520, 530], [452, 572], [588, 572], [SX, 1000], [520, 1142]].forEach(([x, y]) => halo(x, y, 36, 0.4, "255,240,200"));
    const r = rng(41); for (let i = 0; i < 40; i++) { const x = r() * W, y = 300 + r() * 1300, s = 2 + r() * 5; c.fillStyle = `rgba(255,235,200,${0.2 + r() * 0.5})`; c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
  } else {
    [EYE_L, EYE_R].forEach(([x, y]) => halo(x + 6, y + 18, 40, 0.5, "70,255,190"));
    halo(520, 560, 170, 0.18, "70,255,190");
    for (let y = 1000; y < 1760; y += 50) halo(SX, y, 100, 0.13, "70,255,190");
    c.strokeStyle = "rgba(200,255,235,0.75)"; c.lineWidth = 3; line(c, [[SX - 28, 1150], [SX - 28, 1620]]);
    const r = rng(31); for (let i = 0; i < 60; i++) { const x = r() * W, y = 400 + r() * 1400, s = 2 + r() * 6; c.fillStyle = `rgba(80,255,200,${0.15 + r() * 0.5})`; c.beginPath(); c.moveTo(x, y - s * 2); c.lineTo(x + s, y); c.lineTo(x, y + s * 2); c.lineTo(x - s, y); c.closePath(); c.fill(); }
  }
  c.restore();
};
