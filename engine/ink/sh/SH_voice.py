import sys, json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
SPM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
L=[
("A shark is circling you. What REALLY happens?",0.97,0.12),
("Not what the movies show.",1.0,0.18),
("Remember one word: calm.",1.0,0.18),
("First, the good news. You are not on the menu.",1.0,0.2),
("Most sharks that circle are just curious.",1.0,0.2),
("But how do they even find you?",1.0,0.2),
("They smell tiny traces in the water.",1.0,0.18),
("And they feel electricity.",1.0,0.18),
("Tiny pores called ampullae of Lorenzini pick up your body's faint electric signals.",1.0,0.2),
("So hiding is useless. It already knows you're there.",1.0,0.2),
("Step one: don't panic.",1.0,0.18),
("Wild splashing looks like a struggling fish.",1.0,0.2),
("Step two: keep your eyes on the shark.",1.0,0.2),
("Sharks like surprise. Being watched takes that away.",1.0,0.2),
("Step three: back away slowly, toward a reef, a boat, or a wall.",1.0,0.2),
("Never turn your back, and never kick wildly.",1.0,0.2),
("Now, the movie trick: punch the nose.",1.0,0.2),
("It's a myth. Aim for the eyes and gills instead.",1.0,0.2),
("But that's only if it actually bites.",1.0,0.2),
("And that almost never happens.",1.0,0.18),
("Worldwide, sharks cause only a few deaths a year.",1.0,0.2),
("Most circling ends with the shark simply leaving.",1.0,0.2),
("So could you survive? Very likely, if you stay calm.",1.0,0.2),
("But the fin is still circling. What do you do?",0.97,0.0),
]
k=Kokoro('/tmp/kk/kokoro.onnx','/tmp/kk/voices.bin'); SR=24000
def trim(s):
    a=np.abs(s); idx=np.where(a>0.01)[0]
    return s[max(0,idx[0]-200):idx[-1]+400] if len(idx) else s
out=[];ph=[];t=0.0
for txt,sp,gap in L:
    s,_=k.create(txt,voice='bm_george',speed=min(1.25,sp*SPM),lang='en-us'); s=trim(s)
    out.append(s); ph.append((txt,t,t+len(s)/SR)); t+=len(s)/SR
    out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); nw=sum(len(x[0].split()) for x in L); print('dur',len(y)/SR,'words',nw,'wpm',nw/(len(y)/SR)*60)
sf.write('SH_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('SH_timing.json','w'),indent=1)
