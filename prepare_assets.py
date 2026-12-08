from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
import ast,json,shutil
from rebuild_player_motion import extract_player_sprite

ROOT=Path('/workspace/scratch/b7cb794eb9b7')
DEST=Path(__file__).parent/'dist'/'assets';DEST.mkdir(parents=True,exist_ok=True)
BG=(246,242,230)
tree=ast.parse((ROOT/'animation_review'/'revise_motion.py').read_text())
node=next(n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name=='cut')
exec(compile(ast.Module(body=[node],type_ignores=[]),'<approved sprite extraction>','exec'))
manifest={'images':{},'sprites':{}}
def image(name,im):
 suffix='.webp';path=DEST/(name+suffix)
 im.save(path,'WEBP',quality=92,method=6)
 manifest['images'][name]='assets/'+path.name
def atlas(actor,action,frames):
 count=len(frames);cols=min(4,count);rows=(count+cols-1)//cols
 sheet=Image.new('RGBA',(256*cols,320*rows),(0,0,0,0))
 for i,fr in enumerate(frames):sheet.alpha_composite(fr,((i%cols)*256,(i//cols)*320))
 name=actor+'_'+action;image(name,sheet)
 bbox=frames[0].getbbox();reference_height=bbox[3]-bbox[1]
 manifest['sprites'][name]={'image':name,'count':count,'cols':cols,'width':256,'height':320,'pivot':[128,300],'referenceHeight':reference_height}
def source_cycle(actor,action,uid,rows=2):
 im=Image.open(ROOT/'generated_images'/f'exec-{uid}.png').convert('RGB');w,h=im.size
 extract=extract_player_sprite if actor=='player' else cut
 cells=[extract(im.crop((c*w//4,r*h//rows,(c+1)*w//4,(r+1)*h//rows))) for r in range(rows) for c in range(4)]
 factor=min(205/max(c.width for c in cells),235/max(c.height for c in cells))
 frames=[]
 for cell in cells:
  sp=cell.resize((round(cell.width*factor),round(cell.height*factor)),Image.Resampling.LANCZOS)
  fr=Image.new('RGBA',(256,320),(0,0,0,0));fr.alpha_composite(sp,((256-sp.width)//2,300-sp.height));frames.append(fr)
 atlas(actor,action,frames)

for actor in ['player','warden','crawler','drone']:
 for folder in sorted((ROOT/'level1_art'/'characters'/actor).iterdir()):
  frames=[Image.open(p).convert('RGBA') for p in sorted(folder.glob('[0-9][0-9].png'))]
  atlas(actor,folder.name,frames)
cycles=[
 ('player','walk','8fdf2999-3f91-4bcc-857a-c2c20b0c5057',2),
 ('player','run','23ddfb40-5db7-4a63-98c7-96fec1078661',2),
 ('player','jump','f0f1051d-74ca-4c03-b325-9187ffd03bd0',3),
 ('warden','walk','d623db7a-08be-47bc-97ff-bb7576849c1f',2),
 ('crawler','walk','6abfac85-6839-478f-a29b-ad94e9028b33',2),
 ('drone','walk','0e98418e-9e69-433d-b644-f0c5942cfc90',2),
 ('warden','attack','c0ad6d4e-56de-4666-b409-e5a852dfe7ea',2),
 ('crawler','attack','0c8ee758-7203-4c58-a95d-1e3464673619',2),
 ('drone','attack','a0d3ae67-0604-4e19-9cf0-88388b28dae0',2)]
for args in cycles:source_cycle(*args)
for p in (ROOT/'level1_art'/'environment').glob('*.png'):image(p.stem,Image.open(p))
for p in (ROOT/'level1_art'/'backgrounds').glob('*.png'):
 im=Image.open(p);im.thumbnail((1600,900),Image.Resampling.LANCZOS);image(p.stem,im)
shutil.copy(ROOT/'level_design'/'The_Waking_Yard_Layout.json',DEST/'level.json')
level=json.loads((DEST/'level.json').read_text())
(DEST/'manifest.js').write_text('window.MOSS_ASSETS='+json.dumps(manifest,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+json.dumps(level,separators=(',',':'))+';')
print('Prepared',len(manifest['images']),'approved image assets;',len(manifest['sprites']),'animation atlases.')
