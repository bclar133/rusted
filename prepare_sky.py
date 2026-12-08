from pathlib import Path
from PIL import Image
import json,shutil
src=Path('art_source/sky');out=Path('dist/assets')
names={name:name+'.png' for name in ['background','airship','props','enemies']}
def save(im,name):im.save(out/('sky_'+name+'.webp'),quality=90,method=6)
im=Image.open(src/names['background']).convert('RGB');im.thumbnail((1920,1080));save(im,'background')
a=Image.open(src/names['airship']).convert('RGBA');a=a.crop(a.getbbox());save(a,'airship')
p=Image.open(src/names['props']).convert('RGBA');w,h=p.size
# Precisely isolate the three separate illustrated objects, then trim transparent margins.
from scipy import ndimage
import numpy as np
from PIL import ImageFilter
for name,box in [('terrain',(0,0,w,425)),('bloom',(0,470,655,h)),('exit',(790,315,w,h))]:
 q=p.crop(box);a=np.array(q.getchannel('A'));labels,n=ndimage.label(a>80);sizes=np.bincount(labels.ravel());sizes[0]=0
 mask=Image.fromarray((labels==sizes.argmax()).astype('uint8')*255).filter(ImageFilter.MaxFilter(9));a[np.array(mask)==0]=0
 q.putalpha(Image.fromarray(a));q=q.crop(q.getbbox());save(q,name)
e=Image.open(src/names['enemies']).convert('RGBA');w,h=e.size
rows=[(0,315),(330,560),(575,h)]
# Fixed per-row scale and baseline retain pose differences without size pumping.
for r,(name,(y0,y1)) in enumerate(zip(['wasp','fox','sentinel'],rows)):
 cells=[]
 for c in range(4):
  q=e.crop((round(c*w/4),y0,round((c+1)*w/4),y1));alpha=q.getchannel('A');mask=alpha.point(lambda a:255 if a>65 else 0);box=mask.getbbox();q=q.crop(box);cells.append(q)
 scale=min(232/max(q.width for q in cells),268/max(q.height for q in cells))
 atlas=Image.new('RGBA',(1024,320))
 for c,q in enumerate(cells):
  q=q.resize((round(q.width*scale),round(q.height*scale)),Image.Resampling.LANCZOS)
  if r<2:q=q.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
  atlas.alpha_composite(q,(c*256+(256-q.width)//2,300-q.height))
 save(atlas,name+'_walk')
# Extend the existing manifest without changing earlier assets.
p=Path('dist/assets/manifest.js');s=p.read_text();a=s.index('=')+1;b=s.index(';\nwindow.MOSS_LEVEL')
data=json.loads(s[a:b]);
for name in ['background','airship','terrain','bloom','exit','wasp_walk','fox_walk','sentinel_walk']:data['images']['sky_'+name]='assets/sky_'+name+'.webp'
for name in ['wasp','fox','sentinel']:
 for action in ['walk','attack','damage','defeat']:data['sprites'][name+'_'+action]={'image':'sky_'+name+'_walk','count':4,'cols':4,'width':256,'height':320,'pivot':[128,300],'referenceHeight':{'wasp':211,'fox':99,'sentinel':268}[name]}
p.write_text(s[:a]+json.dumps(data,separators=(',',':'))+s[b:])
print('Sky assets prepared')
