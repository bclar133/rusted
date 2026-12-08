from PIL import Image
from pathlib import Path
import json
D=Path('dist/assets');R=Path('/workspace/scratch/b7cb794eb9b7/generated_images');im=Image.open(R/'exec-c23e8f93-623f-425b-b685-80ab7c48aa65.png')
m=json.loads((D/'manifest.js').read_text().split('window.MOSS_ASSETS=')[1].split(';\n')[0])
for name,box in {'rw_terrain':(16,130,601,458),'rw_lift':(607,243,993,430),'rw_switch':(1000,130,1536,458),'rw_bridge':(205,682,667,875),'rw_bridge_closed':(12,542,218,875),'rw_vent':(680,653,968,880),'rw_pump':(990,561,1536,880)}.items():
 a=im.crop(box);a.save(D/(name+'.webp'),'WEBP',quality=94,method=6);m['images'][name]='assets/'+name+'.webp'
a=Image.open(R/'exec-f3fe729c-fc61-413f-8df9-0fda2dcd7600.png');a.thumbnail((1600,900));a.save(D/'rw_background.webp','WEBP',quality=92);m['images']['rw_background']='assets/rw_background.webp'
(D/'manifest.js').write_text('window.MOSS_ASSETS='+json.dumps(m,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+json.dumps(json.loads((D/'level.json').read_text()),separators=(',',':'))+';')
