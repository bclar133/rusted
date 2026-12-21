/* Sky Gardens environment: every spillway uses a moving waterfall layer. */
(function(root){
'use strict';
const fract=x=>x-Math.floor(x);let mist=null;
function mistSprite(){if(mist)return mist;mist=document.createElement('canvas');mist.width=mist.height=96;const g=mist.getContext('2d'),r=g.createRadialGradient(48,48,0,48,48,48);r.addColorStop(0,'#fff9e6aa');r.addColorStop(1,'#e9f6f000');g.fillStyle=r;g.fillRect(0,0,96,96);return mist;}
function waterfall(ctx,x,y,width,height,time,reduced=false){
 const t=time*(reduced?.65:1)*(.65+width*.028),drift=width*(reduced?.18:.65)*Math.sin(y*1.7+t*.72);ctx.save();
 const wash=ctx.createLinearGradient(0,y,0,y+height);wash.addColorStop(0,'#e4f7e4b0');wash.addColorStop(.3,'#b6e5dd90');wash.addColorStop(.83,'#d9f3ed4d');wash.addColorStop(1,'#e2f6ef00');
 ctx.fillStyle=wash;ctx.beginPath();ctx.moveTo(x-width*.5,y);ctx.quadraticCurveTo(x+width*.8,y+height*.3,x+width*.9+drift,y+height);ctx.lineTo(x-width*.9+drift,y+height);ctx.quadraticCurveTo(x-width*.35,y+height*.2,x-width*.5,y);ctx.fill();
 // Accelerating highlight streaks continuously travel down every fall, including distant falls.
 for(let i=0;i<48;i++){
  const f=fract(t*(.28+(i%7)*.027)+i*.618),depth=f*f;
  const xx=x+Math.sin(i*17.3)*width*(.36+depth*.18)+Math.sin(t*2+i)*width*.035+drift*depth*depth;
  const yy=y+depth*height,len=2+depth*15;
  ctx.strokeStyle=`rgba(247,255,246,${(1-depth)*(.15+(i%4)*.075)})`;ctx.lineWidth=.6+(i%3)*.6;
  ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx+.4,yy+len);ctx.stroke();
 }
 for(let i=0;i<4;i++){const f=fract(t*.16+i*.25),size=width*(2+f*2);ctx.globalAlpha=(1-f)*.19;ctx.drawImage(mistSprite(),x+drift-size/2+Math.sin(t+i)*width*.3,y+height*.76-f*14,size,size*.65);}
 ctx.restore();
}
function propeller(ctx,x,y,r,time){ctx.save();ctx.translate(x,y);ctx.rotate(time*4.8);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillStyle='#b7ac79c9';ctx.strokeStyle='#675e40';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-r*.1,-r*.05);ctx.bezierCurveTo(-r*.34,-r*.4,-r*.19,-r,r*.02,-r);ctx.bezierCurveTo(r*.24,-r*.9,r*.24,-r*.22,r*.1,0);ctx.closePath();ctx.fill();ctx.stroke();}ctx.fillStyle='#b68b4a';ctx.beginPath();ctx.arc(0,0,r*.16,0,Math.PI*2);ctx.fill();ctx.restore();}
// Paint a feathered strip once and overlap the last 112 pixels of each panorama.
const borders=new WeakMap();
function panorama(ctx,im,base,tile=1280){
 if(!im)return;
 const blend=112,lip=blend*im.width/tile;
 let border=borders.get(im);
 if(!border){
   border=document.createElement('canvas');border.width=168;border.height=im.height;
   const g=border.getContext('2d');
   g.drawImage(im,0,0,lip,im.height,0,0,border.width,im.height);
   g.globalCompositeOperation='destination-in';
   const fade=g.createLinearGradient(0,0,border.width,0);
   fade.addColorStop(0,'#fff0');fade.addColorStop(1,'#fff');g.fillStyle=fade;g.fillRect(0,0,border.width,im.height);
   borders.set(im,border);
 }
 ctx.drawImage(border,base,0,blend+.5,720);
 ctx.drawImage(im,lip,0,im.width-lip,im.height,base+blend-.5,0,tile-blend+1,720);
}
function environment(ctx,s,images,W,reduced){
 const cam=s.camera,time=s.time,bg=images.sky_background,tile=1280,period=tile-112,offset=cam*.16;
 ctx.fillStyle='#cae5e4';ctx.fillRect(0,0,W,720);
 // Falls share the exact transform and repeated tile positions of their spillway lips.
 for(let base=-offset%period-period;base<W;base+=period){
  if(base+tile< -40)continue;
  panorama(ctx,bg,base);
  for(const [px,py,ww,hh] of [[.192,.475,12,220],[.553,.435,19,275],[.818,.545,14,195],[.366,.625,7,155],[.671,.827,5,105]])waterfall(ctx,base+tile*px,720*py,ww,hh,time+px*3,reduced);
 }
 ctx.save();ctx.globalAlpha=.12;for(let i=0;i<4;i++){const x=fract(i*.31+time*.003-cam*.00003)*(W+500)-250;ctx.drawImage(mistSprite(),x,585+i%2*55,430,160);}ctx.restore();
 // Separate mist and glasshouses soften the skyline at each join.
 for(let i=1;i<=3;i++){
   const x=i*period+45-offset;
   if(x<-240||x>W+240)continue;
   ctx.save();ctx.globalAlpha=.24;
   for(let j=0;j<4;j++)ctx.drawImage(mistSprite(),x-167,50+j*161,334,380);
   ctx.restore();
   root.RustedYardFX.tower(ctx,images,i%2===1?1:0,x,675,i===1?497:588,.74,time);
 }
 const ship=images.sky_airship;
 if(ship){const width=590,height=ship.height/ship.width*width,cycle=W+width+180,x=fract((time*5-cam*.07+W*.62)/cycle)*cycle-width*.3,y=30+Math.sin(time*.19)*(reduced?1:5);
  ctx.save();ctx.translate(x+width/2,y+height/2);ctx.rotate(Math.sin(time*.13)*(reduced?.002:.008));ctx.globalAlpha=.88;ctx.drawImage(ship,-width/2,-height/2,width,height);
  propeller(ctx,-width*.34,-height*.11,27,time*(reduced?.5:1));propeller(ctx,width*.39,-height*.13,21,time*(reduced?.5:1));ctx.restore();
 }
 for(const p of s.terrain){
  const x=p.x-cam;if(x>W+40||x+p.width< -40)continue;const im=images.sky_terrain;if(!im)continue;
  // Uniformly scale one illustrated piece to the platform width; collision meets the ivory deck.
  const scale=p.width/im.width,top=70*scale;
  ctx.drawImage(im,x,p.top_y-top,p.width,im.height*scale);
  // Fine wind-blown vines add movement without obscuring platform edges.
  ctx.save();for(let i=0;i<p.width;i+=105){const sway=Math.sin(time*1.3+p.x+i)*(reduced?1:4),vx=x+i+12,vy=p.top_y+18;
   ctx.strokeStyle='#64744c';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(vx,vy);ctx.quadraticCurveTo(vx+sway,vy+24,vx+sway*1.5,vy+47);ctx.stroke();
   ctx.fillStyle='#7e985d';for(let j=0;j<4;j++){ctx.beginPath();ctx.ellipse(vx+sway*j/3+(j%2?3:-3),vy+j*10+12,5,2,j%2?.5:-.5,0,Math.PI*2);ctx.fill();}
  }ctx.restore();
 }
 // Pollen drifts gently across all garden screens.
 ctx.save();for(let i=0;i<(reduced?10:30);i++){const x=fract(i*.618+time*.008)*W,y=80+fract(i*.337+time*.004)*560;ctx.fillStyle=i%3?'#fff5c966':'#f8d8ed88';ctx.beginPath();ctx.ellipse(x,y,1.3,2,.5,0,Math.PI*2);ctx.fill();}ctx.restore();
}
root.RustedSkyFX={panorama,environment,waterfall,propeller};
})(typeof window!=='undefined'?window:globalThis);
