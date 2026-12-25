import bpy, math, random, sys, os
from mathutils import Vector
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.device='CPU'
w=bpy.data.worlds.new('w'); sc.world=w
def srgb(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(((v+.055)/1.055)**2.4 if v>.04045 else v/12.92 for v in c)
MATS={}
def M(n,c,r=.6,m=0,e=0):
    if n in MATS: return MATS[n]
    x=bpy.data.materials.new(n); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*srgb(c),1); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    if e: b.inputs['Emission Color'].default_value=(*srgb(c),1); b.inputs['Emission Strength'].default_value=e
    MATS[n]=x; return x
PARTS=[]
def fin(o,m,bv=0,seg=2,ang=40):
    o.data.materials.clear(); o.data.materials.append(m)
    bpy.context.view_layer.objects.active=o
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bv:
        d=o.modifiers.new('b','BEVEL'); d.width=bv; d.segments=seg; d.limit_method='ANGLE'; bpy.ops.object.modifier_apply(modifier='b')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang)); PARTS.append(o); return o
def B(m,l,s,r=(0,0,0),bv=.04,seg=2):
    bpy.ops.mesh.primitive_cube_add(size=1,location=l,rotation=r); o=bpy.context.object; o.scale=s; return fin(o,m,bv,seg)
def C(m,l,r,d,rot=(0,0,0),v=28,bv=.02,r2=None):
    if r2 is None: bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=d,location=l,rotation=rot)
    else: bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r2,depth=d,location=l,rotation=rot)
    return fin(bpy.context.object,m,bv)
def E(m,l,s,rot=(0,0,0),sub=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=1,location=l,rotation=rot); o=bpy.context.object; o.scale=s; return fin(o,m,0,ang=180)
def T(m,l,R,r,rot=(0,0,0),a=32,b=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=a,minor_segments=b,location=l,rotation=rot); return fin(bpy.context.object,m,0,ang=180)
def join(name,ao=True,origin=(0,0,0),dist=1.2):
    global PARTS
    for o in bpy.context.selected_objects: o.select_set(False)
    for o in PARTS: o.select_set(True)
    o=PARTS[0]; bpy.context.view_layer.objects.active=o
    if len(PARTS)>1: bpy.ops.object.join()
    o.name=name; o.data.name=name; PARTS=[]
    sc.cursor.location=origin; bpy.ops.object.origin_set(type='ORIGIN_CURSOR'); 
    bpy.ops.object.transform_apply(location=False,rotation=True,scale=True)
    o.data.color_attributes.new('Col','BYTE_COLOR','CORNER'); o.data.color_attributes.active_color_index=0; o.data.color_attributes.render_color_index=0
    for d in o.data.color_attributes['Col'].data: d.color=(1,1,1,1)
    return o
ALL=[]
def bake(objs,dist=1.0):          # soft contact shadows baked into the vertices
    w.light_settings.distance=dist
    for o in ALL: o.hide_render=o not in objs
    for o in objs:
        for q in bpy.context.selected_objects: q.select_set(False)
        o.select_set(True); bpy.context.view_layer.objects.active=o
        bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
        for d in o.data.color_attributes['Col'].data:
            v=d.color[0]; v=.28+.72*min(1,v*1.15); d.color=(v*.98,v*.985,min(1,v*1.03),1)
def model(objs,dist=1.0,parent=None):
    ALL.extend(objs); bake(objs,dist)
    if parent:
        for o in objs[1:]: o.parent=objs[0]
gold=M('gold','#e9b44a',.3,.55); iron=M('iron','#20222c',.5,.3); red=M('red','#b8141f',.4); cream=M('cream','#f6e7c4',.7); snow=M('snow','#f3f7ff',.9)
win=M('window','#ffc766',.4,0,1); wood=M('wood','#7b4a26',.8); green=M('green','#12633f',.4); lampm=M('lamp','#fff0c0',.3,0,1)
def wheel(name,x,y,r,spokes=6):
    T(iron,(x,y,r),r*.88,r*.13,(math.pi/2,0,0),28,8); C(gold,(x,y-math.copysign(.0,y),r),r*.2,.16,(math.pi/2,0,0),16)
    C(red,(x,y,r),r*.8,.05,(math.pi/2,0,0),24,0)
    for i in range(spokes//2): B(gold,(x,y,r),(r*1.6,.09,r*.1),(0,i*2*math.pi/spokes,0),.01,1)
    return join(name,origin=(x,y,r))
def snowline(x0,x1,y,z,n,r=.13):
    for i in range(n):
        k=i/(n-1); E(snow,(x0+(x1-x0)*k,y+random.uniform(-.04,.04),z+random.uniform(-.02,.02)),(r*random.uniform(1.1,1.6),r*random.uniform(1.0,1.4),r*random.uniform(.5,.8)),sub=2)
# ================= carriage: 3.4 long
paint=M('paint','#c8102e',.35)
B(paint,(0,0,1.42),(3.4,1.5,1.62),bv=.16,seg=4); C(paint,(0,0,2.16),.74,3.4,(0,math.pi/2,0),40,.08)
C(M('roof','#2a3350',.7),(0,0,2.22),.80,3.62,(0,math.pi/2,0),40,.05)
for q in PARTS[-2:]: q.scale=(1,1,1)
B(gold,(0,0,2.2),(3.66,1.72,.09),bv=.03); B(gold,(0,0,.66),(3.46,1.56,.09),bv=.03); B(iron,(0,0,.52),(3.3,1.2,.2))
for i in range(4):
    x=-1.2+i*.8
    for sg in(-1,1):
        B(gold,(x,sg*.755,1.82),(.62,.06,.56),bv=.05); B(win,(x,sg*.785,1.82),(.5,.03,.44),bv=.04); B(gold,(x,sg*.80,1.82),(.035,.03,.46),bv=.005,seg=1)
for sg in(-1,1):
    B(gold,(0,sg*.76,1.09),(3.0,.05,.80),bv=.05); B(cream,(0,sg*.785,1.09),(2.88,.03,.68),bv=.03)
    B(iron,(sg*1.86,0,.56),(.42,.14,.12)); C(gold,(sg*2.06,0,.56),.10,.12,(math.pi/2,0,0),14)
for i in range(34):
    a=random.uniform(-.62,.62); E(snow,(random.uniform(-1.7,1.7),math.sin(a)*.76,2.25+math.cos(a)*.78),(random.uniform(.22,.38),random.uniform(.2,.3),.09),(a*-1,0,0),2)
car=join('car'); ws=[wheel('wheel_c%d%d'%(i,j),x,y,.36) for i,x in enumerate((-1.12,1.12)) for j,y in enumerate((-.62,.62))]
model([car]+ws,.9,True)
# ================= locomotive
C(green,(.75,0,1.38),.66,2.5,(0,math.pi/2,0),40,.05); C(iron,(2.08,0,1.38),.69,.26,(0,math.pi/2,0),40,.06); E(gold,(2.22,0,1.38),(.08,.22,.22))
for x in(-.2,.55,1.3): T(gold,(x,0,1.38),.665,.035,(0,math.pi/2,0),36,8)
C(iron,(1.62,0,2.2),.17,.5,v=20); C(iron,(1.62,0,2.62),.19,.42,v=24,r2=.40); T(gold,(1.62,0,2.83),.40,.05)
E(gold,(.65,0,2.02),(.28,.28,.3)); E(gold,(.05,0,1.98),(.17,.17,.2))
B(red,(-1.05,0,1.62),(1.35,1.5,1.75),bv=.12,seg=3); B(green,(-1.05,0,2.62),(1.75,1.78,.2),bv=.09,seg=3); B(gold,(-1.05,0,2.50),(1.5,1.6,.06),bv=.02)
for sg in(-1,1): B(gold,(-1.05,sg*.755,1.92),(.86,.05,.72),bv=.05); B(win,(-1.05,sg*.785,1.92),(.72,.03,.58),bv=.04); B(gold,(-1.05,sg*.80,1.92),(.04,.03,.6),bv=.005,seg=1)
for i in range(14): E(snow,(-1.05+random.uniform(-.75,.75),random.uniform(-.75,.75),2.72),(random.uniform(.2,.34),.25,.08),sub=2)
B(iron,(.35,0,.72),(3.9,1.15,.24))
for i in range(7): B(red,(2.6,-.6+i*.2,.40),(.75,.07,.07),(0,.62,0),.015,1)
B(gold,(2.88,0,.16),(.1,1.35,.09),bv=.02); C(gold,(2.16,0,2.05),.21,.28,(0,math.pi/2,0),24); C(lampm,(2.31,0,2.05),.165,.04,(0,math.pi/2,0),24,0)
B(iron,(-1.95,0,.56),(.42,.14,.12))
loco=join('loco'); lw=[wheel('wheel_l%d%d'%(i,j),x,y,r,8) for i,(x,r) in enumerate(((-1.15,.56),(.2,.46),(1.2,.46),(2.0,.30))) for j,y in enumerate((-.64,.64))]
model([loco]+lw,.9,True)
# ================= pines
def pine(name,tiers,h,R):
    C(wood,(0,0,.25),.14,.6,v=8,bv=0)
    pg=M('pine','#1c4a37',.9)
    for i in range(tiers):
        k=i/tiers; r=R*(1-k*.82); z=.45+h*k; n=11; hh=h/tiers*1.75
        bpy.ops.mesh.primitive_cone_add(vertices=n*2,radius1=r,radius2=.02,depth=hh,location=(0,0,z+hh/2),rotation=(0,0,i*.5)); o=bpy.context.object
        for v in o.data.vertices:
            if v.co.z<0:
                q=v.index%2; f=1 if q else .80; v.co.x*=f; v.co.y*=f; v.co.z-=.10*r*q
        fin(o,pg,0,ang=25)
        bpy.ops.mesh.primitive_cone_add(vertices=n*2,radius1=r*.70,radius2=.02,depth=hh*.74,location=(0,0,z+hh*.65),rotation=(0,0,i*.5+.1)); o=bpy.context.object
        for v in o.data.vertices:
            if v.co.z<0: f=1.0 if v.index%2 else .72; v.co.x*=f; v.co.y*=f
        fin(o,snow,0,ang=25)
    return join(name)
model([pine('pine1',5,3.6,1.25)],1.0); model([pine('pine2',4,2.4,1.05)],1.0)
# ================= cabin
log=M('log','#7a4526',.85)
for i in range(6): 
    for sg in(-1,1): C(log,(0,sg*.95,.17+i*.32),.18,2.9,(0,math.pi/2,0),12,0)
    for sg in(-1,1): C(log,(sg*1.3,0,.33+i*.32),.18,2.3,(math.pi/2,0,0),12,0)
B(log,(0,0,1.0),(2.5,1.8,2.0),bv=0)
me=bpy.data.meshes.new('g'); me.from_pydata([(-1.35,-1,2),(1.35,-1,2),(0,-1,3.2),(-1.35,1,2),(1.35,1,2),(0,1,3.2)],[],[(0,1,2),(4,3,5)]); o=bpy.data.objects.new('g',me); sc.collection.objects.link(o); fin(o,log)
for sg in(-1,1):
    a=math.atan2(1.2,1.35)*sg; B(M('roofd','#4a2a30',.8),(sg*.78,0,2.62),(2.15,2.5,.12),(0,a,0)); B(snow,(sg*.80,0,2.78),(2.2,2.62,.24),(0,a,0),.11,3)
B(M('brick','#8a3a2c',.9),(.8,.3,3.1),(.4,.4,.95)); B(snow,(.8,.3,3.62),(.5,.5,.14),bv=.06)
for x in(-.75,.75): B(cream,(x,-1.15,1.2),(.66,.05,.72)); B(win,(x,-1.18,1.2),(.52,.04,.58),bv=.02); B(cream,(x,-1.21,1.2),(.05,.03,.6),bv=0); B(cream,(x,-1.21,1.2),(.54,.03,.05),bv=0)
B(green,(0,-1.15,.75),(.55,.06,1.4)); B(win,(0,-1.02,2.5),(.4,.05,.4),bv=.02)
model([join('house')],1.0)
# ================= tunnel mouth (track runs along x, mouth faces -x)
st=[M('stone%d'%i,c,.95) for i,c in enumerate(('#6a7390','#5a627d','#7a84a2'))]
for i in range(6):
    for sg in(-1,1): B(random.choice(st),(random.uniform(-.05,.05),sg*1.85,.28+i*.5),(.9,.8,.48),bv=.07)
for i in range(15):
    a=math.pi*i/14; B(random.choice(st),(random.uniform(-.05,.05),math.cos(a)*1.85,3.05+math.sin(a)*1.85),(.95,.75,.40),(math.pi/2-a if False else -(math.pi/2-a)+0,0,0),.06)
for i in range(26):
    a=random.uniform(.2,math.pi-.2); E(snow,(random.uniform(-.3,.3),math.cos(a)*2.2,3.05+math.sin(a)*2.2),(.4,.36,.2),sub=2)
model([join('portal')],1.2)
# ================= station: platform behind the track (y>0), 14 long
B(M('plank','#8a5a34',.85),(0,1.3,.42),(15,3.0,.84),bv=.06); B(snow,(0,1.55,.88),(15.1,2.3,.12),bv=.05)
for x in(-6,-2,2,6):
    C(red,(x,2.3,2.3),.12,3.0,v=16)
    for k in range(5): T(cream,(x,2.3,1.2+k*.5),.125,.03,a=16,b=6)
B(green,(0,1.75,3.92),(15.4,2.7,.18),(math.radians(8),0,0),.06); B(snow,(0,1.75,4.08),(15.5,2.75,.2),(math.radians(8),0,0),.09,3)
for i in range(44): C(M('ice','#cfe4ff',.2),(-7.5+i*.35,.42,3.55),.045,random.uniform(.15,.4),(math.pi,0,0),6,0,r2=.002)
B(red,(0,1.0,4.75),(5.6,.18,1.0),bv=.1,seg=3); B(gold,(0,.9,4.75),(5.75,.05,1.14),bv=.02); B(red,(0,.86,4.75),(5.55,.05,.94),bv=.02)
B(wood,(-4,2.0,1.15),(1.6,.5,.1)); B(wood,(4,2.0,1.15),(1.6,.5,.1))
for x,c in((-5.1,red),(-4.8,green),(4.9,cream)): B(c,(x,1.6,1.17),(.42,.36,.42),(0,0,random.random()),.03); 
model([join('station')],1.4)
# lamp post
C(iron,(0,0,1.5),.055,3.0,v=12); C(iron,(0,0,.1),.16,.2,v=16,r2=.07); C(iron,(0,0,3.05),.16,.06,v=6); C(lampm,(0,0,3.27),.13,.38,v=6,bv=.01); C(iron,(0,0,3.55),.22,.2,v=6,bv=0,r2=.03)
model([join('lamppost')],.6)
# point lever and lantern
C(iron,(0,0,.6),.05,1.2,v=12); B(iron,(0,0,.06),(.5,.3,.12)); B(iron,(0,0,1.32),(.34,.34,.34)); 
for sg in(-1,1): C(M('sigR','#ff4030',.3,0,1),(0,sg*.18,1.32),.12,.04,(math.pi/2,0,0),20,0); C(M('sigG','#38e07a',.3,0,1),(sg*.18,0,1.32),.12,.04,(0,math.pi/2,0),20,0)
model([join('signal')],.5)
# fence, pole
for x in(-1.2,0,1.2): B(wood,(x,0,.42),(.12,.12,.95),(0,0,random.uniform(-.1,.1)),.02); E(snow,(x,0,.93),(.12,.12,.06),sub=2)
for z in(.35,.68): B(wood,(0,-.07,z),(3.0,.05,.12),(0,random.uniform(-.02,.02),0),.015); 
B(snow,(0,-.07,.76),(2.9,.09,.05),bv=.02); model([join('fence')],.5)
C(wood,(0,0,2.6),.08,5.2,v=10,bv=0); B(wood,(0,0,4.7),(.1,1.5,.1)); 
for y in(-.6,0,.6): C(cream,(0,y,4.82),.04,.14,v=8,bv=0)
model([join('pole')],.5)
# ================= penguin asleep (sits, facing -y)
pb=M('pblack','#1c2336',.45); pw=M('pwhite','#f4f6ff',.7); po=M('porange','#ff9a22',.5)
E(pb,(0,0,.62),(.56,.5,.64),sub=4); E(pw,(0,-.15,.56),(.45,.40,.52),sub=4)
for sg in(-1,1): E(po,(sg*.24,-.5,.10),(.17,.26,.08)); E(pb,(sg*.54,-.05,.62),(.10,.18,.38),(0,-sg*.35,0))
T(red,(0,-.02,1.08),.36,.085,(.1,0,0)); body=join('pip')
E(pb,(0,0,1.42),(.46,.43,.42),sub=4)
for sg in(-1,1): E(pw,(sg*.155,-.30,1.42),(.20,.15,.22))
C(po,(0,-.52,1.34),.10,.22,(math.pi/2,0,0),16,0,r2=.01); C(red,(.03,.02,1.92),.34,.5,(0,.25,0),24,0,r2=.05); T(pw,(0,0,1.72),.35,.08,(0,.12,0)); E(pw,(.14,.02,2.2),(.11,.11,.11))
head=join('pip_head',origin=(0,0,1.12))
for sg in(-1,1): E(M('eye','#0a0c14',.2),(sg*.15,-.435,1.44),(.055,.03,.07))
eyes=join('pip_eyes',origin=(0,0,1.12))
for sg in(-1,1): T(M('lid','#0a0c14',.4),(sg*.15,-.44,1.42),.06,.013,(math.pi/2,0,0),16,6)
lids=join('pip_lids',origin=(0,0,1.12))
# half rings: closed eyes
import bmesh
bm=bmesh.new(); bm.from_mesh(lids.data); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z>.305],context='VERTS'); bm.to_mesh(lids.data); bm.free()
model([body,head,eyes,lids],.7); head.parent=body; head.matrix_parent_inverse=body.matrix_world.inverted()
for o in(eyes,lids): o.parent=head; o.matrix_parent_inverse=head.matrix_world.inverted()

def tube(m,pts,r,radii=None,res=8,cyc=False):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=3; cu.use_fill_caps=True; cu.resolution_u=res
    sp=cu.splines.new('NURBS'); sp.points.add(len(pts)-1); sp.use_endpoint_u=True; sp.order_u=min(4,len(pts)); sp.use_cyclic_u=cyc
    for k,p in enumerate(pts): sp.points[k].co=(*p,1); sp.points[k].radius=radii[k] if radii else 1
    o=bpy.data.objects.new('t',cu); sc.collection.objects.link(o)
    for q in bpy.context.selected_objects: q.select_set(False)
    o.select_set(True); bpy.context.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH'); return fin(bpy.context.object,m,0,ang=180)
oak=M('oak','#b9793f',.6); dkw=M('darkwood','#5a3420',.7); brass=gold; navy=M('navy','#27345e',.8)
bR=M('bulbR','#ff4a3c',.4,0,1); bG=M('bulbG','#3fe07f',.4,0,1); bY=M('bulbY','#ffc45a',.4,0,1); bulbs=[bR,bY,bG,bY]
def child(objs):                       # parts parented to the first, bake together
    model(objs,1.0,True)
# ================= fireplace, front at -y, 5.4 wide
sto=[M('hearth%d'%i,c,.9) for i,c in enumerate(('#a9684e','#98583f','#b8775b'))]
for r in range(9):
    for sg in(-1,1):
        for k in range(2):
            x=sg*(1.72+k*.72+(r%2)*.12-.06); B(random.choice(sto),(x,0,.24+r*.46),(.68,1.5,.42),bv=.04)
for k in range(7): B(random.choice(sto),(-2.2+k*.735,0,3.92+.3),(.70,1.5,.50),bv=.04)
B(M('soot','#0d0a0c',1),(0,.62,1.9),(3.0,.2,3.8),bv=0); B(dkw,(0,-.15,4.62),(6.0,2.0,.26),bv=.06); B(M('breast','#e8dcc6',.9),(0,.2,7.0),(5.0,1.1,4.6),bv=.03)
for x in(-.6,.1,.7): C(log,(x,-.1,.30),.2,1.5,(math.pi/2,0,x*.5),12,.02)
C(log,(0,-.15,.62),.18,1.7,(0,math.pi/2,.2),12,.02); B(iron,(0,-.75,.12),(3.0,.1,.12))
for x,c in((-2.1,red),(-.7,green),(.7,red),(2.1,green)):
    tube(c,[(x,-1.2,4.45),(x,-1.24,3.7),(x,-1.26,3.35),(x+.32,-1.28,3.1)],.23); T(snow,(x,-1.2,4.4),.2,.09)
for i in range(30): x=-2.9+i*.2; E(M('pine','#1c4a37',.9),(x,-1.0+random.uniform(-.08,.08),4.82+random.uniform(-.04,.06)),(.2,.2,.14),sub=2); 
for i in range(15): E(bulbs[i%4],(-2.8+i*.4,-1.2,4.86),(.055,.055,.07),sub=2)
for x in(-2.5,2.5): C(cream,(x,-.3,5.2),.13,.9,v=16); E(bY,(x,-.3,5.75),(.06,.06,.13),sub=2)
model([join('fireplace')],1.4)
flm=[]
for n,(x,h_,c,w_) in enumerate(((-.45,1.3,'#ff7a1e',.42),(.1,1.8,'#ff9a2a',.5),(.55,1.15,'#ff6a1a',.38),(.05,1.05,'#ffe07a',.3))):
    E(M('flame%d'%n,c,1,0,1),(0,0,h_*.42),(w_,w_*.6,h_*.5)); 
    o=PARTS[-1]
    for v in o.data.vertices:
        k=max(0,v.co.z/(h_*.5)); v.co.x*=(1-k*.85); v.co.y*=(1-k*.85)
    f=join('flame_%d'%n); ALL.append(f); f.location=(x,-.2 if n<3 else -.5,.45)
# ================= bookcase 4 wide, 7.4 high
for x in(-1.95,1.95): B(dkw,(x,0,3.7),(.14,1.3,7.4))
B(dkw,(0,.6,3.7),(3.9,.08,7.4))
for k in range(6): B(dkw,(0,0,.1+k*1.44),(4.0,1.3,.13))
bc=[red,green,navy,cream,M('plum','#6a2f5e',.8),M('teal','#2f7f86',.8),M('mustard','#d89a34',.8)]
for k in range(5):
    x=-1.8
    while x<1.7:
        if random.random()<.12: x+=random.uniform(.2,.5); continue
        w_=random.uniform(.11,.24); h_=random.uniform(.8,1.2); B(random.choice(bc),(x+w_/2,random.uniform(-.1,.1),.17+k*1.44+h_/2),(w_*.93,.8,h_),bv=.012,seg=1); x+=w_
model([join('bookcase')],1.2)
# ================= the big tree, 8.6 high
C(wood,(0,0,.5),.28,1.2,v=12); C(red,(0,0,.32),.75,.62,v=24,r2=.62)
pg=M('pine','#1c4a37',.9); nT=9
for i in range(nT):
    k=i/nT; z=1.0+7.3*k; r=3.35*(1-k)+.28; hh=1.65; n=15
    bpy.ops.mesh.primitive_cone_add(vertices=n*2,radius1=r,radius2=.04,depth=hh,location=(0,0,z+hh/2-.25),rotation=(0,0,i*.6)); o=bpy.context.object
    for v in o.data.vertices:
        if v.co.z<0: q=v.index%2; v.co.x*=1 if q else .84; v.co.y*=1 if q else .84; v.co.z-=.22*q
    fin(o,pg,0,ang=25)
    m_=int(8+r*5)
    for j in range(m_):
        a=j/m_*6.283+i; rr=r*.93; E(bY if j%3 else bR,(rr*math.cos(a),rr*math.sin(a),z-.30+.10*math.sin(j*2.1)),(.055,.055,.075),sub=2)
    for j in range(int(3+r*2.2)):
        a=j/int(3+r*2.2)*6.283+i*1.7; rr=r*.86; E(random.choice((M('ballR','#d0182a',.18,.2),gold,M('ballB','#2a62d8',.18,.2),M('ballS','#dfe6f5',.15,.5))),(rr*math.cos(a),rr*math.sin(a),z-.38),(.17,.17,.17),sub=3)
bm=bmesh.new(); vs=[]
for i in range(10):
    a=math.pi/2+i*math.pi/5; r=.55 if i%2==0 else .24; vs.append((r*math.cos(a),0,r*math.sin(a)))
me=bpy.data.meshes.new('st'); me.from_pydata(vs+[(0,-.16,0),(0,.16,0)],[],[(i,(i+1)%10,10) for i in range(10)]+[((i+1)%10,i,11) for i in range(10)]); o=bpy.data.objects.new('st',me); sc.collection.objects.link(o); o.location=(0,0,9.15); fin(o,bY,0,ang=10)
model([join('bigtree')],1.0)
# ================= sofa 8 wide
sofa=M('sofa','#2f6b66',.95); sofa2=M('sofa2','#3a7d77',.95)
B(sofa,(0,0,.62),(8.2,2.9,.8),bv=.14,seg=3)
for x in(-2.0,2.0): B(sofa2,(x,-.18,1.2),(3.5,2.4,.5),bv=.2,seg=4); B(sofa2,(x,1.0,2.2),(3.5,.7,1.7),(-.12,0,0),.25,4)
B(sofa,(0,1.35,1.8),(8.2,.5,2.5),bv=.2,seg=4)
for sg in(-1,1): B(sofa,(sg*4.0,0,1.3),(.75,2.9,1.7),bv=.28,seg=4)
B(red,(-3.0,.45,1.95),(1.1,.4,1.1),(-.35,.2,.2),.18,4); B(cream,(3.0,.45,1.95),(1.1,.4,1.1),(-.35,-.15,-.2),.18,4)
model([join('sofa')],1.4)
# ================= cat (faces -y, lying)
co=M('cat','#e08a3c',.95); cd=M('catdark','#b8632a',.95); cw=M('catwhite','#fdf3e2',.95); pk=M('pink','#e88a8a',.7)
E(co,(0,.35,.62),(.78,1.05,.62),sub=4); E(cw,(0,-.45,.5),(.42,.42,.42),sub=3)
for k in range(4): T(cd,(0,.1+k*.28,.62),.70-.05*k,.05,(math.pi/2,0,0),28,6)
E(co,(.45,-.65,.16),(.2,.42,.17)); E(cw,(.45,-1.0,.15),(.17,.17,.14))
tube(co,[(0,1.3,.4),(.7,1.6,.3),(1.2,1.0,.25),(1.15,.3,.22)],.15,[1,1,.9,.7]); cbody=join('cat')
E(co,(0,-.85,1.25),(.56,.5,.48),sub=4); E(cw,(0,-1.28,1.12),(.26,.16,.18)); E(pk,(0,-1.45,1.2),(.06,.04,.045),sub=2)
for sg in(-1,1): C(co,(sg*.34,-.8,1.72),.2,.4,(0,sg*.25,0),4,0,r2=.01); C(pk,(sg*.34,-.86,1.70),.11,.26,(0,sg*.25,0),4,0,r2=.01); 
for sg in(-1,1):
    for q in(-1,0,1): tube(cw,[(sg*.2,-1.38,1.1+q*.03),(sg*.75,-1.3,1.12+q*.10)],.008)
for k in range(3): B(cd,(-.14+k*.14,-1.12,1.66),(.05,.3,.05),(.5,0,0),.02)
chead=join('cat_head',origin=(0,-.6,1.1))
for sg in(-1,1): E(M('cateye','#8fe04a',.2),(sg*.2,-1.27,1.33),(.095,.05,.11)); E(M('eye','#0a0c14',.2),(sg*.2,-1.315,1.33),(.035,.02,.085))
ceye=join('cat_eyes',origin=(0,-.6,1.1))
for sg in(-1,1): tube(M('lid','#0a0c14',.4),[(sg*.2-.09,-1.31,1.34),(sg*.2,-1.35,1.28),(sg*.2+.09,-1.31,1.34)],.016)
clid=join('cat_lids',origin=(0,-.6,1.1))
tube(co,[(0,0,0),(0,-.5,-.04),(0,-1.05,-.05)],.185,[1.1,1,.95]); E(cw,(0,-1.15,-.05),(.23,.25,.19)); 
for q in(-1,0,1): E(pk,(q*.1,-1.36,-.07),(.045,.03,.045),sub=2)
cpaw=join('cat_paw'); cpaw.location=(-.45,-.35,.42)
model([cbody,chead,ceye,clid,cpaw],.8)
def par(c,p): c.parent=p; c.matrix_parent_inverse=p.matrix_world.inverted()
bpy.context.view_layer.update(); par(chead,cbody); par(ceye,chead); par(clid,chead); par(cpaw,cbody)
# ================= coffee table, mug
C(oak,(0,0,1.02),1.0,.14,v=48,bv=.04); PARTS[-1].scale=(2.2,1.35,1); fin(PARTS.pop(),oak); 
for x in(-1.4,1.4):
    for y in(-.7,.7): C(dkw,(x,y,.5),.09,1.0,v=12)
C(cream,(-1.35,.1,1.13),.5,.05,v=32); 
for k in range(5): C(M('cookie','#b87838',.9),(-1.35+.2*math.cos(k*1.3),.1+.2*math.sin(k*1.3),1.18+k*.045),.17,.05,v=16,bv=.015)
model([join('table')],1.0)
mg=M('mug','#d9e4f5',.35)
C(mg,(0,0,.05),.70,.1,v=48,bv=.03)
bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.78,depth=1.05,location=(0,0,.56),end_fill_type='NOTHING'); o=bpy.context.object; d=o.modifiers.new('s','SOLIDIFY'); d.thickness=.09; bpy.ops.object.modifier_apply(modifier='s'); fin(o,mg,.02)
T(mg,(.98,0,.56),.33,.085,(math.pi/2,0,0)); T(red,(0,0,.30),.785,.035); T(red,(0,0,.82),.785,.035)
model([join('mug')],.7)
C(M('cocoa','#5a2f1a',.35),(0,0,0),.71,.04,v=48,bv=0); coc=join('cocoa'); 
for k in range(5): a=k*1.35; B(snow,(.40*math.cos(a),.40*math.sin(a),.05),(.2,.2,.15),(0,0,a),.05,3)
mm=join('mallows'); model([coc,mm],.5); par(mm,coc)
# ================= start gate and finish arch
for sg in(-1,1): B(red,(sg*1.32,0,1.0),(.16,.2,2.0),bv=.03)
B(red,(0,0,1.95),(3.0,.24,.42),bv=.05); 
for x in(-.5,0,.5): C(iron,(x,-.13,1.95),.13,.04,(math.pi/2,0,0),24,0)
model([join('gate')],.7)
for sg in(-1,1): B(red,(sg*.95,0,1.0),(.16,.2,2.3),bv=.03); E(gold,(sg*.95,0,2.25),(.14,.14,.14))
B(red,(0,0,2.32),(2.9,.2,.95),bv=.08,seg=3); B(gold,(0,-.10,2.32),(2.78,.04,.83),bv=.02); B(cream,(0,-.13,2.32),(2.64,.03,.69),bv=.02)
ar=join('arch'); model([ar],.7)
prof=[(0,.0),(.03,-.02),(.10,-.05),(.14,-.16),(.2,-.24),(.23,-.26)]
for k in range(len(prof)-1): C(gold,(0,0,(prof[k][1]+prof[k+1][1])/2),prof[k+1][0],abs(prof[k][1]-prof[k+1][1])+.002,v=28,bv=0,r2=prof[k][0])
E(gold,(0,0,-.28),(.05,.05,.05),sub=2); model([join('bell')],.4)
for r_,z in((.62,.06),(.66,.17),(.70,.28),(.73,.39)): T(oak,(0,0,z),r_*.62,.06,a=36,b=8)
C(red,(0,0,.05),.42,.08,v=28); model([join('cup')],.4)
# ================= window with moonlit panes, clock, armchair lamp, gifts
B(cream,(0,0,0),(3.6,.16,4.4),bv=.03); B(M('pane','#35508f',.3,0,1),(0,-.06,0),(3.1,.1,3.9),bv=0)
for x in(-.52,.52): B(cream,(x,-.11,0),(.1,.1,3.9),bv=.01)
for z in(-.65,.65): B(cream,(0,-.11,z),(3.1,.1,.1),bv=.01)
B(cream,(0,-.25,-2.2),(4.0,.6,.16),bv=.04)
for sg in(-1,1):
    for q in range(5): C(M('curtain','#8e1c2a',.95),(sg*(1.75+q*.17),-.22+.06*(q%2),-.1),.12,5.2,v=12,bv=0)
C(gold,(0,-.25,2.55),.06,5.6,(0,math.pi/2,0),12)
model([join('window')],1.0)
for nme,c,rb,s_ in(('giftA',red,gold,(1.1,1.1,.9)),('giftB',green,cream,(.9,1.3,.6)),('giftC',navy,gold,(.8,.8,1.1))):
    B(c,(0,0,s_[2]/2),s_,bv=.04); B(rb,(0,0,s_[2]/2),(s_[0]+.02,.16,s_[2]+.02),bv=.01); B(rb,(0,0,s_[2]/2),(.16,s_[1]+.02,s_[2]+.02),bv=.01)
    for sg in(-1,1): T(rb,(sg*.17,0,s_[2]+.12),.14,.045,(math.pi/2,0,0),20,8)
    model([join(nme)],.6)
# ================= Santa's house, doorway at -y
wl=M('wall','#c98b5a',.85); wt=M('trim','#fff3dd',.7)
B(wl,(-1.65,-2,1.45),(1.9,.2,2.9),bv=0); B(wl,(1.65,-2,1.45),(1.9,.2,2.9),bv=0); B(wl,(0,-2,2.55),(1.5,.2,.7),bv=0)
for sg in(-1,1): B(wl,(sg*2.55,0,1.45),(.2,4.1,2.9),bv=0)
B(wl,(0,2,1.45),(5.2,.2,2.9),bv=0); B(M('floor','#8a5a34',.9),(0,0,.06),(5.0,4.0,.12),bv=0)
me=bpy.data.meshes.new('g2'); me.from_pydata([(-2.6,-2.1,2.9),(2.6,-2.1,2.9),(0,-2.1,5.0),(-2.6,2.1,2.9),(2.6,2.1,2.9),(0,2.1,5.0)],[],[(0,1,2),(4,3,5)]); o=bpy.data.objects.new('g2',me); sc.collection.objects.link(o); fin(o,wl)
for sg in(-1,1):
    a=math.atan2(2.1,2.6)*sg; B(M('roofd','#4a2a30',.8),(sg*1.45,0,3.92),(3.75,4.9,.16),(0,a,0)); B(snow,(sg*1.47,0,4.12),(3.8,5.05,.34),(0,a,0),.15,4)
B(M('brick','#8a3a2c',.9),(1.5,.6,4.9),(.7,.7,1.5)); B(snow,(1.5,.6,5.7),(.85,.85,.2),bv=.08)
for sg in(-1,1):
    x=sg*1.68; B(wt,(x,-2.12,1.5),(1.12,.08,1.12)); B(win,(x,-2.15,1.5),(.94,.06,.94),bv=.02); B(wt,(x,-2.19,1.5),(.07,.04,.96),bv=0); B(wt,(x,-2.19,1.5),(.96,.04,.07),bv=0); B(snow,(x,-2.25,.92),(1.25,.26,.12),bv=.05)
for sg in(-1,1): B(wt,(sg*.68,-2.12,1.06),(.13,.12,2.12))
B(wt,(0,-2.12,2.15),(1.5,.12,.13))
B(gold,(0,-2.2,2.72),(3.4,.08,.80),bv=.04); B(cream,(0,-2.25,2.72),(3.26,.05,.68),bv=.03)
for sg in(-1,1): B(snow,(sg*1.0,-2.7,.12),(.7,.9,.2),bv=.08)
B(M('stone0','#6a7390',.95),(0,-2.65,.06),(1.5,1.0,.14),bv=.04)
for sg in(-1,1):
    for q in range(13):
        k=q/12; x=sg*2.75*k; z=5.0-.05-2.22*k-.28; E(bulbs[(q+(sg>0))%4],(x,-2.52,z),(.065,.065,.085),sub=2)
for q in range(11): E(bulbs[q%4],(-2.5+q*.5,-2.2,3.12+.06*math.sin(q*1.9)),(.05,.05,.065),sub=2)
hm=join('home')
B(M('inside','#ffc56a',1,0,1),(0,1.6,1.4),(4.6,.1,2.7),bv=0); ins=join('home_inside')
B(green,(.55,0,1.05),(1.1,.09,2.06),bv=.03); 
for z in(.6,1.5): B(M('greenlt','#1c7a50',.5),(.55,-.05,z),(.76,.04,.66),bv=.03)
T(M('pine','#1c4a37',.9),(.55,-.10,1.52),.24,.085,(math.pi/2,0,0),24,8); E(red,(.55,-.17,1.27),(.10,.05,.08),sub=2); E(gold,(.97,-.09,1.0),(.055,.055,.055),sub=2)
dr=join('home_door'); dr.location=(-.55,-2.02,.0)
model([hm,ins,dr],1.2); bpy.context.view_layer.update(); par(ins,hm); par(dr,hm)
# ================= sleigh with Santa and sack (faces +x)
sr=M('sleigh','#b3121f',.3); 
for sg in(-1,1):
    tube(gold,[(-1.6,sg*.55,.14),(-.6,sg*.55,.06),(1.0,sg*.55,.06),(1.9,sg*.55,.22),(2.2,sg*.55,.75),(1.85,sg*.55,1.0)],.055)
    for x in(-.9,.7): B(gold,(x,sg*.55,.32),(.07,.07,.5),bv=.01)
B(sr,(-.1,0,.72),(2.5,1.25,.34),bv=.12,seg=3); B(sr,(-1.3,0,1.35),(.30,1.3,1.5),(0,-.28,0),.14,4); 
for sg in(-1,1): B(sr,(-.35,sg*.6,1.05),(1.9,.14,.7),bv=.07,seg=3); tube(gold,[(-1.5,sg*.62,2.05),(-1.0,sg*.68,1.55),(0,sg*.68,1.42),(.7,sg*.68,1.36),(1.2,sg*.62,1.0)],.045)
tube(sr,[(1.0,0,.72),(1.5,0,.85),(1.7,0,1.25),(1.45,0,1.5)],.32,[1.5,1.3,1,.6])
E(M('sack','#8a5a34',.95),(-1.55,0,1.75),(.72,.62,.85),sub=4); 
suit=M('suit','#c8141f',.85); skin=M('skin','#f0b48e',.7)
E(suit,(-.35,0,1.45),(.55,.56,.66),sub=4); T(iron,(-.35,0,1.25),.53,.08); 
E(skin,(-.28,0,2.18),(.34,.33,.35)); E(pw,(-.08,0,2.02),(.30,.33,.34)); E(pw,(.03,0,2.13),(.14,.24,.08)); E(M('nose0','#e58a72',.6),(.09,0,2.23),(.075,.075,.07),sub=2)
for sg in(-1,1): E(M('eye','#0a0c14',.2),(.03,sg*.12,2.31),(.03,.035,.045),sub=2)
T(pw,(-.30,0,2.42),.31,.085,(0,-.12,0)); C(suit,(-.40,0,2.66),.31,.55,(0,-.5,0),24,0,r2=.06); E(pw,(-.68,0,2.86),(.11,.11,.11),sub=2)
for sg in(-1,1): tube(suit,[(-.35,sg*.5,1.75),(.1,sg*.55,1.5),(.5,sg*.35,1.6)],.17); T(pw,(.45,sg*.37,1.6),.15,.06,(0,math.pi/2,0)); E(iron,(.6,sg*.33,1.62),(.16,.14,.14))
model([join('sleigh')],.9)
# ================= reindeer (faces +x)
br=M('deer','#8a5a36',.9); bl=M('deerlt','#c79a6a',.9); an=M('antler','#d9b98a',.8)
E(br,(0,0,1.18),(.72,.34,.38),sub=4); E(bl,(-.05,0,1.05),(.5,.28,.3)); tube(br,[(.5,0,1.3),(.78,0,1.65),(.9,0,1.95)],.2,[1.2,.9,.8]); E(br,(1.05,0,2.02),(.32,.2,.21)); E(bl,(1.30,0,1.95),(.16,.14,.13)); E(pw,(-.72,0,1.36),(.13,.1,.13),sub=2)
for sg in(-1,1):
    E(br,(.88,sg*.26,2.12),(.07,.16,.07),sub=2); E(M('eye','#0a0c14',.2),(1.17,sg*.16,2.10),(.035,.03,.045),sub=2)
    tube(an,[(.9,sg*.1,2.18),(.78,sg*.3,2.5),(.92,sg*.42,2.85)],.035); tube(an,[(.80,sg*.29,2.45),(1.02,sg*.36,2.62)],.028); tube(an,[(.84,sg*.36,2.65),(.62,sg*.46,2.82)],.028)
T(red,(.62,0,1.45),.27,.05,(0,.9,0)); T(red,(0,0,1.18),.38,.035,(0,math.pi/2,0)); rb_=join('deer')
E(M('nose','#ff3a2a',.3,0,1),(1.45,0,2.0),(.075,.075,.075),sub=2); rn=join('deer_nose')
legs=[]
for nme,x in(('deer_front',.45),('deer_back',-.45)):
    for sg in(-1,1): tube(br,[(0,sg*.17,.05),(0,sg*.18,-.45),(.04,sg*.18,-.95)],.075,[1.3,1,.8]); C(iron,(.05,sg*.18,-1.0),.075,.12,v=12)
    l=join(nme); l.location=(x,0,1.05); legs.append(l)
model([rb_,rn]+legs,.7); bpy.context.view_layer.update(); 
for l in [rn]+legs: par(l,rb_)
# ================= Santa's boots (one leg, hip at the origin, faces -y) and his coat
tube(suit,[(0,0,0),(0,-.02,-.55),(0,0,-.95)],.23,[1.15,1,.9]); T(pw,(0,0,-.98),.2,.09); C(iron,(0,0,-1.22),.18,.5,v=24,bv=.03); E(iron,(0,-.16,-1.42),(.2,.36,.15)); B(iron,(0,-.13,-1.53),(.36,.68,.07),bv=.03)
model([join('leg')],.6)
C(suit,(0,0,.35),.62,1.0,v=36,r2=.5); T(pw,(0,0,-.12),.62,.13); T(iron,(0,0,.62),.53,.09); B(gold,(0,-.6,.62),(.3,.08,.24),bv=.03); E(suit,(0,0,1.15),(.62,.58,.75),sub=4)
E(skin,(0,-.05,2.1),(.36,.35,.37)); E(pw,(0,-.20,1.78),(.35,.27,.32)); E(M('nose0','#e58a72',.6),(0,-.42,2.07),(.08,.08,.075),sub=2); [ (E(M('eye','#0a0c14',.2),(q*.13,-.365,2.17),(.04,.03,.055),sub=2), E(pw,(q*.09,-.40,1.98),(.13,.07,.06),(0,q*.25,0),2)) for q in(-1,1)]; T(pw,(0,0,2.36),.33,.09); C(suit,(.05,.05,2.62),.33,.6,(.1,.35,0),24,0,r2=.05); E(pw,(.25,.08,2.92),(.12,.12,.12),sub=2)
for sg in(-1,1): tube(suit,[(sg*.5,0,1.5),(sg*.78,-.05,1.05),(sg*.8,-.2,.7)],.18); T(pw,(sg*.8,-.2,.68),.16,.065); E(iron,(sg*.8,-.24,.5),(.16,.16,.18))
model([join('coat')],.8)
# ================= snowman, garden gate
E(snow,(0,0,.6),(.75,.75,.68),sub=4); E(snow,(0,0,1.5),(.52,.52,.48),sub=4); E(snow,(0,0,2.2),(.38,.38,.36),sub=4)
C(M('carrot','#ff8a2a',.7),(0,-.5,2.2),.07,.45,(math.pi/2,0,0),12,0,r2=.01)
for sg in(-1,1): E(iron,(sg*.13,-.34,2.3),(.04,.03,.04),sub=2); tube(wood,[(sg*.45,0,1.6),(sg*.9,-.05,1.9),(sg*1.15,-.05,2.1)],.03)
for z in(1.35,1.6): E(iron,(0,-.5,z),(.045,.03,.045),sub=2)
T(red,(0,0,1.92),.36,.09); C(iron,(0,0,2.52),.42,.05,v=24); C(iron,(0,0,2.74),.27,.42,v=24)
model([join('snowman')],.7)

# ================= somebody in pyjamas (faces -y): head, mouth, brows, arms and legs all move
pj=M('pj','#3f7fd0',.9); pjl=M('pjlt','#f4ead2',.9); sk2=M('skin2','#f0c096',.7); hr=M('hair','#2a1c18',.8); slp=M('slipper','#f2f2fa',1)
E(pj,(0,0,1.12),(.40,.32,.50),sub=4); T(pjl,(0,-.02,1.56),.19,.06); 
for z in(.86,1.06,1.26): E(pjl,(0,-.315+abs(z-1.1)*.08,z),(.04,.025,.04),sub=2)
E(pjl,(.2,-.27,1.3),(.09,.05,.08),sub=2); pbod=join('person')
E(sk2,(0,0,2.0),(.46,.43,.44),sub=4); E(sk2,(0,-.44,1.96),(.075,.075,.065),sub=2)
for sg in(-1,1): E(sk2,(sg*.45,0,1.97),(.08,.1,.12),sub=2); E(M('blush','#ee8f78',.9),(sg*.28,-.345,1.86),(.075,.03,.05),sub=2)
E(hr,(0,.07,2.1),(.475,.42,.40),sub=4)
for k in range(5): E(hr,((k-2)*.13,-.30,2.29-abs(k-2)*.02),(.10,.12,.09),(0,(k-2)*.3,0),2)
C(pj,(.04,.06,2.60),.41,.62,(0,.35,0),28,0,r2=.09); T(pjl,(0,.03,2.33),.41,.085,(-.08,0,0)); tube(pj,[(.12,.06,2.84),(.32,.06,2.96),(.50,.04,2.72)],.10,[1.1,.9,.5]); E(pjl,(.51,.04,2.62),(.125,.125,.125),sub=3)
phd=join('person_head',origin=(0,0,1.62))
for sg in(-1,1): E(M('eyew','#ffffff',.3),(sg*.165,-.385,2.05),(.115,.06,.135)); E(M('eye','#0a0c14',.2),(sg*.155,-.437,2.05),(.055,.028,.07)); E(M('eyew','#ffffff',.3),(sg*.155+.02,-.462,2.075),(.017,.01,.02),sub=1)
pey=join('person_eyes',origin=(0,0,2.05))
for sg in(-1,1): tube(hr,[(sg*.165-.10,-.40,2.06),(sg*.165,-.445,2.0),(sg*.165+.10,-.40,2.06)],.016)
pld=join('person_lids',origin=(0,0,2.05))
for sg in(-1,1): tube(hr,[(sg*.165-.09,-.40,2.235),(sg*.165,-.425,2.265),(sg*.165+.09,-.40,2.235)],.025)
pbr=join('person_brows',origin=(0,0,2.05))
E(M('mouth','#6a1f22',.7),(0,-.40,1.79),(.09,.035,.07)); pmo=join('person_mouth',origin=(0,-.38,1.79))
par_=[]
for nm,sg in(('person_armL',1),('person_armR',-1)):
    tube(pj,[(0,0,0),(sg*.07,-.01,-.28),(sg*.06,-.05,-.55)],.125,[1.1,1,.95]); T(pjl,(sg*.06,-.05,-.56),.11,.04); E(sk2,(sg*.06,-.06,-.68),(.105,.105,.12)); a_=join(nm); a_.location=(sg*.36,0,1.42); par_.append(a_)
for nm,sg in(('person_legL',1),('person_legR',-1)):
    tube(pj,[(0,0,0),(0,0,-.35),(0,0,-.62)],.155,[1.1,1,.95]); T(pjl,(0,0,-.62),.135,.04); E(slp,(0,-.10,-.72),(.15,.25,.10)); E(slp,(0,-.27,-.65),(.06,.06,.06),sub=2); a_=join(nm); a_.location=(sg*.19,0,.80); par_.append(a_)
ALL.extend([pey,pld,pbr,pmo]); model([pbod,phd]+par_,.6); [ALL.remove(q) for q in (pey,pld,pbr,pmo)]; model([pey],.3); model([pld],.3); model([pbr],.3); model([pmo],.3); bpy.context.view_layer.update()
for q in [phd]+par_: par(q,pbod)
bpy.context.view_layer.update()
for q in (pey,pld,pbr,pmo): par(q,phd)
# ================= armchair, faces -y, seat .72 high
ac=M('chair','#8c3b46',.95)
B(ac,(0,0,.42),(1.5,1.35,.45),bv=.14,seg=3); B(ac,(0,-.05,.66),(1.05,1.2,.22),bv=.1,seg=3); B(ac,(0,.6,1.25),(1.45,.36,1.7),(-.12,0,0),.17,3)
for sg in(-1,1): B(ac,(sg*.72,-.02,.72),(.34,1.35,.72),bv=.16,seg=3); C(dkw,(sg*.6,-.5,.1),.06,.22,v=10); C(dkw,(sg*.6,.5,.1),.06,.22,v=10)
model([join('armchair')],.8)
# ================= a present that opens (1 wide), and its lid
gp=M('gpaper','#c8202e',.55); gr=M('gribbon','#ffcf5a',.35,.2)
for sg in(-1,1): B(gp,(sg*.47,0,.36),(.06,1.0,.72),bv=.015); B(gp,(0,sg*.47,.36),(1.0,.06,.72),bv=.015); B(gr,(sg*.503,0,.36),(.012,.17,.72),bv=0); B(gr,(0,sg*.503,.36),(.17,.012,.72),bv=0)
B(gp,(0,0,.03),(.98,.98,.06),bv=0); model([join('present')],.5)
B(gp,(0,0,.09),(1.09,1.09,.18),bv=.02); B(gr,(0,0,.092),(.17,1.10,.186),bv=.01); B(gr,(0,0,.092),(1.10,.17,.186),bv=.01)
for sg in(-1,1): T(gr,(sg*.17,0,.30),.13,.045,(math.pi/2,0,sg*.35),20,8); tube(gr,[(0,0,.22),(sg*.18,-.16,.22),(sg*.3,-.3,.2)],.035)
E(gr,(0,0,.25),(.08,.08,.07),sub=2); model([join('present_lid')],.5)
# ================= the phone, a toy one: 1.0 high, screen to -y
fr=M('phframe','#d8b26a',.25,.9); gl=M('phglass','#0b0d14',.12); 
B(fr,(0,0,.5),(.50,.062,1.0),bv=.028,seg=4); B(gl,(0,-.031,.5),(.455,.012,.955),bv=.006); B(M('phback','#e9cd92',.35,.5),(0,.031,.5),(.46,.01,.96),bv=.005)
E(gl,(0,.037,.82),(.075,.022,.075)); T(fr,(0,.04,.82),.08,.012,(math.pi/2,0,0),24,8); B(fr,(.254,0,.66),(.012,.026,.14),bv=.004)
model([join('phone')],.4)

# ================= a bed, headboard at +y, pillow end; mattress top .74
wdb=M('bedwood','#8a5630',.7); qlt=M('quilt','#b5303a',.95); qll=M('quiltlt','#f4ead2',.95); sht=M('sheet','#f6f3ea',.95)
B(wdb,(0,0,.34),(1.9,3.2,.22),bv=.05); B(wdb,(0,1.62,.95),(2.05,.16,1.7),bv=.08,seg=3); B(wdb,(0,-1.62,.5),(2.05,.16,.85),bv=.08,seg=3)
for sg in(-1,1):
    for y in(1.62,-1.62): E(gold,(sg*.98,y,1.84 if y>0 else .98),(.13,.13,.13))
B(sht,(0,0,.58),(1.76,3.0,.32),bv=.12,seg=3); B(sht,(0,1.12,.86),(1.25,.62,.26),(-.18,0,0),.12,4)
model([join('bed')],.8)
# the quilt on its own, so that it can fly off: humped over whoever is under it
B(qlt,(0,-.42,.86),(1.92,2.1,.34),bv=.15,seg=4); B(qll,(0,.56,.90),(1.94,.34,.38),bv=.15,seg=4)
for x in(-.62,0,.62):
    for y in(-1.15,-.55,.05): B(qll if (round(x/.62)+round(y/.6))%2 else M('quiltg','#1d7a50',.95),(x,y,1.035),(.42,.42,.02),(0,0,.785),.01,1)
model([join('quilt')],.6)
# ================= an inside door: frame, and the leaf hinged at x -.62, front at -y
dw=M('doorw','#f1e4c8',.7); dl=M('doorleaf','#7a4a2c',.6)
for sg in(-1,1): B(dw,(sg*.72,0,1.3),(.16,.26,2.6),bv=.03)
B(dw,(0,0,2.66),(1.72,.28,.18),bv=.03); fr_=join('door')
B(dl,(.62,0,1.27),(1.22,.10,2.52),bv=.02)
for z in(.68,1.82): B(M('doorp','#935d38',.6),(.62,-.055,z),(.86,.03,.86 if z<1 else .96),bv=.03)
for sg in(-1,1): E(gold,(1.10,sg*.12,1.22),(.075,.075,.075))
lf_=join('door_leaf'); lf_.location=(-.62,0,0); model([fr_,lf_],.7); bpy.context.view_layer.update(); par(lf_,fr_)
# ================= an apple, about .8 across, base at the origin
ap=M('apple','#c4121c',.16); E(ap,(0,0,.40),(.44,.44,.40),sub=5); o=PARTS[-1]
for v in o.data.vertices:
    x,y,z=v.co; r=math.hypot(x,y); t=z/.40
    d=math.exp(-(r/.15)**2); v.co.z-= .15*d*(1 if t>0 else -.55)
    k=1+.10*t-.05*t*t; a=math.atan2(y,x); k*=1+.022*math.cos(5*a)*(.35+.65*(1-abs(t)))*(-1 if t<0 else .6); v.co.x*=k; v.co.y*=k
tube(M('stem','#4a2c16',.8),[(0,0,.62),(.015,0,.76),(.06,.0,.90)],.024,[.9,.9,1.4]); 
lfm=M('leaf','#3f9a3a',.5); E(lfm,(.20,-.02,.84),(.17,.085,.018),(0,-.35,.2),3)
model([join('apple')],.4)
# ================= a chimney that is shut: planks nailed over it, a chain and a padlock, sits on a .9 square top
for k in(-1,0,1): B(M('plank','#a8713f',.8),(0,k*.33,.07),(1.15,.30,.12),(0,0,k*.03),.02)
for sg in(-1,1): B(M('plankd','#7a4e2a',.8),(sg*.36,0,.17),(.18,1.05,.08),(0,0,sg*.05),.02)
for x in(-.36,.36):
    for y in(-.33,0,.33): E(iron,(x,y,.22),(.035,.035,.025),sub=2)
for i in range(13): T(M('chain','#aab4c8',.3,.8),(-.60+i*.1,-.56,-.02-.12*math.sin(i/12*math.pi)),.055,.017,(math.pi/2 if i%2 else 0,0,0),14,6)
B(gold,(0,-.62,-.30),(.34,.14,.28),bv=.05,seg=3); T(M('chain','#aab4c8',.3,.8),(0,-.62,-.16),.10,.03,(math.pi/2,0,0),18,8); C(iron,(0,-.70,-.30),.035,.02,(math.pi/2,0,0),12,0)
model([join('shut')],.5)
for o in ALL: o.hide_render=False
tri=sum(len(o.data.loop_triangles) or sum(len(p.vertices)-2 for p in o.data.polygons) for o in ALL); print('TRIS',tri,{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in ALL if o.parent is None})
bpy.ops.export_scene.gltf(filepath='/home/claude/b3d/out/toys.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_apply=True,export_texcoords=False,export_animations=False,export_cameras=False,export_lights=False)
print(os.path.getsize('/home/claude/b3d/out/toys.glb'))
