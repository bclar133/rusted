"""Repack the approved Magnetic Cathedral layers from versioned source WebP files."""
from pathlib import Path
import json,shutil
r=Path(__file__).resolve().parent;out=r/'dist/assets'
for p in (r/'art_source/magnetic').glob('*.webp'):shutil.copyfile(p,out/('mag_'+p.name))
p=out/'manifest.js';a,b=p.read_text().split(';\nwindow.MOSS_LEVEL=',1);d=json.loads(a.removeprefix('window.MOSS_ASSETS='))
for n in ['background','occupied','empty','pulley','base','coil','tread']:d['images']['mag_'+n]='assets/mag_'+n+'.webp'
p.write_text('window.MOSS_ASSETS='+json.dumps(d,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+b)
