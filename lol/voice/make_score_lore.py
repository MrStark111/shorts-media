# Score for Viego lore ep.1 (original): D minor, a music-box lullaby for Isolde, drone, heartbeat, impacts.
# Pure numpy, seeded: the same file every run. Cued from lore_timing.json (segment starts per scene).
import json, numpy as np, soundfile as sf
SR=48000; T=json.load(open('lore_timing.json')); D=T['duration']; n=int(D*SR); t=np.arange(n)/SR; rng=np.random.default_rng(7)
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
dr*=curve([(0,0),(0.5,0.8),(S['camavor'],0.35),(S['isolde'],0.25),(S['poison'],0.6),(S['bed'],0.55),(S['kalista'],0.5),(S['invade'],0.7),(S['stab'],0.8),(S['ruin'],1.0),(S['thresh'],0.85),(S['soul'],0.5),(S['alone'],0.6),(D-1.5,0.4),(D,0)])
mus+=dr*0.14
# 2 music box: Isolde's lullaby (FM bell)
motif=[(62,1),(65,1),(69,1.5),(67,0.5),(65,1),(64,1),(62,2),(61,1),(62,1),(64,1),(65,1),(62,3)]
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
play(S['camavor'],S['poison'],0.05,0.5,12)
play(S['bed'],S['invade'],0.035,0.62,0)
play(S['soul'],D-1.0,0.05,0.6,12)
# 3 heartbeat in the sickness
def thump(f0=55):
    k=np.arange(int(0.35*SR))/SR; return np.sin(2*np.pi*(f0+30*np.exp(-k/0.03))*k)*np.exp(-k/0.09)
tt=S['poison']+0.2
while tt<S['invade']:
    g=0.32 if tt<S['bed']+15 else 0.22
    add(mus,thump(),tt,g); add(mus,thump(48),tt+0.28,g*0.7); tt+=1.0 if tt<S['kalista'] else 1.3
# 4 impacts: a low boom + noise crack
def boom(dur=3.0):
    k=np.arange(int(dur*SR))/SR; nz=rng.standard_normal(len(k))
    return np.sin(2*np.pi*(40+60*np.exp(-k/0.08))*k)*np.exp(-k/0.7)+0.35*nz*np.exp(-k/0.06)
for at,g in [(seg(1)+2.7,0.6),(S['poison']-0.2,0.5),(S['stab']+6.0,0.8),(seg(13)-0.1,0.5),(S['ruin']-0.2,0.9),(S['thresh']-0.2,0.6)]: add(mus,boom(),at,g)
# 5 dark swell (filtered saw chord) under the Ruin and the return
def swell(t0,t1,notes,g):
    k=np.arange(int((t1-t0)*SR))/SR; L=len(k); env=np.minimum(1,k/2.5)*np.minimum(1,(L/SR-k)/1.5); s=np.zeros(L)
    for m in notes:
        f=hz(m)
        for h in range(1,7): s+=np.sin(2*np.pi*f*h*k+rng.random()*6)/h**1.6
    add(mus,s*env,t0,g)
swell(S['invade'],S['stab']+6,[50,53,57],0.018)
swell(S['ruin'],S['thresh'],[38,45,50,53],0.03)
swell(S['thresh'],S['soul'],[41,48,53,56],0.024)
swell(S['soul'],D-1,[50,53,57,62],0.016)
# soft reverb (feedback delays)
for dly,gn in [(0.031,0.35),(0.047,0.3),(0.071,0.25),(0.113,0.2)]:
    dd=int(dly*SR); y=mus.copy(); y[dd:]+=mus[:-dd]*gn; mus=y
mus/=np.abs(mus).max()*1.1
sf.write('lore_music.wav',mus.astype(np.float32),SR); print('score',D)
