import numpy as np, soundfile as sf, json, sys
SR=48000
name='HUGS'; TM=json.load(open(f'{name}_timing.json')); D=TM['duration']+0.05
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
def snap(): n=int(SR*0.5); return lp(rng.standard_normal(n),0.5)*env(n,0.002,0.12)*0.8
def crack(): n=int(SR*0.35); return lp(rng.standard_normal(n),0.6)*env(n,0.0005,0.05)*1.0
def icefx(): n=int(SR*0.9); t=np.arange(n)/SR; return (np.sin(2*np.pi*(2400+1800*t)*t)*0.3+rng.standard_normal(n)*0.15)*env(n,0.002,0.25)
def hbeat(): n=int(SR*0.6); t=np.arange(n)/SR; b=np.sin(2*np.pi*50*t)*env(n,0.004,0.09); b2=np.roll(b,int(0.22*SR))*0.6; b2[:int(0.22*SR)]=0; return b+b2
W_=TM['words']; 
def numt(idx): return [w['start'] for w in W_ if w['p'] in idx and w['w'].upper().strip('.,!?') in ('ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN')]
GT=numt([22,23,25,26,27]); NT=numt([33,34,35])
bed(0,D,0.012,0.45); bed(P(19),P(33),0.04,0.35)
add(0.25,boom(1.4,44),0.65); add(0.25,whoosh(0.5),0.5)
for tt in [1.2,P(1),P(1)+1.2,P(2),P(3),P(4),P(5),P(6),P(7),P(9),P(11),P(12),P(15),P(16),P(19),P(20),P(21),P(30),P(33),P(36),P(38),P(41),P(44),P(45)]: add(tt-0.22,whoosh(0.5),0.32)
for i in [2,5,14,27,31]: add(P(i)-0.02,boom(1.0,48),0.5)
add(P(1)+1.4,pop(),0.5); add(P(2)+0.1,icefx(),0.7)
for k in range(5): add(P(1)+0.2+k*0.3,pop(),0.25)
for k in range(int((P(19)-P(17))/0.9)): add(P(17)+k*0.9,hbeat(),0.35)
add(P(11),pad(P(12)-P(11),[220,262,330],0.06),1)
for k in range(int((P(22)-P(19))/1.0)): add(P(19)+k*1.0,hbeat(),0.4)
for k in range(5): add(P(20)+0.1+k*0.35,crack(),0.5+0.1*(k%2))
for j,tm in enumerate(GT): add(tm,ping(880+40*j,0.9),0.35); add(tm,pop(),0.3)
add(P(27)+0.3,boom(1.8,38),0.7); add(P(27)+0.3,icefx(),0.7)
add(P(29),pad(P(32)-P(29),[196,247,294],0.08),1)
add(P(30),boom(1.0,50),0.5)
for j,tm in enumerate(NT): add(tm,ping(1100+70*j,0.9),0.4); add(tm,pop(),0.3)
add(P(32)+0.1,ping(1320,1.2),0.5); add(P(35),ping(1760,1.4),0.5)
add(P(38),pad(P(41)-P(38),[392,494,587,784],0.1),1)
add(P(41)-0.1,boom(1.2,45),0.5)
for k in range(6): add(P(41)+0.1+k*0.5,crack(),0.45)
add(P(42)+0.05,ping(1320,0.8),0.5); add(P(43)+0.05,ping(1568,0.8),0.5); add(P(44)+0.1,ping(1760,1.4),0.45)
add(P(45)-0.1,boom(1.4,42),0.5)
out=out/ max(1e-6,np.abs(out).max())*0.5
sf.write(f'{name}_sfx.wav',out,SR)
print('ok',len(out)/SR)
