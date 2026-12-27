# Voix ElevenLabs (Kevan, eleven_v4, balises d'émotion) -> unknown_voice.wav + unknown_timing.json.
# Mots et temps : transcription Scribe (eleven/unknown_words.txt, balises retirées), répartis sur les phrases
# du script par le nombre de mots de chaque phrase.
import json,subprocess,numpy as np,soundfile as sf
from unknown_script import LINES
SR=48000; LEAD=0.25
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','eleven/unknown_v4.mp3','-ar',str(SR),'-ac','1','/tmp/_u.wav'],check=True)
a,_=sf.read('/tmp/_u.wav'); a=np.concatenate([np.zeros(int(LEAD*SR)),a]); sf.write('unknown_voice.wav',a.astype(np.float32),SR)
toks=[]
for it in open('eleven/unknown_words.txt',encoding='utf8').read().strip().split('|'):
    w,s,e=it.rsplit(' ',2); toks.append((w,float(s)+LEAD,float(e)+LEAD))
P=[];Wd=[];k=0
for i,(sc,txt,_) in enumerate(LINES):
    ws=txt.split(); seg=toks[k:k+len(ws)]; k+=len(ws)
    assert [x[0] for x in seg]==ws,(i,ws,[x[0] for x in seg])
    for w,s,e in seg: Wd.append(dict(p=i,w=w,start=round(s,3),end=round(e,3)))
    P.append(dict(i=i,scene=sc,text=txt,start=round(seg[0][1],3),end=round(seg[-1][2],3)))
assert k==len(toks)
json.dump(dict(duration=round(len(a)/SR,3),phrases=P,words=Wd),open('unknown_timing.json','w'),ensure_ascii=False,indent=1)
print(len(a)/SR,len(Wd))
