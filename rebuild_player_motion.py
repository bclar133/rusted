"""Repack original player artwork without mistaking pale ceramic for background."""
from pathlib import Path
from PIL import Image
import numpy as np
from scipy import ndimage
import json
ROOT=Path(__file__).parent

def extract_player_sprite(cell):
    a=np.asarray(cell.convert('RGB'))
    # Original paper is near-white (run border: 250..254,238..244,221..229).
    # The previous broad cream threshold also admitted the ceramic forehead.
    # Flood only paper connected to the cell boundary, preserving enclosed detail.
    paper=(a[:,:,0]>241)&(a[:,:,1]>226)&(a[:,:,2]>207)
    border=np.zeros(paper.shape,bool)
    border[0]=paper[0];border[-1]=paper[-1];border[:,0]=paper[:,0];border[:,-1]=paper[:,-1]
    mask=~ndimage.binary_propagation(border,mask=paper)
    labels,n=ndimage.label(mask);sizes=np.bincount(labels.ravel());sizes[0]=0
    mask=np.isin(labels,np.flatnonzero(sizes>max(30,sizes.max()*.002)))
    sprite=Image.fromarray(np.dstack((a,mask.astype('uint8')*255)))
    return sprite.crop(sprite.getbbox())

def rebuild():
    path=ROOT/'dist/assets/manifest.js';source=path.read_text()
    manifest=json.loads(source.split('window.MOSS_ASSETS=')[1].split(';\n')[0])
    remainder=source.split(';\n',1)[1]
    previews=[]
    for action,rows in [('run',2),('walk',2),('jump',3)]:
        im=Image.open(ROOT/'art_source/player'/f'{action}.png');w,h=im.size
        cells=[extract_player_sprite(im.crop((c*w//4,r*h//rows,(c+1)*w//4,(r+1)*h//rows))) for r in range(rows) for c in range(4)]
        factor=min(205/max(c.width for c in cells),235/max(c.height for c in cells))
        sheet=Image.new('RGBA',(1024,320*rows));frames=[]
        for i,cell in enumerate(cells):
            sprite=cell.resize((round(cell.width*factor),round(cell.height*factor)),Image.Resampling.LANCZOS)
            frame=Image.new('RGBA',(256,320));frame.alpha_composite(sprite,((256-sprite.width)//2,300-sprite.height))
            sheet.alpha_composite(frame,((i%4)*256,(i//4)*320));frames.append(frame)
        name=f'player_{action}';filename=f'{name}_v2.webp'
        sheet.save(ROOT/'dist/assets'/filename,'WEBP',lossless=True,method=6)
        manifest['images'][name]='assets/'+filename
        manifest['sprites'][name]['referenceHeight']=frames[0].getbbox()[3]-frames[0].getbbox()[1]
        # Contrast preview exposes any holes and shows both sizes through every pose.
        if action=='run':
            for frame in frames:
                bg=Image.new('RGB',(512,380),'#204638');bg.paste(frame,(0,40),frame)
                sm=frame.resize((70,87),Image.Resampling.LANCZOS);bg.paste(sm,(330,200),sm);previews.append(bg)
        print(action,len(frames),'frames rebuilt')
    path.write_text('window.MOSS_ASSETS='+json.dumps(manifest,separators=(',',':'))+';\n'+remainder)
    out=ROOT/'art_review';out.mkdir(exist_ok=True)
    previews[0].save(out/'player-run-fixed.gif',save_all=True,append_images=previews[1:],duration=80,loop=0)
    previews[0].save(out/'player-run-fixed.png')
if __name__=='__main__':rebuild()
