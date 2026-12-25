import { Ctx, Env } from "./core";
import { Film } from "./film";
import { fieldOf } from "./legionScene";
import { LOOKS } from "./legionLooks";

// THE LEGION · opening. During the style pick, each beat-long shot is one candidate hand of the
// same frame (look sheet). Once a hand is chosen, this becomes the film.
const FPS = 30, BPM = 60, BEAT = 30;

const debugTone = (ctx: Ctx, _f: number, env: Env) => {
  const F = fieldOf(env), k = env.scale, L = env.canvas(F.w, F.h), img = L.ctx.createImageData(F.w, F.h);
  for (let i = 0; i < F.w * F.h; i++) { const v = Math.round(F.tone[i] * 255); img.data[i * 4] = Math.min(255, v + F.red[i] * 120); img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255; }
  L.ctx.putImageData(img, 0, 0); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0, F.w * k, F.h * k);
};

const shots = [{ id: "tone", draw: debugTone }, ...LOOKS.map((l) => ({ id: l.id, draw: l.draw }))].map((s, i) => ({ id: s.id, start: i * BEAT, end: (i + 1) * BEAT, draw: (ctx: Ctx, local: number, env: Env) => s.draw(ctx, local, env) }));

export const legionIntro: Film = {
  meta: { title: "The Legion · opening (look sheet)", W: 1080, H: 1920, fps: FPS, bpm: BPM, durationFrames: shots.length * BEAT, raster: "cpu" },
  assets: { images: {} },
  shots,
};
