"""Musique + bruitages originaux (synthese), mixes avec la voix. Usage : python3 sfx.py <dossier travail>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly
O=sys.argv[1]; SR=48000; END=26.6; N=int(SR*END); rng=np.random.default_rng(4)
fx=np.zeros(N); mu=np.zeros(N)
def put(b,t,s,g=1):
    i=int(t*SR); n=min(len(s),N-i)
    if n>0: b[i:i+n]+=s[:n]*g
tt=lambda d:np.arange(int(SR*d))/SR
def filt(x,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x)
def whoosh(d=.32): t=tt(d); return filt(rng.normal(size=len(t)),500,4500)*np.sin(np.pi*t/d)**2
def pop(f=420): t=tt(.13); return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*28)
def boom(): t=tt(1.1); return np.sin(2*np.pi*(48*t+8*(1-np.exp(-t*14))))*np.exp(-t*4.5)+filt(rng.normal(size=len(t)),80,900)*np.exp(-t*16)*.5
def coin(f=1900): t=tt(.35); return (np.sin(2*np.pi*f*t)+.6*np.sin(2*np.pi*f*1.5*t))*np.exp(-t*13)
def pluck(f,d=.55): t=tt(d); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(6+4*k))/k for k in(1,2,3,4))*(1-np.exp(-t*600))
def pad(f,d): t=tt(d); return sum(np.sin(2*np.pi*f*r*t) for r in(.997,1,1.004))*np.sin(np.pi*np.clip(t/d,0,1))**.7/3
def rise(d,a,b): t=tt(d); return np.sin(2*np.pi*(a*t+(b-a)*t*t/(2*d)))*(t/d)**1.5
for c in [1.66,2.95,4.3,5.55,6.7,8.25,9.8,11.1,12.3,14.15,16.12,17.35,18.45,20.6,21.6]: put(fx,c-.14,whoosh(),.30)
put(fx,.02,boom(),.5); put(fx,.12,pop(),.35)
for i in range(6): put(fx,.3+i*.22,pop(1500 if i%2 else 1150)[:1800],.13)
for i in range(16): put(fx,1.75+i*.07,pop(400+i*35),.13)
t=tt(1.3); put(fx,2.95,filt(rng.normal(size=len(t)),600,2600)*np.sin(np.pi*t/1.3)*(1+.4*np.sin(60*t)),.16)
put(fx,4.4,pop(300),.4); put(fx,4.95,pop(700),.4); put(fx,5.65,pop(350),.35)
for i in range(18): put(fx,6.8+i*.075+rng.random()*.03,filt(rng.normal(size=900),1500,6000)*np.exp(-np.arange(900)/160),.22)
for i in range(5): put(fx,9.85+i*.25,np.sin(2*np.pi*62*tt(.16))*np.exp(-tt(.16)*18),.5)
put(fx,11.7,boom(),.55); put(fx,11.72,pop(250),.4)
for i in range(8): put(fx,12.6+i*.13,coin(1500+i*110),.10)
put(fx,14.2,rise(1.9,220,620),.09)
put(fx,16.12,boom(),.5)
for i in range(34): put(fx,16.15+i*.065+rng.random()*.03,coin(1500+rng.integers(0,1400)),.08)
put(fx,18.7,rise(1.9,130,520),.10); put(fx,20.6,boom(),.55)
for i in range(6): put(fx,20.7+i*.14,pop(300+i*70),.28)
put(fx,23.0,boom(),.8); put(fx,23.05,coin(1200),.12)
# musique : pizzicati curieux en re mineur, 112 bpm, puis nappe pour le royaume
b=60/112; m=lambda n:440*2**((n-69)/12); CH=[(50,[62,65,69]),(46,[58,62,65]),(53,[60,65,69]),(45,[57,61,64])]
for k in range(int(21.4/(b/2))):
    x=k*b/2; r,c=CH[(k//8)%4]
    if 9.8<x<11.7: continue
    if k%4==0: put(mu,x,pluck(m(r),.8),.55)
    if k%2: put(mu,x,pluck(m(c[(k//2)%3]+(12 if k%8==7 else 0))),.30)
for n in(38,50,57,62,65,69): put(mu,20.9,pad(m(n),5.7),.30)
for i,n in enumerate([62,65,69,74,77,81,86]): put(mu,21.7+i*.17,pluck(m(n),1.2),.3)
v,sr=sf.read(O+'/voice.wav'); v=resample_poly(v,SR,sr); vo=np.zeros(N); put(vo,0,v)
rms=lambda x:np.sqrt(np.mean(x[np.abs(x)>1e-4]**2))
env=np.convolve(np.abs(vo),np.ones(4800)/4800,'same'); duck=1-.35*np.clip(env/(env.max()*.3),0,1)
mu*=rms(vo)*10**(-16/20)/rms(mu); mix=vo+(mu+fx*rms(vo)*2.0)*duck
f=int(SR*.35); mix[-f:]*=np.linspace(1,0,f)
sf.write(O+'/mix.wav',mix/np.abs(mix).max()*.9,SR)
