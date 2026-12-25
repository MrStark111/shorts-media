# Bruitages + nappe sombre (synthèse maison, aucune musique sous licence)
import numpy as np, soundfile as sf, json, unicodedata
from scipy.signal import lfilter
SR=48000
TM=json.load(open('hk1_timing.json')); D=TM['duration']+0.1
P=lambda i: TM['phrases'][i]['start']
def WT(p,w):
    for x in TM['words']:
        if x['p']==p and unicodedata.normalize('NFD',x['w'].upper()).encode('ascii','ignore').decode().replace("'","").strip('.,!?').startswith(w): return x['start']
    return P(p)
out=np.zeros(int(SR*D)); rng=np.random.default_rng(7)
def lp(x,a): return lfilter([a],[1,a-1],x)
def add(t,sig,g=1.0):
    i=int(t*SR); j=min(len(out),i+len(sig))
    if 0<=i<len(out): out[i:j]+=sig[:j-i]*g
def env(n,a,d): e=np.ones(n); na=max(1,int(a*SR)); e[:na]=np.linspace(0,1,na); e*=np.exp(-np.arange(n)/SR/d); return e
def boom(d=1.4,f=48): n=int(SR*d); t=np.arange(n)/SR; return np.sin(2*np.pi*f*t*(1-0.3*t))*env(n,0.004,0.4)+lp(rng.standard_normal(n),0.02)*env(n,0.002,0.12)*2
def whoosh(d=0.5): n=int(SR*d); x=rng.standard_normal(n); a=np.sin(np.linspace(0,np.pi,n))**2; return lp(x,0.08)*a*1.5
def bell(f=440,d=3.0): n=int(SR*d); t=np.arange(n)/SR; return sum(np.sin(2*np.pi*f*m*t)*g for m,g in [(1,1),(2.76,0.4),(5.4,0.2)])*env(n,0.003,0.9)*0.5
def crack(): n=int(SR*0.9); x=rng.standard_normal(n)*env(n,0.001,0.08); return lp(x,0.4)*2+boom(0.9,60)*0.5
def rise(d=1.2): n=int(SR*d); t=np.arange(n)/SR; return lp(rng.standard_normal(n),0.05)*(t/d)**2*1.5
def pad(t0,t1,freqs,g):
    n=int(SR*(t1-t0)); tt=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f*tt+np.sin(2*np.pi*0.2*tt)*0.3)+0.3*np.sin(2*np.pi*f*2.003*tt) for f in freqs)/len(freqs)
    fe=np.minimum(1,tt/1.2)*np.minimum(1,(t1-t0-tt)/1.2); add(t0,x*fe,g)
def rain(t0,t1,g): n=int(SR*(t1-t0)); x=lp(rng.standard_normal(n),0.35); tt=np.arange(n)/SR; add(t0,x*np.minimum(1,tt/0.3)*np.minimum(1,(t1-t0-tt)/0.3),g)
# nappe : ré mineur grave, assombrie sur le sacrifice, remontée finale
pad(0,P(3),[73.4,110,174.6],0.22); pad(P(3)-0.5,P(7),[69.3,103.8,164.8],0.24); pad(P(7)-0.5,D,[73.4,110,146.8,220],0.24)
add(0.12,boom(1.8,40),0.9); add(0.1,whoosh(0.5),0.4); add(1.15,boom(1.4,46),0.7)
for i in range(1,9): add(P(i)-0.25,whoosh(0.45),0.25)
add(WT(1,'HALLOWNEST'),bell(587,3.5),0.35)
rain(P(2),WT(2,'ET')+2.5,0.35); add(WT(2,'ET'),boom(1.2,52),0.5)
add(P(4)+0.85,crack(),0.9); add(P(4)+0.85,boom(1.6,38),0.7)
add(P(5),boom(1.2,55),0.5); add(WT(5,'UNE'),bell(880,3),0.3); add(WT(5,'UNE')+0.6,rise(1.4)[::-1],0.4)
add(P(6),boom(2.0,34),0.9)
add(P(7)-1.2,rise(1.2),0.5); add(P(7),boom(1.6,44),0.7); add(P(7),bell(440,4),0.35)
add(P(8),boom(1.4,48),0.6)
out=out/max(1e-6,np.abs(out).max())*0.5
sf.write('hk1_sfx.wav',out,SR); print('sfx',len(out)/SR)
