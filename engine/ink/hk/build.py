"""python3 build.py N  → voix Kokoro (ff_siwis), timing, bruitages, nappe et mix de l'épisode N (ep{N}.py)."""
import json, re, sys, subprocess, importlib, numpy as np, soundfile as sf
from scipy.signal import lfilter
N=sys.argv[1]; S=importlib.import_module(f'ep{N}'); NM=f'hk_ep{N}'
from kokoro_onnx import Kokoro
k=Kokoro('/tmp/kk/kokoro-v1.0.onnx','/tmp/kk/voices-v1.0.bin'); SR=24000
def trim(s):
    i=np.where(np.abs(s)>0.01)[0]; return s[max(0,i[0]-200):i[-1]+400]
LONG=set(getattr(S,'LONG',[])); out=[];ph=[];t=0.0
for n,L in enumerate(S.LINES):
    txt,say=(L,None) if isinstance(L,str) else L
    s,_=k.create(say or txt,voice='ff_siwis',speed=getattr(S,'SPEED',1.08),lang='fr-fr'); s=trim(s)
    sf.write(f'/tmp/h{N}_a.wav',s,SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/h{N}_a.wav','-af','rubberband=pitch=0.95:formant=preserved','-ar',str(SR),f'/tmp/h{N}_b.wav'],check=True)
    s,_=sf.read(f'/tmp/h{N}_b.wav')
    gap=0.45 if n in LONG else 0.16
    out.append(s); ph.append((txt,t,t+len(s)/SR)); t+=len(s)/SR; out.append(np.zeros(int(SR*gap))); t+=gap
y=np.concatenate(out); sf.write(f'{NM}_raw.wav',y,SR)
words=[];phr=[]
for i,(txt,a,b) in enumerate(ph):
    phr.append({"i":i,"text":txt,"start":round(a,3),"end":round(b,3)})
    ws=txt.split(); wt=[len(re.sub(r'[^A-Za-zÀ-ÿ0-9]','',x))+2 for x in ws]; tt=a
    for x,w in zip(ws,wt):
        d=(b-a)*w/sum(wt); words.append({"w":x,"p":i,"start":round(tt,3),"end":round(tt+d,3)}); tt+=d
TM={"duration":len(y)/SR,"phrases":phr,"words":words}
json.dump(TM,open(f'../../films/{NM}_timing.json','w'),indent=1); json.dump(TM,open(f'{NM}_timing.json','w'),indent=1)
print('dur',round(len(y)/SR,1),'phrases',len(phr))
# --- bruitages ---
SR2=48000; D=TM['duration']+0.05; P=lambda i: phr[i]['start']
sx=np.zeros(int(SR2*D)); rng=np.random.default_rng(7+int(N))
def lp(x,a): return lfilter([a],[1,a-1],x)
def add(t,sig,g=1.0):
    i=int(t*SR2); j=min(len(sx),i+len(sig))
    if 0<=i<len(sx): sx[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR2)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR2/d); return e
def boom(d=1.4,f=48): n=int(SR2*d); t=np.arange(n)/SR2; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.35)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.5): n=int(SR2*d); x=rng.standard_normal(n); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(x,0.08)*a*1.5
def pling(f=1318,d=0.9): n=int(SR2*d); t=np.arange(n)/SR2; return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*2*t))*env(n,0.002,0.25)*0.45
def thud(): n=int(SR2*0.3); t=np.arange(n)/SR2; return np.sin(2*np.pi*70*t)*env(n,0.002,0.1)*1.2
n=int(SR2*D); x=lp(rng.standard_normal(n),0.04); tt=np.arange(n)/SR2; sx+=x*(1+0.2*np.sin(2*np.pi*0.15*tt))*np.minimum(1,tt/0.5)*np.minimum(1,(D-tt)/0.5)*0.45
add(0.2,boom(1.6,42),0.8); add(0.2,whoosh(0.5),0.45)
for i in range(1,len(phr)): add(P(i)-0.2,whoosh(0.45),0.26)
for i in getattr(S,'BOOM',[]): add(P(i),boom(1.5,36+rng.integers(0,20)),0.8)
for i in getattr(S,'THUD',[]): add(P(i)+0.05,thud(),1.0)
for i in getattr(S,'PLING',[]): add(P(i)+0.1,pling(1046 if i%2 else 1318,1.1),0.3)
add(P(len(phr)-1),boom(1.8,44),0.8); add(P(len(phr)-1)+0.15,pling(1318,1.6),0.3)
sx=sx/max(1e-6,np.abs(sx).max())*0.5; sf.write(f'{NM}_sfx.wav',sx,SR2)
subprocess.run(['python3','../mix.py',NM,str(len(phr)-1)],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{NM}_raw.wav','-af',"highpass=f=60,lowpass=f=9000,equalizer=f=140:t=q:w=1:g=3,equalizer=f=4500:t=q:w=1.5:g=-3,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=3,aecho=0.85:0.5:45|90:0.18|0.10,loudnorm=I=-15:TP=-1.5:LRA=7,aresample=48000",f'{NM}_voice.wav'],check=True)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'{NM}_voice.wav','-i',f'{NM}_sfx.wav','-i',f'{NM}_music.wav','-filter_complex',"[0:a]asplit=2[v][k];[1:a]volume=0.5[s];[2:a]volume=-14dB[m0];[m0][k]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=400[m];[v][s][m]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95[a]",'-map','[a]','-c:a','pcm_s16le',f'{NM}_mix.wav'],check=True)
for i,p in enumerate(phr): print(i,p['start'],p['text'][:50])
