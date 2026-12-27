# Score for The Unknown ep.5 (original): E minor, eerie, 120 bpm grid. Pure numpy, seeded: same file every run.
import json, numpy as np, soundfile as sf
SR=48000; cues=json.load(open('../src/canvas-core/unknownEp5.cues.json')); FPS=30
N=cues['N']; T=N/FPS; n=int(T*SR); t=np.arange(n)/SR; rng=np.random.default_rng(11)
st={s['id']:s['start']/FPS for s in cues['shots']}; ev={k:v/FPS for k,v in cues['ev'].items()}
def hz(m): return 440*2**((m-69)/12)
def env_ad(dur,a=0.005,d=1.0):
    k=np.arange(int(dur*SR))/SR; return np.minimum(1,k/a)*np.exp(-k/d)
def add(buf,sig,at,g=1.0):
    i=int(at*SR); j=min(len(buf),i+len(sig)); 
    if i<len(buf): buf[i:j]+=sig[:j-i]*g
def curve(pts):  # piecewise-linear gain over time
    xs,ys=zip(*pts); return np.interp(t,xs,ys)
def lp(x,fc):  # one-pole lowpass
    a=np.exp(-2*np.pi*fc/SR); y=np.empty_like(x); s=0.0
    for i in range(0,len(x),1): s=(1-a)*x[i]+a*s; y[i]=s
    return y
mus=np.zeros(n)
# 1. drone: D2 + A2 + D3, detuned, slow breathing, darker in the calm, open in the tension
drone=np.zeros(n)
for m,g in [(28,1.0),(35,0.55),(40,0.35),(41,0.12)]:
    for d in (-0.12,0.0,0.13):
        f=hz(m)*(1+d/100*6); ph=rng.random()*6.28
        drone+=g*(np.sin(2*np.pi*f*t+ph)+0.3*np.sin(4*np.pi*f*t+ph)+0.12*np.sin(6*np.pi*f*t+ph))
drone*=0.5+0.5*(0.5+0.5*np.sin(2*np.pi*t/8.0))
drone*=curve([(0,0.0),(0.3,0.6),(st['title'],0.5),(st['legend'],0.4),(st['thesis'],0.3),(st['stage'],0.45),(st['motel'],0.35),(st['seance'],0.5),(st['theories'],0.45),(st['dark'],0.7),(st['fog'],0.75),(st['sketch'],0.35),(st['nothing'],0.15),(st['whisper'],0.6),(st['cry'],0.9),(ev['hurle'],1.0),(st['door'],0.8),(st['tentacles'],1.0),(ev['arretent'],1.0),(ev['arretent']+0.05,0.15),(st['abyss'],0.6),(st['square'],0.7),(st['end'],0.55),(T-1.5,0.5),(T,0)])
mus+=drone*0.16
# 2. music box lullaby (FM bell), the calm and the aftermath
motif=[(62,1),(65,1),(69,1.5),(68,0.5),(65,1),(64,1),(62,2),(61,1),(62,1),(65,1),(62,3)]
def bell(m,dur):
    k=np.arange(int(dur*SR))/SR; f=hz(m); mod=np.sin(2*np.pi*f*3.5*k)*np.exp(-k/0.4)*2.2
    return np.sin(2*np.pi*f*k+mod)*np.exp(-k/0.9)*np.minimum(1,k/0.003)
def play_motif(t0,t1,g,step=0.5,transpose=0):
    tt=t0
    while tt<t1-0.5:
        for m,b in motif:
            if tt>=t1: break
            add(mus,bell(m+transpose,2.5),tt,g); tt+=b*step
        tt+=2*step
play_motif(st['thesis'],st['stage'],0.06,transpose=2)
play_motif(st['motel'],st['seance'],0.05,step=0.55,transpose=2)
play_motif(st['voices'],st['hospital'],0.05,step=0.6,transpose=-10)
play_motif(st['sketch'],st['nothing'],0.05,step=0.5,transpose=2)
play_motif(st['abyss'],st['square'],0.045,step=0.65,transpose=-10)
play_motif(st['end']+1,T-1.5,0.05,step=0.5,transpose=2)
# 3. heartbeat pulse, store -> stab, quickening
def thump(g=1):
    k=np.arange(int(0.35*SR))/SR; f=60*np.exp(-k*8)+38; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-k/0.09)*g
tt=st['whisper']; per=0.95
while tt<ev['hurle']-0.1:
    add(mus,thump(),tt,0.5); add(mus,thump(0.7),tt+0.22,0.5); tt+=per; per=max(0.42,per*0.965)
tt=st['dark']
while tt<st['sketch']-0.2: add(mus,thump(0.6),tt,0.35); tt+=1.3
# 4. impacts and risers
def impact(g=1):
    k=np.arange(int(2.5*SR))/SR; f=55*np.exp(-k*3)+30; sub=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-k/0.7)
    nz=rng.standard_normal(len(k))*np.exp(-k/0.12); nz=lp(nz,1800); return (sub*1.0+nz*0.8)*g
def riser(dur):
    k=np.arange(int(dur*SR))/SR; nz=rng.standard_normal(len(k)); x=np.zeros_like(nz); s=0.0
    fc=200+3800*(k/dur)**2; a=np.exp(-2*np.pi*fc/SR)
    for i in range(len(nz)): s=(1-a[i])*nz[i]+a[i]*s; x[i]=s
    return x*(k/dur)**2*1.6
for at,g in [(0.0,0.5),(ev['disparaissent'],0.7),(ev['voici'],0.5),(ev['mort'],0.6),(ev['vides'],0.6),(ev['brise'],1.0),(ev['masse'],1.0),(ev['entite'],0.7),(ev['reponds'],0.8),(st['end'],0.6)]: add(mus,impact(g),at,0.5)
for at in (ev['brise'],ev['masse']): add(mus,riser(2.2),at-2.2,0.25)
# 5. knife scrape at each new board (the series' signature): bright filtered noise, 0.35 s
def scrape():
    k=np.arange(int(0.4*SR))/SR; nz=rng.standard_normal(len(k)); hp=nz-lp(nz,2500); return hp*np.exp(-k/0.12)*(0.6+0.4*np.sin(2*np.pi*31*k))
for s in cues['shots'][1:]: add(mus,scrape(),s['start']/FPS,0.09)
def clank():
    k=np.arange(int(1.2*SR))/SR; x=sum(np.sin(2*np.pi*f*k)*np.exp(-k/d) for f,d in [(523,0.3),(1187,0.18),(1810,0.12),(2630,0.08)]); return x*0.5
for at in (ev['olivia'],ev['nom']): add(mus,clank(),at,0.25)
# duck under the voice (sidechain from the narration envelope)
v,vsr=sf.read('unknown_voice.wav'); v=np.interp(np.arange(n)/SR,np.arange(len(v))/vsr,v) if vsr!=SR else v; v=np.pad(v,(0,max(0,n-len(v))))[:n]
e=np.abs(v); w=int(0.05*SR); e=np.convolve(e,np.ones(w)/w,'same'); e=e/ (e.max()+1e-9)
duck=1-0.55*np.clip(e*6,0,1); duck=np.convolve(duck,np.ones(int(0.12*SR))/int(0.12*SR),'same')
mix=v*0.95+mus*duck*0.9
fade=np.ones(n); fade[-int(1.2*SR):]=np.linspace(1,0,int(1.2*SR)); mix*=fade
mix=mix/np.max(np.abs(mix))*0.9
sf.write('unknown_music.wav',(mus/np.max(np.abs(mus))*0.9).astype(np.float32),SR)
print('ok',T)
