/* Approved illustrated cages and separate spring parts, driven only by simulation time. */
(function(root){
'use strict';
function liftPose(time,i,reduced=false){const phase=i*1.7,t=time*(reduced?.55:1),wave=Math.sin(t*Math.PI/5+phase);return {y:200+(i%3)*38+(reduced?68:112)*wave,weightY:320-(reduced?68:112)*wave,angle:Math.cos(t*Math.PI/5+phase)*2.1};}
function chain(ctx,x,top,bottom){ctx.strokeStyle='#81785a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.lineWidth=1;for(let y=top;y<bottom;y+=11){ctx.strokeStyle='#b7a575';ctx.strokeRect(x-1.5,y,3,7);}}
function lifts(ctx,s,images,W,reduced){
 const period=1700,offset=s.camera*.14;
 for(let base=-((offset%period)+period)%period-period;base<W;base+=period)for(let i=0;i<6;i++){
  const size=[86,61,115,72,96,66][i],x=base+150+i*255,p=liftPose(s.time,i,reduced),cage=images[i%3===1?'mag_empty':'mag_occupied'];if(x>W+size||x+size<0||!cage)continue;
  const opacity=[.55,.35,.82,.4,.66,.36][i],h=cage.height/cage.width*size;
  ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle='#6c8174';ctx.lineWidth=3;
  for(const xx of [x-6,x+size+6]){ctx.beginPath();ctx.moveTo(xx,35);ctx.lineTo(xx,710);ctx.stroke();}
  chain(ctx,x+size/2,65,p.y);chain(ctx,x+size+24,65,p.weightY);
  ctx.fillStyle='#64624b';ctx.fillRect(x+size+13,p.weightY,22,43);ctx.strokeStyle='#ac986b';ctx.strokeRect(x+size+13,p.weightY,22,43);
  for(let y=8;y<43;y+=9){ctx.beginPath();ctx.moveTo(x+size+14,p.weightY+y);ctx.lineTo(x+size+34,p.weightY+y);ctx.stroke();}
  if(images.mag_pulley){ctx.save();ctx.translate(x+size/2,48);ctx.rotate(p.angle);ctx.drawImage(images.mag_pulley,-23,-23,46,46);ctx.restore();}
  ctx.drawImage(cage,x,p.y,size,h);ctx.restore();
 }
}
function spring(ctx,s,cam,images){const x=s.x-cam,w=s.width,rest=s.restY,bottom=rest+58,plate=12,top=s.y;
 if(!images.mag_base)return;
 // Rigid base and tread: the coil alone deforms between two fixed attachment surfaces.
 ctx.drawImage(images.mag_coil,x+w*.3,top+plate,w*.4,Math.max(8,bottom-top-plate));
 ctx.drawImage(images.mag_base,x,rest-4,w,68);
 ctx.drawImage(images.mag_tread,x+3,top,w-6,plate);
}
function terrain(ctx,p,cam,images,art,W){const x=p.x-cam,im=images.obs_terrain;if(!im||x>W+100||x+p.width< -100)return;
 const tile=640,scale=tile/im.width,dy=art.stormglass.terrainDeck*scale;
 ctx.save();ctx.beginPath();ctx.rect(x,p.top_y-dy,p.width,650);ctx.clip();for(let xx=x;xx<x+p.width;xx+=tile)ctx.drawImage(im,xx,p.top_y-dy,tile,im.height*scale);ctx.restore();
}
function environment(ctx,s,images,art,W,reduced){
 const im=images.mag_background,sw=Math.max(W,1080),offset=(s.camera*.045)%(sw*.15),x=(W-sw)/2-offset;
 ctx.fillStyle='#244e4d';ctx.fillRect(0,0,W,720);if(im){ctx.drawImage(im,x,0,sw,720);if(x+sw<W)ctx.drawImage(im,x+sw,0,sw,720);}
 lifts(ctx,s,images,W,reduced);
 for(const p of s.terrain)terrain(ctx,p,s.camera,images,art,W);
 // The freight lift is a playable existing platform; the cage lifts are background only.
 const lift=s.lift,lx=lift.x-s.camera;
 if(lx> -250&&lx<W+100){for(const xx of [lx-5,lx+lift.width+5]){ctx.strokeStyle='#71867a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(xx,270);ctx.lineTo(xx,680);ctx.stroke();}
  const deck=images.floating_platform;if(deck)ctx.drawImage(deck,lx,lift.y-7,lift.width,deck.height/deck.width*lift.width);
 }
 for(const p of s.springs)if(p.x-s.camera<W+180&&p.x+p.width-s.camera> -100)spring(ctx,p,s.camera,images);
 if(s.magnetOn){const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'#f2d08b07');g.addColorStop(1,'#f2d08b18');ctx.fillStyle=g;ctx.fillRect(0,0,W,720);}
 if(!reduced){ctx.fillStyle='#eee4b961';for(let i=0;i<18;i++){const xx=((i*151+s.time*8-s.camera*.12)%(W+40)+W+40)%(W+40);ctx.beginPath();ctx.arc(xx,90+(i*73+s.time*2)%560,1.2,0,Math.PI*2);ctx.fill();}}
}
root.RustedMagneticFX={environment,lifts,liftPose,spring};
})(typeof window!=='undefined'?window:globalThis);
