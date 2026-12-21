/* Approved illustrated cages and separate spring parts, driven only by simulation time. */
(function(root){
'use strict';
function liftPose(time,i,reduced=false){const phase=i*1.7,t=time*(reduced?.55:1),wave=Math.sin(t*Math.PI/5+phase);return {y:200+(i%3)*38+(reduced?68:112)*wave,weightY:320-(reduced?68:112)*wave,angle:-(reduced?68:112)*wave/19};}
function chain(ctx,x,top,bottom){ctx.strokeStyle='#81785a';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,top);ctx.lineTo(x,bottom);ctx.stroke();ctx.lineWidth=1;for(let y=top+((bottom-top)%11+11)%11;y<bottom;y+=11){ctx.strokeStyle='#b7a575';ctx.strokeRect(x-1.5,y,3,7);}}
function lifts(ctx,s,images,W,reduced){
 const period=1700,offset=s.camera*.14;
 for(let base=-((offset%period)+period)%period-period;base<W;base+=period)for(let i=0;i<6;i++){
  const size=[86,61,115,72,96,66][i],x=base+150+i*255,p=liftPose(s.time,i,reduced),cage=images[i%3===1?'mag_empty':'mag_occupied'];if(x>W+size||x+size<0||!cage)continue;
  const opacity=[.55,.35,.82,.4,.66,.36][i],h=cage.height/cage.width*size;
  ctx.save();ctx.globalAlpha=opacity;ctx.strokeStyle='#6c8174';ctx.lineWidth=3;
  for(const xx of [x-6,x+size+6]){ctx.beginPath();ctx.moveTo(xx,35);ctx.lineTo(xx,710);ctx.stroke();}
  const axle=x+size/2+19,returnAxle=x+size+5;
  chain(ctx,axle-19,48,p.y);chain(ctx,returnAxle+19,48,p.weightY);
  ctx.strokeStyle='#655743';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(axle,29);ctx.lineTo(returnAxle,29);ctx.stroke();
  ctx.fillStyle='#64624b';ctx.fillRect(x+size+13,p.weightY,22,43);ctx.strokeStyle='#ac986b';ctx.strokeRect(x+size+13,p.weightY,22,43);
  for(let y=8;y<43;y+=9){ctx.beginPath();ctx.moveTo(x+size+14,p.weightY+y);ctx.lineTo(x+size+34,p.weightY+y);ctx.stroke();}
  if(images.mag_pulley)for(const cx of [axle,returnAxle]){
   ctx.save();ctx.translate(cx,48);ctx.rotate(p.angle);ctx.drawImage(images.mag_pulley,-23,-23,46,46);ctx.restore();
  }
  if(images.dawn_decks)ctx.drawImage(images.dawn_decks,374,505,108,190,x+size+12,p.weightY-1,24,45);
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
 ctx.save();ctx.beginPath();ctx.rect(x,p.top_y-dy,p.width,650);ctx.clip();for(let xx=x;xx<x+p.width;xx+=tile)ctx.drawImage(im,xx,p.top_y-dy,tile,im.height*scale);
 if(images.dawn_decks&&p.collision==='solid'){
   for(let dx=26;dx<p.width-45;dx+=175){
    ctx.drawImage(images.dawn_decks,326,469,184,226,x+dx,p.top_y+15,43,55);
    ctx.drawImage(images.mag_pulley,x+dx+7,p.top_y+40,29,29);
   }
 }
 ctx.restore();
}
function environment(ctx,s,images,art,W,reduced){
 const im=images.mag_background,sw=Math.max(W+160,1080),offset=Math.min(160,s.camera*.014),x=(W+160-sw)/2-offset;
 ctx.fillStyle='#244e4d';ctx.fillRect(0,0,W,720);if(im){ctx.drawImage(im,x,0,sw,720);}
 lifts(ctx,s,images,W,reduced);
 for(const p of s.terrain)terrain(ctx,p,s.camera,images,art,W);
 // The freight lift is a playable existing platform; the cage lifts are background only.
 const lift=s.lift,lx=lift.x-s.camera;
 if(lx> -250&&lx<W+100){for(const xx of [lx-5,lx+lift.width+5]){ctx.strokeStyle='#71867a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(xx,270);ctx.lineTo(xx,680);ctx.stroke();}
  const deck=images.floating_platform;if(deck)ctx.drawImage(deck,lx,lift.y-7,lift.width,deck.height/deck.width*lift.width);
 }
 for(const p of s.springs)if(p.x-s.camera<W+180&&p.x+p.width-s.camera> -100){
   spring(ctx,p,s.camera,images);
   const glow=ctx.createLinearGradient(p.x-s.camera,0,p.x-s.camera+p.width,0);
   glow.addColorStop(0,'#fcb15400');glow.addColorStop(.5,'#fff3c8');glow.addColorStop(1,'#fcb15400');
   ctx.save();ctx.globalAlpha=reduced?.7:.7+.3*Math.sin(s.time*3);
   ctx.fillStyle=glow;ctx.fillRect(p.x-s.camera,p.y+1,p.width,2.5);ctx.restore();
 }
 if(s.magnetOn){const g=ctx.createLinearGradient(0,0,W,0);g.addColorStop(0,'#f2d08b07');g.addColorStop(1,'#f2d08b18');ctx.fillStyle=g;ctx.fillRect(0,0,W,720);}
 if(!reduced){ctx.fillStyle='#eee4b961';for(let i=0;i<18;i++){const xx=((i*151+s.time*8-s.camera*.12)%(W+40)+W+40)%(W+40);ctx.beginPath();ctx.arc(xx,90+(i*73+s.time*2)%560,1.2,0,Math.PI*2);ctx.fill();}}
}
root.RustedMagneticFX={environment,lifts,liftPose,spring};
})(typeof window!=='undefined'?window:globalThis);
