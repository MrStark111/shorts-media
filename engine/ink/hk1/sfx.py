import numpy as np, soundfile as sf, json, unicodedata
from scipy.signal import lfilter
SR=48000
TM=json.load(open('HK1_timing.json')); D=TM['duration']+0.05
P=lambda i: TM['phrases'][i]['start']
out=np.zeros(int(SR*D)); rng=np.random.default_rng(7)
def lp(x,a): return lfilter([a],[1,a-1],x)
def add(t,sig,g=1.0):
    i=int(t*SR); j=min(len(out),i+len(sig))
    if 0<=i<len(out): out[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d); return e
def boom(d=1.4,f=48): n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.35)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.5): n=int(SR*d); x=rng.standard_normal(n); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(x,0.08)*a*1.5
def pling(f=1318,d=0.9): n=int(SR*d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*2*t))*env(n,0.002,0.25)*0.45
def thud(): n=int(SR*0.3); t=np.arange(n)/SR; return np.sin(2*np.pi*70*t)*env(n,0.002,0.1)*1.2
def bed(t0,t1,a,g):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),a); tt=np.arange(n)/SR; m=1+0.2*np.sin(2*np.pi*0.15*tt); f=np.minimum(1,tt/0.5)*np.minimum(1,(t1-t0-tt)/0.5); add(t0,x*m*f,g)
def WT(p,w):
    for x in TM['words']:
        if x['p']==p and ''.join(ch for ch in unicodedata.normalize('NFD',x['w'].upper()) if ch.isalnum() and ord(ch)<128).startswith(w): return x['start']
    return P(p)
bed(0,D,0.04,0.45)                                  # souffle de caverne
add(0.2,boom(1.6,42),0.8); add(0.2,whoosh(0.5),0.45)
for i in range(1,23): add(P(i)-0.2,whoosh(0.45),0.26)
for t in [WT(5,'FONDE'),WT(9,'ANCIENNE'),WT(11,'SOUS'),WT(19,'ET')]: add(t-0.2,whoosh(0.45),0.3)
add(P(4)+0.5,boom(1.2,50),0.6); add(WT(5,'FONDE'),boom(1.4,55),0.6); add(WT(5,'FONDE'),pling(1568,1.2),0.3)
for w in ['PENSEE','VILLES','CIVILISATION']: add(WT(6,w),pling(1046,0.7),0.28)
add(P(8)+0.1,thud(),1.0); add(P(8)+0.1,boom(1.0,60),0.6)
add(WT(9,'OUBLIER'),thud(),0.9); add(WT(9,'ANCIENNE'),boom(1.6,46),0.7); add(WT(9,'ANCIENNE'),pling(1318,1.4),0.3)
add(P(10),boom(1.4,40),0.8); add(WT(11,'PESTE')-0.1,boom(1.6,38),0.9)
add(WT(12,'DISCUTABLE')-0.05,thud(),1.0); add(P(13),boom(1.6,34),0.6)
for w in ["DESPRIT",'VOLONTE','BRISER']: add(WT(14,w),thud(),0.7)
add(P(16),pling(1046,0.9),0.3); add(P(17)+0.9,boom(1.8,32),0.9); add(P(18),boom(1.4,50),0.7)
for k in range(3): add(WT(19,'ET')+0.3+k*0.25,thud(),0.8)
add(WT(19,'PORTE'),boom(1.0,60),0.6); add(WT(20,'RATE')-0.05,boom(1.8,36),1.0); add(WT(20,'RATE')-0.05,thud(),1.0)
add(P(22),boom(1.8,44),0.8); add(P(22)+0.15,pling(1318,1.6),0.3)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('HK1_sfx.wav',out,SR); print('sfx',len(out)/SR)
