# Score for Sett lore ep.3 (original): a D minor music-box lullaby for his mother, war drums for the pits, gold swells for the boss, impacts.
# Pure numpy, seeded: the same file every run. Cued from lore_timing.json (segment starts per scene).
import json, numpy as np, soundfile as sf
SR=48000; T=json.load(open('sett/timing.json')); D=T['duration']; n=int(D*SR); t=np.arange(n)/SR; rng=np.random.default_rng(13)
S={}; [S.setdefault(s['scene'],s['start']) for s in T['segs']]
seg=lambda i: T['segs'][i]['start']
def hz(m): return 440*2**((m-69)/12)
def add(buf,sig,at,g=1.0):
    i=int(at*SR); j=min(len(buf),i+len(sig))
    if 0<=i<len(buf): buf[i:j]+=sig[:j-i]*g
def curve(pts): xs,ys=zip(*sorted(pts)); return np.interp(t,xs,ys)
mus=np.zeros(n)
# 1 drone: D2 A2 D3, detuned, breathing
dr=np.zeros(n)
for m,g in [(38,1.0),(45,0.5),(50,0.3),(53,0.12)]:
    for d in (-0.1,0,0.12):
        f=hz(m)*(1+d/100*6); ph=rng.random()*6.28; dr+=g*(np.sin(2*np.pi*f*t+ph)+0.3*np.sin(4*np.pi*f*t+ph))
dr*=0.6+0.4*np.sin(2*np.pi*t/7)
dr*=curve([(0,0),(0.5,0.8),(S['union'],0.35),(S['leave'],0.5),(S['bully'],0.6),(S['hut'],0.4),(S['night'],0.7),(S['pit'],0.85),(S['coins'],0.4),(S['own'],0.6),(S['shut'],0.9),(S['throne'],0.8),(S['dock'],0.55),(S['home'],0.35),(S['end'],0.6),(D-1.5,0.4),(D,0)])
mus+=dr*0.14
# 2 music box: Isolde's lullaby (FM bell)
motif=[(69,1),(74,1),(72,0.5),(70,0.5),(69,1),(65,1),(67,1.5),(69,0.5),(62,2),(65,1),(67,1),(69,1),(70,0.5),(69,0.5),(67,1),(65,1),(64,1),(62,3)]
def bell(m,dur=2.5):
    k=np.arange(int(dur*SR))/SR; f=hz(m); mod=np.sin(2*np.pi*f*3.5*k)*np.exp(-k/0.4)*2.2
    return np.sin(2*np.pi*f*k+mod)*np.exp(-k/0.9)*np.minimum(1,k/0.003)
def play(t0,t1,g,step=0.5,tr=0):
    tt=t0
    while tt<t1-0.6:
        for m,b in motif:
            if tt>=t1-0.3: break
            add(mus,bell(m+tr),tt,g); tt+=b*step
        tt+=2*step
play(S['union'],S['bully'],0.05,0.45,0)
play(S['hut'],S['night'],0.05,0.5,0)
play(S['coins'],S['own'],0.04,0.45,0)
play(S['home'],D-1.0,0.05,0.45,0)
# 3 heartbeat in the sickness
def thump(f0=55):
    k=np.arange(int(0.35*SR))/SR; return np.sin(2*np.pi*(f0+30*np.exp(-k/0.03))*k)*np.exp(-k/0.09)
for a,b,step,g in [(S['night'],S['rage'],1.0,0.22),(S['rage'],S['coins'],0.5,0.3),(S['own'],S['throne'],0.5,0.3)]:
    tt=a
    while tt<b:
        add(mus,thump(),tt,g); add(mus,thump(48),tt+step*0.5,g*0.6); tt+=step
# 4 impacts: a low boom + noise crack
def boom(dur=3.0):
    k=np.arange(int(dur*SR))/SR; nz=rng.standard_normal(len(k))
    return np.sin(2*np.pi*(40+60*np.exp(-k/0.08))*k)*np.exp(-k/0.7)+0.35*nz*np.exp(-k/0.06)
for at,g in [(seg(1)+5.4,0.6),(S['papa'],0.5),(S['rage'],0.8),(S['boss'],0.7),(seg(15)+8.2,0.85),(S['open'],0.9),(S['throne'],0.5),(S['mother'],0.8),(S['sting'],0.7)]: add(mus,boom(),at,g)
# 5 dark swell (filtered saw chord) under the Ruin and the return
def swell(t0,t1,notes,g):
    k=np.arange(int((t1-t0)*SR))/SR; L=len(k); env=np.minimum(1,k/2.5)*np.minimum(1,(L/SR-k)/1.5); s=np.zeros(L)
    for m in notes:
        f=hz(m)
        for h in range(1,7): s+=np.sin(2*np.pi*f*h*k+rng.random()*6)/h**1.6
    add(mus,s*env,t0,g)
swell(S['leave'],S['bully'],[38,45,50,53],0.02)
swell(S['throne'],S['dock'],[38,45,50,54,57],0.028)
swell(S['dock'],S['home'],[34,41,46,50],0.022)
# soft reverb (feedback delays)
for dly,gn in [(0.031,0.35),(0.047,0.3),(0.071,0.25),(0.113,0.2)]:
    dd=int(dly*SR); y=mus.copy(); y[dd:]+=mus[:-dd]*gn; mus=y
mus/=np.abs(mus).max()*1.1
sf.write('sett/music.wav',mus.astype(np.float32),SR); print('score',D)
