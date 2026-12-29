// look sheet of every new board of the Pyke lore film, one per second (review only)
import type { Ctx, Env } from "./core";
import type { Film } from "./film";
import { sceneLayer, type Scene } from "./coverKit";
import * as S from "./pykeScenes";
const LIST: [string, () => Scene][] = [["hero", S.hero], ["docks", S.docks], ["harpoon", S.harpoon], ["maw", S.maw], ["cut", S.cutLine], ["sink", S.sink], ["rise", S.rise], ["alley", S.alley], ["list", S.list], ["terror", S.terror]];
const memo: Record<string, Scene> = {};
export const pykeSheet: Film = {
  meta: { title: "Pyke lore · boards", W: 1080, H: 1920, fps: 30, bpm: 120, durationFrames: LIST.length * 30, raster: "cpu" },
  assets: { images: {} },
  shots: LIST.map(([id, mk], i) => ({ id, start: i * 30, end: (i + 1) * 30, draw: (ctx: Ctx, _f: number, env: Env) => { const sc = memo[id] ?? (memo[id] = mk()); const L = sceneLayer(env, sc); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); } })),
};
