/* Region eight: contact-triggered rockfall, quarry restoration and the Cairnkeeper. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const terrain=[['entry',0,540,560],['primer',780,650,540],['firstCliff',1530,600,500],['rest1',2230,450,520],['landing1',3500,720,520],['heavyCliff',4320,500,440],['rest2',4920,500,520],['landing2',6340,700,520],['highShelf',7140,500,440],['rest3',7740,450,520],['lastPatrol',8780,720,520],['stairBase',9600,340,560],['summit',10630,850,276]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'solid'}));
terrain.push({id:'introCatch',x:540,width:240,top_y:665,collision:'safe_catch'},
 ...[['memoryA',1710,140,340],['shieldA',3650,130,360],['heavyBypass',4530,180,280],['shieldB',7370,130,280],['heavyBypass2',9160,160,360],['memoryB',9330,140,360]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'optional_one_way'})));
const stairs=[{id:'approachStep',x:9860,width:80,top_y:520,collision:'solid',stair:true},...[[50,95,477],[145,69,446],[214,88,416],[302,82,391],[384,71,365],[455,101,342],[556,43,320],[599,36,299],[635,105,281]].map(([x,width,y],i)=>({id:'stair'+i,x:9890+x,width,top_y:y,collision:'solid',stair:true}))];terrain.push(...stairs);
terrain.push({id:'gateLanding',x:11110,width:316,top_y:261,collision:'solid',stair:true});
const rocks=[['rockIntro',600,110,550],...[ [2780,105,510],[2955,95,490],[3130,90,510],[3305,95,490],[5520,85,500],[5680,85,475],[5840,85,455],[6000,85,475],[6160,85,500],[8290,85,500],[8450,85,480],[8610,85,500]].map(([x,width,y],i)=>['rock'+i,x,width,y])].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'one_way',warning:id==='rockIntro'?.4:.26}));
const entities=[{type:'seed',x:1310,y:540,label:'1'},{type:'seed',x:6490,y:520,label:'2'},{type:'seed',x:8870,y:520,label:'3'},
 {type:'checkpoint',x:2400,y:520,label:'CP1'},{type:'checkpoint',x:5100,y:520,label:'CP2'},{type:'checkpoint',x:7960,y:520,label:'CP3'},
 {type:'cache',x:1780,y:340,label:'CACHE A'},{type:'cache',x:9400,y:360,label:'CACHE B'},
 {type:'bloom',x:3715,y:360,label:'SW_BLOOM1'},{type:'bloom',x:7435,y:280,label:'SW_BLOOM2'},
 {type:'quarryControl',x:9730,y:560,label:'QUARRY'},{type:'keeper',x:11000,y:276,label:'CAIRNKEEPER'},{type:'exit',x:11290,y:276,label:'GATE'}];
function enemy(id,kind,x,y,min,max,hp=1){const b={crawler:[55,42,49],fox:[88,49,60],drone:[68,44,45],hauler:[82,116,28]}[kind];return {id,kind,x,y,homeY:y,min,max,hp,w:b[0],h:b[1],speed:b[2]};}
const plan={title:'Rusted — Stonewake Quarry',chapter:8,world:{width:11426,height:720},terrain,entities,rocks,stairs,
 checkpoints:[{x:110,y:560},{x:2400,y:520},{x:5100,y:520},{x:7960,y:520}],
 enemies:[enemy('swC1','crawler',1190,540,1130,1240),enemy('swF1','fox',1800,500,1740,1860),enemy('swD1','drone',2020,305,1970,2060),enemy('swC2','crawler',2580,520,2530,2610),
 enemy('swC3','crawler',3860,520,3810,3910),enemy('swF2','fox',4080,520,4030,4110),enemy('swH1','hauler',4680,440,4620,4730,3),enemy('swC4','crawler',5250,520,5210,5300),enemy('swD2','drone',5350,325,5310,5380),
 enemy('swF3','fox',6700,520,6650,6750),enemy('swC5','crawler',6940,520,6900,6980),enemy('swD3','drone',7330,245,7270,7370),enemy('swC6','crawler',7510,440,7470,7560),
 enemy('swF4','fox',8100,520,8060,8140),enemy('swC7','crawler',9120,520,9060,9170),enemy('swH2','hauler',9300,520,9260,9350,3),enemy('swF5','fox',9440,520,9400,9450),enemy('swD4','drone',9680,365,9640,9720)]};
class QuarryWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);this.quarryOn=!!(saved?.quarryOn||saved?.gateOn);this.keeperReveal=this.quarryOn?1.2:0;this.gateOn=!!saved?.gateOn;this.keeperTime=this.gateOn?3:0;this.gateOpening=this.gateOn?1:0;this.shieldTime=clamp(saved?.shieldTime||0,0,6);this.bloomCooldown={...(saved?.bloomCooldown||{})};this.projectiles=[];this.resetRocks();}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:1.8,defeatTime:0,dead:false,attackX:e.x,attackY:e.y}));}
 resetRocks(){this.rockfalls=rocks.map(r=>({...r,state:'ready',timer:0,impactAge:0,shieldBlocked:false}));}
 spawn(announce=true){super.spawn(announce);this.resetRocks();this.projectiles=[];this.shieldTime=0;this.bloomCooldown={};}
 snapshot(){return {...super.snapshot(),chapter:8,quarryOn:this.quarryOn,gateOn:this.gateOn,shieldTime:this.shieldTime,bloomCooldown:{...this.bloomCooldown}};}
 surfaces(){return [...this.terrain,...(this.rockfalls||[]).filter(r=>r.state!=='smashed')];}
 updatePlatform(dt){for(const r of this.rockfalls||[]){
  if(r.state==='ready')continue;
  if(r.state==='smashed'){r.impactAge+=dt;continue;}
  r.timer+=dt;
  if(r.state==='warning'&&r.timer>=r.warning-1e-9){r.state='falling';r.timer=Math.max(0,r.timer-r.warning);this.emit('boulderFall',{x:r.x+r.width/2,y:r.top_y});}
  if(r.state==='falling'&&r.timer>=.24-1e-9){r.state='smashed';r.timer=0;r.impactAge=0;this.emit('rockImpact',{x:r.x+r.width/2,y:r.top_y});
   if(this.player.on===r.id){this.player.on=null;this.player.grounded=false;this.player.coyote=0;this.player.buffer=0;}}
 }}
 hurt(x){return root.SkyWorld.prototype.hurt.call(this,x);}
 updateEnemy(e,dt,foot){if(e.kind==='crawler'||e.kind==='drone')return super.updateEnemy(e,dt,foot);if(e.kind==='hauler')return root.RootWorld.prototype.updateEnemy.call(this,e,dt,foot);return root.SkyWorld.prototype.updateEnemy.call(this,e,dt,foot);}
 interaction(){const p=this.player;for(const e of entities){if(Math.abs(p.x-e.x)>(e.type==='keeper'?96:72)||Math.abs(p.y-e.y)>80)continue;
  if(e.type==='cache'&&!this.caches.has(e.label))return {type:'cache',id:e.label,label:'Recover a quarry memory'};
  if(e.type==='quarryControl'&&!this.quarryOn)return {type:e.type,label:this.seeds.size===3?'Light the beacon · reveal the Cairnkeeper':`Keeper beacon · ${this.seeds.size}/3 seeds`};
  if(e.type==='keeper'&&this.quarryOn)return {type:'keeper',label:this.gateOn?'The Cairnkeeper has opened the passage':'Speak to the Cairnkeeper'};
  if(e.type==='exit')return {type:'exit',label:'Enter the mountain passage'};
 }return null;}
 interact(){const i=this.interaction();if(!i)return;
  if(i.type==='cache'){this.caches.add(i.id);this.player.interact=.4;this.emit('cache',{id:i.id});this.emit('save');}
  if(i.type==='quarryControl'){if(this.seeds.size<3){this.emit('notice',{text:'Three power seeds are needed to light the keeper beacon.'});return;}this.quarryOn=true;this.keeperReveal=0;this.powered=true;this.emit('quarryRestore');this.emit('save');}
  if(i.type==='keeper'){
   if(!this.quarryOn){this.emit('notice',{text:'“Patient feet, little machine. Restore the quarry at the control below, then return to me.”'});return;}
   if(this.gateOn){this.emit('notice',{text:'“The mountain has heard you. Your path lies through the gate.”'});return;}
   this.gateOn=true;this.keeperTime=0;this.player.interact=.5;this.emit('keeperBlessing');this.emit('save');
  }
  if(i.type==='exit'){if(!this.gateOn){this.emit('notice',{text:this.quarryOn?'Speak to the Cairnkeeper at the top of the stairs first.':'Light the beacon below the stairs to reveal the Cairnkeeper.'});return;}if(this.gateOpening<1){this.emit('notice',{text:'The ancient gate is opening. Give it a moment.'});return;}this.completed=true;this.emit('complete');this.emit('save');}
 }
 boulderPose(r){const size=94,cx=r.x+r.width/2;let y=-110;
  if(r.state==='falling'){const t=clamp(r.timer/.24,0,1);y=-110+(r.top_y-size+110)*t*t;}
  else if(r.state==='smashed')y=r.top_y-size+650*r.impactAge+1100*r.impactAge*r.impactAge;
  // A fixed 12-degree approach from the upper left, anchored at platform impact.
  // Rendering and crush detection both use this pose, including the exit below it.
  const drift=(y-(r.top_y-size))*Math.tan(12*Math.PI/180);
  return {x:cx-size/2+drift,y,size};}
 step(input={},dt=1/120){dt=clamp(dt,0,1/30);if(this.completed)return;
  if(this.quarryOn)this.keeperReveal=Math.min(1.2,this.keeperReveal+dt);
  const p=this.player;this.shieldTime=Math.max(0,this.shieldTime-dt);for(const id in this.bloomCooldown)this.bloomCooldown[id]=Math.max(0,this.bloomCooldown[id]-dt);
  if(this.gateOn){const old=this.keeperTime;this.keeperTime+=dt;this.gateOpening=clamp((this.keeperTime-.65)/1.1,0,1);if(old<.65&&this.keeperTime>=.65)this.emit('keeperStamp');}
  if(!p.dead)for(const b of entities.filter(e=>e.type==='bloom'))if(!(this.bloomCooldown[b.label]>0)&&p.grounded&&Math.abs(p.x-b.x)<38&&Math.abs(p.y-b.y)<18){this.shieldTime=6;this.bloomCooldown[b.label]=14;this.emit('shieldBloom');this.emit('save');}
  // Shallow stone risers can be walked naturally. Ordinary ledges still require a jump.
  if(!p.dead&&p.grounded&&input.right&&!input.left&&!input.jumpPressed){const nextX=p.x+Math.max(0,p.vx)*dt+p.w/2;
   const step=[...stairs,terrain.find(s=>s.id==='summit'),terrain.find(s=>s.id==='gateLanding')].find(s=>s.top_y<p.y&&p.y-s.top_y<=44&&nextX>=s.x&&p.x-p.w/2<s.x+s.width);
   if(step){p.x=Math.max(p.x,step.x-p.w/2+1);p.y=step.top_y;p.vy=0;p.on=step.id;}}
  super.step(input,dt);if(p.dead||this.completed)return;
  if(p.grounded){const r=this.rockfalls.find(r=>r.id===p.on);if(r?.state==='ready'){r.state='warning';r.timer=0;this.emit('rockWarning',{x:r.x+r.width/2,y:r.top_y});}}
  // Use the rendered boulder's inset silhouette, not a whole-column damage volume.
  for(const r of this.rockfalls){if(r.state!=='falling'&&!(r.state==='smashed'&&r.impactAge<.35))continue;
   const b=this.boulderPose(r);if(p.x+p.w/2>b.x+10&&p.x-p.w/2<b.x+b.size-10&&p.y>b.y+8&&p.y-p.h<b.y+b.size-6){
    // One shield absorption protects against this entire rock, not just one frame.
    // A rock can overlap for several fixed steps as it passes below the deck.
    if(r.shieldBlocked)continue;
    if(this.shieldTime>0){r.shieldBlocked=true;this.hurt(b.x+b.size/2);}
    else this.die('boulder');
    break;
   }}
 }
}
root.STONEWAKE_LEVEL=plan;root.QuarryWorld=QuarryWorld;if(typeof module!=='undefined')module.exports={QuarryWorld,plan};
})(typeof window!=='undefined'?window:globalThis);
