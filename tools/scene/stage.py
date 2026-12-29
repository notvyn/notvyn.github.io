import bpy,math,sys,os
HERE=os.path.dirname(os.path.abspath(__file__))
from mathutils import Vector
R=math.radians
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene;C=S.collection
W=int(os.environ.get('W',800));SPP=int(os.environ.get('SPP',48));OUT=os.environ.get('OUT',HERE+'/out.png')
def mat(n,col,rough=.4,metal=0,coat=0,em=0,img=None,emc=None,spec=.5):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.02;b.inputs['Specular IOR Level'].default_value=spec
    if img:
        t=m.node_tree.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);t.interpolation='Cubic';t.extension='EXTEND'
        m.node_tree.links.new(t.outputs[0],b.inputs['Emission Color' if em else 'Base Color'])
    if em:b.inputs['Emission Strength'].default_value=em
    if em and not img:b.inputs['Emission Color'].default_value=(*(emc or col),1)
    return m
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)];return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)
BLACK=mat('lacquer',(.004,.0035,.003),.09,coat=1);SATIN=mat('satin',(.006,.005,.0045),.32,coat=.25)
IV=mat('ivory',srgb('#d3c4ab'),.24,coat=.3);EB=mat('ebony',(.008,.007,.006),.3,coat=.2);BR=mat('brass',srgb('#d9a24f'),.22,1);FELT=mat('felt',srgb('#5e0f0c'),.95)
AL=mat('alu',srgb('#c9c5c1'),.42,.72);AL2=mat('alu2',srgb('#bab6b2'),.36,.72);KEY=mat('key',srgb('#1a1512'),.5);BEZ=mat('bez',(.004,.004,.004),.3)
POR=mat('por',srgb('#efe4d3'),.12,coat=.8);COF=mat('cof',srgb('#150703'),.06,coat=1);SCR=mat('scr',(0,0,0),.25,em=.95,img=HERE+'/screen.png')
PAP=mat('pap',srgb('#f4ead9'),.8);SHT=mat('sht',(1,1,1),.8,img=HERE+'/sheet.png');WHI=mat('mat',srgb('#f1e8da'),.85);PHO=mat('pho',(1,1,1),.5,img=HERE+'/photo.png',spec=.3)
def add(o,m,parent=None):
    if o.name not in C.objects:C.objects.link(o)
    if m:o.data.materials.append(m)
    if parent:o.parent=parent
    return o
def box(sx,sy,sz,loc,m,bev=.002,parent=None,seg=4,rot=(0,0,0),corner=0):
    if corner:
        import bmesh;bm=bmesh.new();pts=[]
        for cx,cy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
            for k in range(13):
                a=R(a0+k*7.5);pts.append(bm.verts.new((cx*(sx/2-corner)+corner*math.cos(a),cy*(sy/2-corner)+corner*math.sin(a),-sz/2)))
        f=bm.faces.new(pts);r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,sz),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
        me=bpy.data.meshes.new('b');bm.to_mesh(me);bm.free()
    else:
        x,y,z=sx/2,sy/2,sz/2;v=[(a,b,c) for a in(-x,x) for b in(-y,y) for c in(-z,z)]
        me=bpy.data.meshes.new('b');me.from_pydata(v,[],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)])
    o=bpy.data.objects.new('b',me);o.location=loc;o.rotation_euler=rot
    if bev:
        d=o.modifiers.new('v','BEVEL');d.width=bev;d.segments=seg;d.limit_method='ANGLE';d.angle_limit=R(40);d.harden_normals=True
    for p in me.polygons:p.use_smooth=True
    return add(o,m,parent)
def plane(w,h,loc,m,parent=None,rot=(0,0,0)):
    me=bpy.data.meshes.new('p');me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]);u=me.uv_layers.new()
    for i,c in enumerate(((0,0),(1,0),(1,1),(0,1))):u.data[i].uv=c
    o=bpy.data.objects.new('p',me);o.location=loc;o.rotation_euler=rot;return add(o,m,parent)
def lathe(prof,m,loc,parent=None,n=96):
    v=[];f=[];k=len(prof)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in prof:v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1):f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    me=bpy.data.meshes.new('l');me.from_pydata(v,[],f);me.validate();o=bpy.data.objects.new('l',me)
    for p in me.polygons:p.use_smooth=True
    d=o.modifiers.new('s','SUBSURF');d.levels=d.render_levels=2;o.location=loc;return add(o,m,parent)
def tube(pts,r,m,parent=None):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=4
    for p,q in zip(s.points,pts):p.co=(*q,1)
    s.resolution_u=24;return add(bpy.data.objects.new('t',c),m,parent)
def empty(loc,rz=0,parent=None,rx=0):
    e=bpy.data.objects.new('e',None);e.location=loc;e.rotation_euler=(rx,0,rz);C.objects.link(e);e.parent=parent;return e

# ---- piano. Lid top is z=0, the player sits at -y ----
WH=.0235;X0=-26*WH
KZ=-.112
import bmesh
lx,rx=-.735,.735
def lid(y0,y1,z,th,shape=None):
    bm=bmesh.new();P=shape or [(lx,y0),(rx,y0),(rx,y1),(lx,y1)];f=bm.faces.new([bm.verts.new((a,b,z-th)) for a,b in P]);r=bmesh.ops.extrude_face_region(bm,geom=[f]);bmesh.ops.translate(bm,vec=(0,0,th),verts=[v for v in r['geom'] if isinstance(v,bmesh.types.BMVert)]);bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    me=bpy.data.meshes.new('lid');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('lid',me);d=o.modifiers.new('v','BEVEL');d.width=.007;d.segments=6;d.limit_method='ANGLE';d.angle_limit=R(40);d.harden_normals=True
    for p in me.polygons:p.use_smooth=True
    return add(o,BLACK)
OPEN=float(os.environ.get('OPEN',0))      # how far the lid is raised, from 0 to 1. It moves in one piece
LIFT=R(29)*OPEN;up=empty((lx,.46,-.01));up.rotation_euler=(0,-LIFT,0)
def hold(o,e,at):
    o.parent=e;o.location=Vector(o.location)-Vector(at);return o
hold(lid(.158,.4585,0,.02),up,(lx,.46,-.01))
bend=[(rx,.4615),(rx,.75)]
def bz(a,b,c,d,n=30):return [tuple((1-t)**3*a[i]+3*(1-t)**2*t*b[i]+3*(1-t)*t*t*c[i]+t**3*d[i] for i in(0,1)) for t in [k/n for k in range(1,n+1)]]
bend+=bz((rx,.75),(rx,1.15),(.12,1.0),(.05,1.5))+bz((.05,1.5),(.02,1.86),(-.1,1.98),(-.34,1.98))+bz((-.34,1.98),(-.6,1.98),(lx,1.9),(lx,1.68))+[(lx,.4615)]
hold(lid(0,0,0,.02,bend),up,(lx,.46,-.01))
for x in (-.5,0,.5):  # hinge: a slim brass line and three leaves
    hold(box(.075,.011,.0016,(x,.46,.0004),BR,.0006),up,(lx,.46,-.01))
hold(box(1.44,.0028,.003,(0,.46,-.0008),BR,.0008),up,(lx,.46,-.01))
# case, cheeks, key bed
for s in(-1,1):
    box(.105,.37,.16,(s*.6875,-.03,-.095),BLACK,.012,seg=6)
_in=[(rx-.012,.30)]+[(x-.012 if x>0 else x*.985,y_-.012) for x,y_ in bend[1:-1]]+[(lx+.012,.30)]
if OPEN:      # the inside is only built while it can be seen
    WOOD=mat('wood',srgb('#a5622a'),.3,coat=.6);PLATE=mat('plate',srgb('#d8a04a'),.34,.85);STR=mat('strings',srgb('#e6d2ab'),.22,1);COP=mat('copper',srgb('#c4702f'),.28,1)
    loop=[p for k,p in enumerate(_in) if math.dist(p,_in[k-1])>1e-5];n=len(loop)
    def inset(d):
        out=[]
        for k in range(n):
            a,b=Vector(loop[k-1]),Vector(loop[(k+1)%n]);t=(b-a).normalized();out.append((loop[k][0]-t.y*d,loop[k][1]+t.x*d))
        return out
    lid(0,0,-.115,.179,inset(.004))
    def wall(P,Q,z0,z1,m):      # the rim: from the outline P in to the outline Q
        v=[(*p,z) for z,L_ in((z0,P),(z1,P),(z1,Q),(z0,Q)) for p in L_];f=[(r*n+k,r*n+(k+1)%n,(r+1)*n+(k+1)%n,(r+1)*n+k) for r in range(3) for k in range(n)]
        me=bpy.data.meshes.new('w');me.from_pydata(v,[],f);add(bpy.data.objects.new('w',me),m)
    rim=inset(.024);wall(loop,rim,-.292,-.024,BLACK);wall(rim,inset(.027),-.13,-.030,WOOD)
    pl=[(a,b) for a,b in inset(.045)];lid(0,0,-.088,.012,pl)
    C.objects[-1].data.materials.clear();C.objects[-1].data.materials.append(PLATE)
    box(1.40,.24,.05,(0,.30,-.075),BLACK,.004);box(1.36,.10,.012,(0,.40,-.046),PLATE,.003)
    def far_end(x):      # how far back the case reaches at x
        ys=[pl[k][1]+(x-pl[k][0])/(pl[k-1][0]-pl[k][0])*(pl[k-1][1]-pl[k][1]) for k in range(n) if (pl[k][0]-x)*(pl[k-1][0]-x)<0];return max(ys) if ys else .6
    for k in range(96):
        x=-.655+k*1.31/95;y1=far_end(x)-.07
        if y1>.5:box(.0021 if k<26 else .0013,y1-.43,.0015,(x,(y1+.43)/2,-.052),COP if k<26 else STR,0)
        lathe([(0,.012),(.0022,.012),(.0022,0),(0,0)],STR,(x,.37+.022*(k%3),-.04),None,8)
    for x in(-.42,-.12,.20,.47):box(.026,far_end(x)-.46,.034,(x,(far_end(x)+.40)/2,-.062),PLATE,.006)
    for k in range(64):box(.013,.036,.022,(-.64+k*.0203,.60,-.036),SATIN,.002)
    # the inside of the lid is veneered, and catches the light that comes back from the strings
    VEN=mat('veneer',srgb('#8a4a1e'),.34,coat=.7);nt_=VEN.node_tree;tc_=nt_.nodes.new('ShaderNodeTexCoord');mp_=nt_.nodes.new('ShaderNodeMapping');no_=nt_.nodes.new('ShaderNodeTexNoise');rp_=nt_.nodes.new('ShaderNodeValToRGB')
    mp_.inputs['Scale'].default_value=(16,1.1,1);no_.inputs['Detail'].default_value=8;no_.inputs['Distortion'].default_value=.9;rp_.color_ramp.elements[0].position=.3;rp_.color_ramp.elements[0].color=(*srgb('#5a2a0e'),1);rp_.color_ramp.elements[1].position=.7;rp_.color_ramp.elements[1].color=(*srgb('#b56a30'),1)
    nt_.links.new(tc_.outputs['Object'],mp_.inputs[0]);nt_.links.new(mp_.outputs[0],no_.inputs[0]);nt_.links.new(no_.outputs[0],rp_.inputs[0]);nt_.links.new(rp_.outputs[0],nt_.nodes['Principled BSDF'].inputs['Base Color'])
    whole=[(x,.161 if y_==.4615 else y_) for x,y_ in bend];loop=[p for k,p in enumerate(whole) if math.dist(p,whole[k-1])>1e-5];n=len(loop);vn=lid(0,0,-.0195,.004,inset(.022));vn.data.materials.clear();vn.data.materials.append(VEN);hold(vn,up,(lx,.46,-.01))
    gl=bpy.data.lights.new('g','AREA');gl.shape='RECTANGLE';gl.size=.9;gl.size_y=.9;gl.energy=13*OPEN;gl.color=(1,.70,.40);go=bpy.data.objects.new('g',gl);C.objects.link(go);go.location=(.12,1.0,-.02);go.rotation_euler=(math.pi,0,0);go.visible_camera=False;go.visible_glossy=False
    # the prop: its foot turns on the rim and its head slides along the lid as it comes down
    if LIFT>.005:
        D,LEN=1.385,.69;r_=D*math.cos(LIFT)-math.sqrt(LEN**2-(D*math.sin(LIFT))**2);a=Vector((lx+D,.70,-.026));b=Vector((lx+r_*math.cos(LIFT),.70,-.022+r_*math.sin(LIFT)));m_=(a+b)/2;d_=b-a
        box(d_.length,.022,.014,m_,BLACK,.003,rot=(0,-math.atan2(d_.z,d_.x),0))
else:lid(0,0,-.024,.27,_in)
box(1.5,.44,.06,(0,-.02,-.2),BLACK,.01);box(1.27,.028,.03,(0,-.013-.012,-.142),BLACK,.004)
fb=empty((0,.166,-.022),rx=R(-9)); box(1.268,.016,.11,(0,0,-.05),SATIN,.004,fb)
box(1.268,.02,.016,(0,.158,-.013),BLACK,.004)
box(1.25,.012,.006,(0,.142,KZ+.004),FELT,.002)
bk={0:[],}
pat='WBWBWWBWBWBW' # from A? 88 keys start on A
names=['A','A#','B','C','C#','D','D#','E','F','F#','G','G#'];w=0
off={'A#':.003,'C#':-.003,'D#':.003,'F#':-.004,'G#':0}
for k in range(88):
    nm=names[k%12]
    if '#' in nm:
        x=X0+w*WH+off[nm];o=box(.0112,.095,.0135,(x,.0935,KZ+.0055),EB,.0026,seg=4);
    else:
        box(WH-.0011,.15,.02,(X0+(w+.5)*WH,.066,KZ-.0105),IV,.0014,seg=3);w+=1
f=bpy.data.fonts.load(HERE+'/corm.ttf')
BRL=mat('brl',srgb('#d9a24f'),.3,1,em=.22*(1-float(os.environ.get('T',1)))+1e-4,emc=srgb('#e0a04a'));t=bpy.data.curves.new('n','FONT');t.body='Samson';t.font=f;t.size=.062;t.extrude=.0004;t.align_x='CENTER';o=bpy.data.objects.new('n',t);add(o,BRL,fb);o.location=(.02,-.0084,-.066);o.rotation_euler=(R(90),0,0)

_before=set(C.objects)
# ---- laptop: an original dark grey gaming machine ----
GR=mat('graph',srgb('#5d5f63'),.38,.75);GR2=mat('graph2',srgb('#4a4c50'),.52,.6);DK=mat('dk',srgb('#131314'),.45);GLOW=mat('glow',(0,0,0),.6,em=.5,emc=srgb('#ff6a10'))
L=empty((.329,.435,0),R(-10));LW,LD=.36,.252
box(LW,LD,.017,(0,0,.0105),GR,.0032,L,corner=.011);box(LW-.012,LD-.012,.004,(0,0,.0018),DK,.001,L,corner=.01)
box(LW-.05,.03,.0155,(0,LD/2+.012,.0105),GR2,.003,L,corner=.006)
for k in range(26):box(.0085,.002,.008,(-.15+k*.012,LD/2+.0275,.011),DK,.0003,L)
TOP=.019
kx,kyy=.0,.031;KW,KH=.332,.112
box(KW,KH,.0006,(kx,kyy,TOP+.0001),DK,0,L,corner=.004);plane(KW-.008,KH-.008,(kx,kyy,TOP+.0006),GLOW,L)
g=.0021;KEYS=[]
main=[['Esc']+['F%d'%k for k in range(1,13)]+['Ins','Del'],['`','1','2','3','4','5','6','7','8','9','0','-','=','Back:2'],['Tab:1.5','Q','W','E','R','T','Y','U','I','O','P','[',']','\\:1.5'],['Caps:1.8','A','S','D','F','G','H','J','K','L',';',"'",'Enter:2.2'],['Shift:2.3','Z','X','C','V','B','N','M',',','.','/','Shift:2.7'],['Ctrl:1.3','Fn','Win','Alt:1.2',' :5.6','Alt','Ctrl','<','v','>:0.9']]
nump=[['Home','End','PgU','PgD'],['Num','/','*','-'],['7','8','9','+'],['4','5','6','+'],['1','2','3','Ent'],['0:2','.','Ent']]
y=kyy+KH/2-.0055
for ri in range(6):
    h=.0112 if ri==0 else .0159
    for keys,x0,tot in ((main[ri],kx-KW/2+.0055,.2535),(nump[ri],kx+KW/2-.0055-.0635,.0635)):
        ps=[(k.rsplit(':',1)[0],float(k.rsplit(':',1)[1])) if ':' in k and len(k)>1 else (k,1) for k in keys];u=(tot-g*(len(ps)-1))/sum(q for _,q in ps);x=x0
        for lb,q in ps:
            box(q*u,h,.0018,(x+q*u/2,y-h/2,TOP+.0018),KEY,.0006,L,seg=2,corner=.0015);KEYS.append((lb,x+q*u/2-kx,y-h/2-kyy));x+=q*u+g
    y-=h+g
import json
json.dump(dict(w=KW,h=KH,k=KEYS),open(HERE+'/keys.json','w'))
if os.path.exists(HERE+'/legend.png'):
    lm=mat('leg',(0,0,0),.6,em=1.1,emc=srgb('#ffb06a'));nt_=lm.node_tree;t_=nt_.nodes.new('ShaderNodeTexImage');t_.image=bpy.data.images.load(HERE+'/legend.png');t_.interpolation='Cubic';nt_.links.new(t_.outputs[1],nt_.nodes['Principled BSDF'].inputs['Alpha']);plane(KW,KH,(kx,kyy,TOP+.0029),lm,L)
box(.112,.072,.0005,(-.035,-.0735,TOP),GR2,0,L,corner=.004)
sc=empty((0,LD/2-.008,TOP+.001),0,L,rx=R(-15));SH=.232
box(LW-.004,.0065,SH,(0,.0033,SH/2+.004),GR,.0022,sc);box(LW-.008,.001,SH-.004,(0,-.0003,SH/2+.004),BEZ,.0004,sc)
sw=LW-.02;plane(sw,sw*.605,(0,-.0010,SH/2+.0072),SCR,sc,(R(90),0,0));lathe([(0,0),(.0016,0),(.0016,.0002),(0,.0002)],DK,(0,0,0),sc,24)
for s_ in(-1,1):box(.034,.014,.011,(s_*.115,.003,.0035),DK,.003,sc)

# ---- photo: black lacquer moulding, gold lip, wide mat ----
FR=mat('frm',(.012,.0095,.008),.16,coat=1);GO=mat('gold',srgb('#dba550'),.26,1)
P=empty((-.048,.585,0),R(7));pf=empty((0,0,0),0,P,rx=R(-10));pw,ph,mw=.218,.254,.0165
def mould(w,h,b,d,y,m,bev):
    bm=bmesh.new();prof=[(0,d/2),(0,-d/2+.004),(b*.25,-d/2),(b*.6,-d/2+.0015),(b*.85,-d/2+.005),(b,-d/2+.0075),(b,d/2)] if b>.01 else [(0,d/2),(0,-d/2),(b,-d/2),(b,d/2)]
    ring=[[bm.verts.new((sx_*(w/2-o),y+dd,ph/2+sz_*(h/2-o))) for sx_,sz_ in((-1,-1),(1,-1),(1,1),(-1,1))] for o,dd in prof]
    n=len(ring)
    for a in range(n):
        for c in range(4):bm.faces.new((ring[a][c],ring[a][(c+1)%4],ring[(a+1)%n][(c+1)%4],ring[(a+1)%n][c]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('m');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('m',me)
    dd=o.modifiers.new('v','BEVEL');dd.width=.0009;dd.segments=4;dd.limit_method='ANGLE';dd.angle_limit=R(20);dd.harden_normals=True
    for p in me.polygons:p.use_smooth=True
    add(o,m,pf)
mould(pw,ph,mw,.02,0,FR,.0045);mould(pw-2*mw+.004,ph-2*mw+.004,.0032,.012,-.0035,GO,.0012)
box(pw-.012,.004,ph-.012,(0,.007,ph/2),SATIN,.0005,pf);plane(pw-2*mw,ph-2*mw,(0,.0015,ph/2),WHI,pf,(R(90),0,0))
qw,qh=.151,.1812
box(qw+.0026,.0006,qh+.0026,(0,.0014,ph/2),PAP,0,pf);QP=plane(qw,qh,(0,.0009,ph/2),PHO,pf,(R(90),0,0))
box(.05,.003,.2,(0,.088,.093),SATIN,.001,P,rot=(R(17),0,0))

# ---- coffee ----
K=empty((.079,.467,0),R(205))
lathe([(0,.003),(.026,.003),(.028,.0005),(.031,.0005),(.036,.004),(.058,.0095),(.0665,.0125),(.0672,.0138),(.066,.0142),(.056,.0118),(.036,.0068),(.028,.0056),(0,.0056)],POR,(0,0,0),K)
lathe([(0,.0072),(.02,.0072),(.0215,.006),(.0235,.006),(.0245,.0085),(.031,.016),(.0372,.031),(.0402,.052),(.0408,.0585),(.0402,.0594),(.0393,.0586),(.0386,.052),(.0355,.031),(.029,.0175),(.018,.0115),(0,.011)],POR,(0,0,0),K)
lathe([(0,.0525),(.03,.0525),(.0384,.0526)],COF,(0,0,0),K)
tube([(.0385,0,.05),(.045,0,.054),(.058,0,.053),(.064,0,.041),(.058,0,.028),(.044,0,.022),(.034,0,.0215)],.0036,POR,K)

# ---- score and pencil ----
def sheet(loc,rz,z,m):
    n=24;w,h=.21,.297;v=[];fa=[]
    for j in range(n+1):
        for i in range(n+1):
            a,b=i/n,j/n;v.append(((a-.5)*w,(b-.5)*h,z))
    for j in range(n):
        for i in range(n):q=j*(n+1)+i;fa.append((q,q+1,q+n+2,q+n+1))
    me=bpy.data.meshes.new('s');me.from_pydata(v,[],fa);u=me.uv_layers.new()
    for l in me.loops:c=v[l.vertex_index];u.data[l.index].uv=(c[0]/w+.5,c[1]/h+.5)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('s',me);o.location=loc;o.rotation_euler=(0,0,rz);o.scale=(.82,.82,1);d=o.modifiers.new('t','SOLIDIFY');d.thickness=.0003;add(o,m)
sheet((-.004,.325,0),R(14),.0006,SHT);sheet((.046,.312,0),R(5),.0014,SHT)
Q=empty((.044,.272,.0056),R(-24))
def rod(r,l,x,m,r2=None,v=6):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=l,location=(0,0,0),rotation=(0,R(90),0));o=bpy.context.object;o.parent=Q;o.location=(x,0,0);o.data.materials.append(m)
rod(.0037,.135,0,mat('pen',srgb('#6b120d'),.25,coat=.8));rod(.0039,.012,-.0735,BR,v=24);rod(.0036,.009,-.084,mat('er',srgb('#d9b9a0'),.8),v=24);rod(.0037,.016,.0755,mat('wd',srgb('#d6a878'),.7),.0009,24);rod(.0009,.004,.0855,EB,.0001,12)

# AT: where the scroll is, in pictures from 0 to 31. Your things are lowered onto the closed lid one after the other, the way props are flown in
AT=float(os.environ.get('AT',31));FROM=1.15 if os.environ.get('PH') else .85
def part(a,z):return min(1,max(0,(AT-a)/(z-a)))
def fly(roots,a,z):
    u=part(a,z);dz=FROM*(1-u)**3
    for o in roots:
        o.location.z+=dz
        for c in [o,*o.children_recursive]:c.hide_render=c.hide_viewport=(u<=0)
fly([L],9,13);fly([o for o in set(C.objects)-_before if not o.parent and o not in (L,P)],11,15);fly([P],13,17)
u=part(12,16);u=u*u*(3-2*u);sc.rotation_euler.x=R(90-105*u)      # the laptop opens once it is down
# ---- legs, pedals, bench ----
FZ=-1.02
def leg(x,y,w0,w1,zt,zb,m=BLACK,ferr=True):
    bm=bmesh.new();a=[bm.verts.new((sx_*w0/2,sy_*w0/2,zt)) for sx_,sy_ in((-1,-1),(1,-1),(1,1),(-1,1))];b=[bm.verts.new((sx_*w1/2,sy_*w1/2,zb)) for sx_,sy_ in((-1,-1),(1,-1),(1,1),(-1,1))]
    bm.faces.new(a);bm.faces.new(b[::-1])
    for k in range(4):bm.faces.new((a[k],b[k],b[(k+1)%4],a[(k+1)%4]))
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces);me=bpy.data.meshes.new('g');bm.to_mesh(me);bm.free();o=bpy.data.objects.new('g',me);o.location=(x,y,0);d=o.modifiers.new('v','BEVEL');d.width=.005;d.segments=4;d.harden_normals=True
    for p in me.polygons:p.use_smooth=True
    add(o,m)
    if ferr:lathe([(0,0),(w1*.5,0),(w1*.56,.008),(w1*.5,.03),(0,.03)],BR,(x,y,FZ),None,48)
for x,y_ in((-.64,.10),(.64,.10),(-.33,1.62)):
    box(.15,.15,.05,(x,y_,-.30),BLACK,.008);leg(x,y_,.125,.062,-.325,FZ+.028)
for x in(-.055,.055):lathe([(0,FZ+.17),(.016,FZ+.17),(.013,FZ+.2),(.011,-.6),(.013,-.32),(0,-.32)],BLACK,(x,.24,0),None,32)
box(.27,.11,.075,(0,.24,FZ+.135),BLACK,.012)
for x in(-.07,0,.07):box(.026,.10,.007,(x,.145,FZ+.115),BR,.003)
LEA=mat('lea',srgb('#1b1210'),.42,coat=.12)
BX,BY=.0,-.62
def cushion(w,d,h,z):
    n=64;m_=28;v=[];f=[];bt=[(a,b) for a in(-.27,-.09,.09,.27) for b in(-.075,.075)]
    for j in range(m_+1):
        for i in range(n+1):
            x,y=(i/n-.5)*w,(j/m_-.5)*d;e=min(1,min(w/2-abs(x),d/2-abs(y))/.035);zz=h*(1-(1-e)**2.6)**.45 if e<1 else h
            zz+=.012*(1-min(1,(x/(w/2))**2))*(1-min(1,(y/(d/2))**2))
            for a,b in bt:zz-=.016*math.exp(-((x-a)**2+(y-b)**2)/.0011)
            v.append((x+BX,y+BY,z+zz))
    for j in range(m_):
        for i in range(n):q=j*(n+1)+i;f.append((q,q+1,q+n+2,q+n+1))
    me=bpy.data.meshes.new('c');me.from_pydata(v,[],f)
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new('c',me);d_=o.modifiers.new('s','SUBSURF');d_.levels=d_.render_levels=1;add(o,LEA)
    for a,b in bt:lathe([(0,.004),(.004,.0035),(.0065,.001),(.007,-.004),(0,-.004)],BR,(BX+a,BY+b,z+h-.0035),None,24)
box(.78,.345,.055,(BX,BY,-.605),BLACK,.006);box(.76,.325,.012,(BX,BY,-.572),BR,.002);cushion(.775,.34,.052,-.567)
for x in(-.345,.345):
    for y_ in(-.13,.13):leg(BX+x,BY+y_,.052,.032,-.63,FZ+.004,ferr=False)
for s_ in(-1,1):
    o=lathe([(0,-.02),(.008,-.02),(.008,.0),(.026,.0),(.029,.004),(.029,.02),(.026,.024),(0,.024)],BR,(BX+s_*.392,BY,-.605),None,48);o.rotation_euler=(0,R(90*s_),0)

# ---- stage: boards, curtain, light ----
T=float(os.environ.get('T',1))      # 0: the hall as seen from the seats, 1: at the desk
fl=bpy.data.materials.new('floor');fl.use_nodes=True;nt=fl.node_tree;b=nt.nodes['Principled BSDF'];b.inputs['Roughness'].default_value=.24;b.inputs['Coat Weight'].default_value=.35;b.inputs['Coat Roughness'].default_value=.12
tc=nt.nodes.new('ShaderNodeTexCoord');br=nt.nodes.new('ShaderNodeTexBrick');no=nt.nodes.new('ShaderNodeTexNoise');mp2=nt.nodes.new('ShaderNodeMapping');mx=nt.nodes.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';rp=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Object'],br.inputs[0]);nt.links.new(tc.outputs['Object'],mp2.inputs[0]);nt.links.new(mp2.outputs[0],no.inputs[0]);mp2.inputs['Scale'].default_value=(1.3,26,1);no.inputs['Detail'].default_value=9;no.inputs['Distortion'].default_value=.6
rp.color_ramp.elements[0].position=.32;rp.color_ramp.elements[0].color=(.35,.33,.32,1);rp.color_ramp.elements[1].position=.68;rp.color_ramp.elements[1].color=(1,1,1,1);nt.links.new(no.outputs[0],rp.inputs[0])
br.inputs['Color1'].default_value=(*srgb('#9a4a1c'),1);br.inputs['Color2'].default_value=(*srgb('#6f2f10'),1);br.inputs['Mortar'].default_value=(*srgb('#1a0803'),1);br.inputs['Mortar Size'].default_value=.0022;br.inputs['Brick Width'].default_value=2.1;br.inputs['Row Height'].default_value=.13;br.inputs['Scale'].default_value=1;br.offset=.37
mx.inputs['Factor'].default_value=.8;nt.links.new(br.outputs[0],mx.inputs[6]);nt.links.new(rp.outputs[0],mx.inputs[7]);nt.links.new(mx.outputs[2],b.inputs['Base Color'])
plane(26,18,(0,-3.6,FZ),fl)
VEL=mat('velvet',srgb('#7d2b14'),.85);VEL.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=.08
import random;random.seed(4)
nx=1500;v=[];f=[];ph_=0;xs=[]
for i in range(nx+1):
    x=(i/nx-.5)*24;ph_+=24/nx*2*math.pi/(.44+.13*math.sin(x*1.7)+.07*math.sin(x*4.1+1));xs.append((x,ph_))
for z_ in(FZ+.02,-.2,1,2.6,4.2,7):
    k=1-.06*(z_+1);
    for x,p in xs:v.append((x+.05*math.cos(p)*k,3.5+(.15*math.sin(p)+.045*math.sin(2.3*p+x))*k,z_))
for j in range(5):
    for i in range(nx):q=j*(nx+1)+i;f.append((q,q+1,q+nx+2,q+nx+1))
me=bpy.data.meshes.new('cu');me.from_pydata(v,[],f)
for p in me.polygons:p.use_smooth=True
add(bpy.data.objects.new('cu',me),VEL)
box(24,.05,.09,(0,3.2,FZ+.045),mat('trim',srgb('#8a5426'),.35,.4),.006)
def area(loc,to,sx,sy,p,col,spread=180):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=p;l.color=col;l.spread=R(spread);o=bpy.data.objects.new('a',l);C.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
def spot(loc,to,p,ang,blend,col,size=.12):
    l=bpy.data.lights.new('s','SPOT');l.energy=p;l.spot_size=R(ang);l.spot_blend=blend;l.color=col;l.shadow_soft_size=size;o=bpy.data.objects.new('s',l);C.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;o.visible_glossy=False;return o
far=(1-T)**1.6
area((-.55,.25,1.9),(.13,.52,0),.4,.4,25,(1,.83,.63),44)
bl=area((.3,2.6,1.6),(.1,.6,0),2.6,.7,15,(1,.62,.36));bl.visible_glossy=False
rl=area((1.6,-.3,1.2),(.3,.4,.05),.6,1.0,7,(1,.88,.74));rl.visible_glossy=False
KEYL=float(os.environ.get('KEYL',15000));WASH=float(os.environ.get('WASH',1150));FRONT=float(os.environ.get('FRONT',2600))
if far>.002:
    spot((-2.2,-2.6,6.2),(.05,.15,FZ),KEYL*far,29,.6,(1,.72,.42))
    spot((3.4,-6,3.2),(.2,.3,-.35),FRONT*far*1.5,22,.8,(1,.78,.55),.3)
for x,p in((-9,.4),(-6.8,.5),(-4.6,.6),(-2.3,.75),(0,.85),(2.3,.75),(4.6,.6),(6.8,.5)):spot((x,1.7,6.0),(x*.96,3.5,.2),WASH*p*(.10+.9*far),50,1,(1,.50,.26),.25)
w_=bpy.data.worlds.new('w');S.world=w_;w_.use_nodes=True;w_.node_tree.nodes['Background'].inputs[0].default_value=(.012,.006,.003,1)

# ---- camera ----
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);C.objects.link(co);S.camera=co;cd.sensor_width=36
PH=os.environ.get('PH');VIEW=os.environ.get('VIEW','fly')
SL=30.0;st=Vector((1.45,-7.3,.2));t0=Vector((.03,.42,.2))
U=(36/(SL)*(st-t0).length)/2160          # metres per picture unit at the piano, the stage being 2160 x 900 units
if PH:e_,t1=Vector((.10,-.62,.80)),Vector((.135,.375,.0));w0,wl=315*U,39
else:e_,t1=Vector((-.03,-.45,.585)),Vector((-.044,.408,.012));w0,wl=560*U,27.6
if VIEW=='stage':
    co.location=st;tgt=t0;cd.lens=SL;cd.shift_y=80/2160
else:
    d0,d1=(st-t0).length,(e_-t1).length;v0,v1=st-t0,e_-t1
    az=lambda v:math.atan2(v.x,-v.y);el=lambda v:math.asin(v.z/v.length)
    q=T;d=d0**(1-q)*d1**q;a=az(v0)+(az(v1)-az(v0))*q;h_=el(v0)+(el(v1)-el(v0))*(q*q*(3-2*q));tgt=t0.lerp(t1,q)
    co.location=tgt+Vector((math.sin(a)*math.cos(h_),-math.cos(a)*math.cos(h_),math.sin(h_)))*d
    cd.lens=36*d/(w0**(1-q)*(36/wl*d1)**q);k_=(1-q)**2
    if PH:cd.sensor_fit='VERTICAL';cd.sensor_height=36;cd.shift_y=-102/315*k_;cd.shift_x=-8.75/315*k_
    else:cd.sensor_fit='HORIZONTAL';cd.shift_y=-102/560*k_
cd.sensor_width=36;co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
S.render.engine='CYCLES';S.cycles.samples=SPP;S.render.threads_mode='AUTO';S.cycles.use_denoising=True;S.cycles.use_adaptive_sampling=True;S.cycles.adaptive_threshold=.02;S.cycles.denoiser='OPENIMAGEDENOISE';S.cycles.max_bounces=8;S.cycles.sample_clamp_indirect=6
S.render.resolution_x=W;S.render.resolution_y=W*9//7 if PH else (W*5//12 if VIEW=='stage' else W*9//16);S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=-.12
S.render.filepath=OUT;S.render.image_settings.file_format='PNG'
from bpy_extras.object_utils import world_to_camera_view as wc
import numpy as np
bpy.context.view_layer.update();dg=bpy.context.evaluated_depsgraph_get();mw=QP.matrix_world
vs=[mw@v.co for v in QP.data.vertices];gx,gy=60,72;M=np.zeros((gy,gx),np.uint8)      # which parts of the photo can be seen
for j in range(gy):
    for i in range(gx):
        a,b=(i+.5)/gx,1-(j+.5)/gy;p=vs[0].lerp(vs[1],a).lerp(vs[3].lerp(vs[2],a),b);d_=p-co.location;hit=S.ray_cast(dg,co.location,d_.normalized(),distance=d_.length+.05);M[j,i]=255 if hit[0] and (hit[1]-p).length<.004 else 0
np.save(OUT+'.npy',M*(not QP.hide_render));json.dump([[a.x,1-a.y] for a in (wc(S,co,v) for v in vs)],open(OUT+'.json','w'))
if __name__=='__main__':
    if not os.environ.get('DRY'):bpy.ops.render.render(write_still=True)
