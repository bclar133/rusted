/* Painted quarry layers and fixed-axis machinery; collisions use the same rock/stair geometry. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let summitLayer=null;
function keeperPose(time,gateOn,keeperTime){
 if(gateOn&&keeperTime<1.2){if(keeperTime<.22)return 2;if(keeperTime<.42)return 4;if(keeperTime<.65)return 5;if(keeperTime<.82)return 6;return 7;}
 const phase=time%5;return phase>.7&&phase<.86?1:phase>2.6&&phase<3?2:phase>3&&phase<3.4?3:0;
}
function colossus(ctx,images,time,reduced,powered){
 const im=images.sw_background;if(!im)return;ctx.drawImage(im,0,0,1536,512);
 const t=time*(reduced?.35:1),phase=(t*4)%16,i=Math.floor(phase),j=(i+1)%16,drill=images.sw_drill;
 if(drill){ctx.save();ctx.translate(1080,211);ctx.rotate(Math.PI/10);ctx.drawImage(drill,i%4*384,Math.floor(i/4)*256,384,256,-87,-125,384,256);ctx.globalAlpha=phase-i;ctx.drawImage(drill,j%4*384,Math.floor(j/4)*256,384,256,-87,-125,384,256);ctx.restore();}
 if(images.sw_flywheel){ctx.save();ctx.translate(1080,211);ctx.rotate(Math.PI/10);ctx.scale(.35,1);ctx.rotate(-t*.42);ctx.drawImage(images.sw_flywheel,-76,-76,152,152);ctx.restore();}
 const glow=ctx.createRadialGradient(875,295,8,875,295,92);glow.addColorStop(0,`rgba(247,188,84,${(powered?.16:.07)+Math.sin(t*1.2)*.025})`);glow.addColorStop(1,'rgba(247,188,84,0)');ctx.fillStyle=glow;ctx.fillRect(770,190,210,210);
 ctx.fillStyle='#e1d8bc30';for(let n=0;n<(reduced?6:18);n++){const age=(t+n*.27)%3,x=855+Math.sin(n*2.9)*25+age*10,y=342-age*25;ctx.globalAlpha=.3*(1-age/3);ctx.beginPath();ctx.ellipse(x,y,5+age*4,2+age*2,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
}
function rockDeck(ctx,images,x,y,width){const im=images.sw_platform;if(!im)return;const tile=Math.min(330,width),scale=tile/im.width;
 ctx.save();ctx.beginPath();ctx.rect(x,y-39*scale,width,720);ctx.clip();for(let xx=x;xx<x+width;xx+=tile)ctx.drawImage(im,xx,y-39*scale,tile,im.height*scale);ctx.restore();}
function boulder(ctx,s,r,images,reduced){const x=r.x-s.camera,im=images.sw_platform;if(!im)return;
 if(r.state!=='smashed')rockDeck(ctx,images,x,r.top_y,r.width);
 else if(r.impactAge<1.2){const age=r.impactAge,w=im.width/3,scale=r.width/im.width;
  for(let i=0;i<3;i++){ctx.save();ctx.globalAlpha=Math.max(0,1-age/1.2);ctx.translate(x+r.width*(i+.5)/3+(i-1)*age*75,r.top_y-39*scale+age*75+age*age*380);ctx.rotate((i-1)*age*1.7);ctx.drawImage(im,i*w,0,w,im.height,-r.width/6,0,r.width/3,im.height*scale);ctx.restore();}}
 if(r.state==='warning'||r.state==='falling'){
  ctx.fillStyle='#302a225c';ctx.beginPath();ctx.ellipse(x+r.width/2,r.top_y+1,r.width*.46,4,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d7c49a';for(let i=0;i<8;i++){const age=(r.timer+i*.027)%.24;const xx=x+r.width*.2+i*r.width*.08,yy=r.top_y-160+age*640;ctx.fillRect(xx,yy,2+i%2,3+i%3);}
 }
 if(r.state==='falling'||r.state==='smashed'&&r.impactAge<.55){const p=s.boulderPose(r);ctx.drawImage(images.sw_boulder,p.x-s.camera,p.y,p.size,p.size);}
 if(r.state==='smashed'&&r.impactAge<.8&&!reduced){ctx.save();const age=r.impactAge;ctx.fillStyle='#c4b18a';ctx.globalAlpha=.18*(1-age/.8);for(let i=0;i<10;i++){ctx.beginPath();ctx.ellipse(x+r.width/2+Math.sin(i*2.7)*age*170,r.top_y-Math.abs(Math.cos(i))*age*85+age*age*180,5+age*18,3+age*9,0,0,Math.PI*2);ctx.fill();}ctx.restore();}
}
function sanctuary(ctx,s,images,W){const left=9890-s.camera;if(left>W+100)return;
 if(!summitLayer&&images.sw_summit){
  summitLayer=document.createElement('canvas');summitLayer.width=1536;summitLayer.height=720;const c=summitLayer.getContext('2d');
  // Continue the illustrated rock mass below the camera-facing stair plate.
  c.drawImage(images.sw_summit,800,400,736,112,0,480,1536,240);
  const front=document.createElement('canvas');front.width=1536;front.height=512;const f=front.getContext('2d');f.drawImage(images.sw_summit,0,0);f.globalCompositeOperation='destination-in';const lower=f.createLinearGradient(0,480,0,512);lower.addColorStop(0,'#fff');lower.addColorStop(1,'#ffffff00');f.fillStyle=lower;f.fillRect(0,0,1536,512);c.drawImage(front,0,0);
  const shade=c.createLinearGradient(0,480,0,720);shade.addColorStop(0,'#17333200');shade.addColorStop(1,'#17333255');c.fillStyle=shade;c.fillRect(0,480,1536,240);
  c.globalCompositeOperation='destination-in';const g=c.createLinearGradient(0,0,45,0);g.addColorStop(0,'#ffffff00');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(0,0,1536,720);
 }
 if(summitLayer)ctx.drawImage(summitLayer,left,0);
 const leaf=images.sw_gate_leaf,opening=s.gateOpening||0;if(leaf){const narrow=Math.max(5,91*Math.cos(opening*Math.PI*.48)),lx=11150-s.camera,rx=11332-s.camera;
  ctx.save();ctx.beginPath();ctx.moveTo(lx,280);ctx.lineTo(lx,178);ctx.quadraticCurveTo(lx,98,(lx+rx)/2,98);ctx.quadraticCurveTo(rx,98,rx,178);ctx.lineTo(rx,280);ctx.closePath();ctx.clip();
  ctx.drawImage(leaf,lx,114,narrow,166);ctx.translate(rx,0);ctx.scale(-1,1);ctx.drawImage(leaf,0,114,narrow,166);ctx.restore();}
 const goat=images.sw_goat;if(goat){const i=keeperPose(s.time,s.gateOn,s.keeperTime),scale=.34;ctx.drawImage(goat,i%4*384,Math.floor(i/4)*512,384,512,11000-s.camera-260*scale,276-455*scale,384*scale,512*scale);}
}
function environment(ctx,s,images,art,W,reduced){
 ctx.fillStyle='#78918c';ctx.fillRect(0,0,W,720);
 const sc=Math.max((W+320)/1536,1),ww=sc*1536,x=(W-ww)/2-Math.min(100,s.camera*.012),bottom=512*sc;
 ctx.save();ctx.translate(x,0);ctx.scale(sc,sc);colossus(ctx,images,s.time,reduced,s.quarryOn);ctx.restore();
 const mist=ctx.createLinearGradient(0,bottom-80,0,bottom);mist.addColorStop(0,'#78918c00');mist.addColorStop(1,'#78918c');ctx.fillStyle=mist;ctx.fillRect(0,bottom-80,W,80);
 if(bottom<720){const depth=ctx.createLinearGradient(0,bottom,0,720);depth.addColorStop(0,'#78918c');depth.addColorStop(1,'#456563');ctx.fillStyle=depth;ctx.fillRect(0,bottom,W,720-bottom);}
 for(const p of s.terrain){if(p.stair&&p.id!=='approachStep'||p.id==='summit')continue;const xx=p.x-s.camera;if(xx>W+100||xx+p.width< -100)continue;rockDeck(ctx,images,xx,p.top_y,p.width);}
 for(const r of s.rockfalls)if(r.x-s.camera<W+140&&r.x+r.width-s.camera> -140)boulder(ctx,s,r,images,reduced);
 sanctuary(ctx,s,images,W);
 if(!reduced){ctx.fillStyle='#eadcc070';for(let i=0;i<15;i++){const xx=((i*179+s.time*7-s.camera*.16)%(W+40)+W+40)%(W+40);ctx.beginPath();ctx.arc(xx,110+(i*71+s.time*3)%540,1,0,Math.PI*2);ctx.fill();}}
}
root.RustedQuarryFX={environment,colossus,keeperPose,boulder,sanctuary,rockDeck};
})(typeof window!=='undefined'?window:globalThis);
