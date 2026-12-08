"""Pack generated item sprites, retaining native alpha without colour-key removal."""
from pathlib import Path
from PIL import Image
import json
D=Path(__file__).parent/'dist/assets';R=Path(__file__).parent/'art_source/items'
SPECS={'power_seed':('ac5e161b-f1e5-41e8-a3de-3ed3fda8d114',256),'checkpoint_beacon':('d67165e3-5bde-47ad-9155-8ee50ae7a895',512),'memory_capsule':('0205721b-cfbb-4da8-b410-c0fd5b122b5c',256)}
source=(D/'manifest.js').read_text();m=json.loads(source.split('window.MOSS_ASSETS=')[1].split(';\n')[0]);remainder=source.split(';\n',1)[1]
for key,(uid,size) in SPECS.items():
 im=Image.open(R/f'{key}.png').convert('RGBA');alpha=im.getchannel('A');assert alpha.getextrema()[0]==0
 # Crop on visible alpha; preserve native transparency inside the beacon's arch.
 bbox=alpha.point(lambda a:255 if a>12 else 0).getbbox();assert bbox
 im=im.crop(bbox);im.thumbnail((size,size),Image.Resampling.LANCZOS)
 name=key+'_v3.webp';im.save(D/name,'WEBP',lossless=True,method=6);m['images'][key]='assets/'+name
 print(key,im.size,'transparent sprite packed')
(D/'manifest.js').write_text('window.MOSS_ASSETS='+json.dumps(m,separators=(',',':'))+';\n'+remainder)
