import sys, json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
SPM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
# 3 hooks : 1 "A whale swallows you whole. What would REALLY happen?" (retenu) / 2 "Why you couldn't survive inside a whale." / 3 "Could a whale really swallow you? Not how you think."
L=[
("A whale swallows you whole. What would REALLY happen?",0.98,0.12),
("Good news first. The biggest whales physically can't.",1.0,0.18),
("A blue whale is the largest animal ever. But its throat is only about the size of a grapefruit.",1.0,0.2),
("These giants eat tiny krill, strained through bristles called baleen.",1.0,0.2),
("So if one scoops you up, it's an accident. Not a meal.",1.0,0.2),
("In 2021, a lobster diver off Cape Cod was caught in a humpback's mouth for about thirty seconds.",1.0,0.2),
("Then the whale spat him out. He survived.",1.0,0.22),
("Now the one people fear: the sperm whale.",1.0,0.2),
("Its throat is wider, and it hunts giant squid in the deep.",1.0,0.2),
("In theory, it could swallow a person. But there is no confirmed case, ever.",1.0,0.2),
("And the famous stories of men surviving inside one? Myths.",1.0,0.2),
("Inside a whale's stomach there is no air, and powerful digestive acid.",1.0,0.2),
("So why don't whales hunt us? We're not on the menu. They eat fish, krill and squid.",1.0,0.2),
("If a whale surfaces near your boat, stay calm.",1.0,0.2),
("Cut the engine, don't swim toward it, and let it pass.",1.0,0.2),
("In the US, the rule is to stay at least a hundred yards away.",1.0,0.2),
("So could you survive being swallowed? You'd almost never be in that spot.",1.0,0.2),
("But which giant would you most want to meet? Tell me in the comments.",0.98,0.0),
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
sf.write('WH_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('WH_timing.json','w'),indent=1)
for i,p in enumerate(phr): print(i,p['start'],p['end'],p['text'][:40])
