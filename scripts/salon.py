# Şato salonu: kadife perdeli, altın başlıklı sütunlu, mum ışıklı yüksek bir salon (Cycles ile ışın izleme)
# Kullanım: pip install bpy numpy; python scripts/salon.py EN BOY ÖRNEK ÇIKTI.png tam 0
# Yayındaki görseller: 2240 1400 40 ve 960 2000 40; sonra webp'ye çevrildi. Sitenin derlemesi bu dosyayı kullanmaz.
import bpy, math, sys, random
import numpy as np
from mathutils import Vector, Matrix
W,H,SPP,OUT,MODE=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
random.seed(4); rng=np.random.default_rng(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=S.collection
pi=math.pi

def mat(name,base,rough,metal=0,sheen=0,bump=None,noise=None,emit=None,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',(*base,1)); s('Roughness',rough); s('Metallic',metal); s('Coat Weight',coat); s('Coat Roughness',.15)
    if sheen: s('Sheen Weight',sheen); s('Sheen Roughness',.35); s('Sheen Tint',(1,.35,.25,1))
    if emit: s('Emission Color',(*emit[0],1)); s('Emission Strength',emit[1])
    tc=nt.nodes.new('ShaderNodeTexCoord')
    if noise:
        sc,c2,dist,stretch=noise
        mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=stretch
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc; n.inputs['Detail'].default_value=9; n.inputs['Distortion'].default_value=dist
        r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.36; r.color_ramp.elements[1].position=.68
        r.color_ramp.elements[0].color=(*base,1); r.color_ramp.elements[1].color=(*c2,1)
        nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs[0],r.inputs[0]); nt.links.new(r.outputs[0],b.inputs['Base Color'])
    if bump:
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump[0]; n.inputs['Detail'].default_value=6
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump[1]; bp.inputs['Distance'].default_value=.02
        nt.links.new(tc.outputs['Object'],n.inputs['Vector']); nt.links.new(n.outputs[0],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
        rr=nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value=max(.05,rough-.12); rr.inputs[4].default_value=rough+.16
        nt.links.new(n.outputs[0],rr.inputs[0]); nt.links.new(rr.outputs[0],b.inputs['Roughness'])
    return m
GOLD=mat('altin',(.83,.52,.17),.27,1,bump=(9,.35))
MARBLE=mat('mermer',(.060,.022,.014),.16,noise=(1.3,(.26,.11,.065),2.2,(1,1,.35)),coat=.5)
STONE=mat('tas',(.15,.088,.052),.62,noise=(1.1,(.21,.13,.08),.4,(1,1,1)),bump=(16,.3))
WOOD=mat('ceviz',(.055,.022,.010),.33,noise=(2.4,(.125,.055,.024),1.2,(4,4,.35)),bump=(30,.12),coat=.25)
VELVET=mat('kadife',(.20,.007,.010),.88,sheen=.9,bump=(60,.1))
CARPET=mat('hali',(.16,.006,.009),.96,sheen=.12,bump=(90,.5))
FLOOR=mat('zemin',(.030,.013,.008),.14,noise=(1.6,(.085,.040,.022),1.6,(1,1,1)),bump=(5,.05),coat=.6)
WAX=mat('mum',(.8,.62,.4),.5,emit=((1,.50,.18),1.2))
FLAME=mat('alev',(1,.6,.2),.5,emit=((1,.47,.13),70))
GLASS=mat('cam',(.3,.2,.1),.3,emit=((1,.66,.36),3.2 if MODE!='x' else 0))
# Duvar: kırmızı ipek damask; desen sürekli tekrarlanan palmet biçimli eğrilerle pürüzlülüğe işlenir
DAM=mat('damask',(.115,.008,.009),.62,sheen=.3)
def damask():
    nt=DAM.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
    N=512; y,x=np.mgrid[0:N,0:N]/N*2*pi
    def mot(x,y):
        r=np.hypot(np.sin(x/2),np.sin(y/2)*.72); th=np.arctan2(np.sin(y/2)*.72,np.sin(x/2))
        return np.sin(r*13+1.8*np.cos(6*th)*np.exp(-r*1.3))*np.exp(-r*1.0)
    f=mot(x,y)+mot(x+pi,y+pi); f=1/(1+np.exp(-f*9))
    im=bpy.data.images.new('dam',N,N); px=np.ones((N,N,4),np.float32); px[...,:3]=f[...,None]; im.pixels.foreach_set(px.ravel())
    im.colorspace_settings.name='Non-Color'
    tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); cb=nt.nodes.new('ShaderNodeCombineXYZ'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.9,.62,1)
    t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; r=nt.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color=(.075,.005,.006,1); r.color_ramp.elements[1].color=(.20,.022,.016,1)
    l=nt.links.new; l(tc.outputs['Object'],sp.inputs[0]); l(sp.outputs[1],cb.inputs[0]); l(sp.outputs[2],cb.inputs[1]); l(cb.outputs[0],mp.inputs[0]); l(mp.outputs[0],t.inputs[0]); l(t.outputs[0],r.inputs[0]); l(r.outputs[0],b.inputs['Base Color'])
    mr=nt.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.7; mr.inputs[4].default_value=.34; l(t.outputs[0],mr.inputs[0]); l(mr.outputs[0],b.inputs['Roughness'])
damask()

def mesh(name,v,f,m,smooth=True):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,p)) for p in v],[],f); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    me.update(); return me
def put(me,loc=(0,0,0),rz=0,sc=(1,1,1)):
    o=bpy.data.objects.new(me.name,me); o.location=loc; o.rotation_euler=(0,0,rz); o.scale=sc; C.objects.link(o); return o
def grid(P,cu=False,cv=False):
    nu,nv=P.shape[:2]; f=[]
    for i in range(nu if cu else nu-1):
        for j in range(nv if cv else nv-1):
            a,b=(i+1)%nu,(j+1)%nv; f.append((i*nv+j,a*nv+j,a*nv+b,i*nv+b))
    return P.reshape(-1,3),f
def lathe(prof,n=64,flute=None):
    th=np.linspace(0,2*pi,n,endpoint=False); pr=np.array(prof,float); P=np.zeros((n,len(pr),3))
    for i,t in enumerate(th):
        r=pr[:,0].copy()
        if flute is not None: r=r-flute*np.abs(np.sin(t*12))**.7
        P[i]=np.c_[r*np.cos(t),r*np.sin(t),pr[:,1]]
    return grid(P,cu=True)
def torus_prof(r,z,h,n=7): # dışa taşan yarım daire
    t=np.linspace(-pi/2,pi/2,n); return [(r+h/2*math.cos(a),z+h/2*math.sin(a)) for a in t]
def box(x0,x1,y0,y1,z0,z1,m,name='kutu'):
    v=[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)]
    return put(mesh(name,v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m,False))
def sweep(prof,y0,y1,x,sgn,m): # duvar boyunca silme; prof: (duvardan çıkıntı, z)
    pr=np.array(prof,float); P=np.zeros((2,len(pr),3));
    for i,y in enumerate((y0,y1)): P[i]=np.c_[x-sgn*pr[:,0],np.full(len(pr),y),pr[:,1]]
    me=mesh('silme',*grid(P),m); me.polygons.foreach_set('use_smooth',[False]*len(me.polygons)); return put(me)

HX=7.0; BAY=6.0; NB=9; Y0=-3.0; ZC=14.0; SPR=17.5   # yarı genişlik, açıklık, sütun boyu, tonoz başlangıcı
R=HX
# ── sütun
shaft=mesh('govde',*lathe([(.56,1.55),(.56,2),(.565,5),(.545,9),(.49,12.35),(.49,12.5)],n=144,flute=.05),MARBLE)
base=mesh('kaide',*lathe([(.0,1.0)]+[(.80,1.0),(.80,1.12)]+torus_prof(.72,1.22,.2)+[(.64,1.33),(.62,1.38)]+torus_prof(.62,1.45,.13)+[(.58,1.53),(.56,1.6)],n=72),GOLD)
cap=mesh('baslik',*lathe([(.49,12.4)]+torus_prof(.50,12.5,.12)+[(.48,12.6),(.50,13.0),(.56,13.4),(.72,13.75),(.80,13.85),(.80,13.9),(0,13.9)],n=72),GOLD)
def leaf(h,w,curl,lob=5): # akantus yaprağı
    nu,nv=22,15; P=np.zeros((nu,nv,3))
    for i,u in enumerate(np.linspace(0,1,nu)):
        wd=w*(.55+.75*math.sin(pi*min(1,u*.9+.08))**.8)*(1-.5*u**4)*(1+.20*abs(math.sin(u*pi*lob))-.1)
        out=.03+curl*u**2.4; z=h*(u if u<.8 else .8+.2*math.sin((u-.8)/.2*pi*.75)/1.0*.7)
        if u>.86: z-=h*.5*(u-.86)
        for j,v in enumerate(np.linspace(-1,1,nv)): P[i,j]=(out-.07*v*v+.018*math.cos(v*pi*3.5),wd*v,z)
    return grid(P)
lv=[];lf=[]
for row,(z,h,w,curl,rr,n) in enumerate(((12.58,.62,.15,.24,.47,10),(12.85,.80,.15,.30,.48,10),(13.15,.72,.12,.36,.52,8))):
    v,f=leaf(h,w,curl)
    for k in range(n):
        a=2*pi*(k+.5*(row%2))/n; M=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]); q=(v+[rr,0,z])@M.T; o=sum(len(x) for x in lv); lv.append(q); lf+= [tuple(i+o for i in t) for t in f]
leaves=mesh('yaprak',np.vstack(lv),lf,GOLD)
# köşe kıvrımları
vv=[];vf=[]
for k in range(4):
    a=pi/4+k*pi/2; t=np.linspace(0,2.4*2*pi,70); rad=.17*np.exp(-t/9.5); cen=np.array([.88,0,13.66]); P=np.zeros((70,8,3))
    for i,tt in enumerate(t):
        c=cen+np.array([-rad[i]*math.cos(tt+pi/2+.2),0,rad[i]*math.sin(tt+pi/2+.2)]); w=.034*(1-.5*i/70)
        for j in range(8): b=j/8*2*pi; P[i,j]=c+np.array([w*math.cos(b)*math.cos(tt),.055*math.sin(b),w*math.cos(b)*math.sin(tt)])
    v,f=grid(P,cv=True); M=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]); o=sum(len(x) for x in vv); vv.append(v@M.T); vf+=[tuple(i+o for i in q) for q in f]
vol=mesh('kivrim',np.vstack(vv),vf,GOLD)
CX=HX-.75
ys=[Y0+BAY*i for i in range(NB+1)]
for y in ys:
    for s in(-1,1):
        x=s*CX
        for me in (shaft,base,cap,leaves,vol): put(me,(x,y,0),0 if s<0 else pi)
        box(x-.85,x+.85,y-.85,y+.85,0,1.0,WOOD); box(x-.9,x+.9,y-.9,y+.9,.93,1.03,GOLD); box(x-.9,x+.9,y-.9,y+.9,0,.16,WOOD)
        box(x-.78,x+.78,y-.78,y+.78,13.88,14.0,GOLD)
# ── saçak (tüm boy), dendanlar
for s in(-1,1):
    sweep([(1.25,14.0),(1.25,14.35),(1.32,14.38),(1.32,14.7),(1.2,14.72)],-9,Y0+BAY*NB,s*HX,s,STONE)
    sweep([(1.2,14.72),(1.45,14.78),(1.5,14.86),(1.45,14.95),(1.3,15.0)],-9,Y0+BAY*NB,s*HX,s,GOLD)
    sweep([(1.2,15.0),(1.2,15.75)],-9,Y0+BAY*NB,s*HX,s,DAM)
    sweep([(1.2,15.72),(1.55,15.8),(1.62,16.0),(1.95,16.2),(2.0,16.34),(1.9,16.4),(0,16.42)],-9,Y0+BAY*NB,s*HX,s,GOLD)
    den=mesh('dendan',[(x,y,z) for x in(0,.18) for y in(-.07,.07) for z in(0,.18)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],GOLD,False)
    for k in range(int((BAY*NB+6)/.3)): put(den,(s*(HX-1.2)-(.18 if s>0 else 0),-9+k*.3,15.45))
# ── yan duvarlar: kemerli pencere boşluklu
WX=HX+1.1; ww,w0,w1=1.45,2.6,9.6
def wall(s,y,win):
    x=s*WX; n=24; t=np.linspace(pi,0,n); arch=[(ww*math.cos(a),w1+ww*math.sin(a)) for a in t]
    o=[(-BAY/2,0),(-BAY/2,16.5),(BAY/2,16.5),(BAY/2,0)]; inn=[(-ww,w0)]+arch+[(ww,w0)]
    if not win: put(mesh('duvar',[(x,y+a,b) for a,b in o],[(0,1,2,3)],DAM,False)); return
    V=[];F=[]
    def qd(*p): i=len(V); V.extend(p); F.append(tuple(range(i,i+len(p))))
    qd((-BAY/2,0),(-BAY/2,16.5),(-ww,16.5),(-ww,0)); qd((ww,0),(ww,16.5),(BAY/2,16.5),(BAY/2,0)); qd((-ww,0),(-ww,w0),(ww,w0),(ww,0))
    for (a,b),(c,d) in zip(arch,arch[1:]): qd((a,b),(a,16.5),(c,16.5),(c,d))
    put(mesh('duvar',[(x,y+a,b) for a,b in V],F,DAM,False))
    # kemer silmesi ve pencere kafesi
    pts=[(-ww,w0)]+arch+[(ww,w0)]; pr=[(0,.34),(-.10,.32),(-.16,.24),(-.12,.16),(-.17,.08),(-.05,0),(.5,0)]
    P=np.zeros((len(pts),len(pr),3))
    for i,(a,b) in enumerate(pts):
        nx,nz=(a/ww,0) if b<=w1+1e-6 else (a/ww,(b-w1)/ww)
        for j,(dx,r) in enumerate(pr): P[i,j]=(x+s*dx,y+a+nx*r,b+nz*r)
    put(mesh('kemer',*grid(P),GOLD))
    for a in(-.72,0,.72): box(x+s*.38,x+s*.46,y+a-.035,y+a+.035,w0,w1+math.sqrt(max(0,ww*ww-a*a)),WOOD)
    for b in np.arange(w0,w1+1.2,1.0): hw=ww if b<=w1 else math.sqrt(max(0,ww*ww-(b-w1)**2)); box(x+s*.38,x+s*.46,y-hw,y+hw,b-.03,b+.03,WOOD)
for i in range(NB):
    y=Y0+BAY*(i+.5)
    for s in(-1,1): wall(s,y,True);
for s in(-1,1): wall(s,Y0-BAY/2,False)
for s in(-1,1): # lambri
    box(min(s*WX,s*(WX-.12)),max(s*WX,s*(WX-.12)),-9,Y0+BAY*NB,0,2.0,WOOD); sweep([(0,2.0),(.2,2.02),(.24,2.1),(.16,2.16),(0,2.18)],-9,Y0+BAY*NB,s*(WX-.1),s,GOLD)
# ── kadife perdeler: yanlara toplanmış, yere yığılan
def curtain(wt,wb,tie,top,seed,folds=9,side=1):
    r=np.random.default_rng(seed); nu,nv=230,90; P=np.zeros((nu,nv,3)); ph=r.uniform(0,6,4); am=r.uniform(.7,1.3,folds*2+4)
    for j,v in enumerate(np.linspace(0,1,nv)):
        z=top*(1-v);
        if z>tie: k=(top-z)/(top-tie); wid=wt+(wb*.62-wt)*(k**2.2); edge=0
        else: k=1-z/tie; wid=wb*(.62+.38*(1-(1-k)**2.2)); edge=0
        sq=wid/wt
        for i,u in enumerate(np.linspace(0,1,nu)):
            uu=u+.018*math.sin(u*9+ph[0]+v*2.2); a=uu*folds*2*pi; A=am[int(min(len(am)-1,uu*folds*2))]
            d=(.13+.09*(1-sq))*A*math.sin(a+.5*math.sin(v*3+ph[1]))+.035*math.sin(a*2.3+ph[2]+v*4)+.06*math.sin(u*7+v*5+ph[3])
            if z<.35: d+=(.35-z)*.5*(1+.5*math.sin(a*.5));
            P[i,j]=(d, side*(u*wid), max(.01,z))

    return mesh('perde',*grid(P),VELVET)
cA=[curtain(1.75,1.0,4.6,12.6,k,folds=8,side=1) for k in range(3)]; cB=[curtain(1.75,1.0,4.6,12.6,k+9,folds=8,side=-1) for k in range(3)]
val=[]
def swag(w,d,top,seed): # pencere üstünde ağır farbala
    nu,nv=120,46; P=np.zeros((nu,nv,3))
    for i,u in enumerate(np.linspace(-1,1,nu)):
        for j,v in enumerate(np.linspace(0,1,nv)):
            sag=(1-abs(u)**2.3); z=top-v*(.55+d*sag); fold=math.sin(v*13+2.0*u*u)*(.3+.7*v)
            P[i,j]=(.10+.20*sag*v+.055*fold,u*w,z+.03*fold)
    return mesh('farbala',*grid(P),VELVET)
sw=swag(1.72,1.5,12.85,1); tie=mesh('bag',*lathe([(.27,-.09),(.31,0),(.27,.09)],n=40),GOLD)
for i in range(NB):
    y=Y0+BAY*(i+.5)
    for s in(-1,1):
        x=s*(WX-.42)
        put(cA[i%3],(x,y-1.95,0),0,(1 if s<0 else -1,1,1)); put(cB[(i+1)%3],(x,y+1.95,0),0,(1 if s<0 else -1,1,1))
        put(sw,(s*(WX-.5),y,0),0,(1 if s<0 else -1,1,1)); box(min(s*(WX-.05),s*(WX-.62)),max(s*(WX-.05),s*(WX-.62)),y-1.95,y+1.95,12.72,12.98,GOLD)
        for d in(-1.62,1.62): put(tie,(x,y+d,4.55),0,(.95,1.05,1))
# ── kasetli beşik tonoz
CRES=14
def vault():
    L0,L1=-9,Y0+BAY*NB; nt_=9; cy=1.5; nc=int((L1-L0)/cy); V=[];F=[];G=[];GF=[]
    def pt(t,y,r): return (-(r)*math.cos(t),y,SPR-1.1+r*math.sin(t))
    rr=R+.1
    for a in range(nt_):
        for c in range(nc):
            t0,t1=pi*a/nt_,pi*(a+1)/nt_; y0,y1=L0+c*cy,L0+(c+1)*cy
            lev=[(0,0),(.11,0),(.11,.16),(.19,.16),(.19,.30),(.5,.30)]
            for (i0,d0),(i1,d1) in zip(lev,lev[1:]):
                def ring(ins,dep):
                    dt=ins*(t1-t0); dy=ins*cy; return [pt(t0+dt,y0+dy,rr+dep),pt(t1-dt,y0+dy,rr+dep),pt(t1-dt,y1-dy,rr+dep),pt(t0+dt,y1-dy,rr+dep)]
                A,B=ring(i0,d0),ring(min(i1,.499),d1); gold=(d0==.16 and d1==.16)or(d0==0 and d1==.16)
                VV,FF=(G,GF) if gold else (V,F)
                for k in range(4): o=len(VV); VV.extend([A[k],A[(k+1)%4],B[(k+1)%4],B[k]]); FF.append((o,o+1,o+2,o+3))
    put(mesh('tonoz',V,F,STONE,False)); put(mesh('tonozaltin',G,GF,GOLD,False))
    ros=mesh('gul',*lathe([(0,0),(.05,.0),(.1,.05),(.2,.03),(.25,.09),(.25,.12)],n=10),GOLD)
    for a in range(nt_):
        for c in range(nc):
            t=pi*(a+.5)/nt_; o=put(ros,pt(t,L0+(c+.5)*cy,rr+.18)); o.rotation_euler=(0,t-pi/2,0); o.scale=(1.3,1.3,-1.3)
    # kaburgalar
    for y in ys:
        t=np.linspace(0,pi,80); pr=[(-.55,0),(-.55,-.34),(-.42,-.42),(-.3,-.36),(.3,-.36),(.42,-.42),(.55,-.34),(.55,0)]; P=np.zeros((80,len(pr),3))
        for i,a in enumerate(t):
            for j,(dy,dr) in enumerate(pr): P[i,j]=pt(a,y+dy,rr+dr)
        me=mesh('kaburga',*grid(P),STONE); me.polygons.foreach_set('use_smooth',[False]*len(me.polygons)); put(me)
        for dy in(-.42,.42):
            P=np.zeros((80,8,3))
            for i,a in enumerate(t):
                for j in range(8): b=j/8*2*pi; P[i,j]=pt(a,y+dy+.06*math.cos(b),rr-.42+.06*math.sin(b))
            put(mesh('kabaltin',*grid(P,cv=True),GOLD))
vault()
for s in(-1,1): box(min(s*(HX-1),s*(HX+1.2)),max(s*(HX-1),s*(HX+1.2)),-9,Y0+BAY*NB,16.3,16.45,STONE)
# ── zemin, halı
YE=Y0+BAY*NB
put(mesh('zemin',[(-9,-10,0),(9,-10,0),(9,YE,0),(-9,YE,0)],[(0,1,2,3)],FLOOR,False))
box(-1.7,1.7,-10,YE-2,.0,.022,CARPET);
for s in(-1,1): box(min(s*1.42,s*1.52),max(s*1.42,s*1.52),-10,YE-2,.0,.026,GOLD)
# ── uç duvar: dev kemerli pencere, iki yanında boydan boya kadife
put(mesh('uc',[(-9,YE,0),(9,YE,0),(9,YE,28),(-9,YE,28)],[(0,1,2,3)],DAM,False))
big=[curtain(3.6,2.9,5.2,15.5,k+30,folds=13,side=sd) for k,sd in((0,1),(1,-1))]
o=put(big[0],(-4.6,YE-.9,0),0); o.rotation_euler=(0,0,-pi/2); o=put(big[1],(4.6,YE-.9,0),0); o.rotation_euler=(0,0,-pi/2)
n=40;t=np.linspace(pi,0,n);eR=2.6; pts=[(-eR,0)]+[(eR*math.cos(a),11+eR*math.sin(a)) for a in t]+[(eR,0)]
pr=[(0,.6),(-.2,.55),(-.3,.4),(-.22,.25),(-.34,.12),(-.1,0),(0,0)]; P=np.zeros((len(pts),len(pr),3))
for i,(a,b) in enumerate(pts):
    nx,nz=(a/eR,0) if b<=11 else (a/eR,(b-11)/eR)
    for j,(d,r) in enumerate(pr): P[i,j]=(a+nx*r,YE-.1+d,b+nz*r)
put(mesh('uckemer',*grid(P),GOLD)); put(mesh('uckapi',[(a,YE-.06,b) for a,b in pts],[tuple(range(len(pts)))],WOOD,False))
for s in(-1,1):
    for z0,z1 in((.5,3.2),(3.6,7.4),(7.8,10.6)):
        x0,x1=sorted((s*.35,s*2.2)); P=[]
        for a,b,c,d in((x0,x1,z0,z0+.09),(x0,x1,z1-.09,z1),(x0,x0+.09,z0,z1),(x1-.09,x1,z0,z1)): box(a,b,YE-.16,YE-.05,c,d,GOLD)
# ── avizeler
arm=[]
def chandelier():
    V=[];F=[]
    def add(v,f): o=sum(len(x) for x in V); V.append(np.asarray(v,float)); F.extend([tuple(i+o for i in q) for q in f])
    add(*lathe([(0,-1.0),(.05,-.98),(.16,-.85),(.07,-.68),(.12,-.6),(.3,-.38),(.2,-.1),(.08,.05),(.14,.2),(.24,.42),(.12,.7),(.05,.85),(.1,1.0),(.03,1.15),(.03,9)],n=28))
    L=[]
    for rad,z,n,ph in((1.25,-.1,12,0),(.72,.62,7,.3)):
        for k in range(n):
            a=2*pi*k/n+ph; t=np.linspace(0,1,26); P=np.zeros((26,7,3))
            for i,u in enumerate(t):
                r=.12+(rad-.12)*u; zz=z-.34*math.sin(u*pi*1.25)+.18*u**3; nr=.032*(1.25-.5*u)
                for j in range(7): b=j/7*2*pi; P[i,j]=(r*math.cos(a)-nr*math.sin(b)*math.sin(a),r*math.sin(a)+nr*math.sin(b)*math.cos(a),zz+nr*math.cos(b))
            add(*grid(P,cv=True)); ez=z-.34*math.sin(pi*1.25)+.18; c=(rad*math.cos(a),rad*math.sin(a),ez); L.append(c)
            v,f=lathe([(0,0),(.05,.0),(.10,.05),(.12,.08),(.05,.09),(.045,.14)],n=14); add(v+np.array(c),f)
    return mesh('avize',np.vstack(V),F,GOLD),L
chm,cl=chandelier()
def many(prof,L,m,name):
    v,f=lathe(prof,n=10); V=np.vstack([v+np.array(c) for c in L]); F=[tuple(i+k*len(v) for i in q) for k in range(len(L)) for q in f]; return mesh(name,V,F,m)
cw=many([(0,.1),(.028,.1),(.028,.36),(0,.36)],cl,WAX,'mumlar'); cf=many([(0,.37),(.016,.40),(.021,.44),(.012,.50),(0,.56)],cl,FLAME,'alevler')
def lamp(loc,e,r,col=(1,.56,.25)):
    l=bpy.data.lights.new('isik','POINT'); l.energy=e; l.color=col; l.shadow_soft_size=r; o=bpy.data.objects.new('isik',l); o.location=loc; C.objects.link(o)
for i in (0,2,4,6,8):
    y=Y0+BAY*i+BAY/2
    for s in(-1,1):
        loc=(s*3.9,y,9.6); z=pi*.13*i
        for me in(chm,cw,cf): put(me,loc,z,(1.05,1.05,1.05))
        lamp((loc[0],loc[1],loc[2]+1.1),700,.5)
# ── dışarıdan gelen akşam güneşi: sol pencerelerden çapraz huzme
sun=bpy.data.lights.new('gunes','SUN'); sun.energy=13; sun.color=(1,.66,.36); sun.angle=.012; so=bpy.data.objects.new('gunes',sun); so.rotation_euler=Vector((1,.52,-.72)).to_track_quat('-Z','Y').to_euler(); C.objects.link(so)
w=bpy.data.worlds.new('d'); S.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=(.50,.36,.27,1); bg.inputs[1].default_value=1.3
# ── havadaki ince toz: ışık huzmesi
if MODE!='hizli':
    v=bpy.data.materials.new('hava'); v.use_nodes=True; nt=v.node_tree; nt.nodes.clear(); out=nt.nodes.new('ShaderNodeOutputMaterial'); vs=nt.nodes.new('ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value=.0038; vs.inputs['Anisotropy'].default_value=.45; vs.inputs['Color'].default_value=(1,.86,.72,1); nt.links.new(vs.outputs[0],out.inputs['Volume'])
    o=box(-HX-1,HX+1,-9.5,YE-.02,.03,25,v,'hava')
# ── kamera: mimari çekim, dikeyler dik; ufuk alçakta, tavan yüksekte
cam=bpy.data.cameras.new('k'); co=bpy.data.objects.new('k',cam); C.objects.link(co); S.camera=co
portre=H>W
co.location=(0,-5.2 if not portre else -4.2,1.75); co.rotation_euler=(pi/2,0,0)
cam.sensor_fit='HORIZONTAL' if not portre else 'VERTICAL'; cam.lens=21 if not portre else 20; cam.shift_y=.19 if not portre else .30
cam.dof.use_dof=True; cam.dof.focus_distance=16; cam.dof.aperture_fstop=1.2
S.render.engine='CYCLES'; cy=S.cycles; cy.device='CPU'; cy.samples=SPP; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'
cy.max_bounces=7; cy.diffuse_bounces=4; cy.glossy_bounces=3; cy.volume_bounces=0; cy.sample_clamp_indirect=4; cy.caustics_reflective=False; cy.caustics_refractive=False
S.render.resolution_x=W; S.render.resolution_y=H; S.render.film_transparent=False
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=float(sys.argv[6]) if len(sys.argv)>6 else 0
S.render.image_settings.file_format='PNG'; S.render.filepath=OUT
import time; t=time.time(); bpy.ops.render.render(write_still=True); print('SÜRE',time.time()-t)
