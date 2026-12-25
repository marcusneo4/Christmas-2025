import sys; sys.argv=['',"54.5"]; from kit import *; import kit
MK='B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:2 F4:1 C#4:1 F4:2 E4:1 C4:1 E4:2 B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:1 B4:1 A4:1 F#4:1 D4:1 F#4:1 A4:4'
def ev(t0,t1,q0,q1):
    out=[];t=t0;i=0;ns=[(mm(a.split(':')[0]),float(a.split(':')[1])) for a in MK.split()]
    while t<t1: m,d=ns[i%len(ns)]; q=q0+(q1-q0)*(t-t0)/(t1-t0); out.append((m,t,d*q)); t+=d*q; i+=1
    return out
def beat(t0,t1,q0,q1,f):
    t=t0;i=0
    while t<t1: q=q0+(q1-q0)*(t-t0)/(t1-t0); f(t,i,q); t+=q; i+=1
def crackle(a,b,g):
    t=a
    while t<b: n=int(SR*rng.uniform(.002,.012)); x=rng.normal(size=n)*np.exp(-np.arange(n)/(n*.25)); put(bp(x,1500,6000),t,g*rng.uniform(.2,1)**2,rng.uniform(.1,.8),.15); t+=rng.exponential(.12)
def xyl(m,t0,g=.24,p=0): x=ar(.7); f=hz(m); put((np.sin(2*np.pi*f*x)+.45*np.sin(2*np.pi*f*3.0*x)*np.exp(-x*22)+.2*np.sin(2*np.pi*f*6.1*x)*np.exp(-x*45))*np.exp(-x*7.5)*np.minimum(1,x/.001),t0,g,p,.35); tick(t0,.08,1900)
sc=[95,93,90,88,86,83,81,78,76,74,71,69,66,64,62,59]
crackle(0,5,.16); crackle(48,53,.08)
play('G5:1 A5:.5 G5:.5 F#5:1 E5:1 D5:1',.3,.29,lambda m,t,d:put(box(hz(m),2.5),t,.12,rng.uniform(-.3,.3),.5))
for i,m in enumerate((59,62,66,71)): pizz(m,2.45+i*.1,.2); put(box(hz(m+12),2),2.47+i*.1,.09,0,.5)
put(strings([35,47],2.0,.6,.3,700),3.5,.16,0,.5)
for tt,f in((4.1,660),(4.7,660),(5.4,1320)): x=ar(.34); put((np.sin(2*np.pi*f*x)+.25*np.sin(6*np.pi*f*x))*np.minimum(1,x/.004)*np.minimum(1,(.34-x)/.05),tt,.14,0,.25)
tick(5.4,.3,900); hit(5.45,.4)
sp=[(5.4,0),(6.3,.45),(7.6,.8),(9.6,.85),(12,.95),(14.1,1.05),(16.9,.95),(18,.8),(18.5,1.05),(20,.7),(20.1,.12),(22.8,.12),(23.1,.7),(25.55,1),(25.62,.04),(27.2,.04),(27.25,1),(30,.7),(32,.6),(33.4,.9),(40.9,1.1),(41.3,.35),(46.6,.22),(46.65,0),(47.5,0),(47.55,.35),(48.3,0),(54,0)]
r=rng.normal(size=int(54*SR)); put(gain(bp(r,240,900),0,[(a,b*.18) for a,b in sp]),0,1,0,.2); put(gain(bp(r,1500,3200),0,[(a,b*.04) for a,b in sp]),0,1,0,.2)
t=6
while t<41:
    if not(20<t<23 or 25.6<t<27.2 or 31.4<t<33.4): tick(t,.10,rng.uniform(2300,3600))
    t+=rng.exponential(.5)+.12
# off they go: the mountain king on tiptoe, then not
for m,t,d in ev(5.7,16.7,.205,.160): pizz(m,t,.17,-.1); pizz(m-12,t,.13,.1); (t>9.6) and bow(m+12,t,d,.08,1900); (t>12.1) and bow(m,t,d,.08,1700)
beat(5.7,16.7,.41,.32,lambda t,i,q:(boom(t,.20+.009*i,75,.3),t>9.6 and tick(t+q/2,.08),t>12.1 and snare(t+q/2,.05)))
for a in(6.7,9.8,11.0): sweep(a,.6,520,300,.03); sweep(a+.6,.5,300,560,.03)
put(noiseband(1.7,300,5000,[(0,0),(1.0,1),(1.7,0)]),16.9,.24,0,.4); sweep(17.0,.75,330,1100,.09,.01); sweep(17.75,.75,1100,360,.09,.01); hit(18.5,.45); put(strings([71,74,78],1.3,.4,.2,2600),17.0,.10,0,.5)
for m,t,d in ev(18.6,19.95,.165,.158): pizz(m,t,.18); bow(m,t,d,.09,1700); bow(m+12,t,d,.06,2200)
beat(18.6,19.95,.33,.32,lambda t,i,q:(boom(t,.28,75,.3),snare(t+q/2,.06)))
for i,m in enumerate(sc): xyl(m,20.18+i*.176+rng.normal()*.010,.23,-.4+.05*i); (i%4==0) and pizz(47,20.18+i*.176,.2)
xyl(59,23.0,.2); xyl(71,23.0,.2)
for m,t,d in ev(23.2,25.4,.150,.132): pizz(m,t,.18); bow(m+12,t,d,.10,2300)
beat(23.2,25.4,.30,.264,lambda t,i,q:snare(t+q/2,.08) or boom(t,.3,80,.25))
# over the hot chocolate
sweep(25.58,1.33,330,1250,.09,.02); put(strings([71,78],1.0,.3,.3,2600),25.7,.08,0,.5)
put(noiseband(.9,300,5200,[(0,0),(.01,1),(.15,.45),(.9,0)]),26.95,.46,.2,.3); boom(26.95,.4,140,.25)
for i in range(8): sweep(27.35+i*.16,.09,300+rng.uniform(0,200),620+rng.uniform(0,300),.08)
tick(27.2,.4,900); pizz(47,28.3,.2); pizz(42,28.5,.2)
for m,t,d in ev(28.7,30.6,.172,.165): pizz(m,t,.18); bow(m,t,d,.09,1500)
beat(28.7,30.6,.344,.33,lambda t,i,q:boom(t,.26,75,.3))
# the cat
put(strings([35,41],1.1,.2,.1,900),30.7,.17,0,.5); pizz(77,31.0,.13); pizz(76,31.3,.13); pizz(75,31.6,.13)
whoosh(31.8,.35,.34,400,5000); hit(32.0,.55); sweep(32.05,1.0,1300,300,.08,.03); put(clack(2.0),33.05,1,.3,.3); put(clack(1.0),33.27,1,.35,.3); pizz(83,32.7,.10)
# two left: flat out
for m,t,d in ev(33.42,40.95,.155,.106):
    tun=38<t<39.6; pizz(m,t,.15); bow(m,t,d,.13,2400 if not tun else 900); bow(m+12,t,d,.10,3000 if not tun else 1000); t>36.2 and put(box(hz(m+24),.8),t,.05,rng.uniform(-.4,.4),.3)
beat(33.42,40.9,.31,.212,lambda t,i,q:(hit(t,.36),snare(t+q/2,.17),i%4==0 and put(strings([35,47,54],q*3.4,.02,.15,1500),t,.17,0,.4)))
whoosh(36.1,.6,.42,150,1600); whoosh(37.0,.6,.42,150,1600)
put(noiseband(1.7,120,900,[(0,0),(.1,1),(1.5,1),(1.7,0)]),38.25,.40,0,.7); whoosh(39.4,.4,.3); hit(40.35,.3)
# slow motion
sweep(40.95,1.5,400,42,.20,0,.5); boom(41.0,.6,60,1.8); put(gain(lp(rng.normal(size=int(5.7*SR)),110)*2.4,41.0,[(41,.05),(44,.13),(46.5,.22),(46.6,0)]),41.0,1,0,.4)
heartb(41.8,46.4,.5,.62,.92,.40)
put(strings([59,60],5.0,2.4,.05,2400),41.2,.18,0,.7); put(strings([83,84],3.0,2.2,.05,4000),43.4,.10,0,.7); sweep(43.6,2.95,220,880,.04,.004,.6)
for i in range(9): tick(42.2+i*.5,.42,1500)
# the shutter: everything stops
for d in(0,.07): put(bp(rng.normal(size=int(.03*SR)),1500,9000)*np.exp(-ar(.03)*120),46.6+d,.7,0,.2)
sweep(46.68,.7,2400,3400,.012)
hit(47.5,.3); put(noiseband(.5,300,4000,[(0,0),(.45,1),(.5,0)]),47.42,.12,0,.4)
for i in range(5): put(box(hz(83),2.4),47.9+i*.27,.18*(.8**i),.1,.5)
boom(47.9,.5); put(strings([43,55,59,62,67],1.0,.02,.6,2600),47.9,.26,0,.5)
play('A4:.5 G4:.5 F#4:.5 E4:1 A4:1 F#4:1 G4:3',48.2,.27,lambda m,t,d:(put(box(hz(m+24),2.5),t,.12,0,.45),put(box(hz(m+12),2.5),t,.11,.1,.45),bow(m,t,d,.08,2600)))
for b,c,d in((.5,'G',1),(1.5,'E',1),(2.5,'C',1),(3.5,'D',1),(4.5,'G',3.5)): put(strings(CHD[c],d*.27*.9,.04,.5,2200),48.2+b*.27,.17,0,.45); boom(48.2+b*.27,.2,80,.4)
put(strings([43,55,59,62,67],1.6,.05,1.2,2600),50.2,.18,0,.5)
for i in range(16): put(box(hz(rng.choice([79,83,86,91])),1.6),50.0+rng.uniform(0,1.8),.03,rng.uniform(-.7,.7),.7)
finish('marble',[(0,1),(46.62,1),(46.72,.10),(47.4,.35),(47.48,1),(47.80,.6),(47.89,1),(99,1)])
