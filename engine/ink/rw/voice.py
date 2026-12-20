import sys, json, numpy as np, soundfile as sf, re
sys.path.insert(0,'.')
from kokoro_onnx import Kokoro
import story as S
k=Kokoro('/tmp/kk/kokoro.onnx','/tmp/kk/voices.bin'); SR=24000
def trim(s):
    a=np.abs(s); idx=np.where(a>0.01)[0]
    return s[max(0,idx[0]-200):idx[-1]+400] if len(idx) else s
out=[];ph=[];t=0.0
for (txt,v,sp,gap,dl) in S.LINES:
    s,sr=k.create(txt.replace('...',','),voice=v,speed=min(1.3,sp),lang='en-us'); s=trim(s)
    out.append(s); ph.append((txt,t,t+len(s)/SR,v,dl)); t+=len(s)/SR
    out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); sf.write('RW_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b,v,dl) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3),"voice":v,"dlg":dl})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('RW_timing.json','w'),indent=1)
nw=sum(len(p[0].split()) for p in ph); dl=sum(len(p[0].split()) for p in ph if p[4])
print('dur',round(len(y)/SR,1),'words',nw,'wps',round(nw/(len(y)/SR),2),'dialogue words',dl,round(100*dl/nw))
for i,p in enumerate(phr): print(i,round(p['start'],1),round(p['end'],1),p['text'][:50])
