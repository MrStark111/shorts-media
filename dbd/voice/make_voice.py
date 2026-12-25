import json, re, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0,'.')
from legion_script import LINES
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/kk/kokoro.onnx','/tmp/kk/voices.bin'); SR=24000
def trim(s):
    i=np.where(np.abs(s)>0.01)[0]; return s[max(0,i[0]-150):i[-1]+300]
LEAD=0.25
out=[np.zeros(int(SR*LEAD))]; t=LEAD; ph=[]
for n,(scene,txt) in enumerate(LINES):
    s,_=k.create(txt,voice='ff_siwis',speed=1.04,lang='fr-fr'); s=trim(s)
    sf.write('/tmp/l_a.wav',s,SR)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/l_a.wav','-af','rubberband=pitch=0.92:formant=preserved,highpass=f=70','-ar',str(SR),'/tmp/l_b.wav'],check=True)
    s,_=sf.read('/tmp/l_b.wav')
    nxt = LINES[n+1][0] if n+1<len(LINES) else None
    gap = 0.55 if nxt!=scene else 0.28
    if n==0: gap=0.45
    ph.append(dict(i=n,scene=scene,text=txt,start=round(t,3),end=round(t+len(s)/SR,3)))
    out.append(s); t+=len(s)/SR; out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); y=y/np.max(np.abs(y))*0.89; sf.write('legion_voice.wav',y,SR)
words=[]
for p in ph:
    ws=p['text'].split(); wt=[len(re.sub(r'[^A-Za-zÀ-ÿ0-9]','',x))+1.6+(3 if x[-1] in '.,:' else 0) for x in ws]; tt=p['start']
    for x,w in zip(ws,wt):
        d=(p['end']-p['start'])*w/sum(wt); words.append(dict(w=x,p=p['i'],start=round(tt,3),end=round(tt+d,3))); tt+=d
json.dump(dict(duration=round(len(y)/SR,3),phrases=ph,words=words),open('legion_timing.json','w'),indent=1,ensure_ascii=False)
print('dur',round(len(y)/SR,2))
sc={}
for p in ph: sc.setdefault(p['scene'],[p['start'],p['end']]); sc[p['scene']][1]=p['end']
for s,(a,b) in sc.items(): print(f"{s:8s} {a:6.2f} {b:6.2f}")
