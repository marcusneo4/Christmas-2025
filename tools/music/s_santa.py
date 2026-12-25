import sys; sys.argv=['',"82"]; from kit import *; import kit
HARK='D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:1 B4:2'
JB='B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2'
put(gain(bp(rng.normal(size=int(82*SR)),180,900),0,[(0,.09),(12,.05),(16,.12),(28,.12),(30,.04),(40.4,.03),(40.6,0),(71,0),(71.2,.03),(80,0)]),0,1,-.2,.3)
# a sleeping village
play(HARK,.9,.60,lambda m,t,d:t<12.2 and put(box(hz(m+12),3),t,.14,rng.uniform(-.3,.3),.5))
for a,c in((.9,'G'),(3.3,'G'),(5.7,'D'),(8.1,'G'),(10.2,'D')): put(strings(CHD[c][1:],2.2,.9,.8,1000),a,.09,0,.6)
for i,m in enumerate((79,83,86,91)): put(box(hz(m),3),4.4+i*2.1,.09,-.4+.27*i,.6)
# here he comes
bells(12.3,29.7,.145,.022); put(noiseband(2.6,120,3000,[(0,0),(2.45,1),(2.6,0)]),14.1,.36,0,.4); boom(16.6,.9,70,1.3); whoosh(16.4,.8,.5,200,5000)
for k,tt in enumerate((13.0,13.45,13.9)): pass
q=.29; t=14.2; i=0; prog=['G','G','C','G','C','G','A','D']
play(JB,16.8,q/2*1.0*2/1.45,lambda m,t,d:t<28.0 and (bow(m,t,d,.16,2800),bow(m+12,t,d,.09,3400),put(box(hz(m+24),1.2),t,.06,rng.uniform(-.3,.3),.4)))
bq=q/1.45
t=13.4;i=0
while t<28.2:
    g=min(1,.35+(t-13.4)/5); c=CHD[prog[(i//8)%8]] if t>=16.8 else CHD['D']
    bow([c[0],c[1]],t,bq/2,.13*g,1600); bow([c[1+(i%3)]+12],t+bq/2,bq/2,.10*g,2400)
    if t>16.7: (hit if i%2==0 else snare)(t,.34 if i%2==0 else .14)
    t+=bq; i+=1
for tt in(20.12,24.52): out(tt,2.2); whoosh(tt-.35,.6,.3)
# down, across the snow, and up to somebody made of it
put(noiseband(1.7,250,3800,[(0,0),(.06,1),(1.1,.6),(1.6,0),(1.7,0)]),28.4,.5,0,.3); sweep(28.6,1.2,900,250,.05,.02); hit(28.4,.5)
pizz(67,29.95,.16); tick(30.3,.2,1800); poof(30.35,.45); pizz(55,30.8,.2)
# upside down in a chimney
P=lambda s,t0,q,g=.15,sh=0:play(s,t0,q,lambda m,t,d:pizz(m+sh,t,g,rng.uniform(-.2,.2)))
P('G3:1 R:1 G3:1 B3:.5 C4:.5 D4:1 R:1 C#4:1 R:1',31.4,.24,.2)
for i in range(9): put(bp(rng.normal(size=int(.07*SR)),200,1200)*np.exp(-ar(.07)*50),31.5+i*.24,.16,rng.uniform(-.2,.2),.2)
P('F#4:.5 F4:.5 E4:1',33.85,.22,.16); put(noiseband(.3,300,1500,[(0,0),(.2,1),(.3,0)]),34.45,.2)
hit(34.9,.7); boing(34.9,.3); sweep(35.0,.75,1500,260,.13,.01); poof(35.05,.3); boom(35.8,.5,80,.4)
P('D4:.5 G4:1',35.95,.2,.17)
P('G3:1 D4:1 G3:1',36.45,.17,.18); sweep(36.95,.3,400,900,.08); put(noiseband(.25,150,900,[(0,0),(.01,1),(.25,0)]),37.35,.5); boom(37.35,.5,110,.25)
for i in range(6): sweep(37.6+i*.1,.07,700+60*(i%2),900,.05)
put(noiseband(.45,700,4200,[(0,0),(.4,1),(.45,0)]),38.15,.22); sweep(38.75,.6,1400,180,.14,.01); boom(39.35,.8,90,.6)
for i in range(11): tt=39.35+i*.055+rng.uniform(0,.05); put(clack(.35*rng.uniform(.3,1)),tt,1,rng.uniform(-.5,.5),.3); clank(tt,.10*rng.uniform(.3,1))
tick(40.1,.14,2100)
# two living rooms, fast asleep
whoosh(40.35,.7,.28); play('G4:1.5 A4:.5 G4:1 E4:3',40.9,.34,lambda m,t,d:t<42.9 and put(box(hz(m+12),2),t,.12,0,.5))
def snore(t0,p,g=.12):
    x=ar(.75); put(bp(rng.normal(size=len(x)),90,520)*(.5+.5*sg.square(2*np.pi*27*x))*np.sin(np.pi*x/.75),t0,g*2.2,p,.2); y=ar(.6); put(np.sin(2*np.pi*(900+250*y)*y)*np.sin(np.pi*y/.6),t0+.85,g*.10,p,.3)
snore(41.0,-.6); snore(41.35,.6)
boom(43.0,1.1,85,.9); hit(43.0,.8); put(strings([62,63,68,74],.5,.01,.3,3400),43.25,.24,0,.4)
for k,p in((43.27,-.5),(43.38,.5)): sweep(k,.35,520,980,.07,.02)
whoosh(43.9,.35,.2); boom(44.2,.8,120,.4); clank(44.25,.2); boom(44.62,.5,130,.3); boom(44.95,.3,140,.25); poof(44.2,.35)
pizz(62,45.35,.2,-.3); pizz(61,45.55,.12,-.3); pizz(65,46.25,.2,.3); pizz(64,46.45,.12,.3)
sweep(47.5,.35,300,520,.05)
# on tiptoe: Sugar Plum, more or less
SP='G5:1 E5:1 G5:2 F#5:2 D#5:2 E5:2 D5:1 D5:1 D5:2 C#5:1 C#5:1 C#5:2 C5:1 C5:1 C5:2 B4:1 E5:1 C5:1 E5:1 B4:2'
def steps(t0,t1,st):
    t=t0;i=0
    while t<t1: pizz(40+(i%2)*3,t,.22,-.2+.4*(i%2)); t+=st; i+=1
steps(48.7,50.3,.36); play(SP,48.7,.18,lambda m,t,d:t<50.3 and put(box(hz(m+12),1.2),t,.13,.1,.5))
x=ar(.75); put(sg.lfilter(*sg.butter(2,[500/(SR/2),2600/(SR/2)],'band'),sg.sawtooth(2*np.pi*np.cumsum(38+34*np.sin(np.pi*x/.75)+rng.normal(size=len(x))*4)/SR))*np.sin(np.pi*x/.75),50.4,.42,0,.35)
put(strings([68,69],.9,.1,.1,3000),50.55,.05,0,.6)
steps(51.7,54.4,.34); play(SP,51.7,.17,lambda m,t,d:t<54.4 and put(box(hz(m+12),1.2),t,.13,.1,.5))
put(strings([40,47,52],1.6,.8,.4,900),54.4,.14,0,.5); sweep(55.8,.45,260,520,.06); pizz(64,56.3,.2); pizz(67,56.85,.2)
for i in range(13): tt=57.75+i*.125; put(clack(.24),tt,1,.25*(-1)**i,.2); tick(tt+.05,.13,rng.uniform(1700,3000))
# nobody breathes
put(strings([38,45],3.6,.8,.1,600),59.9,.17,0,.6)
for i in range(5): heart(59.95+i*.42 if i<4 else 61.7,.48)
pizz(74,60.45,.13,-.4); pizz(73,61.3,.13,.4)
put(strings([62,66,69,74],1.7,1.2,.05,2600),61.8,.13,0,.6)
for i in range(16): put(box(hz([74,78,81,86][i%4]+12*(i//8)),1.2),61.85+i*.105,.05+.003*i,rng.uniform(-.5,.5),.5)
for i in range(34): snare(62.35+1.15*(i/34)**.92,.05+.10*i/34)
# and there it is
hit(63.6,.8); poof(63.6,.4); put(strings([43,55,59,62,67],1.2,.02,.5,2800),63.62,.3,0,.5)
for i in range(12): put(box(hz(67+[0,4,7,12][i%4]+12*(i//4)),2),63.66+i*.045,.10,rng.uniform(-.5,.5),.5)
sweep(63.95,.16,700,1250,.12,0,.2); sweep(64.15,.22,1250,800,.12,.03,.2); boing(63.7,.14)
e=wish(64.75,.262,1); bells(64.9,79.5,.262,.02)
put(strings(CHD['G'],1.0,.05,.4,2200),e,.1,0,.4); e=wish(71.2-.262,.29,1.05); put(strings([43,55,59,62,67,74],1.6,.03,1,2800),e,.24,0,.5); print('ends',e)
hsh=lambda n:(np.sin(n*127.1)*43758.5453)%1
for i in range(17):
    tt=71.1+i*.5+hsh(i)*.3; boom(tt,.38,90,.6); put(noiseband(1.1,1500,8000,[(0,0),(.02,.6),(.3,.3),(1.1,0)]),tt+.05,.06,rng.uniform(-.7,.7),.5)
finish('santa',[(0,1),(50.38,1),(63.2,1),(63.5,.8),(63.56,.12),(63.59,.12),(63.6,1),(99,1)])
