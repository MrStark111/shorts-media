import numpy as np, soundfile as sf, json, sys, subprocess
name, twist_i = sys.argv[1], int(sys.argv[2])   # twist phrase index
TM=json.load(open(f'{name}_timing.json')); D=TM['duration']+0.05; tw=TM['phrases'][twist_i]['start']
SR=48000; n=int(SR*D); t=np.arange(n)/SR; rng=np.random.default_rng(3)
def lp(x,a):
    from scipy.signal import lfilter
    return lfilter([a],[1,a-1],x)
m=np.zeros(n)
def chord(t0,t1,fs,g):
    i0,i1=int(t0*SR),min(n,int(t1*SR)); tt=np.arange(i1-i0)/SR; L=(i1-i0)/SR
    s=sum(np.sin(2*np.pi*f*tt+0.6*np.sin(2*np.pi*0.2*tt+f)) + 0.4*np.sin(2*np.pi*f*2*tt) for f in fs)/len(fs)
    e=np.minimum(1,tt/1.2)*np.minimum(1,(L-tt)/1.2); m[i0:i1]+=s*e*g
tens=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]]
bright=[[261.6,329.6,392],[196,246.9,293.7],[220,261.6,329.6],[174.6,220,261.6]]
k=0; x=0.0
while x<tw: chord(x,min(x+4.2,tw+0.5),tens[k%4],0.5+0.25*min(1,x/tw)); x+=4.0; k+=1
# riser avant le twist
r0=max(0,tw-3.0); i0,i1=int(r0*SR),int(tw*SR); nn=i1-i0; rn=lp(rng.standard_normal(nn),0.12); m[i0:i1]+=rn*np.linspace(0,1,nn)**2*0.9
# drop : silence 0.15 s puis accords lumineux
m[int((tw-0.15)*SR):int(tw*SR)]*=0.1
k=0; x=tw
while x<D: chord(x,min(x+4.2,D),bright[k%4],0.7); x+=4.0; k+=1
# sub grave
sub=np.sin(2*np.pi*55*t)*0.25*np.minimum(1,t/2); m+=sub
# pulsation de tension
for q in np.arange(0,tw,0.5): 
    i=int(q*SR); j=min(n,i+int(0.2*SR)); tt=np.arange(j-i)/SR; m[i:j]+=np.sin(2*np.pi*110*tt)*np.exp(-tt*18)*0.18
m=m/np.abs(m).max()*0.5
sf.write(f'{name}_music.wav',m,SR); print('music ok',D)
