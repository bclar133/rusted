"""Repack the corrected foreground and physically rendered rigid rotor."""
from pathlib import Path
from PIL import Image
import json,shutil,hashlib
R=Path(__file__).resolve().parent;S=R/'art_source/stonewake';B=S/'rotor-build';O=R/'dist/assets'
frames=sorted(B.glob('frame-*.png'))
if len(frames)==96:
 atlas=Image.new('RGBA',(384*8,256*12));hashes=[]
 for i,p in enumerate(frames):
  im=Image.open(p).convert('RGBA');assert im.size==(512,320);bbox=im.getchannel('A').point(lambda a:255 if a>20 else 0).getbbox();assert bbox and bbox[0]>2 and bbox[1]>2 and bbox[2]<510 and bbox[3]<318
  hashes.append(hashlib.sha256(im.tobytes()).hexdigest());im=im.resize((384,240),Image.Resampling.LANCZOS);atlas.alpha_composite(im,(i%8*384,i//8*256+8))
 assert len(set(hashes))==96
 atlas.save(S/'rotor.webp',quality=90,method=6)
assert (S/'rotor.webp').exists(),'Render all 96 rigid frames before packing.'
front=Image.open(S/'sanctuary.webp').convert('RGBA');assert front.size==(1536,512);assert front.getpixel((100,100))[3]==0;assert front.getpixel((1300,180))[3]<20,'Gate aperture must be transparent.'
for name in ['sanctuary','rotor']:shutil.copyfile(S/(name+'.webp'),O/('sw_'+name+'.webp'))
p=O/'manifest.js';a,b=p.read_text().split(';\nwindow.MOSS_LEVEL=',1);d=json.loads(a.removeprefix('window.MOSS_ASSETS='))
for name in ['sw_summit','sw_drill','sw_flywheel']:d['images'].pop(name,None)
for name in ['sanctuary','rotor']:d['images']['sw_'+name]='assets/sw_'+name+'.webp'
d['stonewake']['rotor']={'count':96,'cols':8,'cell':[384,256],'pivot':[107.18391037,100.4416256],'axisDegrees':18,'secondsPerTurn':8}
p.write_text('window.MOSS_ASSETS='+json.dumps(d,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+b)
print('Verified 96 unique rigid frames, common bounds and transparent foreground; packed both corrections.')
