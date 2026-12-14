/* Region seven: mechanical springs, a powered freight lift and existing enemies. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const terrain=[['entry',0,460,560],['introCatch',460,300,675],['highA',760,700,300],['stepA',1560,500,380],['restA',2160,740,560],['highB',3180,780,300],['heavyA',4060,440,400],['liftBank',4600,500,560],['shaftLanding',5430,700,320],['middle',6230,500,500],['highC',7010,600,240],['restC',7710,500,400],['highD',8490,480,220],['lastPatrol',9070,650,400],['exitBank',9820,1180,520]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:id==='introCatch'?'safe_catch':'solid'}));
terrain.push(...[['memoryA',1740,130,220],['shieldA',3440,130,140],['heavyBypassA',4170,180,240],['shieldB',8080,130,240],['heavyBypassB',9240,150,240],['memoryB',9450,150,240]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'optional_one_way'})));
const springs=[['spring1',460,160,560,1120],['spring2',2900,140,560,1120],['spring3',6730,140,500,1120],['spring4',8210,200,400,950]].map(([id,x,width,restY,velocity])=>({id,x,width,restY,velocity}));
const entities=[{type:'seed',x:1330,y:300,label:'1'},{type:'seed',x:6030,y:320,label:'2'},{type:'seed',x:9580,y:400,label:'3'},
 {type:'checkpoint',x:2410,y:560,label:'CP1'},{type:'checkpoint',x:4780,y:560,label:'CP2'},{type:'checkpoint',x:7910,y:400,label:'CP3'},
 {type:'cache',x:1805,y:220,label:'CACHE A'},{type:'cache',x:9525,y:240,label:'CACHE B'},
 {type:'bloom',x:3505,y:140,label:'MAG_BLOOM1'},{type:'bloom',x:8145,y:240,label:'MAG_BLOOM2'},
 {type:'liftControl',x:4990,y:560,label:'LIFT'},{type:'liftControl',x:5510,y:320,label:'LIFT RETURN'},
 {type:'magnetControl',x:10600,y:520,label:'CORE'},{type:'exit',x:10860,y:520,label:'EXIT'}];
function enemy(id,kind,x,y,min,max,hp=1){const body={crawler:[55,42,48],drone:[68,44,43],fox:[88,49,59],hauler:[82,116,27]}[kind];return {id,kind,x,y,homeY:y,min,max,hp,w:body[0],h:body[1],speed:body[2]};}
const plan={title:'Rusted — Magnetic Cathedral',chapter:7,world:{width:11000,height:720},terrain,entities,springs,
 checkpoints:[{x:110,y:560},{x:2410,y:560},{x:4780,y:560},{x:7910,y:400}],
 enemies:[enemy('magC1','crawler',1200,300,1140,1270),enemy('magF1','fox',1850,380,1790,1940),enemy('magC2','crawler',2580,560,2520,2640),enemy('magD1','drone',2780,365,2740,2820),
 enemy('magC3','crawler',3650,300,3600,3700),enemy('magF2','fox',3850,300,3800,3900),enemy('magH1','hauler',4330,400,4280,4380,3),enemy('magC4','crawler',4970,560,4930,5010),
 enemy('magD2','drone',5820,125,5770,5860),enemy('magC5','crawler',6030,320,5960,6060),enemy('magF3','fox',6510,500,6450,6570),enemy('magC6','crawler',7430,240,7370,7480),
 enemy('magC7','crawler',7550,240,7520,7570),enemy('magF4','fox',8050,400,8020,8090),enemy('magC9','crawler',8140,400,8120,8170),enemy('magC8','crawler',8830,220,8780,8870),
 enemy('magH2','hauler',9370,400,9320,9400,3),enemy('magD4','drone',10320,325,10260,10380)]};
class MagneticWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);this.liftOn=!!saved?.liftOn;this.magnetOn=!!saved?.magnetOn;this.liftTime=Math.max(0,saved?.liftTime||0);this.shieldTime=clamp(saved?.shieldTime||0,0,6);this.bloomCooldown={...(saved?.bloomCooldown||{})};this.projectiles=[];this.resetSprings();this.updatePlatform(0);}
 resetSprings(){this.springs=springs.map(s=>({...s,y:s.restY,dx:0,dy:0,state:'ready',timer:0,cooldown:0}));this.lift={id:'magLift',x:5170,y:560,width:180,dx:0,dy:0};this.platforms=[...this.springs,this.lift];}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:1.8,defeatTime:0,dead:false,attackX:e.x,attackY:e.y}));}
 spawn(announce=true){super.spawn(announce);this.projectiles=[];this.shieldTime=0;this.bloomCooldown={};this.player.boosted=false;if(this.springs)this.resetSprings();}
 snapshot(){return {...super.snapshot(),chapter:7,liftOn:this.liftOn,magnetOn:this.magnetOn,liftTime:this.liftTime,shieldTime:this.shieldTime,bloomCooldown:{...this.bloomCooldown}};}
 surfaces(){return [...this.terrain,...(this.platforms||[]).map(p=>({id:p.id,x:p.x,width:p.width,top_y:p.y,collision:'one_way'}))];}
 updatePlatform(dt){if(!this.springs)return;
  const p=this.player;
  for(const s of this.springs){const old=s.y;s.cooldown=Math.max(0,s.cooldown-dt);
   if(s.state==='charging'){
    if(p.dead||!p.grounded||p.on!==s.id){s.state='rebound';s.timer=0;}
    else{s.timer+=dt;s.y=s.restY+12*Math.min(1,s.timer/.12);
     if(s.timer>=.12-1e-9){p.vy=-s.velocity;p.grounded=false;p.on=null;p.coyote=0;p.buffer=0;p.boosted=true;s.state='rebound';s.timer=0;s.cooldown=.35;this.emit('springLaunch',{x:s.x+s.width/2,y:s.restY});}}
   }else if(s.state==='rebound'){s.timer+=dt;s.y=s.restY-8*Math.sin(Math.min(1,s.timer/.28)*Math.PI)*Math.exp(-s.timer*4);if(s.timer>=.28){s.state='ready';s.y=s.restY;}}
   else s.y=s.restY;
   s.dy=s.y-old;
  }
  const old=this.lift.y;if(this.liftOn)this.liftTime+=dt;const t=this.liftTime%8;
  this.lift.y=!this.liftOn?560:t<1?560:t<4?560-(t-1)/3*170:t<5?390:390+(t-5)/3*170;this.lift.dy=this.lift.y-old;
 }
 hurt(x){return root.SkyWorld.prototype.hurt.call(this,x);}
 updateEnemy(e,dt,foot){if(e.kind==='crawler'||e.kind==='drone')return super.updateEnemy(e,dt,foot);if(e.kind==='hauler')return root.RootWorld.prototype.updateEnemy.call(this,e,dt,foot);return root.SkyWorld.prototype.updateEnemy.call(this,e,dt,foot);}
 interaction(){const p=this.player;for(const e of entities){if(Math.abs(p.x-e.x)>72||Math.abs(p.y-e.y)>80)continue;
  if(e.type==='cache'&&!this.caches.has(e.label))return {type:'cache',id:e.label,label:'Recover a cathedral memory'};
  if(e.type==='liftControl'&&!this.liftOn)return {type:e.type,label:'Power the freight lift'};
  if(e.type==='magnetControl'&&!this.magnetOn)return {type:e.type,label:this.seeds.size===3?'Restore the magnetic core':`Core power · ${this.seeds.size}/3 seeds`};
  if(e.type==='exit')return {type:'exit',label:'Open the passage beyond the cathedral'};
 }return null;}
 interact(){const i=this.interaction();if(!i)return;
  if(i.type==='cache'){this.caches.add(i.id);this.player.interact=.4;this.emit('cache',{id:i.id});this.emit('save');}
  if(i.type==='liftControl'){this.liftOn=true;this.emit('magLiftPower');this.emit('save');}
  if(i.type==='magnetControl'){if(this.seeds.size<3){this.emit('notice',{text:'Find all three power seeds to restore the magnetic core.'});return;}this.magnetOn=true;this.powered=true;this.emit('magnetRestore');this.emit('save');}
  if(i.type==='exit'){if(!this.magnetOn){this.emit('notice',{text:'Restore the magnetic core at the control pedestal first.'});return;}this.completed=true;this.emit('complete');this.emit('save');}
 }
 step(input={},dt=1/120){dt=clamp(dt,0,1/30);if(this.completed)return;
  const p=this.player;this.shieldTime=Math.max(0,this.shieldTime-dt);for(const id in this.bloomCooldown)this.bloomCooldown[id]=Math.max(0,this.bloomCooldown[id]-dt);
  if(!p.dead)for(const b of entities.filter(e=>e.type==='bloom'))if(!(this.bloomCooldown[b.label]>0)&&p.grounded&&Math.abs(p.x-b.x)<38&&Math.abs(p.y-b.y)<18){this.shieldTime=6;this.bloomCooldown[b.label]=14;this.emit('shieldBloom');this.emit('save');}
  const charging=this.springs.some(s=>s.state==='charging'&&p.on===s.id);
  // A spring launch has its full arc even when Jump is released. Ordinary jumps remain variable-height.
  super.step({...input,jump:!!input.jump||p.boosted||charging,jumpPressed:charging?false:input.jumpPressed},dt);
  if(p.dead)return;
  if(p.grounded){p.boosted=false;const s=this.springs.find(s=>s.id===p.on);if(s&&s.state==='ready'&&s.cooldown===0&&p.x>s.x+28&&p.x<s.x+s.width-15){s.state='charging';s.timer=0;this.emit('springCompress',{x:s.x+s.width/2,y:s.restY});}}
 }
}
root.MAGNETIC_LEVEL=plan;root.MagneticWorld=MagneticWorld;if(typeof module!=='undefined')module.exports={MagneticWorld,plan};
})(typeof window!=='undefined'?window:globalThis);
