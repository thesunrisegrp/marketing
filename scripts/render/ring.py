import numpy as np, math, sys, os
import mitsuba as mi
mi.set_variant(os.environ.get('VARIANT','llvm_ad_rgb'))
from PIL import Image, ImageFilter
sys.path.insert(0,'/tmp/r2')
import stones as S
T=mi.ScalarTransform4f

METALS={'yellow':(1.0,0.79,0.42),'rose':(1.0,0.76,0.68),'white':(0.93,0.93,0.94),'platinum':(0.85,0.86,0.88),'black':(0.16,0.16,0.18)}

def band_mesh(R=1.0, w=0.20, t=0.11, taper=0.0, n=160, m=24, path='/tmp/r2/band.obj'):
    """Sweep a rounded (D-shape comfort) profile around a circle in the XZ... ring axis = Y (finger along Y)."""
    V=[];F=[]
    for i in range(n):
        a=2*math.pi*i/n
        # thickness & width taper: thinner at bottom (a=pi/2 is top if we map angle so top = +z)
        top=0.5*(1+math.cos(a))  # 1 at a=0 (top)
        ww=w*(1-taper*(1-top)); tt=t*(1-0.3*taper*(1-top))
        cx,cz=math.sin(a),math.cos(a)
        for j in range(m):
            b=2*math.pi*j/m
            # superellipse profile: radial (outward) and along Y
            pr=np.sign(math.cos(b))*abs(math.cos(b))**0.5*tt/2
            py=np.sign(math.sin(b))*abs(math.sin(b))**0.5*ww/2
            r=R+tt/2+pr
            V.append((r*cx,py,r*cz))
    for i in range(n):
        for j in range(m):
            a=i*m+j; b=((i+1)%n)*m+j; c=((i+1)%n)*m+(j+1)%m; d=i*m+(j+1)%m
            F.append((a,b,c)); F.append((a,c,d))
    S.write_obj(np.array(V),np.array(F),path)
    return path

def stone_obj(shape):
    V,F=S.build(shape); p='/tmp/r2/st_%s.obj'%shape; S.write_obj(V,F,p); return p

def look(origin,target):
    return T().look_at(origin=origin,target=target,up=[0,0,1])

def stone_xf(pos,size,tilt_axis=None,tilt=0,rotz=0):
    # stone mesh: table at +z, width ~2 (radius 1). Scale to size(radius)
    x=T().translate(pos)
    if tilt_axis is not None and tilt: x=x@T().rotate(tilt_axis,tilt)
    x=x@T().rotate([0,0,1],rotz)@T().scale(size)
    return x

def ring_scene(style, metal, shape='round', spp=128, res=640, view='hero', ior=2.417):
    col=METALS[metal]
    mbsdf={'type':'roughconductor','material':'none','alpha':0.04,
           'specular_reflectance':{'type':'rgb','value':col}}
    dia={'type':'dielectric','int_ior':ior}
    sc={'type':'scene','integrator':{'type':'path','max_depth':16,'hide_emitters':True},
        'env':{'type':'envmap','filename':'/tmp/r2/env_ring.exr','to_world':T().rotate([1,0,0],90)}}
    R=1.0
    band_kind={'eternity':'thin','pave':'thin','plain':'plain'}.get(style,'eng')
    if band_kind=='plain':
        bp=band_mesh(R,w=0.30,t=0.13,taper=0,path='/tmp/r2/b_plain.obj')
    elif band_kind=='thin':
        bp=band_mesh(R,w=0.20,t=0.12,taper=0,path='/tmp/r2/b_thin.obj')
    else:
        bp=band_mesh(R,w=0.16,t=0.11,taper=0.25 if style!='pave-eng' else 0,path='/tmp/r2/b_eng.obj')
    sc['band']={'type':'obj','filename':bp,'bsdf':mbsdf}
    top=R+0.11
    small=stone_obj('round')
    k=[0]
    def add(name,d): sc[name+str(k[0])]=d; k[0]+=1
    def melee(pos,size,normal):
        # orient table along normal
        n=np.array(normal,float); n/=np.linalg.norm(n); z=np.array([0,0,1.0])
        ax=np.cross(z,n); ang=math.degrees(math.acos(np.clip(np.dot(z,n),-1,1)))
        x=T().translate(list(pos))
        if np.linalg.norm(ax)>1e-6: x=x@T().rotate(list(ax/np.linalg.norm(ax)),ang)
        x=x@T().scale(size)
        add('m',{'type':'obj','filename':small,'face_normals':True,'bsdf':dia,'to_world':x})
    def prong(p0,p1,r=0.022):
        add('p',{'type':'cylinder','p0':list(p0),'p1':list(p1),'radius':r,'bsdf':mbsdf})
        add('p',{'type':'sphere','center':list(p1),'radius':r*1.15,'bsdf':mbsdf})
    def band_stones(span_deg, size=0.045, rows=1):
        n=int(span_deg/360*2*math.pi*(R+0.12)/(size*2.15))
        for i in range(n):
            a=math.radians(-span_deg/2+span_deg*(i+0.5)/n)
            r=R+0.12+0.005
            pos=(r*math.sin(a),0,r*math.cos(a)); normal=(math.sin(a),0,math.cos(a))
            melee(pos,size,normal)
    if band_kind in ('eng',) or style=='pave-eng':
        stsize=0.40
        sz=top+0.36  # girdle height
        sp=stone_obj(shape)
        sc['stone']={'type':'obj','filename':sp,'face_normals':True,'bsdf':dia,'to_world':stone_xf([0,0,sz],stsize,rotz=90 if shape in('oval','emerald','pear','marquise','radiant') else 0)}
        # prongs: 4 (6 for round)
        npr=6 if shape=='round' else 4
        out=S.outlines[shape]
        for i in range(npr):
            u=(i+0.5)/npr if npr==4 else i/npr
            p=S.resample(out,240)[int(u*240)%240]
            if shape in('oval','emerald','pear','marquise','radiant'): p=np.array([-p[1],p[0]])
            px,py=p*stsize*1.02
            prong([px*0.55,py*0.55,top-0.02],[px,py,sz+0.07])
        # basket ring under stone
        add('g',{'type':'obj','filename':band_mesh(stsize*0.55,w=0.03,t=0.03,path='/tmp/r2/basket.obj'),'bsdf':mbsdf,
                 'to_world':T().translate([0,0,sz-0.12])@T().rotate([1,0,0],90)})
        if style=='halo' or style=='hidden-halo':
            hr=stsize*(1.20 if style=='halo' else 0.85); hz=sz+(0.0 if style=='halo' else -0.09)
            nh=18 if style=='halo' else 16
            add('h',{'type':'obj','filename':band_mesh(hr,w=0.05,t=0.05,path='/tmp/r2/halo_%s.obj'%style),'bsdf':mbsdf,
                     'to_world':T().translate([0,0,hz-0.03])@T().rotate([1,0,0],90)})
            for i in range(nh):
                a=2*math.pi*i/nh
                if style=='halo': melee((hr*math.cos(a),hr*math.sin(a),hz+0.01),0.045,(0,0,1))
                else: melee((hr*1.06*math.cos(a),hr*1.06*math.sin(a),hz),0.04,(math.cos(a),math.sin(a),0.3))
        if style=='three-stone':
            for sgn in (-1,1):
                a=math.radians(sgn*24); r=top+0.16
                pos=(r*math.sin(a),0,r*math.cos(a)); 
                sc['side%d'%sgn]={'type':'obj','filename':sp,'face_normals':True,'bsdf':dia,
                    'to_world':stone_xf(list(pos),0.17,[0,1,0],math.degrees(a))}
                for j in range(4):
                    b=math.pi/4+j*math.pi/2
                    off=np.array([0.17*math.cos(b),0.17*math.sin(b),0])
                    # rotate offset by tilt about y
                    ox=off[0]*math.cos(a); oz=-off[0]*math.sin(a)
                    tip=np.array(pos)+np.array([ox,off[1],oz])+np.array([math.sin(a),0,math.cos(a)])*0.05
                    base=np.array(pos)*0.93+np.array([ox*0.5,off[1]*0.5,oz*0.5])
                    prong(base,tip,0.016)
        if style in('pave','pave-eng','halo') and band_kind=='eng':
            band_stones(150,0.040)
    elif style=='pave':
        band_stones(170,0.05)
    elif style=='eternity':
        band_stones(359,0.055)
    # camera
    if view=='hero':
        cam=look([4.6,-4.4,3.8],[0,0,0.42])
    sc['sensor']={'type':'perspective','fov':27,'to_world':cam,
        'film':{'type':'hdrfilm','width':res,'height':res,'pixel_format':'rgba','rfilter':{'type':'gaussian'}},
        'sampler':{'type':'independent','sample_count':spp}}
    return sc

def make_env(path,w=1024,h=512):
    rng=np.random.default_rng(11)
    yy,xx=np.mgrid[0:h,0:w]
    img=np.zeros((h,w,3),np.float32)+0.9
    img+=(np.clip((h*0.5-yy)/(h*0.5),0,1)**1.5)[...,None]*1.2
    img[int(h*0.55):]*=0.6
    for k in range(7):
        cx=rng.integers(0,w); cy=rng.integers(int(h*0.08),int(h*0.5)); bw=rng.integers(40,110); bh=rng.integers(20,70)
        img[max(cy-bh,0):cy+bh,max(cx-bw,0):cx+bw]=rng.uniform(4,10)
    for k in range(50):
        cx=rng.integers(0,w); cy=rng.integers(int(h*0.02),int(h*0.45)); r=int(rng.integers(2,5))
        img[max(cy-r,0):cy+r,max(cx-r,0):cx+r]=rng.uniform(20,50)
    for k in range(7):
        cx=rng.integers(0,w); cy=rng.integers(int(h*0.15),int(h*0.6)); bw=rng.integers(30,90)
        img[max(cy-50,0):cy+50,max(cx-bw,0):cx+bw]=0.03
    mi.Bitmap(img).write(path)

BG=(247,244,239)
def finish(a,out,size=900):
    rgb=a[...,:3]; al=np.clip(a[...,3],0,1)
    rgb=rgb*0.95/(1+rgb*0.22); rgb=np.clip(rgb,0,1)**(1/2.2); rgb=np.clip((rgb-0.5)*1.08+0.5,0,1)
    h,w=al.shape
    fg=Image.fromarray((np.dstack([rgb,al[...,None]])*255).astype(np.uint8),'RGBA')
    # soft contact shadow from alpha, squashed under the object
    bbox=fg.getbbox()
    canvas=Image.new('RGBA',(w,h),BG+(255,))
    if bbox:
        x0,y0,x1,y1=bbox
        m=fg.split()[3].crop(bbox)
        sh=m.resize((x1-x0,max(6,(y1-y0)//7)))
        shadow=Image.new('L',(w,h),0); shadow.paste(sh,(x0,y1-int(sh.size[1]*1.1)))
        shadow=shadow.filter(ImageFilter.GaussianBlur(w/60)).point(lambda v:int(v*0.22))
        dark=Image.new('RGBA',(w,h),(90,80,70,255))
        canvas=Image.composite(dark,canvas,shadow)
    canvas.alpha_composite(fg)
    im=canvas.convert('RGB')
    # frame: centre content in 4:5 tile
    if bbox:
        cx=(x0+x1)/2; cy=(y0+y1)/2; s=max(x1-x0,(y1-y0)*0.8)*1.26
        W=s; H=s*1.25
        big=Image.new('RGB',(int(w*3),int(h*3)),BG); big.paste(im,(w,h))
        im=big.crop((int(w+cx-W/2),int(h+cy-H/2+H*0.03),int(w+cx+W/2),int(h+cy+H/2+H*0.03)))
    im=im.resize((size,int(size*1.25)),Image.LANCZOS)
    im.save(out,'WEBP',quality=86,method=6)

def render(style,metal,shape,out,spp,res):
    chans=[];alpha=None
    for k,d in enumerate((-0.025,0.0,0.032)):
        im=np.array(mi.render(mi.load_dict(ring_scene(style,metal,shape,spp,res,ior=2.417+d))))
        chans.append(im[...,k]); alpha=im[...,3]
    finish(np.dstack(chans+[alpha]),out)

if __name__=='__main__':
    if not os.path.exists('/tmp/r2/env_ring.exr'): make_env('/tmp/r2/env_ring.exr')
    os.makedirs('/tmp/r2/rings',exist_ok=True)
    spp=int(os.environ.get('SPP','64')); res=int(os.environ.get('RES','500'))
    for spec in sys.argv[1:]:
        style,metal,shape=spec.split(':')
        if os.path.exists('/tmp/r2/rings/%s-%s-%s.webp'%(style,metal,shape)): continue
        render(style,metal,shape,'/tmp/r2/rings/%s-%s-%s.webp'%(style,metal,shape),spp,res)
        print('done',spec,flush=True)
