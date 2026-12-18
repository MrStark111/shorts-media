import sys, json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
SPM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
# 3 hooks : 1 "A wildfire is racing toward you. What would REALLY happen?" (retenu) / 2 "Never run uphill from a fire. Here's why." / 3 "You can't outrun a wildfire. Remember one word."
L=[
("A wildfire is racing toward you. What would REALLY happen?",0.97,0.12),
("Not what the movies show.",1.0,0.18),
("Remember one word: black.",1.0,0.18),
("First, the hard truth. You can't outrun it.",1.0,0.2),
("A grass fire can move faster than you can run.",1.0,0.2),
("And uphill? Fire sprints up slopes.",1.0,0.2),
("Step one: leave early. Always.",1.0,0.2),
("Embers can fly a mile ahead of the flames, and start new fires.",1.0,0.2),
("So never wait until you can see it.",1.0,0.2),
("But say you're trapped on foot.",1.0,0.18),
("Step two: don't run uphill, and stay out of narrow canyons.",1.0,0.2),
("They act like chimneys for fire.",1.0,0.2),
("Step three: look for the black.",1.0,0.18),
("Ground that already burned has nothing left to burn.",1.0,0.2),
("A big bare clearing, or a lake, works too.",1.0,0.2),
("Here's the surprise. Flames aren't the main killer.",1.0,0.2),
("Heat and smoke are.",1.0,0.2),
("So stay low, and cover your mouth with a wet cloth.",1.0,0.2),
("Trapped in a car? Don't flee on foot.",1.0,0.2),
("Park away from trees, windows up, vents closed.",1.0,0.2),
("Lie on the floor under a blanket, while the front passes.",1.0,0.2),
("It only lasts minutes. Radiant heat is what hurts.",1.0,0.2),
("So could you survive? Maybe, if you leave early and head for the black.",1.0,0.2),
("But the smoke is already here. What's your move?",0.97,0.0),
]
k=Kokoro('/tmp/kk/k.onnx','/tmp/kk/v.bin'); SR=24000
def trim(s):
    a=np.abs(s); idx=np.where(a>0.01)[0]
    return s[max(0,idx[0]-200):idx[-1]+400] if len(idx) else s
out=[];ph=[];t=0.0
for txt,sp,gap in L:
    s,_=k.create(txt,voice='bm_george',speed=min(1.25,sp*SPM),lang='en-us'); s=trim(s)
    out.append(s); ph.append((txt,t,t+len(s)/SR)); t+=len(s)/SR
    out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); nw=sum(len(x[0].split()) for x in L); print('dur',len(y)/SR,'words',nw,'wpm',nw/(len(y)/SR)*60)
sf.write('WF_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('WF_timing.json','w'),indent=1)
for i,p in enumerate(phr): print(i,round(p['start'],1),p['text'][:40])
