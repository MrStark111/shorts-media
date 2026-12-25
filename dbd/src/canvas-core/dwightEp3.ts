// DWIGHT FAIRFIELD · LORE DBD, ÉPISODE 3. The whole backstory in ~134 s, French narration.
//
// STORY (three sentences): A scrawny kid nobody notices grows into a man stuck in jobs where he is the
// laughing stock; his one act of revenge on an abusive boss sinks the whole company, and he turns down
// millions for want of an apology. Abandoned drunk in the woods by his coworkers, he walks into the fog
// and the Entity takes him. There, the invisible boy becomes the one the others follow.
// TOKEN: his glasses (the hero, the school hallway, the woods, the last close-up).
// CLOCK: the narration (voice/dwight_timing.json, real word boundaries); voice/make_cues_dwight.py writes
// dwightEp3.cues.json, every cut on the 120 bpm grid (15 frames). Structure adapted from myersEp2.ts.
import type { Ctx, Env, Layer } from "./core";
import type { Film } from "./film";
import cues from "./dwightEp3.cues.json";
import { board, reveal, clamp } from "./scratchKit";
import { type SceneDef } from "./legionScenes";
import { scenes } from "./dwightScenes";
import { heroSpec, beam } from "./dwightLook";
import { SANS, SERIF } from "./legionLooks";

const FPS = 30, N: number = cues.N, EV = cues.ev as Record<string, number>;
const SHOTS = cues.shots as { id: string; start: number }[];
const STARTS: Record<string, number> = Object.fromEntries(SHOTS.map((s) => [s.id, s.start]));
const SC = scenes(EV, STARTS);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outBack = (t: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const slap = (f: number, at: number, dur = 6) => (f < at ? -1 : clamp((f - at) / dur));
const HOOK = ["PAS DE FORCE.", "PAS D'ARME.", "PAS DE COURAGE."];

const work = (env: Env): Layer => { const key = "d:work"; let L = env.cache.get(key) as Layer | undefined; if (!L) { L = env.canvas(Math.round(1080 * env.scale), Math.round(1920 * env.scale)); env.cache.set(key, L); } return L; };
const blit = (ctx: Ctx, L: Layer, env: Env, z: number, cx: number, cy: number) => {
  const k = env.scale; z = Math.max(1, z); cx = clamp(cx, 540 / z, 1080 - 540 / z); cy = clamp(cy, 960 / z, 1920 - 960 / z);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#0b0a09"; ctx.fillRect(0, 0, Math.round(1080 * k), Math.round(1920 * k));
  ctx.setTransform(z, 0, 0, z, (540 - cx * z) * k, (960 - cy * z) * k); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); ctx.setTransform(k, 0, 0, k, 0, 0);
};
const card = (c: Ctx, x: number, y: number, w: number, h: number, s: number, dy: number) => {
  c.save(); c.translate(x + w / 2, y + h / 2 + dy); c.scale(s, s); c.translate(-(x + w / 2), -(y + h / 2));
  c.fillStyle = "#f3e7b8"; c.strokeStyle = "#141110"; c.lineWidth = 5; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); return () => c.restore();
};
// the title, scraped out of the dark row by row: MICHAEL / MYERS in clay with a blood-red underline
const TY: [number, number] = [96, 400];
const titleLayer = (env: Env): Layer => { const key = "d:title"; let L = env.cache.get(key) as Layer | undefined; if (L) return L; const k = env.scale; L = env.canvas(Math.round(1080 * k), Math.round(1920 * k)); const c = L.ctx; c.setTransform(k, 0, 0, k, 0, 0);
  c.textAlign = "center"; c.lineJoin = "round"; c.font = SERIF(150); c.lineWidth = 16; c.strokeStyle = "#0b0a09"; c.fillStyle = "#ece6d9"; c.strokeText("DWIGHT", 540, 230); c.fillText("DWIGHT", 540, 230); c.font = SERIF(128); c.strokeText("FAIRFIELD", 540, 366); c.fillText("FAIRFIELD", 540, 366);
  c.fillStyle = "#e8963a"; c.fillRect(250, 386, 580, 10); env.cache.set(key, L); return L; };
const title = (ctx: Ctx, env: Env, lf: number, span = 30) => { const T = titleLayer(env), k = env.scale; ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = TY[0], j = 0; y < TY[1]; y += 4.4, j++) { const p = clamp((lf - j * 0.25) / (span * 0.5)); if (p <= 0) continue; const x0 = 90, xr = x0 + (990 - x0) * ease(p); ctx.drawImage(T.canvas as CanvasImageSource, x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k), x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k)); }
  ctx.setTransform(k, 0, 0, k, 0, 0); };
const smallCard = (ctx: Ctx, text: string, x: number, y: number, w: number, h: number, px: number, lf: number) => { const tg = slap(lf, 0); if (tg < 0) return; const done = card(ctx, x, y, w, h, 1.16 - 0.16 * outBack(tg), 0); ctx.fillStyle = "#141110"; ctx.font = SANS(px); ctx.textAlign = "center"; ctx.fillText(text, x + w / 2, y + h / 2 + px * 0.36); ctx.textAlign = "left"; done(); };

// the hero board engraved in from the dark, his torch beam flickering
const hero = (env: Env, f: number, p: number): Layer => { const W = work(env), k = env.scale; reveal(env, board(env, heroSpec()), p, W);
  const c = W.ctx; c.save(); c.setTransform(k, 0, 0, k, 0, 0); if (p > 0.6) beam(c, f); c.restore(); return W; };

// ---------------------------------------------------------------- OPENING: the Shape cut out of the dark, the count, the title
const opening = (ctx: Ctx, f: number, env: Env) => {
  const L = hero(env, f, clamp(f / 36)), z = 1.24 - 0.12 * clamp(f / STARTS.follow); blit(ctx, L, env, z, 560 + 8 * Math.sin(f * 0.04), 900 - 0.3 * f);
  for (let i = 0; i < 6; i++) { const y = 1300 + i * 110, x = ((f * (1.8 + i * 0.5) + i * 300) % 1700) - 300, g = ctx.createRadialGradient(x, y, 0, x, y, 380); g.addColorStop(0, "rgba(210,205,200,0.2)"); g.addColorStop(1, "rgba(210,205,200,0)"); ctx.fillStyle = g; ctx.fillRect(x - 380, y - 380, 760, 760); }
  const T0 = 1e9, b = slap(f, Math.max(2, EV.force - 8)), out = clamp((f - (STARTS.follow - 8)) / 8);
  if (b >= 0 && out < 1) { const done = card(ctx, 64, 150, 760, 330, 1.06 - 0.06 * outBack(b), -560 * ease(out)); ctx.fillStyle = "#141110"; ctx.font = SANS(84);
    [Math.max(2, EV.force - 8), EV.arme - 3, EV.courage - 3].forEach((at, i) => { const p = slap(f, at, 5); if (p < 0) return; ctx.save(); ctx.translate(96, 246 + i * 94); const zz = 1.1 - 0.1 * outBack(p); ctx.scale(zz, zz); ctx.fillText(HOOK[i], 0, 0); ctx.restore(); }); done(); }
  if (f >= T0) title(ctx, env, f - T0, 26);
};
// ---------------------------------------------------------------- TITLE: back on Dwight, his name scraped out of the dark
const titleShot = (ctx: Ctx, lf: number, env: Env) => { const L = hero(env, lf + 200, 1); blit(ctx, L, env, 1.1 - 0.0012 * lf, 540 + 6 * Math.sin(lf * 0.05), 840 + 0.4 * lf); title(ctx, env, lf, 24); };
// ---------------------------------------------------------------- END: back on Dwight, the title, the call to follow
const ending = (ctx: Ctx, lf: number, env: Env) => {
  const L = hero(env, lf, 1); blit(ctx, L, env, 1.02 + 0.0009 * lf, 560 + 6 * Math.sin(lf * 0.03), 860 - 0.15 * lf);
  // fog rolling across the bottom, so the end card never sits still
  for (let i = 0; i < 6; i++) { const y = 1300 + i * 110, x = ((lf * (1.6 + i * 0.5) + i * 300) % 1700) - 300, g = ctx.createRadialGradient(x, y, 0, x, y, 380); g.addColorStop(0, "rgba(210,205,200,0.2)"); g.addColorStop(1, "rgba(210,205,200,0)"); ctx.fillStyle = g; ctx.fillRect(x - 380, y - 380, 760, 760); }
  title(ctx, env, lf, 30); smallCard(ctx, "LORE DBD · ÉPISODE 3", 246, 436, 580, 84, 40, lf - 30);
  const ca = EV.abonne - STARTS.end; if (lf >= ca) smallCard(ctx, "ABONNE-TOI POUR LA SUITE", 190, 1190, 700, 96, 46, lf - ca);
};
const lore = (ctx: Ctx, sc: SceneDef, lf: number, f: number, env: Env) => {
  const t = lf / FPS, W = work(env), k = env.scale;
  if (sc.spec) reveal(env, board(env, sc.spec), clamp(t / (sc.reveal ?? 0.55)), W); else { W.ctx.setTransform(1, 0, 0, 1, 0, 0); W.ctx.fillStyle = "#0b0a09"; W.ctx.fillRect(0, 0, W.canvas.width, W.canvas.height); }
  const c = W.ctx; c.save(); c.setTransform(k, 0, 0, k, 0, 0); c.lineCap = "round"; c.lineJoin = "round"; sc.live?.(c, t, f); c.restore();
  const cm = sc.cam(t); blit(ctx, W, env, cm.z * (1 + 0.012 * t), cm.x + 9 * Math.sin(t * 0.9), cm.y + 7 * Math.sin(t * 0.7 + 1));
};
const CAPS = cues.caps as { f: number; t: number; w: [string, string][] }[];
const subtitles = (ctx: Ctx, f: number) => {
  const cp = CAPS.find((c) => f >= c.f && f < c.t); if (!cp || f < STARTS.school - 10) return;
  const p = clamp((f - cp.f) / 4), s = 1.12 - 0.12 * p; ctx.save(); ctx.font = SANS(80); ctx.textBaseline = "alphabetic"; ctx.lineJoin = "round";
  const sp = ctx.measureText(" ").width, ws = cp.w.map(([w]) => ctx.measureText(w).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  const scale = Math.min(1, 940 / tot); ctx.translate(540, 1430); ctx.scale(s * scale, s * scale); let x = -tot / 2;
  cp.w.forEach(([w, key], i) => { ctx.lineWidth = 12; ctx.strokeStyle = "#0b0a09"; ctx.strokeText(w, x, 0); ctx.fillStyle = key === "y" ? "#f3d34a" : key === "r" ? "#ff4a3a" : "#f6f2ea"; ctx.fillText(w, x, 0); x += ws[i] + sp; });
  ctx.restore();
};
const draw = (ctx: Ctx, f: number, env: Env) => {
  let i = 0; while (i + 1 < SHOTS.length && f >= SHOTS[i + 1].start) i++;
  const sh = SHOTS[i], lf = f - sh.start;
  if (sh.id === "open") opening(ctx, f, env); else if (sh.id === "title") titleShot(ctx, lf, env); else if (sh.id === "end") ending(ctx, lf, env); else lore(ctx, SC[sh.id], lf, f, env);
  ctx.setTransform(env.scale, 0, 0, env.scale, 0, 0); subtitles(ctx, f);
};

export const dwightEp3: Film = {
  meta: {
    title: "Dwight Fairfield · Lore DBD épisode 3", W: 1080, H: 1920, fps: FPS, bpm: 120, durationFrames: N, kind: "story", raster: "cpu", poster: STARTS.end + 60,
    captions: CAPS.map((c) => ({ from: c.f, to: c.t, text: c.w.map(([w]) => w).join(" ") })),
  },
  assets: { images: {} },
  shots: SHOTS.map((s, i) => ({ id: s.id, start: s.start, end: i + 1 < SHOTS.length ? SHOTS[i + 1].start : N, draw: (ctx: Ctx, local: number, env: Env) => draw(ctx, local + s.start, env) })),
};
