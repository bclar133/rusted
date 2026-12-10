"""Package approved Rootworks artwork and its head/gaze animation. Requires Pillow/numpy."""
from PIL import Image,ImageDraw
import numpy as np, math, pathlib
ROOT=pathlib.Path(__file__).resolve().parent
source=Image.open(ROOT/'art_source/rootworks_canopy/resting-monkey-vine.png').convert('RGBA').resize((512,768),Image.Resampling.LANCZOS)
def smooth(a):a=np.clip(a,0,1);return a*a*(3-2*a)
def warp(im,mx,my):
 a=np.asarray(im).astype(np.float32)/255;a[:,:,:3]*=a[:,:,3:4]
 mx=np.clip(mx,0,im.width-1.001);my=np.clip(my,0,im.height-1.001);x=np.floor(mx).astype(int);y=np.floor(my).astype(int);fx=(mx-x)[...,None];fy=(my-y)[...,None]
 q=a[y,x]*(1-fx)*(1-fy)+a[y,x+1]*fx*(1-fy)+a[y+1,x]*(1-fx)*fy+a[y+1,x+1]*fx*fy
 q[:,:,:3]=np.divide(q[:,:,:3],np.maximum(q[:,:,3:4],1e-8));return Image.fromarray(np.clip(q*255,0,255).astype('uint8'))
def animate_head(t):
 # A local mesh moves only the head/neck; no arm, hand, leg, foot or vine point changes.
 im=source.copy();box=(140,151,248,253);patch=im.crop(box);yy,xx=np.mgrid[0:patch.height,0:patch.width].astype(float);gx=xx+box[0];gy=yy+box[1]
 # Eyes glance downward and side-to-side inside their original sockets.
 ex=xx.copy();ey=yy.copy();look=math.sin(t*math.tau/8)*.85;looky=.4+.3*math.cos(t*math.tau/8)
 for cx,cy in [(186.5,222.5),(209,207)]:
  r=np.sqrt(((gx-cx)/5.2)**2+((gy-cy)/5.2)**2);w=1-smooth((r-.35)/.65);ex-=look*w;ey-=looky*w
 patch=warp(patch,ex,ey)
 # A quick mechanical eyelid blink around 5.3 s, applied before the head transform.
 blink=max(0,1-abs(t-5.3)/.13)
 if blink:
  d=ImageDraw.Draw(patch)
  for cx,cy in [(186.5,222.5),(209,207)]:
   cx-=box[0];cy-=box[1];half=4.4*blink
   d.ellipse((cx-4.7,cy-half,cx+4.7,cy+half),fill='#5c5140',outline='#867452',width=1)
 # Rotate around the articulated neck with a soft seam, only a few degrees.
 angle=math.radians(3.5*math.sin(t*math.tau/8)+1.2*math.sin(t*math.tau/4));px,py=219,242
 radius=np.sqrt(((gx-197)/46)**2+((gy-205)/46)**2);weight=1-smooth((radius-.78)/.35)
 ax=(gx-px)*math.cos(angle)+(gy-py)*math.sin(angle)+px
 ay=-(gx-px)*math.sin(angle)+(gy-py)*math.cos(angle)+py
 patch=warp(patch,xx+(ax-gx)*weight,yy+(ay-gy)*weight);im.paste(patch,box)
 return im

asset=ROOT/'dist/assets'
base=source.copy();base.paste((0,0,0,0),(140,151,248,253));base.save(asset/'rw_canopy_monkey.webp',lossless=True)
atlas=Image.new('RGBA',(108*8,102*8))
for i in range(64):atlas.paste(animate_head(i/8).crop((140,151,248,253)),((i%8)*108,(i//8)*102))
atlas.save(asset/'rw_canopy_head.webp',quality=91,method=6)
fol=Image.open(ROOT/'art_source/rootworks_canopy/plain-vines.png').convert('RGBA')
for i in range(3):
 im=fol.crop((512*i,0,512*(i+1),1024)).resize((256,512),Image.Resampling.LANCZOS)
 im.save(asset/f'rw_canopy_vine{i}.webp',quality=91,method=6)
print('Packaged fixed-grip base, 64 changing head/gaze frames and three illustrated vines.')
