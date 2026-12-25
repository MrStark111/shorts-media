// THE LEGION · LORE DBD, ÉPISODE 1. The whole backstory in ~105 s, French narration.
//
// STORY (three sentences): Four bored teens in a dead-end Alberta town turn into a gang behind
// masks, pushed by Frank. One night a break-in turns into a murder they all take part in, and
// while they bury the body Frank walks into the Fog and the others follow his tracks. The town
// finds the body; the four are never found, because the Entity took them, and they hunt for it now.
// TOKEN: the knife (opening glint, the hand-to-hand pass, Frank carries it into the Fog, its last drop at the end).
// CLOCK: the narration (voice/legion_timing.json); every cut is a phrase or word of it, snapped to
// the 120 bpm grid (15 frames). voice/make_cues.py writes legionEp1.cues.json from the timing.
import type { Ctx, Env, Layer } from "./core";
import type { Film } from "./film";
import cues from "./legionEp1.cues.json";
import { board, reveal, clamp } from "./scratchKit";
import { scenes, type SceneDef } from "./legionScenes";
import { openingScene, titleStrips, card, TITLE_Y } from "./legionIntro";
import { SANS, HOOK } from "./legionLooks";

const FPS = 30, N: number = cues.N, EV = cues.ev as Record<string, number>;
const SHOTS = cues.shots as { id: string; start: number }[];
const STARTS: Record<string, number> = Object.fromEntries(SHOTS.map((s) => [s.id, s.start]));
const SC = scenes(EV, STARTS);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outBack = (t: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const slap = (f: number, at: number, dur = 6) => (f < at ? -1 : clamp((f - at) / dur));

const work = (env: Env): Layer => { const key = "ep:work"; let L = env.cache.get(key) as Layer | undefined; if (!L) { L = env.canvas(Math.round(1080 * env.scale), Math.round(1920 * env.scale)); env.cache.set(key, L); } return L; };
// the camera: (cx, cy) of the board at the centre of the frame, zoom z >= 1, never past the board's edge
const blit = (ctx: Ctx, L: Layer, env: Env, z: number, cx: number, cy: number) => {
  const k = env.scale; z = Math.max(1, z); cx = clamp(cx, 540 / z, 1080 - 540 / z); cy = clamp(cy, 960 / z, 1920 - 960 / z);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#0b0a09"; ctx.fillRect(0, 0, Math.round(1080 * k), Math.round(1920 * k));
  ctx.setTransform(z, 0, 0, z, (540 - cx * z) * k, (960 - cy * z) * k); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); ctx.setTransform(k, 0, 0, k, 0, 0);
};
const title = (ctx: Ctx, env: Env, lf: number, span = 30) => { // LEGION cut into the sky row by row (legionIntro's strips)
  const T = titleStrips(env), k = env.scale; ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = TITLE_Y[0], j = 0; y < TITLE_Y[1]; y += 4.4, j++) { const p = clamp((lf - j * 0.25) / (span * 0.5)); if (p <= 0) continue; const x0 = 130, xr = x0 + (950 - x0) * ease(p); ctx.drawImage(T.canvas as CanvasImageSource, x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k), x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k)); }
  ctx.setTransform(k, 0, 0, k, 0, 0);
};
const smallCard = (ctx: Ctx, text: string, x: number, y: number, w: number, h: number, px: number, lf: number) => { const tg = slap(lf, 0); if (tg < 0) return; const done = card(ctx, x, y, w, h, 1.16 - 0.16 * outBack(tg), 0); ctx.fillStyle = "#141110"; ctx.font = SANS(px); ctx.textAlign = "center"; ctx.fillText(text, x + w / 2, y + h / 2 + px * 0.36); ctx.textAlign = "left"; done(); };

// ---------------------------------------------------------------- OPENING: the mask cut out of the dark, the count, the title
const opening = (ctx: Ctx, f: number, env: Env) => {
  const L = openingScene(env, f), z = 1 + 0.06 * clamp(f / STARTS.road);
  blit(ctx, L, env, z, 592, 880);
  const T0 = EV.legion - 42, b = slap(f, EV.ados - 6), out = clamp((f - (T0 - 6)) / 8);
  if (b >= 0 && out < 1) { const done = card(ctx, 64, 190, 600, 330, 1.06 - 0.06 * outBack(b), -560 * ease(out)); ctx.fillStyle = "#141110"; ctx.font = SANS(84);
    [EV.ados - 6, EV.couteau - 3, EV.nuit - 3].forEach((at, i) => { const p = slap(f, at, 5); if (p < 0) return; ctx.save(); ctx.translate(96, 286 + i * 94); const zz = 1.1 - 0.1 * outBack(p); ctx.scale(zz, zz); ctx.fillText(HOOK[i], 0, 0); ctx.restore(); }); done(); }
  if (f >= T0) title(ctx, env, f - T0, 26);
};
// ---------------------------------------------------------------- END: back on the mask, the title, the call to follow
const ending = (ctx: Ctx, lf: number, env: Env) => {
  const L = openingScene(env, 255 + lf), u = ease(clamp(lf / 150)); blit(ctx, L, env, 1.02 + 0.1 * u, 592, 860 - 30 * u);
  title(ctx, env, lf, 30); smallCard(ctx, "LORE DBD · ÉPISODE 1", 246, 436, 580, 84, 40, lf - 30);
  const ca = EV.abonne - STARTS.end; if (lf >= ca) smallCard(ctx, "ABONNE-TOI POUR LA SUITE", 190, 1190, 700, 96, 46, lf - ca);
};
// ---------------------------------------------------------------- a lore scene: the board engraved in, its life, the camera
const lore = (ctx: Ctx, sc: SceneDef, lf: number, f: number, env: Env) => {
  const t = lf / FPS, W = work(env), k = env.scale;
  if (sc.spec) reveal(env, board(env, sc.spec), clamp(t / (sc.reveal ?? 0.55)), W); else { W.ctx.setTransform(1, 0, 0, 1, 0, 0); W.ctx.fillStyle = "#0b0a09"; W.ctx.fillRect(0, 0, W.canvas.width, W.canvas.height); }
  const c = W.ctx; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round"; sc.live?.(c, t, f); c.restore();
  // a slow breath on every shot, so no picture ever sits still: the zoom creeps, the frame sways
  const cm = sc.cam(t); blit(ctx, W, env, cm.z * (1 + 0.012 * t), cm.x + 9 * Math.sin(t * 0.9), cm.y + 7 * Math.sin(t * 0.7 + 1));
};
// ---------------------------------------------------------------- subtitles: 1-3 words, centre, white on a black outline, names in yellow, violence in red
const CAPS = cues.caps as { f: number; t: number; w: [string, string][] }[];
const subtitles = (ctx: Ctx, f: number) => {
  const cp = CAPS.find((c) => f >= c.f && f < c.t); if (!cp || f < 120) return;
  const p = clamp((f - cp.f) / 4), s = 1.12 - 0.12 * p; ctx.save(); ctx.font = SANS(80); ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
  const sp = ctx.measureText(" ").width, ws = cp.w.map(([w]) => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const scale = Math.min(1, 940 / tot); ctx.translate(540, 1430); ctx.scale(s * scale, s * scale); let x = -tot / 2;
  cp.w.forEach(([w, key], i) => { ctx.lineWidth = 12; ctx.strokeStyle = "#0b0a09"; ctx.strokeText(w, x, 0); ctx.fillStyle = key === "y" ? "#f3d34a" : key === "r" ? "#ff4a3a" : "#f6f2ea"; ctx.fillText(w, x, 0); x += ws[i] + sp; });
  ctx.restore();
};

const draw = (ctx: Ctx, f: number, env: Env) => {
  let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1].start) i++;
  const sh = SHOTS[i], lf = f - sh.start;
  if (sh.id === "open") opening(ctx, f, env); else if (sh.id === "end") ending(ctx, lf, env); else lore(ctx, SC[sh.id], lf, f, env);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); subtitles(ctx, f);
};

export const legionEp1: Film = {
  meta: {
    title: "Legion · Lore DBD épisode 1", W: 1080, H: 1920, fps: FPS, bpm: 120, durationFrames: N, kind: "story", raster: "cpu", poster: 2990,
    captions: CAPS.map((c) => ({ from: c.f, to: c.t, text: c.w.map(([w]) => w).join(" ") })),
  },
  assets: { images: {} },
  shots: SHOTS.map((s, i) => ({ id: s.id, start: s.start, end: i + 1 < SHOTS.length ? SHOTS[i + 1].start : N, draw: (ctx: Ctx, local: number, env: Env) => draw(ctx, local + s.start, env) })),
};
