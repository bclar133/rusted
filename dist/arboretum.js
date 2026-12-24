/* Region 5 / 10. Botanical clock, switchable machinery and optional high shield detours. */
(function(root){
'use strict';
const terrain=[['entry',0,640,560],['gearWalk',820,440,520],['waspWalk',1440,440,480],['switchBank',2060,480,560],['farBank',3190,400,540],['liftBase',3590,420,560],['upperLanding',4010,500,340],['orchidWalk',4690,440,380],['keeperGallery',5310,500,420],['fernRest',5990,440,480],['sentinelGallery',6610,480,430],['clockBridge',7270,440,390],['landing',8350,480,440],['finalGallery',9010,480,480],['exitBank',9660,740,480]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'solid'}));
terrain.push({id:'memoryA',x:2280,width:140,top_y:400,collision:'optional_one_way'},{id:'memoryB',x:6810,width:140,top_y:270,collision:'optional_one_way'},
 {id:'shieldKeeper',x:4890,width:140,top_y:210,collision:'optional_one_way'},{id:'shieldGroup',x:8550,width:140,top_y:270,collision:'optional_one_way'});
const entities=[{type:'seed',x:1110,y:520,label:'1'},{type:'seed',x:5580,y:420,label:'2'},{type:'seed',x:8720,y:440,label:'3'},
 {type:'checkpoint',x:2180,y:560,label:'CP1'},{type:'checkpoint',x:4300,y:340,label:'CP2'},{type:'checkpoint',x:6770,y:430,label:'CP3'},
 {type:'machine',x:2410,y:560,key:'cart',label:'Rail carriage'},
 {type:'machine',x:3660,y:560,key:'lift',label:'Vertical lift'},
 {type:'machine',x:7580,y:390,key:'shuttle',label:'East shuttle'},
 {type:'cache',x:2350,y:400,label:'CACHE A'},{type:'cache',x:6880,y:270,label:'CACHE B'},
 {type:'bloom',x:4960,y:210,label:'ARB_BLOOM0'},{type:'bloom',x:8620,y:270,label:'ARB_BLOOM1'},
 {type:'clockControl',x:10080,y:480,label:'CLOCK'},{type:'exit',x:10270,y:480,label:'EXIT'}];
function enemy(id,kind,x,y,min,max,hp=1){const body={wasp:[62,60,43],fox:[88,49,62],sentinel:[58,104,27],crawler:[55,42,49],keeper:[76,88,26]}[kind];return {id,kind,x,y,homeY:y,min,max,w:body[0],h:body[1],speed:body[2],hp};}
const plan={title:'Rusted — Clockwork Arboretum',chapter:5,world:{width:10400,height:720},terrain,entities,
 checkpoints:[{x:110,y:560},{x:2180,y:560},{x:4300,y:340},{x:6770,y:430}],
 enemies:[enemy('arbCrawler1','crawler',1125,520,1040,1170),enemy('arbWasp1','wasp',1710,390,1630,1800),enemy('arbFox1','fox',3470,540,3400,3510,2),enemy('arbCrawler2','crawler',4420,340,4350,4460),enemy('arbWasp2','wasp',4980,290,4850,5030),enemy('arbKeeper1','keeper',5650,420,5550,5730,2),enemy('arbSentinel','sentinel',6870,430,6810,6910,2),enemy('arbWasp3','wasp',6970,325,6920,7030),enemy('arbFox2','fox',7490,390,7410,7600,2),enemy('arbKeeper2','keeper',9240,480,9170,9320,2),enemy('arbWasp4','wasp',9360,375,9320,9430),enemy('arbCrawler3','crawler',9910,480,9820,9960)]};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Endpoint dwells give players time to board before a smooth journey in either direction.
function shuttle(phase,low,high){const t=((phase%10)+10)%10;return t<1.4?low:t<5?low+(high-low)*(t-1.4)/3.6:t<6.4?high:high-(high-low)*(t-6.4)/3.6;}
class ArborWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);
 // Migrate the old shared circuit only where the player already travelled.
 const cp=this.checkpoint;
 this.power={cart:cp>=2||saved?.routing==='lift',lift:cp>=2,shuttle:false,...saved?.power};
 this.clockOn=!!saved?.clockOn;this.projectiles=[];
 this.shieldTime=clamp(saved?.shieldTime||0,0,6);this.bloomCooldown={...(saved?.bloomCooldown||{})};
 for(const key of ['cart','lift','shuttle'])this[key+'Phase']=this.power[key]?saved?.[key+'Phase']||0:0;
 this.platforms=[{id:'arbCart',x:2640,y:540,width:230,dx:0,dy:0},{id:'arbLift',x:3760,y:560,width:180,dx:0,dy:0},{id:'arbShuttle',x:7800,y:410,width:220,dx:0,dy:0}];this.platform=this.platforms[0];this.updatePlatform(0);}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:2,defeatTime:0,attackX:e.x,attackY:e.y,dead:false}));}
 spawn(announce=true){super.spawn(announce);this.projectiles=[];this.shieldTime=0;this.bloomCooldown={};}
 snapshot(){return {...super.snapshot(),chapter:5,power:{...this.power},clockOn:this.clockOn,shieldTime:this.shieldTime,bloomCooldown:{...this.bloomCooldown},cartPhase:this.cartPhase,liftPhase:this.liftPhase,shuttlePhase:this.shuttlePhase};}
 surfaces(){return [...this.terrain,...(this.platforms||[]).map(p=>({id:p.id,x:p.x,width:p.width,top_y:p.y,collision:'one_way'}))];}
 updatePlatform(dt){if(!this.platforms)return;const old=this.platforms.map(p=>({x:p.x,y:p.y}));
 if(this.power.cart)this.cartPhase+=dt;
 if(this.power.lift)this.liftPhase+=dt;
 if(this.power.shuttle)this.shuttlePhase+=dt;
 this.platforms[0].x=shuttle(this.cartPhase,2640,2940);this.platforms[1].y=shuttle(this.liftPhase,560,330);this.platforms[2].x=shuttle(this.shuttlePhase,7800,8110);
 this.platforms.forEach((p,i)=>{p.dx=p.x-old[i].x;p.dy=p.y-old[i].y;});}
 hurt(sourceX){return root.SkyWorld.prototype.hurt.call(this,sourceX);}
 get objective(){
  const x=this.player.x;
  if(this.clockOn)return 'Reach the onward passage';
  if(x<3190)return this.power.cart?'Ride the carriage across the gap':'Start the rail carriage at the switch';
  if(x<4010)return this.power.lift?'Ride the lift to the upper landing':'Start the lift at the foot of the shaft';
  if(x>7180&&x<8350)return this.power.shuttle?'Ride the east shuttle':'Start the east shuttle at the switch';
  return this.seeds.size===3?'Synchronise the botanical clock':'Recover power seeds · '+this.seeds.size+'/3';
 }
 interaction(){const p=this.player;for(const c of entities){if(Math.abs(p.x-c.x)>76||Math.abs(p.y-c.y)>90)continue;
 if(c.type==='machine'&&!this.power[c.key])return {type:c.type,key:c.key,name:c.label,label:'Start the '+c.label.toLowerCase()};
 if(c.type==='cache'&&!this.caches.has(c.label))return {type:'cache',id:c.label,label:'Recover an arboretum memory'};
 if(c.type==='clockControl'&&!this.clockOn)return {type:'clockControl',label:this.seeds.size===3?'Synchronise the botanical clock':`Clock synchroniser · ${this.seeds.size}/3 seeds`};
 if(c.type==='exit')return {type:'exit',label:'Open the passage beyond the arboretum'};
 }return null;}
 interact(){const i=this.interaction();if(!i)return;
 if(i.type==='machine'){
  this.power[i.key]=true;
  this[i.key+'Phase']=1.4; // Start moving on the next tick, without the initial endpoint wait.
  this.player.interact=.3;this.emit('machineStart',{name:i.name});this.emit('save');
 }
 if(i.type==='cache'){this.caches.add(i.id);this.player.interact=.4;this.emit('cache',{id:i.id});this.emit('save');}
 if(i.type==='clockControl'){if(this.seeds.size<3){this.emit('notice',{text:'Recover three amber power seeds to synchronise the botanical clock.'});return;}this.clockOn=true;this.powered=true;this.emit('clockRestore');this.emit('save');}
 if(i.type==='exit'){if(!this.clockOn){this.emit('notice',{text:'Synchronise the botanical clock beside the gate first.'});return;}this.completed=true;this.emit('complete');this.emit('save');}}
 updateEnemy(e,dt,oldFoot){if(e.kind!=='keeper')return root.SkyWorld.prototype.updateEnemy.call(this,e,dt,oldFoot);
 const p=this.player;e.animTime+=dt;e.cooldown=Math.max(0,e.cooldown-dt);if(e.dead){e.defeatTime+=dt;return;}if(Math.abs(p.x-e.x)>1050)return;
 if(e.state==='patrol'){e.x+=e.facing*e.speed*dt;if(e.x<e.min||e.x>e.max){e.x=clamp(e.x,e.min,e.max);e.facing*=-1;}
 if(Math.abs(p.x-e.x)<175&&Math.abs(p.y-e.y)<120&&e.cooldown===0){e.state='windup';e.timer=0;e.facing=p.x>=e.x?1:-1;this.emit('enemyAlert',{kind:'keeper'});}}
 else{e.timer+=dt;if(e.state==='windup'&&e.timer>1.1){e.state='strike';e.timer=0;this.emit('enemyAttack',{kind:'keeper'});}else if(e.state==='strike'&&e.timer>.28){e.state='recover';e.timer=0;}else if(e.state==='recover'&&e.timer>1.35||e.state==='hurt'&&e.timer>.4){e.state='patrol';e.timer=0;e.cooldown=1.8;}}
 const top=e.y-e.h,overlap=Math.abs(p.x-e.x)<(p.w+e.w)/2;
 if(overlap&&p.vy>90&&oldFoot<=top+12&&p.y>=top&&p.y<e.y+12&&!p.dead){e.hp--;p.y=top;p.vy=-570;p.grounded=false;p.on=null;p.invuln=Math.max(p.invuln,.5);e.state='hurt';e.timer=0;if(e.hp<=0){e.dead=true;e.defeatTime=0;this.emit('enemyDefeat',{kind:e.kind,x:e.x,y:e.y});}else this.emit('enemyHit',{kind:e.kind});return;}
 if(overlap&&p.y>top+7&&p.y-p.h<e.y-5)this.hurt(e.x);
 if(e.state==='strike'&&Math.abs(p.x-(e.x+e.facing*68))<72&&p.y>e.y-45&&p.y-p.h<e.y+5)this.hurt(e.x);
 }
 step(input={},dt=1/120){dt=clamp(dt,0,1/30);if(this.completed)return;this.shieldTime=Math.max(0,(this.shieldTime||0)-dt);for(const id in this.bloomCooldown)this.bloomCooldown[id]=Math.max(0,this.bloomCooldown[id]-dt);
 const p=this.player;if(!p.dead)for(const b of entities.filter(e=>e.type==='bloom'))if(!(this.bloomCooldown[b.label]>0)&&p.grounded&&Math.abs(p.x-b.x)<42&&Math.abs(p.y-b.y)<18){this.shieldTime=6;this.bloomCooldown[b.label]=14;this.emit('shieldBloom');this.emit('save');}
 super.step(input,dt);if(p.dead||this.completed)return;
 for(const q of this.projectiles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(Math.abs(q.x-p.x)<p.w/2+7&&q.y>p.y-p.h&&q.y<p.y){this.hurt(q.x);q.life=0;}}this.projectiles=this.projectiles.filter(q=>q.life>0);
 }
}
root.ARBORETUM_LEVEL=plan;root.ArborWorld=ArborWorld;if(typeof module!=='undefined')module.exports={ArborWorld,plan,shuttle};
})(typeof window!=='undefined'?window:globalThis);
