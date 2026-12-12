import numpy as np, math, sys, os
import mitsuba as mi
mi.set_variant(os.environ.get('VARIANT','llvm_ad_rgb'))
from PIL import Image

def resample(poly, n):
    """Resample closed polyline to n points evenly by perimeter, starting at index 0."""
    pts=np.array(poly); seg=np.roll(pts,-1,0)-pts; L=np.linalg.norm(seg,axis=1); cum=np.concatenate([[0],np.cumsum(L)])
    out=[]
    for k in range(n):
        d=cum[-1]*k/n; i=np.searchsorted(cum,d,side='right')-1; t=(d-cum[i])/L[i]; out.append(pts[i]+t*seg[i])
    return np.array(out)

def curve(f, m=720):
    return [f(2*math.pi*k/m) for k in range(m)]

def norm(poly):
    p=np.array(poly,float); c=(p.max(0)+p.min(0))/2; p=p-c; s=np.abs(p).max(); return p/s

def rounded_rect(w,h,c):  # cut-corner rect (octagon), vertices
    return [(-w+c,-h),(w-c,-h),(w,-h+c),(w,h-c),(w-c,h),(-w+c,h),(-w,h-c),(-w,-h+c)]

outlines={
 'round': norm(curve(lambda t:(math.cos(t),math.sin(t)))),
 'oval': norm(curve(lambda t:(0.72*math.cos(t),math.sin(t)))),
 'cushion': norm(curve(lambda t:(0.95*np.sign(math.cos(t))*abs(math.cos(t))**0.6,np.sign(math.sin(t))*abs(math.sin(t))**0.6))),
 'pear': norm(curve(lambda t:(0.62*math.cos(t)*(1-0.0)*(0.75+0.25*math.sin(t)) if True else 0, math.sin(t)))) ,
 'marquise': None, 'heart': None,
 'princess': norm([(-1,-1),(1,-1),(1,1),(-1,1)]),
 'radiant': norm(rounded_rect(0.74,1,0.16)),
 'emerald': norm(rounded_rect(0.7,1,0.2)),
 'asscher': norm(rounded_rect(1,1,0.3)),
}
# pear: rounded bottom, point at top
def pear(t):
    x=math.cos(t); y=math.sin(t)
    if y>0: return (0.66*x*(1-y)**0.85, 1.25*y)
    return (0.66*x, 0.9*y)
outlines['pear']=norm(curve(pear))
def marq(t):
    # lens: |x| = a*(1-y^2) style
    y=math.sin(t); x=math.cos(t)*0.5*(1-y*y)**0.5* (1) ;  return (0.5*math.cos(t)*abs(math.cos(t))**0.25, math.sin(t))
outlines['marquise']=norm(curve(lambda t:(0.48*math.cos(t)*abs(math.cos(t))**0.35, math.sin(t)*(1-0.0))))
def heart(t):
    x=16*math.sin(t)**3; y=13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t); return (x,y)
outlines['heart']=norm(curve(heart))

STEP={'emerald','asscher'}
def build(shape):
    o=outlines[shape]; c=np.zeros(2)
    if shape=='heart': c=np.array([0,-0.05])
    verts=[]; faces=[]
    def ring(n,scale,z,off=0.0,poly=None):
        base=resample(o if poly is None else poly, n*4)
        idx=[(int(round((k+off)*4))% (n*4)) for k in range(n)]
        pts=base[idx]
        start=len(verts); us=[]
        for k,p in enumerate(pts):
            q=c+scale*(p-c); verts.append((q[0],q[1],z)); us.append((k+off)/n)
        return list(range(start,start+n)), us
    def stitch(a,ua,b,ub):
        # walk both rings by param
        A=sorted(zip(ua,a)); B=sorted(zip(ub,b)); na,nb=len(A),len(B)
        i=j=0
        seq=[]
        while i<na or j<nb:
            if j>=nb or (i<na and A[i][0]<=B[j][0]): seq.append(('a',i)); i+=1
            else: seq.append(('b',j)); j+=1
        ia=ib=0
        # standard zipper
        ia=0; ib=0
        ka=[x[1] for x in A]; kb=[x[1] for x in B]
        ua2=[x[0] for x in A]; ub2=[x[0] for x in B]
        # rotate so both start near u=0
        i=j=0; steps=0
        while steps<na+nb:
            a0,a1=ka[i%na],ka[(i+1)%na]; b0,b1=kb[j%nb],kb[(j+1)%nb]
            na_u=ua2[(i+1)%na]+(1 if (i+1)>=na else 0); nb_u=ub2[(j+1)%nb]+(1 if (j+1)>=nb else 0)
            if na_u<=nb_u: faces.append((a0,a1,b0)); i+=1
            else: faces.append((a0,b1,b0)); j+=1
            steps+=1
    def cap(r,z,top):
        ci=len(verts); 
        verts.append((c[0],c[1],z))
        n=len(r)
        for k in range(n):
            f=(ci,r[k],r[(k+1)%n]) if top else (ci,r[(k+1)%n],r[k]); faces.append(f)
    if shape in STEP:
        poly=o
        def pr(s,z): 
            st=len(verts)
            for p in poly: q=c+s*(np.array(p)-c); verts.append((q[0],q[1],z))
            return list(range(st,st+len(poly)))
        rings=[pr(0.64,0.27),pr(0.80,0.19),pr(0.92,0.10),pr(1,0.02),pr(1,-0.02),pr(0.80,-0.22),pr(0.55,-0.42),pr(0.25,-0.56)]
        cap(rings[0],0.27,True)
        for r1,r2 in zip(rings,rings[1:]):
            n=len(r1)
            for k in range(n): faces.append((r1[k],r2[k],r2[(k+1)%n])); faces.append((r1[k],r2[(k+1)%n],r1[(k+1)%n]))
        cap(rings[-1],-0.62,False)
    else:
        n8=8
        t,ut=ring(8,0.56,0.32)
        s,us=ring(8,0.80,0.21,0.5)
        g1,ug1=ring(32,1.0,0.02)
        g2,ug2=ring(32,1.0,-0.02)
        p,up=ring(8,0.55,-0.42,0.5)
        cap(t,0.32,True)
        # crown: table->star ring->girdle
        stitch(t,ut,s,us); stitch(s,us,g1,ug1)
        n=32
        for k in range(n): faces.append((g1[k],g2[k],g2[(k+1)%n])); faces.append((g1[k],g2[(k+1)%n],g1[(k+1)%n]))
        stitch(g2,ug2,p,up)
        cap(p,-0.86,False)
    V=np.array(verts,float); F=np.array(faces,int)
    # orient faces outward: compare normal with (centroid-center) direction
    cen=V.mean(0)
    for i,f in enumerate(F):
        a,b,cc=V[f]; nrm=np.cross(b-a,cc-a); fc=(a+b+cc)/3
        d=fc-np.array([c[0],c[1],cen[2]])
        if np.dot(nrm,d)<0: F[i]=f[[0,2,1]]
    return V,F

def write_obj(V,F,path):
    with open(path,'w') as fh:
        for v in V: fh.write('v %f %f %f\n'%tuple(v))
        for f in F: fh.write('f %d %d %d\n'%tuple(f+1))

BRIGHT = os.environ.get('BRIGHT', '1') == '1'
ENV_PATH = '/tmp/r2/env_bright.exr' if BRIGHT else '/tmp/r2/env.exr'
OUT_DIR = '/tmp/r2/out2' if BRIGHT else '/tmp/r2/out'
GEM_DIR = '/tmp/r2/gems2' if BRIGHT else '/tmp/r2/gems'
OUT_SIZE = int(os.environ.get('OUTSZ', '800'))


def make_env_bright(path, w=2048, h=1024):
    """A white studio: bright soft walls, strip lights, small hard highlights
    and a few dark cards so the facets still read crisply."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    img = np.zeros((h, w, 3), np.float32) + float(os.environ.get('ENVBASE', '0.32'))
    img += (np.clip((h * 0.5 - yy) / (h * 0.5), 0, 1) ** 1.5)[..., None] * float(os.environ.get('ENVGRAD', '0.7'))
    rng = np.random.default_rng(7)
    for k in range(12):
        cx = int(w * (k + rng.uniform(0.2, 0.8)) / 12); bw = int(rng.uniform(10, 24))
        y0 = int(h * rng.uniform(0.04, 0.18)); y1 = int(h * rng.uniform(0.32, 0.48))
        img[y0:y1, max(cx - bw, 0):cx + bw] = rng.uniform(10, 20)
    for k in range(70):
        cx = rng.integers(0, w); cy = rng.integers(int(h * 0.02), int(h * 0.45)); r = int(rng.integers(2, 5))
        img[max(cy - r, 0):cy + r, max(cx - r, 0):cx + r] = rng.uniform(25, 60)
    for k in range(int(os.environ.get('CARDS', '9'))):
        cx = rng.integers(0, w); cy = rng.integers(int(h * 0.1), int(h * 0.48)); bw = int(rng.uniform(40, 110))
        img[max(cy - 55, 0):cy + 55, max(cx - bw, 0):cx + bw] = 0.02
    mi.Bitmap(img).write(path)


def make_env(path,w=2048,h=1024):
    if BRIGHT:
        return make_env_bright(path, w, h)
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32)
    img=np.zeros((h,w,3),np.float32)+0.10
    # soft overhead gradient (above horizon = top half after rotation)
    img+=(np.clip((h*0.5-yy)/(h*0.5),0,1)**2)[...,None]*0.6
    rng=np.random.default_rng(21)
    # long vertical strip lights around the stone
    for k in range(10):
        cx=int(w*(k+rng.uniform(0.2,0.8))/10); bw=int(rng.uniform(10,26)); y0=int(h*rng.uniform(0.04,0.18)); y1=int(h*rng.uniform(0.32,0.48))
        img[y0:y1,max(cx-bw,0):cx+bw]=rng.uniform(8,18)
    # small hard sparkles
    for k in range(60):
        cx=rng.integers(0,w); cy=rng.integers(int(h*0.02),int(h*0.45)); r=int(rng.integers(2,6))
        img[max(cy-r,0):cy+r,max(cx-r,0):cx+r]=rng.uniform(20,60)
    # black flags for contrast
    for k in range(8):
        cx=rng.integers(0,w); cy=rng.integers(int(h*0.1),int(h*0.5)); bw=int(rng.uniform(40,120))
        img[max(cy-60,0):cy+60,max(cx-bw,0):cx+bw]=0.0
    mi.Bitmap(img).write(path)

def render(shape, out, color=None, spp=256, res=640, ior=2.417):
    V,F=build(shape); objp='/tmp/r2/%s.obj'%shape; write_obj(V,F,objp)
    if color is None:
        bsdf={'type':'dielectric','int_ior':ior}
    else:
        bsdf={'type':'dielectric','int_ior':ior,'specular_transmittance':{'type':'rgb','value':color}}
    # tilt the stone toward the camera
    scene_dict=({
     'type':'scene',
     'integrator':{'type':'path','max_depth':24,'hide_emitters':True},
     'sensor':{'type':'perspective','fov':24,
        'to_world':mi.ScalarTransform4f().look_at(origin=[0,-2.3,5.7],target=[0,0,-0.05],up=[0,1,0]),
        'film':{'type':'hdrfilm','width':res,'height':res,'pixel_format':'rgba','rfilter':{'type':'gaussian'}},
        'sampler':{'type':'independent','sample_count':spp}},
     'env':{'type':'envmap','filename':ENV_PATH,'scale':1.0,
        'to_world':mi.ScalarTransform4f().rotate([1,0,0],90)},
     'stone':{'type':'obj','filename':objp,'face_normals':True,'bsdf':bsdf,
        'to_world':mi.ScalarTransform4f().rotate([0,0,1],0)},
    })
    if os.environ.get('DISP','1')=='1':
        chans=[]; alpha=None
        base=ior
        for k,d in enumerate((-0.025,0.0,0.032) if color is None else (-0.012,0,0.016)):
            bsdf2=dict(bsdf); bsdf2['int_ior']=base+d
            sd=scene_dict.copy(); sd['stone']=dict(scene_dict['stone']); sd['stone']['bsdf']=bsdf2
            im=np.array(mi.render(mi.load_dict(sd)))
            chans.append(im[...,k]); alpha=im[...,3]
        a=np.dstack(chans+[alpha])
    else:
        a=np.array(mi.render(mi.load_dict(scene_dict)))
    rgb=a[...,:3]; al=np.clip(a[...,3],0,1)
    # tonemap
    ex = float(os.environ.get('EXPO', '1.0'))
    rgb=rgb*ex/(1+rgb*ex*0.22); rgb=np.clip(rgb,0,1)**(1/2.2); rgb=np.clip((rgb-0.5)*1.12+0.5,0,1)
    out_a=np.dstack([rgb, al[...,None]]) 
    im=Image.fromarray((out_a*255).astype(np.uint8),'RGBA')
    # crop to content with margin
    bbox=im.getbbox(); 
    if bbox:
        x0,y0,x1,y1=bbox; s=max(x1-x0,y1-y0); m=int(s*0.08); cx=(x0+x1)//2; cy=(y0+y1)//2; half=s//2+m
        im=im.crop((cx-half,cy-half,cx+half,cy+half))
    im=im.resize((OUT_SIZE,OUT_SIZE),Image.LANCZOS)
    im.save(out,'WEBP',quality=88,method=6)

GEMS={
 'emerald':('emerald',(0.10,0.60,0.34),1.58),
 'blue-sapphire':('oval',(0.10,0.24,0.84),1.77),
 'pink-sapphire':('cushion',(0.96,0.45,0.62),1.77),
 'ruby':('cushion',(0.80,0.04,0.16),1.77),
 'morganite':('oval',(1.0,0.78,0.72),1.59),
 'aquamarine':('emerald',(0.62,0.88,0.95),1.58),
 'tanzanite':('cushion',(0.30,0.24,0.85),1.69),
 'amethyst':('round',(0.55,0.28,0.80),1.55),
 'yellow-sapphire':('radiant',(1.0,0.85,0.30),1.77),
}
if __name__=='__main__' and os.environ.get('GEMS'):
    os.makedirs(GEM_DIR,exist_ok=True)
    if not os.path.exists(ENV_PATH): make_env(ENV_PATH)
    for g,(shape,col,ior) in GEMS.items():
        if sys.argv[1:] and g not in sys.argv[1:]: continue
        render(shape,GEM_DIR+'/%s.webp'%g,color=col,ior=ior,spp=int(os.environ.get('SPP','64')), res=int(os.environ.get('RES','400')))
        print('done',g,flush=True)
    sys.exit()
if __name__=='__main__':
    os.makedirs(OUT_DIR,exist_ok=True)
    if not os.path.exists(ENV_PATH): make_env(ENV_PATH)
    which=sys.argv[1:] or list(outlines)
    for s in which:
        render(s,OUT_DIR+'/%s.webp'%s, spp=int(os.environ.get('SPP','64')), res=int(os.environ.get('RES','400')))
        print('done',s,flush=True)
