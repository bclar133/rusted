from pathlib import Path
from PIL import Image
import json
R=Path(__file__).parent;D=R/'dist/assets';s=(D/'manifest.js').read_text();m=json.loads(s.split('window.MOSS_ASSETS=')[1].split(';\n')[0]);rest=s.split(';\n',1)[1]
def pack(key,im,limit=1200):
 im=im.convert('RGBA');b=im.getchannel('A').point(lambda a:255 if a>15 else 0).getbbox();assert b;im=im.crop(b);im.thumbnail((limit,limit),Image.Resampling.LANCZOS);im.save(D/(key+'.webp'),'WEBP',lossless=True,method=6);m['images'][key]='assets/'+key+'.webp';print(key,im.size)
bg=Image.open(R/'art_source/flood/background.png');bg.thumbnail((1600,900));bg.save(D/'fx_background.webp','WEBP',quality=92,method=6);m['images']['fx_background']='assets/fx_background.webp'
pack('fx_terrain',Image.open(R/'art_source/flood/terrain.png'))
im=Image.open(R/'art_source/flood/props.png');w,h=im.size
for key,box in [('fx_pump',(0,0,w//2,h//2-28)),('fx_float',(w//2,0,w,h//2-28)),('fx_exit',(0,h//2-28,w//2,h)),('fx_burst',(w//2,h//2-28,w,h))]:pack(key,im.crop(box),700)
(D/'manifest.js').write_text('window.MOSS_ASSETS='+json.dumps(m,separators=(',',':'))+';\n'+rest)
