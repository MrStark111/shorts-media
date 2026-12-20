import numpy as np, soundfile as sf, json, sys
from scipy.signal import lfilter
SR=48000
TM=json.load(open('ZL_timing.json')); D=TM['duration']+0.05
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
bed(0,D,0.012,0.3)
add(0.22,boom(1.4,46),0.6); add(0.2,whoosh(0.5),0.45)
for i in [1,2,3,6,8,9,10,11,13,14,15,18,21,24,25,26,27,29,31,34,38,39,40,43,44,46]: add(P(i)-0.2,whoosh(0.45),0.28)
add(WT(1,'DING'),ding(),0.8); add(P(1)+0.05,pop(),0.3)
add(P(4)+0.2,boing(),0.4); add(P(7)+0.3,thud(),0.5)
for k,q in enumerate([P(6),P(6)+0.5,P(6)+1.0]): add(q,boing(),0.18)
# horloge bloquee
for k in range(6): add(P(10)+0.3+k*0.5,tick(),0.6)
# feu
add(P(11),boom(1.6,40),0.8); crackle(P(11),P(12)+3.0,0.8); add(P(11),gasp(0.9),0.5)
# hopital : bip moniteur
q=P(13)
while q<P(27)-0.5: add(q,beep(),0.35); q+=1.0
# 3 essais : dings
DING1=P(17)+0.1; DING2=P(20)+0.1; DING3=P(23)+0.15
add(DING1,ding(1760),0.9); add(DING2,ding(1568),0.9)
for k in range(3): add(DING3+k*0.28,ding(1397+k*180),0.8)
for i,t0 in [(15,P(15)),(18,P(18)),(21,P(21))]: add(t0+0.1,thud(),0.5)
add(P(24)+0.1,hbeat(),0.4); add(P(25)+0.1,hbeat(),0.4)
# chantier : marteaux
q=P(31)+0.3
while q<P(38)-0.4: add(q,tap(),0.45); add(q+0.17,tap(),0.3); q+=0.52
add(P(31),boom(1.2,50),0.6)
for i in [34,35]: pass
add(WT(36,'TERRIBLE'),thud(),0.5)
# 5h59 puis 6h00
add(P(38)+0.1,boom(1.0,60),0.6)
for k in range(4): add(P(38)+0.2+k*0.5,tick(),0.6)
add(P(38)+2.9,ding(1318,1.6),0.7)
add(WT(41,'OPEN'),shimmer(2.4),0.5); add(WT(41,'OPEN'),ding(1568,1.6),0.5)
add(P(43)+0.1,shimmer(2.2),0.4); add(P(46),pling(1568,1.4),0.4)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('ZL_sfx.wav',out,SR); print('sfx',len(out)/SR)
