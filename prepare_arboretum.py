from pathlib import Path
from PIL import Image,ImageFilter
from scipy import ndimage
import numpy as np,json
src=Path('art_source/arboretum');out=Path('dist/assets')
def save(im,name):im.save(out/('arb_'+name+'.webp'),quality=90,method=6)
def trim(im):
 a=np.array(im.getchannel('A'));labels,n=ndimage.label(a>72);sizes=np.bincount(labels.ravel());sizes[0]=0
 mask=Image.fromarray((labels==sizes.argmax()).astype('uint8')*255).filter(ImageFilter.MaxFilter(9));a[np.array(mask)==0]=0
 im.putalpha(Image.fromarray(a));return im.crop(im.getbbox())
bg=Image.open(src/'background.png').convert('RGB');bg.thumbnail((1920,1080));save(bg,'background')
p=Image.open(src/'clockparts.png').convert('RGBA');w,h=p.size
for name,box in [('ring',(0,0,w//2,int(h*.54))),('gear',(w//2,0,w,int(h*.53))),('petal',(0,int(h*.54),w//2,h)),('seed',(w//2,int(h*.53),w,h))]:save(trim(p.crop(box)),name)
p=Image.open(src/'platforms.png').convert('RGBA');w,h=p.size
props={}
for name,box in [('terrain',(0,0,w,int(h*.45))),('carriage',(0,int(h*.47),int(w*.60),h)),('switch',(int(w*.62),int(h*.46),w,h))]:
 q=trim(p.crop(box));save(q,name)
 if name in ['terrain','carriage']:
  a=np.array(q.getchannel('A'));rows=(a>100).sum(axis=1);start=190 if name=='carriage' else int(np.where(rows>q.width*.82)[0][0]);props[name]={'width':q.width,'height':q.height,'deckY':start};print(name,props[name])
e=Image.open(src/'keeper.png').convert('RGBA');w,h=e.size;cells=[]
for row in range(2):
 for col in range(4):cells.append(trim(e.crop((round(col*w/4),round(row*h/2),round((col+1)*w/4),round((row+1)*h/2)))))
scale=min(236/max(q.width for q in cells),274/max(q.height for q in cells));ref=max(q.height for q in cells[:4])*scale
for row,name in enumerate(['walk','attack']):
 sheet=Image.new('RGBA',(1024,320))
 for col,q in enumerate(cells[row*4:row*4+4]):
  q=q.resize((round(q.width*scale),round(q.height*scale)),Image.Resampling.LANCZOS);sheet.alpha_composite(q,(col*256+(256-q.width)//2,300-q.height))
 save(sheet,'keeper_'+name)
p=Path('dist/assets/manifest.js');s=p.read_text();a=s.index('=')+1;b=s.index(';\nwindow.MOSS_LEVEL');d=json.loads(s[a:b]);
for name in ['background','ring','gear','petal','seed','terrain','carriage','switch','keeper_walk','keeper_attack']:d['images']['arb_'+name]='assets/arb_'+name+'.webp'
for action in ['walk','attack','damage','defeat']:d['sprites']['keeper_'+action]={'image':'arb_keeper_'+('attack' if action!='walk' else 'walk'),'count':4,'cols':4,'width':256,'height':320,'pivot':[128,300],'referenceHeight':round(ref)}
d['arboretum']=props;p.write_text(s[:a]+json.dumps(d,separators=(',',':'))+s[b:]);print('keeper reference height',ref)
