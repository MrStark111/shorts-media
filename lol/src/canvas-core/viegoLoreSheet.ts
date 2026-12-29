// look sheet of every new board of the Viego lore film, one per second (review only)
import type { Ctx, Env } from "./core";
import type { Film } from "./film";
import { sceneLayer, type Scene } from "./coverKit";
import * as S from "./viegoLoreScenes";
const LIST: [string, () => Scene][] = [["isolde", S.isoldeMeet], ["poison", S.poison], ["bed", () => S.bed(false)], ["dead", () => S.bed(true)], ["ship", S.ship], ["isles", () => S.isles(false)], ["ruin", () => S.isles(true)], ["rise", S.rise], ["stab", S.stab], ["thresh", S.threshWakes], ["soul", () => S.soul(false)], ["alone", () => S.soul(true)]];
const memo: Record<string, Scene> = {};
export const viegoLoreSheet: Film = {
  meta: { title: "Viego lore · boards", W: 1080, H: 1920, fps: 30, bpm: 120, durationFrames: LIST.length * 30, raster: "cpu" },
  assets: { images: {} },
  shots: LIST.map(([id, mk], i) => ({ id, start: i * 30, end: (i + 1) * 30, draw: (ctx: Ctx, _f: number, env: Env) => { const sc = memo[id] ?? (memo[id] = mk()); const L = sceneLayer(env, sc); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.canvas as CanvasImageSource, 0, 0); } })),
};
