import numpy as np, soundfile as sf, json
from scipy.signal import lfilter
SR=48000
TM=json.load(open('SEA_timing.json')); D=TM['duration']+0.05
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
def drip(): n=int(SR*0.25); t=np.arange(n)/SR; return np.sin(2*np.pi*(1200-3000*t)*t)*env(n,0.001,0.06)*0.6
def gulp(): n=int(SR*0.35); t=np.arange(n)/SR; return np.sin(2*np.pi*(180-200*t)*t)*env(n,0.01,0.12)+lp(rng.standard_normal(n),0.05)*env(n,0.01,0.08)*0.6
def buzz(d=0.5): n=int(SR*d); t=np.arange(n)/SR; return np.sign(np.sin(2*np.pi*110*t))*0.3*env(n,0.002,0.3)
def whistle(): n=int(SR*0.9); t=np.arange(n)/SR; return np.sin(2*np.pi*(2500+300*np.sin(2*np.pi*14*t))*t)*env(n,0.01,0.5)*0.4
def rain(t0,t1,g):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),0.7)*(rng.random(n)>0.5); f=np.minimum(1,np.arange(n)/SR/0.6)*np.minimum(1,(t1-t0-np.arange(n)/SR)/0.6); add(t0,x*f*1.6,g)
bed(0,D,0.05,0.45)
add(0.22,boom(1.4,46),0.7); add(0.2,whoosh(0.5),0.45)
for i in range(1,17): add(P(i)-0.2,whoosh(0.45),0.28)
add(P(2),pling(1318,0.7),0.3)
add(P(3)+0.5,buzz(0.5),0.5)
for k in range(3): add(P(5)+0.3+k*0.9,gulp(),0.6)
add(P(5)+1.5,thud(),0.5)
add(P(7)-0.3,boom(1.6,40),0.6); add(P(7),pling(1568,1.0),0.35)
rain(P(8)+1.4,P(9),0.7)
for i in [9]: add(P(i)+1.3,thud(),0.7)
for k in range(8): add(P(11)+1.0+k*0.45,drip(),0.5)
add(P(14)+0.3,whistle(),0.7); add(P(14)+2.6,pling(1760,1.0),0.4)
add(P(15),boom(1.2,50),0.5)
add(P(16)+1.2,pling(1318,0.9),0.3)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('SEA_sfx.wav',out,SR); print('sfx',len(out)/SR)
