import numpy as np, scipy.signal as sg, scipy.io.wavfile as wf
SR=44100; FPS=24; import sys
T=float(sys.argv[1]) if len(sys.argv)>1 else 60; N=int(SR*T); rng=np.random.default_rng(3)
at=lambda f:f/FPS
dry=np.zeros((N+SR*4,2)); wet=np.zeros((N+SR*4,2))
def put(x,t,g=1,pan=0,w=.4):
    i=int(t*SR)
    if i<0 or i>=N: return
    x=x[:len(dry)-i]; l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); s=np.stack([x*l,x*r],1)*g
    dry[i:i+len(x)]+=s*(1-w*.5); wet[i:i+len(x)]+=s*w
def hz(m): return 440*2**((m-69)/12)
S=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
mid=lambda n:S[n[0]]+(int(n[-1])+1)*12
def box(f,dur=3.2):          # a tine plucked by the drum: near-harmonic, bright for an instant, long soft ring
    t=np.arange(int(SR*dur))/SR; x=np.zeros_like(t)
    for m,a,d in ((1,1,1.5),(2.003,.30,.8),(3.01,.13,.45),(5.43,.10,.16),(8.9,.05,.07)):
        if f*m<15000: x+=a*np.sin(2*np.pi*f*m*t+rng.random()*6)*np.exp(-t/d)
    c=rng.normal(size=len(t))*np.exp(-t/.0025)*.12; b,a=sg.butter(2,[2500/(SR/2),9000/(SR/2)],'band'); x+=sg.lfilter(b,a,c)
    x[:44]*=np.linspace(0,1,44); return x
def strings(notes,dur,att=1.2,rel=1.6,bright=1400):
    t=np.arange(int(SR*(dur+rel)))/SR; x=np.zeros_like(t)
    for n in notes:
        for d in(-.06,.02,.07):
            f=hz(n+d)*(1+.0025*np.sin(2*np.pi*(4.7+d*4)*t+rng.random()*6)); x+=sg.sawtooth(2*np.pi*np.cumsum(f)/SR+rng.random()*6)
    b,a=sg.butter(2,bright/(SR/2)); x=sg.lfilter(b,a,x)/len(notes)/3
    e=np.minimum(1,t/att)**1.5*np.where(t>dur,np.maximum(0,1-(t-dur)/rel)**2,1); return x*e
def noiseband(dur,lo,hi,env):
    n=int(SR*dur); x=rng.normal(size=n); b,a=sg.butter(2,[lo/(SR/2),hi/(SR/2)],'band'); return sg.lfilter(b,a,x)*np.interp(np.arange(n)/SR,*zip(*env))
# ---------- a lantern going out: a breath, a falling hum, a soft low knock
def out(f,g=1):
    at=lambda x:x
    put(noiseband(.7,300,2200,[(0,0),(.05,1),(.2,.35),(.7,0)]),at(f),.16*g,0,.5)
    t=np.arange(int(SR*1.6))/SR; fr=196*np.exp(-t*.55)+30; put(np.sin(2*np.pi*np.cumsum(fr)/SR)*np.exp(-t*2.1)*np.minimum(1,t/.03),at(f)+.05,.16*g,0,.6)
    put(np.sin(2*np.pi*np.cumsum(70*np.exp(-t*3)+38)/SR)*np.exp(-t*4)*np.minimum(1,t/.004),at(f)+.12,.42*g,0,.35)

rng=np.random.default_rng(8)
def gain(x,t0,keys): 
    t=t0+np.arange(len(x))/SR; return x*np.interp(t,[k[0] for k in keys],[k[1] for k in keys])
def lp(x,f,o=2): b,a=sg.butter(o,f/(SR/2)); return sg.lfilter(b,a,x)
def bp(x,lo,hi,o=2): b,a=sg.butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return sg.lfilter(b,a,x)
def clack(k,tun=False):
    n=int(SR*.16); t=np.arange(n)/SR; x=np.sin(2*np.pi*(74+30*np.exp(-t*60))*t)*np.exp(-t*38)*.9+bp(rng.normal(size=n),500,2600)*np.exp(-t*75)*.55+np.sin(2*np.pi*1130*t)*np.exp(-t*55)*.05
    return x*k*np.minimum(1,t/.001)
def whistle(t0,g,d1=.45,d2=1.15,far=True):
    for st,d in ((0,d1),(d1+.12,d2)):
        n=int((d+.35)*SR); tt=np.arange(n)/SR; e=np.minimum(1,tt/.07)*np.where(tt>d,np.exp(-(tt-d)*13),1); x=0
        for f in (466,554,698): ph=2*np.pi*np.cumsum(f*(1-.035*np.exp(-tt*14)+.003*np.sin(2*np.pi*5.5*tt)))/SR; x=x+np.sin(ph)+.25*np.sin(2*ph)
        x=x/3+bp(rng.normal(size=n),1200,4200)*.12; put(x*e,t0+st,g,.2,.85 if far else .5)
def clank(t0,g):
    for f,d,a in ((410,.5,1),(655,.42,.7),(1480,.22,.5),(2730,.12,.35)): n=int(d*2*SR); tt=np.arange(n)/SR; put(np.sin(2*np.pi*f*tt)*np.exp(-tt/d*4),t0,.13*a*g,.1,.35)
    put(clack(1),t0,.6*g,0,.3)
def pluck(m,t0,g=.16): n=int(.35*SR); tt=np.arange(n)/SR; put((np.sin(2*np.pi*hz(m)*tt)+.4*np.sin(4*np.pi*hz(m)*tt))*np.exp(-tt*15)*np.minimum(1,tt/.003),t0,g,0,.3)

def ar(d): return np.arange(int(SR*d))/SR
def boom(t0,g=.5,f0=70,d=.6,w=.4): t=ar(d*2.5); put(np.sin(2*np.pi*np.cumsum(f0*np.exp(-t*6/d*.6)+34)/SR)*np.exp(-t*3/d)*np.minimum(1,t/.003),t0,g,0,w)
def hit(t0,g=.4): boom(t0,g,95,.35); put(bp(rng.normal(size=int(.12*SR)),300,3000)*np.exp(-ar(.12)*40),t0,g*.5,0,.35)
def tick(t0,g=.1,f=2600): t=ar(.05); put(np.sin(2*np.pi*f*t)*np.exp(-t*160)+bp(rng.normal(size=len(t)),2000,9000)*np.exp(-t*260)*.5,t0,g,rng.uniform(-.3,.3),.25)
def snare(t0,g=.1): put(bp(rng.normal(size=int(.16*SR)),900,7000)*np.exp(-ar(.16)*30),t0,g,.1,.3)
def sweep(t0,d,f0,f1,g=.1,vib=0,w=.35): t=ar(d); f=f0*(f1/f0)**(t/d); put(np.sin(2*np.pi*np.cumsum(f*(1+vib*np.sin(2*np.pi*9*t)))/SR)*np.minimum(1,t/.02)*np.minimum(1,(d-t)/.05),t0,g,0,w)
def boing(t0,g=.18): t=ar(.9); f=150+110*np.exp(-t*4)*np.sin(2*np.pi*11*t)+60*t; put((np.sin(2*np.pi*np.cumsum(f)/SR)+.4*np.sin(4*np.pi*np.cumsum(f)/SR))*np.exp(-t*4.2)*np.minimum(1,t/.004),t0,g,0,.25)
def whoosh(t0,d,g=.2,lo=250,hi=3200): put(noiseband(d,lo,hi,[(0,0),(d*.55,1),(d,0)]),t0,g,0,.4)
def poof(t0,g=.25): put(noiseband(.7,150,1800,[(0,0),(.02,1),(.18,.4),(.7,0)]),t0,g,0,.4)
def bells(t0,t1,step,g=.03):
    t=t0
    while t<t1:
        for f in(4100,5230,6470): x=ar(.09); put(np.sin(2*np.pi*(f+rng.uniform(-60,60))*x)*np.exp(-x*45),t+rng.normal()*.004,g,rng.uniform(-.5,.5),.3)
        t+=step
def heart(t0,g=.4):
    for d,a,f in((0,1,150),(.2,.65,125)):
        boom(t0+d,g*a,58,.32,.3); t=ar(.22); p=2*np.pi*np.cumsum(f*(.62+.38*np.exp(-t*30)))/SR
        put((np.sin(p)+.35*np.sin(2*p))*np.exp(-t*16)*np.minimum(1,t/.004),t0+d,g*a*.75,0,.3)
NN=dict(C=0,D=2,E=4,F=5,G=7,A=9,B=11)
def mm(n): v=NN[n[0]]; k=n[1:]; v+=k.count('#')-k.count('b'); return v+(int(k[-1])+1)*12
def pizz(m,t0,g=.12,pan=0): t=ar(.4); f=hz(m); put((np.sin(2*np.pi*f*t)+.5*np.sin(4*np.pi*f*t)*np.exp(-t*8)+.25*np.sin(6*np.pi*f*t)*np.exp(-t*14))*np.exp(-t*12)*np.minimum(1,t/.002),t0,g,pan,.3)
def bow(m,t0,d,g=.12,bright=2200): put(strings([m] if np.isscalar(m) else m,d*.8,.02,.12,bright),t0,g,0,.35)
def play(tune,t0,q,fn,shift=0):
    b=0
    for n in tune.split():
        p,d=n.split(':'); d=float(d)
        if p!='R': fn(mm(p)+shift,t0+b*q,d*q)
        b+=d
    return t0+b*q
LOUD=dict(rail=.97)
def finish(name,duck=[(0,1)],trim=1.0):
    global dry,wet
    n=int(SR*2.6); t=np.arange(n)/SR; ir=rng.normal(size=(n,2))*np.exp(-t*2.8)[:,None]; b_,a_=sg.butter(1,4200/(SR/2)); ir=sg.lfilter(b_,a_,ir,axis=0); ir[:int(.015*SR)]=0; ir/=np.sqrt((ir**2).sum(0))
    rev=np.stack([sg.fftconvolve(wet[:,c],ir[:,c])[:len(wet)] for c in(0,1)],1); ts=np.arange(len(rev))/SR; k=np.interp(ts,*zip(*duck))
    m=((dry+rev*.7)*k[:,None])[:N]; b_,a_=sg.butter(2,28/(SR/2),'high'); m=sg.lfilter(b_,a_,m,axis=0); m[-int(1.5*SR):]*=np.linspace(1,0,int(1.5*SR))[:,None]
    m/=np.quantile(np.abs(m),.9995)
    lo=sg.sosfilt(sg.butter(2,110,'low',fs=SR,output='sos'),m,axis=0); h=np.tanh(lo*5)+.6*np.abs(np.tanh(lo*5))      # small speakers cannot play the deepest notes: give them overtones to hear
    m=m-.35*lo+.26*sg.sosfilt(sg.butter(2,[130,450],'band',fs=SR,output='sos'),h,axis=0); m*=LOUD.get(name,1)*.80/np.quantile(np.abs(m),.9995); m=np.tanh(m*1.1)*.92; wf.write(f'/home/claude/film/{name}.wav',SR,(m*32767).astype(np.int16))
    print(name,len(m)/SR,' '.join(f'{i}:{20*np.log10(np.sqrt((m[i*SR:(i+2)*SR]**2).mean())+1e-9):.0f}' for i in range(0,int(T)-1,2)))
WISH='D5:1 G5:1 G5:.5 A5:.5 G5:.5 F#5:.5 E5:1 E5:1 E5:1 A5:1 A5:.5 B5:.5 A5:.5 G5:.5 F#5:1 D5:1 D5:1 B5:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2'
WCH=[(1,'G',3),(4,'C',3),(7,'A',3),(10,'D',3),(13,'B',3),(16,'E',3),(19,'C',1.5),(20.5,'D',1.5),(22,'G',3)]
CHD=dict(G=[43,55,59,62],C=[48,55,60,64],A=[45,57,61,64],D=[50,57,62,66],B=[47,59,63,66],E=[52,55,59,64])
def wish(t0,q,g=1):
    for o,k in((12,.12),(0,.10)): play(WISH,t0,q,lambda m,t,d:put(box(hz(m+o),2.5),t,k*g,rng.uniform(-.3,.3),.45))
    play(WISH,t0,q,lambda m,t,d:bow(m-12,t,d,.09*g,2600))
    for b,c,d in WCH: put(strings(CHD[c],d*q*.9,.05,.4,2000),t0+b*q,.16*g,0,.45); boom(t0+b*q,.22*g,80,.4)
    return t0+24*q
GOOD='D5:1 G5:1 G5:1 G5:1 F#5:2 F#5:1 G5:1 F#5:1 E5:1 D5:2 A5:1 B5:1 A5:1 G5:1 D6:1 D5:1 D5:.5 D5:.5 E5:1 A5:1 F#5:1 G5:2'
GCH=[(1,'G',3),(4,'D',3),(7,'A',3),(10,'D',3),(13,'G',3),(16,'G',3),(19,'C',1.5),(20.5,'D',1.5),(22,'G',2)]
def verse(tune,chords,t0,q,g=1,big=False):
    for o,k in((12,.12),(0,.10))+(((24,.05),) if big else ()): play(tune,t0,q,lambda m,t,d:put(box(hz(m+o),2.5),t,k*g,rng.uniform(-.3,.3),.45))
    play(tune,t0,q,lambda m,t,d:(bow(m-12,t,d,.09*g,2600),big and bow(m,t,d,.07*g,3200)))
    for b,c,d in chords:
        put(strings(CHD[c],d*q*.9,.05,.4,2000),t0+b*q,.16*g,0,.45); boom(t0+b*q,.22*g,80,.4)
        for e in range(1,int(d)): put(box(hz(CHD[c][1+e%3]+12),1.4),t0+(b+e)*q,.05*g,.2,.4); 
    return t0+24*q
def creak(t0,d,f0=34,f1=70,g=.34):
    x=ar(d); f=f0+(f1-f0)*np.sin(np.pi*x/d)**1.5+rng.normal(size=len(x))*3; s=sg.sawtooth(2*np.pi*np.cumsum(f)/SR); y=sum(sg.lfilter(*sg.iirpeak(c/(SR/2),9),s) for c in(620,1130,1890,2700)); put(y*np.sin(np.pi*np.minimum(1,x/d))**.6*(.6+.4*np.sin(2*np.pi*3.1*x)),t0,g,0,.45)
def heartb(t0,t1,g0,g1,s0,s1):
    t=t0
    while t<t1: k=(t-t0)/(t1-t0); heart(t,g0+(g1-g0)*k); t+=s0+(s1-s0)*k
def wah(t0,m,d,g=.13): # a sad little trombone
    x=ar(d); f=hz(m)*(1-.05*(x/d)**2)*(1+.012*np.sin(2*np.pi*6*x)); s=sg.sawtooth(2*np.pi*np.cumsum(f)/SR); c=500+900*np.abs(np.sin(2*np.pi*2.2*x)); y=lp(s,900)*(.5+.5*np.abs(np.sin(2*np.pi*2.2*x))); put(y*np.minimum(1,x/.03)*np.minimum(1,(d-x)/.08),t0,g,0,.3)
def stab(t0,notes,g=.26): put(strings(notes,.22,.005,.25,3600),t0,g,0,.4); hit(t0,g*1.7)
