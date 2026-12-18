import sys, json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
SPM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
# 3 hooks : 1 "A wildfire is racing toward you. What would REALLY happen?" (retenu) / 2 "Never run uphill from a fire. Here's why." / 3 "You can't outrun a wildfire. Remember one word."
L=[
("You're caught in a blizzard. Visibility: zero. What would REALLY happen?",0.97,0.12),
("Not what the movies show.",1.0,0.18),
("Remember one rule: stay put.",1.0,0.18),
("In a whiteout, you can't see your own hand.",1.0,0.2),
("And without landmarks, people walk in circles, even when they swear they're walking straight.",1.0,0.2),
("Step one: never leave your car.",1.0,0.2),
("Many people are found just yards from safety.",1.0,0.2),
("Tie something bright to the antenna, and switch on your hazard lights.",1.0,0.2),
("Step two: keep warm, carefully.",1.0,0.18),
("Run the engine for about ten minutes every hour.",1.0,0.2),
("But first, clear the tailpipe of snow. Exhaust can fill the car with carbon monoxide.",1.0,0.2),
("And crack a window, just a little.",1.0,0.2),
("Step three: stay dry.",1.0,0.18),
("Wet clothes steal heat much faster than dry ones.",1.0,0.2),
("Layers trap air. Wrap up in blankets, floor mats, anything you have.",1.0,0.2),
("No car? Here's the surprise. Don't keep walking.",1.0,0.2),
("Find a gap in the trees, or dig a shelter in the snow, out of the wind.",1.0,0.2),
("Insulate from the ground, because the ground steals heat too.",1.0,0.2),
("Don't eat snow. It chills you from the inside.",1.0,0.2),
("Move your arms and legs a little, but don't work up a sweat.",1.0,0.2),
("The warning sign: if the shivering stops, that's an emergency.",1.0,0.2),
("So could you survive? Yes, if you stay put, stay dry, and stay visible.",1.0,0.2),
("But the wind is rising. What's your move?",0.97,0.0),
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
sf.write('BZ_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('BZ_timing.json','w'),indent=1)
for i,p in enumerate(phr): print(i,round(p['start'],1),p['text'][:40])
