import numpy as np, soundfile as sf, json
from scipy.signal import lfilter
SR=48000
TM=json.load(open('BZ_timing.json')); D=TM['duration']+0.05
P=lambda i: TM['phrases'][i]['start']
out=np.zeros(int(SR*D)); rng=np.random.default_rng(5)
def lp(x,a): return lfilter([a],[1,a-1],x)
def add(t,sig,g=1.0):
    i=int(t*SR); j=min(len(out),i+len(sig))
    if 0<=i<len(out): out[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d); return e
def boom(d=1.4,f=48): n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.35)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.5): n=int(SR*d); x=rng.standard_normal(n); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(x,0.08)*a*1.5
def pling(f=1318,d=0.9): n=int(SR*d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*2*t))*env(n,0.002,0.25)*0.45
def thud(): n=int(SR*0.3); t=np.arange(n)/SR; return np.sin(2*np.pi*70*t)*env(n,0.002,0.1)*1.2
def crackle(t0,t1,g):
    n=int(SR*(t1-t0)); x=np.zeros(n)
    for _ in range(int((t1-t0)*38)):
        i=rng.integers(0,n-400); L=rng.integers(60,400); x[i:i+L]+=rng.standard_normal(L)*np.exp(-np.arange(L)/60)*rng.uniform(0.3,1)
    add(t0,x,g)
def bed(t0,t1,a,g):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),a); tt=np.arange(n)/SR; m=1+0.2*np.sin(2*np.pi*0.15*tt); f=np.minimum(1,tt/0.5)*np.minimum(1,(t1-t0-tt)/0.5); add(t0,x*m*f,g)
bed(0,D,0.05,0.5)
add(0.22,boom(1.4,46),0.7); add(0.2,whoosh(0.5),0.45)
n=len(TM['phrases'])
for i in [1,2,3,4,5,8,9,12,15,16,18,20,21,22]: add(P(i)-0.2,whoosh(0.45),0.3)
for i in [5,7,9,11,13,14,16,19,21]: add(P(i)+0.6,pling(1318,0.7),0.35)
for i in [10,18,20]: add(P(i)+0.9,thud(),0.7)
add(P(2),boom(1.6,40),0.6); add(P(15),boom(1.2,50),0.6)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('BZ_sfx.wav',out,SR); print('sfx',len(out)/SR)
