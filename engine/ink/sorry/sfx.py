import numpy as np, soundfile as sf, json, sys
SR=48000
name='SORRY'; TM=json.load(open('sorry_timing.json')); D=TM['duration']+0.05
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
W_=TM['words']
def WT(p,w):
    L=[x['start'] for x in W_ if x['p']==p and x['w'].upper().strip('.,!?:;').startswith(w)]
    return L[0] if L else P(p)
def dingS(): n=int(SR*1.6); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*t)*a for f,a in [(1046,1),(2093,0.5),(2637,0.35),(3136,0.2)])*env(n,0.002,0.45)*0.6
def woof(): n=int(SR*0.25); t=np.arange(n)/SR; return np.sin(2*np.pi*(380-500*t)*t)*env(n,0.005,0.08)*0.9+lp(rng.standard_normal(n),0.3)*env(n,0.002,0.05)*0.4
def tap(): n=int(SR*0.12); t=np.arange(n)/SR; return (np.sin(2*np.pi*900*t)+lp(rng.standard_normal(n),0.5))*env(n,0.0005,0.03)
def applause(d): n=int(SR*d); x=rng.standard_normal(n); a=np.minimum(1,np.arange(n)/SR/0.6)*np.minimum(1,(d-np.arange(n)/SR)/1.0); g=(lp(np.abs(rng.standard_normal(n)),0.002)*3); return lp(x,0.35)*a*g*0.5
def sneeze(): n=int(SR*0.5); t=np.arange(n)/SR; return lp(rng.standard_normal(n),0.25)*np.exp(-((t-0.12)/0.08)**2)*1.2
bed(0,D,0.012,0.35)
add(0.22,boom(1.4,46),0.6); add(0.2,whoosh(0.5),0.45)
for tt in [1.25,P(4),P(5)+1.9,P(7),P(10),P(12),P(16),P(20),P(21),P(22),P(26),P(28),P(29),P(34),P(37)]: add(tt-0.22,whoosh(0.5),0.3)
for tt in [WT(2,'DING'),WT(7,'DOG')+0.4,WT(8,'VASE')+0.2,WT(9,'LAMP')+0.2,WT(31,'DING')]: add(tt,dingS(),0.55)
add(WT(7,'DOG'),woof(),0.6); add(WT(8,'BROKE'),crack(),0.9); add(WT(8,'BROKE')+0.05,snap(),0.6)
add(WT(13,'SNEEZED')+0.1,sneeze(),0.7); add(P(14)+0.05,boom(1.4,40),0.8); add(P(14)+0.9,crack(),0.8); add(P(14)+1.4,boom(1.2,50),0.6)
add(WT(16,'NOTHING'),pop(),0.4); add(WT(17,'SLID'),whoosh(0.4),0.4)
for k in range(int((P(28)-P(26))/0.42)): add(P(26)+0.3+k*0.42,tap(),0.35)
add(P(29),applause(P(31)-P(29)),0.6)
add(P(30),pad(P(31)-P(30),[392,494,587],0.08),1)
add(WT(35,'HAMMER'),tap(),0.7); add(P(25),ping(1320,1.2),0.35)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('sfx.wav',out,SR); print('sfx',len(out)/SR)
