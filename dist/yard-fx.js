/* The Waking Yard. Painted parallax layers, a shaded 3D rotor atlas and articulated ivy. */
(function(root){
'use strict'
const {PI,cos,sin,abs,min,max,pow}=Math,T=2*PI,fract=x=>x-Math.floor(x),sat=x=>min(1,max(0,x))
function shape(g,x,y,a,b,color){g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,T);g.fill()}
function tex(w,h,paint){let c=document.createElement('canvas');c.width=Math.round(w);c.height=Math.round(h);let g=c.getContext('2d');paint(g,c.width,c.height);return c}
function cut(im,[x,y,w,h],scale=1) {
 return tex(w*scale,h*scale,(g,a,b)=>{g.imageSmoothingQuality='high';g.drawImage(im,x,y,w,h,0,0,a,b)})
}
function glow(g,x,y,r,col,opacity){
 const f=g.createRadialGradient(x,y,0,x,y,r)
 f.addColorStop(0,col);f.addColorStop(1,col+'00')
 g.save();g.globalAlpha*=opacity;g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
// One blade interval is 36 degrees. Negative motion means the top blade travels left.
// The simulation clock, including pause and restore, controls the phase exactly.
function pose(time,reduced=false){
 const windTime=Math.max(time,0)*(reduced?.28:1)
 const frame=(120-Math.round(windTime*60)%120)%120
 return {angle:-windTime*PI/10,frame,sheet:Math.floor(frame/20),col:frame%5,
   row:Math.floor((frame%20)/5),windTime,amount:reduced?.25:1}
}
function mist(g,x,y,w,h,color,opacity){g.save();g.translate(x,y);g.scale(w,h);glow(g,0,0,1,color,opacity);g.restore()}
function foot(g,x,y,w,amp=1){mist(g,x-5,y+1,w*1.35,5.3,'#071515',.77*amp);mist(g,x-2,y,w*.80,2.8,'#110e09',.99*amp)}
function piece(g,img,x,y,w,anchorX=.5,anchorY=1,angle=0,mirror=1){let h=w*img.height/img.width;g.save();g.translate(x,y);g.rotate(angle);g.scale(mirror,1);g.drawImage(img,-w*anchorX,-h*anchorY,w,h);g.restore()}
function motes(g,t,cam,width,n=75){
 for(let i=0;i<n;i++){
  let q=i*1.73,a=fract(i*.398+t/6*(1+i%2)),x=fract(i*.61803-cam*(i%3?.3:.66)/(width+180))*(width+180)-100+sin(q+a*4)*30+a*64,
  y=30+fract(i*.271)*610-a*65+sin(a*8+q)*14,r=i%5===0?2:.84
  g.save();g.globalAlpha=sin(a*PI)*(.32+.54*fract(37*q));if(i%4===0)glow(g,x,y,8,'#ffdb74',.55)
  g.translate(x,y);g.rotate(q+a*5);shape(g,0,0,r*1.45,r*.64,i%6?'#fff5b6':'#f5a942');g.restore()
 }
}
function plume(g,x,y,t,scale){for(let j=0;j<8;j++){const p=fract(j/8+t/3),r=(6+22*p)*scale;mist(g,x+scale*(p*53+sin(p*8+2*j)*6),y-94*p*scale,r*1.3,r,'#fff9dc',.16*sin(p*PI))}}
function shade(g,y,h,col){const f=g.createLinearGradient(0,y,0,y+h);f.addColorStop(0,col+'00');f.addColorStop(1,col+'ee');g.fillStyle=f;g.fillRect(-320,y,3000,h)}
function gleam(g,x,y,t){g.save();g.translate(x,y);g.rotate(.25+.32*sin(t*3));g.fillStyle='#fff9ce';let r=3+1.3*sin(5*t);g.beginPath();for(let i=0;i<8;i++){let v=i*PI/4,R=i%2?r*.2:r;g.lineTo(R*cos(v),R*sin(v))}g.closePath();g.fill();g.restore()}
// Articulated pendulum with a fixed anchor and travelling wind. Each link inherits its parent's position.
function stem(g,im,x,y,w,root,phase,t,wind=1){
 let h=im.height*w/im.width,N=17,seg=h/N;g.save();g.translate(x,y)
 for(let i=0;i<N;i++){let u=(i+.5)/N,angle=wind*(-.23-.119*sin(2*T*t/6+phase-1.9*u)-.087*u*sin(4*T*t/6+2*phase-u*4)-.052*cos(T*t+phase-u*9))*Math.sqrt(u)
 g.rotate(angle);g.drawImage(im,0,i*im.height/N,im.width,im.height/N+1,-w*root,0,w,seg+.59);g.translate(0,seg);g.rotate(-angle)}g.restore()}
function pulse(g,x,y,t,col){let v=.8+.12*sin(2*t*PI)+.07*cos(4*t*PI);glow(g,x,y,42,col,.28*v);glow(g,x,y,10,col,.75*v)}
// Blend all five shafts at once, with the same camera drift as the sunlight.
let sunlight
function flare(g,t,cam){
 const u=t*T/6,sun=1004-cam*.07
 if(!sunlight)sunlight=tex(384,240,c=>{
   c.scale(1/3,1/3)
   for(let i=0;i<5;i++){
   let x=852+(i-2)*64+9*sin(i*7),y=152+25*sin(i*3),w=[16,68,23,102,32][i]
   c.save();c.translate(x,y);c.rotate(.86);const a=c.createLinearGradient(-w,0,w,0);
   a.addColorStop(0,'#ffdb8300');a.addColorStop(.5,'#ffdb83');a.addColorStop(1,'#ffdb8300');c.fillStyle=a;c.globalAlpha=.053+.012*sin(i)
   c.fillRect(-w,-25,w*2,850);c.restore()
   }
   glow(c,852,159,218,'#ffc269',.26)
 })
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.84+.15*sin(u)
 g.drawImage(sunlight,sun-852+8*sin(u),0,1152,720);g.restore()
}
function mechanicalWheel(g,images,motion){
 g.save();g.translate(865,593);g.rotate(-.024)
 g.beginPath();g.ellipse(0,0,228,464,0,0,T);g.clip()
 // Only the visible part of the 660 by 1100 projection is stored. Keep the angled axle fixed.
 const {sheet,col,row}=motion
 g.drawImage(images['dawn_vanes'+sheet],col*268,row*532,268,532,
   -328+104*585/660,-493+20*986/1100,534*585/660,1060*986/1100)
 g.save();g.scale(228,464)
 const f=g.createRadialGradient(.14,-.025,.25,0,0,1.03)
 f.addColorStop(0,'#161e1c00');f.addColorStop(.68,'#1318130b');f.addColorStop(.9,'#0b1c1c68');f.addColorStop(1,'#171a16b9');g.fillStyle=f;g.fillRect(-1,-1,2,2)
 g.restore();g.restore()
}
// Far structures are colour graded once. Never tint the gameplay layer.
const towerCache=new WeakMap()
function tower(g,images,index,x,base,h,opacity,t){
 if(!images.dawn_towers)return
 let tiles=towerCache.get(images.dawn_towers)
 if(!tiles){
  tiles=[0,1,2].map(i=>tex(384,768,ctx=>{
    ctx.drawImage(images.dawn_towers,i*512,0,512,1024,0,0,384,768)
    ctx.globalCompositeOperation='source-atop'
    const tint=ctx.createLinearGradient(0,0,0,768)
    tint.addColorStop(0,'#70c5ba27');tint.addColorStop(.56,'#6faca149');tint.addColorStop(1,'#47958dc9')
    ctx.fillStyle=tint;ctx.fillRect(0,0,384,768)
    ctx.globalCompositeOperation='destination-in'
    const fade=ctx.createLinearGradient(0,505,0,768)
    fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0')
    ctx.fillStyle=fade;ctx.fillRect(0,0,384,768)
  }))
  towerCache.set(images.dawn_towers,tiles)
 }
 g.save();g.globalAlpha*=opacity
 g.drawImage(tiles[index],x-h*.25,base-h,h*.5,h)
 if(index!==2)glow(g,x+(index?0:.068*h),base-h*(index?.68:.69),h*.088,'#ffd474',.25+.12*sin(t*1.41+x*.02))
 g.restore()
}
function distantWorks(g,images,cam,W,t){
 for(const [index,anchor,scale,height,strength] of [
   [0,1440,.46,516,.9],[2,1840,.52,651,.77],[1,2280,.55,668,.92],
   [0,2540,.44,376,.68],[2,3180,.58,590,.82],[1,3440,.52,515,.68]
 ]){
   const x=anchor-cam*scale
   if(x>-height*.26&&x<W+height*.26)tower(g,images,index,x,720,height,strength,t)
 }
}

function init(images) {
 const sky=images.dawn_depot,cowl=images.dawn_shroud,green=images.dawn_greens
 const seed=images.power_seed,light=images.checkpoint_beacon,memory=images.memory_capsule
 const leaves=[[192,2,230,590],[634,0,384,530],[1158,16,287,489],[0,598,600,412],[608,575,502,427],[1093,593,420,405]].map(p=>cut(green,p,.68))
 const [ivy,spray,lantern,bush,fern,cap]=leaves
 const jumpDeck=cut(images.dawn_step,[38,76.5,1011,218.5],.58)
 const panels=[[14,0,2145,327],[14,390,2145,313]].map(b=>cut(images.dawn_decks,b,.72))
 function turbine(g,cx,cy,sz,motion,cowlOnly=false,rotorOnly=false){
 const t=motion.windTime,u=t*T/6
 g.save();g.translate(cx,cy);g.scale(sz,sz);g.translate(-865,-593)
 if(!rotorOnly)g.drawImage(cowl,0,0,1254,1254)
 if(cowlOnly){g.restore();return}
 mechanicalWheel(g,images,motion)
 pulse(g,225,604,t,'#ffb436')
 // Painted ferns pivot around their rooted ends. Three lengths flutter out of phase.
 const fronds=[[748,99,124,-.04],[802,88,121,.45],[1128,380,132,1.15],[1112,370,160,.66],[366,182,150,1.37],[391,644,136,.46]]
 for(let [x,y,w,a] of fronds)piece(g,fern,x,y,w,.154,.948,a+motion.amount*(sin(u*3+x)*.12+sin(u*5+y)*.04))
 stem(g,ivy,732,78,96,.47,2.2,t,1.12*motion.amount);stem(g,ivy,795,67,59,.47,1,t,1.65*motion.amount)
 stem(g,ivy,1097,319,117,.47,0,t,1.72*motion.amount);stem(g,ivy,1147,363,72,.47,.9,t,1.6*motion.amount)
 piece(g,spray,409,393,185,.13,.09,.04*sin(2*u+.2))
 stem(g,ivy,449,457,99,.47,4,t,.75*motion.amount)
 plume(g,467,441,t,1.58)
 g.restore()
 }
 function ground(g,kind,x,y,w,t,float,phase,amount){
 if(float){
   g.drawImage(jumpDeck,x,y-w*85/2022,w,w*437/2022)
   glow(g,x+w*.5,y+w*.077,16,'#ffba46',.55)
   return
 }
 let im=panels[kind],m=im.width,isc=m/2145
 let stretch=.332,hy=y-(kind?64:83)*stretch,hh=im.height/isc*stretch
 // Preserve corners on narrow pieces. Use full-width sections only on the main banks.
 g.save();g.translate(x,0)
 const end=30,cutW=93*isc
 function strip(a,b,l,d){
   g.save();g.beginPath();g.moveTo(l,y+hh);g.lineTo(l,y-4);g.lineTo(l+min(30,d*.35),hy);g.lineTo(l+d-min(30,d*.35),hy);g.lineTo(l+d,y-4);g.lineTo(l+d,y+hh);g.closePath();g.clip()
   g.drawImage(im,a,0,b,im.height,l,hy,d,hh);g.restore()}
 if(!float){
 g.fillStyle='#132820';g.fillRect(0,hy+hh-10,w,295)
 let src=panels[1-kind],y2=hy+hh-8;
 for(let j=0;j<2;j++)g.drawImage(src,0,88*isc,min(src.width,w*isc/stretch),src.height-88*isc,0,y2+j*70,w,74)
 }
 let span=Math.min(m-cutW*2,(w-2*end)*isc/stretch),origin=kind?cutW+(m-cutW*2-span)*.5:cutW+(m-cutW*2-span)*.52
 strip(origin,span,end-1,w-2*end+2);strip(0,cutW,0,end);strip(m-cutW,cutW,w-end,end)
 if(!kind&&w>400){for(const lx of [607,1495]){let xx=(lx*isc-origin)/span*(w-2*end)+end;if(xx>end&&xx<w-end)pulse(g,xx,y+38,t,'#ffab30')}}
 if(!float){g.beginPath();g.rect(0,y+42,w,265);g.clip();shade(g,y+60,127,'#071e21')}
 g.restore()
 if(w>255){stem(g,ivy,x+w*.72,y-4,31,.47,phase,t,.58*amount);stem(g,ivy,x+w*.19,y-4,35,.47,phase+3,t,.83*amount)}
 }
 // These soft masks move with the machine and viewport. Reuse the gradients.
 let penumbra,edgeMask,edgeWidth
 function shadow(g,cx){
   if(cx < -274)return
   if(!penumbra)penumbra=tex(260,161,c=>{
     const f=c.createRadialGradient(130,139,6.67,130,139,130)
     f.addColorStop(0,'#092627bd');f.addColorStop(.63,'#0a25262e');f.addColorStop(1,'#061b1b00')
     c.fillStyle=f;c.fillRect(0,0,260,161)
   })
   g.drawImage(penumbra,cx-546,161,780,483)
 }
 function environment(g,state,cam,W,time,reduced,plate=false) {
 const {terrain,seeds,checkpoint,caches}=state,motion=pose(time,reduced)
 const t=motion.windTime,u=t*T/6,cy=313,cx=326-cam*.34
 // Leave space at right for the camera. Drift in depth as the depot recedes.
 const skyW=Math.max(1360,W+80),skyH=skyW*sky.height/sky.width
 const dx=-cam*76/Math.max(1,6000-W),dy=-(skyH-765)*.54
 g.save();g.drawImage(sky,dx,dy,skyW,skyH)
 distantWorks(g,images,cam,W,t)
 const haze=g.createLinearGradient(0,180,0,640);haze.addColorStop(0,'#8ecab800');haze.addColorStop(.7,'#86c6b82c');haze.addColorStop(1,'#3987788e');g.fillStyle=haze;g.fillRect(0,180,W,540)
 if(!reduced){
   plume(g,1182*skyW/1360+dx,206*skyW/1360+dy,t+.68,.8)
   plume(g,1230*skyW/1360+dx,340*skyW/1360+dy,t,1.27)
 }
 for(let j=0;j<3;j++){let x=730+dx+20*j+45*sin(u+.4*j),y=257+11*j+5*cos(2*u+j);
 g.strokeStyle='#223f396f';g.lineWidth=1.4;let h=3.2*sin(u*9+2*j);g.beginPath();g.moveTo(x-6,y-h);g.quadraticCurveTo(x-3,y-2,x,y);g.quadraticCurveTo(x+3,y-2,x+6,y-h);g.stroke()}
 if(cx>-230)turbine(g,cx,cy,.584,motion,plate)
 if(plate){g.restore();return}
 scenery(g,terrain,cam,W,motion)
 for(let e of state.plan.entities){
 let x=e.x-cam,y=e.y
 if(x< -40||x>W+40)continue
 if(e.type==='seed'&&!seeds.has(e.label)){let sy=y-24+motion.amount*3*sin(2*u+e.x)
 mist(g,x,y,21,3,'#040d0a',.65);glow(g,x,sy,34,'#ffad24',.38+.13*sin(3*u));piece(g,seed,x,sy,24,.5,.5);gleam(g,x+5,sy-6,t)}
 if(e.type==='checkpoint'){let active=checkpoint>=+e.label.slice(-1);foot(g,x,y,18);piece(g,light,x,y,37.5);if(active){pulse(g,x,y-65,t,'#42ffef');glow(g,x,y-64,65,'#4dffe8',.3);gleam(g,x,y-63,t)}else shape(g,x,y-64,5.1,6.2,'#153035ad')}
 if(e.type==='cache'&&!caches.has(e.label)&&memory)piece(g,memory,x,y-9+motion.amount*3*sin(2*u),26)
 }
 g.restore()
 }
 function scenery(g,terrain,cam,W,motion){
 const t=motion.windTime,u=t*T/6
 // Patch of penumbra across the lower machinery keeps the ceramic head readable.
 shadow(g,326-cam*.34)
 flare(g,t,cam*.22)
 // Passing overhead inspection lamps, attached above the frame.
 for(let i=0;i<9;i++){
 let x=635+i*708-cam*.54,y=-38+(i%2)*17
 if(x<-180||x>W+140)continue
 piece(g,spray,x-76,y-7,151,.15,0)
 stem(g,ivy,x+57,y,88,.47,1.2+i,t,.8*motion.amount)
 piece(g,lantern,x+22,y+8,65,.50,0,-.047+.033*sin(2*u+i));pulse(g,x+27,y+84,t,'#ffc459')
 }
 shade(g,581,170,'#164542')
 for(let v of terrain){
 let x=v.x-cam,w=v.width,y=v.top_y
 if(x+w< -32||x>W+30)continue
 let fl=v.collision.includes('one_way')
 ground(g,['g01','g03','g05','g07','g09','g11'].includes(v.id)?0:1,x,y,w,t,fl,v.x,motion.amount)
 if(w>259){
 for(let end of [0,1]){let a=x+(end?w-8:10);let sign=end?-1:1;
 piece(g,fern,a,y+34,55,.157,.95,sign*(.075*sin(u*3+v.x)+.16),sign)
 if(!end&&v.id!=='g02')piece(g,cap,a+28,y+9,40)
 }
 }
 }
 }
 function foreground(g,cam,W,time,reduced){
 const t=pose(time,reduced).windTime,u=t*T/6
 g.save()
 if(!reduced)motes(g,t,cam,W,Math.round(W*.054))
 for(let i=0;i<13;i++){
 let a=10+i*621-cam*1.12;if(a< -330||a>W+250)continue
 let angle=.043*sin(2*u+i*7)
 piece(g,bush,a,793,i%2?214:292,.53,1,angle,i%2?1:-1)
 piece(g,fern,a-12,768,i%2?136:188,.16,.97,.15+angle*(i%2?1:2),i%3?1:-1)
 if(i%2===0)piece(g,cap,a+84,734,80)
 }
 if(edgeWidth!==W){
   edgeWidth=W
   edgeMask=tex(W/4,180,c=>{
     c.scale(.25,.25)
     const v=c.createRadialGradient(W*.56,313,max(210,W*.25),W*.52,363,max(500,W*.61))
     v.addColorStop(0,'#09221e00');v.addColorStop(.8,'#0624281f');v.addColorStop(1,'#011f2a85')
     c.fillStyle=v;c.fillRect(0,0,W+4,720)
   })
 }
 g.drawImage(edgeMask,0,0,W,720)
 g.restore()
 }
 // Frame the wheel between two still paintings while the level selector is open.
 // Keep the moving fronds in front of the vanes and behind the ceramic ledge.
 let backdrop,front,menuKey
 function releaseMenu(){backdrop=front=menuKey=null}
 function menu(g,state,W,time,reduced,dpr){
   const cam=80,key=W+'|'+dpr+'|'+reduced
   if(menuKey!==key){
     releaseMenu()
     const scale=min(dpr,1.5)
     const layer=draw=>tex(W*scale,720*scale,(c,w,h)=>{c.scale(w/W,h/720);draw(c)})
     backdrop=layer(c=>environment(c,state,cam,W,0,reduced,true))
     front=layer(c=>{
       scenery(c,state.terrain,cam,W,pose(0,reduced))
       foreground(c,cam,W,0,true)
     })
     menuKey=key
   }
   g.drawImage(backdrop,0,0,W,720)
   const motion=pose(time,reduced)
   turbine(g,326-cam*.34,313,.584,motion,false,true)
   g.drawImage(front,0,0,W,720)
   if(!reduced)motes(g,motion.windTime,cam,W,Math.round(W*.04))
 }
 return {environment,foreground,menu,releaseMenu}
}
root.RustedYardFX={pose,init,foot,stem,mechanicalWheel,tower}
})(window)
