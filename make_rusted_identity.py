from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools import subset
import random,shutil

ROOT=Path(__file__).parent
assets=ROOT/'dist'/'assets'
source=Path('/usr/share/fonts/truetype/open-sans/OpenSans-CondBold.ttf')
font=TTFont(source);glyphs=font.getGlyphSet();cmap=font.getBestCmap();units=font['head'].unitsPerEm
scale=205/units;x=17;paths=[]
for letter in 'RUSTED':
 name=cmap[ord(letter)];pen=SVGPathPen(glyphs)
 glyphs[name].draw(TransformPen(pen,(scale,0,0,-scale,x,171)))
 paths.append(pen.getCommands());x+=font['hmtx'][name][0]*scale+11
width=round(x+5);height=200
random.seed(481)
chips=[]
for i in range(590):
 cx=random.uniform(10,width-10);cy=random.uniform(18,177)
 rx=random.uniform(.35,1.7);ry=random.uniform(.35,1.15)
 chips.append(f'<ellipse cx="{cx:.2f}" cy="{cy:.2f}" rx="{rx:.2f}" ry="{ry:.2f}" fill="black"/>')
for i in range(47):
 cx=random.uniform(12,width-18);cy=random.uniform(24,174);length=random.uniform(3,11)
 chips.append(f'<path d="M{cx:.2f} {cy:.2f}l{length:.2f} -0.6" stroke="black" stroke-width="{random.uniform(.5,1.1):.2f}"/>')
body=''.join(f'<path d="{p}"/>' for p in paths)
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" role="img" aria-labelledby="title">
<title id="title">Rusted</title>
<defs>
 <linearGradient id="rust" x1="0" y1="0" x2="0.12" y2="1"><stop offset="0" stop-color="#e4bd87"/><stop offset=".30" stop-color="#d49b60"/><stop offset=".56" stop-color="#ac633b"/><stop offset=".78" stop-color="#c38c55"/><stop offset="1" stop-color="#77442f"/></linearGradient>
 <mask id="wear" maskUnits="userSpaceOnUse" x="0" y="0" width="{width}" height="{height}"><rect width="{width}" height="{height}" fill="white"/>{''.join(chips)}</mask>
</defs>
<g fill="#122d27" stroke="#122d27" stroke-width="5" stroke-linejoin="bevel" transform="translate(1 3)">{body}</g>
<g fill="url(#rust)" stroke="#e0b77e" stroke-width=".65" stroke-linejoin="bevel" mask="url(#wear)">{body}</g>
</svg>'''
(assets/'rusted-wordmark.svg').write_text(svg)
options=subset.Options();sub=subset.Subsetter(options=options);sub.populate(unicodes=range(32,127));sub.subset(font);font.flavor='woff';font.save(assets/'yard-condensed.woff')
shutil.copy('/usr/share/doc/fonts-open-sans/copyright',assets/'yard-type-license.txt')
print('Created outlined, distressed RUSTED wordmark and locally hosted condensed UI font.')
