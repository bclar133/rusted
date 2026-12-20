"""Preserve the transparent summit foreground; the colossus now uses runtime fire."""
from pathlib import Path
from PIL import Image
import json,shutil
R=Path(__file__).resolve().parent;S=R/'art_source/stonewake';O=R/'dist/assets'
front=Image.open(S/'sanctuary.webp').convert('RGBA')
assert front.size==(1536,512)
assert front.getpixel((100,100))[3]==0
assert front.getpixel((1300,180))[3]<20,'Gate aperture must be transparent.'
shutil.copyfile(S/'sanctuary.webp',O/'sw_sanctuary.webp')
p=O/'manifest.js';a,b=p.read_text().split(';\nwindow.MOSS_LEVEL=',1);d=json.loads(a.removeprefix('window.MOSS_ASSETS='))
for name in ['sw_summit','sw_drill','sw_flywheel','sw_rotor']:d['images'].pop(name,None)
d['images']['sw_sanctuary']='assets/sw_sanctuary.webp'
for name in ['rotor','drillCell']:d['stonewake'].pop(name,None)
d['stonewake']['fireSources']=['chest grille','mouth','empty arm bearing']
p.write_text('window.MOSS_ASSETS='+json.dumps(d,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+b)
print('Verified transparent foreground; retired drill assets and enabled runtime furnace fire.')
