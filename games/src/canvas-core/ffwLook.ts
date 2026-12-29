import { Ctx, Env } from "./core";
import { Film } from "./film";
import { drawMarker } from "./ffwArt";
const draw = (ctx: Ctx, local: number, env: Env) => { drawMarker(ctx, env, local); };
export const ffwLook: Film = {
  meta: { title: "ffwLook", W: 1080, H: 1920, fps: 30, bpm: 120, durationFrames: 3 },
  assets: { images: {} },
  shots: [{ id: "a", start: 0, end: 3, draw }],
};
