/* Rusted articulated figures. Authored pivots use the full size source sheets.
   Runtime sheets are half size. Poses change only with simulation time. */
(function(root){
'use strict'
function createCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const pi=Math.PI, tau=2*pi, {min,max,sin,cos,atan2,hypot}=Math
const sat=x=>min(1,max(0,x)),mix=(a,b,k)=>a+(b-a)*k,smooth=u=>u*u*(3-2*u)
function glow(g,x,y,r,col,opacity){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col+'00');g.save();g.globalAlpha*=opacity;g.fillStyle=f;g.fillRect(x-r,y-r,2*r,2*r);g.restore()}
const specs={
player:{
 head:[48,12,470,464,258,445],chest:[590,30,384,440,775,393],
 fore:[1120,5,315,479,1292,82,1277,379],arm:[130,523,247,456,236,634,275,908],
 thigh:[613,483,275,510,739,604,740,901],shin:[1096,504,280,355,1219,593,1214,846],
 foot:[1089,800,362,206,1214,846],eye:[[346,315,24,42],[455,309,14,41]],
 scale:[.073,.050,.030,.032,.034,.038,.043],ankle:5.85,hip:22.4,reach:9.75},
warden:{
 head:[15,48,531,397,266,336],chest:[585,16,410,460,793,398],
 fore:[1094,4,385,476,1170,72,1368,396],arm:[115,495,260,480,215,611,254,906],
 thigh:[617,485,272,505,707,590,730,910],shin:[1098,486,264,378,1227,566,1198,837],
 foot:[1069,801,403,187,1198,837],eye:[[402,269,11,21],[457,265,10,20]],
 scale:[.079,.069,.044,.039,.040,.047,.047],ankle:5.68,hip:30,reach:13.1}
}
function cut(asset,p,far=false,shrink=1){
 const [x,y,w,h]=p.map(n=>n*.5);let a=createCanvas(Math.ceil(w*shrink),Math.ceil(h*shrink)),k=a.getContext('2d')
 k.imageSmoothingQuality='high';k.drawImage(asset,x,y,w,h,0,0,a.width,a.height)
 if(far){k.globalCompositeOperation='source-atop';k.fillStyle='#09202378';k.fillRect(0,0,a.width,a.height)}
 return a
}
function rig(name,art,shrink=.52){
 const s=specs[name],w=name==='warden',parts={};
 ;['head','chest','fore','arm','thigh','shin','foot'].forEach((n,i)=>{
 let p=s[n],a=cut(art,p,false,shrink),back=cut(art,p,true,shrink)
 parts[n]=(g,x,y,theta,far=false,length=0)=>{
 let sc=s.scale[i],angle=0
 if(p.length>6){let dx=p[6]-p[4],dy=p[7]-p[5];angle=-atan2(dx,dy);if(length)sc=length/hypot(dx,dy)}
 g.save();g.translate(x,y);g.rotate(theta-angle);g.scale(sc,sc);g.translate(-p[4],-p[5]);g.drawImage(far?back:a,...p.slice(0,4))
 }
 })
 function draw(g,x,y,size,t,pose={}){
 const {speed=0,dir=1,dist=0,air=0,vy=0,crouch=0,tilt=0,reach=0,alert=0,fall=0,sleep=0,hit=0}=pose
 const run=sat(speed/(w?36:235)),stride=w?42:78,cycle=(dist/stride+.08)%1,
 walk=run*(1-air),bounce=sin(t*(w?2.8:3.65)),swing=cos(tau*cycle+(w?-.22:.74)),
 lift=cos(2*tau*(cycle-(w?.29:.137))),blink=max(sleep,sat(1-Math.abs((t+.54)%3.4-2.7)*12))
 let pelvis=-s.hip+.4*bounce+((w?.8:1.55)*lift+(w?0:.85))*walk+crouch*4.3+sleep*7+air*1.25
 let bodyTilt=tilt+(w?.04:.21)*walk+.04*air+.009*bounce-.12*alert+.46*sleep
 const R=(k,tx,ty)=>[tx*cos(k)-ty*sin(k),pelvis+ty*cos(k)+tx*sin(k)]
 let neck=R(bodyTilt,w?1:0,w?-23.7:-15.3)
 const paint=(piece,x,y,a,far=false,l=0)=>{parts[piece](g,x,y,a,far,l);g.restore()}
 function leg(z){
 const far=z===1,hipX=z*(w?4.8:4.1),q=(cycle+(far?.5:0))%1,duty=w?.58:.28
 let u=sat((q-duty)/(1-duty)), extension=sin(u*pi)
 let dx=q<duty?stride*(duty/2-q):stride*(duty/2)*(2*smooth(u)-1)-(w?1.5:4.2)*sin(tau*u)
 let fx=mix(hipX*1.32,dx+hipX*.87,walk),fy=-s.ankle-(w?5.5:10.4)*extension*walk
 let k=atan2(vy,550),a=(w?.13:.72)*walk*sin(2*pi*u)*extension
 if(air){fx=mix(fx,hipX+z*(8.2+3.5*k),air);fy-=air*(5.3-z*(1+2.4*k));a=mix(a,z===1?-.3+k*.25:.8,air)}
 const d=hypot(fx-hipX,fy-pelvis),midX=(hipX+fx)/2,midY=(pelvis+fy)/2
 const elev=Math.sqrt(max(0,s.reach*s.reach-d*d/4))
 const kx=midX+elev*(fy-pelvis)/d,ky=midY-elev*(fx-hipX)/d
 paint('thigh',hipX,pelvis,-atan2(kx-hipX,ky-pelvis),far,hypot(kx-hipX,ky-pelvis))
 paint('shin',kx,ky,-atan2(fx-kx,fy-ky),far,hypot(fx-kx,fy-ky))
 paint('foot',fx,fy,a,far)
 }
 function arm(z){
 let [ax,ay]=R(bodyTilt,z*(w?8.8:6.6),w?-15.5:-10.1),far=z===1
 ax+=fall*z*37;ay+=fall*(fall*65-40)
 let a=-z*(.30-.22*walk)-walk*(w?.53:1.02)*swing*z+.052*sin(4*t+z)+(w?.11:.39)*walk
 a=mix(a,z*1.22+.05,air);a-=reach*1.1+alert*.24
 a+=z*hit*.6;let l=w?12.6:8.9
 let ex=ax-sin(a)*l,ey=ay+cos(a)*l
 let b=a-(w?.30:.28)-walk*(w?.12:.93)-air*.23
 b=mix(b,-1.4,reach);b+=sleep*.55
 paint('arm',ax,ay,a,far,l);paint('fore',ex,ey,b,far)
 }
 g.save();g.translate(x,y);g.scale(size*dir,size);leg(1);arm(1);leg(-1)
 parts.chest(g,0,pelvis,bodyTilt);glow(g,w?911:838,w?182:220,w?53:93,w?'#fa4a12':'#ffbc24',.4+.21*bounce);g.restore()
 arm(-1)
 let nod=(w?.06:.022)*sin(t*2.8)+bodyTilt*.4+(w?.012:.035)*walk*lift+.155*air*atan2(vy,450)-.22*reach+.18*alert+.35*sleep
 parts.head(g,neck[0]-fall*21,neck[1]+.23*bounce+fall*(94*fall-57),nod-fall*3)
 for(let [cx,cy,rx,ry]of s.eye){
 glow(g,cx,cy,rx*2.9,w?'#ff4114':'#ffb20e',(.34+alert*.45)*(1-blink))
 if(blink>.01){g.save();g.translate(cx,cy);g.rotate(w?.19:0);g.fillStyle=w?'#341a12':'#412919';g.beginPath();g.ellipse(0,0,rx*1.4,ry*1.35,0,0,tau);g.clip();g.fillRect(-rx*2,-ry*1.4,rx*4,ry*1.4*blink);g.fillRect(-rx*2,ry*1.4*(1-blink),rx*4,ry*1.4);g.restore()}
 }
 g.restore();g.restore()
 }
 return draw
}
// Track only motion relative to the ground. Riding a lift should never cause a walk cycle.
const gait=new WeakMap()
function track(p) {
 let pose=gait.get(p)
 if(!pose){pose={dist:0,grounded:true,land:-1,jump:-1};gait.set(p,pose)}
 return pose
}
function advance(world,dt) {
 const p=world.player,pose=track(p)
 if(p.respawn>0){gait.delete(p);return}
 if(p.grounded&&!p.dead)pose.dist+=Math.abs(p.vx)*dt
 if(pose.grounded!==p.grounded){
   pose[p.grounded?'land':'jump']=world.time
   pose.grounded=p.grounded
 }
 for(const e of world.enemies){
   if(e.kind!=='warden')continue
   const stride=track(e)
   const dx=Math.abs(e.x-(stride.previous??e.x))
   if(e.state==='patrol'&&dx<4)stride.dist+=dx
   stride.previous=e.x
 }
}
function init(images){
 const drawHero=rig('player',images.dawn_player),drawGuard=rig('warden',images.dawn_warden)
 function player(ctx,p,x,y,t,reduced,menu=false){
   const step=track(p),elapsed=t-step.land
   const stop=p.dead||p.respawn>0||menu,walk=p.grounded&&!stop&&!p.hurt
   const air=stop?0:p.grounded?sat(1-elapsed*14):sat((t-step.jump)*12+.1)
   const impact=stop?0:sat(1-Math.abs(elapsed-.041)*12)
   const stunned=stop?0:sat(p.hurt/.4)
   const sleep=menu?0:p.dead?smooth(sat(p.deathTime*2.1)):smooth(sat(p.respawn/.6))
   const reach=stop?0:Math.sin(pi*sat(p.interact*2))
   const speed=walk?Math.abs(p.vx):0
   const look=reduced?0:-.056*sin(t*1.69)*(1-sat(speed/175))
   ctx.save()
   if(!menu&&p.invuln>0&&!sleep&&!p.dead) ctx.globalAlpha*=reduced?.86:.81+.19*cos(t*14)
   if(p.golden)ctx.filter="sepia(1) saturate(2.8) brightness(1.17)"
   drawHero(ctx,x,y,1,t,{speed,dist:step.dist,dir:menu?1:p.facing,air,vy:p.vy,
     crouch:impact,tilt:look-stunned*.44+reach*.19,reach,sleep,hit:stunned})
   ctx.restore()
 }
 function warden(ctx,e,x,y,t,reduced){
   const fall=e.dead?sat(e.defeatTime/.54):0
   if(fall===1)return
   const hurt=e.state==='hurt'&&!e.dead?1-sat(e.timer/.32):0
   const alert=e.state==='windup'?smooth(sat(e.timer/.55)):0
   const punch=e.state==='strike'?1:e.state==='recover'?1-smooth(sat(e.timer/.55)):0
   const active=e.state==='patrol'&&!e.dead
   ctx.save()
   ctx.globalAlpha*=1-fall
   drawGuard(ctx,x,y,e.h/76,t,{dir:e.facing,speed:active?36:0,dist:track(e).dist,
      alert,crouch:hurt*1.4+3*fall+alert*.54,tilt:-.4*hurt-.53*fall+punch*.35,
      fall,reach:punch,hit:hurt})
   // The electrical arc follows the existing melee reach for its active interval only.
   if(e.state==='strike'&&!e.dead){
     ctx.translate(x,y-36);ctx.scale(e.facing,1)
     glow(ctx,63,0,49,'#ff8b38',.36)
     ctx.strokeStyle='#fff1af';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(28,1)
     for(let j=1;j<8;j++)ctx.lineTo(28+j*9,(reduced?3:7)*sin(j*4+(reduced?0:t*40)))
     ctx.stroke()
   }
   ctx.restore()
 }
 return {player,warden,drawHero}
}
root.RustedActors={init,advance}

})(window);
