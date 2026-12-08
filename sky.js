/* Chapter four: suspended gardens, readable enemy tells and one-hit shield blooms. */
(function(root){
'use strict';
const terrain=[['entry',0,680,560],['orchid',850,440,520],['waspWalk',1470,400,480],['fern',2050,400,430],['foxWalk',2620,460,480],['rest',3260,420,520],['glassWalk',3850,420,500],['sentinelWalk',4450,380,440],['windWalk',5000,440,500],['mothWalk',5620,500,470],['sunWalk',6300,440,420],['vineWalk',6920,400,470],['lastPatrol',7500,460,500],['exitBank',8130,870,480]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'solid'}));
terrain.push({id:'memoryA',x:2100,width:130,top_y:280,collision:'optional_one_way'},{id:'memoryB',x:6490,width:170,top_y:270,collision:'optional_one_way'},
 {id:'shieldFox',x:2240,width:140,top_y:260,collision:'optional_one_way'},
 {id:'shieldSentinel',x:4040,width:140,top_y:330,collision:'optional_one_way'},
 {id:'shieldGroup',x:7040,width:140,top_y:300,collision:'optional_one_way'});
const entities=[
 {type:'seed',x:1130,y:520,label:'1'},{type:'seed',x:3580,y:520,label:'2'},{type:'seed',x:7790,y:500,label:'3'},
 {type:'checkpoint',x:2170,y:430,label:'CP1'},{type:'checkpoint',x:3370,y:520,label:'CP2'},{type:'checkpoint',x:6380,y:420,label:'CP3'},
 {type:'cache',x:2165,y:280,label:'CACHE A'},{type:'cache',x:6570,y:270,label:'CACHE B'},
 ...[[2310,260],[4110,330],[7110,300]].map(([x,y],i)=>({type:'bloom',x,y,label:'BLOOM'+i})),
 {type:'canopyControl',x:8630,y:480,label:'CANOPY'},{type:'exit',x:8830,y:480,label:'EXIT'}];
function enemy(id,kind,x,y,min,max,hp=1){const body={wasp:[62,60,43],fox:[88,49,66],sentinel:[58,104,28],crawler:[55,42,50],moth:[80,70,40]}[kind];return {id,kind,x,y,homeY:y,min,max,w:body[0],h:body[1],speed:body[2],hp};}
const plan={title:'Rusted — Sky Gardens',chapter:4,world:{width:9000,height:720},terrain,entities,
 checkpoints:[{x:110,y:560},{x:2170,y:430},{x:3370,y:520},{x:6380,y:420}],
 enemies:[enemy('wasp1','wasp',1770,390,1690,1810),enemy('fox1','fox',2940,480,2860,3000,2),enemy('crawl1','crawler',4070,500,4000,4160),enemy('sentinel1','sentinel',4690,440,4630,4740,2),enemy('wasp2','wasp',5300,405,5210,5350),enemy('moth1','moth',5940,355,5860,6010,2),enemy('fox2','fox',7160,470,7100,7230,2),enemy('wasp3','wasp',7700,400,7610,7830),enemy('sentinel2','sentinel',7870,500,7820,7900,2),enemy('crawl2','crawler',8490,480,8420,8540)]};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
class SkyWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);this.canopyOn=!!saved?.canopyOn;this.projectiles=[];this.shieldTime=Math.max(0,Math.min(6,saved?.shieldTime||0));this.bloomCooldown={...(saved?.bloomCooldown||{})};}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:2,defeatTime:0,attackX:e.x,attackY:e.y,dead:false}));}
 spawn(announce=true){super.spawn(announce);this.shieldTime=0;this.projectiles=[];this.bloomCooldown={};}
 snapshot(){return {...super.snapshot(),chapter:4,canopyOn:this.canopyOn,shieldTime:this.shieldTime,bloomCooldown:{...this.bloomCooldown}};}
 surfaces(){return this.terrain;}
 updatePlatform(){}
 hurt(sourceX){const p=this.player;if(p.invuln>0||p.dead||p.respawn>0)return;if(this.shieldTime>0){this.shieldTime=0;p.invuln=1.1;this.emit('shieldBreak');this.emit('save');return;}super.hurt(sourceX);}
 interaction(){const p=this.player;for(const c of entities){if(Math.abs(p.x-c.x)>76||Math.abs(p.y-c.y)>90)continue;
 if(c.type==='cache'&&!this.caches.has(c.label))return {type:'cache',id:c.label,label:'Recover a garden memory'};
 if(c.type==='canopyControl'&&!this.canopyOn)return {type:'canopyControl',label:this.seeds.size===3?'Restore the garden irrigation':`Garden controls · ${this.seeds.size}/3 power seeds`};
 if(c.type==='exit')return {type:'exit',label:'Enter the Heart Engine passage'};
 }return null;}
 interact(){const i=this.interaction();if(!i)return;
 if(i.type==='cache'){this.caches.add(i.id);this.player.interact=.4;this.emit('cache',{id:i.id});this.emit('save');}
 if(i.type==='canopyControl'){if(this.seeds.size<3){this.emit('notice',{text:'Three amber power seeds are needed to restore the gardens.'});return;}this.canopyOn=true;this.powered=true;this.emit('gardenRestore');this.emit('save');}
 if(i.type==='exit'){if(!this.canopyOn){this.emit('notice',{text:'Restore the garden irrigation beside the greenhouse gate first.'});return;}this.completed=true;this.emit('complete');this.emit('save');}}
 updateEnemy(e,dt,oldFoot){
 if(e.kind==='crawler')return super.updateEnemy(e,dt,oldFoot);
 if(e.kind==='moth')return root.RootWorld.prototype.updateEnemy.call(this,e,dt,oldFoot);
 const p=this.player;e.animTime+=dt;e.cooldown=Math.max(0,e.cooldown-dt);
 if(e.dead){e.defeatTime+=dt;return;}if(Math.abs(e.x-p.x)>1050)return;
 const dx=p.x-e.x;
 if(e.state==='patrol'){
  e.x+=e.facing*e.speed*dt;if(e.x<e.min||e.x>e.max){e.x=clamp(e.x,e.min,e.max);e.facing*=-1;}
  if(e.kind==='wasp')e.y=e.homeY+Math.sin(e.animTime*3)*5;
  if(Math.abs(dx)<(e.kind==='sentinel'?310:210)&&Math.abs(p.y-e.y)<200&&e.cooldown===0){e.state='windup';e.timer=0;e.facing=dx>=0?1:-1;e.attackX=e.x;e.attackY=e.y;this.emit('enemyAlert',{kind:e.kind});}
 }else{
  e.timer+=dt;
  if(e.state==='hurt'&&e.timer>.35){e.state='patrol';e.timer=0;e.cooldown=1.3;}
  else if(e.state==='windup'&&e.timer>(e.kind==='sentinel'?1.05:.8)){
   e.state='strike';e.timer=0;this.emit('enemyAttack',{kind:e.kind});
   if(e.kind==='sentinel'){const angle=Math.atan2(p.y-32-(e.y-65),p.x-e.x);this.projectiles.push({x:e.x,y:e.y-65,vx:Math.cos(angle)*175,vy:Math.sin(angle)*175,life:3});}
  }else if(e.state==='strike'){
   const f=clamp(e.timer/.4,0,1);
   if(e.kind==='fox')e.x=clamp(e.attackX+e.facing*115*f,e.min-15,e.max+15);
   if(e.kind==='wasp'){e.x=e.attackX+e.facing*65*f;e.y=e.attackY+95*Math.sin(f*Math.PI/2);}
   if(e.timer>.4){e.state='recover';e.timer=0;}
  }else if(e.state==='recover'){
   if(e.kind==='wasp')e.y+=(e.homeY-e.y)*Math.min(1,dt*5);
   if(e.timer>1.2){e.state='patrol';e.timer=0;e.cooldown=1.8;e.x=clamp(e.x,e.min,e.max);e.y=e.homeY;}
  }
 }
 const top=e.y-e.h,overlap=Math.abs(p.x-e.x)<(p.w+e.w)/2;
 if(overlap&&p.vy>90&&oldFoot<=top+12&&p.y>=top&&p.y<e.y+12&&!p.dead){e.hp--;p.y=top;p.vy=-570;p.grounded=false;p.on=null;p.invuln=Math.max(p.invuln,.5);e.state='hurt';e.timer=0;if(e.hp<=0){e.dead=true;e.defeatTime=0;this.emit('enemyDefeat',{kind:e.kind,x:e.x,y:e.y});}else this.emit('enemyHit',{kind:e.kind});return;}
 if(overlap&&p.y>top+7&&p.y-p.h<e.y-5)this.hurt(e.x);
 }
 step(input={},dt=1/120){
 dt=Math.max(0,Math.min(dt,1/30));if(this.completed)return;
 this.shieldTime=Math.max(0,(this.shieldTime||0)-dt);
 for(const id in this.bloomCooldown)this.bloomCooldown[id]=Math.max(0,this.bloomCooldown[id]-dt);
 // Pick up before enemy contact so touching a ready bloom protects immediately.
 const p=this.player;
 if(!p.dead)for(const b of entities.filter(e=>e.type==='bloom'))if(!(this.bloomCooldown[b.label]>0)&&p.grounded&&Math.abs(p.x-b.x)<42&&Math.abs(p.y-b.y)<18){this.shieldTime=6;this.bloomCooldown[b.label]=14;this.emit('shieldBloom');this.emit('save');}
 super.step(input,dt);if(p.dead||this.completed)return;
 for(const q of this.projectiles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(Math.abs(q.x-p.x)<p.w/2+7&&q.y>p.y-p.h&&q.y<p.y){this.hurt(q.x);q.life=0;}}
 this.projectiles=this.projectiles.filter(q=>q.life>0);
 }
}
root.SKY_LEVEL=plan;root.SkyWorld=SkyWorld;if(typeof module!=='undefined')module.exports={SkyWorld,plan};
})(typeof window!=='undefined'?window:globalThis);
