// CHIBI KIT · the cast of the Viego lore film in the "baby" cover style (viegoBaby.ts is the model).
// Every figure is drawn in ONE canonical frame, the Viego board's: face centre (520, 860), feet at
// y 1716, so a scene places it with place() at any size, mirrored or tilted. A painter fills regions
// with the scene's ids; a details pass draws the face and the line work in the same frame.
// CAST (canon, LoL, from the champions' art):
//   Viego   alive: chestnut waves, gold crown, blue eyes, blue coat with gold trim (user's skin art);
//           ruined: white hair, teal prong crown, glowing teal eyes, black spiked coat (base splash).
//   Isolde  seamstress who became his queen: long wavy auburn hair, soft green eyes, a cream gown
//           with a blue bodice; as a soul, the same in white light.
//   Kalista his niece and general, alive: dark hair in a high tail, dark steel armour edged in gold,
//           a red tabard, a long spear.
//   Thresh  the Chain Warden: an iron hood with spikes over a glowing green skull, a green lantern.
//   Assassin unnamed: a dark hood and mask, a green-poisoned dagger.
import type { Ctx, P } from "./core";
import { TAU } from "./scratchKit";
import * as B from "./viegoBaby";

export const { band, curve, ell, scallop, fillP, mir } = B;
export type R = (id: number) => string;
export const line = (c: Ctx, pts: P[]) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
// place a canonical figure: its feet (520, 1716) land on (x, y), at scale s
export const place = (g: Ctx, x: number, y: number, s: number, fn: () => void, flip = false, rot = 0, ax = 520, ay = 1716) => {
  g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(flip ? -s : s, s); g.translate(-ax, -ay); fn(); g.restore();
};
export const placeHead = (g: Ctx, x: number, y: number, s: number, fn: () => void, flip = false, rot = 0) => place(g, x, y, s, fn, flip, rot, 520, 860);
export const arm = (sh: P, el: P, hd: P, w0 = 54, w1 = 44): P[] => band(curve(sh, el, el, hd, 14), w0, w1);
export const hand = (g: Ctx, [x, y]: P, r = 30) => fillP(g, ell(x, y, r, r * 0.94, 20));

// ---------------------------------------------------------------- faces
export type Mood = "happy" | "soft" | "sad" | "cry" | "shock" | "angry" | "sly" | "closed" | "pain" | "fierce" | "love";
export type Face = { iris: [string, string, string]; mood: Mood; skin: string; ink?: string; lash?: number; look?: P; blush?: boolean; slit?: boolean; glow?: string; tears?: boolean; mouth?: "smile" | "open" | "o" | "flat" | "frown" | "grit" | "smirk" | "wail" };
export const face = (c: Ctx, f: Face) => {
  const ink = f.ink ?? "#1a1018", [lx, ly] = f.look ?? [0, 0], m = f.mood; c.lineCap = "round"; c.lineJoin = "round";
  const lidOf: Record<Mood, number> = { happy: 0, soft: 10, sad: 16, cry: 14, shock: -8, angry: 22, sly: 26, closed: 0, pain: 12, fierce: 18, love: 0 };
  [B.EYE_L, B.EYE_R].forEach(([x, y], i) => {
    const o = i ? 1 : -1, ex = (dx: number) => x + dx * o, lid = lidOf[m];
    if (m === "closed" || (m === "pain" && i === 0)) {
      c.strokeStyle = ink; c.lineWidth = 8; c.beginPath();
      if (m === "closed") { c.moveTo(x - 46, y + 14); c.quadraticCurveTo(x, y + 44, x + 46, y + 14); c.stroke(); c.lineWidth = 4; line(c, [[ex(40), y + 20], [ex(58), y + 10]]); }
      else { line(c, [[x - 40, y - 10], [x + 30, y + 14], [x - 40, y + 38]]); }
    } else {
      const sc = m === "shock" ? 1.06 : 1, ir = m === "shock" ? 0.66 : 1;
      c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(x, y + 10, 50 * sc, 58 * sc, 0, 0, TAU); c.fill();
      c.save(); c.beginPath(); c.ellipse(x, y + 10, 50 * sc, 58 * sc, 0, 0, TAU); c.clip();
      const ix = ex(6) + lx, iy = y + 18 + ly;
      c.fillStyle = f.iris[0]; c.beginPath(); c.ellipse(ix, iy, 38 * ir, 44 * ir, 0, 0, TAU); c.fill();
      c.fillStyle = f.iris[1]; c.beginPath(); c.ellipse(ix, iy + 6 * ir, 30 * ir, 34 * ir, 0, 0, TAU); c.fill();
      c.fillStyle = f.iris[2]; c.beginPath(); if (f.slit) c.ellipse(ix, iy, 7, 20 * ir, 0, 0, TAU); else c.ellipse(ix, iy, 16 * ir, 18 * ir, 0, 0, TAU); c.fill();
      if (lid > 0) { c.fillStyle = f.skin; c.beginPath(); c.moveTo(x - 60, y - 60); c.lineTo(x + 60, y - 60); c.lineTo(x + 60, y - 48 + lid + (o > 0 ? 8 : 0)); c.quadraticCurveTo(x, y - 52 + lid * 1.6, x - 60, y - 48 + lid + (o < 0 ? 8 : 0)); c.closePath(); c.fill(); }
      if (m === "happy" || m === "love") { c.fillStyle = f.skin; c.beginPath(); c.ellipse(x, y + 92, 64, 38, 0, 0, TAU); c.fill(); }
      c.restore();
      c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(ex(-10) + lx, y - 2 + Math.max(0, lid) * 0.7 + ly, 13 * ir, 11 * ir, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(ex(20) + lx, y + 36 + ly, 6 * ir, 0, TAU); c.fill();
      if (m === "love") { c.fillStyle = "#ff6b8a"; const hx = ex(6), hy = y + 18; c.beginPath(); c.moveTo(hx, hy + 14); c.bezierCurveTo(hx - 26, hy - 4, hx - 12, hy - 22, hx, hy - 8); c.bezierCurveTo(hx + 12, hy - 22, hx + 26, hy - 4, hx, hy + 14); c.fill(); }
      const L = Math.max(0, lid);
      c.strokeStyle = ink; c.lineWidth = f.lash ?? 9; c.beginPath(); c.moveTo(ex(-52), y - 6 + L * 0.9); c.quadraticCurveTo(ex(0), y - 52 * sc + L * 1.4, ex(52), y - 20 + L * 0.8); c.lineTo(ex(64), y - 34 + L * 0.8); c.stroke();
      if ((f.lash ?? 9) > 9) { c.lineWidth = 5; line(c, [[ex(46), y - 22 + L * 0.8], [ex(70), y - 22 + L * 0.8]]); line(c, [[ex(30), y - 34 + L], [ex(48), y - 50 + L]]); }
      c.lineWidth = 3.5; c.beginPath(); c.ellipse(x, y + 10, 50 * sc, 58 * sc, 0, 0.2, Math.PI - 0.2); c.stroke();
      if (m === "sad" || m === "cry" || m === "pain") { c.lineWidth = 3; line(c, [[x - 30, y + 74], [x, y + 80], [x + 30, y + 74]]); }
    }
    // brows
    c.strokeStyle = ink; c.lineWidth = 7; c.beginPath();
    const br: Record<Mood, [number, number, number]> = { happy: [-80, -98, -86], love: [-80, -98, -86], soft: [-74, -88, -80], closed: [-60, -74, -66], sad: [-60, -80, -92], cry: [-56, -78, -94], pain: [-56, -78, -94], shock: [-100, -118, -104], angry: [-80, -64, -42], fierce: [-82, -70, -50], sly: [-50, -62, -80] };
    const [a0, a1, a2] = br[m]; c.moveTo(ex(48), y + a0); c.quadraticCurveTo(ex(4), y + a1, ex(-40), y + a2); c.stroke();
    if (f.tears) { c.fillStyle = "rgba(140,210,255,0.9)"; c.strokeStyle = "#2a5a9a"; c.lineWidth = 3; c.beginPath(); c.moveTo(ex(-30), y + 66); c.quadraticCurveTo(ex(-44), y + 130, ex(-30), y + 170); c.quadraticCurveTo(ex(-16), y + 130, ex(-22), y + 66); c.closePath(); c.fill(); c.stroke(); }
    if (f.glow) { c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(ex(6), y + 18, 0, ex(6), y + 18, 46); g.addColorStop(0, f.glow); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(ex(6), y + 18, 46, 0, TAU); c.fill(); c.restore(); }
  });
  // nose
  c.strokeStyle = ink; c.lineWidth = 4; line(c, [[526, 960], [518, 976], [530, 978]]);
  const mo = f.mouth ?? ({ happy: "smile", love: "smile", soft: "smile", closed: "flat", sad: "frown", cry: "wail", pain: "grit", shock: "o", angry: "grit", fierce: "flat", sly: "smirk" } as const)[m];
  c.lineWidth = 5;
  if (mo === "smile") { c.beginPath(); c.moveTo(488, 1004); c.quadraticCurveTo(520, 1030, 552, 1004); c.stroke(); }
  else if (mo === "open") { c.fillStyle = "#6e2a2a"; c.beginPath(); c.moveTo(474, 1004); c.quadraticCurveTo(520, 1060, 568, 1000); c.quadraticCurveTo(520, 1016, 474, 1004); c.fill(); c.lineWidth = 4.5; c.stroke(); }
  else if (mo === "o") { c.fillStyle = "#6e2a2a"; c.beginPath(); c.ellipse(520, 1020, 18, 24, 0, 0, TAU); c.fill(); c.lineWidth = 4.5; c.stroke(); }
  else if (mo === "flat") line(c, [[496, 1012], [544, 1012]]);
  else if (mo === "frown") { c.beginPath(); c.moveTo(490, 1022); c.quadraticCurveTo(520, 1002, 550, 1022); c.stroke(); }
  else if (mo === "wail") { c.fillStyle = "#6e2a2a"; c.beginPath(); c.moveTo(486, 1030); c.quadraticCurveTo(520, 990, 554, 1030); c.quadraticCurveTo(520, 1044, 486, 1030); c.fill(); c.lineWidth = 4.5; c.stroke(); }
  else if (mo === "grit") { c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(484, 1004); c.lineTo(556, 1004); c.lineTo(550, 1026); c.lineTo(490, 1026); c.closePath(); c.fill(); c.lineWidth = 4; c.stroke(); line(c, [[486, 1015], [554, 1015]]); [500, 520, 540].forEach((x) => line(c, [[x, 1004], [x, 1026]])); }
  else if (mo === "smirk") line(c, [[488, 1012], [516, 1022], [548, 1012], [566, 1000]]);
  if (f.blush) { c.fillStyle = "rgba(230,110,110,0.35)"; c.beginPath(); c.ellipse(380, 966, 34, 18, 0, 0, TAU); c.ellipse(660, 966, 34, 18, 0, 0, TAU); c.fill(); }
};

// ---------------------------------------------------------------- hair
const tuft = B.tufts;
// Isolde: long auburn waves to the waist, parted in the middle, a lock over each shoulder
export const ISOLDE_BACK: P[] = scallop([[300, 1470], [250, 1240], [252, 1000], [270, 800], [330, 680], [430, 612], [520, 596], [610, 612], [710, 680], [770, 800], [790, 1000], [792, 1240], [740, 1470], [660, 1420], [600, 1300], [440, 1300], [380, 1420], [300, 1470]], 20);
export const ISOLDE_BANGS: P[] = scallop([[296, 940], [298, 780], [350, 680], [440, 628], [520, 640], [600, 628], [690, 680], [742, 780], [744, 940], [712, 860], [680, 760], [600, 700], [536, 690], [520, 720], [504, 690], [440, 700], [360, 760], [328, 860], [296, 940]], 12);
export const ISOLDE_LOCK_L: P[] = band(curve([306, 900], [270, 1060], [330, 1180], [300, 1320], 14), 56, 30);
export const ISOLDE_LOCK_R: P[] = mir(ISOLDE_LOCK_L);
// Kalista: dark hair swept back into a high tail, a fringe across one brow
export const KALISTA_BACK: P[] = scallop([[300, 1240], [262, 1060], [270, 840], [300, 720], [400, 630], [520, 604], [640, 630], [740, 720], [770, 840], [778, 1060], [740, 1240], [680, 1150], [360, 1150], [300, 1240]], 14);
export const KALISTA_TAIL: P[] = band(curve([520, 470], [700, 300], [900, 500], [860, 1000], 20), 130, 30);
export const KALISTA_HELM: P[] = [[284, 880], [292, 730], [350, 640], [450, 594], [520, 584], [590, 594], [690, 640], [748, 730], [756, 880], [712, 820], [700, 740], [610, 712], [520, 730], [430, 712], [340, 740], [328, 820]];
export const KALISTA_CREST: P[] = [[488, 610], [500, 520], [520, 440], [540, 520], [552, 610]];
export const KALISTA_BANGS: P[] = [[296, 860], [300, 760], [360, 670], [470, 630], [600, 640], [700, 690], [746, 780], [748, 860], [712, 800], [650, 720], [560, 690], [470, 720], [420, 790], [380, 760], [340, 820]];
// Thresh: an iron hood that rises to spikes, the face a hollow
export const THRESH_HOOD: P[] = [[250, 1080], [240, 900], [266, 740], [230, 560], [340, 650], [380, 520], [450, 610], [520, 440], [590, 610], [660, 520], [700, 650], [810, 560], [774, 740], [800, 900], [790, 1080], [700, 1110], [520, 1120], [340, 1110]];
export const THRESH_FACE: P[] = ell(520, 880, 190, 200, 48, 0.18);
export const HOOD: P[] = scallop([[250, 1060], [246, 860], [290, 700], [400, 610], [520, 586], [640, 610], [750, 700], [794, 860], [790, 1060], [700, 1120], [520, 1130], [340, 1120], [250, 1060]], 10);

// ---------------------------------------------------------------- bodies (canonical frame)
const T = B; // Viego's stubby body, reused for every standing figure
export type ArmPose = "sword" | "hang" | "hip" | "reach" | "hold" | "chest" | "out" | "up" | "sew" | "clutch" | "lantern" | "spear" | "grip";
const SH_L: P = [372, 1096], SH_R: P = [668, 1096];
export const ARMS: Record<ArmPose, [P, P]> = { // [elbow, hand] for the viewer-right arm; mirrored for the left
  sword: [[760, 1000], [810, 886]], hang: [[700, 1240], [690, 1350]], hip: [[730, 1200], [654, 1300]], reach: [[790, 960], [880, 780]], hold: [[780, 1180], [880, 1210]],
  chest: [[720, 1240], [580, 1170]], out: [[800, 1120], [920, 1080]], up: [[760, 900], [800, 700]], sew: [[760, 1240], [620, 1210]], clutch: [[720, 1230], [430, 1180]],
  lantern: [[790, 1180], [860, 1260]], spear: [[790, 1140], [850, 1060]], grip: [[740, 1220], [560, 1240]],
};
export const armPts = (pose: ArmPose, right: boolean): [P, P, P] => { const [e, h] = ARMS[pose]; return right ? [SH_R, e, h] : [SH_L, [1040 - e[0], e[1]], [1040 - h[0], h[1]]]; };
export const armBand = (pose: ArmPose, right: boolean, w0 = 54, w1 = 44) => { const [s, e, h] = armPts(pose, right); return arm(s, e, h, w0, w1); };

export type ViegoIds = { tails?: number; coat: number; collar?: number; skin: number; hair: number; legs: number; boots: number; armour: number; crown: number; belt: number; glove: number; shirt?: number; gem?: number; trim?: number; blade?: number; guard?: number };
export type ViegoOpts = { v: B.Variant; armR: ArmPose; armL: ArmPose; sword?: boolean };
export const viego = (g: Ctx, R: R, I: ViegoIds, o: ViegoOpts) => {
  const alive = o.v === "alive";
  if (!alive && I.tails) { g.fillStyle = R(I.tails); fillP(g, T.TAILS); }
  g.fillStyle = R(I.legs); fillP(g, T.LEG_L); fillP(g, T.LEG_R);
  g.fillStyle = R(I.boots); fillP(g, T.BOOT_L); fillP(g, T.BOOT_R);
  g.fillStyle = R(I.hair); fillP(g, alive ? B.HAIR_BACK_ALIVE : B.HAIR_BACK_RUINED);
  if (alive && I.shirt) { g.fillStyle = R(I.shirt); fillP(g, T.SHIRT); } else { g.fillStyle = R(I.skin); fillP(g, T.CHEST); }
  g.fillStyle = R(I.belt); fillP(g, T.BELT);
  g.fillStyle = R(I.coat); fillP(g, T.COAT_L); fillP(g, T.COAT_R);
  if (alive && I.trim) { g.fillStyle = R(I.trim); [T.COAT_L, T.COAT_R].forEach((cl) => fillP(g, band(cl.slice(1, 5), 16, 16))); fillP(g, band([[338, 1530], [480, 1560]], 14, 14)); fillP(g, band(mir([[338, 1530], [480, 1560]]), 14, 14)); }
  else if (I.collar) { g.fillStyle = R(I.collar); fillP(g, T.COLLAR); }
  g.fillStyle = R(I.skin); fillP(g, T.EAR_L); fillP(g, T.EAR_R); fillP(g, T.FACE);
  g.fillStyle = R(I.hair); fillP(g, alive ? B.BANGS_ALIVE : B.BANGS_RUINED);
  g.fillStyle = R(I.crown); if (alive) fillP(g, B.GOLD_CROWN); else B.PRONGS.forEach((p) => fillP(g, p));
  if (alive && I.gem && I.trim) { g.fillStyle = R(I.trim); fillP(g, ell(520, 1142, 44, 46, 24)); g.fillStyle = R(I.gem); fillP(g, T.BROOCH); }
  // the left arm (viewer's left)
  g.fillStyle = R(alive ? I.coat : I.armour); fillP(g, armBand(o.armL, false));
  if (alive) { g.fillStyle = R(I.armour); fillP(g, T.PAULD); if (I.trim) { g.fillStyle = R(I.trim); fillP(g, band(T.PAULD.slice(0, 5), 12, 12)); } }
  else { T.SPIKES.forEach((s) => fillP(g, s)); }
  g.fillStyle = R(I.glove); hand(g, armPts(o.armL, false)[2]);
  if (o.sword && I.blade && I.guard) { g.fillStyle = R(I.blade); fillP(g, T.BLADE); g.fillStyle = R(I.guard); fillP(g, T.GUARD); fillP(g, T.GUARD2); fillP(g, T.POMMEL); g.fillStyle = R(I.belt); fillP(g, T.GRIP); }
  g.fillStyle = R(alive ? I.coat : I.armour); fillP(g, armBand(o.armR, true));
  g.fillStyle = R(I.glove); hand(g, armPts(o.armR, true)[2]);
};
export const viegoLines = (c: Ctx, o: ViegoOpts, f: Partial<Face> = {}) => {
  const alive = o.v === "alive";
  face(c, { iris: alive ? ["#1d4f9e", "#5aa0ec", "#0c1830"] : ["#0e3b35", "#2ee0ac", "#06221e"], mood: alive ? "happy" : "sly", skin: alive ? "#f4c9a6" : "#e6d8d2", slit: !alive, glow: alive ? undefined : "rgba(70,255,190,0.55)", blush: alive, ...f });
  c.strokeStyle = alive ? "rgba(60,30,16,0.6)" : "rgba(120,135,155,0.7)"; c.lineWidth = 3;
  const strands: P[][] = alive ? [[[360, 700], [330, 760], [344, 820]], [[440, 650], [420, 700], [440, 740]], [[600, 650], [626, 700], [610, 750]], [[690, 710], [720, 770], [704, 830]]] : [[[380, 690], [396, 760], [376, 820]], [[460, 650], [480, 720], [460, 820]], [[560, 646], [580, 720], [556, 830]], [[640, 670], [664, 740], [646, 810]]];
  strands.forEach((s) => line(c, s));
  if (alive) { c.strokeStyle = "#b8862c"; c.lineWidth = 4; for (let y = 1180; y < 1520; y += 46) { line(c, [[446, y], [460, y + 14], [474, y]]); line(c, [[566, y], [580, y + 14], [594, y]]); } }
  else { c.strokeStyle = "#8a93a8"; c.lineWidth = 3.5; line(c, T.COAT_L.slice(1, 5)); line(c, T.COAT_R.slice(1, 5)); c.fillStyle = "#8a93a8"; for (let x = 390; x <= 650; x += 30) { c.beginPath(); c.moveTo(x - 7, 1324); c.lineTo(x, 1302); c.lineTo(x + 7, 1324); c.fill(); } }
  fingers(c, armPts(o.armR, true)[2], alive ? "#9a5c48" : "#5a6276"); fingers(c, armPts(o.armL, false)[2], alive ? "#9a5c48" : "#5a6276");
  if (!alive) { const [hx, hy] = armPts(o.armL, false)[2]; c.strokeStyle = "#1a1018"; c.fillStyle = "#2f3444"; c.lineWidth = 3; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(hx + i * 14 - 5, hy + 20); c.lineTo(hx + i * 16, hy + 58); c.lineTo(hx + i * 14 + 5, hy + 20); c.closePath(); c.fill(); c.stroke(); } }
};
export const fingers = (c: Ctx, [hx, hy]: P, col: string) => { c.strokeStyle = col; c.lineWidth = 3; for (let i = -1; i <= 1; i++) line(c, [[hx - 18, hy + i * 11], [hx + 2, hy + i * 11 - 3], [hx + 18, hy + i * 11]]); };

export type IsoldeIds = { skin: number; hair: number; dress: number; bodice: number; sleeve: number; trim: number; shoes: number };
export type IsoldeOpts = { armR: ArmPose; armL: ArmPose; soul?: boolean };
export const BODICE: P[] = [[400, 1060], [640, 1060], [660, 1140], [620, 1270], [420, 1270], [380, 1140]];
export const SKIRT: P[] = [[420, 1250], [620, 1250], [700, 1460], [756, 1700], [640, 1726], [520, 1730], [400, 1726], [284, 1700], [340, 1460]];
export const isolde = (g: Ctx, R: R, I: IsoldeIds, o: IsoldeOpts) => {
  g.fillStyle = R(I.hair); fillP(g, ISOLDE_BACK);
  if (!o.soul) { g.fillStyle = R(I.shoes); fillP(g, ell(450, 1712, 50, 22, 20)); fillP(g, ell(590, 1712, 50, 22, 20)); }
  g.fillStyle = R(I.dress); fillP(g, SKIRT);
  g.fillStyle = R(I.bodice); fillP(g, BODICE);
  g.fillStyle = R(I.trim); fillP(g, band([[408, 1066], [470, 1100], [520, 1110], [570, 1100], [632, 1066]], 18, 18)); fillP(g, band([[420, 1262], [620, 1262]], 16, 16)); fillP(g, band([[300, 1690], [520, 1716], [740, 1690]], 16, 16));
  g.fillStyle = R(I.skin); fillP(g, T.EAR_L); fillP(g, T.EAR_R); fillP(g, T.FACE); fillP(g, [[480, 1030], [560, 1030], [566, 1080], [474, 1080]]);
  g.fillStyle = R(I.hair); fillP(g, ISOLDE_BANGS); fillP(g, ISOLDE_LOCK_L); fillP(g, ISOLDE_LOCK_R);
  [false, true].forEach((right) => { const pose = right ? o.armR : o.armL, [s, e, h] = armPts(pose, right); g.fillStyle = R(I.sleeve); fillP(g, ell(s[0] + (right ? 10 : -10), s[1] + 20, 46, 50, 20)); fillP(g, arm(s, e, h, 44, 34)); g.fillStyle = R(I.skin); hand(g, h, 26); });
};
export const isoldeLines = (c: Ctx, o: IsoldeOpts, f: Partial<Face> = {}) => {
  face(c, { iris: ["#2e5a36", "#7cc488", "#10200f"], mood: "soft", skin: "#f6d8c4", lash: 11, blush: true, ...f });
  c.strokeStyle = o.soul ? "rgba(140,190,230,0.7)" : "rgba(90,30,20,0.55)"; c.lineWidth = 3;
  ([[[400, 700], [360, 780], [372, 860]], [[640, 700], [680, 780], [668, 860]], [[280, 1080], [266, 1200], [290, 1330]], [[760, 1080], [774, 1200], [750, 1330]], [[520, 650], [520, 700]]] as P[][]).forEach((s) => line(c, s));
  c.strokeStyle = o.soul ? "rgba(150,200,240,0.6)" : "rgba(120,100,80,0.5)"; line(c, [[460, 1300], [430, 1690]]); line(c, [[580, 1300], [610, 1690]]); line(c, [[520, 1300], [520, 1700]]);
  // a little blue ribbon in her hair (the seamstress' own work)
  if (!o.soul) { c.fillStyle = "#5c8ad0"; c.strokeStyle = "#1a1018"; c.lineWidth = 3; c.beginPath(); c.moveTo(690, 700); c.lineTo(730, 670); c.lineTo(736, 720); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(690, 700); c.lineTo(660, 660); c.lineTo(650, 712); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.arc(690, 700, 10, 0, TAU); c.fill(); c.stroke(); }
  [o.armR, o.armL].forEach((p, i) => fingers(c, armPts(p, i === 0)[2], o.soul ? "rgba(120,170,220,0.8)" : "#b07a66"));
};

export type KalistaIds = { skin: number; hair: number; armour: number; trim: number; tabard: number; legs: number; boots: number; shaft?: number; tip?: number };
export const kalista = (g: Ctx, R: R, I: KalistaIds, o: { armR: ArmPose; armL: ArmPose; spear?: [P, P] }) => {
  g.fillStyle = R(I.hair); fillP(g, KALISTA_TAIL); fillP(g, KALISTA_BACK);
  if (o.spear && I.shaft && I.tip) { const [a, b] = o.spear; g.fillStyle = R(I.shaft); fillP(g, band([a, b], 18, 18)); const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l; g.fillStyle = R(I.tip); fillP(g, [[b[0] - uy * 26, b[1] + ux * 26], [b[0] + ux * 120, b[1] + uy * 120], [b[0] + uy * 26, b[1] - ux * 26], [b[0] - ux * 20, b[1] - uy * 20]]); }
  g.fillStyle = R(I.legs); fillP(g, T.LEG_L); fillP(g, T.LEG_R); g.fillStyle = R(I.boots); fillP(g, T.BOOT_L); fillP(g, T.BOOT_R);
  g.fillStyle = R(I.tabard); fillP(g, [[400, 1250], [640, 1250], [690, 1560], [600, 1620], [520, 1560], [440, 1620], [350, 1560]]);
  g.fillStyle = R(I.armour); fillP(g, T.TORSO.map(([x, y]) => [x, Math.min(y, 1330)] as P));
  g.fillStyle = R(I.trim); fillP(g, band([[372, 1300], [668, 1300]], 22, 22)); fillP(g, band([[470, 1080], [520, 1200], [570, 1080]], 14, 14));
  g.fillStyle = R(I.skin); fillP(g, T.EAR_L); fillP(g, T.EAR_R); fillP(g, T.FACE);
  g.fillStyle = R(I.trim); fillP(g, KALISTA_HELM); fillP(g, KALISTA_CREST);
  [false, true].forEach((right) => { const pose = right ? o.armR : o.armL, [s, e, h] = armPts(pose, right); g.fillStyle = R(I.armour); fillP(g, arm(s, e, h, 50, 42)); g.fillStyle = R(I.trim); fillP(g, ell(s[0] + (right ? 16 : -16), s[1] + 4, 56, 44, 20)); g.fillStyle = R(I.boots); hand(g, h, 28); });
};
export const kalistaLines = (c: Ctx, f: Partial<Face> = {}) => {
  face(c, { iris: ["#2c3c66", "#7a90c8", "#0d1222"], mood: "fierce", skin: "#eccab0", lash: 10, ...f });
  c.strokeStyle = "rgba(90,60,10,0.8)"; c.lineWidth = 4; line(c, [[300, 760], [360, 680], [520, 640], [680, 680], [740, 760]]); line(c, [[520, 600], [520, 720]]); c.fillStyle = "#2a3c70"; c.beginPath(); c.moveTo(500, 650); c.lineTo(520, 610); c.lineTo(540, 650); c.lineTo(520, 690); c.closePath(); c.fill();
  c.strokeStyle = "rgba(60,60,80,0.7)"; c.lineWidth = 3; ([[[620, 420], [780, 380], [860, 560]], [[600, 470], [760, 460], [820, 700]]] as P[][]).forEach((s) => line(c, s));
  c.strokeStyle = "#a07a2a"; c.lineWidth = 3; line(c, [[420, 1160], [520, 1240], [620, 1160]]); line(c, [[520, 1250], [520, 1560]]);
};

export type ThreshIds = { hood: number; face: number; robe: number; trim: number; chain: number; lantern: number; glass: number };
export const thresh = (g: Ctx, R: R, I: ThreshIds, o: { armR: ArmPose; armL: ArmPose }) => {
  g.fillStyle = R(I.robe); fillP(g, [[380, 1060], [660, 1060], [760, 1500], [800, 1716], [240, 1716], [280, 1500]]);
  g.fillStyle = R(I.trim); fillP(g, band([[300, 1690], [520, 1710], [740, 1690]], 22, 22)); fillP(g, band([[520, 1100], [520, 1690]], 26, 26));
  g.fillStyle = R(I.chain); for (let i = 0; i < 7; i++) fillP(g, ell(420 + i * 34, 1300 + Math.sin(i) * 20, 18, 12, 12));
  g.fillStyle = R(I.hood); fillP(g, THRESH_HOOD);
  g.fillStyle = R(I.face); fillP(g, THRESH_FACE);
  [false, true].forEach((right) => { const pose = right ? o.armR : o.armL, [s, e, h] = armPts(pose, right); g.fillStyle = R(I.robe); fillP(g, arm(s, e, h, 58, 46)); g.fillStyle = R(I.hood); hand(g, h, 30); });
  const [lx, ly] = armPts(o.armR, true)[2];
  g.fillStyle = R(I.lantern); fillP(g, [[lx - 46, ly + 40], [lx + 46, ly + 40], [lx + 56, ly + 70], [lx - 56, ly + 70]]); fillP(g, [[lx - 50, ly + 200], [lx + 50, ly + 200], [lx + 60, ly + 230], [lx - 60, ly + 230]]); fillP(g, band([[lx, ly + 10], [lx, ly + 40]], 10, 10));
  g.fillStyle = R(I.glass); fillP(g, [[lx - 40, ly + 70], [lx + 40, ly + 70], [lx + 48, ly + 200], [lx - 48, ly + 200]]);
};
export const threshLines = (c: Ctx) => {
  c.save(); c.globalCompositeOperation = "lighter"; c.strokeStyle = "rgba(90,255,150,0.55)"; c.lineCap = "round"; [[440, 560, -1], [520, 450, 0], [600, 560, 1]].forEach(([x, y, d]) => { c.lineWidth = 16; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + d * 40 - 30, y - 80, x + d * 20 + 40, y - 140, x + d * 50, y - 220); c.stroke(); c.lineWidth = 6; c.strokeStyle = "rgba(200,255,210,0.6)"; c.stroke(); c.strokeStyle = "rgba(90,255,150,0.55)"; }); c.restore();
  // the skull: hollow glowing sockets, a long toothed grin
  c.save(); c.globalCompositeOperation = "lighter"; const g = c.createRadialGradient(520, 880, 20, 520, 880, 240); g.addColorStop(0, "rgba(120,255,180,0.5)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.beginPath(); c.arc(520, 880, 240, 0, TAU); c.fill(); c.restore();
  c.fillStyle = "#0b1a14"; [[440, 860], [600, 860]].forEach(([x, y], i) => { c.beginPath(); c.moveTo(x - 50, y - 10); c.quadraticCurveTo(x, y - 60 + (i ? 10 : 0), x + 50, y - 20); c.quadraticCurveTo(x + 30, y + 46, x, y + 40); c.quadraticCurveTo(x - 40, y + 40, x - 50, y - 10); c.fill(); });
  c.fillStyle = "#eaffd8"; [[446, 870], [594, 870]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 12, 0, TAU); c.fill(); });
  c.save(); c.globalCompositeOperation = "lighter"; [[446, 870], [594, 870]].forEach(([x, y]) => { const h = c.createRadialGradient(x, y, 0, x, y, 50); h.addColorStop(0, "rgba(160,255,190,0.9)"); h.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = h; c.beginPath(); c.arc(x, y, 50, 0, TAU); c.fill(); }); c.restore();
  c.fillStyle = "#0b1a14"; c.beginPath(); c.moveTo(400, 990); c.quadraticCurveTo(520, 1060, 640, 990); c.quadraticCurveTo(520, 1010, 400, 990); c.fill();
  c.fillStyle = "#eaffd8"; c.strokeStyle = "#0b1a14"; c.lineWidth = 2.5; for (let i = 0; i < 9; i++) { const x = 414 + i * 26, y = 996 + Math.sin((i / 8) * Math.PI) * 22; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 22, y); c.lineTo(x + 11, y + 22); c.closePath(); c.fill(); c.stroke(); }
  c.strokeStyle = "rgba(40,60,50,0.8)"; c.lineWidth = 3; line(c, [[520, 900], [508, 950], [532, 950]]);
};

export type AssassinIds = { cloak: number; mask: number; dagger: number };
export const assassin = (g: Ctx, R: R, I: AssassinIds) => {
  g.fillStyle = R(I.cloak); fillP(g, [[360, 1060], [680, 1060], [820, 1716], [220, 1716]]); fillP(g, HOOD);
  g.fillStyle = R(I.mask); fillP(g, ell(520, 900, 170, 150, 40, 0.1));
};
export const assassinLines = (c: Ctx) => {
  c.fillStyle = "#0a0810"; c.fillRect(350, 800, 340, 40); c.fillStyle = "#ffe36a"; [[450, 880], [590, 880]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 36, y); c.quadraticCurveTo(x, y - 20, x + 36, y - 6); c.quadraticCurveTo(x, y + 14, x - 36, y); c.fill(); });
  c.strokeStyle = "#1a1018"; c.lineWidth = 6; line(c, [[400, 830], [490, 860]]); line(c, [[640, 830], [550, 860]]);
};
