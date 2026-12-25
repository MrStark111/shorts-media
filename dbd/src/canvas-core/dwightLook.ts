// DWIGHT FAIRFIELD · the hero board (look still for episode 3), in the series hand (scratchKit).
// Reference opened: DBD wiki "Dwight Fairfield", Base appearance: a light-skinned man in his early 20s,
// dirt smudges on his jaw; dark brown eyes behind thick black-rimmed glasses; short messy dark spiky
// hair; a short-sleeved off-white collared button-up shirt, grimy and spattered with dark blood; pens in
// the breast pocket; a dark tie with thin light-orange diagonal stripes; black trousers, a brown belt
// with a silver buckle; a square watch on a dark purple strap on his left wrist, a thin red and yellow
// rubber bracelet on his right. Behind him: the Entity's woods at night, fog, a generator's work lights
// and, far off, a hook in red light. View: waist up, frontal, a torch held up in his left hand.
import type { Ctx, Env, P } from "./core";
import { rng } from "./core";
import type { Film } from "./film";
import { type Spec, W, H, TAU, path, lin, rad, flat, sum, board, reveal } from "./scratchKit";
import { SANS } from "./legionLooks";

const fillP = (g: Ctx, pts: P[]) => { path(g, pts); g.fill(); };
const FACE: P[] = [[452, 560], [470, 500], [540, 478], [612, 500], [630, 560], [628, 640], [612, 712], [580, 762], [540, 776], [500, 762], [468, 712], [452, 640]];
const HAIR: P[] = [[438, 610], [424, 530], [436, 470], [452, 440], [440, 410], [480, 418], [486, 384], [520, 404], [534, 366], [562, 400], [588, 368], [604, 408], [640, 392], [634, 432], [664, 450], [656, 490], [668, 540], [652, 612], [636, 566], [622, 528], [600, 512], [586, 528], [562, 508], [540, 530], [516, 510], [498, 528], [478, 520], [462, 552], [454, 612]];
const SHIRT: P[] = [[130, 1920], [150, 1300], [180, 1040], [230, 930], [330, 862], [470, 822], [540, 840], [610, 822], [750, 862], [850, 930], [900, 1040], [930, 1300], [950, 1920]];
const TIE: P[] = [[516, 872], [564, 872], [572, 920], [556, 940], [590, 1520], [540, 1600], [490, 1520], [524, 940], [508, 920]];
export const heroSpec = (): Spec => ({
  key: "dwight:hero", seed: 53, focus: [540, 640],
  regs: {
    1: { lit: "#3e5a5a", shade: "#0f1a1c", tone: sum(rad(540, 500, 1000, 0.5, 0.05), flat(0)), flow: 0.08 },                 // night woods sky, fog-lit
    2: { lit: "#2a3430", shade: "#0a0e0d", tone: lin(0, 0, 0, 1400, 0.3, 0.1), flow: Math.PI / 2, grain: 0.3 },             // tree trunks
    3: { lit: "#3a4230", shade: "#11140e", tone: lin(0, 1200, 0, 1920, 0.36, 0.08), flow: 0.1 },                            // forest floor
    4: { lit: "#8a7a5a", shade: "#2e281c", tone: lin(60, 1000, 260, 1250, 0.6, 0.2), flow: 0, cut: 0.45 },                  // the generator
    5: { lit: "#ebe3cc", shade: "#9a917a", cut: 0.42, tone: sum(lin(160, 970, 940, 1570, 0.95, 0.42), rad(760, 1170, 300, 0.08, 0)), flow: (x) => 1.4 + (x - 540) * 0.0012, grain: 0.18 }, // off-white shirt, lit from his torch side
    6: { lit: "#3a3a44", shade: "#14141a", tone: lin(540, 940, 540, 1670, 0.5, 0.25), flow: Math.PI / 2 },                  // dark tie
    7: { lit: "#f0c8a8", shade: "#a8735a", cut: 0.34, tone: sum(rad(598, 602, 360, 1.05, 0.6), lin(438, 660, 670, 660, -0.08, 0.04)), flow: (x, y) => Math.atan2(y - 660, x - 540) + 1.5, grain: 0.04 }, // face
    8: { lit: "#3a2c24", shade: "#120c0a", tone: lin(409, 341, 700, 486, 0.42, 0.12), flow: (x, y) => Math.atan2(y - 544, x - 547) + 1.6, grain: 0.3 }, // dark messy hair
    9: { lit: "#e8b896", shade: "#9a6a52", cut: 0.45, tone: sum(lin(0, 1170, 0, 1770, 0.9, 0.5), rad(800, 1370, 200, 0.1, 0)), flow: Math.PI / 2 }, // bare forearms
    10: { lit: "#5a5a60", shade: "#1e1e24", tone: flat(0.45), flow: 0.6, cut: 0.4 },                                        // the torch
    11: { lit: "#1a1416", shade: "#0b0909", tone: flat(0.12), ink: false, flow: Math.PI / 2 },                              // the hook, far off
    12: { lit: "#000000", shade: "#000000", tone: flat(0), ink: true },                                                      // ink: glasses rims, pupils
  },
  paint: (g, R) => {
    g.fillStyle = R(1); g.fillRect(0, 0, W, H);
    // trunks, near and far
    const r = rng(11); g.fillStyle = R(2);
    for (const [x, w] of [[40, 90], [210, 60], [330, 40], [760, 44], [880, 70], [1020, 100], [640, 28]] as [number, number][]) { const lean = (r() - 0.5) * 40; fillP(g, [[x - w / 2 + lean, -20], [x + w / 2 + lean, -20], [x + w / 2 + 6, 1300], [x - w / 2 - 6, 1300]]); }
    // a hook far off on the right, in its red light
    g.fillStyle = R(11); g.fillRect(944, 620, 14, 560); fillP(g, [[900, 640], [1000, 640], [1000, 660], [900, 660]]);
    g.fillStyle = R(3); fillP(g, [[0, 1180], [1080, 1150], [1080, 1920], [0, 1920]]);
    // a generator back left
    g.fillStyle = R(4); fillP(g, [[40, 1020], [250, 1010], [262, 1250], [30, 1260]]); fillP(g, [[60, 980], [230, 972], [250, 1010], [40, 1020]]);
    // him: shirt, tie, forearms, torch (body lowered 120), then the head drawn bigger
    g.save(); g.translate(0, 70);
    g.fillStyle = R(5); fillP(g, SHIRT);
    g.fillStyle = R(6); fillP(g, TIE);
    // right arm (viewer's left) hanging, short sleeve ends ~1180; left arm (viewer's right) bent up, torch in the fist
    g.strokeStyle = R(9); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = 86; g.beginPath(); g.moveTo(200, 1180); g.lineTo(186, 1600); g.stroke();
    g.beginPath(); g.moveTo(880, 1180); g.lineTo(930, 1380); g.lineTo(760, 1180); g.stroke();
    g.fillStyle = R(9); g.beginPath(); g.ellipse(186, 1640, 54, 64, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(744, 1160, 60, 56, -0.6, 0, TAU); g.fill();
    g.fillStyle = R(10); fillP(g, [[700, 1100], [760, 1040], [800, 1080], [740, 1140]]); fillP(g, [[740, 1050], [800, 990], [844, 1036], [792, 1090]]);
    g.fillStyle = R(5); fillP(g, [[170, 1000], [230, 930], [300, 960], [260, 1200], [150, 1190]]); fillP(g, [[910, 1000], [850, 930], [780, 960], [820, 1200], [930, 1190]]);
    g.restore();
    g.fillStyle = R(9); fillP(g, [[478, 830], [602, 830], [618, 930], [540, 950], [462, 930]]); // neck
    g.save(); g.translate(540, 660); g.scale(1.45, 1.45); g.translate(-540, -640);
    g.fillStyle = R(7); fillP(g, FACE);
    g.beginPath(); g.ellipse(446, 640, 18, 34, 0.1, 0, TAU); g.ellipse(634, 640, 18, 34, -0.1, 0, TAU); g.fill(); // ears
    g.fillStyle = R(8); fillP(g, HAIR);
    g.restore();
  },
  over: (c) => {
    c.save(); c.translate(0, 70);
    // collar points
    c.fillStyle = "#f3ecd8"; c.strokeStyle = "#5a5446"; c.lineWidth = 3; path(c, [[470, 830], [520, 872], [500, 960], [430, 880]]); c.fill(); c.stroke(); path(c, [[610, 830], [560, 872], [580, 960], [650, 880]]); c.fill(); c.stroke();
    // the tie's thin light-orange diagonal stripes, its knot
    c.save(); path(c, TIE); c.clip(); c.strokeStyle = "rgba(232,150,70,0.9)"; c.lineWidth = 5; for (let y = 860; y < 1640; y += 34) { c.beginPath(); c.moveTo(470, y + 30); c.lineTo(610, y - 30); c.stroke(); } c.restore();
    c.strokeStyle = "#0b0a09"; c.lineWidth = 3; path(c, [[516, 872], [564, 872], [572, 920], [556, 940], [524, 940], [508, 920]]); c.stroke();
    // buttons down the placket (beside the tie), the breast pocket with pens
    c.fillStyle = "#cfc6ad"; for (let y = 1660; y < 1900; y += 80) { c.beginPath(); c.arc(540, y, 7, 0, TAU); c.fill(); }
    c.strokeStyle = "#6a624e"; c.lineWidth = 3; c.strokeRect(330, 1010, 120, 110);
    for (const [x, col] of [[350, "#111"], [372, "#1a3a8a"], [394, "#111"], [416, "#2a5a3a"]] as [number, string][]) { c.fillStyle = col; c.fillRect(x, 960, 10, 70); c.fillStyle = "#c9c2b0"; c.fillRect(x, 954, 10, 12); }
    // dirt and dark blood on the shirt
    const b = rng(29); for (let i = 0; i < 30; i++) { const x = 200 + b() * 680, y = 1050 + b() * 800; c.fillStyle = b() < 0.4 ? "rgba(110,16,16,0.75)" : "rgba(70,56,40,0.35)"; c.beginPath(); c.ellipse(x, y, 4 + b() * 14, 3 + b() * 9, b() * 3, 0, TAU); c.fill(); }
    // belt and buckle at the bottom
    c.fillStyle = "#5a3a22"; c.fillRect(140, 1860, 810, 40); c.fillStyle = "#c9ccd2"; c.fillRect(510, 1852, 60, 56); c.fillStyle = "#5a3a22"; c.fillRect(524, 1866, 32, 28);
    // the purple watch on his left wrist (viewer's right, the torch hand), the red and yellow bracelet on his right
    c.fillStyle = "#4a2a5a"; c.save(); c.translate(820, 1250); c.rotate(0.9); c.fillRect(-46, -14, 92, 28); c.fillStyle = "#222"; c.fillRect(-18, -20, 36, 40); c.fillStyle = "#cfd6dd"; c.fillRect(-12, -14, 24, 28); c.restore();
    c.fillStyle = "#d8322a"; c.fillRect(146, 1560, 82, 8); c.fillStyle = "#f0c83a"; c.fillRect(146, 1570, 82, 6);
    // fingers round the torch, knuckles
    c.strokeStyle = "rgba(110,60,44,0.8)"; c.lineWidth = 3; for (const d of [-20, 0, 20]) { c.beginPath(); c.moveTo(716 + d, 1150 + d * 0.4); c.lineTo(760 + d, 1196 + d * 0.4); c.stroke(); }
    c.restore(); c.save(); c.translate(540, 660); c.scale(1.45, 1.45); c.translate(-540, -640);
    // the face: worried brows up in the middle, brown eyes wide behind thick black glasses, a nose, a mouth a little open
    c.strokeStyle = "#2a1c16"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(478, 578); c.quadraticCurveTo(506, 560, 530, 566); c.stroke(); c.beginPath(); c.moveTo(602, 578); c.quadraticCurveTo(574, 560, 550, 566); c.stroke();
    for (const x of [500, 580]) { c.fillStyle = "#f6f1e8"; c.beginPath(); c.ellipse(x, 616, 20, 13, 0, 0, TAU); c.fill(); c.fillStyle = "#4a2c1a"; c.beginPath(); c.arc(x + 2, 616, 10, 0, TAU); c.fill(); c.fillStyle = "#0b0a09"; c.beginPath(); c.arc(x + 2, 616, 5, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 6, 612, 3, 0, TAU); c.fill(); }
    c.fillStyle = "rgba(170,210,230,0.16)"; c.strokeStyle = "#0b0a09"; c.lineWidth = 10; c.lineJoin = "round";
    for (const x of [500, 580]) { c.beginPath(); c.roundRect(x - 40, 588, 80, 58, 12); c.fill(); c.stroke(); }
    c.lineWidth = 8; c.beginPath(); c.moveTo(530, 606); c.quadraticCurveTo(540, 598, 550, 606); c.stroke(); c.beginPath(); c.moveTo(460, 604); c.lineTo(448, 600); c.moveTo(620, 604); c.lineTo(632, 600); c.stroke();
    c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 3; for (const x of [480, 560]) { c.beginPath(); c.moveTo(x, 600); c.lineTo(x + 18, 594); c.stroke(); }
    c.strokeStyle = "rgba(120,70,50,0.8)"; c.lineWidth = 3.5; c.beginPath(); c.moveTo(542, 640); c.lineTo(536, 690); c.quadraticCurveTo(544, 700, 556, 692); c.stroke();
    c.fillStyle = "#3a1a16"; c.beginPath(); c.moveTo(522, 726); c.quadraticCurveTo(540, 718, 558, 726); c.quadraticCurveTo(540, 738, 522, 726); c.fill(); c.strokeStyle = "rgba(150,90,70,0.7)"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(526, 742); c.quadraticCurveTo(540, 748, 554, 742); c.stroke();
    // dirt smudges along the jaw
    c.fillStyle = "rgba(80,60,44,0.22)"; for (const [x, y, rr] of [[486, 736, 14], [598, 744, 12]]) { c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
    c.restore();
    // the generator's two work lights, the hook's red light
    c.save(); c.globalCompositeOperation = "lighter";
    for (const [x, y] of [[90, 990], [200, 986]]) { const g = c.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, "rgba(255,230,160,0.8)"); g.addColorStop(1, "rgba(255,200,120,0)"); c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120); }
    const hg = c.createRadialGradient(950, 900, 0, 950, 900, 260); hg.addColorStop(0, "rgba(255,40,30,0.35)"); hg.addColorStop(1, "rgba(255,30,20,0)"); c.fillStyle = hg; c.fillRect(690, 640, 520, 520); c.restore();
  },
});

// the torch beam, live: a pale cone from the torch head toward the top right, flickering
export const beam = (c: Ctx, f: number, x = 820, y = 1080, a = -0.75, len = 900, w = 0.32) => {
  const fl = 0.8 + 0.2 * Math.sin(f * 1.7) * Math.sin(f * 0.43); c.save(); c.globalCompositeOperation = "lighter"; c.translate(x, y); c.rotate(a);
  const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, `rgba(255,245,210,${0.42 * fl})`); g.addColorStop(1, "rgba(255,245,210,0)");
  c.fillStyle = g; c.beginPath(); c.moveTo(0, -10); c.lineTo(len, -len * w); c.lineTo(len, len * w); c.lineTo(0, 10); c.closePath(); c.fill(); c.restore();
};

const draw = (ctx: Ctx, local: number, env: Env) => {
  const B = board(env, heroSpec()), L = env.canvas(Math.round(W * env.scale), Math.round(H * env.scale)); reveal(env, B, Math.min(1, local / 40), L);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
  const k = env.scale; ctx.setTransform(k, 0, 0, k, 0, 0); beam(ctx, local);
  if (local > 44) { ctx.fillStyle = "#f3e7a8"; ctx.strokeStyle = "#0b0a09"; ctx.lineWidth = 5; ctx.fillRect(70, 160, 560, 120); ctx.strokeRect(70, 160, 560, 120); ctx.fillStyle = "#0b0a09"; ctx.font = SANS(62); ctx.fillText("LE MENEUR.", 100, 242); }
};
export const dwightLook: Film = {
  meta: { title: "Dwight Fairfield · look", W, H, fps: 30, bpm: 120, durationFrames: 60, kind: "story", raster: "cpu" },
  assets: { images: {} }, shots: [{ id: "look", start: 0, end: 60, draw }],
};
