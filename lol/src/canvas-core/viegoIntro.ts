// VIEGO · opening. During the style pick, each beat-long shot is one candidate hand (look sheet):
// the chibi board after the user's reference (B marker, A scratchboard). Once a hand is chosen, this becomes the film.
import type { Film } from "./film";
import { BABY_LOOKS as CHIBI_LOOKS } from "./viegoBabyLooks";

const FPS = 30, BPM = 60, BEAT = 30;
const shots = CHIBI_LOOKS.map((l, i) => ({ id: l.id, start: i * BEAT, end: (i + 1) * BEAT, draw: l.draw }));

export const viegoIntro: Film = {
  meta: { title: "Viego · look sheet (chibi)", W: 1080, H: 1920, fps: FPS, bpm: BPM, durationFrames: shots.length * BEAT, raster: "cpu" },
  assets: { images: {} },
  shots,
};
