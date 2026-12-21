/* Independent clock layers animate from simulation time, so pausing freezes the scenery. */
(function(root){
'use strict';
function clockPose(time,reduced=false){const t=time*(reduced?.45:1);return {outer:t*.012,inner:-t*.019,gear:t*.085,opening:Math.sin(t*.23)*.12};}
function centered(ctx,img,x,y,width,angle=0,alpha=1){if(!img)return;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.globalAlpha=alpha;ctx.drawImage(img,-width/2,-img.height/img.width*width/2,width,img.height/img.width*width);ctx.restore();}
function botanicalClock(ctx,images,x,y,time,reduced,powered){
 const pose=clockPose(time,reduced);
 const shade=ctx.createRadialGradient(x-8,y+16,110,x-8,y+16,287);
 shade.addColorStop(0,'#1a302ecc');shade.addColorStop(.82,'#13241e66');shade.addColorStop(1,'#0d2a2700');
 ctx.fillStyle=shade;ctx.fillRect(x-306,y-292,600,610);
 centered(ctx,images.arb_gear,x,y,365,-pose.gear,.8);
 centered(ctx,images.arb_ring,x,y,530,pose.outer,.9);centered(ctx,images.arb_ring,x,y,446,pose.inner,.7);
 for(const [dx,dy,r,direction] of [[-210,90,112,-1],[185,155,98,1],[-148,240,84,1]]){
   const a=pose.gear*direction*365/r;
   ctx.save();ctx.strokeStyle='#69452f';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x+dx*.75,y+dy*.75);ctx.lineTo(x+dx,y+dy);ctx.stroke();
   const shadow=ctx.createRadialGradient(x+dx-3,y+dy+6,r*.26,x+dx-3,y+dy+6,r*.57);
   shadow.addColorStop(0,'#392e19cc');shadow.addColorStop(1,'#241a1100');ctx.fillStyle=shadow;ctx.fillRect(x+dx-r,y+dy-r,2*r,2*r);ctx.restore();
   centered(ctx,images.arb_gear,x+dx,y+dy,r,a,.98);
   ctx.fillStyle='#b78949';ctx.beginPath();ctx.arc(x+dx,y+dy,5,0,Math.PI*2);ctx.fill();
 }
 for(const [angle,length] of [[-.81+pose.outer*2,164],[.63+pose.outer*9,212]]){
   ctx.save();ctx.translate(x,y+22);ctx.rotate(angle);ctx.fillStyle='#69502f';ctx.strokeStyle='#fdd287';ctx.lineWidth=1.4;
   ctx.beginPath();ctx.moveTo(-8,8);ctx.lineTo(-3,-length+21);ctx.lineTo(-7,-length+17);ctx.lineTo(0,-length);ctx.lineTo(7,-length+17);ctx.lineTo(3,-length+21);ctx.lineTo(8,8);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
 }
 const leaf=images.arb_petal;
 if(leaf)for(let i=0;i<6;i++){
  const left=i>=3,angle=left?Math.PI+(i-4)*.67:(i-1)*.67;
  ctx.save();ctx.translate(x+(left?-51:51),y+25+(i%3-1)*30);ctx.rotate(angle+(left?-1:1)*pose.opening);
  const width=153+(powered?12:0),height=leaf.height/leaf.width*width;
  ctx.drawImage(leaf,-width*.075,-height/2,width,height);ctx.restore();
 }
 const glow=ctx.createRadialGradient(x,y+28,10,x,y+28,powered?110:77);glow.addColorStop(0,powered?'#f1e99d55':'#d5dc8430');glow.addColorStop(1,'#efedb200');ctx.fillStyle=glow;ctx.fillRect(x-120,y-100,240,250);
 centered(ctx,images.arb_seed,x,y+33,139,0,1);
}
function environment(ctx,s,images,A,W,reduced){
 const cam=s.camera,t=s.time,tile=1280,offset=cam*.075;
 ctx.fillStyle='#315c52';ctx.fillRect(0,0,W,720);
 for(let base=-offset%1168-1168;base<W;base+=1168){root.RustedSkyFX.panorama(ctx,images.arb_background,base);root.RustedSkyFX.waterfall(ctx,base+tile*.153,720*.614,12,240,t,reduced);}
 botanicalClock(ctx,images,720-cam*.035,260,t,reduced,s.clockOn);
 for(const p of s.terrain){const x=p.x-cam;if(x>W+60||x+p.width< -60)continue;
  const im=images.arb_terrain;if(!im)continue;const scale=p.width/im.width,top=(A.arboretum?.terrain.deckY||48)*scale;ctx.drawImage(im,x,p.top_y-top,p.width,im.height*scale);
  for(let i=55;i<p.width;i+=145){const sway=Math.sin(t*1.2+i+p.x)*(reduced?.8:3);ctx.strokeStyle='#668451';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(x+i,p.top_y+11);ctx.quadraticCurveTo(x+i+sway,p.top_y+33,x+i+sway*1.5,p.top_y+53);ctx.stroke();}
 }
 // Rails are below the walking surface; only the illustrated carriage deck carries the player.
 ctx.save();ctx.strokeStyle='#687d6d';ctx.lineWidth=5;
 for(const [left,right,y] of [[2540,3190,578],[7710,8350,448]]){ctx.beginPath();ctx.moveTo(left-cam,y);ctx.lineTo(right-cam,y);ctx.stroke();ctx.strokeStyle='#b79c60';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(left-cam,y-2);ctx.lineTo(right-cam,y-2);ctx.stroke();ctx.strokeStyle='#687d6d';ctx.lineWidth=5;}
 for(const xx of [3771,3929]){ctx.beginPath();ctx.moveTo(xx-cam,315);ctx.lineTo(xx-cam,595);ctx.stroke();for(let yy=322;yy<595;yy+=30){ctx.fillStyle='#ac9461';ctx.fillRect(xx-cam-3,yy,6,3);}}
 ctx.restore();
 for(const p of s.platforms){const x=p.x-cam;if(x>W+100||x+p.width< -100)continue;const im=images.arb_carriage;if(!im)continue;const scale=p.width/im.width,deck=(A.arboretum?.carriage.deckY||190)*scale;
  ctx.drawImage(im,x,p.y-deck,p.width,im.height*scale);
  for(const f of [.23,.74])centered(ctx,images.arb_gear,x+p.width*f,p.y+30,21,(p.id==='arbLift'?p.y*.065:p.x*.045),1);
 }
 // Tiny drifting spores and warm light keep the conservatory alive without hiding silhouettes.
 ctx.save();for(let i=0;i<(reduced?10:28);i++){const drift=reduced?0:t,x=((i*157+drift*9-cam*.2)%(W+30)+W+30)%(W+30)+6*Math.sin(i+drift),y=70+(i*79+drift*3)%570;ctx.fillStyle=i%4?'#f0e6b995':'#ffe18cbb';ctx.beginPath();ctx.arc(x,y,1.1,0,Math.PI*2);ctx.fill();}ctx.restore();
}
root.RustedArborFX={environment,botanicalClock,clockPose};
})(typeof window!=='undefined'?window:globalThis);
