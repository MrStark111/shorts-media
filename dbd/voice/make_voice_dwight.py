# Dwight ep.3 narration: Microsoft Edge neural voice fr-FR-YvesNeural (male), lowered (same chain as Myers ep.2).
# Word timings come from the voice's own word boundaries (pitch shift keeps time).
import json, re, subprocess, asyncio, numpy as np, soundfile as sf, sys, certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts
sys.path.insert(0,'.')
from dwight_script import LINES
SR=24000; LEAD=0.25
async def say(txt):
    com=edge_tts.Communicate(txt,'fr-FR-YvesNeural',rate='-8%',pitch='-14Hz',boundary='WordBoundary'); audio=b''; wb=[]
    async for ch in com.stream():
        if ch['type']=='audio': audio+=ch['data']
        elif ch['type']=='WordBoundary': wb.append((ch['offset']/1e7,(ch['offset']+ch['duration'])/1e7,ch['text']))
    open('/tmp/l_e.mp3','wb').write(audio); return wb
out=[np.zeros(int(SR*LEAD))]; t=LEAD; ph=[]; words=[]
for n,(scene,txt) in enumerate(LINES):
    wb=asyncio.run(say(txt))
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/l_e.mp3','-af','rubberband=pitch=0.95:formant=preserved,highpass=f=60,lowshelf=f=180:g=3','-ac','1','-ar',str(SR),'/tmp/l_b.wav'],check=True)
    s,_=sf.read('/tmp/l_b.wav'); i=np.where(np.abs(s)>0.01)[0]; i0=max(0,i[0]-150); s=s[i0:i[-1]+300]
    nxt = LINES[n+1][0] if n+1<len(LINES) else None
    gap = 0.55 if nxt!=scene else 0.3
    ph.append(dict(i=n,scene=scene,text=txt,start=round(t,3),end=round(t+len(s)/SR,3)))
    toks=txt.split(); norm=lambda x: re.sub(r"[^\wÀ-ÿ']",'',x).lower()
    j=0; tw=[]
    for a,b,w in wb:   # map each boundary to the script token(s) it covers
        while j<len(toks) and norm(toks[j])=='' : j+=1
        if j<len(toks): tw.append((toks[j],a,b)); j+=1
    if j!=len(toks): print('WARN token mismatch',n,len(toks),len(wb),[w for *_,w in wb])
    for k,(w,a,b) in enumerate(tw):
        st=t+a-i0/SR; en=t+b-i0/SR; words.append(dict(w=w,p=n,start=round(st,3),end=round(en,3)))
    out.append(s); t+=len(s)/SR; out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); y=y/np.max(np.abs(y))*0.89; sf.write('dwight_voice.wav',y,SR)
json.dump(dict(duration=round(len(y)/SR,3),phrases=ph,words=words),open('dwight_timing.json','w'),indent=1,ensure_ascii=False)
print('dur',round(len(y)/SR,2))
for p in ph: print(f"{p['scene']:9s} {p['start']:6.2f} {p['end']:6.2f}")
