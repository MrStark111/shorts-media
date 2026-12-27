// THE TRAPPER (Evan MacMillan) · LORE DBD, ÉPISODE 4. The whole backstory in ~113 s, French narration.
//
// STORY (three sentences): The heir of a Seattle mine grows up under a father who breaks his jaw and calls his
// workers maggots; Evan resists in secret (sketches, a union) until his friends sell him out, and the hatred
// turns him into his father's enforcer, burying a hundred miners alive. When he tries to leave, a black fog
// takes him to a basement of hooks, where he crushes a beast in his bear trap and carves its bone into the mask.
// TOKEN: the bear trap (the woods, the beast, the hero) and the grin (the hero, the mask).
// CLOCK: the narration (voice/trapper_timing.json, ElevenLabs Scribe word boundaries); voice/make_cues_trapper.py
// writes trapperEp4.cues.json, every cut on the 120 bpm grid (15 frames). Structure adapted from dwightEp3.ts.
import type { Ctx, Env, Layer } from "./core";
import type { Film } from "./film";
import cues from "./trapperEp4.cues.json";
import { board, reveal, clamp } from "./scratchKit";
import { type SceneDef } from "./legionScenes";
import { scenes } from "./trapperScenes";
import { heroSpec } from "./trapperLook";
import { SANS, SERIF } from "./legionLooks";

const FPS = 30, N: number = cues.N, EV = cues.ev as Record<string, number>;
const SHOTS = cues.shots as { id: string; start: number }[];
const STARTS: Record<string, number> = Object.fromEntries(SHOTS.map((s) => [s.id, s.start]));
const SC = scenes(EV, STARTS);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outBack = (t: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const slap = (f: number, at: number, dur = 6) => (f < at ? -1 : clamp((f - at) / dur));
const HOOK = ["UNE MINE.", "UNE CENTAINE D'HOMMES.", "UNE SEULE EXPLOSION."];

const work = (env: Env): Layer => { const key = "t:work"; let L = env.cache.get(key) as Layer | undefined; if (!L) { L = env.canvas(Math.round(1080 * env.scale), Math.round(1920 * env.scale)); env.cache.set(key, L); } return L; };
const blit = (ctx: Ctx, L: Layer, env: Env, z: number, cx: number, cy: number) => {
  const k = env.scale; z = Math.max(1, z); cx = clamp(cx, 540 / z, 1080 - 540 / z); cy = clamp(cy, 960 / z, 1920 - 960 / z);
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#0b0a09"; ctx.fillRect(0, 0, Math.round(1080 * k), Math.round(1920 * k));
  ctx.setTransform(z, 0, 0, z, (540 - cx * z) * k, (960 - cy * z) * k); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); ctx.setTransform(k, 0, 0, k, 0, 0);
};
const card = (c: Ctx, x: number, y: number, w: number, h: number, s: number, dy: number) => {
  c.save(); c.translate(x + w / 2, y + h / 2 + dy); c.scale(s, s); c.translate(-(x + w / 2), -(y + h / 2));
  c.fillStyle = "#f3e7b8"; c.strokeStyle = "#141110"; c.lineWidth = 5; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); return () => c.restore();
};
// the title, scraped out of the dark row by row: EVAN / MACMILLAN in clay with a blood-red underline
const TY: [number, number] = [96, 400];
const titleLayer = (env: Env): Layer => { const key = "t:title"; let L = env.cache.get(key) as Layer | undefined; if (L) return L; const k = env.scale; L = env.canvas(Math.round(1080 * k), Math.round(1920 * k)); const c = L.ctx; c.setTransform(k, 0, 0, k, 0, 0);
  c.textAlign = "center"; c.lineJoin = "round"; c.font = SERIF(150); c.lineWidth = 16; c.strokeStyle = "#0b0a09"; c.fillStyle = "#ece6d9"; c.strokeText("EVAN", 540, 230); c.fillText("EVAN", 540, 230); c.font = SERIF(118); c.strokeText("MACMILLAN", 540, 366); c.fillText("MACMILLAN", 540, 366);
  c.fillStyle = "#c8262a"; c.fillRect(230, 386, 620, 10); env.cache.set(key, L); return L; };
const title = (ctx: Ctx, env: Env, lf: number, span = 30) => { const T = titleLayer(env), k = env.scale; ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let y = TY[0], j = 0; y < TY[1]; y += 4.4, j++) { const p = clamp((lf - j * 0.25) / (span * 0.5)); if (p <= 0) continue; const x0 = 90, xr = x0 + (990 - x0) * ease(p); ctx.drawImage(T.canvas as CanvasImageSource, x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k), x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k)); }
  ctx.setTransform(k, 0, 0, k, 0, 0); };
const smallCard = (ctx: Ctx, text: string, x: number, y: number, w: number, h: number, px: number, lf: number) => { const tg = slap(lf, 0); if (tg < 0) return; const done = card(ctx, x, y, w, h, 1.16 - 0.16 * outBack(tg), 0); ctx.fillStyle = "#141110"; ctx.font = SANS(px); ctx.textAlign = "center"; ctx.fillText(text, x + w / 2, y + h / 2 + px * 0.36); ctx.textAlign = "left"; done(); };

// the hero board engraved in from the dark, lowered 200 px so the title sits above the mask; the red mine lamp flickers, embers drift
const DY = 200;
const shifted = (env: Env): Layer => { const key = "t:hero"; let L = env.cache.get(key) as Layer | undefined; if (!L) { L = env.canvas(Math.round(1080 * env.scale), Math.round(1920 * env.scale)); env.cache.set(key, L); } return L; };
const hero = (env: Env, f: number, p: number): Layer => { const W = work(env), k = env.scale, S = shifted(env); reveal(env, board(env, heroSpec()), p, W);
  const c = S.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = "#0b0809"; c.fillRect(0, 0, S.canvas.width, S.canvas.height); c.drawImage(W.canvas as CanvasImageSource, 0, DY * k);
  c.save(); c.setTransform(k, 0, 0, k, 0, 0); const g = c.createLinearGradient(0, DY - 40, 0, DY + 160); g.addColorStop(0, "rgba(11,8,9,1)"); g.addColorStop(1, "rgba(11,8,9,0)"); c.fillStyle = g; c.fillRect(0, DY - 40, 1080, 200);
  if (p > 0.6) { const fl = 0.22 + 0.1 * Math.sin(f * 0.9) + 0.06 * Math.sin(f * 2.3); c.globalCompositeOperation = "lighter"; const rg = c.createRadialGradient(930, 820 + DY, 0, 930, 820 + DY, 420); rg.addColorStop(0, `rgba(255,50,30,${fl})`); rg.addColorStop(1, "rgba(255,50,30,0)"); c.fillStyle = rg; c.fillRect(500, 400 + DY, 860, 860);
    for (let i = 0; i < 18; i++) { const x = (i * 157 + f * (0.7 + (i % 5) * 0.2)) % 1180 - 50, y = 1900 - ((i * 263 + f * (1.4 + (i % 3) * 0.5)) % 1900); c.fillStyle = `rgba(255,${90 + (i % 4) * 30},40,${0.35 + 0.25 * Math.sin(f * 0.2 + i)})`; c.beginPath(); c.arc(x, y, 3 + (i % 3), 0, Math.PI * 2); c.fill(); } }
  c.restore(); return S; };

// ---------------------------------------------------------------- OPENING: the Trapper cut out of the dark, the three hook lines
const opening = (ctx: Ctx, f: number, env: Env) => {
  const L = hero(env, f, clamp(f / 36)), z = 1.24 - 0.12 * clamp(f / STARTS.title); blit(ctx, L, env, z, 560 + 8 * Math.sin(f * 0.04), 900 - 0.3 * f);
  for (let i = 0; i < 6; i++) { const y = 1300 + i * 110, x = ((f * (1.8 + i * 0.5) + i * 300) % 1700) - 300, g = ctx.createRadialGradient(x, y, 0, x, y, 380); g.addColorStop(0, "rgba(210,205,200,0.2)"); g.addColorStop(1, "rgba(210,205,200,0)"); ctx.fillStyle = g; ctx.fillRect(x - 380, y - 380, 760, 760); }
  const T0 = 1e9, b = slap(f, Math.max(2, EV.mine - 8)), out = clamp((f - (STARTS.title - 8)) / 8);
  if (b >= 0 && out < 1) { const done = card(ctx, 60, 150, 960, 330, 1.06 - 0.06 * outBack(b), -560 * ease(out)); ctx.fillStyle = "#141110"; ctx.font = SANS(74);
    [Math.max(2, EV.mine - 8), EV.hommes - 3, EV.explosion - 3].forEach((at, i) => { const p = slap(f, at, 5); if (p < 0) return; ctx.save(); ctx.translate(96, 250 + i * 94); const zz = 1.1 - 0.1 * outBack(p); const fit = Math.min(1, 890 / ctx.measureText(HOOK[i]).width); ctx.scale(zz * fit, zz * fit); ctx.fillText(HOOK[i], 0, 0); ctx.restore(); }); done(); }
  if (f >= T0) title(ctx, env, f - T0, 26);
};
// ---------------------------------------------------------------- TITLE: back on the Trapper, his name scraped out of the dark
const titleShot = (ctx: Ctx, lf: number, env: Env) => { const L = hero(env, lf + 200, 1); blit(ctx, L, env, 1.1 - 0.0012 * lf, 540 + 6 * Math.sin(lf * 0.05), 840 + 0.4 * lf); title(ctx, env, lf, 24); };
// ---------------------------------------------------------------- END: back on the Trapper, the title, the call to follow
const ending = (ctx: Ctx, lf: number, env: Env) => {
  const L = hero(env, lf, 1); blit(ctx, L, env, 1.02 + 0.0009 * lf, 560 + 6 * Math.sin(lf * 0.03), 860 - 0.15 * lf);
  // fog rolling across the bottom, so the end card never sits still
  for (let i = 0; i < 6; i++) { const y = 1300 + i * 110, x = ((lf * (1.6 + i * 0.5) + i * 300) % 1700) - 300, g = ctx.createRadialGradient(x, y, 0, x, y, 380); g.addColorStop(0, "rgba(210,205,200,0.2)"); g.addColorStop(1, "rgba(210,205,200,0)"); ctx.fillStyle = g; ctx.fillRect(x - 380, y - 380, 760, 760); }
  title(ctx, env, lf, 30); smallCard(ctx, "LORE DBD · ÉPISODE 4", 246, 436, 580, 84, 40, lf - 30);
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
  const cp = CAPS.find((c) => f >= c.f && f < c.t); if (!cp || f < STARTS.mine - 10) return;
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

export const trapperEp4: Film = {
  meta: {
    title: "Le Trappeur · Lore DBD épisode 4", W: 1080, H: 1920, fps: FPS, bpm: 120, durationFrames: N, kind: "story", raster: "cpu", poster: STARTS.end + 60,
    captions: CAPS.map((c) => ({ from: c.f, to: c.t, text: c.w.map(([w]) => w).join(" ") })),
  },
  assets: { images: {} },
  shots: SHOTS.map((s, i) => ({ id: s.id, start: s.start, end: i + 1 < SHOTS.length ? SHOTS[i + 1].start : N, draw: (ctx: Ctx, local: number, env: Env) => draw(ctx, local + s.start, env) })),
};
