// VIEGO · opening. During the style pick, each beat-long shot is one candidate hand of the same
// frame (look sheet). Once a hand is chosen, this becomes the film.
import type { Film } from "./film";
import { LOOKS } from "./viegoLooks";

const FPS = 30, BPM = 60, BEAT = 30;
const shots = LOOKS.map((l, i) => ({ id: l.id, start: i * BEAT, end: (i + 1) * BEAT, draw: l.draw }));

export const viegoIntro: Film = {
  meta: { title: "Viego · look sheet", W: 1080, H: 1920, fps: FPS, bpm: BPM, durationFrames: shots.length * BEAT, raster: "cpu" },
  assets: { images: {} },
  shots,
};
