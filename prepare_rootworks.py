from pathlib import Path
from PIL import Image
import ast,json,numpy as np
from scipy import ndimage
ROOT=Path('/workspace/scratch/b7cb794eb9b7'); DEST=Path(__file__).parent/'dist/assets'
t=ast.parse((ROOT/'animation_review/revise_motion.py').read_text());n=next(n for n in t.body if isinstance(n,ast.FunctionDef) and n.name=='cut');exec(compile(ast.Module(body=[n],type_ignores=[]),'cut','exec'))
manifest=json.loads((DEST/'manifest.js').read_text().split('window.MOSS_ASSETS=')[1].split(';\n')[0])
def save(name,im):
 im.save(DEST/(name+'.webp'),'WEBP',quality=92,method=6);manifest['images'][name]='assets/'+name+'.webp'
def cycle(actor,action,path):
 im=Image.open(path);w,h=im.size;cells=[cut(im.crop((c*w//4,r*h//2,(c+1)*w//4,(r+1)*h//2))) for r in range(2) for c in range(4)]
 f=min(220/max(c.width for c in cells),235/max(c.height for c in cells));sheet=Image.new('RGBA',(1024,640));
 # Fixed per-cycle scale; airborne moth uses body-centre anchor rather than wingtip bounds.
 for i,c in enumerate(cells):
  sp=c.resize((round(c.width*f),round(c.height*f)),Image.Resampling.LANCZOS);sheet.alpha_composite(sp,((i%4)*256+(256-sp.width)//2,(i//4)*320+300-sp.height))
 name=actor+'_'+action;save(name,sheet);manifest['sprites'][name]={'image':name,'count':8,'cols':4,'width':256,'height':320,'pivot':[128,300],'referenceHeight':round(max(c.height for c in cells)*f)}
for actor,prefix in [('moth','107b948d'),('hauler','fbda31e7')]:
 cycle(actor,'walk',next((ROOT/'generated_images').glob('exec-'+prefix+'*.png')))
 cycle(actor,'attack',ROOT/'animation_review/enemy_attacks'/(actor+'_attack_sheet.png'))
# Extract approved isolated environment studies; retain art rather than invent flat stand-ins.
b=Image.open(ROOT/'generated_images/exec-34cf2166-9643-458b-adfc-9600edf7481e.png')
for name,box in {
 'rw_terrain':(20,167,564,456),'rw_lift':(687,177,1080,453),'rw_switch':(1138,187,1650,453),
 'rw_bridge_closed':(34,517,192,773),'rw_bridge':(201,610,555,776),
 'rw_vent':(605,617,782,777),'rw_vent_active':(809,534,1025,777),'rw_pump':(1136,556,1650,778)
}.items():save(name,cut(b.crop(box)))
(DEST/'manifest.js').write_text('window.MOSS_ASSETS='+json.dumps(manifest,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+json.dumps(json.loads((DEST/'level.json').read_text()),separators=(',',':'))+';')
print('Rootworks assets prepared')
