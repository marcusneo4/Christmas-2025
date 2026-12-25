import sys,json; sys.argv=['',"75"]; from kit import *; import kit
E=json.load(open('/home/claude/film/santa.edit.json'))
def W(f):      # a moment of the uncut film, in seconds of the finished one (as splice().when in stage3d.js)
    for a,b,c,d in E:
        if c-1e-6<=f<=d+1e-6 and d>c: return a+(f-c)/(d-c)*(b-a)
    n=sorted([r for r in E if r[2]>f],key=lambda r:r[2]); return n[0][0] if n else E[-1][1]
HARK='D4:1 G4:1 G4:1.5 F#4:.5 G4:1 B4:1 B4:1 A4:1 D5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:1 B4:2'
JB='B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2'
put(gain(bp(rng.normal(size=int(75*SR)),180,900),0,[(0,.09),(5.8,.05),(8,.10),(11,.11),(11.2,.05),(15.6,.05),(18.6,.08),(20.5,.05),(27.8,.03),(28.2,0),(59.6,0),(59.8,.03),(74,0)]),0,1,-.2,.3)
# a sleeping village
play(HARK,.5,.42,lambda m,t,d:t<6.0 and put(box(hz(m+12),3),t,.14,rng.uniform(-.3,.3),.5))
for a,c in((.92,'G'),(2.6,'G'),(4.28,'D')): put(strings(CHD[c][1:],1.6,.6,.6,1000),a,.09,0,.6)
for i,m in enumerate((79,83,86,91)): put(box(hz(m),3),(3.1,4.0,4.8,5.5)[i],.08,.4-.27*i,.6)
# here he comes
bells(5.8,11.0,.145,.024); bells(15.7,20.4,.145,.024); put(noiseband(2.2,120,3000,[(0,0),(2.05,1),(2.2,0)]),7.9,.36,0,.4); boom(10.0,.7,70,1.2); whoosh(9.7,.8,.5,200,5000)
bq=.20; prog=['G','G','G','G','C','G','A','D']
def chase(t0,t1,tune,off=0):
    play(tune,t0,bq*2,lambda m,t,d:t<t1 and (bow(m,t,d,.16,2800),bow(m+12,t,d,.09,3400),put(box(hz(m+24),1.2),t,.06,rng.uniform(-.3,.3),.4)))
    t=t0;i=0
    while t<t1-.05: c=CHD[prog[(i//8+off)%8]]; bow([c[0],c[1]],t,bq/2,.13,1600); bow([c[1+(i%3)]+12],t+bq/2,bq/2,.10,2400); (hit if i%2==0 else snare)(t,.34 if i%2==0 else .14); t+=bq; i+=1
t=6.0
while t<9.95: g=.25+(t-6.0)/4; c=CHD['D'] if t>8 else CHD['G']; bow([c[0],c[1]],t,.1,.12*g,1500); bow([c[2]+12],t+.1,.1,.09*g,2300); t+=.2
play('B4:1 B4:1 B4:2 B4:1 B4:1 B4:2',6.0,.22,lambda m,t,d:put(box(hz(m+12),1.6),t,.10,0,.5))
chase(10.02,11.0,'B4:1 B4:1 B4:2')
# the first roof: shut
land=W(19.72); hit(land,.7); put(clack(1.2),land,1,0,.3); pizz(67,land+.33,.18); pizz(66,land+.58,.16)
for f in(20.71,21.16): hit(W(f),.6); put(clack(1.2),W(f),1,0,.3); poof(W(f),.14)
for i in range(15): (i%6)<4 and clank(13.05+i*.075+rng.uniform(0,.02),.16*rng.uniform(.5,1))
wah(14.3,58,.32,.2); wah(14.66,56,.62,.2); whoosh(W(23.8),.45,.4)
# the second: gone to bed, just this minute
put(box(hz(83),2),15.7,.09,0,.5); put(box(hz(79),2),15.88,.09,0,.5)
c_=W(27.5); tick(c_,.6,1500); tick(c_+.06,.4,900); sweep(c_+.05,.7,520,110,.13,0,.4)
def snore0(t0,p,g=.12):
    x=ar(.75); put(bp(rng.normal(size=len(x)),90,520)*(.5+.5*sg.square(2*np.pi*27*x))*np.sin(np.pi*x/.75),t0,g*2.2,p,.4); y=ar(.6); put(np.sin(2*np.pi*(900+250*y)*y)*np.sin(np.pi*y/.6),t0+.8,g*.12,p,.4)
snore0(16.6,.2,.2); snore0(17.7,.2,.16); pizz(62,17.15,.2); pizz(61,17.4,.18); pizz(60,17.65,.2); whoosh(18.1,.6,.4)
# down, across the snow, and up to somebody made of it
put(noiseband(1.5,250,3800,[(0,0),(.06,1),(1.0,.6),(1.4,0),(1.5,0)]),18.62,.5,0,.3); sweep(18.8,1.1,900,250,.05,.02); hit(18.7,.5)
pizz(67,20.3,.2); tick(20.62,.25,1800); poof(20.68,.5); pizz(55,21.1,.24)
# upside down in a chimney
P=lambda s,t0,q,g=.22,sh=0:play(s,t0,q,lambda m,t,d:pizz(m+sh,t,g,rng.uniform(-.2,.2)))
P('G3:1 R:1 G3:1 B3:.5 C4:.5 D4:1 R:1 C#4:1',21.55,.22,.28)
for i in range(8): put(bp(rng.normal(size=int(.07*SR)),200,1200)*np.exp(-ar(.07)*50),21.65+i*.24,.22,rng.uniform(-.2,.2),.2)
P('F#4:.5 F4:.5 E4:1',23.45,.20,.24); put(noiseband(.3,300,1500,[(0,0),(.2,1),(.3,0)]),23.95,.24)
b_=W(38.8); hit(b_,.7); boing(b_,.32); sweep(b_+.1,.65,1500,260,.14,.01); poof(b_+.15,.35); boom(b_+.72,.5,95,.4)
sweep(25.62,.26,400,900,.09); p_=W(41.25); put(noiseband(.25,150,900,[(0,0),(.01,1),(.25,0)]),p_,.55); boom(p_,.5,110,.25); P('G3:1 D4:1',25.32,.13,.22)
for i in range(6): sweep(p_+.18+i*.09,.07,700+60*(i%2),900,.07)
put(noiseband(.42,700,4200,[(0,0),(.37,1),(.42,0)]),W(42.05),.24); d_=W(42.65); sweep(d_,.5,1400,180,.15,.01); boom(d_+.5,.6,95,.5)
for i in range(9): tt=d_+.5+i*.05+rng.uniform(0,.04); put(clack(.4*rng.uniform(.3,1)),tt,1,rng.uniform(-.5,.5),.3); clank(tt,.12*rng.uniform(.3,1))
# two bedrooms, fast asleep
whoosh(28.0,.6,.26); play('G4:1.5 A4:.5 G4:1 E4:3',28.5,.29,lambda m,t,d:t<30.2 and put(box(hz(m+12),2),t,.07,0,.5))
snore0(28.45,-.6,.26); snore0(28.8,.6,.26)
dr=W(49.32); boom(dr,.8,120,.5); hit(dr,.6); clank(dr+.03,.22); poof(dr,.4); boom(dr+.42,.4,135,.3); boom(dr+.66,.25,145,.25)
put(strings([62,63,68,74],.45,.01,.3,3400),31.5,.26,0,.4); hit(31.48,.4)
for k,p in((31.52,-.5),(31.63,.5)): sweep(k,.35,520,980,.09,.02)
pizz(62,W(50.45),.24,-.3); pizz(61,W(50.65),.15,-.3); pizz(65,W(51.35),.24,.3); pizz(64,W(51.55),.15,.3)
# the door
tick(34.42,.3,1300); creak(34.45,.65,30,52,.34); creak(W(54.2),1.0,28,84,.46); put(strings([40,47],2.2,.8,.4,700),34.3,.13,0,.6); put(strings([75,76],1.6,1.0,.2,2800),35.0,.04,0,.7)
SP='G5:1 E5:1 G5:2 F#5:2 D#5:2 E5:2 D5:1 D5:1 D5:2 C#5:1 C#5:1 C#5:2 C5:1 C5:1 C5:2 B4:1 E5:1 C5:1 E5:1 B4:2'
for i,f in enumerate((56.51,56.89,57.20,57.50,57.83,58.27)): pizz(52+(i%2)*3,W(f),.26,-.2+.4*(i%2))
play(SP,36.75,.155,lambda m,t,d:t<38.4 and put(box(hz(m+12),1.2),t,.08,.1,.5))
creak(38.5,.75,34,74,.46); put(strings([68,69],1.0,.1,.1,3000),38.65,.06,0,.6); heart(39.15,.36)
for i,f in enumerate((60.29,60.63,60.93,61.25,61.80)): pizz(52+(i%2)*3,W(f),.26,-.2+.4*(i%2))
play(SP,39.8,.15,lambda m,t,d:t<41.2 and put(box(hz(m+12),1.2),t,.08,.1,.5))
put(strings([40,47,52],1.5,.6,.3,900),41.3,.14,0,.5); sweep(42.1,.4,260,520,.07); pizz(64,42.55,.22)
for i in range(12): tt=43.1+i*.12; put(clack(.9),tt,1,.25*(-1)**i,.2); tick(tt+.05,.4,rng.uniform(1700,2800))
# nobody breathes
put(strings([38,45],6.2,.6,.1,600),44.9,.17,0,.6); heartb(44.95,51.1,.42,.78,.60,.27); pizz(74,45.4,.15,-.4); pizz(73,46.2,.15,.4)
# the lid, again and again
TK=[46.9,47.9,48.7,49.35,49.9,50.35,50.8]
for i,tt in enumerate(TK):
    r=[38,39,41,42,44,45,47][i]; stab(tt,[r,r+12,r+18,r+24],.20+.02*i); nx=(TK+[51.3])[i+1]; L=nx-tt; put(noiseband(L,400,5500,[(0,0),(L*.95,1),(L,0)]),tt,.10+.024*i,0,.35); creak(tt+.05,min(.6,L*.8),40+4*i,90+8*i,.22)
    put(strings([r+36,r+37],L*.9,L*.6,.03,3400),tt,.05+.006*i,0,.5)
for i in range(32): snare(49.35+1.9*(i/32)**.9,.03+.12*i/32)
heart(51.52,.8); heart(52.0,.8)
# and there it is
boom(52.4,.65,80,1.3); hit(52.4,.55); poof(52.4,.45); put(strings([43,55,59,62,67],1.0,.02,.5,2800),52.42,.36,0,.5)
for i in range(14): put(box(hz(67+[0,4,7,12][i%4]+12*min(i//4,1)),2),52.46+i*.05,.10,rng.uniform(-.5,.5),.5)
wah(53.6,60,.26,.28); wah(53.88,58,.26,.28); wah(54.16,56,.62,.28)
# we wish you
e=verse(WISH,WCH,54.95,.262,.95); bells(55.2,70.4,.262,.02); e2=verse(WISH,WCH,e+.02,.335,1.0,True); print('verses',e,e2)
put(strings([43,55,59,62,67,74],2.0,.03,1.2,2800),e2-.33,.26,0,.6)
for i in range(40): put(box(hz(rng.choice([79,83,86,91])),1.6),63.0+rng.uniform(0,2.2),.02,rng.uniform(-.9,.9),.8)
hsh=lambda n:(np.sin(n*127.1)*43758.5453)%1
for i in range(30):
    f=86.1+i*.46+hsh(i)*.3
    if f>98.2: break
    tt=W(f); g=.42 if tt<65 else .24; boom(tt,g*.8,110,.5); put(noiseband(1.1,500,6000,[(0,0),(.02,.8),(.3,.3),(1.1,0)]),tt+.05,g*.55,rng.uniform(-.7,.7),.5)
finish('santa',[(0,1),(51.28,1),(51.32,.12),(51.44,.12),(51.5,1),(52.35,1),(52.38,.1),(52.4,1),(150,1)])
