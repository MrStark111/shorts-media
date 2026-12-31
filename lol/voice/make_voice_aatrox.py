# Aatrox lore ep.4: narration (ElevenLabs Kevan) cut into sentences, with Sett's French voicelines between them.
# French voicelines (the user's file, League of Legends) placed between them. -> lore_voice.wav + lore_timing.json
import json, subprocess, numpy as np, soundfile as sf
from aatrox_words import NARR, VL, parse
SR = 48000; LEAD = 0.3; GAP = 0.32; VGAP = 0.42
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'eleven/aatrox_lore_v4.mp3', '-ar', str(SR), '-ac', '1', '/tmp/_n.wav'], check=True)
narr, _ = sf.read('/tmp/_n.wav')
NL = [parse(l) for l in NARR.split('\n')]
# the order of the film: (kind, index or voiceline, scene id)
ORDER = [('v', 'a1', 'hook'), ('n', 0, 'title'), ('n', 1, 'ascend'), ('v', 'a4', 'stars'), ('n', 2, 'void'), ('v', 'a2', 'light'), ('n', 3, 'fall'), ('v', 'a6', 'shurima'),
         ('n', 4, 'war'), ('v', 'a5', 'name'), ('n', 5, 'targon'), ('v', 'a8', 'zoe'), ('n', 6, 'sealed'), ('v', 'a13', 'patience'), ('n', 7, 'host'), ('v', 'a9', 'flesh'),
         ('n', 8, 'rage'), ('v', 'a7', 'kindness'), ('n', 9, 'pantheon'), ('v', 'a11', 'worm'), ('n', 10, 'today'), ('v', 'a12', 'oblivion'), ('n', 11, 'stood'), ('v', 'a3', 'embrace'),
         ('n', 12, 'roam'), ('v', 'a10', 'death'), ('n', 13, 'end'), ('v', 'a14', 'sting')]
def fade(x):
    k = int(0.012 * SR); f = np.ones(len(x)); f[:k] = np.linspace(0, 1, k); f[-k:] = np.linspace(1, 0, k); return x * f
out = [np.zeros(int(LEAD * SR))]; t = LEAD; segs = []; words = []
for kind, ref, scene in ORDER:
    if kind == 'n':
        ws = NL[ref]; a = max(0, ws[0][1] - 0.08); b = ws[-1][2] + 0.12; clip = narr[int(a * SR):int(b * SR)]; off = a; gain = 1.0
    else:
        off, s = VL[ref]; ws = parse(s); clip, _ = sf.read(f'aatrox/lines/{ref}.wav'); gain = 1.0
        if t > LEAD: out.append(np.zeros(int((VGAP - GAP) * SR))); t += VGAP - GAP
    clip = fade(clip * gain); start = t
    for w, s0, s1 in ws: words.append(dict(seg=len(segs), w=w, start=round(start + s0 - off, 3), end=round(start + s1 - off, 3), v=kind == 'v'))
    segs.append(dict(i=len(segs), kind=kind, ref=ref, scene=scene, start=round(start, 3), end=round(start + len(clip) / SR, 3), text=' '.join(w for w, _, _ in ws)))
    out.append(clip); t += len(clip) / SR
    g = VGAP if kind == 'v' else GAP; out.append(np.zeros(int(g * SR))); t += g
out.append(np.zeros(int(1.6 * SR)))
a = np.concatenate(out).astype(np.float32); sf.write('aatrox/voice.wav', a, SR)
json.dump(dict(duration=round(len(a) / SR, 3), segs=segs, words=words), open('aatrox/timing.json', 'w'), ensure_ascii=False, indent=1)
for s in segs: print(f"{s['i']:2d} {s['kind']} {s['scene']:8s} {s['start']:6.2f}-{s['end']:6.2f} {s['text'][:60]}")
print('total', len(a) / SR)
