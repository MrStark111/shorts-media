# final mix: voice ~-15 LUFS, score ~12 dB under, ducked a further ~5 dB under speech, then -14 LUFS
import numpy as np, soundfile as sf, subprocess
SR=48000
v,vsr=sf.read('trapper_voice.wav'); mu,_=sf.read('trapper_music.wav'); n=len(mu)
v=np.interp(np.arange(n)/SR,np.arange(len(v))/vsr,v)
def lufs(x):
    sf.write('/tmp/_l.wav',x.astype(np.float32),SR); o=subprocess.run(['ffmpeg','-hide_banner','-i','/tmp/_l.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr
    return float([l for l in o.splitlines() if l.strip().startswith('I:')][-1].split()[1])
v*=10**((-15-lufs(v))/20); mu*=10**((-27-lufs(mu))/20)
e=np.abs(v); w=int(0.05*SR); e=np.convolve(e,np.ones(w)/w,'same'); e/=e.max()
duck=1-0.45*np.clip(e*8,0,1); duck=np.convolve(duck,np.ones(int(0.15*SR))/int(0.15*SR),'same')
mix=v+mu*duck; mix=np.tanh(mix*1.1)/1.1
fade=np.ones(n); fade[-int(1.2*SR):]=np.linspace(1,0,int(1.2*SR)); mix*=fade
sf.write('trapper_mix_pre.wav',np.stack([mix,mix],1).astype(np.float32),SR)
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','trapper_mix_pre.wav','-af','loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','trapper_mix.wav'],check=True)
print('mix ok')
