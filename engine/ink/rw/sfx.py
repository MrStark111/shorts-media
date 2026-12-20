import numpy as np, soundfile as sf, json, sys
from scipy.signal import lfilter
SR=48000
TM=json.load(open('RW_timing.json')); D=TM['duration']+0.05
P=lambda i: TM['phrases'][i]['start']
out=np.zeros(int(SR*D)); rng=np.random.default_rng(11)
def lp(x,a): return lfilter([a],[1,a-1],x)
def add(t,sig,g=1.0):
    i=int(t*SR); j=min(len(out),i+len(sig))
    if 0<=i<len(out): out[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d); return e
def boom(d=1.4,f=48): n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.35)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.5): n=int(SR*d); x=rng.standard_normal(n); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(x,0.08)*a*1.5
def pling(f=1568,d=0.9): n=int(SR*d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*2*t)+0.25*np.sin(2*np.pi*f*3.01*t))*env(n,0.002,0.22)*0.45
def loss(): # pling puis glissando descendant "bwip"
    n=int(SR*0.5); t=np.arange(n)/SR; g=np.sin(2*np.pi*(900-900*t)*t)*env(n,0.002,0.14)*0.6; return np.concatenate([pling(1568,0.5)[:int(SR*0.18)],np.zeros(1)])[:int(SR*0.18)].tolist()+[] if False else np.concatenate([pling(1760,0.4)[:int(SR*0.16)],g])
def pop(): n=int(SR*0.15); t=np.arange(n)/SR; return np.sin(2*np.pi*(700-2500*t)*t)*env(n,0.001,0.04)
def tick(): n=int(SR*0.03); return rng.standard_normal(n)*env(n,0.0005,0.006)*0.7
def tap(): n=int(SR*0.12); t=np.arange(n)/SR; return (np.sin(2*np.pi*900*t)+lp(rng.standard_normal(n),0.5))*env(n,0.0005,0.03)
def thud(): n=int(SR*0.3); t=np.arange(n)/SR; return np.sin(2*np.pi*70*t)*env(n,0.002,0.1)*1.2
def gasp(d=0.6): n=int(SR*d); x=lp(rng.standard_normal(n),0.18); a=np.sin(np.linspace(0,np.pi,n))**1.5; return x*a*2
def splat(): n=int(SR*0.5); t=np.arange(n)/SR; return lp(rng.standard_normal(n),0.12)*env(n,0.002,0.1)*2.5+np.sin(2*np.pi*90*t)*env(n,0.003,0.12)
def boing(): n=int(SR*0.5); t=np.arange(n)/SR; return np.sin(2*np.pi*(250+300*np.sin(2*np.pi*3*t))*t)*env(n,0.004,0.25)*0.6
def hbeat(): n=int(SR*0.6); t=np.arange(n)/SR; b=np.sin(2*np.pi*50*t)*env(n,0.004,0.09); b2=np.roll(b,int(0.22*SR))*0.6; b2[:int(0.22*SR)]=0; return b+b2
def bed(t0,t1,a,g):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),a); tt=np.arange(n)/SR; m=1+0.15*np.sin(2*np.pi*0.17*tt); f=np.minimum(1,tt/0.5)*np.minimum(1,(t1-t0-tt)/0.5); add(t0,x*m*f,g)
def crickets(t0,t1,g):
    n=int(SR*(t1-t0)); tt=np.arange(n)/SR; s=np.sin(2*np.pi*4300*tt)*(np.sin(2*np.pi*28*tt)>0.3)*(np.sin(2*np.pi*1.3*tt)>0); add(t0,s*0.05,g)
def shimmer(d=2.2):
    n=int(SR*d); t=np.arange(n)/SR; s=sum(np.sin(2*np.pi*f*t)*a for f,a in [(1046,1),(1318,0.8),(1568,0.7),(2093,0.5),(2637,0.3)]); return s*env(n,0.01,0.9)*0.5
W_=TM['words']
def WT(p,w,k=0):
    L=[x['start'] for x in W_ if x['p']==p and ''.join(ch for ch in x['w'].upper() if ch.isalpha()).startswith(w)]
    return (L[k] if len(L)>k else L[0]) if L else P(p)

def ding(f=1760,d=1.1): n=int(SR*d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+0.6*np.sin(2*np.pi*f*2.76*t)+0.3*np.sin(2*np.pi*f*5.4*t))*env(n,0.001,0.35)*0.55
def beep(): n=int(SR*0.12); t=np.arange(n)/SR; return np.sin(2*np.pi*880*t)*env(n,0.002,0.05)*0.5
def crackle(t0,t1,g):
    n=int(SR*(t1-t0)); x=rng.standard_normal(n)*(rng.random(n)>0.985); x=lp(x,0.6)*4; r=lp(rng.standard_normal(n),0.03)*1.2; f=np.minimum(1,np.arange(n)/SR/0.4)*np.minimum(1,(t1-t0-np.arange(n)/SR)/0.6); add(t0,(x+r)*f,g)
def rew(d=0.9): # rewind : whoosh descendant + tic-tic inverse
    n=int(SR*d); t=np.arange(n)/SR; f=1400-1100*t/d; s=np.sin(2*np.pi*np.cumsum(f)/SR)*np.sin(np.linspace(0,np.pi,n))*0.5
    return s+lp(rng.standard_normal(n),0.1)*np.sin(np.linspace(0,np.pi,n))*0.6
def crack(): n=int(SR*0.5); t=np.arange(n)/SR; return lp(rng.standard_normal(n),0.4)*env(n,0.001,0.06)*2.5+np.sin(2*np.pi*80*t)*env(n,0.002,0.2)
def squeak(): n=int(SR*0.35); t=np.arange(n)/SR; return np.sin(2*np.pi*(900+500*np.sin(2*np.pi*9*t))*t)*env(n,0.01,0.2)*0.4
def splash(): n=int(SR*0.8); return lp(rng.standard_normal(n),0.07)*env(n,0.01,0.25)*2
def rain(t0,t1,g):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),0.25); tt=np.arange(n)/SR; f=np.minimum(1,tt/0.6)*np.minimum(1,(t1-t0-tt)/0.8); add(t0,x*f,g)
def thunder(): n=int(SR*2.2); return lp(rng.standard_normal(n),0.02)*env(n,0.05,0.8)*3
bed(0,D,0.012,0.3)
add(0.22,boom(1.4,46),0.6); add(0.2,whoosh(0.5),0.45)
for i in [1,2,4,5,9,10,11,14,18,19,21,24,25,29,30,33,35,36,38,40]: add(P(i)-0.2,whoosh(0.45),0.26)
add(P(1)+1.0,rew(0.8),0.5); add(WT(2,'REWIND'),rew(0.8),0.5); add(P(3)+0.1,pop(),0.3)
add(P(6),boing(),0.2)
# vent / tempete
rain(P(11),P(35),0.5); add(P(11)+0.2,thunder(),0.7); add(P(15)-0.3,thunder(),0.5)
add(WT(14,'SQUEAK'),squeak(),0.8); add(WT(15,'CRACK'),crack(),1.0); add(WT(15,'CRACK')+0.1,splash(),0.5)
add(WT(17,'REWIND'),rew(1.0),0.8); add(WT(19,'REWIND'),rew(1.0),0.8); add(WT(21,'REWIND'),rew(1.0),0.8)
add(WT(18,'CRACK'),crack(),0.9); add(P(19)+1.6,splash(),0.4)
add(P(22)+0.1,boing(),0.3)
for k in range(3): add(WT(27,'REWIND',k),rew(0.8),0.8)
# decompte 9 -> 0
for k in range(9): add(P(28)+0.1+k*0.22,tick(),0.7); add(P(28)+0.1+k*0.22,pop(),0.25)
add(P(28)+2.0,boom(1.4,44),0.6)
# retour au porche
add(P(30),shimmer(2.4),0.6); add(P(30)+0.05,ding(1318,1.6),0.5)
add(P(35),thunder(),0.6); add(P(35)+0.2,crack(),0.6)
add(P(33)+1.2,shimmer(2.0),0.35)
add(WT(41,'ZERO'),ding(1568,1.6),0.6); add(P(42),pling(1568,1.4),0.45)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('RW_sfx.wav',out,SR); print('sfx',len(out)/SR)
