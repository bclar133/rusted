/* Animated pressure-jet VFX: advected refraction texture, turbulent volume and ballistic spray. */
(function(root){
'use strict';
const fract=x=>x-Math.floor(x),mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hash(ix,iy),hash(ix+1,iy),a),mix(hash(ix,iy+1),hash(ix+1,iy+1),a),b);}
function makeTexture(){
 const c=document.createElement('canvas');c.width=96;c.height=1024;const g=c.getContext('2d'),im=g.createImageData(96,512);
 for(let y=0;y<512;y++)for(let x=0;x<96;x++){
  const across=(x-47.5)/47.5,edge=Math.max(0,1-Math.abs(across));
  const curl=noise(x*.068+Math.sin(y*.035)*1.4,y*.052),fine=noise(x*.23,y*.19),foam=Math.max(0,(curl*.72+fine*.28-.49)*3.2);
  const ridge=Math.max(0,1-Math.abs(across-.36*Math.sin(y*.065+curl*4))/.13);
  const light=Math.min(1,foam*.65+ridge*.38),i=(y*96+x)*4;
  im.data[i]=Math.round(78+light*171);im.data[i+1]=Math.round(146+light*106);im.data[i+2]=Math.round(158+light*95);
  im.data[i+3]=Math.round(Math.min(1,edge*7)*(105+foam*85+ridge*35));
 }
 g.putImageData(im,0,0);g.putImageData(im,0,512);return c;
}
function makeMist(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#d6eeeacc');r.addColorStop(1,'#d6eeea00');g.fillStyle=r;g.fillRect(0,0,64,64);return c;}
let texture=null,mist=null;
function draw(ctx,ox,oy,drop,time,reduced=false){
 if(!texture){texture=makeTexture();mist=makeMist();}
 const t=time*(reduced?.65:1),motion=reduced?.25:1,endX=ox+175,endY=oy+drop;
 const point=u=>{
  const curl=(noise(u*9-t*1.8,3.7)-.5)*u*10*motion;
  const fall=Math.max(0,(u-.08)/.92);
  const x=ox+175*u+curl,y=oy+drop*fall*fall+Math.sin(u*23-t*11)*u*1.8*motion;
  const dx=175,dy=2*drop*fall/.92,len=Math.hypot(dx,dy);
  const radius=(15/Math.sqrt(1+u*2))*(1+(noise(u*24-t*4,7)-.5)*.32*u);
  return {x,y,nx:-dy/len,ny:dx/len,r:radius};
 };
 ctx.save();
 // A single continuous refracting volume, with irregular edges rather than separate ribbons.
 const steps=64,points=Array.from({length:steps+1},(_,i)=>point(i/steps));
 ctx.beginPath();for(let i=0;i<=steps;i++){const p=points[i],x=p.x+p.nx*p.r,y=p.y+p.ny*p.r;if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);}
 for(let i=steps;i>=0;i--){const p=points[i];ctx.lineTo(p.x-p.nx*p.r,p.y-p.ny*p.r);}ctx.closePath();
 const volume=ctx.createLinearGradient(ox-18,oy,ox+120,endY);volume.addColorStop(0,'#b8e4dd9e');volume.addColorStop(.38,'#82c3c56b');volume.addColorStop(1,'#c6e6e269');ctx.fillStyle=volume;ctx.fill();
 ctx.save();ctx.clip();
 // Texture travels through the volume; increasing downstream speed suggests acceleration.
 for(let i=0;i<steps;i++){
  const a=points[i],b=points[i+1],u=(i+.5)/steps,dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)+1.2;
  const row=fract(u*1.82-t*(.68+u*.19))*512;
  ctx.save();ctx.translate((a.x+b.x)/2,(a.y+b.y)/2);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);
  ctx.drawImage(texture,0,row,96,16,-(a.r+b.r)/2,-length/2,a.r+b.r,length);ctx.restore();
 }
 // Short broken specular glints travel with the flow, avoiding solid outlined streaks.
 ctx.lineCap='round';
 for(let i=0;i<78;i++){
  const u=fract(t*(.62+hash(i,9)*.32)+hash(i,12)),p=point(u),across=(hash(i,15)-.5)*1.65;
  const speed=Math.hypot(175,2*drop*u),dx=175/speed,dy=2*drop*u/speed;
  const len=1.5+hash(i,18)*6,alpha=.17+hash(i,21)*.35;
  ctx.strokeStyle=`rgba(232,249,244,${alpha})`;ctx.lineWidth=.45+hash(i,24)*.8;ctx.beginPath();ctx.moveTo(p.x+p.nx*p.r*across,p.y+p.ny*p.r*across);ctx.lineTo(p.x+p.nx*p.r*across+dx*len,p.y+p.ny*p.r*across+dy*len);ctx.stroke();
 }
 ctx.restore();
 // Spray breaks away from the accelerating jet and follows short ballistic arcs.
 for(let i=0;i<(reduced?16:100);i++){
  const release=.18+hash(i,31)*.78,p=point(release),life=.18+hash(i,34)*.29,age=fract(t*(1.5+hash(i,37)) +hash(i,40))*life;
  const side=hash(i,43)>.5?1:-1,normalSpeed=side*(18+hash(i,46)*66);
  const vx=145+p.nx*normalSpeed,vy=2*drop*release*.78+p.ny*normalSpeed;
  const x=p.x+p.nx*p.r*side+vx*age,y=p.y+p.ny*p.r*side+vy*age+230*age*age;
  if(y>endY+3)continue;const alpha=(1-age/life)*(.26+hash(i,49)*.37);
  ctx.strokeStyle=`rgba(214,239,233,${alpha})`;ctx.lineWidth=.65+hash(i,52)*.75;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+vx*.009,y+(vy+460*age)*.009);ctx.stroke();
 }
 // Churning foam, radial splashes, expanding rings, and diffuse impact mist.
 for(let i=0;i<44;i++){
  const angle=hash(i,60)*Math.PI*2,pulse=fract(t*(.75+hash(i,63)) +hash(i,66));
  const radius=4+pulse*(25+hash(i,69)*17),x=endX+Math.cos(angle)*radius,y=endY+Math.sin(angle)*radius*.22;
  ctx.fillStyle=`rgba(221,241,231,${(.18+hash(i,72)*.27)*(1-pulse)})`;ctx.beginPath();ctx.ellipse(x,y,1.3+hash(i,75)*3.1, .7+hash(i,78)*1.1,angle*.08,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<(reduced?8:46);i++){
  const life=.4+hash(i,80)*.35,age=fract(t*(.9+hash(i,83))+hash(i,86))*life,vx=(hash(i,89)-.5)*145,vy=-(28+hash(i,92)*95);
  const x=endX+vx*age,y=endY+vy*age+145*age*age;if(y>endY+5)continue;
  ctx.fillStyle=`rgba(227,245,238,${(1-age/life)*.5})`;ctx.beginPath();ctx.arc(x,y,.7+hash(i,95)*.9,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<4;i++){const f=fract(t*.6+i/4);ctx.strokeStyle=`rgba(190,226,215,${(1-f)*.33})`;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(endX,endY,13+f*67,3+f*13,0,0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=.08;for(let i=0;i<7;i++){const size=36+hash(i,101)*44,x=endX+(hash(i,104)-.5)*65+Math.sin(t*.7+i)*8,y=endY-15-hash(i,107)*37;ctx.drawImage(mist,x-size/2,y-size/2,size,size);}
 ctx.restore();
}
root.RustedWaterFX={draw};
})(typeof window!=='undefined'?window:globalThis);
