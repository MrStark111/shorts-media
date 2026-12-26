# Voix ElevenLabs (Kevan, eleven_v4 + balises d'émotion) recalée phrase par phrase sur la timeline
# existante : chaque phrase démarre là où démarrait la phrase Edge, donc la vidéo ne change pas.
# Bornes de phrases = alignement Scribe, affinées sur le silence le plus proche.
import json,subprocess,re,sys,numpy as np,soundfile as sf
B={'myers':[0.08,4.40,7.28,11.99,15.44,21.43,25.28,27.92,32.80,36.55,43.60,49.68,53.36,58.16,61.76,65.99,68.47,71.67,75.20,77.70,79.35,82.23,84.47,90.40,95.44,97.44],
   'dwight':[0.22,4.06,9.51,15.04,20.76,25.03,31.20,36.62,42.00,48.61,52.36,59.04,64.08,68.88,73.92,77.76,82.48,85.68,90.80,95.68,99.36,102.29]}
name=sys.argv[1]; SR=48000
src=f'eleven/{name}_v4.mp3'
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-ar',str(SR),'-ac','1','/tmp/_e.wav'],check=True)
a,_=sf.read('/tmp/_e.wav'); dur=len(a)/SR
o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/_e.wav','-af','silencedetect=noise=-42dB:d=0.08','-f','null','-'],capture_output=True,text=True).stderr
S=list(zip(map(float,re.findall(r'silence_start: ([\d.]+)',o)),map(float,re.findall(r'silence_end: ([\d.]+)',o))))
T=json.load(open(f'{name}_timing.json')); P=T['phrases']; starts=B[name]; assert len(starts)==len(P)
cuts=[0.0]
for b in starts[1:]:
    near=[s for s in S if s[1]>b-0.7 and s[0]<b+0.4]
    cuts.append(max(near,key=lambda s:s[1]-s[0])[0]+0.04 if near else b-0.05)
cuts.append(dur)
def trim(x):
    e=np.abs(x)>10**(-45/20); idx=np.where(e)[0]
    if len(idx)==0: return x
    return x[max(idx[0]-int(.03*SR),0):idx[-1]+int(.08*SR)]
total=T['duration']; out=np.zeros(int((total+3)*SR)); t=0; new=[]
for i,p in enumerate(P):
    seg=trim(a[int(cuts[i]*SR):int(cuts[i+1]*SR)])
    st=max(p['start'],t); s0=int(st*SR)
    f=np.ones(len(seg)); k=int(.01*SR); f[:k]=np.linspace(0,1,k); f[-k:]=np.linspace(1,0,k)
    out[s0:s0+len(seg)]+=seg*f; t=st+len(seg)/SR+0.15
    new.append({**p,'start':round(st,3),'end':round(st+len(seg)/SR,3)})
    print(f"{i:2d} orig {p['start']:6.2f}-{p['end']:6.2f}  new {st:6.2f}-{st+len(seg)/SR:6.2f}  {p['text'][:40]}")
out=out[:int(max(total,t)*SR)]
sf.write(f'{name}_voice.wav',out.astype(np.float32),SR)
json.dump({'duration':round(len(out)/SR,3),'phrases':new,'source':'elevenlabs Kevan eleven_v4'},open(f'eleven/{name}_timing_eleven.json','w'),indent=1,ensure_ascii=False)
