# Voix ElevenLabs (Kevan, eleven_v4, balises d'émotion) -> trapper_voice.wav + trapper_timing.json.
# Mots et temps : transcription Scribe alignée (eleven/trapper_words.txt, une ligne par phrase du script).
import json,subprocess,numpy as np,soundfile as sf
from trapper_script import LINES
SR=48000; LEAD=0.25
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','eleven/trapper_v4.mp3','-ar',str(SR),'-ac','1','/tmp/_t.wav'],check=True)
a,_=sf.read('/tmp/_t.wav'); a=np.concatenate([np.zeros(int(LEAD*SR)),a])
sf.write('trapper_voice.wav',a.astype(np.float32),SR)
rows=[l for l in open('eleven/trapper_words.txt',encoding='utf8').read().strip().split('\n')]; assert len(rows)==len(LINES),(len(rows),len(LINES))
P=[];Wd=[]
for i,(row,(sc,txt,_)) in enumerate(zip(rows,LINES)):
    ws=[]
    for it in row.split('|'):
        parts=it.rsplit(' ',2); w,s,e=parts[0],float(parts[1])+LEAD,float(parts[2])+LEAD; ws.append(dict(p=i,w=w,start=round(s,3),end=round(e,3)))
    Wd+=ws; P.append(dict(i=i,scene=sc,text=txt,start=ws[0]['start'],end=ws[-1]['end']))
json.dump(dict(duration=round(len(a)/SR,3),phrases=P,words=Wd),open('trapper_timing.json','w'),ensure_ascii=False,indent=1)
print(len(a)/SR, len(Wd))
