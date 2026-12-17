import sys, json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
SPM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
L=[
("What would REALLY happen if you fell into a black hole?",0.97,0.12),
("It depends on who's watching.",0.97,0.2),
("You drift closer. Nothing feels strange.",1.0,0.2),
("Then you cross the event horizon.",1.0,0.2),
("It's not a wall. Just a point of no return.",1.0,0.2),
("Inside, even light can't escape.",0.98,0.22),
("Now watch from far away.",0.98,0.2),
("To a friend outside, you start to slow down.",1.0,0.2),
("Your clock ticks slower. Your light fades to red.",1.0,0.2),
("You freeze at the edge, and never seem to cross.",0.98,0.22),
("But for you, nothing stops.",0.98,0.2),
("Your own watch ticks normally.",1.0,0.22),
("The real problem is gravity.",0.98,0.2),
("It pulls your feet harder than your head.",1.0,0.2),
("You stretch. Longer. Thinner.",0.95,0.2),
("Physicists call it spaghettification.",0.98,0.22),
("But size changes everything.",0.98,0.2),
("A small, stellar black hole tears you apart before the horizon.",1.0,0.2),
("A supermassive one is gentler at the edge.",1.0,0.2),
("You'd cross it alive, and never notice.",0.98,0.22),
("Inside, the center isn't a place. It's a moment in your future.",0.98,0.22),
("Then you hit the singularity, and physics breaks.",1.0,0.22),
("So which story is true?",0.98,0.2),
("Both. Your friend saw you freeze. You felt yourself fall.",1.0,0.22),
("Would you have survived?",0.98,0.15),
("Tell me in the comments.",1.0,0.15),
("What would really happen...",0.9,0.0),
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
y=np.concatenate(out); print('dur',len(y)/SR,'words',sum(len(x[0].split()) for x in L))
sf.write('BH_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('BH_timing.json','w'),indent=1)
