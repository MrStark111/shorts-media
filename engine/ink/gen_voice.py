import sys, json, subprocess, numpy as np, soundfile as sf, re
sys.path.insert(0,'/tmp/kk')
from kokoro_onnx import Kokoro
import stories
SPM=float(sys.argv[3]) if len(sys.argv)>3 else 1.0
name=sys.argv[1]; target=float(sys.argv[2]) if len(sys.argv)>2 else 61.7
L=getattr(stories,name)
k=Kokoro('/tmp/kk/k.onnx','/tmp/kk/v.bin'); SR=24000
def trim(s):
    a=np.abs(s); idx=np.where(a>0.01)[0]
    return s[max(0,idx[0]-300):idx[-1]+600] if len(idx) else s
clips=[]
for (txt,v,sp,gap) in L:
    s,sr=k.create(txt,voice=v,speed=min(1.25,sp*SPM),lang='en-us'); clips.append((trim(s),gap,txt))
def build(scale):
    out=[];ph=[];t=0.0
    for s,g,txt in clips:
        out.append(s); ph.append((txt,t,t+len(s)/SR)); t+=len(s)/SR
        out.append(np.zeros(int(SR*g*scale))); t+=g*scale
    return np.concatenate(out),ph
y,ph=build(1.0); d=len(y)/SR
print('raw dur',d,'speech only',sum(len(s) for s,_,_ in clips)/SR)
scale=1.0
if d<target:  # étire les pauses pour atteindre la durée
    tot=sum(g for _,g,_ in clips[:-1])
    scale=1+(target-d)/tot if tot else 1
    y,ph=build(scale); y=np.concatenate([y,np.zeros(max(0,int(SR*target)-len(y)))])
print('final dur',len(y)/SR,'scale',scale)
sf.write(f'{name}_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open(f'{name}_timing.json','w'),indent=1)
