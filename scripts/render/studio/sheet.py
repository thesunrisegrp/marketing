"""Quick contact sheet: python3 sheet.py out.png kind:shape[:colour] ..."""
import sys, os, time, traceback
sys.path.insert(0,'/tmp/studio')
import shoot as S, bench as B, numpy as np
from PIL import Image, ImageDraw
import views
W,H=int(os.environ.get('W','320')),int(os.environ.get('H','400')); SPP=int(os.environ.get('SPP','40')); COLS=int(os.environ.get('COLS','6')); METAL=os.environ.get('METAL','yellow')
out=sys.argv[1]; ims=[]
for spec in sys.argv[2:]:
    parts=spec.split(':'); kind,shape=parts[:2]; col=parts[2] if len(parts)>2 else None
    t=time.time()
    try:
        im=views.picture(kind,shape,col,(W,H),SPP,[METAL])[METAL]
    except Exception as e:
        traceback.print_exc(); im=Image.new('RGB',(W,H),(255,200,200))
    ImageDraw.Draw(im).text((5,3),spec,fill=(150,30,30)); ims.append(np.asarray(im))
    print(spec, round(time.time()-t,1), flush=True)
while len(ims)%COLS: ims.append(np.full((H,W,3),255,np.uint8))
Image.fromarray(np.vstack([np.hstack(ims[i:i+COLS]) for i in range(0,len(ims),COLS)])).save(out)
