from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np,json
from scipy import ndimage
src=Path('art_source/yard_turbine');out=Path('dist/assets')
def save(im,name):im.save(out/('yard_'+name+'.webp'),quality=92,method=6)
housing=Image.open(src/'housing-v2.png').convert('RGBA');save(housing,'housing_v2')
# Keep the original right-projecting stepped bearing in front of the spinning blade plane.
from PIL import ImageDraw
hub=Image.new('L',housing.size,0)
outline=[(556,365),(584,370),(609,384),(629,407),(647,438),(655,464),(674,472),(686,485),(695,505),(698,530),(694,552),(684,568),(668,577),(650,581),(642,606),(624,632),(602,649),(579,657),(553,658),(526,650),(502,635),(480,613),(463,583),(451,550),(446,517),(447,481),(454,449),(467,421),(484,397),(506,379),(531,368)]
ImageDraw.Draw(hub).polygon(outline,fill=255)
hub=np.array(hub.filter(ImageFilter.GaussianBlur(.6)))
a=np.array(housing);yy,xx=np.indices(a.shape[:2]);angle=-.04;dx=xx-549;dy=yy-510
u=(dx*np.cos(angle)+dy*np.sin(angle))/224;v=(-dx*np.sin(angle)+dy*np.cos(angle))/312
inside=u*u+v*v<1.018**2
# Do not infer the frame from metal colours: that leaves opaque patches and dark seams.
keep=np.ones(a.shape[:2],dtype=np.float32);keep[inside]=hub[inside]/255
foliage=(a[:,:,1]>a[:,:,0]*1.03)&(a[:,:,1]>a[:,:,2]*1.6)&(a[:,:,0]>a[:,:,2]*1.35)&(a[:,:,1]>105)&(xx<470)&(yy>560)
keep[foliage]=1
a[:,:,3]=(a[:,:,3]*keep).astype('uint8');save(Image.fromarray(a),'frame_v2')
rotor=Image.open(src/'rotor.png').convert('RGBA').crop((52,65,1192,1205));rotor.thumbnail((1024,1024),Image.Resampling.LANCZOS);save(rotor,'rotor')
anchors=[]
vines=Image.open(src/'vines.png').convert('RGBA');w,h=vines.size
for i in range(3):
 im=vines.crop((round(i*w/3),0,round((i+1)*w/3),h));a=np.array(im.getchannel('A'));labels,n=ndimage.label(a>64);sizes=np.bincount(labels.ravel());sizes[0]=0
 mask=Image.fromarray((labels==sizes.argmax()).astype('uint8')*255).filter(ImageFilter.MaxFilter(7));a[np.array(mask)==0]=0;im.putalpha(Image.fromarray(a));im=im.crop(im.getbbox());im.thumbnail((256,320),Image.Resampling.LANCZOS);save(im,'vine'+str(i));aa=np.array(im.getchannel('A'));ys,xs=np.where(aa[:12]>64);anchors.append({'rootX':float(xs.mean()/im.width) if len(xs) else .5});print('vine',i,im.size)
p=Path('dist/assets/manifest.js');s=p.read_text();start=s.index('=')+1;end=s.index(';\nwindow.MOSS_LEVEL');d=json.loads(s[start:end]);
for name in ['rotor','vine0','vine1','vine2']:d['images']['yard_'+name]='assets/yard_'+name+'.webp'
d['images']['yard_housing']='assets/yard_housing_v2.webp'
d['images']['yard_frame']='assets/yard_frame_v2.webp'
d['yardVines']=anchors
d['yardTurbine']={'center':[549,510],'radii':[224,312],'angle':-.04,'hubTip':[674,526]};p.write_text(s[:start]+json.dumps(d,separators=(',',':'))+s[end:])
