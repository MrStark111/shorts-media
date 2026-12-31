// YASUO KIT · the cast of the Yasuo lore film (LoL lore ep.5), in the series' "baby" chibi cover hand
// (chibiKit.ts frame: face centre (520, 860), feet at y 1716). Canon looks, from the user's art (base and
// skins of Yasuo, the Unforgiven, and of Yone, the Unforgotten):
//   Yasuo: a huge dark brown topknot ponytail sweeping back like a gust, loose strands over the brow,
//          stubble, a thin scar across the nose, a high blue scarf-cowl, a blue tunic over one shoulder
//          leaving the chest bare, layered steel feather-plates on the right shoulder and a steel gauntlet,
//          a braided brown rope belt with hanging tails, wide blue hakama, a katana.
//   Yone:  long black hair to the waist, a red horned azakana mask over the eyes with glowing blue eyes,
//          bare torso, white bandaged arms and a white neck wrap, a red rope belt with a demon-face buckle,
//          dark red-black hakama, two blades: a steel katana and the red-violet spirit blade.
//          Before his death (alive): same hair tied back, his own calm face, no mask, one katana.
import type { Ctx, P } from "./core";
import * as K from "./chibiKit";
import * as B from "./viegoBaby";

const TAU = Math.PI * 2;
const { band, curve, ell, fillP, mir, line, scallop } = K;
type R = K.R;

// ---------------------------------------------------------------- shared: katana
export const katanaShape = (h: P, ang: number, len = 560) => {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, at = (s: number, o: number): P => [h[0] + ux * s + nx * o, h[1] + uy * s + ny * o];
  return {
    blade: [at(40, -13), at(len * 0.7, -15), at(len * 0.95, -8), at(len, 8), at(len * 0.7, 13), at(40, 13)] as P[],
    edge: [at(60, 4), at(len * 0.7, 6), at(len * 0.97, 6), at(len * 0.7, 12), at(60, 12)] as P[],
    guard: ell(...at(36, 0), 30, 30, 16) as P[],
    grip: [at(-110, -12), at(30, -12), at(30, 12), at(-110, 12)] as P[],
  };
};
export const spiritBlade = (h: P, ang: number, len = 520) => {
  const ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, at = (s: number, o: number): P => [h[0] + ux * s + nx * o, h[1] + uy * s + ny * o];
  return { blade: [at(40, -18), at(200, -30), at(260, -14), at(380, -34), at(len, 0), at(380, 26), at(200, 24), at(40, 16)] as P[], grip: [at(-100, -12), at(30, -12), at(30, 12), at(-100, 12)] as P[], guard: [at(20, -40), at(50, -30), at(50, 30), at(20, 40)] as P[] };
};

// ---------------------------------------------------------------- Yasuo
export const YAS_PLUME: P[] = scallop([[560, 640], [620, 540], [720, 440], [860, 360], [1000, 330], [960, 400], [1040, 420], [940, 470], [1010, 520], [880, 540], [920, 600], [780, 600], [700, 660]], 12);
export const YAS_KNOT: P[] = ell(590, 610, 46, 40, 16);
export const YAS_HAIR: P[] = [[296, 900], [292, 780], [330, 690], [420, 630], [520, 612], [630, 630], [716, 690], [748, 780], [744, 900], [716, 820], [690, 760], [620, 730], [560, 760], [520, 720], [470, 770], [400, 740], [350, 790], [320, 860]];
export const YAS_STRAND: P[] = band(curve([470, 700], [430, 790], [450, 860], [420, 940], 12), 26, 8);
export const SCARF: P[] = [[296, 1010], [350, 966], [440, 990], [520, 1000], [600, 990], [690, 966], [744, 1010], [770, 1120], [720, 1196], [520, 1220], [330, 1196], [276, 1110]];
export const SCARF_TAIL: P[] = [[300, 1150], [250, 1260], [270, 1380], [230, 1440], [330, 1330], [350, 1200]];
export const TUNIC: P[] = [[330, 1130], [480, 1150], [600, 1300], [668, 1430], [350, 1440], [320, 1300]];
export const ROPE: P[] = band([[340, 1410], [440, 1440], [600, 1440], [700, 1410]], 46, 46);
export const ROPE_TAIL: P[] = band(curve([640, 1440], [700, 1520], [660, 1600], [720, 1680], 12), 28, 22);
export const HAKAMA: P[] = [[340, 1420], [700, 1420], [760, 1560], [790, 1700], [560, 1700], [524, 1560], [500, 1700], [250, 1700], [280, 1560]];
export const SANDAL_L: P[] = ell(410, 1706, 70, 20, 16), SANDAL_R: P[] = mir(SANDAL_L);
export const PLATES: P[][] = [
  [[600, 1040], [690, 990], [780, 1010], [800, 1080], [740, 1110], [650, 1110]],
  [[620, 1090], [720, 1060], [810, 1090], [820, 1160], [750, 1180], [660, 1160]],
  [[640, 1150], [740, 1130], [820, 1170], [810, 1240], [740, 1250], [670, 1220]],
];
export type YasIds = { skin: number; hair: number; scarf: number; tunic: number; steel: number; rope: number; hakama: number; sandal: number; blade: number; grip: number };
export type YasOpts = { armR: K.ArmPose; armL: K.ArmPose; blade?: boolean; bladeAng?: number; bladeLen?: number; hood?: boolean };
export const yasuo = (g: Ctx, R: R, I: YasIds, o: YasOpts) => {
  g.fillStyle = R(I.hair); fillP(g, YAS_PLUME); fillP(g, YAS_KNOT);
  g.fillStyle = R(I.hakama); fillP(g, HAKAMA); g.fillStyle = R(I.sandal); fillP(g, SANDAL_L); fillP(g, SANDAL_R);
  g.fillStyle = R(I.skin); fillP(g, B.TORSO); g.fillStyle = R(I.tunic); fillP(g, TUNIC);
  g.fillStyle = R(I.rope); fillP(g, ROPE); fillP(g, ROPE_TAIL);
  g.fillStyle = R(I.skin); fillP(g, B.EAR_L); fillP(g, mir(B.EAR_L)); fillP(g, B.FACE);
  g.fillStyle = R(I.hair); fillP(g, YAS_HAIR); fillP(g, YAS_STRAND);
  if (o.hood) { g.fillStyle = R(I.scarf); fillP(g, [[270, 1000], [260, 820], [320, 660], [430, 580], [520, 566], [610, 580], [720, 660], [780, 820], [770, 1000], [720, 860], [690, 720], [600, 660], [520, 650], [440, 660], [350, 720], [320, 860]]); }
  g.fillStyle = R(I.scarf); fillP(g, SCARF); fillP(g, SCARF_TAIL);
  // arms: the bare left arm with a bracer, the armoured right arm
  [false, true].forEach((right) => {
    const pose = right ? o.armR : o.armL, [s, e, h] = K.armPts(pose, right);
    g.fillStyle = R(right ? I.tunic : I.skin); fillP(g, K.arm(s, e, h, 58, 46));
    const fe: P = [e[0] + (h[0] - e[0]) * 0.25, e[1] + (h[1] - e[1]) * 0.25];
    g.fillStyle = R(I.steel); fillP(g, band([fe, [h[0] - (h[0] - e[0]) * 0.15, h[1] - (h[1] - e[1]) * 0.15]], right ? 56 : 50, right ? 50 : 46));
  });
  g.fillStyle = R(I.steel); PLATES.forEach((p) => fillP(g, p));
  if (o.blade !== false) { const h = K.armPts(o.armR, true)[2], ks = katanaShape(h, o.bladeAng ?? -1.2, o.bladeLen); g.fillStyle = R(I.grip); fillP(g, ks.grip); g.fillStyle = R(I.blade); fillP(g, ks.blade); g.fillStyle = R(I.steel); fillP(g, ks.guard); }
  [false, true].forEach((right) => { const h = K.armPts(right ? o.armR : o.armL, right)[2]; g.fillStyle = R(right ? I.steel : I.skin); K.hand(g, h, 30); });
};
export const yasuoLines = (c: Ctx, o: YasOpts, f: Partial<K.Face> = {}) => {
  c.lineCap = "round"; c.lineJoin = "round";
  K.face(c, { iris: ["#2a1a10", "#7a5030", "#0a0604"], mood: "fierce", skin: "#e0a878", mouth: "flat", ...f });
  // stubble, the nose scar, hair strands
  c.fillStyle = "rgba(60,36,24,0.45)"; for (let i = 0; i < 70; i++) { const a = Math.PI * (0.15 + 0.7 * ((i * 37) % 100) / 100), r = 170 + ((i * 53) % 30); c.beginPath(); c.arc(520 + Math.cos(a) * r * 0.95, 900 + Math.sin(a) * r * 0.55, 2.4, 0, TAU); c.fill(); }
  c.strokeStyle = "rgba(150,70,50,0.8)"; c.lineWidth = 4; line(c, [[450, 905], [540, 890], [600, 880]]);
  c.strokeStyle = "rgba(20,12,8,0.6)"; c.lineWidth = 4; [[[600, 650], [700, 720]], [[540, 640], [600, 700]], [[700, 460], [900, 400]], [[720, 520], [960, 450]], [[700, 580], [880, 560]]].forEach((p) => line(c, p as P[]));
  // scarf folds, rope braid, hakama pleats, plate ridges, abs
  c.strokeStyle = "rgba(10,20,50,0.55)"; c.lineWidth = 5; line(c, [[330, 1060], [520, 1100], [710, 1060]]); line(c, [[320, 1130], [520, 1170], [730, 1130]]);
  c.strokeStyle = "rgba(60,30,10,0.7)"; c.lineWidth = 4; for (let x = 360; x <= 680; x += 30) line(c, [[x, 1394], [x + 18, 1430]]);
  c.strokeStyle = "rgba(10,20,50,0.5)"; line(c, [[420, 1460], [380, 1690]]); line(c, [[620, 1460], [660, 1690]]); line(c, [[524, 1470], [524, 1560]]);
  c.strokeStyle = "rgba(220,230,240,0.7)"; c.lineWidth = 3; PLATES.forEach((p) => line(c, [p[1], p[2], p[3]]));
  c.strokeStyle = "rgba(120,60,30,0.5)"; c.lineWidth = 3; line(c, [[520, 1250], [520, 1380]]); line(c, [[480, 1290], [560, 1290]]); line(c, [[485, 1340], [555, 1340]]);
  [o.armR, o.armL].forEach((p, i) => K.fingers(c, K.armPts(p, i === 0)[2], "#7a8a9a"));
  if (o.blade !== false) { const h = K.armPts(o.armR, true)[2], ks = katanaShape(h, o.bladeAng ?? -1.2, o.bladeLen); c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); ks.edge.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); }
};

// ---------------------------------------------------------------- Yone
export const YONE_BACK: P[] = scallop([[300, 1500], [250, 1240], [252, 1000], [270, 800], [330, 680], [430, 612], [520, 596], [610, 612], [710, 680], [770, 800], [790, 1000], [792, 1240], [740, 1500], [660, 1420], [380, 1420]], 10);
export const YONE_BANGS: P[] = [[296, 940], [298, 780], [350, 680], [440, 628], [520, 640], [600, 628], [690, 680], [742, 780], [744, 940], [712, 840], [660, 740], [560, 700], [520, 740], [480, 700], [380, 740], [328, 840]];
export const MASK: P[] = [[300, 880], [296, 800], [340, 760], [420, 760], [480, 800], [520, 780], [560, 800], [620, 760], [700, 760], [744, 800], [740, 880], [680, 920], [600, 930], [560, 900], [520, 930], [480, 900], [440, 930], [360, 920]];
export const MASK_HORN_L: P[] = [[340, 770], [250, 620], [300, 560], [330, 660], [400, 760]], MASK_HORN_R: P[] = mir(MASK_HORN_L);
export const MASK_CREST: P[] = [[480, 790], [520, 640], [560, 790]];
export const NECK_WRAP: P[] = [[360, 1010], [520, 1050], [680, 1010], [690, 1080], [520, 1110], [350, 1080]];
export const YONE_HAKAMA: P[] = [[340, 1410], [700, 1410], [770, 1560], [800, 1704], [560, 1704], [524, 1560], [500, 1704], [240, 1704], [270, 1560]];
export const YONE_ROPE: P[] = band([[340, 1404], [440, 1432], [600, 1432], [700, 1404]], 40, 40);
export const BUCKLE: P[] = [[470, 1390], [570, 1390], [590, 1440], [520, 1500], [450, 1440]];
export type YoneIds = { skin: number; hair: number; mask: number; wrap: number; rope: number; buckle: number; hakama: number; blade: number; spirit: number; grip: number; sandal: number };
export type YoneOpts = { armR: K.ArmPose; armL: K.ArmPose; masked: boolean; blades?: 0 | 1 | 2; bladeAng?: number; spiritAng?: number };
export const yone = (g: Ctx, R: R, I: YoneIds, o: YoneOpts) => {
  g.fillStyle = R(I.hair); fillP(g, YONE_BACK);
  g.fillStyle = R(I.hakama); fillP(g, YONE_HAKAMA); g.fillStyle = R(I.sandal); fillP(g, SANDAL_L); fillP(g, SANDAL_R);
  g.fillStyle = R(I.skin); fillP(g, B.TORSO);
  g.fillStyle = R(I.rope); fillP(g, YONE_ROPE); if (o.masked) { g.fillStyle = R(I.buckle); fillP(g, BUCKLE); }
  g.fillStyle = R(I.skin); fillP(g, B.FACE);
  g.fillStyle = R(I.hair); fillP(g, YONE_BANGS);
  g.fillStyle = R(I.wrap); fillP(g, NECK_WRAP);
  [false, true].forEach((right) => { const pose = right ? o.armR : o.armL, [s, e, h] = K.armPts(pose, right); g.fillStyle = R(o.masked ? I.wrap : I.skin); fillP(g, K.arm(s, e, h, 56, 46)); });
  if (o.masked) { g.fillStyle = R(I.mask); fillP(g, MASK_HORN_L); fillP(g, MASK_HORN_R); fillP(g, MASK); fillP(g, MASK_CREST); }
  const nb = o.blades ?? (o.masked ? 2 : 1);
  if (nb >= 1) { const h = K.armPts(o.armR, true)[2], ks = katanaShape(h, o.bladeAng ?? -1.2); g.fillStyle = R(I.grip); fillP(g, ks.grip); g.fillStyle = R(I.blade); fillP(g, ks.blade); g.fillStyle = R(I.buckle); fillP(g, ks.guard); }
  if (nb >= 2) { const h = K.armPts(o.armL, false)[2], sb = spiritBlade(h, o.spiritAng ?? 1.9); g.fillStyle = R(I.grip); fillP(g, sb.grip); g.fillStyle = R(I.spirit); fillP(g, sb.blade); g.fillStyle = R(I.mask); fillP(g, sb.guard); }
  [false, true].forEach((right) => { const h = K.armPts(right ? o.armR : o.armL, right)[2]; g.fillStyle = R(o.masked ? I.wrap : I.skin); K.hand(g, h, 28); });
};
export const yoneLines = (c: Ctx, o: YoneOpts, f: Partial<K.Face> = {}) => {
  c.lineCap = "round"; c.lineJoin = "round";
  if (o.masked) {
    c.save(); c.beginPath(); c.rect(0, 1000, 1080, 920); c.clip(); K.face(c, { iris: ["#1a2a4a", "#4ad0ff", "#02060e"], mood: "fierce", skin: "#d8a888", mouth: "flat", ...f }); c.restore();
    [[420, 850], [620, 850]].forEach(([x, y]) => { c.fillStyle = "#0a0a14"; c.beginPath(); c.ellipse(x, y, 46, 18, x < 520 ? 0.15 : -0.15, 0, TAU); c.fill(); c.fillStyle = "#7af0ff"; c.beginPath(); c.ellipse(x, y, 26, 8, x < 520 ? 0.15 : -0.15, 0, TAU); c.fill(); });
    c.strokeStyle = "rgba(40,0,0,0.7)"; c.lineWidth = 5; line(c, [[340, 790], [440, 820]]); line(c, [[700, 790], [600, 820]]);
    c.strokeStyle = "rgba(120,110,100,0.55)"; c.lineWidth = 4; [o.armR, o.armL].forEach((p, i) => { const [s, e, h] = K.armPts(p, i === 0); for (let k = 1; k < 8; k++) { const t = k / 8, a: P = t < 0.5 ? [s[0] + (e[0] - s[0]) * t * 2, s[1] + (e[1] - s[1]) * t * 2] : [e[0] + (h[0] - e[0]) * (t * 2 - 1), e[1] + (h[1] - e[1]) * (t * 2 - 1)]; line(c, [[a[0] - 26, a[1] - 8], [a[0] + 26, a[1] + 8]]); } });
    c.fillStyle = "#2a1a10"; [[490, 1430], [550, 1430]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); });
  } else K.face(c, { iris: ["#1a1a2a", "#5a4a6a", "#06040a"], mood: "soft", skin: "#e0b090", mouth: "flat", ...f });
  c.strokeStyle = "rgba(255,255,255,0.15)"; c.lineWidth = 3; [[[380, 900], [330, 1200]], [[660, 900], [720, 1200]]].forEach((p) => line(c, p as P[]));
  c.strokeStyle = "rgba(120,10,20,0.6)"; c.lineWidth = 4; line(c, [[420, 1450], [380, 1690]]); line(c, [[620, 1450], [660, 1690]]);
  c.strokeStyle = "rgba(120,60,30,0.5)"; c.lineWidth = 3; line(c, [[520, 1250], [520, 1380]]); line(c, [[480, 1290], [560, 1290]]);
};

// ---------------------------------------------------------------- palettes
export const yasCols = { skin: ["#e8b484", "#7a4a2a"], hair: ["#2e2018", "#080402"], scarf: ["#3a70b0", "#0e1e3a"], tunic: ["#4a80c0", "#12264a"], steel: ["#a8b4c4", "#2a3240"], rope: ["#a86a3a", "#3a1a0a"], hakama: ["#3a5a9a", "#0c1430"], sandal: ["#3a2a20", "#0a0604"], blade: ["#e8eef4", "#7a8a9a"], grip: ["#2a2030", "#08060a"] } as const;
export const yoneCols = { skin: ["#e0b494", "#6a4434"], hair: ["#2a2a3a", "#06060c"], mask: ["#c02a3a", "#3a0610"], wrap: ["#f0ece4", "#8a8478"], rope: ["#c02a2a", "#3a0606"], buckle: ["#9aa08a", "#2a2e22"], hakama: ["#3a1a20", "#0a0406"], blade: ["#e8eef4", "#7a8a9a"], spirit: ["#e04aa0", "#5a0a4a"], grip: ["#2a2030", "#08060a"], sandal: ["#2a1a14", "#0a0604"] } as const;
