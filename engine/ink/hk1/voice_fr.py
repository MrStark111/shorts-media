import json, re, numpy as np, soundfile as sf, story_fr as S, subprocess
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/kk/kokoro-v1.0.onnx','/tmp/kk/voices-v1.0.bin'); SR=24000
def trim(s):
    i=np.where(np.abs(s)>0.01)[0]; return s[max(0,i[0]-200):i[-1]+400]
out=[];ph=[];t=0.0
for n,txt in enumerate(S.LINES):
    say=txt.replace('Hallownest','Hallo-nesst').replace('Hollow Knight','Hollo Naïte').replace(' lore ',' lor ')
    s,_=k.create(say,voice='ff_siwis',speed=1.04,lang='fr-fr'); s=trim(s)
    sf.write('/tmp/hk_a.wav',s,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/hk_a.wav','-af','rubberband=pitch=0.92:formant=preserved','-ar',str(SR),'/tmp/hk_b.wav'],check=True)
    s,_=sf.read('/tmp/hk_b.wav')
    gap=0.45 if n in (0,2,4,6) else 0.16
    out.append(s); ph.append((txt,t,t+len(s)/SR)); t+=len(s)/SR; out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); sf.write('raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-zÀ-ÿ0-9]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        d=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+d,3)}); tt+=d
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('hk1_timing.json','w'),indent=1)
nw=sum(len(p[0].split()) for p in ph); print('dur',round(len(y)/SR,1),'words',nw,'wps',round(nw/(len(y)/SR),2))
