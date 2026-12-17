import numpy as np, soundfile as sf, json, sys
SR=48000
name="BH"; TM=json.load(open("BH_timing.json")); D=TM['duration']+0.05
P=lambda i: TM['phrases'][i]['start']
out=np.zeros(int(SR*D)); rng=np.random.default_rng(7)
def lp(x,a):  # one-pole lowpass
    y=np.empty_like(x); s=0.0
    for i in range(len(x)): s+=a*(x[i]-s); y[i]=s
    return y
def add(t,sig,g=1.0):
    i=int(t*SR); j=min(len(out),i+len(sig));
    if i<len(out): out[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d); return e
def boom(d=1.4,f=48): n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.35)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.6): n=int(SR*d); x=rng.standard_normal(n); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(x,0.08)*a*1.5
def beat(): n=int(SR*0.5); t=np.arange(n)/SR; b=np.sin(2*np.pi*55*t)*env(n,0.003,0.07); b2=np.roll(b,int(0.16*SR))*0.7; b2[:int(0.16*SR)]=0; return b+b2
def ping(f=1320,d=0.6): n=int(SR*d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*1.5*t))*env(n,0.002,0.15)*0.5
def click(): n=int(SR*0.03); return rng.standard_normal(n)*env(n,0.0005,0.004)*0.6
def pop(): n=int(SR*0.15); t=np.arange(n)/SR; return np.sin(2*np.pi*(700-2500*t)*t)*env(n,0.001,0.04)
def pad(d,fs,g=0.25): n=int(SR*d); t=np.arange(n)/SR; s=sum(np.sin(2*np.pi*f*t+np.sin(2*np.pi*0.3*t)) for f in fs)/len(fs); a=np.minimum(1,t/0.6)*np.minimum(1,(d-t)/1.0); return s*a*g
def bed(t0,t1,a,g,mod=0.15):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),a); tt=np.arange(n)/SR; m=1+mod*np.sin(2*np.pi*0.17*tt)+mod*0.6*np.sin(2*np.pi*0.41*tt)
    f=np.minimum(1,tt/0.5)*np.minimum(1,(t1-t0-tt)/0.5); add(t0,x*m*f,g)
def crickets(t0,t1,g):
    n=int(SR*(t1-t0)); tt=np.arange(n)/SR; s=np.sin(2*np.pi*4300*tt)*(np.sin(2*np.pi*28*tt)>0.3)*(np.sin(2*np.pi*1.3*tt)>0); add(t0,s*0.05,g)
if name=='WYS':
    bed(0,P(14),0.03,0.9); bed(P(14),P(23),0.015,0.7); bed(P(23),D,0.02,0.6)
    crickets(P(16),P(23),1)
def tick(f=1800): n=int(SR*0.05); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t)*env(n,0.0005,0.008)*0.6
def riser(d): n=int(SR*d); x=lp(rng.standard_normal(n),0.15); return x*np.linspace(0,1,n)**2*1.2
bed(0,D,0.012,0.5); bed(P(12),P(22),0.03,0.45)
add(0.3,boom(1.8,42),0.9); add(0.3,whoosh(0.8),0.6)
cuts=[1.2,2.2,P(1),P(1)+0.9,P(2),P(2)+1.3,P(3),P(3)+1.2,P(4),P(4)+1.4,P(5),P(6),P(7),P(8),P(8)+1.7,P(9),P(10),P(11),P(12),P(13),P(14),P(15),P(16),P(17),P(18),P(19),P(20),P(20)+1.1,P(20)+2.3,P(21),P(22),P(23)+0.65,P(23)+2.05,P(24),P(26)]
for tt in cuts: add(tt-0.2,whoosh(0.5),0.35)
for tt in [P(3),P(5),P(10),P(14),P(17)+3.0,P(18)]: add(tt-0.02,boom(1.2,48),0.6)
add(P(9),boom(2.0,36),0.8)
for k in range(int((P(9)-P(7))/0.5)): add(P(7)+k*0.5,tick(),0.7)
for k in range(int((P(9)+1-P(8))/(0.5+0.5*0))): pass
for k in range(int((P(12)-P(11))/0.6)): add(P(11)+k*0.6,tick(2400),0.6)
for k in range(int((P(17)-P(12))/0.8)): add(P(12)+k*0.8,beat(),0.7)
for k in range(9): add(P(5)+0.4+k*0.18,pop(),0.25)
add(P(15)+0.1,ping(900,1.0),0.3)
add(P(21)-0.1,riser(P(21)+2.5-P(21)+0.1),0.8)
for k in range(8): add(P(21)+0.3+k*0.28,click(),0.8)
add(P(21)+2.45,boom(2.5,34),1.0); add(P(21)+2.45,lp(rng.standard_normal(int(SR*1.0)),0.6)*env(int(SR*1.0),0.002,0.3),0.9)
add(P(23)+0.02,ping(1320,1.2),0.6); add(P(23)+0.3,ping(1760,1.2),0.5); add(P(23)+2.1,ping(1320,1.0),0.4)
add(P(24),pad(P(26)-P(24),[392,494,587,784],0.1),1); add(P(26)-0.1,boom(1.2,45),0.4)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('BH_sfx.wav',out,SR); print('sfx ok',len(out)/SR)
