# revoice.py DIR PREFIX : nouvelle voix am_liam calée phrase par phrase sur l'ancien timing -> DIR/PREFIX_raw.wav
import sys, json, subprocess, numpy as np, soundfile as sf, os
from kokoro_onnx import Kokoro
d, pre = sys.argv[1], sys.argv[2]; V = sys.argv[3] if len(sys.argv)>3 else 'am_liam'; BASE = float(sys.argv[4]) if len(sys.argv)>4 else 1.05; PITCH = float(sys.argv[5]) if len(sys.argv)>5 else 1.0; LIM = int(sys.argv[6]) if len(sys.argv)>6 else 999; OUT = sys.argv[7] if len(sys.argv)>7 else f'{d}/{pre}_raw.wav'
TM = json.load(open(f'{d}/{pre}_timing.json')); SR = 24000
k = Kokoro('/tmp/kk/kokoro.onnx', '/tmp/kk/voices.bin')
def trim(s):
    a = np.abs(s); i = np.where(a > 0.01)[0]
    return s[max(0, i[0]-200):i[-1]+400] if len(i) else s
out = np.zeros(int(SR*(TM['duration']+0.3))); rep = []
for p in TM['phrases'][:LIM]:
    tgt = p['end']-p['start']; txt = p['text']
    s, _ = k.create(txt, voice=V, speed=BASE, lang='en-us'); s = trim(s)
    r = len(s)/SR/tgt
    if r > 1.25 or r < 0.85:
        s, _ = k.create(txt, voice=V, speed=float(np.clip(BASE*r, 0.8, 1.4)), lang='en-us'); s = trim(s); r = len(s)/SR/tgt
    sf.write('/tmp/rv_a.wav', s, SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/rv_a.wav','-af',f'rubberband=tempo={r:.4f}:pitch={PITCH}:formant=preserved','-ar',str(SR),'/tmp/rv_b.wav'], check=True)
    s2, _ = sf.read('/tmp/rv_b.wav'); s2 = s2[:int(tgt*SR)]
    i0 = int(p['start']*SR); out[i0:i0+len(s2)] += s2; rep.append(round(r, 2))
end = TM['phrases'][min(LIM,len(TM['phrases']))-1]['end'] if LIM<999 else TM['duration']; sf.write(OUT, out[:int(end*SR)+SR//2], SR)
print(pre, 'tempo fixes', min(rep), max(rep))
