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
for o in ALL: o.hide_render=False
tri=sum(len(o.data.loop_triangles) or sum(len(p.vertices)-2 for p in o.data.polygons) for o in ALL); print('TRIS',tri,{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in ALL if o.parent is None})
bpy.ops.export_scene.gltf(filepath='/home/claude/b3d/out/rail.glb',export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_apply=True,export_texcoords=False,export_animations=False,export_cameras=False,export_lights=False)
print(os.path.getsize('/home/claude/b3d/out/rail.glb'))
