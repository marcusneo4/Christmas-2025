import sys; sys.argv=['',"76"]; from kit import *; import kit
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
crackle(0,10,.16); crackle(66,75,.08)
play('G5:1 A5:.5 G5:.5 F#5:1 E5:1 D5:1 E5:.5 F#5:.5 G5:2',.7,.32,lambda m,t,d:put(box(hz(m),2.5),t,.11,rng.uniform(-.3,.3),.5))
for i,m in enumerate((59,62,66,71)): tt=3.6+i*1.4; pizz(m,tt,.2); put(box(hz(m+12),2),tt+.02,.09,0,.5); tick(tt+.2,.1)
put(strings([35,47],2.2,.8,.4,700),8.6,.16,0,.5)
for tt,f in((9.5,660),(10.1,660),(10.8,1320)): x=ar(.34); put((np.sin(2*np.pi*f*x)+.25*np.sin(6*np.pi*f*x))*np.minimum(1,x/.004)*np.minimum(1,(.34-x)/.05),tt,.13,0,.25)
tick(10.8,.3,900); hit(10.85,.4)
sp=[(10.8,0),(11.8,.45),(13.2,.8),(14.6,.45),(15.8,.8),(18,.9),(22,1.05),(26.5,.95),(27.6,.8),(28.4,1.05),(32.4,.7),(32.6,.12),(36.0,.12),(36.4,.7),(38.76,1),(38.82,.04),(40.4,.04),(40.45,1),(45,.7),(47.2,.6),(49,.9),(57.1,1.1),(57.5,.35),(64,.22),(64.8,.6),(66.2,0),(76,0)]
r=rng.normal(size=int(76*SR)); put(gain(bp(r,240,900),0,[(a,b*.17) for a,b in sp]),0,1,0,.2); put(gain(bp(r,1500,3200),0,[(a,b*.04) for a,b in sp]),0,1,0,.2)
t=11.5
while t<57:
    if not(32.4<t<36.3 or 38.8<t<40.4 or 46.6<t<48.8): tick(t,.09,rng.uniform(2300,3600))
    t+=rng.exponential(.55)+.12
# over the hills and round the tree: the mountain king, on tiptoe, then not
for m,t,d in ev(11.0,26.5,.225,.170): pizz(m,t,.17,-.1); pizz(m-12,t,.13,.1); (t>16.2) and bow(m+12,t,d,.08,1900); (t>20.4) and bow(m,t,d,.08,1700)
beat(11.0,26.5,.45,.34,lambda t,i,q:(boom(t,.20+.007*i,75,.3),t>16.2 and tick(t+q/2,.08),t>20.4 and snare(t+q/2,.05)))
for a in(12.4,15.0,17.4): sweep(a,.7,520,300,.03); sweep(a+.7,.6,300,560,.03)
# the loop
put(noiseband(1.7,300,5000,[(0,0),(1.0,1),(1.7,0)]),26.8,.24,0,.4); sweep(26.9,.75,330,1100,.09,.01); sweep(27.65,.75,1100,360,.09,.01); hit(28.4,.45); put(strings([71,74,78],1.3,.4,.2,2600),26.9,.10,0,.5)
for m,t,d in ev(28.5,32.3,.170,.158): pizz(m,t,.18); bow(m,t,d,.09,1700); bow(m+12,t,d,.06,2200)
beat(28.5,32.3,.34,.32,lambda t,i,q:(boom(t,.28,75,.3),snare(t+q/2,.06)))
# down the xylophone
def xyl(m,t0,g=.24,p=0): x=ar(.7); f=hz(m); put((np.sin(2*np.pi*f*x)+.45*np.sin(2*np.pi*f*3.0*x)*np.exp(-x*22)+.2*np.sin(2*np.pi*f*6.1*x)*np.exp(-x*45))*np.exp(-x*7.5)*np.minimum(1,x/.001),t0,g,p,.35); tick(t0,.08,1900)
sc=[95,93,90,88,86,83,81,78,76,74,71,69,66,64,62,59]
for i,m in enumerate(sc): xyl(m,32.72+i*.232+rng.normal()*.012,.22,-.4+.05*i); (i%4==0) and pizz(47,32.72+i*.232,.2)
xyl(59,36.45,.2); xyl(71,36.45,.2)
for m,t,d in ev(36.7,38.6,.150,.135): pizz(m,t,.18); bow(m+12,t,d,.10,2300)
beat(36.7,38.6,.30,.27,lambda t,i,q:snare(t+q/2,.08) or boom(t,.3,80,.25))
# over the hot chocolate
sweep(38.78,1.33,330,1250,.09,.02); put(strings([71,78],1.0,.3,.3,2600),38.9,.08,0,.5)
put(noiseband(.9,300,5200,[(0,0),(.01,1),(.15,.45),(.9,0)]),40.15,.42,.2,.3); boom(40.15,.4,140,.25)
for i in range(7): sweep(40.55+i*.17,.09,300+rng.uniform(0,200),620+rng.uniform(0,300),.06)
tick(40.4,.4,900)
for m,t,d in ev(41.9,45.8,.178,.165): pizz(m,t,.18); bow(m,t,d,.09,1500)
beat(41.9,45.8,.356,.33,lambda t,i,q:boom(t,.26,75,.3))
# the cat
put(strings([35,41],1.0,.2,.2,900),45.9,.17,0,.5); pizz(77,46.3,.12); pizz(76,46.6,.12); pizz(75,46.85,.12)
whoosh(47.0,.35,.34,400,5000); hit(47.2,.55); sweep(47.25,1.0,1300,300,.08,.03); put(clack(.7),48.35,1,.2,.3); put(clack(.35),48.7,1,.25,.3)
# two left: flat out
for m,t,d in ev(48.95,57.15,.155,.106):
    tun=54.2<t<55.8; pizz(m,t,.15); bow(m,t,d,.13,2400 if not tun else 900); bow(m+12,t,d,.10,3000 if not tun else 1000); t>52.4 and put(box(hz(m+24),.8),t,.05,rng.uniform(-.4,.4),.3)
beat(48.95,57.1,.31,.212,lambda t,i,q:(hit(t,.42),snare(t+q/2,.17),i%4==0 and put(strings([35,47,54],q*3.4,.02,.15,1500),t,.17,0,.4)))
whoosh(52.2,.6,.42,150,1600); whoosh(53.05,.6,.42,150,1600)
put(noiseband(1.7,120,900,[(0,0),(.1,1),(1.5,1),(1.7,0)]),54.1,.40,0,.7); whoosh(55.6,.4,.3)
put(noiseband(1.6,300,5000,[(0,0),(1.55,1),(1.6,0)]),55.6,.16,0,.4)
# slow motion
sweep(57.15,1.5,400,42,.30,0,.5); boom(57.2,.9,60,1.8); put(gain(lp(rng.normal(size=int(6.8*SR)),110)*2.4,57.2,[(57.2,.05),(61,.13),(63.9,.24),(64.0,0)]),57.2,1,0,.4)
heartb(58.1,63.8,.5,.6,.98,.42)
put(strings([59,60],6.4,3.0,.05,2400),57.4,.07,0,.7); put(strings([83,84],3.8,2.8,.05,4000),60.0,.05,0,.7); sweep(60.6,3.35,220,880,.035,.004,.6)
for i in range(10): tick(59.0+i*.5,.12,1500)
for d in(0,.07): put(bp(rng.normal(size=int(.03*SR)),1500,9000)*np.exp(-ar(.03)*120),64.0+d,.6,0,.2)
sweep(64.08,.8,2400,3400,.012)
for tt in(64.75,65.2): heart(tt,.42)
for i in range(5): put(box(hz(83),2.4),65.7+i*.24,.18*(.8**i),.1,.5)
boom(65.7,.6); put(strings([43,55,59,62,67],1.0,.02,.6,2600),65.7,.3,0,.5); wish(65.95,.27,1)
finish('marble',[(0,1),(64.02,1),(64.15,.12),(64.6,.5),(65.6,.5),(65.69,1),(99,1)])
