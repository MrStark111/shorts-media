# final mix: voice ~-15 LUFS, score ~13 dB under, ducked under speech (more under Viego's lines), then -14 LUFS
import numpy as np, soundfile as sf, subprocess, json
SR=48000
v,_=sf.read('yasuo/voice.wav'); mu,_=sf.read('yasuo/music.wav'); n=len(mu); v=np.pad(v,(0,max(0,n-len(v))))[:n]
def lufs(x):
    sf.write('/tmp/claude-0/s/726511694410/scratchpad/_ly.wav',x.astype(np.float32),SR); o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/claude-0/s/726511694410/scratchpad/_ly.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float([l for l in o.splitlines() if l.strip().startswith('I:')][-1].split()[1])
# level the game lines to the narrator, segment by segment
T=json.load(open('yasuo/timing.json'))
for s in T['segs']:
    a,b=int(s['start']*SR),int(s['end']*SR); x=v[a:b]
    if len(x)>SR*0.5: x*=10**((-15-lufs(x))/20); v[a:b]=x
v*=10**((-15-lufs(v))/20); mu*=10**((-28-lufs(mu))/20)
e=np.abs(v); w=int(0.05*SR); e=np.convolve(e,np.ones(w)/w,'same'); e/=e.max()
duck=1-0.45*np.clip(e*8,0,1); duck=np.convolve(duck,np.ones(int(0.2*SR))/int(0.2*SR),'same')
mix=v+mu*duck; mix=np.tanh(mix*1.1)/1.1
fade=np.ones(n); fade[-int(1.2*SR):]=np.linspace(1,0,int(1.2*SR)); mix*=fade
sf.write('/tmp/claude-0/s/726511694410/scratchpad/yasuo_mix_pre.wav',np.stack([mix,mix],1).astype(np.float32),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/claude-0/s/726511694410/scratchpad/yasuo_mix_pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','yasuo/mix.wav'],check=True)
print('mix ok')
