import numpy as np, soundfile as sf, json, sys
SR=48000
name=sys.argv[1]; TM=json.load(open(f'{name}_timing.json')); D=TM['duration']+0.05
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
    for i in [3,6,10,14,23]: add(P(i)-0.02,boom(),0.55)
    for tt in [1.9,P(1),P(2),P(9),P(11),P(17),P(20),P(24),P(27)]: add(tt-0.25,whoosh(),0.5)
    add(P(8),boom(1.8,40),0.9)
    for k in range(7): add(P(7)+k*0.62,beat(),0.8)
    n=int(SR*1.2); add(P(22)+0.3,ping(2200,1.2),0.4)
    for k in range(10): add(P(21)+k*0.14,lp(rng.standard_normal(int(SR*0.09)),0.3)*env(int(SR*0.09),0.002,0.03),0.8)
    nn=int(SR*6); tt=np.arange(nn)/SR; add(P(23),np.sin(2*np.pi*95*tt+2*np.sin(2*np.pi*9*tt))*np.sin(np.pi*tt/6)**2*0.25,1)
    add(P(13),whoosh(1.0),0.7)
elif name=='RIP':
    bed(0,D,0.03,1.0,0.35); bed(P(9),P(14),0.015,0.8,0.4)
    for i in [4,7,23]: add(P(i)-0.02,boom(1.0,50),0.55)
    for tt in [P(1),P(2),P(5),P(9),P(12),P(14),P(18),P(23),P(26)]: add(tt-0.25,whoosh(0.7),0.45)
    for k in range(7): add(P(8)+k*0.55,beat(),0.8)
    for k in range(4): add(P(19)+k*0.9,whoosh(0.9),0.35)
    add(P(22)+0.3,ping(1760,1.0),0.4); add(P(15)+0.2,ping(1320,0.5),0.35)
    add(P(23),pad(P(25)-P(23),[392,494,587],0.1),1)
    add(P(26)-0.1,boom(1.2,45),0.4)
elif name=='QS':
    bed(0,D,0.02,0.6,0.3); bed(P(5),P(9),0.01,0.6,0.4)
    for i in [4,10,23]: add(P(i)-0.02,boom(1.0,50),0.55)
    for tt in [P(1),P(2),P(5),P(9),P(13),P(16),P(21),P(24)]: add(tt-0.25,whoosh(0.6),0.45)
    for k in range(7): add(P(8)+k*0.55,beat(),0.8)
    for k in range(5): add(P(6)+k*0.4,lp(rng.standard_normal(int(SR*0.15)),0.1)*env(int(SR*0.15),0.01,0.06),0.8)
    for k in range(4): add(P(17)+k*0.5,pop(),0.4)
    add(P(22)+0.2,ping(1760,1.0),0.4); add(P(18),ping(1320,0.6),0.35)
    add(P(23),pad(P(25)-P(23),[392,494,587],0.1),1)
    add(P(26)-0.1,boom(1.2,45),0.4)
elif name=='LT':
    bed(0,D,0.02,0.6,0.35); bed(P(1),P(19),0.012,0.5,0.4)
    for tt in [P(2)+0.3,P(3)-0.2,P(6)+0.1,P(8)+0.6,P(10)+0.2,P(15)+0.4,P(18)+0.5]: add(tt,boom(1.4,45),0.7); add(tt,lp(rng.standard_normal(int(SR*0.25)),0.4)*env(int(SR*0.25),0.001,0.06),0.8)
    for tt in [P(1),P(2),P(5),P(9),P(11),P(16),P(19),P(21)]: add(tt-0.25,whoosh(0.6),0.4)
    for k in range(6): add(P(4)+k*0.5,beat(),0.7)
    for k in range(5): add(P(7)+k*0.5,beat(),0.7)
    add(P(12)+0.9,ping(1320,0.5),0.35); add(P(19)+0.2,ping(1760,1.0),0.4)
    add(P(20),pad(P(22)-P(20),[392,494,587],0.1),1)
    add(P(23)-0.1,boom(1.2,45),0.4)
elif name=='BEAR':
    bed(0,D,0.02,0.6,0.35); bed(P(1),P(20),0.012,0.5,0.4); crickets(P(20),D,0.6)
    for tt in [P(1)+0.1,P(14)+0.3,P(14)+0.9,P(17)+0.3]: add(tt,boom(1.2,45),0.7)
    for tt in [P(1),P(2),P(5),P(8),P(12),P(16),P(18),P(20)]: add(tt-0.25,whoosh(0.6),0.4)
    for k in range(6): add(P(3)+k*0.5,beat(),0.7)
    for k in range(6): add(P(6)+k*0.45,beat(),0.8)
    for k in range(4): add(P(15)+k*0.45,lp(rng.standard_normal(int(SR*0.25)),0.15)*env(int(SR*0.25),0.01,0.08),0.9)
    add(P(16)+0.1,lp(rng.standard_normal(int(SR*1.4)),0.5)*env(int(SR*1.4),0.01,0.5),0.7)
    add(P(10)+0.2,ping(1320,0.5),0.35); add(P(20)+0.2,ping(1760,1.0),0.4)
    add(P(21),pad(P(23)-P(21),[392,494,587],0.1),1)
    add(P(24)-0.1,boom(1.2,45),0.4)
elif name=='TOR':
    bed(0,D,0.02,0.6,0.35); bed(P(1),P(20),0.01,1.0,0.5); crickets(P(20),D,0.6)
    for tt in [P(1)+0.1,P(13)+0.3,P(14)+0.3,P(14)+0.9,P(18)+0.2]: add(tt,boom(1.2,42),0.7)
    for tt in [P(1),P(2),P(5),P(7),P(10),P(15),P(17),P(20)]: add(tt-0.25,whoosh(0.6),0.4)
    for k in range(6): add(P(3)+k*0.5,beat(),0.7)
    for k in range(5): add(P(6)+0.5+k*0.45,lp(rng.standard_normal(int(SR*0.2)),0.3)*env(int(SR*0.2),0.002,0.06),0.8)
    add(P(13),lp(rng.standard_normal(int(SR*3)),0.4)*env(int(SR*3),0.5,1.6),0.7)
    add(P(11)+0.2,ping(1320,0.5),0.35); add(P(20)+0.2,ping(1760,1.0),0.4)
    add(P(21),pad(P(23)-P(21),[392,494,587],0.1),1)
    add(P(24)-0.1,boom(1.2,45),0.4)
elif name=='ICE':
    bed(0,D,0.02,0.6,0.35); bed(P(1),P(20),0.012,0.5,0.4); crickets(P(20),D,0.5)
    for tt in [P(1)+0.1,P(4)+0.2,P(14)+0.3,P(18)+0.2]: add(tt,boom(1.2,45),0.7)
    for k in range(5): add(0.2+k*0.5,lp(rng.standard_normal(int(SR*0.05)),0.5)*env(int(SR*0.05),0.001,0.01),0.9)
    add(P(1)+0.55,lp(rng.standard_normal(int(SR*1.2)),0.3)*env(int(SR*1.2),0.005,0.3),0.9)
    for tt in [P(1),P(2),P(5),P(7),P(9),P(11),P(14),P(16),P(19),P(20)]: add(tt-0.25,whoosh(0.6),0.4)
    for k in range(6): add(P(2)+k*0.5,beat(),0.7)
    for k in range(6): add(P(5)+k*0.45,beat(),0.8)
    for k in range(7): add(P(12)+k*0.28,lp(rng.standard_normal(int(SR*0.2)),0.2)*env(int(SR*0.2),0.01,0.06),0.7)
    add(P(10)+0.2,ping(1320,0.5),0.35); add(P(21)+0.2,ping(1760,1.0),0.4)
    add(P(22),pad(P(24)-P(22),[392,494,587],0.1),1)
    add(P(24)-0.1,boom(1.2,45),0.4)
elif name=='EQ':
    bed(0,D,0.02,0.5,0.35); bed(0,P(20),0.006,1.1,0.5); crickets(P(20),D,0.5)
    for tt in [P(0)+0.2,P(1)+0.3,P(4)+0.2,P(14)+0.3,P(17)+0.2,P(17)+0.8]: add(tt,boom(1.2,42),0.7)
    for tt in [P(1),P(2),P(5),P(8),P(13),P(16),P(18),P(20),P(21)]: add(tt-0.25,whoosh(0.6),0.4)
    for k in range(8): add(P(2)+k*0.4,beat(),0.7)
    for k in range(6): add(P(14)+k*0.07,lp(rng.standard_normal(int(SR*0.2)),0.35)*env(int(SR*0.2),0.002,0.06),0.8)
    add(P(13)+0.9,ping(1320,0.5),0.3); add(P(20)+0.2,ping(1760,1.0),0.4)
    add(P(21),pad(P(23)-P(21),[392,494,587],0.1),1)
    add(P(25)-0.1,boom(1.2,45),0.4)
elif name in ('TMR','LSTN'):
    bed(0,D,0.012,0.4); crickets(P(1),P(15),0.4)
    for tt in [P(1),P(5),P(8),P(11),P(16),P(21),P(25),P(28)]: add(tt-0.25,whoosh(0.5),0.35)
    for i in [3,6,14,19]: add(P(i)-0.02,boom(1.0,50),0.5)
    for k in range(int((P(3)-P(2))/0.9)): add(P(2)+k*0.9,click(),0.9)
    for k in range(9): add(P(9)+k*0.07,pop(),0.5)
    add(P(9)+0.1,ping(1500,0.8),0.6)
    add(P(14),boom(1.2,52),0.5)
    add(P(20),ping(1320,0.9),0.6); add(P(20)+0.3,ping(1760,1.0),0.5)
    add(P(24)-0.1,pop(),0.7)
    add(P(25),pad(P(27)-P(25),[392,494,587,784],0.1),1); add(P(28)-0.1,boom(1.2,45),0.4)
elif name=='AFK':
    bed(0,D,0.012,0.4); crickets(P(1),P(14),0.5)
    for tt in [P(1),P(5),P(8),P(14),P(22),P(25),P(28)]: add(tt-0.25,whoosh(0.5),0.35)
    for i in [4,15,21]: add(P(i)-0.02,boom(1.0,50),0.5)
    for k in range(9): add(P(12)+2.2+k*0.08,click(),1)
    for k in range(9): add(P(19)-0.1+k*0.08,click(),1)
    add(P(17)-0.1,ping(1500),0.6); add(P(18),ping(1100),0.5); add(P(15)+0.4,ping(1700,0.8),0.6)
    for k in range(int((P(25)-P(22))/0.95)): add(P(22)+k*0.95,ping(880,0.2),0.35)
    add(P(25),pad(P(27)-P(25),[392,494,587,784],0.1),1); add(P(28)-0.1,boom(1.2,45),0.4)
elif name=='REM':
    bed(0,D,0.012,0.4); bed(P(12),P(18),0.09,0.55)
    for tt in [P(2),P(5),P(8),P(12),P(18),P(23),P(30),P(33),P(36),P(41)]: add(tt-0.25,whoosh(0.5),0.35)
    for i in [2,12,20,28,32]: add(P(i)-0.02,boom(1.0,50),0.45)
    for k in range(4): add(P(9)+0.2+k*0.55,pop(),0.6)
    add(P(13)+0.1,pop(),0.8); add(P(16)+0.1,ping(1320,0.9),0.5)
    for k in range(int((P(32)-P(28))/0.85)): add(P(28)+k*0.85,beat(),0.8)
    add(P(32),boom(1.4,45),0.7)
    add(P(34),ping(1320,0.9),0.6); add(P(34)+0.3,ping(1760,1.0),0.5)
    for k in range(12): add(P(38)+k*0.19,pop(),0.35)
    add(P(39),ping(1760,1.2),0.6)
    add(P(41),pad(P(43)-P(41),[392,494,587,784],0.1),1); add(P(43)-0.1,boom(1.2,45),0.4)
elif name=='VEN':
    bed(0,D,0.012,0.5); bed(P(2),P(9),0.02,0.35)
    for tt in [P(1),P(2),P(4),P(6),P(8),P(10),P(11),P(14),P(15),P(17)]: add(tt-0.25,whoosh(0.5),0.35)
    add(0.1,boom(1.4,44),0.6)
    for i in [2,4,6,9]: add(P(i)-0.02,boom(1.1,46),0.55)
    for k in range(int((P(9)-P(7))/0.8)): add(P(7)+k*0.8,beat(),0.8)
    add(P(12)+0.1,ping(1100,0.9),0.5); add(P(13)+0.5,ping(700,1.4),0.5)
    add(P(14),pad(P(17)-P(14),[392,494,587,784],0.1),1)
    add(P(17)+0.1,ping(1320,1.0),0.6)
elif name not in ('SPACE','WORDS'):
    bed(0,P(1),0.01,0.35); bed(P(3),P(23),0.01,0.35); crickets(P(4),P(14),0.6)
    add(0.2,ping(),0.6); add(P(3)+0.35,ping(1500),0.8); add(P(3)+0.3,boom(0.8,60),0.4)
    for tt in [2.3,P(1),P(4),P(6),P(13),P(23),P(26),P(30)]: add(tt-0.25,whoosh(0.5),0.35)
    for k in range(9): add(P(8)+0.4+k*0.1,click(),1)
    add(P(7)+0.05,ping(1760,0.8),0.5)
    for k in range(4): add(P(10)+k*0.84,beat(),0.9)
    add(P(12)+0.55,pop(),0.9); add(P(14),boom(1.2,52),0.5); add(P(14),pad(P(21)-P(14),[523,659,784,1046],0.12),1)
    for k in range(5): add(P(21)+k*0.11,pop(),0.5)
    add(P(26),pad(P(30)-P(26),[392,494,587],0.09),1)
elif name=='SPACE':
    bed(0,D,0.012,0.5); bed(P(4),P(14),0.01,0.4)
    for tt in [P(1),P(2),P(4),P(5),P(7),P(9),P(12),P(14),P(15),P(16),P(19)]: add(tt-0.25,whoosh(0.5),0.35)
    for i in [1,3,6,12]: add(P(i)-0.02,boom(1.1,48),0.55)
    add(0.1,boom(1.6,40),0.7)
    for k in range(int((P(14)-P(12))/0.8)): add(P(12)+k*0.8,beat(),0.8)
    for k in range(9): add(P(7)+0.3+k*0.12,pop(),0.5)
    add(P(14),boom(1.8,38),0.7)
    add(P(16)-0.1,ping(900,1.0),0.4); add(P(17)+0.1,ping(1760,0.8),0.5)
    add(P(18)+0.3,ping(1320,1.0),0.6); add(P(18)+0.7,ping(1760,1.0),0.5)
    add(P(19),pad(P(21)-P(19),[392,494,587,784],0.1),1)
elif name=='WORDS':
    bed(0,D,0.012,0.4)
    for tt in [P(2),P(6),P(11),P(16),P(22),P(28),P(32),P(36),P(40)]: add(tt-0.25,whoosh(0.5),0.35)
    for i in [2,13,23,27,30]: add(P(i)-0.02,boom(1.0,50),0.5)
    for k in range(9): add(P(3)+0.2+k*0.08,pop(),0.5)
    add(P(19)+0.1,pop(),0.7); add(P(19)+0.3,pop(),0.5)
    for k in range(int((P(30)-P(27))/0.85)): add(P(27)+k*0.85,beat(),0.8)
    add(P(31),boom(1.4,45),0.7)
    add(P(33),ping(1320,0.9),0.6); add(P(33)+0.3,ping(1760,1.0),0.5)
    for k in range(10): add(P(37)+k*0.2,pop(),0.35)
    add(P(40),pad(P(42)-P(40),[392,494,587,784],0.1),1); add(P(42)-0.1,boom(1.2,45),0.4)
out=out/ max(1e-6,np.abs(out).max())*0.5
sf.write(f'{name}_sfx.wav',out,SR)
print('ok',len(out)/SR)
