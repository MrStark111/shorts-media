import sys, json, numpy as np, soundfile as sf, re
from kokoro_onnx import Kokoro
SPM=float(sys.argv[1]) if len(sys.argv)>1 else 1.0
# 3 hooks : 1 "Adrift on a raft. One sip of seawater could kill you faster." (retenu) / 2 "Water everywhere, and drinking it kills you." / 3 "Why you can never drink the ocean."
L=[
("Adrift on a raft. One sip of seawater could kill you faster.",0.98,0.12),
("Why? Wait for the trap. It starts before you're even thirsty.",1.0,0.18),
("Seawater is about three and a half percent salt.",1.0,0.18),
("Your kidneys can only make urine less salty than that.",1.0,0.2),
("So to flush the salt, your body burns more water than you drank.",1.0,0.2),
("Every sip leaves you thirstier. Then come cramps, and confusion.",1.0,0.22),
("So how does anyone survive out there?",1.0,0.2),
("In 1942, sailor Poon Lim drifted alone for a hundred and thirty three days.",1.0,0.2),
("He never drank the sea. He caught rain, and he caught fish.",1.0,0.22),
("Rule one: never drink seawater. Not even a little.",1.0,0.2),
("Rule two: stay in the shade. Sweat is water you can't replace.",1.0,0.2),
("Rule three: catch rain and morning dew with any cloth or container.",1.0,0.2),
("Ration your fresh water. Small sips, never all at once.",1.0,0.2),
("Rule four: stay with the raft. It's far easier to spot than a swimmer.",1.0,0.2),
("And signal. A mirror, a bright cloth, a whistle. Anything that catches the sun.",1.0,0.2),
("Seawater isn't poison. Your body just can't use it.",1.0,0.22),
("So would you wait for the rain? Tell me in the comments.",0.98,0.0),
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
sf.write('SEA_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-z]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        wd=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+wd,3)}); tt+=wd
json.dump({"duration":len(y)/SR,"phrases":phr,"words":words},open('SEA_timing.json','w'),indent=1)
for i,p in enumerate(phr): print(i,p['start'],p['end'],p['text'][:40])
