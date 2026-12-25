import sys; sys.argv=['',"53"]; from kit import *; import kit
MK='B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:2 F4:1 C#4:1 F4:2 E4:1 C4:1 E4:2 B3:1 C#4:1 D4:1 E4:1 F#4:1 D4:1 F#4:1 B4:1 A4:1 F#4:1 D4:1 F#4:1 A4:4'
def ev(t0,t1,q0,q1):       # the tune, quickening, as (note, time, length, index)
    out=[];t=t0;i=0;ns=[(mm(a.split(':')[0]),float(a.split(':')[1])) for a in MK.split()]
    while t<t1:
        m,d=ns[i%len(ns)]; q=q0+(q1-q0)*(t-t0)/(t1-t0); out.append((m,t,d*q)); t+=d*q; i+=1
    return out
def beat(t0,t1,q0,q1,f):
    t=t0;i=0
    while t<t1: q=q0+(q1-q0)*(t-t0)/(t1-t0); f(t,i,q); t+=q; i+=1
# a quiet living room
def crackle(a,b,g):
    t=a
    while t<b:
        n=int(SR*rng.uniform(.002,.012)); x=rng.normal(size=n)*np.exp(-np.arange(n)/(n*.25)); put(bp(x,1500,6000),t,g*rng.uniform(.2,1)**2,rng.uniform(.1,.8),.15); t+=rng.exponential(.12)
crackle(0,10,.16); crackle(44,52,.08)
play('G5:1 A5:.5 G5:.5 F#5:1 E5:1 D5:1 E5:.5 F#5:.5 G5:2',.7,.32,lambda m,t,d:put(box(hz(m),2.5),t,.11,rng.uniform(-.3,.3),.5))
for i,m in enumerate((59,62,66,71)): tt=3.6+i*1.4; pizz(m,tt,.2); put(box(hz(m+12),2),tt+.02,.09,0,.5); tick(tt+.2,.1)
put(strings([35,47],2.2,.8,.4,700),8.6,.16,0,.5)
for tt,f in((9.5,660),(10.1,660),(10.8,1320)): x=ar(.34); put((np.sin(2*np.pi*f*x)+.25*np.sin(6*np.pi*f*x))*np.minimum(1,x/.004)*np.minimum(1,(.34-x)/.05),tt,.13,0,.25)
tick(10.8,.3,900); hit(10.85,.4)
# rolling: wood under glass
sp=[(10.8,0),(11.8,.5),(13.5,.8),(19.4,.9),(20.38,1),(20.42,.04),(22,.04),(22.05,1),(25.4,.7),(27.2,.6),(29,.9),(36.1,1.1),(36.5,.35),(42.6,.22),(43.4,.6),(44.8,0),(53,0)]
r=rng.normal(size=int(53*SR)); put(gain(bp(r,240,900),0,[(a,b*.17) for a,b in sp]),0,1,0,.2); put(gain(bp(r,1500,3200),0,[(a,b*.04) for a,b in sp]),0,1,0,.2)
t=11.5
while t<36:
    if not 20.4<t<22 and not 26.6<t<28.6: tick(t,.09,rng.uniform(2300,3600))
    t+=rng.exponential(.55)+.12
for m,t,d in ev(11.0,20.2,.215,.165): pizz(m,t,.17,-.1); pizz(m-12,t,.13,.1); (t>15.5) and bow(m+12,t,d,.09,1900)
beat(11.0,20.2,.43,.33,lambda t,i,q:(boom(t,.22+.012*i,75,.3),t>13.7 and tick(t+q/2,.08)))
# over the hot chocolate
sweep(20.35,1.3,330,1250,.09,.02); put(strings([71,78],1.0,.3,.3,2600),20.5,.08,0,.5)
put(noiseband(.9,300,5200,[(0,0),(.01,1),(.15,.45),(.9,0)]),21.75,.42,.2,.3); boom(21.75,.4,140,.25)
for i in range(7): sweep(22.15+i*.17,.09,300+rng.uniform(0,200),620+rng.uniform(0,300),.06)
tick(22.0,.4,900)
for m,t,d in ev(22.9,26.2,.18,.165): pizz(m,t,.18); bow(m,t,d,.09,1500)
beat(22.9,26.2,.36,.33,lambda t,i,q:boom(t,.26,75,.3))
# the cat
put(strings([35,41],.9,.2,.2,900),26.3,.16,0,.5); pizz(77,26.55,.12); pizz(76,26.8,.12)
whoosh(27.0,.35,.34,400,5000); hit(27.2,.55); sweep(27.25,1.0,1300,300,.08,.03); put(clack(.7),28.35,1,.2,.3); put(clack(.4),28.75,1,.25,.3); put(clack(.2),29.0,1,.3,.3)
# two left: flat out
for m,t,d in ev(28.95,36.15,.150,.108):
    pizz(m,t,.15); bow(m,t,d,.13,2400); bow(m+12,t,d,.10,3000); t>32.2 and put(box(hz(m+24),.8),t,.05,rng.uniform(-.4,.4),.3)
beat(28.95,36.1,.30,.216,lambda t,i,q:(hit(t,.42),snare(t+q/2,.17),i%4==0 and put(strings([35,47,54],q*3.4,.02,.15,1500),t,.17,0,.4)))
put(noiseband(1.6,300,5000,[(0,0),(1.55,1),(1.6,0)]),34.6,.16,0,.4)
# slow motion
sweep(36.15,1.5,400,42,.30,0,.5); boom(36.2,.9,60,1.8); put(gain(lp(rng.normal(size=int(6.4*SR)),110)*2.4,36.2,[(36.2,.05),(40,.13),(42.5,.24),(42.6,0)]),36.2,1,0,.4)
for tt in(37.1,38.05,38.95,39.8,40.55,41.2,41.75,42.2): heart(tt,.52)
put(strings([59,60],6.0,3.0,.05,2400),36.4,.07,0,.7); put(strings([83,84],3.4,2.6,.05,4000),39.0,.05,0,.7); sweep(39.5,3.05,220,880,.035,.004,.6)
for i in range(9): tick(38.2+i*.5,.12,1500)
# the line: a shutter, then nothing at all, then the bell
for d in(0,.07): put(bp(rng.normal(size=int(.03*SR)),1500,9000)*np.exp(-ar(.03)*120),42.6+d,.6,0,.2)
sweep(42.68,.8,2400,3400,.012)
for tt in(43.3,43.75): heart(tt,.4)
for i in range(5): put(box(hz(83),2.4),44.2+i*.24,.18*(.8**i),.1,.5)
boom(44.2,.6); put(strings([43,55,59,62,67],1.0,.02,.6,2600),44.2,.3,0,.5); wish(44.45,.265,1)
finish('marble',[(0,1),(42.62,1),(42.75,.12),(43.2,.5),(44.1,.5),(44.19,1),(99,1)])
