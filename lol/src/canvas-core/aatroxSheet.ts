// look sheet of every new board of the Aatrox lore film, one per second (review only)
import type { Ctx, Env } from "./core";
import type { Film } from "./film";
import { sceneLayer, type Scene } from "./coverKit";
import * as S from "./aatroxScenes";
const LIST: [string, () => Scene][] = [["hero", S.hero], ["ascended", S.ascended], ["void", S.voidWar], ["fall", S.fall], ["war", S.war], ["targon", S.targon], ["sealed", S.sealed], ["host", S.host], ["husks", S.husks], ["pantheon", S.pantheon], ["oblivion", S.oblivion], ["roam", S.roam]];
const memo: Record<string, Scene> = {};
export const aatroxSheet: Film = {
  meta: { title: "Aatrox lore · boards", W: 1080, H: 1920, fps: 30, bpm: 120, durationFrames: LIST.length * 30, raster: "cpu" },
  assets: { images: {} },
  shots: LIST.map(([id, mk], i) => ({ id, start: i * 30, end: (i + 1) * 30, draw: (ctx: Ctx, _f: number, env: Env) => { const sc = memo[id] ?? (memo[id] = mk()); const L = sceneLayer(env, sc); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); } })),
};
