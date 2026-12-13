"""Package approved source layers at fixed scale; Pillow and NumPy required."""
from PIL import Image,ImageOps
import numpy as np,pathlib,json
ROOT=pathlib.Path(__file__).resolve().parent;SRC=ROOT/'art_source/stormglass';OUT=ROOT/'dist/assets'
def load(n):return Image.open(SRC/(n+'.webp')).convert('RGBA')
def save(im,n):im.save(OUT/('obs_'+n+'.webp'),quality=92,method=6)
back=load('backplate');save(back,'backplate')
body=Image.new('RGBA',(1536,1024));body.alpha_composite(load('barrel'),(-10,-21));save(body,'barrel')
lens=load('lens').crop((338,82,1198,942)).resize((640,640),Image.Resampling.LANCZOS);save(lens,'lens')
# Paint the retracting shutter leaves in their actual oblique opening, keeping the rim fixed.
box=(1090,65,1346,449);piece=np.asarray(body.crop(box)).copy();a=np.asarray(body);yy,xx=np.mgrid[box[1]:box[3],box[0]:box[2]].astype(float)
cx,cy=1211,230;rx,ry=105,146;rot=-.2;co,si=np.cos(rot),np.sin(rot);X=(co*(xx-cx)+si*(yy-cy))/rx;Y=(-si*(xx-cx)+co*(yy-cy))/ry;R=np.hypot(X,Y);TH=np.arctan2(Y,X)
atlas=Image.new('RGBA',(256*8,384*4))
for i in range(32):
 op=.82*i/31;srcR=np.maximum(0,(R-op)/(1-op));th=TH-op*.2;ux=srcR*np.cos(th)*rx;uy=srcR*np.sin(th)*ry
 sx=np.clip(np.rint(cx+co*ux-si*uy).astype(int),0,1535);sy=np.clip(np.rint(cy+si*ux+co*uy).astype(int),0,1023)
 p=np.zeros_like(piece);mask=(R>=op)&(R<.97);p[mask]=a[sy[mask],sx[mask]];p[mask,3]=255
 atlas.alpha_composite(Image.fromarray(p),(i%8*256,i//8*384))
save(atlas,'shutter')
terrain=load('terrain');bb=terrain.getchannel('A').point(lambda a:255 if a>80 else 0).getbbox();terrain=terrain.crop(bb)
# Original stone top is y=164; moss is decorative above it.
deck=164-bb[1];scale=1200/terrain.width;terrain=terrain.resize((1200,round(terrain.height*scale)),Image.Resampling.LANCZOS);save(terrain,'terrain')
raw=load('glass');glass=Image.new('RGBA',(1024,264))
for i in range(2):
 p=raw.crop((i*raw.width//2,0,(i+1)*raw.width//2,raw.height));bb=p.getchannel('A').point(lambda a:255 if a>80 else 0).getbbox();p=p.crop(bb).resize((512,264),Image.Resampling.LANCZOS);glass.alpha_composite(p,(512*i,0))
save(glass,'glass')
# All sprites use the shared renderer's 256x320 cells, foot (128,300), facing right.
meta={}
for kind in ['storm','lens']:
 raw=load(kind+'_walk');walk=Image.new('RGBA',(1024,640))
 for i in range(8):
  p=raw.crop((i%4*480,i//4*480,(i%4+1)*480,(i//4+1)*480));p=ImageOps.mirror(p).resize((240,240),Image.Resampling.LANCZOS)
  frame=Image.new('RGBA',(256,320));frame.alpha_composite(p,(8,60 if kind=='storm' else 90));walk.alpha_composite(frame,(i%4*256,i//4*320))
 save(walk,kind+'_walk')
 raw=load(kind+'_states');frames=[]
 for i in range(8):
  p=raw.crop((round(i%4*raw.width/4),round(i//4*raw.height/2),round((i%4+1)*raw.width/4),round((i//4+1)*raw.height/2)))
  p=ImageOps.mirror(p).resize((222,222),Image.Resampling.LANCZOS);frame=Image.new('RGBA',(256,320))
  foot=p.getchannel('A').point(lambda a:255 if a>80 else 0).getbbox()[3];frame.alpha_composite(p,(17,60 if kind=='storm' else 300-foot));frames.append(frame)
 for action,indices in [('attack',[0,1,2,3]),('damage',[4,5]),('defeat',[6,7])]:
  atlas=Image.new('RGBA',(256*len(indices),320))
  for j,i in enumerate(indices):atlas.alpha_composite(frames[i],(j*256,0))
  save(atlas,kind+'_'+action)
 for action,count,cols in [('walk',8,4),('attack',4,4),('damage',2,2),('defeat',2,2)]:meta[kind+'_'+action]={'image':'obs_'+kind+'_'+action,'count':count,'cols':cols,'width':256,'height':320,'pivot':[128,300],'referenceHeight':210 if kind=='storm' else 180}
s=OUT/'manifest.js';text=s.read_text();a,b=text.split(';\nwindow.MOSS_LEVEL=',1);data=json.loads(a.removeprefix('window.MOSS_ASSETS='))
for p in OUT.glob('obs_*.webp'):data['images'][p.stem]='assets/'+p.name
data['sprites'].update(meta);data['stormglass']={'terrainDeck':deck*scale,'glassDeck':48,'shutterBox':list(box),'pivot':[600,575],'lensCenter':[cx,cy],'lensRadii':[rx,ry],'lensAngle':rot}
s.write_text('window.MOSS_ASSETS='+json.dumps(data,separators=(',',':'))+';\nwindow.MOSS_LEVEL='+b)
print('Packed observatory scenery, fixed-pivot optical layers, glass panels and both enemy animation sets.')
