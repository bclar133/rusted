from pathlib import Path
from PIL import Image,ImageFilter
import numpy as np,json
from scipy import ndimage
src=Path('art_source/yard_turbine');out=Path('dist/assets')
def save(im,name):im.save(out/('yard_'+name+'.webp'),quality=92,method=6)
housing=Image.open(src/'housing.png').convert('RGBA');save(housing,'housing')
# Preserve the fixed rim and foreground greenery over the moving rotor.
a=np.array(housing);yy,xx=np.indices(a.shape[:2]);angle=-.04;dx=xx-535;dy=yy-500
u=(dx*np.cos(angle)+dy*np.sin(angle))/222;v=(-dx*np.sin(angle)+dy*np.cos(angle))/311
inside=u*u+v*v<1.025**2
foliage=(a[:,:,1]>a[:,:,0]*1.03)&(a[:,:,1]>a[:,:,2]*1.08)&(a[:,:,1]>85)
a[inside&~foliage,3]=0;save(Image.fromarray(a),'frame')
rotor=Image.open(src/'rotor.png').convert('RGBA').crop((52,65,1192,1205));rotor.thumbnail((1024,1024),Image.Resampling.LANCZOS);save(rotor,'rotor')
anchors=[]
vines=Image.open(src/'vines.png').convert('RGBA');w,h=vines.size
for i in range(3):
 im=vines.crop((round(i*w/3),0,round((i+1)*w/3),h));a=np.array(im.getchannel('A'));labels,n=ndimage.label(a>64);sizes=np.bincount(labels.ravel());sizes[0]=0
 mask=Image.fromarray((labels==sizes.argmax()).astype('uint8')*255).filter(ImageFilter.MaxFilter(7));a[np.array(mask)==0]=0;im.putalpha(Image.fromarray(a));im=im.crop(im.getbbox());im.thumbnail((256,320),Image.Resampling.LANCZOS);save(im,'vine'+str(i));aa=np.array(im.getchannel('A'));ys,xs=np.where(aa[:12]>64);anchors.append({'rootX':float(xs.mean()/im.width) if len(xs) else .5});print('vine',i,im.size)
p=Path('dist/assets/manifest.js');s=p.read_text();start=s.index('=')+1;end=s.index(';\nwindow.MOSS_LEVEL');d=json.loads(s[start:end]);
for name in ['housing','frame','rotor','vine0','vine1','vine2']:d['images']['yard_'+name]='assets/yard_'+name+'.webp'
d['yardVines']=anchors
d['yardTurbine']={'center':[535,500],'radii':[222,311],'angle':-.04};p.write_text(s[:start]+json.dumps(d,separators=(',',':'))+s[end:])
