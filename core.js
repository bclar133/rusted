(function (root) {
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const approach=(a,b,d)=>a<b?Math.min(b,a+d):Math.max(b,a-d);
class MossWorld {
 constructor(plan,saved=null){
  this.plan=plan;this.terrain=plan.terrain.map(s=>({...s}));this.events=[];
  this.seeds=new Set(saved?.seeds||[]);this.caches=new Set(saved?.caches||[]);this.powered=!!saved?.powered;
  this.checkpoint=saved?.checkpoint||0;this.time=saved?.time||0;this.completed=false;this.deaths=saved?.deaths||0;
  this.platform={id:'rail01',x:2800,y:500,width:180,dx:0};this.platformTime=0;
  this.player={x:110,y:560,vx:0,vy:0,w:38,h:64,facing:1,hp:3,grounded:true,on:null,coyote:.1,buffer:0,invuln:0,hurt:0,interact:0,respawn:0,dead:false,deathTime:0,animTime:0,stepDistance:0};
  this.ratingVersion=1;this.ratingEligible=!saved||(saved.ratingVersion===1&&saved.ratingEligible!==false);this.damageTaken=Math.max(0,saved?.damageTaken||0);
  this.viewportWidth=1280;this.camera=0;this.shake=0;this.resetEnemies();this.spawn(false);
 }
 emit(type,data={}){this.events.push({type,...data});}
 snapshot(){return {ratingVersion:1,ratingEligible:this.ratingEligible,damageTaken:this.damageTaken,seeds:[...this.seeds],caches:[...this.caches],powered:this.powered,checkpoint:this.checkpoint,time:this.time,deaths:this.deaths,completed:this.completed};}
 resetEnemies(){this.enemies=[
  {id:'warden',kind:'warden',x:2110,y:530,homeY:530,w:38,h:76,min:2010,max:2240,speed:36,hp:2},
  {id:'crawler',kind:'crawler',x:3370,y:560,homeY:560,w:55,h:42,min:3310,max:3440,speed:49,hp:1},
  {id:'drone',kind:'drone',x:4340,y:340,homeY:340,w:68,h:44,min:4230,max:4440,speed:44,hp:1}
 ].map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,attackX:0,attackY:0,cooldown:1.4,defeatTime:0,dead:false}));}
 spawn(announce=true){
  const checkpoints=this.plan.checkpoints||[{x:110,y:560},{x:1010,y:560},{x:2680,y:560},{x:4890,y:560}];
  const point=checkpoints[clamp(this.checkpoint,0,3)];
  Object.assign(this.player,{x:point.x,y:point.y,vx:0,vy:0,hp:3,grounded:true,on:null,coyote:.1,buffer:0,invuln:1.7,hurt:0,interact:0,respawn:announce?.6:0,dead:false,deathTime:0,animTime:0});
  this.resetEnemies();this.camera=clamp(point.x-this.viewportWidth*.4,0,this.plan.world.width-this.viewportWidth);
  if(announce)this.emit('respawn');
 }
 die(reason='fall'){
  if(this.player.dead||this.completed)return;
  this.player.dead=true;this.player.deathTime=0;this.player.vx=0;this.player.vy=0;this.deaths++;
  this.emit('shutdown',{reason});this.emit('save');
 }
 hurt(sourceX){
  const p=this.player;if(p.invuln>0||p.dead||p.respawn>0)return;
  this.damageTaken++;p.hp--;p.invuln=1.6;p.hurt=.4;p.vx=p.x<sourceX?-180:180;p.vy=-150;this.shake=.22;
  this.emit('hurt');if(p.hp<=0)this.die('energy');
 }
 surfaces(){return this.powered?[...this.terrain,{id:'rail01',x:this.platform.x,width:180,top_y:500,collision:'one_way'}]:this.terrain;}
 updatePlatform(dt){
  const old=this.platform.x;
  if(this.powered){
   this.platformTime+=dt;const phase=this.platformTime%8;
   this.platform.x=phase<1?2800:phase<4?2800+(phase-1)/3*300:phase<5?3100:3100-(phase-5)/3*300;
  }
  this.platform.dx=this.platform.x-old;
 }
 interaction(){
  const p=this.player;
  if(Math.abs(p.x-2590)<98&&Math.abs(p.y-560)<110&&!this.powered)return {type:'socket',label:this.seeds.size===3?'Restore the crossing':`Power socket · ${this.seeds.size}/3 seeds`};
  for(const c of this.plan.entities.filter(e=>e.type==='cache'))if(!this.caches.has(c.label)&&Math.abs(p.x-c.x)<78&&Math.abs(p.y-c.y)<105)return {type:'cache',id:c.label,label:'Recover a memory'};
  if(Math.abs(p.x-5880)<100&&Math.abs(p.y-560)<100)return {type:'exit',label:'Wake the yard'};
  return null;
 }
 interact(){
  const item=this.interaction();if(!item)return;
  if(item.type==='socket'){
   if(this.seeds.size<3){this.emit('notice',{text:`The crossing needs three seeds. You have ${this.seeds.size}.`});return;}
   this.powered=true;this.player.interact=.5;this.emit('restore');this.emit('save');
  }else if(item.type==='cache'){
   this.caches.add(item.id);this.player.interact=.4;this.emit('cache',{id:item.id});this.emit('save');
  }else if(item.type==='exit'){
   if(!this.powered){this.emit('notice',{text:'Restore power to the crossing first.'});return;}
   this.completed=true;this.player.interact=.5;this.emit('complete');this.emit('save');
  }
 }
 step(input={},dt=1/120){
  dt=clamp(dt,0,1/30);if(this.completed)return;
  this.time+=dt;this.updatePlatform(dt);const p=this.player;
  this.shake=Math.max(0,this.shake-dt);
  for(const key of ['invuln','hurt','interact','respawn'])p[key]=Math.max(0,p[key]-dt);
  if(p.dead){p.deathTime+=dt;if(p.deathTime>1.05)this.spawn();return;}
  const oldFoot=p.y;
  const carrier=this.platforms?.find(pl=>pl.id===p.on)||(p.on==='rail01'?this.platform:null);
  if(p.grounded&&carrier){p.x+=carrier.dx||0;p.y+=carrier.dy||0;}
  if(input.jumpPressed)p.buffer=.13;else p.buffer=Math.max(0,p.buffer-dt);
  p.coyote=p.grounded?.11:Math.max(0,p.coyote-dt);
  const axis=(input.right?1:0)-(input.left?1:0);
  if(axis&&p.hurt<=0&&p.interact<=0&&p.respawn<=0)p.facing=axis;
  if(p.hurt<=0){const target=(p.interact>0||p.respawn>0)?0:axis*260;p.vx=approach(p.vx,target,(axis?(p.grounded?2100:1450):p.grounded?2500:550)*dt);}
  if(p.buffer>0&&p.coyote>0&&p.interact<=0&&p.respawn<=0){p.vy=-820;p.buffer=0;p.coyote=0;p.grounded=false;p.on=null;this.emit('jump');}
  if(!input.jump&&p.vy<-330)p.vy+=3100*dt;
  const surfaces=this.surfaces();
  let nextX=clamp(p.x+p.vx*dt,22,this.plan.world.width-22);
  for(const s of surfaces){
   if(s.collision!=='solid'&&s.collision!=='safe_catch')continue;
   if(p.y<=s.top_y+.1||p.y-p.h>=720)continue;
   if(nextX+p.w/2>s.x&&nextX-p.w/2<s.x+s.width){
    if(p.x+p.w/2<=s.x+2&&p.vx>0){nextX=s.x-p.w/2;p.vx=0;}
    else if(p.x-p.w/2>=s.x+s.width-2&&p.vx<0){nextX=s.x+s.width+p.w/2;p.vx=0;}
   }
  }
  p.x=nextX;p.vy=Math.min(p.vy+1700*dt,1100);let nextY=p.y+p.vy*dt;
  const wasGrounded=p.grounded;p.grounded=false;p.on=null;
  for(const s of surfaces){
   if(p.vy<0||p.x+p.w/2<=s.x+.5||p.x-p.w/2>=s.x+s.width-.5)continue;
   if(p.y<=s.top_y+2&&nextY>=s.top_y){
    nextY=s.top_y;p.vy=0;p.grounded=true;p.on=s.id;
   }
  }
  p.y=nextY;
  if(p.grounded&&!wasGrounded){this.emit('land');if(p.buffer>0)p.coyote=.11;}
  if(p.y>810){this.die();return;}
  if(!this.plan.chapter&&p.x+p.w/2>3780&&p.x-p.w/2<3822&&p.y>520&&p.y-p.h<560)this.hurt(3800);
  p.animTime+=dt*(p.grounded&&Math.abs(p.vx)>25?Math.abs(p.vx)/150:1);
  if(p.grounded&&Math.abs(p.vx)>75){p.stepDistance+=Math.abs(p.vx)*dt;if(p.stepDistance>55){p.stepDistance=0;this.emit('foot');}}
  for(const seed of this.plan.entities.filter(e=>e.type==='seed')){
   if(!this.seeds.has(seed.label)&&Math.abs(p.x-seed.x)<42&&p.y>=seed.y-55&&p.y-p.h<seed.y){
    this.seeds.add(seed.label);this.emit('seed',{x:seed.x,y:seed.y-25,count:this.seeds.size});this.emit('save');
   }
  }
  const cp=this.plan.checkpoints?this.plan.checkpoints.slice(1).map(c=>c.x):[1010,2680,4890];
  for(let i=0;i<cp.length;i++)if(i+1>this.checkpoint&&Math.abs(p.x-cp[i])<45&&Math.abs(p.y-(this.plan.checkpoints?.[i+1]?.y||560))<12){this.checkpoint=i+1;this.emit('checkpoint',{number:i+1});this.emit('save');}
  if(input.interactPressed&&p.respawn<=0)this.interact();
  for(const e of this.enemies)this.updateEnemy(e,dt,oldFoot);
  const look=clamp(p.vx*.42,-this.viewportWidth*.08,this.viewportWidth*.08);const target=clamp(p.x-this.viewportWidth*.4+look,0,this.plan.world.width-this.viewportWidth);
  this.camera+=(target-this.camera)*(1-Math.exp(-4.8*dt));
 }
 updateEnemy(e,dt,oldFoot){
  const p=this.player;e.animTime+=dt;e.cooldown=Math.max(0,e.cooldown-dt);
  if(e.dead){e.defeatTime+=dt;return;}
  if(Math.abs(e.x-p.x)>1050)return;
  const dx=p.x-e.x;
  if(e.state==='patrol'){
   e.x+=e.facing*e.speed*dt;if(e.x<e.min){e.x=e.min;e.facing=1;}if(e.x>e.max){e.x=e.max;e.facing=-1;}
   if(e.kind==='drone')e.y=e.homeY+Math.sin(this.time*1.8)*7;
   const range=e.kind==='drone'?190:e.kind==='crawler'?155:118;
   if(Math.abs(dx)<range&&Math.abs(p.y-e.homeY)<230&&e.cooldown===0){e.state='windup';e.timer=0;e.facing=dx>=0?1:-1;e.attackX=e.x;e.attackY=e.y;this.emit('enemyAlert',{kind:e.kind});}
  }else if(e.state==='hurt'){
   e.timer+=dt;if(e.timer>.32){e.state='patrol';e.cooldown=1.2;}
  }else{
   e.timer+=dt;
   if(e.state==='windup'){
    if(e.kind==='drone')e.y=e.attackY-20*Math.min(e.timer/.6,1);
    if(e.timer>.65){e.state='strike';e.timer=0;this.emit('enemyAttack',{kind:e.kind});}
   }else if(e.state==='strike'){
    const t=clamp(e.timer/.28,0,1);
    if(e.kind==='crawler'){e.x=e.attackX+e.facing*95*t;e.y=e.homeY-Math.sin(t*Math.PI)*45;}
    if(e.kind==='drone'){e.x=e.attackX+e.facing*65*t;e.y=e.attackY+115*Math.sin(t*Math.PI/2);}
    if(e.timer>.28){e.state='recover';e.timer=0;}
   }else if(e.state==='recover'){
    if(e.kind==='drone')e.y=approach(e.y,e.homeY,140*dt);
    else e.y=e.homeY;
    if(e.timer>.8){e.state='patrol';e.timer=0;e.cooldown=1.2;e.x=clamp(e.x,e.min,e.max);}
   }
  }
  const top=e.y-e.h;
  const overlapX=Math.abs(p.x-e.x)<(p.w+e.w)/2;
  if(overlapX&&p.vy>90&&oldFoot<=top+12&&p.y>=top&&p.y<e.y+12&&!p.dead){
   e.hp--;p.y=top;p.vy=-570;p.grounded=false;p.on=null;p.invuln=Math.max(p.invuln,.45);
   if(e.hp<=0){e.dead=true;e.defeatTime=0;this.emit('enemyDefeat',{kind:e.kind,x:e.x,y:e.y});}
   else{e.state='hurt';e.timer=0;this.emit('enemyHit',{kind:e.kind});}
   return;
  }
  if(overlapX&&p.y>top+6&&p.y-p.h<e.y-4)this.hurt(e.x);
  if(e.state==='strike'){
   const reach=e.kind==='warden'?78:12;
   const attackCenter=e.x+e.facing*reach*.6;
   if(Math.abs(p.x-attackCenter)<(p.w+e.w+reach)/2&&p.y>top+7&&p.y-p.h<e.y-5)this.hurt(e.x);
  }
 }
}
root.MossWorld=MossWorld;
if(typeof module!=='undefined'&&module.exports)module.exports={MossWorld,clamp};
})(typeof window!=='undefined'?window:globalThis);
