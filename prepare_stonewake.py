"""Package the approved Stonewake Quarry illustration and animation sources."""
from pathlib import Path
from PIL import Image
import json
R=Path(__file__).resolve().parent;P=R.parent/'stonewake-preview';S=R/'art_source/stonewake';O=R/'dist/assets';S.mkdir(parents=True,exist_ok=True)
def save(im,n):
 im.save(S/(n+'.webp'),quality=90,method=6);im.save(O/('sw_'+n+'.webp'),quality=90,method=6)
plate=Image.open(P/'plates.png').convert('RGBA')
save(plate.crop((0,0,1536,512)),'background');save(plate.crop((0,512,1536,1024)),'summit')
for n in ['platform','boulder','gate-leaf','flywheel']:save(Image.open(P/(n+'.png')).convert('RGBA'),n.replace('-','_'))
save(Image.open(P/'cairnkeeper-aligned-sheet.png').convert('RGBA'),'goat')
save(Image.open(P/'drill-atlas.png').convert('RGBA'),'drill')
# A strip of the approved stone steps supplies tread and riser material.
save(plate.crop((570,816,1090,856)),'stone')
p=O/'manifest.js';a,b=p.read_text().split(';\nwindow.MOSS_LEVEL=',1);d=json.loads(a.removeprefix('window.MOSS_ASSETS='))
for n in ['background','summit','platform','boulder','gate_leaf','flywheel','goat','drill','stone']:d['images']['sw_'+n]='assets/sw_'+n+'.webp'
d['stonewake']={'platformDeck':39,'goatPivot':[260,455],'goatCell':[384,512],'drillCell':[384,256]}
p.write_text('window.MOSS_ASSETS='+json.dumps(d,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+b)
print('Packed approved quarry, goat, drill, gate, boulders and stone textures.')

# Preserve the later foreground/rigid-rotor corrections when repacking older preview inputs.
if (S/'rotor.webp').exists() and (S/'sanctuary.webp').exists():
 import subprocess,sys
 subprocess.run([sys.executable,str(R/'prepare_stonewake_fixes.py')],check=True)
