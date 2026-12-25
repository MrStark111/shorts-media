// THE LEGION · OPENING (Dead by Daylight lore series, episode 1). Series hand: coloured
// scratchboard (legionLooks.ts colourBoard), the user's pick of 2026-12-25.
//
// STORY (three sentences): A black board. A blade cuts Frank Morrison's mask out of the dark, grin
// first, then the hood, the jacket, the knife, Mount Ormond in the fog, while the caption counts it
// out: four teens, one knife, one night. The camera closes on the grin and LEGION is cut into the
// sky above him while a last drop of blood runs down the blade.
// TOKEN: the knife: it catches the light (glint), it cues the push, it holds the last drop.
// LORE: the hook is true to the official backstory (one evening, a knife passed between all four).
//
// THE GRID: 30 fps, 60 bpm (a beat is 30 frames; a score, when there is one, is fitted to these
// cues). Every cue below is a frame number on a multiple of 3.
import type { Ctx, Env, Layer, P } from "./core";
import { rng } from "./core";
import type { Film } from "./film";
import * as S from "./legionScene";
import { buildScratch, colourBoard, SANS, SERIF, HOOK, path } from "./legionLooks";

const FPS = 30, BPM = 60, N = 255;
const CUES = {
  reveal: [0, 120] as const,     // the board is cut: the mask by ~1 s (grin first), the rest by ~3.5 s (buildScratch's windows)
  box: 9,                         // the caption card slaps down already holding its first line
  lines: [9, 45, 81] as const,     // "4 ADOS." / "1 COUTEAU." / "1 NUIT."
  snap: 81,                       // "1 NUIT.": the camera snaps a step closer
  glint: [105, 129] as const,     // light runs up the finished blade, and cues the push
  push: [129, 207] as const,      // the camera closes on the grin
  boxOut: 150,                    // the card is pulled up out of frame
  title: [165, 207] as const,     // LEGION cut into the sky, row by row
  tag: 207,                       // the episode tag slaps down
  drip: [210, 249] as const,      // one last drop runs down the blade
  hold: 225,
};
(() => { const all = [CUES.box, ...CUES.lines, CUES.snap, CUES.boxOut, CUES.tag, CUES.hold, ...CUES.reveal, ...CUES.glint, ...CUES.push, ...CUES.title, ...CUES.drip]; if (all.some((f) => f % 3 || f < 0 || f > N)) throw new Error("legionIntro: cue off the grid"); })();

const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const outBack = (t: number) => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const slap = (f: number, at: number, dur = 6) => (f < at ? -1 : clamp((f - at) / dur));

// ---------------------------------------------------------------- the board and its cut order
type Rev = { board: Uint8ClampedArray; time: Uint8Array; w: number; h: number; full: Layer; work: Layer };
const revealData = (env: Env): Rev => {
  const key = "legionIntro:rev"; const got = env.cache.get(key) as Rev | undefined; if (got) return got;
  const k = env.scale, w = Math.round(S.W * k), h = Math.round(S.H * k), full = colourBoard(env, false);
  const dummy = env.canvas(w, h), rec = env.canvas(w, h); buildScratch(dummy.ctx, env, false, rec.ctx);
  // the red ink goes on the blood with "1 NUIT.": blade first, then the mask
  { const rc = rec.ctx; rc.setTransform(k, 0, 0, k, 0, 0); rc.lineCap = "round"; const dot = (dp: { c: P; r: number }, v: number) => { rc.fillStyle = `rgb(${v},${v},${v})`; rc.beginPath(); rc.ellipse(dp.c[0], dp.c[1], dp.r + 1.5, dp.r * 1.1 + 1.5, 0, 0, Math.PI * 2); rc.fill(); };
    S.bladeBlood.forEach((dp, i) => dot(dp, 84 + (i % 6))); S.maskBlood.drops.forEach((dp, i) => dot(dp, 90 + (i % 12))); [S.maskBlood.run, ...S.bladeRun].forEach((rn) => { rc.strokeStyle = "rgb(96,96,96)"; rc.lineWidth = 6; path(rc, rn, false); rc.stroke(); }); }
  rec.ctx.setTransform(1, 0, 0, 1, 0, 0); const td = rec.ctx.getImageData(0, 0, w, h).data, time = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) time[i] = td[i * 4];
  full.ctx.setTransform(1, 0, 0, 1, 0, 0); const board = full.ctx.getImageData(0, 0, w, h).data;
  const R: Rev = { board, time, w, h, full, work: env.canvas(w, h) }; env.cache.set(key, R); return R;
};
// the scene at frame f, before the camera: the board as far as it is cut, the glint, fog, the drop, the snow
const scene = (env: Env, f: number): Layer => {
  const R = revealData(env), k = env.scale;
  if (f >= CUES.reveal[1] + 2) { R.work.ctx.setTransform(1, 0, 0, 1, 0, 0); R.work.ctx.drawImage(R.full.canvas as CanvasImageSource, 0, 0); }
  else {
    const img = R.work.ctx.createImageData(R.w, R.h), d = img.data, b = R.board, t = R.time;
    for (let i = 0, j = 0; i < t.length; i++, j += 4) {
      const tt = t[i];
      if (tt <= f) { const fresh = f - tt < 3 ? 1.18 : 1; d[j] = b[j] * fresh; d[j + 1] = b[j + 1] * fresh; d[j + 2] = b[j + 2] * fresh; } // a fresh cut shows the brightest clay
      else { d[j] = 11; d[j + 1] = 10; d[j + 2] = 9; }
      d[j + 3] = 255;
    }
    R.work.ctx.setTransform(1, 0, 0, 1, 0, 0); R.work.ctx.putImageData(img, 0, 0);
  }
  const c = R.work.ctx; c.setTransform(k, 0, 0, k, 0, 0);
  // the glint: a band of light climbing the blade, clipped to it
  if (f >= CUES.glint[0] && f < CUES.glint[1]) {
    const u = ease((f - CUES.glint[0]) / (CUES.glint[1] - CUES.glint[0])), y = 1230 - u * 420;
    c.save(); path(c, S.blade); c.clip(); const g = c.createLinearGradient(0, y - 46, 0, y + 46); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255,0.9)"); g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g; c.fillRect(300, y - 50, 100, 100); c.restore();
  }
  // fog rolling through the sky: long thin cuts drifting left, never across the hood
  if (f >= 66) { const r0 = rng(808); c.save(); c.beginPath(); c.rect(0, 0, S.W, 560); S.hood.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip("evenodd"); c.lineCap = "round";
    for (let i = 0; i < 34; i++) { const y = 90 + r0() * 460, len = 120 + r0() * 260, sp = 0.5 + r0() * 0.9, x = ((r0() * 1600 - f * sp) % 1600 + 1600) % 1600 - 260, a = 0.25 + 0.35 * r0(), lw = 1.4 + r0() * 1.6, bow = -4 + r0() * 8;
      const g = c.createLinearGradient(x, 0, x + len, 0); g.addColorStop(0, "rgba(200,212,222,0)"); g.addColorStop(0.5, `rgba(200,212,222,${a})`); g.addColorStop(1, "rgba(200,212,222,0)"); c.strokeStyle = g; c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y + bow, x + len, y + 2); c.stroke(); }
    c.restore(); }
  // the last drop: runs down the blade's edge toward the guard, leaving a thin trail
  if (f >= CUES.drip[0]) { const u = ease(clamp((f - CUES.drip[0]) / (CUES.drip[1] - CUES.drip[0]))), y0 = 1000, y1 = 1190, y = y0 + (y1 - y0) * u, x = 386 - (y - 1000) * 0.02;
    c.strokeStyle = "#b3121a"; c.lineCap = "round"; c.lineWidth = 3; c.beginPath(); c.moveTo(389, y0); c.lineTo(x, y); c.stroke(); c.fillStyle = "#b3121a"; c.beginPath(); c.ellipse(x, y + 4, 5, 7, 0, 0, Math.PI * 2); c.fill(); }
  // snow: each flake a short scraped dash, falling and drifting, the board's clay tinted cold
  const r = rng(404); c.lineCap = "round";
  for (let i = 0; i < 150; i++) {
    const x0 = r() * S.W, y0 = r() * (S.H + 80), sp = 1.6 + r() * 2.8, sz = 1.4 + r() * 2.6, ph = r() * 6.28, near = r() < 0.2;
    const y = ((y0 + f * sp * (near ? 1.8 : 1)) % (S.H + 80)) - 40, x = x0 + Math.sin(f * 0.04 + ph) * 14 + f * 0.25;
    const xx = ((x % S.W) + S.W) % S.W, len = sz * (near ? 3.2 : 2.2);
    c.strokeStyle = near ? "rgba(236,241,245,0.95)" : "rgba(205,216,226,0.8)"; c.lineWidth = sz * (near ? 1.5 : 1);
    c.beginPath(); c.moveTo(xx, y); c.lineTo(xx + len * 0.3, y + len); c.stroke();
  }
  return R.work;
};

// ---------------------------------------------------------------- overlays (do not ride the camera)
const TITLE_Y = [222, 404] as const; // the rows the title occupies (logical px), in the fog above the hood
const titleStrips = (env: Env): Layer => {
  const key = "legionIntro:title"; const got = env.cache.get(key) as Layer | undefined; if (got) return got;
  const k = env.scale, L = env.canvas(Math.round(S.W * k), Math.round(S.H * k)), g = L.ctx; g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = "#000"; g.font = SERIF(204); g.textAlign = "center"; g.fillText("LEGION", 536, 392);
  // the letters are ink LEFT on the board: the knife scraped the fog around them, so each row of a
  // letter is a band of black between two hairline cuts of clay
  g.globalCompositeOperation = "source-in"; g.fillStyle = "#0b0a09"; g.beginPath(); for (let y = TITLE_Y[0]; y < TITLE_Y[1]; y += 4.4) g.rect(0, y, S.W, 3.6); g.fill();
  env.cache.set(key, L); return L;
};
const card = (c: Ctx, x: number, y: number, w: number, h: number, s: number, dy: number) => {
  c.save(); c.translate(x + w / 2, y + h / 2 + dy); c.scale(s, s); c.translate(-(x + w / 2), -(y + h / 2));
  c.fillStyle = "#f3e7b8"; c.strokeStyle = "#141110"; c.lineWidth = 5; c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); return () => c.restore();
};

const draw = (ctx: Ctx, f: number, env: Env) => {
  const k = env.scale, DW = Math.round(S.W * k), DH = Math.round(S.H * k), L = scene(env, f);
  // camera: a breath of drift, a snap on "1 NUIT.", then the push onto the grin
  const pu = ease(clamp((f - CUES.push[0]) / (CUES.push[1] - CUES.push[0]))), drift = 0.012 * (f / N);
  const sn = f >= CUES.snap ? 1 - Math.pow(1 - clamp((f - CUES.snap) / 6), 3) : 0, zoom = 1 + drift + 0.05 * sn + 0.12 * pu, cx = 592, cy = 860 - 40 * pu;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#0b0a09"; ctx.fillRect(0, 0, DW, DH);
  ctx.setTransform(zoom, 0, 0, zoom, (1 - zoom) * cx * k, (1 - zoom) * cy * k); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0);
  ctx.setTransform(k, 0, 0, k, 0, 0);
  // the caption card: slaps down with its first line, takes a line per cue, is pulled out upward
  const b = slap(f, CUES.box);
  if (b >= 0 && f < CUES.boxOut + 9) {
    const out = clamp((f - CUES.boxOut) / 9), s = 1.06 - 0.06 * outBack(b), dy = -560 * ease(out);
    const done = card(ctx, 64, 190, 600, 330, s, dy);
    ctx.fillStyle = "#141110"; ctx.font = SANS(84);
    HOOK.forEach((line, i) => { const p = slap(f, CUES.lines[i], 5); if (p < 0) return; ctx.save(); ctx.translate(96, 286 + i * 94); const z = 1.1 - 0.1 * outBack(p); ctx.scale(z, z); ctx.fillText(line, 0, 0); ctx.restore(); });
    done();
  }
  // LEGION, cut in row by row: each knife stroke runs left to right, each row a moment after the one above
  if (f >= CUES.title[0]) {
    const T = titleStrips(env), span = CUES.title[1] - CUES.title[0]; ctx.setTransform(1, 0, 0, 1, 0, 0);
    for (let y = TITLE_Y[0], j = 0; y < TITLE_Y[1]; y += 4.4, j++) { const p = clamp((f - CUES.title[0] - j * 0.4) / (span * 0.5)); if (p <= 0) continue; const x0 = 130, xr = x0 + (950 - x0) * ease(p); ctx.drawImage(T.canvas as CanvasImageSource, x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k), x0 * k, Math.floor(y * k), (xr - x0) * k, Math.ceil(4.4 * k)); }
    ctx.setTransform(k, 0, 0, k, 0, 0);
  }
  // the episode tag
  const tg = slap(f, CUES.tag);
  if (tg >= 0) { const done = card(ctx, 246, 436, 580, 84, 1.16 - 0.16 * outBack(tg), 0); ctx.fillStyle = "#141110"; ctx.font = SANS(40); ctx.textAlign = "center"; ctx.fillText("LORE DBD · ÉPISODE 1", 536, 492); ctx.textAlign = "left"; done(); }
};

export { scene as openingScene, titleStrips, card, TITLE_Y };

export const legionIntro: Film = {
  meta: {
    title: "The Legion · opening", W: 1080, H: 1920, fps: FPS, bpm: BPM, durationFrames: N, kind: "story", raster: "cpu",
    holds: [[CUES.hold, N, "end card: LEGION read, the last drop runs, snow falls"]], poster: 230,
    captions: [{ from: 9, to: 45, text: "4 ADOS." }, { from: 45, to: 81, text: "1 COUTEAU." }, { from: 81, to: 153, text: "1 NUIT." }, { from: 180, to: N, text: "LEGION · LORE DBD · ÉPISODE 1" }],
  },
  assets: { images: {} },
  shots: [{ id: "opening", start: 0, end: N, draw }],
};
