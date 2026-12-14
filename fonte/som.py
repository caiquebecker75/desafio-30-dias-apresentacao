#!/usr/bin/env python3
# Trilha e efeitos da apresentação, sintetizados aqui. Nada de terceiros. python3 fonte/som.py
import numpy as np, subprocess, pathlib, wave
from scipy.signal import fftconvolve, butter, sosfilt
SR=44100; R=pathlib.Path(__file__).resolve().parent.parent/'assets/som'; rng=np.random.default_rng(30)
N=lambda s:int(s*SR)
midi=lambda m:440*2**((m-69)/12)
def filt(x,f,t='low',o=2): return sosfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x,axis=0)
def env(n,a,d): t=np.arange(n)/SR; return np.minimum(1,t/max(a,1e-4))*np.exp(-np.maximum(0,t-a)/d)
def ir(s,br=5200):
    t=np.arange(N(s))/SR; x=rng.standard_normal((len(t),2))*np.exp(-t*6.2/s)[:,None]; x=filt(x,br); x=filt(x,180,'high'); return x/np.sqrt((x**2).sum(0))
SALA,CAT=ir(2.2),ir(4.6,3800)
def rev(x,h,w): y=np.stack([fftconvolve(x[:,c],h[:,c]) for c in(0,1)],1); y*=w; y[:len(x)]+=x; return y
def poe(m,x,t,g=1,pan=0):
    if x.ndim==1: x=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*1.2
    i=N(t); f=min(len(x),len(m)-i)
    if f>0: m[i:i+f]+=x[:f]*g
def pad(ms,s,br=1400,a=1.2,r=1.6):
    n=N(s+r); t=np.arange(n)/SR; o=np.zeros((n,2))
    for m in ms:
        for k,dt in enumerate((-.09,-.03,.04,.1)):
            f=midi(m+dt); ph=rng.random()*6.28; x=sum(np.sin(2*np.pi*f*h*t+ph*h)/h**1.25 for h in range(1,9)); p=(k-1.5)/2
            o[:,0]+=x*(1-p*.6); o[:,1]+=x*(1+p*.6)
    o=filt(o,br); e=np.minimum(1,t/a)*np.minimum(1,np.maximum(0,(s+r-t)/r)); return o*(e**1.4)[:,None]*(1+.07*np.sin(2*np.pi*.21*t))[:,None]/len(ms)*.11
def pluck(m,d=.5,br=1.):
    n=N(d*5); t=np.arange(n)/SR; f=midi(m)
    x=np.sin(2*np.pi*f*t)*env(n,.003,d)+.32*br*np.sin(2*np.pi*f*3.99*t)*env(n,.002,d*.22)+.16*br*np.sin(2*np.pi*f*9.1*t)*env(n,.001,d*.07)+.2*np.sin(2*np.pi*f*2*t)*env(n,.003,d*.5); return x*.3
def sino(m,d=1.6):
    n=N(d*4); t=np.arange(n)/SR; f=midi(m); return sum(a*np.sin(2*np.pi*f*h*t)*env(n,.002,d*q) for h,a,q in((1,1,1),(2.01,.5,.7),(3.02,.22,.45),(5.4,.1,.2)))*.22
def baixo(m,s):
    n=N(s); t=np.arange(n)/SR; f=midi(m); e=np.minimum(1,t/.02)*np.minimum(1,(s-t)/.08); return np.tanh(1.5*(np.sin(2*np.pi*f*t)+.25*np.sin(4*np.pi*f*t)))*e*.3
def bumbo(g=1,f0=48,d=.22):
    n=N(d*5); t=np.arange(n)/SR; f=f0+95*np.exp(-t*38); return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.002,d)*.75*g
def chiado(d,lo,hi,a=.001): n=N(d*6); return filt(filt(rng.standard_normal(n),hi),lo,'high')*env(n,a,d)
def palma():
    x=np.zeros(N(.6)); 
    for q in(0,.011,.021): y=chiado(.05,900,6500); i=N(q); x[i:i+len(y)]+=y[:len(x)-i]
    return x*.3
def volta(m,n):  # dobra a cauda para o começo: emenda sem corte
    y=m[:n].copy(); r=m[n:]; y[:len(r)]+=r; return y
def salva(nome,x,pico=.86,kb=128):
    x=filt(x,28,'high'); x=np.tanh(x/np.abs(x).max()*1.25)/np.tanh(1.25)*pico; w=R/(nome+'.wav')
    with wave.open(str(w),'wb') as f: f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
    subprocess.run(['afconvert','-f','m4af','-d','aac','-b',str(kb*1000),'-q','127',str(w),str(R/(nome+'.m4a'))],check=True); w.unlink()
    print(nome,round(len(x)/SR,2),'s','rms',round(20*np.log10(np.sqrt((x**2).mean())),1),'dB')

# ---------- abertura: só ar, para a capa e a primeira fala ----------
B=60/100; C=B*4
acordes=[([55,62,66,69,74],43),([54,62,66,69,73],42),([57,61,64,69,71],45),([59,62,66,69,73],47)]  # Sol, Ré, Lá, Si menor
def abertura():
    L=C*8; m=np.zeros((N(L+8),2))
    for i,(ch,b) in enumerate(acordes): poe(m,pad(ch,C*2,1000,1.8,2.4),i*C*2,1); poe(m,baixo(b-12,C*2)*.5,i*C*2)
    for q,n in((1.5,81),(3,78),(9.5,85),(12,81),(17.5,83),(20,76),(25.5,78),(28,86)): poe(m,sino(n),q*B,.35,(n%5-2)/3)
    salva('abertura',volta(rev(m,CAT,.9),N(L)),.6)
# ---------- trilha: 32 compassos que abrem aos poucos ----------
def trilha():
    L=C*32; m=np.zeros((N(L+7),2)); seco=np.zeros((N(L+7),2)); duck=np.ones(N(L+7))
    arp=[0,2,4,1,3,2,4,3]
    for k in range(16):
        ch,b=acordes[k%4]; t0=k*C*2; parte=k//4
        poe(m,pad(ch,C*2,1300+parte*350,.5 if parte else 1.1,1.4),t0,.95)
        for q in range(16):
            n=ch[arp[q%8]]+12; g=.62 if q%4==0 else .42
            if parte==0 and q%2: continue
            poe(m,pluck(n,.34+.1*(q%3==0),.7+.25*parte),t0+q*B/2,g,(-.5,.5,-.2,.35)[q%4])
        if parte>=1:
            for q in range(8):
                d=.9 if q%2==0 else .5; poe(seco,baixo(b-12+(12 if q==7 else 0),B*d),t0+q*B,.85)
                poe(seco,bumbo(.95),t0+q*B); i=N(t0+q*B); w=N(.28); duck[i:i+w]=np.minimum(duck[i:i+w],.5+.5*np.linspace(0,1,w))
                poe(seco,chiado(.03,6500,12000),t0+q*B+B/2,.16,.3)
                if parte>=2: [poe(seco,chiado(.014,8000,14000),t0+q*B+x*B/4,.07,-.4) for x in(1,3)]
                if q%2 and parte>=2: poe(m,palma(),t0+q*B,.5)
        if parte>=2:
            mel=[(0,4),(1.5,3),(3,2),(4,4),(6,3),(7,1)] if k%2==0 else [(0,3),(2,4),(3.5,2),(5,3)]
            for q,i in mel: poe(m,sino(ch[i]+12,1.1),t0+q*B,.34,.15)
    m*=duck[:,None]; salva('trilha',volta(rev(m,SALA,.55)+np.pad(seco,((0,len(SALA)-1),(0,0))),N(L)),.72,160)
# ---------- suspense: o relógio é o mesmo de src/final.js ----------
def suspense():
    T=24.0; L=T+26; m=np.zeros((N(L+6),2)); s=np.zeros_like(m)
    def bate(t,g): poe(s,bumbo(g,40,.2),t); poe(s,bumbo(g*.7,36,.24),t+.26)
    poe(m,sino(62,3)*.8,1.5,.5); t=np.arange(N(19.5))/SR
    dr=sum(np.sin(2*np.pi*midi(n+d)*t+d*9) for n in(26,33,38) for d in(-.05,.05)); dr=filt(dr,260)*np.minimum(1,t/9)*.05; poe(s,dr,4.5)
    tt=5.0
    while tt<19.2: g=.45+.5*(tt-5)/14; bate(tt,g); tt+=1.25-.45*(tt-5)/14
    for q,n in((8.5,74),(11.6,73),(15.6,70)): poe(m,sino(n-12,2.4),q,.5); poe(m,sino(n+.15,2.4),q+.02,.18)
    n=N(8.4); t=np.arange(n)/SR; p=t/8.4; r=filt(rng.standard_normal((n,2)),9000); r=filt(r,300,'high')*(p**3)[:,None]*.3
    f=110*2**(p*2.6); r+=np.stack([np.sin(2*np.pi*np.cumsum(f*(1+d))/SR) for d in(-.004,.004)],1)*(p**2.4)[:,None]*.16*(1+.6*np.sign(np.sin(2*np.pi*np.cumsum(4+14*p**2)/SR)))[:,None]
    poe(m,r,T-8.4)
    for i in range(4): q=19.6+i*1.1; poe(s,bumbo(1.15,44,.34),q); poe(m,chiado(.12,200,3000),q,.5); poe(m,pluck(62+[0,3,5,8][i],.5,1.2),q,.8)
    m[N(T-.14):N(T-.005)]*=.12  # um sopro de silêncio antes
    poe(s,bumbo(1.9,30,.9),T); poe(m,chiado(.7,60,9000,.002),T,.55)
    for n,d in((50,0),(57,.01),(62,.02),(66,.03),(69,.04),(74,.05),(78,.06)): poe(m,sino(n+12,3.2),T+d,.4,(n%5-2)/3)
    gl=[74,78,81,86,90,93,98]
    for i in range(34): poe(m,pluck(gl[rng.integers(7)],.16,1.1),T+.35+i*.085+rng.random()*.03,.2+.12*rng.random(),rng.random()*1.6-.8)
    for k in range(5):
        ch,b=acordes[(k+1)%4] if k else ([50,57,62,66,69,74],38); q=T+k*C*2-(0 if k else 0)
        poe(m,pad([x+(0 if k else 0) for x in ch],C*2,2400,.1 if not k else .5,2),q,1.15); poe(s,baixo(b-12 if b>40 else b,C*2)*.7,q)
        if k:
            for z in range(8): poe(s,bumbo(.85),q+z*B); poe(s,chiado(.03,6500,12000),q+z*B+B/2,.14)
            for z in range(16): poe(m,pluck(ch[[0,2,4,1,3,2,4,3][z%8]%len(ch)]+12,.4),q+z*B/2,.45,(-.5,.5)[z%2])
    y=rev(m,CAT,.75)+np.pad(s,((0,len(CAT)-1),(0,0))); y=y[:N(L)]; y[-N(5):]*=np.linspace(1,0,N(5))[:,None]; salva('suspense',y,.92,160)
# ---------- efeitos ----------
def fx():
    def ef(nome,x,h=SALA,w=.5,p=.6,s=1.6): m=np.zeros((N(s),2)); poe(m,x,0); y=rev(m,h,w)[:N(s)]; y[-N(.15):]*=np.linspace(1,0,N(.15))[:,None]; salva(nome,y,p,96)
    for i,f in enumerate((430,520,620,760)):
        n=N(.35); t=np.arange(n)/SR; fr=f*(1+1.1*np.exp(-t*8)-.9*np.exp(-t*55)); ef('gota%d'%(i+1),np.sin(2*np.pi*np.cumsum(fr)/SR)*env(n,.004,.07)*.8)
    n=N(1.3); t=np.arange(n)/SR; x=rng.standard_normal(n); e=np.exp(-((t-.55)/.24)**2); y=np.zeros(n); lp=0
    k=1-np.exp(-2*np.pi*(250+2600*e)/SR)
    for i in range(n): lp+=k[i]*(x[i]-lp); y[i]=lp
    ef('voo',y*e*.9,p=.42,s=1.8); ef('toque',chiado(.006,1500,7000)+np.pad(pluck(86,.03,.5),(0,0))[:len(chiado(.006,1500,7000))],w=.15,p=.3,s=.4)
    x=np.zeros(N(1.6)); 
    for i,q in enumerate((74,78,81,86)): y=sino(q,.6); j=N(i*.075); x[j:j+len(y)]+=y[:len(x)-j]
    ef('certo',x,w=.6,p=.5,s=2); x=np.zeros(N(.9)); y=sino(88,.22); x[:len(y)]+=y[:len(x)]; y=sino(93,.3); j=N(.1); x[j:j+len(y)]+=y[:len(x)-j]; ef('aviso',x,p=.4,s=1.2)
abertura(); trilha(); suspense(); fx()
