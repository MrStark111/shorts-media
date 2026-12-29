# Viego lore ep.1: narration (ElevenLabs Kevan, eleven_v4) cut into its sentences, with Viego's own
# French voicelines (the user's file, League of Legends) placed between them. -> lore_voice.wav + lore_timing.json
import json, subprocess, numpy as np, soundfile as sf
from lore_words import NARR, VL, parse
SR = 48000; LEAD = 0.3; GAP = 0.32; VGAP = 0.42
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'eleven/viego_lore_v4.mp3', '-ar', str(SR), '-ac', '1', '/tmp/_n.wav'], check=True)
narr, _ = sf.read('/tmp/_n.wav')
NL = [parse(l) for l in NARR.split('\n')]
# the order of the film: (kind, index or voiceline, scene id)
ORDER = [('v', 'v1', 'hook'), ('n', 0, 'title'), ('n', 1, 'camavor'), ('n', 2, 'crown'), ('v', 'v2', 'crown'), ('n', 3, 'isolde'), ('v', 'v3', 'isolde'),
         ('n', 4, 'poison'), ('n', 5, 'bed'), ('v', 'v4', 'bed'), ('n', 6, 'kalista'), ('n', 7, 'invade'), ('n', 8, 'stab'), ('v', 'v5', 'stab'),
         ('n', 9, 'ruin'), ('v', 'v6', 'ruin'), ('n', 10, 'thresh'), ('v', 'v7', 'thresh'), ('n', 11, 'soul'), ('v', 'v8', 'alone'), ('n', 12, 'end')]
def fade(x):
    k = int(0.012 * SR); f = np.ones(len(x)); f[:k] = np.linspace(0, 1, k); f[-k:] = np.linspace(1, 0, k); return x * f
out = [np.zeros(int(LEAD * SR))]; t = LEAD; segs = []; words = []
for kind, ref, scene in ORDER:
    if kind == 'n':
        ws = NL[ref]; a = max(0, ws[0][1] - 0.08); b = ws[-1][2] + 0.12; clip = narr[int(a * SR):int(b * SR)]; off = a; gain = 1.0
    else:
        off, s = VL[ref]; ws = parse(s); clip, _ = sf.read(f'lines/{ref}.wav'); gain = 1.0
        if t > LEAD: out.append(np.zeros(int((VGAP - GAP) * SR))); t += VGAP - GAP
    clip = fade(clip * gain); start = t
    for w, s0, s1 in ws: words.append(dict(seg=len(segs), w=w, start=round(start + s0 - off, 3), end=round(start + s1 - off, 3), v=kind == 'v'))
    segs.append(dict(i=len(segs), kind=kind, ref=ref, scene=scene, start=round(start, 3), end=round(start + len(clip) / SR, 3), text=' '.join(w for w, _, _ in ws)))
    out.append(clip); t += len(clip) / SR
    g = VGAP if kind == 'v' else GAP; out.append(np.zeros(int(g * SR))); t += g
out.append(np.zeros(int(1.6 * SR)))
a = np.concatenate(out).astype(np.float32); sf.write('lore_voice.wav', a, SR)
json.dump(dict(duration=round(len(a) / SR, 3), segs=segs, words=words), open('lore_timing.json', 'w'), ensure_ascii=False, indent=1)
for s in segs: print(f"{s['i']:2d} {s['kind']} {s['scene']:8s} {s['start']:6.2f}-{s['end']:6.2f} {s['text'][:60]}")
print('total', len(a) / SR)
