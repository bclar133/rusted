/* Approved painted canopy: fixed four-point grip, pendulum swing, head/gaze atlas.
   Decorative only. The simulation clock freezes all movement on pause. */
(function(root){
'use strict';
const TAU=Math.PI*2,ROOT=[275,8],CONTACTS=[[282,198],[275,258],[244,344],[221,380]];
const vines=Object.freeze([380,880,1530,2110,2680,3240,3870,4390,5020,5590,6220].map((x,i)=>Object.freeze({x,top:-48+(i*23)%45,length:280+(i*79)%190,phase:i*1.73,kind:i%3,monkey:[1,5,9].includes(i)})));
function motion(v,time,reduced=false){
 const clock=Math.max(0,time)*(reduced?.35:1),phase=clock*TAU/8+v.phase;
 return {clock,phase,angle:7*Math.PI/180*Math.sin(phase)*(reduced?.25:1),headFrame:Math.floor((clock+v.phase*8/TAU)%8*8)};
}
function offset(u,v,time,reduced=false){const p=motion(v,time,reduced).phase;return (47*Math.sin(p)*Math.pow(u,1.35)+5*Math.sin(p*2-v.phase-u*3)*u*u)*(reduced?.25:1);}
function point(v,u,time,reduced=false){return {x:offset(u,v,time,reduced),y:v.top+u*v.length};}
function project(v,p,time,reduced=false){const a=motion(v,time,reduced).angle,s=v.length/768,x=(p[0]-ROOT[0])*s,y=(p[1]-ROOT[1])*s;return {x:x*Math.cos(a)-y*Math.sin(a),y:v.top+x*Math.sin(a)+y*Math.cos(a)};}
function gripPoints(v,time,reduced=false){return CONTACTS.map(p=>project(v,p,time,reduced));}
const cache=new WeakMap();
function atmospheric(img,amount){
 if(!img||!root.document)return img;let entries=cache.get(img);if(!entries){entries={};cache.set(img,entries);}if(entries[amount])return entries[amount];
 const c=root.document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(28,67,57,${amount})`;g.fillRect(0,0,c.width,c.height);entries[amount]=c;return c;
}
function draw(ctx,images,camera,width,time,reduced=false){
 let visible=0,monkeys=0;ctx.save();
 for(const v of vines){const x=(v.x-camera)*.52+width*.12;if(x< -180||x>width+180)continue;
 const raw=images[v.monkey?'rw_canopy_monkey':`rw_canopy_vine${v.kind}`];if(!raw)continue;visible++;ctx.save();ctx.translate(x,v.top);ctx.globalAlpha=v.monkey?.88:.86;
 if(v.monkey){
  const head=images.rw_canopy_head;if(head){const p=motion(v,time,reduced),s=v.length/768;ctx.rotate(p.angle);ctx.scale(s,s);ctx.translate(-ROOT[0],-ROOT[1]);
   ctx.drawImage(atmospheric(raw,.52),0,0,512,768);
   ctx.drawImage(atmospheric(head,.52),(p.headFrame%8)*108,Math.floor(p.headFrame/8)*102,108,102,140,151,108,102);monkeys++;
  }
 }else{
  const img=atmospheric(raw,.18),h=v.length,w=img.width/img.height*h,rootX=[.586,.484,.438][v.kind];
  // Overlapping textured bands bend the foliage without moving its roof attachment.
  const bands=32;for(let i=0;i<bands;i++){const u=i/bands,sy=u*img.height,sh=Math.min(img.height-sy,img.height/bands+1.2);ctx.drawImage(img,0,sy,img.width,sh,-w*rootX+offset(u,v,time,reduced),u*h,w,sh/img.height*h);}
 }ctx.restore();
 }ctx.restore();return {visible,monkeys};
}
root.RustedRootworksFX={draw,motion,point,gripPoints,vines};
})(typeof window==='undefined'?globalThis:window);
