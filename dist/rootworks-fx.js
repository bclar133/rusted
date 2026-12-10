/* Rootworks ambient canopy. All coordinates are decorative; simulation owns time. */
(function(root){
'use strict';
const vines=Object.freeze([380,880,1530,2110,2680,3240,3870,4390,5020,5590,6220].map((x,i)=>Object.freeze({x,top:-48+(i*23)%77,length:280+(i*79)%210,phase:i*1.73,scale:[.68,.76,.62][i%3],monkey:[1,5,9].includes(i)})));
function point(v,u,t,reduced=false){return {x:(Math.sin(t*.67+v.phase+u*2.2)-Math.sin(t*.67+v.phase))*u*5*(reduced?.25:1)+Math.sin(u*6+v.phase)*u*8,y:v.top+u*v.length};}
// A paw holds its rung through most of a stroke, then reaches to the next.
function grip(t,phase,direction){const c=t*1.1+phase,k=Math.floor(c),f=c-k,q=Math.max(0,(f-.67)/.33),ease=q*q*(3-2*q);return direction*(k+ease)*9;}
function pose(v,t,reduced=false){
 const clock=t*(reduced?.35:1),angle=(clock+v.phase*2)*Math.PI/20,dir=Math.sin(angle),down=dir>=0;
 const u=.465-.225*Math.cos(angle),body=point(v,u,t,reduced),step=clock*1.1;
 // Remove the continuous climb from the step so hands linger against the vine.
 const offset=(phase)=>grip(clock,phase,dir)-dir*(step+phase)*9;
 const contacts=[[-25,0],[-11,.5],[18,.5],[30,0]].map(([dy,p])=>{const cu=u+(dy+offset(p))/v.length;return {u:cu,...point(v,cu,t,reduced)};});
 return {u,down,body:{x:body.x+15*v.scale,y:body.y},contacts,tail:Math.sin(clock*1.8+v.phase)*5,breath:Math.sin(clock*2)*.6};
}
function stroke(ctx,points,width,color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(...points[0]);for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);ctx.stroke();}
function orb(ctx,x,y,rx,ry,color){ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function monkey(ctx,v,t,reduced){
 const p=pose(v,t,reduced),s=v.scale,b=p.body,c='#183c36',edge='#35584a';ctx.save();ctx.lineCap='round';ctx.lineJoin='round';
 // A curled cable tail and jointed long limbs distinguish these from birds or foliage.
 ctx.strokeStyle=c;ctx.lineWidth=3*s;ctx.beginPath();ctx.moveTo(b.x+3*s,b.y+10*s);ctx.bezierCurveTo(b.x+43*s,b.y+30*s+p.tail,b.x+45*s,b.y-5*s,b.x+28*s,b.y+3*s);ctx.stroke();
 p.contacts.forEach((a,i)=>{const arm=i<2,start=[b.x+(i%2?4:-3)*s,b.y+(arm?-11:10)*s],bend=[b.x+(arm?14:17)*s+(i%2?5:-2)*s,(start[1]+a.y)/2];stroke(ctx,[start,bend,[a.x,a.y]],(arm?4:5)*s,c);orb(ctx,...bend,2.8*s,2.8*s,edge);orb(ctx,a.x,a.y,3*s,2*s,c);});
 orb(ctx,b.x,b.y,8*s,16*s,c);orb(ctx,b.x-2*s,b.y-20*s+p.breath,9*s,9*s,c);
 orb(ctx,b.x-11*s,b.y-20*s,3.7*s,4.3*s,c);orb(ctx,b.x+6*s,b.y-20*s,3.7*s,4.3*s,c);
 stroke(ctx,[[b.x+3*s,b.y-11*s],[b.x+5*s,b.y+4*s]],1*s,edge);
 // A dull face slit and shoulder rivet hint at machinery without glowing enemy eyes.
 stroke(ctx,[[b.x-8*s,b.y-22*s],[b.x-3*s,b.y-22*s]],1*s,'#61725a');orb(ctx,b.x+3*s,b.y-9*s,1.7*s,1.7*s,'#65735b');ctx.restore();
}
function draw(ctx,camera,width,time,reduced=false){
 ctx.save();ctx.lineCap='round';let visible=0,monkeys=0;
 for(const v of vines){const x=(v.x-camera)*.52+width*.12;if(x< -100||x>width+100)continue;visible++;ctx.save();ctx.translate(x,0);ctx.globalAlpha=.67;
 const pts=Array.from({length:33},(_,i)=>{const p=point(v,i/32,time,reduced);return [p.x,p.y];});stroke(ctx,pts,3.2,'#244d40');stroke(ctx,pts,1,'#6b7956');
 for(let i=1;i<21;i++){const u=i/21,p=point(v,u,time,reduced),side=i%2?1:-1;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(side*.72+Math.sin(time*.8+v.phase+i)*.035*(reduced?.25:1));ctx.fillStyle=i%3?'#305343':'#4c6550';ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(side*19,0,side*16,14);ctx.quadraticCurveTo(side*2,12,0,0);ctx.fill();ctx.restore();}
 if(v.monkey){monkey(ctx,v,time,reduced);monkeys++;}ctx.restore();
 }ctx.restore();return {visible,monkeys};
}
root.RustedRootworksFX={draw,point,pose,vines};
})(typeof window==='undefined'?globalThis:window);
