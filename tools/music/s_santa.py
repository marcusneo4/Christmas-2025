import sys; sys.argv=['',"103"]; from kit import *; import kit
HARK='D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:1 B4:2'
JB='B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2'
put(gain(bp(rng.normal(size=int(103*SR)),180,900),0,[(0,.09),(12,.05),(16,.12),(19.2,.12),(19.5,.05),(24.2,.05),(24.5,.11),(26.6,.06),(30.3,.11),(32,.11),(34,.04),(44.3,.03),(44.5,0),(86,0),(86.2,.03),(102,0)]),0,1,-.2,.3)
# a sleeping village
play(HARK,.9,.60,lambda m,t,d:t<12.2 and put(box(hz(m+12),3),t,.14,rng.uniform(-.3,.3),.5))
for a,c in((.9,'G'),(3.3,'G'),(5.7,'D'),(8.1,'G'),(10.2,'D')): put(strings(CHD[c][1:],2.2,.9,.8,1000),a,.09,0,.6)
for i,m in enumerate((79,83,86,91)): put(box(hz(m),3),4.4+i*2.1,.09,-.4+.27*i,.6)
# here he comes
bells(12.3,19.3,.145,.022); bells(24.2,34.0,.145,.022); put(noiseband(2.6,120,3000,[(0,0),(2.45,1),(2.6,0)]),14.1,.36,0,.4); boom(16.6,.9,70,1.3); whoosh(16.4,.8,.5,200,5000)
bq=.20; prog=['G','G','C','G','C','G','A','D']
def chase(t0,t1,tune,off=0):
    play(tune,t0,bq*2,lambda m,t,d:t<t1 and (bow(m,t,d,.16,2800),bow(m+12,t,d,.09,3400),put(box(hz(m+24),1.2),t,.06,rng.uniform(-.3,.3),.4)))
    t=t0;i=0
    while t<t1-.05: c=CHD[prog[(i//8+off)%8]]; bow([c[0],c[1]],t,bq/2,.13,1600); bow([c[1+(i%3)]+12],t+bq/2,bq/2,.10,2400); (hit if i%2==0 else snare)(t,.34 if i%2==0 else .14); t+=bq; i+=1
t=13.4
while t<16.6: g=.35+(t-13.4)/5; c=CHD['D']; bow([c[0],c[1]],t,.1,.13*g,1600); bow([c[2]+12],t+.1,.1,.10*g,2400); t+=.2
chase(16.8,19.3,JB)
# the first roof: shut
hit(19.72,.7); put(clack(.9),19.72,1,0,.3)
for tt in(20.71,21.16): hit(tt,.6); put(clack(.9),tt,1,0,.3); poof(tt,.12)
pizz(67,20.05,.16); pizz(66,20.3,.14)
for i in range(16): clank(21.42+i*.09+rng.uniform(0,.02),.13*rng.uniform(.5,1)) if (i%6)<4 else None
wah(22.85,58,.34); wah(23.22,56,.75); out(23.4,1.3); whoosh(23.8,.5,.4)
chase(24.3,26.6,'D5:1 G4:1.5 A4:.5 B4:4',2)
# the second: gone to bed, just this minute
put(box(hz(83),2),26.75,.08,0,.5); put(box(hz(79),2),27.05,.08,0,.5)
tick(27.5,.5,1500); tick(27.56,.35,900); sweep(27.55,.8,520,90,.12,0,.4)
def snore0(t0,p,g=.12):
    x=ar(.75); put(bp(rng.normal(size=len(x)),90,520)*(.5+.5*sg.square(2*np.pi*27*x))*np.sin(np.pi*x/.75),t0,g*2.2,p,.4); y=ar(.6); put(np.sin(2*np.pi*(900+250*y)*y)*np.sin(np.pi*y/.6),t0+.8,g*.12,p,.4)
snore0(28.1,.2); snore0(29.35,.2,.09); pizz(62,28.75,.18); pizz(61,29.0,.16); pizz(60,29.3,.18); whoosh(29.7,.8,.4)
chase(30.3,32.3,'C5:1 C5:1 C5:1.5 C5:.5 C5:1',4)
put(noiseband(1.7,250,3800,[(0,0),(.06,1),(1.1,.6),(1.6,0),(1.7,0)]),32.3,.5,0,.3); sweep(32.5,1.2,900,250,.05,.02); hit(32.3,.5)
pizz(67,33.85,.16); tick(34.2,.2,1800); poof(34.25,.45); pizz(55,34.7,.2)
# upside down in a chimney
P=lambda s,t0,q,g=.15,sh=0:play(s,t0,q,lambda m,t,d:pizz(m+sh,t,g,rng.uniform(-.2,.2)))
P('G3:1 R:1 G3:1 B3:.5 C4:.5 D4:1 R:1 C#4:1 R:1',35.30,.24,.2)
for i in range(9): put(bp(rng.normal(size=int(.07*SR)),200,1200)*np.exp(-ar(.07)*50),35.40+i*.24,.16,rng.uniform(-.2,.2),.2)
P('F#4:.5 F4:.5 E4:1',37.75,.22,.16); put(noiseband(.3,300,1500,[(0,0),(.2,1),(.3,0)]),38.35,.2)
hit(38.80,.7); boing(38.80,.3); sweep(38.90,.75,1500,260,.13,.01); poof(38.95,.3); boom(39.70,.5,80,.4)
P('D4:.5 G4:1',39.85,.2,.17)
P('G3:1 D4:1 G3:1',40.35,.17,.18); sweep(40.85,.3,400,900,.08); put(noiseband(.25,150,900,[(0,0),(.01,1),(.25,0)]),41.25,.5); boom(41.25,.5,110,.25)
for i in range(6): sweep(41.50+i*.1,.07,700+60*(i%2),900,.05)
put(noiseband(.45,700,4200,[(0,0),(.4,1),(.45,0)]),42.05,.22); sweep(42.65,.6,1400,180,.14,.01); boom(43.25,.8,90,.6)
for i in range(11): tt=43.25+i*.055+rng.uniform(0,.05); put(clack(.35*rng.uniform(.3,1)),tt,1,rng.uniform(-.5,.5),.3); clank(tt,.10*rng.uniform(.3,1))
tick(44.00,.14,2100)
# two bedrooms, fast asleep
whoosh(44.25,.7,.28); play('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3',44.8,.30,lambda m,t,d:t<47.4 and put(box(hz(m+12),2),t,.12,0,.5))
def snore(t0,p,g=.12): snore0(t0,p,g)
snore(44.9,-.6); snore(45.25,.6); snore(46.3,-.6); snore(46.65,.6)
boom(47.6,1.1,85,.9); hit(47.6,.9); put(strings([62,63,68,74],.5,.01,.3,3400),47.78,.26,0,.4)
for k,p in((47.8,-.5),(47.91,.5)): sweep(k,.35,520,980,.07,.02)
whoosh(48.8,.4,.2); boom(49.2,.8,120,.4); clank(49.25,.2); boom(49.62,.5,130,.3); boom(49.95,.3,140,.25); poof(49.2,.35)
pizz(62,50.45,.2,-.3); pizz(61,50.65,.12,-.3); pizz(65,51.35,.2,.3); pizz(64,51.55,.12,.3); heartb(51.9,53.2,.25,.3,.7,.65)
# the door
tick(53.3,.25,1300); creak(53.35,.75,30,52,.30); creak(54.2,1.15,28,84,.42); put(strings([40,47],2.6,1.0,.5,700),53.1,.13,0,.6); put(strings([75,76],1.8,1.2,.2,2800),53.8,.035,0,.7); pizz(70,55.3,.12); pizz(69,55.55,.12)
SP='G5:1 E5:1 G5:2 F#5:2 D#5:2 E5:2 D5:1 D5:1 D5:2 C#5:1 C#5:1 C#5:2 C5:1 C5:1 C5:2 B4:1 E5:1 C5:1 E5:1 B4:2'
def steps(t0,t1,st):
    t=t0;i=0
    while t<t1: pizz(40+(i%2)*3,t,.22,-.2+.4*(i%2)); t+=st; i+=1
steps(56.05,58.5,.36); play(SP,56.05,.18,lambda m,t,d:t<58.5 and put(box(hz(m+12),1.2),t,.13,.1,.5))
creak(58.6,.8,34,74,.42); put(strings([68,69],1.0,.1,.1,3000),58.75,.05,0,.6); heart(59.3,.3)
steps(59.95,62.6,.34); play(SP,59.95,.17,lambda m,t,d:t<62.6 and put(box(hz(m+12),1.2),t,.13,.1,.5))
put(strings([40,47,52],1.6,.8,.4,900),62.6,.14,0,.5); sweep(64.0,.45,260,520,.06); pizz(64,64.5,.2); pizz(67,65.05,.2)
for i in range(13): tt=65.95+i*.125; put(clack(.24),tt,1,.25*(-1)**i,.2); tick(tt+.05,.13,rng.uniform(1700,3000))
# nobody breathes
put(strings([38,45],7.6,.8,.1,600),68.1,.17,0,.6); heartb(68.15,75.7,.42,.75,.62,.27); pizz(74,68.65,.13,-.4); pizz(73,69.5,.13,.4)
# the lid, again and again
TK=[70.2,71.55,72.65,73.55,74.2,74.75,75.15,75.5]
for i,tt in enumerate(TK):
    r=[38,39,41,42,44,45,47,48][i]; stab(tt,[r,r+12,r+18,r+24],.20+.02*i); nx=(TK+[75.9])[i+1]; L=nx-tt; put(noiseband(L,400,6500,[(0,0),(L*.95,1),(L,0)]),tt,.10+.022*i,0,.35); creak(tt+.05,min(.6,L*.8),40+4*i,90+8*i,.20)
    put(strings([r+36,r+37],L*.9,L*.6,.03,3800),tt,.05+.006*i,0,.5)
for i in range(40): snare(73.55+2.3*(i/40)**.9,.03+.12*i/40)
heart(76.08,.75); heart(76.5,.75)
# and there it is
boom(76.8,1.1,80,1.4); hit(76.8,1); poof(76.8,.45); put(strings([43,55,59,62,67],1.0,.02,.5,2800),76.82,.34,0,.5)
for i in range(16): put(box(hz(67+[0,4,7,12][i%4]+12*(i//4)),2),76.86+i*.05,.10,rng.uniform(-.5,.5),.5)
wah(78.0,60,.26); wah(78.28,58,.26); wah(78.56,56,.75)
# we wish you
e=wish(79.35,.262,1); bells(79.6,100.5,.262,.02); put(strings(CHD['G'],.3,.05,.3,2200),e-.1,.1,0,.4)
e2=verse(GOOD,GCH,e+.05,.285,.95); e3=verse(WISH,WCH,e2+.02,.33,1.08,True); print('verses',e,e2,e3)
put(strings([43,55,59,62,67,74],2.0,.03,1.2,2800),e3-.33,.28,0,.6)
for i in range(40): put(box(hz(rng.choice([79,83,86,91,95])),1.6),90.6+rng.uniform(0,2.4),.016,rng.uniform(-.9,.9),.8)
hsh=lambda n:(np.sin(n*127.1)*43758.5453)%1
for i in range(30):
    tt=86.1+i*.46+hsh(i)*.3; boom(tt,.30,90,.6); put(noiseband(1.1,1500,8000,[(0,0),(.02,.6),(.3,.3),(1.1,0)]),tt+.05,.05,rng.uniform(-.7,.7),.5)
finish('santa',[(0,1),(58.58,1),(75.88,1),(75.92,.10),(76.02,.12),(76.06,1),(76.75,1),(76.78,.1),(76.8,1),(150,1)])
