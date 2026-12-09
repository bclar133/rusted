/* Waking Yard turbine: fixed housing, rotating circular rotor projected into its aperture,
   and independently bending foliage rooted to the stationary rim. */
(function(root){
'use strict';
function pose(time,reduced=false){const t=Math.max(0,time);return {angle:t*(reduced?.16:.42),windTime:t,amount:reduced?.25:1};}
function vineOffset(u,time,phase,strength,reduced=false){
 const gain=reduced?.25:1,tail=u*u;
 const gust=.58+.24*Math.sin(time*.78+phase)+.18*Math.sin(time*1.63+phase*.7);
 return {x:gain*(strength*(.45+gust)*tail+Math.sin(time*3.2+phase+u*8)*u*6+Math.sin(time*5.1+u*13+phase)*tail*2),y:gain*Math.sin(time*2.1+phase+u*3)*tail*2};
}
function hangingVine(ctx,img,anchorX,anchorY,height,time,phase,strength,reduced,rootX=.5){
 if(!img)return;const width=img.width/img.height*height,bands=14;
 // Overlapping slices bend flexible stems while leaving the very top attached to the rim.
 for(let i=0;i<bands;i++){
  const u=i/bands,sourceY=u*img.height,sourceH=Math.min(img.height-sourceY,img.height/bands+2),offset=vineOffset(u,time,phase,strength,reduced);
  ctx.drawImage(img,0,sourceY,img.width,sourceH,anchorX-width*rootX+offset.x,anchorY+u*height+offset.y,width,sourceH/img.height*height);
 }
}
function draw(ctx,images,art,x,y,width,height,time,reduced=false,phase=0){
 const base=images.yard_housing,rotor=images.yard_rotor,frame=images.yard_frame;if(!base||!rotor||!frame)return;
 const geometry=art.yardTurbine||{center:[549,510],radii:[224,312],angle:-.04},motion=pose(time,reduced);
 ctx.save();ctx.translate(x,y);ctx.scale(width/base.width,height/base.height);
 const recess=ctx.createRadialGradient(geometry.center[0]-30,geometry.center[1]-60,30,...geometry.center,350);recess.addColorStop(0,'#50665c');recess.addColorStop(.65,'#344d45');recess.addColorStop(1,'#213d37');ctx.fillStyle=recess;ctx.beginPath();ctx.ellipse(...geometry.center,...geometry.radii,geometry.angle,0,Math.PI*2);ctx.fill();
 ctx.drawImage(base,0,0);
 ctx.save();ctx.translate(...geometry.center);ctx.rotate(geometry.angle);ctx.scale(...geometry.radii);
 ctx.beginPath();ctx.arc(0,0,1.025,0,Math.PI*2);ctx.clip();
 // Rotate in the circular fan plane BEFORE projecting to the fixed ellipse. No wobble or size pumping.
 ctx.rotate(motion.angle);ctx.drawImage(rotor,-1.04,-1.04,2.08,2.08);ctx.restore();
 ctx.drawImage(frame,0,0);
 const clumps=[[460,118,170,0,.3,24],[550,138,145,1,1.1,34],[700,245,210,1,2.1,40],[770,365,165,2,3.2,42],[920,370,110,1,4.1,20]];
 for(const [ax,ay,h,index,power,strength] of clumps)hangingVine(ctx,images['yard_vine'+index],ax,ay,h,motion.windTime,power+phase,strength,reduced,art.yardVines?.[index]?.rootX??.5);
 ctx.restore();
}
root.RustedYardFX={draw,pose,vineOffset,hangingVine};
})(typeof window!=='undefined'?window:globalThis);
