/* Animated pressure-jet VFX: advected refraction texture, turbulent volume and ballistic spray. */
(function(root){
'use strict';
const fract=x=>x-Math.floor(x),mix=(a,b,t)=>a+(b-a)*t;
function hash(x,y){let n=Math.imul(x,374761393)+Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;}
function noise(x,y){const ix=Math.floor(x),iy=Math.floor(y);let a=x-ix,b=y-iy;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(hash(ix,iy),hash(ix+1,iy),a),mix(hash(ix,iy+1),hash(ix+1,iy+1),a),b);}

const saturate=x=>Math.max(0,Math.min(1,x));
// A seamless, time-of-flight texture. The transverse folds refract the dark
// arches and pale skylight. Fine ripples break up the brightest highlights.
function makeTexture(){
 const c=document.createElement('canvas');c.width=128;c.height=2048;
 const g=c.getContext('2d'),im=g.createImageData(128,1024);
 for(let y=0;y<1024;y++)for(let x=0;x<128;x++){
  const v=x/127*2-1;
  const f=(a,b)=>mix(noise(a,y*b),noise(a,(y-1024)*b),y/1024);
  const swirl=f(x*.032,.014),xx=x+18*swirl+5*f(x*.1,.045);
  const fold=f(xx*.078,.027),grain=f(xx*.22,.104),mist=f(x*.46,.29);
  const normal=.62*fold+.26*grain+.12*mist+.10*v;
  const white=saturate((normal-.55)*5.2);
  const glint=saturate(1-Math.abs(normal-.522)*46)*saturate((grain-.29)*2.4);
  const caustic=saturate(.81*white+.57*glint+.26*grain+.12*mist+.16*Math.abs(v));
  const k=4*(x+128*y);
  im.data[k]=33+222*caustic;im.data[k+1]=100+155*caustic;im.data[k+2]=113+142*caustic;
  im.data[k+3]=saturate((1-Math.abs(v))*9)*(128+115*caustic);
 }
 g.putImageData(im,0,0);g.putImageData(im,0,1024);return c;
}
function makeMist(){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#d6eeeacc');r.addColorStop(1,'#d6eeea00');g.fillStyle=r;g.fillRect(0,0,64,64);return c;}
let texture=null,mist=null;
function draw(ctx,ox,oy,drop,time,reduced=false){
 if(!texture){texture=makeTexture();mist=makeMist();}

 // Material labelled by emission time follows gravity. Speed increases
 // downstream, so a packet gets longer and its cross section contracts.
 const t=time*(reduced?.58:1),motion=reduced?.32:1,run=242,flight=.79;
 const endX=ox+run,endY=oy+drop;
 const point=u=>{
  const age=u-t/flight;
  const xx=noise(age*13,2)-.5,rough=noise(age*52,6)-.5;
  const dx=run,dy=drop*(.032+1.936*u),speed=Math.hypot(dx,dy);
  const nx=-dy/speed,ny=dx/speed;
  const shift=motion*(xx*14+rough*5)*u;
  const x=ox+run*u+nx*shift,y=oy+drop*u*(.032+.968*u)+ny*shift;
  const radius=17.8*Math.sqrt(run/speed)*(1+motion*(.13+u*.32)*(noise(age*26,4)-.5));
  return {x,y,nx,ny,r:radius,age};
 };
 ctx.save();
 const steps=96,pts=Array.from({length:steps+1},(_,i)=>point(i/steps));
 ctx.beginPath();
 for(const side of [1,-1])for(let i=0;i<=steps;i++){
  const p=pts[side>0?i:steps-i],r=p.r*side*(1+motion*.23*(noise(p.age*71,side)-.5));
  const x=p.x+p.nx*r,y=p.y+p.ny*r;
  if(side>0&&!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
 }
 ctx.closePath();
 const volume=ctx.createLinearGradient(ox,oy,ox+run,endY);
 volume.addColorStop(0,'#37818cb0');volume.addColorStop(.28,'#80c5cc91');volume.addColorStop(1,'#bbdfde64');
 ctx.fillStyle=volume;ctx.fill();ctx.save();ctx.clip();
 for(let i=0;i<steps;i++){
  const a=pts[i],b=pts[i+1],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);
  const row=fract(a.age*.57)*1024,span=.57*1024/steps;
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx)-Math.PI/2);
  ctx.drawImage(texture,0,row,128,span*(1+1/len),-a.r*1.08,-.4,2.16*a.r,len+1);
  ctx.restore();
 }
 ctx.restore();
 // Elongated, broken strands peel away from the accelerating core.
 ctx.lineCap='round';
 for(let i=0;i<(reduced?72:190);i++){
  const side=hash(i,3)<.5?-1:1,edge=i%3===0;
  const u=fract(t/flight+hash(i,5)*1.7);
  const offset=side*(edge?1+u*hash(i,7)*.76:hash(i,9)*.97);
  const length=(.006+hash(i,11)**2*.068)*(edge?.71:1);
  ctx.beginPath();
  for(let j=0;j<=5;j++){
   const v=Math.min(1,u+j/5*length),p=point(v);
   const r=p.r*offset+motion*(1+3*v)*(noise(p.age*53,i)-.5);
   const x=p.x+r*p.nx,y=p.y+r*p.ny;
   if(!j)ctx.moveTo(x,y);else ctx.lineTo(x,y);
  }
  const a=(edge?.36:.46)*hash(i,12)*saturate((1-u)*15);
  ctx.strokeStyle=i%7===1?'rgba(18,90,103,'+a+')':'rgba(223,251,252,'+a+')';
  ctx.lineWidth=.35+hash(i,16)**3*1.55;ctx.stroke();
 }
 // Shade the root of the moving stream where the daylight is occluded.
 ctx.save();
 const shadow=ctx.createLinearGradient(ox,oy,ox+49,oy);
 shadow.addColorStop(0,'#081a20e8');shadow.addColorStop(.48,'#0b252956');shadow.addColorStop(1,'#0d2b3000');
 ctx.fillStyle=shadow;ctx.fillRect(ox,oy-20,49,53);ctx.restore();
 // Spray breaks away from the accelerating jet and follows short ballistic arcs.
 for(let i=0;i<(reduced?32:184);i++){
  const release=.18+hash(i,31)*.78,p=point(release),life=.18+hash(i,34)*.29,age=fract(t*(1.5+hash(i,37)) +hash(i,40))*life;
  const side=hash(i,43)>.5?1:-1,normalSpeed=side*(18+hash(i,46)*66);
  const vx=run/flight+p.nx*normalSpeed,vy=drop*(.032+1.936*release)/flight+p.ny*normalSpeed;
  const x=p.x+p.nx*p.r*side+vx*age,y=p.y+p.ny*p.r*side+vy*age+drop*.968*(age/flight)**2;
  if(y>endY+3)continue;const alpha=(1-age/life)*(.4+hash(i,49)*.44);
  ctx.strokeStyle=`rgba(214,239,233,${alpha})`;ctx.lineWidth=.65+hash(i,52)*.75;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+vx*.005,y+(vy+1.936*drop*age/(flight*flight))*.005);ctx.stroke();
 }
 // Churning foam, radial splashes, expanding rings, and diffuse impact mist.
 for(let i=0;i<84;i++){
  const angle=hash(i,60)*Math.PI*2,pulse=fract(t*(.75+hash(i,63)) +hash(i,66));
  const radius=4+pulse*(25+hash(i,69)*17),x=endX+Math.cos(angle)*radius,y=endY+Math.sin(angle)*radius*.22;
  ctx.fillStyle=`rgba(221,241,231,${(.37+hash(i,72)*.46)*(1-pulse)})`;ctx.beginPath();ctx.ellipse(x,y,1.3+hash(i,75)*3.1, .7+hash(i,78)*1.1,angle*.08,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<(reduced?8:46);i++){
  const life=.4+hash(i,80)*.35,age=fract(t*(.9+hash(i,83))+hash(i,86))*life,vx=(hash(i,89)-.5)*145,vy=-(28+hash(i,92)*95);
  const x=endX+vx*age,y=endY+vy*age+145*age*age;if(y>endY+5)continue;
  ctx.fillStyle=`rgba(227,245,238,${(1-age/life)*.5})`;ctx.beginPath();ctx.arc(x,y,.7+hash(i,95)*.9,0,Math.PI*2);ctx.fill();
 }
 for(let i=0;i<4;i++){const f=fract(t*.6+i/4);ctx.strokeStyle=`rgba(190,226,215,${(1-f)*.33})`;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(endX,endY,13+f*67,3+f*13,0,0,Math.PI*2);ctx.stroke();}
 ctx.globalAlpha=.145;for(let i=0;i<7;i++){const size=36+hash(i,101)*44,x=endX+(hash(i,104)-.5)*65+Math.sin(t*.7+i)*8,y=endY-15-hash(i,107)*37;ctx.drawImage(mist,x-size/2,y-size/2,size,size);}
 ctx.restore();
}
root.RustedWaterFX={draw};
})(typeof window!=='undefined'?window:globalThis);
