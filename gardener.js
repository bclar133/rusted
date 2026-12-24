(function(root){
'use strict'
function animator(assets){
const {sin,cos,atan2,hypot,PI,min,max,abs,sqrt,pow,exp,floor}=Math,T=2*PI;
const hero=assets.hero,cl=x=>max(0,min(1,x)),mix=(a,b,x)=>a+x*(b-a),s=x=>cl(x)**2*(3-2*cl(x)),r=x=>{let a=sin(x*451.93+7.31)*15772.4;return a-floor(a)};
const spec=[
[22,0,341,351],[365,17,363,330],[733,0,353,377],[1104,32,326,281],
[99,360,167,355],[392,360,279,358],[742,379,299,322],[1101,406,328,248],
[69,723,229,356],[412,722,244,350],[710,783,362,242],[1104,738,328,333],
[31,0,406,411],[441,12,452,394],[899,43,411,337],[1329,15,438,377],
[85,419,246,443],[487,424,282,439],[796,478,575,352],[1421,516,297,238]];
const sprites=spec.map(([x,y,w,h],i)=>{let cn=document.createElement('canvas');cn.width=w;cn.height=h;let a=cn.getContext('2d');a.drawImage(i<12?assets.parts:assets.worn,x,y,w,h,0,0,w,h);return cn})
let g;
const put=(n,x,y,w,h,a=0,px=.5,py=.5,flip=1,opacity=1)=>{
 g.save();g.translate(x,y);g.rotate(a);g.scale(flip,1);g.globalAlpha*=cl(opacity);g.drawImage(sprites[n],-px*w,-py*h,w,h);g.restore()
}
function line(x,y,X,Y,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
function oval(x,y,a,b,c,z=0){g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,z,0,T);g.fill()}
function fog(x,y,w,h,c,k){if(k<=0)return;let f=g.createRadialGradient(x,y,0,x,y,w);f.addColorStop(0,c);f.addColorStop(1,c+'00');g.save();g.translate(x,y);g.scale(1,h/w);g.translate(-x,-y);g.globalAlpha*=cl(k);g.fillStyle=f;g.fillRect(x-w,y-w,w*2,w*2);g.restore()}
function glow(...a){g.save();g.globalCompositeOperation='lighter';fog(...a);g.restore()}
function angle(x,y,X,Y){return atan2(x-X,Y-y)}
function bone(i,x,y,X,Y,w,start,end,flip=1){let d=hypot(X-x,Y-y);put(i,x,y,w,d/(end-start),angle(x,y,X,Y),.5,start,flip)}
function cable(x,y,X,Y,h){
 for(const [w,c,d] of [[25,'#221813',0],[20,'#744821',0],[16,'#2d2622',0],[4,'#b9915966',-5],[19,'#100d0c80',0]]){
 g.save();g.lineWidth=w;g.lineCap='butt';g.strokeStyle=c;if(w===19)g.setLineDash([2,10])
 g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x-10,y-h+d,X-10,Y-h+d,X,Y);g.stroke();g.restore()}}
function bolt(x,y,X,Y,k,u){
 const points=[];for(let j=0;j<14;j++){let v=j/13;let w=sin(v*PI)*13;points.push([mix(x,X,v)+w*(r(j+k)-.5),mix(y,Y,v)+w*(r(j-k)-.5)])}
 g.save();g.globalAlpha=cl(u);g.globalCompositeOperation='lighter';g.beginPath();for(let p of points)g.lineTo(...p)
 for(let [w,c] of [[11,'#00b5bb42'],[5,'#0cffe978'],[1.9,'#eafffe']]){g.strokeStyle=c;g.lineWidth=w;g.stroke()}g.restore()
}
function burst(x,y,t,force=1,metal=false){
 if(t<0||t>1.5)return
 g.save();g.globalAlpha*=cl(1.4-t);for(let i=0;i<42;i++){
 let vx=(r(i)-.5)*570*force,vy=-(110+365*r(i+8))*force;
 let X=x+t*vx,Y=y+vy*t+550*t*t;if(Y>725)continue;
 if(metal&&i%3===0){let a=7+21*r(i*3);g.save();g.translate(X,Y);g.rotate(i+t*12);g.beginPath();g.moveTo(-a/2,-a*.3);g.lineTo(a/2,-a*.45);g.lineTo(a*.15,a*.36);g.lineTo(-a*.33,a*.44);g.closePath();g.fillStyle=i%2?'#365048':'#8c4831';g.fill();g.strokeStyle='#e5aa60';g.lineWidth=2;g.stroke();g.restore()}
 else{line(X,Y,X-.03*vx,Y-.03*(vy+1100*t),2.5,'#fff5a5');glow(X,Y,9,9,'#ff8626',.75)}
 }g.restore();glow(x,y,175,125,'#ffa126',exp(-t*14))
}
function smoke(x,y,t,u,fire){
 if(u<=0)return;
 for(let i=0;i<18;i++){let p=(t*.64+i/18)%1;
 fog(x+sin(5*p+i*41)*p*38+40*p,y-p*156,18+38*p,26+39*p,fire?'#382e29':'#fcf6d9',u*.52*sin(p*PI))}
 if(fire){glow(x,y,75,92,'#ff5711',u*.65)
 for(let i=0;i<34;i++){let p=(t*1.96+i/34)%1,dx=sin(i*175.1)*(18-p*10)+8*sin(9*t+i*.2)*p;glow(x+dx,y-p*64,12-6*p,25-13*p,'#ff5509',u*(1-p)*.82)}}
}
function spring(x,y,u){g.save();g.globalAlpha*=u;glow(x,y,51,27,'#00ffe3',.55);for(let i=-1;i<=1;i++){for(let a of [-1,1])line(x+i*18,y-4,x+i*18+7*a,y+3,3.5,'#94fff8')}g.restore()}
function socket(iris,rest,t){
 // Six shutter segments sweep towards the housing. Keep the frame stationary.
 if(iris>0){
 g.save();g.beginPath();g.arc(0,0,54,0,T);g.clip();put(11,0,0,120,120)
 for(let i=0;i<6;i++){g.save();g.rotate(i*T/6);g.translate(62*iris,0);g.rotate(.34*iris);g.beginPath();g.moveTo(0,0);g.arc(0,0,69,-.54,.54);g.closePath();g.clip();g.rotate(-i*T/6);put(1,0,0,250,223,0,.405,.554);g.restore()}g.restore();
 glow(0,0,82,82,'#ffab19',iris*(.23+.12*cos(t*15)))
 }
 glow(0,0,72,73,'#b4fc4a',rest*.69)
}
function backing(t,heat,sun){
 g.drawImage(assets.arena,0,0,1672,941)
 g.fillStyle='rgba(19,17,36,'+(.06+heat*.25)+')';g.fillRect(0,0,1672,940)
 let pulse=pow(.5+.5*sin(t*6),5)+.35*pow(.5+.5*sin(6*t-1.55),18)
 glow(591,203,260,240,'#ff3809',(.3+.50*heat)*pulse)
 glow(450,22,760,870,'#ffe4ab',sun*.43)
 for(let i=0;i<86;i++){
 let p=(i*.318+t*(.031+.032*r(i)))%1,x=1672*r(i*67)+16*sin(t*1.3+i),y=911-p*890;
 let a=sin(p*PI)*(.67+.29*cos(t*3+i));glow(x,y,3+3*r(i),5,'#ffe99d',a);oval(x,y,1.45,1.6,'rgba(255,239,174,'+a+')')}
 for(let i=0;i<11;i++)glow(135+i*142,905,125,122,'#ff6510',.16+.1*sin(9*t+i*7))
}
function meter(n,t){
 g.save();g.translate(836,885)
 function rect(x,y,w,h,d,c,b,l){g.beginPath();g.roundRect(x,y,w,h,d);g.fillStyle=c;g.fill();g.lineWidth=l;g.strokeStyle=b;g.stroke()}
 rect(-266,-31,532,62,31,'#0d1c1cf5','#623b17',7);rect(-264,-30,528,60,30,'#172122','#ebbc69',2)
 rect(-147,-48,294,40,20,'#1b2220','#c28e47',2)
 g.fillStyle='#ffe9ae';g.textAlign='center';g.font='bold 20px Georgia,serif';g.fillText('THE LAST GARDENER',0,-19)
 for(let i=0;i<6;i++){let x=(i-2.5)*69+14*(floor(i/2)-1)
 rect(x-31,-5,62,23,10,'#100e0e','#be874c',2)
 if(i<n){rect(x-28,-2,56,17,8,'#cf2e1b','#f47643',1.4);glow(x,6,41,17,'#ff5012',.55);line(x-19,1,x+19,1,1.8,'#ffcc89')}
 else{line(x-9,-3,x+2,6,1.3,'#7d6855');line(x+2,6,x-4,15,1.3,'#7d6855');line(x+2,6,x+11,7,1.3,'#7d6855')}
 }
 for(let i of [-1,1]){g.save();g.scale(i,1);for(let j=0;j<3;j++)oval(271+12*j,-10*j+3,12,5,'#c1934c',-.64+j*.2);g.restore()}
 g.restore()
}
function frame(ctx,w,reduced){
 g=ctx;g.save();g.scale(1280/1672,720/941)
 g.lineCap='round';g.lineJoin='round'
 const b=w.boss,state=b.state,laser=state==='laser',final=state==='down',right=b.side>0,st=b.side
 const t=b.clock,phase=b.phase,cells=b.hp
 const miss=state==='miss',hit=state==='hit'||final
 const u=state==='aim'?b.timer-[1.65,1.32,1.14][phase]:state==='open'||miss?b.timer:hit?b.stun+b.timer:-60
 const h=final?(w.outro?2+w.outro:min(b.timer,2)):hit||miss?b.timer:-60
 const at=(v,a,b)=>s((v-a)/(b-a)),S=(a,b)=>at(u,a,b),H=(a,b)=>at(h,a,b),L=(a,c)=>at(b.timer,a,c);
 const reach=S(-.31,0)-H(.2,.96),wind=S(-1.46,-.47)-S(-.33,-.06)
 const charge=miss?0:S(.08,.31)-H(-.03,.04),iris=miss?0:S(.16,.7)-H(.05,.43)
 const recoil=miss?0:H(-.04,.13)-H(.17,.68),drop=final?H(.25,1.21):0,revive=final?H(2.2,3.06):0,lift=final?H(4.04,5.63):0
 const plate=(b.target||432)*1672/1280,impact=hit&&h>=0?sin(23*h)*exp(-h*4):0
 const heat=phase*.4*(1-revive)
 const deploy=laser?L(.36,1.23)-L(3.1,3.48):phase===2?.59*(1-drop):0
 const aim=laser?L(.91,1.71)-L(2.81,3.52):0,fire=laser?L(1.82,1.89)-L(2.48,2.63):0
 const kick=laser?L(1.83,1.93)-L(1.98,2.29):0;
 const breath=sin(T*t/3.2)*(1-drop),brace=reach*(1-.15*S(.14,.41)),knee=final&&h>1.12?sin(22*(h-1.12))*exp(-7*(h-1.12)):0;
 const X=879+6*breath+st*(32*brace-35*wind-53*recoil+impact*12)-37*drop-18*kick,
 Y=494+6*breath+48*brace-23*wind-18*recoil+118*drop-21*lift+13*knee+6*aim;
 const rot=.025*breath+st*(-.15*brace+.115*wind+.24*recoil+.08*impact)-drop*.125+.06*kick;
 function point(x,y){return [X+x*cos(rot)-y*sin(rot),Y+x*sin(rot)+y*cos(rot)]}
 const closed=phase===2;
 backing(reduced?0:b.clock,heat,revive)
 // Leave the spent bloom on its perch with an unlit glass bulb.
 if(w.bloomCooldown.A){g.save();g.beginPath();g.arc(1545,212,17,0,T);g.clip();g.filter='saturate(0) brightness(.46)';g.drawImage(assets.arena,0,0,1672,941);g.restore()}
 const palm=final?H(1.72,2):0
 let handX=mix(610,606,lift),handY=mix(703,509,lift)-4*sin(lift*PI)
 if(state==='open'){
  glow(X,Y-18,73,62,'#ffbf41',.53+.25*sin(t*8))
  const cy=Y-101+sin(t*7)*5
  line(X-12,cy,X,cy+12,5,'#fff7b2');line(X,cy+12,X+12,cy,5,'#fff7b2')
 }
 if(state==='aim'){
  g.save();g.globalAlpha=b.lock?1:.74;oval(plate,716,95,16,'#f74e2544')
  g.strokeStyle=b.lock?'#ff411d':'#ffe78b';g.lineWidth=5;g.beginPath();g.ellipse(plate,716,94,16,0,0,T);g.stroke()
  glow(plate,709,118,40,'#ff3e08',.55+.25*sin(20*t))
  if(b.lock){g.fillStyle='#bd2a1e';g.beginPath();g.moveTo(plate-13,591);g.lineTo(plate,611);g.lineTo(plate+13,591);g.fill()}
  g.restore()
 }
 g.save()
 
 fog(868,721,325,22,'#231407',.85)
 for(let side of [-1,1]){
 g.save();g.beginPath();g.rect(0,0,1672,723);g.clip();const ax=877+side*104,ay=692,[hx,hy]=point(67*side,55);
 const kx=(ax+hx)/2+side*(27+12*brace+53*drop),ky=611+brace*27+drop*31;
 bone(8,hx,hy,kx,ky,92,.21,.81,side<0?1:-1)
 bone(phase===2?17:9,kx,ky,ax,ay+5,103,.2,.91,side<0?1:-1)
 put(10,ax-10,696,150,75,0,.5,.54,side<0?1:-1);g.restore()
 }
 g.save();g.translate(X,Y);g.rotate(rot)
 cable(-10,-63,95,-37,165+3*breath);cable(34,-69,121,-13,159-4*breath)
 put(1,13,31,199,185,.04);g.restore()
 let arc=[]
 function arm(side){
 const sign=side<0?1:-1,active=st===side,motion=active?reach:0,up=active?wind:0;
 const [ax,ay]=point(133*side,-48)
 let ex=ax+51*side,ey=ay+96, fx=ex-12*side,fy=ey+120;
 if(active){
 // The elbow leads, then the knuckles descend. Stop the hand against the pad.
 let path=S(-.35,0)
 ex=mix(ex,X+side*217,up+motion*.7);ey=mix(ey,Y-32,up)
 let raised=S(-1.42,-.42)-H(.17,.95)
 let tx=mix(885+side*255,plate,path)+side*25*sin(PI*path)
 let ty=mix(309,689,path*path)
 fx=mix(fx,tx,raised);fy=mix(fy,ty,raised)
 let sweep=S(-1.42,-.42)
 fx+=side*134*sin(PI*sweep)
 // Two joint hydraulic arm, physical elbow and minimum length piston
 const vx=fx-ax,vy=fy-ay,D=hypot(vx,vy),q=vy/D,p=vx/D
 const len=max(122,D*.49),span=max(131,D*.515),along=(len*len-span*span+D*D)/(2*D)
 const lift=sqrt(max(0,len*len-along*along))*(2*s(sweep*6)*(1-H(.5,1.22))-1)*sign
 ex=ax+p*along+q*lift;ey=ay+q*along-p*lift
 ex=mix(ex,plate-side*71,motion);ey=mix(ey,597,motion)
 }else{fx+=side*(wind*33+reach*102);fy-=72*reach+24*wind;ex+=side*27*reach;ey-=14*reach}
 fy=min(690,fy)
 if(drop){
 ex=mix(ex,side<0?705:1054,drop);ey=mix(ey,side<0?655-lift*21:614,drop);
 fx=mix(fx,side<0?handX:1071,drop);fy=mix(fy,side<0?min(682+palm*21,handY):684,drop)
 }
 const d=angle(ex,ey,fx,fy);
 if(palm>0&&side<0)line(fx,fy,ex,ey,46,'#422317')
 bone(4,ax,ay,ex,ey,80,.16,.84)
 if(side<0)put(phase===2?14:2,ax,ay,167,166,rot+.13*up-.12*motion,.56,.59)
 else put(phase?15:3,ax,ay,159,146,rot-.09*up,.47,.54)
 let wx=mix(ex,fx,.84),wy=mix(ey,fy,.84)
 bone(phase===2||phase===1&&side>0?16:5,ex,ey,wx,wy,104,.14,.89,sign)
 if(side<0&&palm>0)put(18,fx,fy,112+palm*38,79,-.08*(1-lift)-.47*(1-palm),.69,.64,1,cl(palm*3))
 if(side>0||palm<1)put(6,fx,fy,87,89,d*(1-motion)*.68+(side<0?palm*1.4:0),.5,.60,sign,side<0?cl((.78-palm)*3):1)
 if(active){arc=[[fx,fy],[ex,ey],[ax,ay]];spring(fx,fy-29,charge)}
 }
 arm(-1);arm(1)
 g.save();g.translate(X,Y);g.rotate(rot)
 if(closed)put(13,0,0,265,226,0,.403,.53)
 else put(1,0,0,250,223,0,.405,.554)
 socket(iris,revive,t)
 g.restore()
 const [tx,ty]=point(6,-65),nod=rot+.035*sin(T*t/3.2)-.19*brace+.13*wind+.22*recoil-.28*drop+.15*lift+.025*revive*sin(5*t)
 g.save();g.translate(tx-9*lift,ty+4*lift);g.rotate(nod-.1*lift)
 put(closed?12:0,0,0,169,173,0,.52,.98)
 if(closed){
 let light=final?1-H(.49,1.12):1;
 for(let j=0;j<2;j++){const a=j?revive:max(light,revive),xx=j?1:-33,yy=j?-39:-35;
 if(a>0){glow(xx,yy,24,19,revive?'#ff9e17':'#ff2402',.7*a);oval(xx,yy,5.6*a,11*a,revive?'#ffd76d':'#ff4617',-.3)}}
 }else{glow(-36,-28,23,21,'#ff2513',.22+.38*wind);glow(0,-30,23,21,'#ff2513',.22+.38*wind)}
 g.restore()
 // Nested cannon, its local muzzle is the origin of both sight and beam.
 const barrel=laser&&HeartWorld.cannon(b)
 const [cx,cy]=barrel?[barrel.x,barrel.y]:point(147,-94),len=barrel?barrel.length:75+79*deploy,theta=barrel?barrel.theta:-.56+rot*.4;
 const mx=cx+cos(theta)*len,my=cy+sin(theta)*len,be=laser?L(1.14,1.34)-L(2.6,2.79):0;
 if(drop<.99){
 g.save();g.globalAlpha=1-drop;g.translate(cx,cy);g.rotate(theta)
 const tube=g.createLinearGradient(0,-25,0,25)
 ;['#170f0d','#ce863d','#ffdc86','#a26323','#5c2d15','#3a2017','#ba7137'].forEach((v,j)=>tube.addColorStop(j/6,v))
 line(0,0,len*.71,0,53,'#30221b');line(0,0,len*.71,0,49,tube)
 for(let z=12;z<len-51;z+=14)line(z,-24,z,24,5,'#55301a')
 put(7,len,0,124,93,.26,.8,.36)
 glow(len,0,41,45,'#ff6a0d',max(be,.52*deploy))
 if(be){oval(len,0,14,21,'rgba(255,204,74,'+be+')',-.07)}
 g.restore()
 }
 if(be){
  const x1=barrel.end,y1=698
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=be
  const beam=(width,col)=>{line(mx,my,x1,y1,width,col);line(x1,y1,b.beamSide<0?-10:1710,y1,width,col)}
  beam(2,'#ff5c35')
  if(fire){
   g.globalAlpha=fire
   for(let [w,c] of [[66,'#df330425'],[38,'#ff49055a'],[18,'#ff7f13'],[8,'#fff3cc']])beam(w,c)
   glow(mx,my,112,105,'#ff7018',fire);glow(x1,y1,110,36,'#ff5716',fire)
  }g.restore()
 }
 if(phase>0)smoke(cx+34,cy+3,t,(1-drop)*.9,closed)
 if(revive)put(19,cx+17,cy-1,72*revive,54*revive,sin(t*4)*.068,.32,.97)
 if(charge>0){for(let j=0;j<3;j++)bolt(...arc[j],...(arc[j+1]||[X,Y]),j*97+floor(20*t),charge*.92);glow(plate,711,128,36,'#00fff2',charge*.7)}
 if(!reduced){
  burst(plate,719,u,.78)
  if(hit)burst(X,Y,h,.98,b.broken||final)
  if(hit&&b.broken&&h<1){
   burst(cx,cy,h,.87,true)
   const xx=(phase===1?1021:731)+(phase===1?257:-252)*h,yy=449-322*h+723*h*h
   if(yy<708)put(phase===1?3:2,xx,yy,151,150,(phase===1?1:-1)*h*7,.5,.5,1,cl(1-h/1.15))
  }
  if(final)burst(822,717,h-1.13,.63)
 }
 g.restore()
 if(w.outro){
  const v=cl((h-2)/.86)
  hero(g,mix((w.player.x-w.plan.base)*1672/1280,handX-44,v),mix(724,handY-29,v)-400*v*(1-v),1.31,h,
    {dir:1,air:sin(PI*v),vy:(v-.5)*690,reach:H(5.19,5.95),tilt:-.18-.14*lift})
 }else{
  meter(cells,b.clock)
  for(const q of b.waves){
   let x=q.x*1.306;glow(x,710,61,52,'#ff5014',1);line(x,671,x,719,7,'#ffe3a0')
   for(let j=1;j<14;j++)glow(x-Math.sign(q.v)*j*5,714-j*2,10,20,'#ff7307',1-j/14)
  }
  for(const q of b.fires){
   let x=q.x*1.306,y=q.y*1.306
   if(q.t<.94){oval(x,y,58,9,'#ff5a2488');line(x-50,y,x-50+100*q.t/.94,y,6,'#fff09a')
    line(x,y-128,x,y,2,'#ff6922')}
   else{glow(x,y-51,89,119,'#ff5421',1);line(x,y-107,x,y,26,'#ffb42e');burst(x,y,q.t-.94,.65)}
  }
 }
 g.restore()
}
return frame
}

root.GardenerRig=animator
})(window)
