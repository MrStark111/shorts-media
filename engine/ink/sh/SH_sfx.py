import numpy as np, soundfile as sf, json
SR=48000
TM=json.load(open("SH_timing.json")); D=TM['duration']+0.05
P=lambda i: TM['phrases'][i]['start']
out=np.zeros(int(SR*D)); rng=np.random.default_rng(11)
def lp(x,a):
    from scipy.signal import lfilter
    return lfilter([a],[1,a-1],x)
def add(t,sig,g=1.0):
    i=int(t*SR)
    if i<0 or i>=len(out): return
    j=min(len(out),i+len(sig)); out[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d); return e
def boom(d=1.4,f=48): n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.35)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.6): n=int(SR*d); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(rng.standard_normal(n),0.08)*a*1.5
def ping(f=1320,d=0.6): n=int(SR*d); t=np.arange(n)/SR; return (np.sin(2*np.pi*f*t)+0.5*np.sin(2*np.pi*f*1.5*t))*env(n,0.002,0.15)*0.5
def pop(): n=int(SR*0.15); t=np.arange(n)/SR; return np.sin(2*np.pi*(700-2500*t)*t)*env(n,0.001,0.04)
def zap(d=0.25): n=int(SR*d); t=np.arange(n)/SR; return np.sign(np.sin(2*np.pi*(900+3000*t)*t))*rng.random(n)*env(n,0.0005,0.06)*0.5
def splash(d=0.5): n=int(SR*d); return lp(rng.standard_normal(n),0.3)*env(n,0.002,0.15)*1.4
def bubbles(t0,n):
    for k in range(n): add(t0+k*0.11+rng.random()*0.05,pop(),0.18)
def thud(): n=int(SR*0.2); t=np.arange(n)/SR; return np.sin(2*np.pi*90*t)*env(n,0.001,0.05)
def sting(): n=int(SR*1.4); t=np.arange(n)/SR; return (np.sin(2*np.pi*(180+t*0)*t)+np.sin(2*np.pi*190*t))*env(n,0.01,0.5)*0.6
def beat(): n=int(SR*0.5); t=np.arange(n)/SR; b=np.sin(2*np.pi*55*t)*env(n,0.003,0.07); b2=np.roll(b,int(0.16*SR))*0.7; b2[:int(0.16*SR)]=0; return b+b2
def bed(t0,t1,a,g):
    n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),a); tt=np.arange(n)/SR; m=1+0.15*np.sin(2*np.pi*0.17*tt)
    f=np.minimum(1,tt/0.5)*np.minimum(1,(t1-t0-tt)/0.5); add(t0,x*m*f,g)
bed(0,D,0.012,0.55)   # grondement d'eau
add(0.3,boom(1.8,42),0.9); add(0.3,whoosh(0.8),0.6)
cuts=[0.9,1.7,P(1),P(1)+0.9,P(2),P(2)+1.15,P(3),P(3)+1.65,P(4),P(4)+1.3,P(5),P(6),P(6)+1.3,P(7),P(8),P(8)+1.7,P(8)+3.4,P(9),P(9)+1.7,P(10),P(11),P(11)+0.95,P(12),P(12)+1.25,P(13),P(13)+1.5,P(14),P(14)+1.35,P(14)+2.65,P(15),P(15)+1.4,P(16),P(17),P(18),P(19),P(20),P(21),P(22),P(22)+1.45,P(23)]
for tt in cuts: add(tt-0.15,whoosh(0.45),0.3)
for tt in [P(2),P(16)+0.5,P(17)+1.0,P(22)+1.45]: add(tt,boom(1.2,50),0.5)
add(P(1),sting(),0.4)
for k in range(4): add(P(3)+0.25+k*0.22,pop(),0.3)
add(P(3)+1.0,thud(),0.9)
bubbles(P(2)+1.2,6)
for k in range(10): add(P(6)+k*0.12,pop(),0.2)
for k in range(8): add(P(7)+0.1+k*0.2,zap(),0.35)
for k in range(10): add(P(8)+k*0.4,zap(0.12),0.25)
add(P(9)+1.7+0.2,boom(1.0,60),0.6)
for k in range(5): add(P(11)+k*0.28,splash(),0.5)
for k in range(5): add(P(15)+1.4+k*0.28,splash(),0.4)
add(P(11)+0.95,sting(),0.45)
for k in range(int((P(14)-P(12))/0.8)): add(P(12)+k*0.8,beat(),0.5)
add(P(16)+0.5,thud(),1.0)
add(P(17)+1.0,ping(1320,1.0),0.5); add(P(17)+1.2,ping(1760,1.0),0.4)
add(P(20),ping(880,1.0),0.3)
add(P(22)+0.05,ping(1320,1.2),0.6); add(P(22)+0.3,ping(1760,1.2),0.5)
bubbles(P(21)+1,8)
add(P(23),whoosh(1.0),0.4); add(P(23)+0.05,boom(1.2,45),0.5)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('SH_sfx.wav',out,SR); print('sfx ok',len(out)/SR)
