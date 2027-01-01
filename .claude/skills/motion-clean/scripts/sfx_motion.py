"""Kit de efeitos sonoros "motion clean" – sintetizado (sem arquivos de terceiros), imitando o padrão medido nas 11 referências:
  swish   – chiado agudo e curto (ruído acima de ~5 kHz, 0,15–0,3 s) em CADA texto/elemento que entra
  whoosh  – passagem mais longa e cheia (0,5–0,8 s, filtro varrendo) em transições e zooms
  rev     – whoosh invertido (cresce até o corte)
  click   – clique de mouse (dois estalos curtos) quando o cursor clica
  pop     – "blip" tonal curto (1,2–2,4 kHz, ~70 ms) quando ícone/objeto aparece; varie o tom
  impact  – impacto grave (sub 45–60 Hz + estalo) em palavra-chave/revelação
  riser   – subida de ruído + tom (0,8–1,6 s) antes de uma revelação
  shimmer – brilho de parciais agudos (0,8–1,2 s) em "mágica"/destaque
  typing  – teclado (cliques rápidos) para texto digitado / barra de busca
  tick    – tique de relógio;  zip – tom subindo rápido;  glitch – falha digital;  ding – sino suave (check/ok)
uso:  python3 sfx_motion.py deixas.json saida.wav DURACAO [trilha=1]
deixas.json = [[tempo,"tipo",ganho,(opções)], ...]   opções: {"p":1.2} muda o tom/velocidade, {"d":0.5} duração
Mixagem (voz por cima):  ffmpeg -i mudo.mp4 -i voz.wav -i sfx.wav -filter_complex "[1:a]apad[a0];[2:a]volume=0.42,apad[a1];[a0][a1]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -t DURACAO final.mp4"""
import sys,json,wave,numpy as np
sr=44100
R=np.random.default_rng(11)
def tt(d):return np.arange(int(d*sr))/sr
def noise(d):return R.normal(0,1,int(d*sr))
def onepole(x,a):  # passa-baixa de um polo (a 0..1)
    y=np.empty_like(x);acc=0.
    for i in range(len(x)):acc+=a*(x[i]-acc);y[i]=acc
    return y
def hp(x,a):return x-onepole(x,a)
def bp_sweep(x,f0,f1,q=4.0):
    # filtro de estado variável com frequência variando no tempo
    n=len(x);f=np.geomspace(max(20,f0),max(20,f1),n) if f0>0 and f1>0 else np.full(n,f0)
    lo=bp=0.;out=np.empty(n);damp=1/q
    for i in range(n):
        g=2*np.sin(np.pi*min(f[i],sr/6)/sr);hi=x[i]-lo-damp*bp;bp+=g*hi;lo+=g*bp;out[i]=bp
    return out
def env_bell(n,peak=.45,p1=2,p2=2.5):
    u=np.linspace(0,1,n);a=np.where(u<peak,(u/peak)**p1,((1-u)/(1-peak))**p2);return a
def norm(x,g=1):m=np.max(np.abs(x))+1e-9;return x/m*g
def swish(d=.22,p=1.0):
    d=d/p;n=int(d*sr);x=noise(d)
    for _ in range(4):x=hp(x,.62)
    x=x*env_bell(n,.35,1.6,3.0);return norm(x,.9)
def whoosh(d=.65,p=1.0):
    d=d/p;n=int(d*sr);x=noise(d);u=np.linspace(0,1,n);f=np.where(u<.45,lerp(350,4200,u/.45),lerp(4200,700,(u-.45)/.55))*p
    y=bp_sweep(x,0,0) if False else None
    lo=bp=0.;out=np.empty(n)
    for i in range(n):
        g=2*np.sin(np.pi*min(f[i],sr/6)/sr);hi=x[i]-lo-.35*bp;bp+=g*hi;lo+=g*bp;out[i]=bp
    rum=np.sin(2*np.pi*np.cumsum(np.full(n,55*p))/sr)*.25
    return norm((out+rum)*env_bell(n,.45,2,2),.9)
def lerp(a,b,x):return a+(b-a)*x
def rev(d=.6,p=1.0):return whoosh(d,p)[::-1]*np.linspace(.3,1,int(d/p*sr))
def click(d=.06,p=1.0):
    x=np.zeros(int(.09*sr))
    for k,o in enumerate([0,.028]):
        i=int(o*sr);t=tt(.012);x[i:i+len(t)]+=(np.sin(2*np.pi*3200*p*t)*.6+R.normal(0,.5,len(t)))*np.exp(-t*420)*(1 if k==0 else .6)
    return norm(x,.8)
def pop(d=.09,p=1.0):
    t=tt(d);f=lerp(2400,1500,np.minimum(1,t/d))*p;ph=2*np.pi*np.cumsum(f)/sr;return norm(np.sin(ph)*np.exp(-t*38)+.2*np.sin(2*ph)*np.exp(-t*60),.7)
def impact(d=1.0,p=1.0):
    t=tt(d);f=lerp(62,42,np.minimum(1,t/.6))*p;sub=np.sin(2*np.pi*np.cumsum(f)/sr)*np.exp(-t*3.2);th=onepole(noise(d),.08)*np.exp(-t*18)*2;sn=hp(noise(d),.3)*np.exp(-t*30)*.5
    return norm(sub+th+sn,1.0)
def riser(d=1.2,p=1.0):
    n=int(d*sr);u=np.linspace(0,1,n);x=noise(d);out=hp(hp(x,.35),.45)*u**2.5;f=lerp(300,1800,u**2)*p;tone=np.sin(2*np.pi*np.cumsum(f)/sr)*u**1.5*.5
    return norm((out+tone)*np.minimum(1,(1-u)*30),.9)
def shimmer(d=1.0,p=1.0):
    t=tt(d);s=np.zeros(len(t))
    for k,f in enumerate([2093,2637,3136,3951,4699,5274]):
        i=int(k*.045*sr);tk=t[:len(t)-i];s[i:]+=np.sin(2*np.pi*f*p*tk)*np.exp(-tk*4)*(1+.5*np.sin(2*np.pi*11*tk))*.4
    return norm(s,.6)
def typing(d=.8,p=1.0):
    x=np.zeros(int(d*sr));tm=0.
    while tm<d-.05:
        i=int(tm*sr);t=tt(.018);x[i:i+len(t)]+=(R.normal(0,1,len(t))*.6+np.sin(2*np.pi*(1800+R.random()*900)*t))*np.exp(-t*300)*(.6+.4*R.random());tm+=.06+R.random()*.05
    return norm(x,.6)
def tick(d=.05,p=1.0):t=tt(d);return norm(np.sin(2*np.pi*4200*p*t)*np.exp(-t*260)+R.normal(0,.3,len(t))*np.exp(-t*400),.6)
def zip_(d=.32,p=1.0):t=tt(d);f=lerp(900,4200,(t/d)**1.5)*p;return norm(np.sin(2*np.pi*np.cumsum(f)/sr)*env_bell(len(t),.7,1,1.5),.5)
def glitch(d=.25,p=1.0):
    x=noise(d);n=len(x);blk=int(.012*sr)
    for i in range(0,n,blk):x[i:i+blk]*=R.random()>.45
    x=np.round(x*4)/4;return norm(hp(x,.4)*env_bell(n,.1,1,1.2),.6)
def ding(d=1.2,p=1.0):t=tt(d);return norm(sum(np.sin(2*np.pi*f*p*t)*np.exp(-t*k) for f,k in [(1318,3),(2637,5),(3951,7)]),.55)
KIT={'swish':swish,'whoosh':whoosh,'rev':rev,'click':click,'pop':pop,'impact':impact,'riser':riser,'shimmer':shimmer,'typing':typing,'tick':tick,'zip':zip_,'glitch':glitch,'ding':ding}
def music(T):
    # trilha ambiente/lo-fi discreta: acordes suaves + bumbo/hat leves, 92 bpm
    N=int((T+1)*sr);m=np.zeros(N);beat=60/92;mf=lambda k:440*2**((k-69)/12);ch=[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,55,59,62]]
    t0=0.;b=0
    while t0<T:
        d=beat*4;x=tt(d);c=ch[b%4];pad=sum(np.sin(2*np.pi*mf(k)*x)*(1+.2*np.sin(2*np.pi*.5*x)) for k in c)*np.minimum(1,x/.6)*np.minimum(1,(d-x)/.6)
        i=int(t0*sr);n=min(len(pad),N-i);m[i:i+n]+=pad[:n]*.018
        for q in range(4):
            j=int((t0+q*beat)*sr);kk=tt(.25);s=np.sin(2*np.pi*(58-25*kk/.25)*kk)*np.exp(-kk*16)*.22;nn=min(len(s),N-j)
            if nn>0:m[j:j+nn]+=s[:nn]
            j2=int((t0+q*beat+beat/2)*sr);h=hp(noise(.04),.5)*np.exp(-tt(.04)*120)*.05;nn=min(len(h),N-j2)
            if nn>0:m[j2:j2+nn]+=h[:nn]
        t0+=d;b+=1
    tm=np.arange(N)/sr;return m*np.clip(tm/1.5,0,1)*np.clip((T-tm)/1.2,0,1)
if __name__=='__main__':
    cues=json.load(open(sys.argv[1]));out=sys.argv[2];T=float(sys.argv[3]);mus=len(sys.argv)<5 or sys.argv[4]!='0'
    N=int((T+1)*sr);mix=np.zeros(N)
    for c in cues:
        t0,kind=c[0],c[1];g=c[2] if len(c)>2 else .4;o=c[3] if len(c)>3 else {}
        s=KIT[kind](**({'d':o['d']} if 'd' in o else {}),p=o.get('p',1.0))*g
        i=int(t0*sr)
        if i<0:s=s[-i:];i=0
        n=min(len(s),N-i)
        if n>0:mix[i:i+n]+=s[:n]
    if mus:mix+=music(T)
    mix=mix/max(1e-9,np.max(np.abs(mix)))*.9
    w=wave.open(out,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close();print('ok',out)
