// look sheet of every new board of the Sett lore film, one per second (review only)
import type { Ctx, Env } from "./core";
import type { Film } from "./film";
import { sceneLayer, type Scene } from "./coverKit";
import * as S from "./settScenes";
const LIST: [string, () => Scene][] = [["hero", S.hero()], ["union", S.union], ["leave", S.leave], ["bully", S.bully], ["hut", S.hut], ["night", S.night], ["pit", S.pit], ["coins", S.coins], ["shut", S.doors(false)], ["open", S.doors(true)], ["throne", S.throne], ["dock", S.dock], ["home", S.home], ["cast", S.cast]];
const memo: Record<string, Scene> = {};
export const settSheet: Film = {
  meta: { title: "Sett lore · boards", W: 1080, H: 1920, fps: 30, bpm: 120, durationFrames: LIST.length * 30, raster: "cpu" },
  assets: { images: {} },
  shots: LIST.map(([id, mk], i) => ({ id, start: i * 30, end: (i + 1) * 30, draw: (ctx: Ctx, _f: number, env: Env) => { const sc = memo[id] ?? (memo[id] = mk()); const L = sceneLayer(env, sc); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); } })),
};
