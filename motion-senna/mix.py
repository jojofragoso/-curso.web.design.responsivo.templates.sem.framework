import json, subprocess, numpy as np, sys
SR=48000; N=int(30*SR); out=np.zeros((N,2))
def load(n):
    raw=subprocess.run(['ffmpeg','-v','error','-i',f'../video-verstappen-interlagos/assets/sfx/{n}.wav','-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32).reshape(-1,2).astype(np.float64)
for t,n,g in json.load(open('build/events.json')):
    x=load(n); x=x/ (np.abs(x).max()+1e-9) * g
    i=int(t*SR); k=min(len(x),N-i); out[i:i+k]+=x[:k]
out*=0.9/max(1,np.abs(out).max()/0.9)
subprocess.run(['ffmpeg','-v','error','-y','-f','f64le','-ar',str(SR),'-ac','2','-i','-','build/sfx.wav'],input=out.tobytes(),check=True)
