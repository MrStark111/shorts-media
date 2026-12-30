// SETT · LoL lore ep.3, the whole story (≈2 min 37, 9:16). Sett's own French voicelines (the user's
// file) open each beat; the narrator (ElevenLabs Kevan) explains why he says it. Built on viegoLore.ts.
// CLOCK: voice/sett/timing.json (make_voice_sett.py), copied here as settLore.timing.json. Every
// shot starts a quarter second before its first spoken segment (snapped to the beat grid).
import type { Ctx, Env, Layer } from "./core";
import { fractal, rng } from "./core";
import type { Film } from "./film";
import { sceneLayer, type Scene } from "./coverKit";
import * as S from "./settScenes";
import { SANS, SERIF } from "./viegoLooks";
import T from "./settLore.timing.json";

const FPS = 30, W = 1080, H = 1920, TAU = Math.PI * 2;
type Seg = { i: number; kind: string; scene: string; start: number; end: number; text: string };
type Wd = { seg: number; w: string; start: number; end: number; v: boolean };
const SEGS = T.segs as Seg[], WORDS = T.words as Wd[];
export const N = Math.ceil(T.duration * FPS);
const fr = (s: number) => Math.round(s * FPS);
const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => { t = clamp(t); return t * t * (3 - 2 * t); };
const back = (t: number) => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const wordAt = (seg: number, w: string) => { const x = WORDS.find((d) => d.seg === seg && d.w.startsWith(w)); if (!x) throw new Error(`cue word ${w} not in seg ${seg}`); return x.start; };
const segStart = (i: number) => SEGS[i].start;

// ---------------------------------------------------------------- boards
type BoardId = "hero" | "angry" | "union" | "leave" | "bully" | "hut" | "night" | "pit" | "coins" | "shut" | "open" | "throne" | "dock" | "home";
const MK: Record<BoardId, () => Scene> = { hero: S.hero(), angry: S.hero(true), union: S.union, leave: S.leave, bully: S.bully, hut: S.hut, night: S.night, pit: S.pit, coins: S.coins, shut: S.doors(false), open: S.doors(true), throne: S.throne, dock: S.dock, home: S.home };
const memo: Record<string, Scene> = {};
const boardOf = (env: Env, id: BoardId): Layer => sceneLayer(env, memo[id] ?? (memo[id] = MK[id]()));

// ---------------------------------------------------------------- the shot list (camera: zoom from z0 to z1 about a fixed point)
type Shot = { id: string; board: BoardId; t: number; z0: number; z1: number; fx: number; fy: number; mist?: number; warm?: boolean; label?: string; flash?: boolean };
const SHOTS: Shot[] = [
  { id: "hook", board: "hero", t: 0, z0: 1.7, z1: 1.4, fx: 540, fy: 1030, warm: true },
  { id: "title", board: "hero", t: segStart(1) - 0.25, z0: 1.0, z1: 1.1, fx: 540, fy: 1100, warm: true },
  { id: "union", board: "union", t: segStart(2) - 0.25, z0: 1.0, z1: 1.12, fx: 540, fy: 1300, warm: true, label: "IONIE" },
  { id: "baby", board: "union", t: wordAt(2, "Sa"), z0: 1.35, z1: 1.5, fx: 500, fy: 1350, warm: true },
  { id: "tribe", board: "union", t: segStart(3) - 0.25, z0: 1.3, z1: 1.45, fx: 300, fy: 1200, warm: true },
  { id: "leave", board: "leave", t: segStart(4) - 0.25, z0: 1.0, z1: 1.12, fx: 540, fy: 1300, warm: true },
  { id: "alone", board: "leave", t: wordAt(4, "Sans"), z0: 1.4, z1: 1.55, fx: 300, fy: 1600, warm: true },
  { id: "papa", board: "leave", t: segStart(5) - 0.25, z0: 1.6, z1: 1.8, fx: 720, fy: 1300, warm: true },
  { id: "bully", board: "bully", t: segStart(6) - 0.25, z0: 1.0, z1: 1.15, fx: 540, fy: 1400 },
  { id: "hut", board: "hut", t: segStart(7) - 0.25, z0: 1.05, z1: 1.25, fx: 500, fy: 1400, warm: true },
  { id: "night", board: "night", t: segStart(8) - 0.25, z0: 1.0, z1: 1.15, fx: 540, fy: 1200, label: "LES ARÈNES DE NAVORI" },
  { id: "truth", board: "night", t: wordAt(8, "Mais"), z0: 1.5, z1: 1.7, fx: 800, fy: 1480 },
  { id: "rage", board: "pit", t: segStart(9) - 0.25, z0: 1.15, z1: 1.25, fx: 540, fy: 1300, warm: true, flash: true },
  { id: "pit", board: "pit", t: segStart(10) - 0.25, z0: 1.0, z1: 1.12, fx: 540, fy: 1300, warm: true },
  { id: "getup", board: "pit", t: segStart(11) - 0.25, z0: 1.6, z1: 1.8, fx: 340, fy: 1220, warm: true },
  { id: "coins", board: "coins", t: segStart(12) - 0.25, z0: 1.0, z1: 1.15, fx: 540, fy: 1400, warm: true },
  { id: "own", board: "night", t: segStart(13) - 0.25, z0: 1.0, z1: 1.2, fx: 540, fy: 1100 },
  { id: "boss", board: "hero", t: segStart(14) - 0.25, z0: 1.8, z1: 2.0, fx: 540, fy: 1030, warm: true, flash: true },
  { id: "shut", board: "shut", t: segStart(15) - 0.25, z0: 1.0, z1: 1.15, fx: 540, fy: 1100, warm: true },
  { id: "barred", board: "shut", t: wordAt(15, "fermé"), z0: 1.35, z1: 1.4, fx: 540, fy: 1080, warm: true, flash: true },
  { id: "open", board: "open", t: segStart(16) - 0.25, z0: 1.0, z1: 1.12, fx: 540, fy: 1200, warm: true, flash: true },
  { id: "perfect", board: "open", t: segStart(17) - 0.25, z0: 1.4, z1: 1.6, fx: 540, fy: 1100, warm: true },
  { id: "throne", board: "throne", t: segStart(18) - 0.25, z0: 1.0, z1: 1.12, fx: 540, fy: 1100, warm: true, label: "LA PÈGRE D'IONIE" },
  { id: "rich", board: "throne", t: segStart(19) - 0.25, z0: 1.6, z1: 1.75, fx: 540, fy: 1080, warm: true },
  { id: "dock", board: "dock", t: segStart(20) - 0.25, z0: 1.0, z1: 1.15, fx: 540, fy: 1300, warm: true },
  { id: "oldman", board: "dock", t: segStart(21) - 0.25, z0: 1.6, z1: 1.8, fx: 480, fy: 1100, warm: true },
  { id: "home", board: "home", t: segStart(22) - 0.25, z0: 1.0, z1: 1.15, fx: 540, fy: 1400, warm: true },
  { id: "mother", board: "angry", t: segStart(23) - 0.25, z0: 2.0, z1: 2.2, fx: 540, fy: 1030, warm: true, flash: true },
  { id: "end", board: "hero", t: segStart(24) - 0.4, z0: 1.1, z1: 1.15, fx: 540, fy: 1100, warm: true },
];
export const CUES = SHOTS.map((s) => ({ id: s.id, f: Math.floor(fr(s.t) / 15) * 15 }));
for (let i = 1; i < CUES.length; i++) if (CUES[i].f <= CUES[i - 1].f) throw new Error(`shot ${CUES[i].id} out of order`);
const TITLE = fr(wordAt(1, "Voici")), DECHU = fr(wordAt(1, "Sett,"));

// ---------------------------------------------------------------- layers that move
const shoot = (ctx: Ctx, env: Env, L: Layer, z: number, fx: number, fy: number, dx = 0, dy = 0) => {
  const k = env.scale; ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(L.canvas as CanvasImageSource, 0, 0, L.canvas.width, L.canvas.height, (fx * (1 - z) + dx) * k, (fy * (1 - z) + dy) * k, W * z * k, H * z * k);
};
const motes = (c: Ctx, frame: number, warm: boolean) => {
  const r = rng(warm ? 61 : 62);
  for (let i = 0; i < 60; i++) {
    const x0 = r() * W, y0 = r() * H, sp = 0.6 + r() * 1.6, s = 2 + r() * 5, ph = r() * TAU;
    const y = ((y0 - frame * sp * (warm ? 0.6 : 2.0)) % H + H) % H, x = x0 + Math.sin(frame * 0.05 + ph) * 14, tw = 0.45 + 0.55 * Math.sin(frame * 0.2 + ph);
    c.globalAlpha = tw * (warm ? 0.5 : 0.7);
    if (warm) { c.fillStyle = "#fff0cc"; c.beginPath(); c.arc(x, y, s * 0.7, 0, TAU); c.fill(); }
    else { c.fillStyle = "#dfe8ff"; c.beginPath(); c.arc(x, y, s * 0.5, 0, TAU); c.fill(); }
  }
  c.globalAlpha = 1;
};
const mistField = (env: Env) => {
  const key = "sett:lore:mistfield"; let F = env.cache.get(key) as Float32Array | undefined; if (F) return F;
  F = new Float32Array(135 * 240); for (let j = 0; j < 240; j++) for (let i = 0; i < 135; i++) F[j * 135 + i] = fractal(77, i * 8, j * 8, 0.004, 0.004, 4) * 0.7 + (j / 240) * 0.45 + Math.abs(i / 135 - 0.5) * 0.35;
  env.cache.set(key, F); return F;
};
const mist = (ctx: Ctx, env: Env, level: number, frame: number) => {
  if (level <= 0) return; const F = mistField(env), m = env.canvas(135, 240), im = m.ctx.createImageData(135, 240), d = im.data, dr = frame * 0.6;
  for (let j = 0; j < 240; j++) for (let i = 0; i < 135; i++) {
    const n = F[j * 135 + ((i + Math.floor(dr / 8)) % 135)] + 0.05 * Math.sin(frame * 0.12 + i * 0.2 + j * 0.13), e = n - (1.25 - level * 1.35), p = (j * 135 + i) * 4;
    const a = clamp(e * 9), edge = clamp(1 - Math.abs(e) * 14);
    d[p] = 6 + 60 * edge; d[p + 1] = 16 + 230 * edge; d[p + 2] = 14 + 170 * edge; d[p + 3] = Math.round(255 * Math.max(a * 0.92, edge * 0.85));
  }
  m.ctx.putImageData(im, 0, 0); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(m.canvas as CanvasImageSource, 0, 0, W * env.scale, H * env.scale); ctx.restore();
};

// ---------------------------------------------------------------- captions: the narrator in the yellow box, Viego in a black box with teal letters
type Chunk = { words: Wd[]; f0: number; f1: number; v: boolean };
const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = []; let cur: Wd[] = [];
  const push = () => { if (!cur.length) return; out.push({ words: cur, f0: fr(cur[0].start) - 2, f1: 0, v: cur[0].v }); cur = []; };
  WORDS.forEach((w, i) => { const prev = WORDS[i - 1]; if (cur.length && (prev.seg !== w.seg || cur.length >= 4 || /[.,!?…:]$/.test(prev.w) || cur.map((d) => d.w).join(" ").length + w.w.length > 22)) push(); cur.push(w); });
  push();
  out.forEach((c, i) => { const last = c.words[c.words.length - 1], nx = out[i + 1]; c.f1 = Math.min(fr(last.end) + 14, nx ? nx.f0 : N); });
  return out;
})();
const caption = (c: Ctx, frame: number) => {
  const ch = CHUNKS.find((k) => frame >= k.f0 && frame < k.f1); if (!ch) return;
  const px = ch.v ? 62 : 66; c.font = ch.v ? SERIF(px) : SANS(px); c.textBaseline = "middle"; c.textAlign = "left";
  const words = ch.words.map((w) => w.w.toUpperCase()), full = words.join(" "), tw = c.measureText(full).width, bw = tw + 70, bh = px * 1.45, pop = back((frame - ch.f0) / 6), y = 300;
  c.save(); c.translate(540, y); c.rotate(ch.v ? 0.012 : -0.015); c.scale(0.9 + 0.1 * pop, 0.9 + 0.1 * pop);
  if (ch.v) { c.fillStyle = "#1c0a08"; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.strokeStyle = "#ffb030"; c.lineWidth = 5; c.strokeRect(-bw / 2, -bh / 2, bw, bh); c.font = SANS(30); c.fillStyle = "#1c0a08"; const lw = c.measureText("SETT").width + 30; c.fillRect(-bw / 2 + 16, -bh / 2 - 34, lw, 40); c.strokeRect(-bw / 2 + 16, -bh / 2 - 34, lw, 40); c.fillStyle = "#ffb030"; c.fillText("SETT", -bw / 2 + 31, -bh / 2 - 13); c.font = SERIF(px); }
  else { c.fillStyle = "#f2d23a"; c.fillRect(-bw / 2, -bh / 2, bw, bh); c.strokeStyle = "#1a1018"; c.lineWidth = 6; c.strokeRect(-bw / 2, -bh / 2, bw, bh); }
  let x = -tw / 2;
  ch.words.forEach((w, i) => { const s = words[i] + (i < words.length - 1 ? " " : ""), ww = c.measureText(s).width, p = clamp((frame - fr(w.start) + 2) / 4); if (p > 0) { c.save(); c.globalAlpha = p; c.fillStyle = ch.v ? "#ffe6b0" : "#1a1018"; c.translate(x, (1 - p) * 10); c.fillText(words[i], 0, 0); c.restore(); } x += ww; });
  c.restore();
};
const label = (c: Ctx, text: string, a: number) => { if (a <= 0) return; c.save(); c.globalAlpha = a; c.font = SANS(38); c.textAlign = "center"; c.textBaseline = "middle"; const w = c.measureText(text).width + 40; c.fillStyle = "rgba(10,10,14,0.82)"; c.fillRect(540 - w / 2, 150, w, 60); c.fillStyle = "#f2d23a"; c.fillText(text, 540, 182); c.restore(); };

// ---------------------------------------------------------------- the frame
const draw = (ctx: Ctx, frame: number, env: Env) => {
  const k = env.scale; let si = 0; for (let i = 0; i < CUES.length; i++) if (frame >= CUES[i].f) si = i;
  const sh = SHOTS[si], f0 = CUES[si].f, f1 = si + 1 < CUES.length ? CUES[si + 1].f : N, t = (frame - f0) / Math.max(1, f1 - f0), local = frame - f0;
  // a small punch on each cut, a shake on the hard ones
  const punch = 1 + 0.04 * (1 - ease(local / 8)), shk = sh.flash && local < 12 ? (1 - local / 12) * 12 : 0;
  shoot(ctx, env, boardOf(env, sh.board), (sh.z0 + (sh.z1 - sh.z0) * ease(t)) * punch, sh.fx, sh.fy, Math.sin(frame * 2.1) * shk, Math.cos(frame * 2.7) * shk);
  // the Black Mist: rises over the isles during the Ruin, drifts elsewhere
  let ml = sh.mist ?? 0; if (sh.id === "ruin") ml = 0.1 + 0.45 * ease(t * 1.4);
  mist(ctx, env, ml + (ml ? 0.04 * Math.sin(frame * 0.07) : 0), frame);
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0);
  motes(ctx, frame, !!sh.warm);
  if (false) { const pulse = 0.5 + 0.5 * Math.sin(frame * 0.18), z = sh.z0 + (sh.z1 - sh.z0) * ease(t); [[466, 1023], [614, 1023]].forEach(([x, y]) => { const X = sh.fx + (x - sh.fx) * z, Y = sh.fy + (y - sh.fy) * z, g = ctx.createRadialGradient(X, Y, 0, X, Y, 70 * z); g.addColorStop(0, `rgba(90,200,255,${0.2 + 0.25 * pulse})`); g.addColorStop(1, "rgba(90,200,255,0)"); ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = g; ctx.beginPath(); ctx.arc(X, Y, 70 * z, 0, TAU); ctx.fill(); }); ctx.globalCompositeOperation = "source-over"; }
  if (sh.flash && local < 9) { ctx.fillStyle = `rgba(255,236,200,${0.8 * (1 - local / 9)})`; ctx.fillRect(0, 0, W, H); }
  // vignette keeps the eye in
  const vg = ctx.createRadialGradient(540, 1000, 500, 540, 1000, 1250); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.45)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  if (sh.label) label(ctx, sh.label, ease(local / 8) * (1 - ease((local - 75) / 10)));
  // the title card
  if (sh.id === "title" && frame >= TITLE - 2) {
    const p = back((frame - DECHU + 2) / 7); const dk = ease((frame - TITLE) / 10), g = ctx.createLinearGradient(0, 1100, 0, 1920); g.addColorStop(0, "rgba(5,8,12,0)"); g.addColorStop(1, `rgba(5,8,12,${0.8 * dk})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (frame >= DECHU - 2) { ctx.save(); ctx.translate(540, 1560); const s = 1.6 - 0.6 * p; ctx.scale(s, s); ctx.globalAlpha = clamp((frame - DECHU + 2) / 3); ctx.font = SERIF(190); ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round"; ctx.strokeStyle = "#1a1018"; ctx.lineWidth = 18; ctx.strokeText("SETT", 0, 0); ctx.shadowColor = "rgba(70,255,190,0.9)"; ctx.shadowBlur = 40; ctx.fillStyle = "#8cffd9"; ctx.fillText("SETT", 0, 0); ctx.shadowBlur = 0; ctx.fillStyle = "#d9fff2"; ctx.fillText("SETT", 0, -4); ctx.restore();
      const q = back((frame - DECHU - 8) / 6); if (q > 0) { ctx.save(); ctx.translate(540, 1710); ctx.rotate(-0.02); ctx.scale(q, q); ctx.font = SANS(64); ctx.textAlign = "center"; ctx.textBaseline = "middle"; const tw = ctx.measureText("LE PATRON").width + 60; ctx.fillStyle = "#f2d23a"; ctx.fillRect(-tw / 2, -46, tw, 92); ctx.strokeStyle = "#1a1018"; ctx.lineWidth = 6; ctx.strokeRect(-tw / 2, -46, tw, 92); ctx.fillStyle = "#1a1018"; ctx.fillText("LE PATRON", 0, 4); ctx.restore(); } }
  }
  if (sh.id === "end") { const q = back(local / 8); ctx.save(); ctx.translate(540, 1560); ctx.scale(q, q); ctx.font = SANS(72); ctx.textAlign = "center"; ctx.textBaseline = "middle"; const tw = ctx.measureText("ABONNE-TOI").width + 70; ctx.fillStyle = "#f2d23a"; ctx.fillRect(-tw / 2, -54, tw, 108); ctx.strokeStyle = "#1a1018"; ctx.lineWidth = 7; ctx.strokeRect(-tw / 2, -54, tw, 108); ctx.fillStyle = "#1a1018"; ctx.fillText("ABONNE-TOI", 0, 4); ctx.font = SANS(40); ctx.fillStyle = "#d9fff2"; ctx.fillText("LORE LOL · ÉPISODE 3", 0, 110); ctx.restore(); }
  caption(ctx, frame);
  ctx.restore();
};

export const settLore: Film = {
  meta: { title: "Sett · le lore complet (LoL lore #3)", W, H, fps: FPS, bpm: 120, durationFrames: N, raster: "cpu", kind: "story", poster: CUES[1].f + 60 },
  assets: { images: {} },
  shots: SHOTS.map((s, i) => { const f0 = CUES[i].f, f1 = i + 1 < CUES.length ? CUES[i + 1].f : N; return { id: s.id, start: f0, end: f1, draw: (c: Ctx, l: number, e: Env) => draw(c, l + f0, e) }; }),
};
