(function(root){
'use strict';
const terrain=[
 ['entry',0,600,560,'solid'],['station02',780,370,540,'solid'],['station03',1340,460,500,'solid'],
 ['pumpBankA',1800,400,500,'solid'],['upperA',2820,340,400,'solid'],['droneGallery',3340,390,460,'solid'],
 ['mothGallery',3920,460,500,'solid'],['pumpBankB',4380,440,500,'solid'],['haulerBank',5420,480,400,'solid'],
 ['restBank',5900,300,500,'solid'],['crawlerIsland',6400,330,480,'solid'],['droneIsland',6920,330,440,'solid'],['exitBank',7430,570,500,'solid'],
 ['lowMemory',2670,120,590,'optional_one_way'],['highMemory',6760,120,320,'optional_one_way'],['haulerBypass',5590,160,250,'one_way']
].map(([id,x,width,top_y,collision])=>({id,x,width,top_y,collision}));
const entities=[
 {type:'checkpoint',x:2040,y:500,label:'CP1'},{type:'checkpoint',x:3000,y:400,label:'CP2'},{type:'checkpoint',x:6100,y:500,label:'CP3'},
 {type:'pumpControl',basin:0,x:2120,y:500,label:'PUMP A'},{type:'pumpControl',basin:0,x:2900,y:400,label:'PUMP A RETURN'},
 {type:'pumpControl',basin:1,x:4710,y:500,label:'PUMP B'},{type:'pumpControl',basin:1,x:5480,y:400,label:'PUMP B RETURN'},
 {type:'seed',x:1010,y:540,label:'1'},{type:'seed',x:3690,y:460,label:'2'},{type:'seed',x:7700,y:500,label:'3'},
 {type:'cache',x:2730,y:590,label:'CACHE A'},{type:'cache',x:6820,y:320,label:'CACHE B'},
 {type:'sluiceControl',x:7780,y:500,label:'SLUICE'},{type:'exit',x:7910,y:500,label:'EXIT'}
];
const plan={title:'Rusted — The Flooded Exchange',chapter:3,world:{width:8000,height:720},terrain,entities,
 checkpoints:[{x:110,y:560},{x:2040,y:500},{x:3000,y:400},{x:6100,y:500}],
 enemies:[
 {id:'fxCrawlerA',kind:'crawler',x:1650,y:500,homeY:500,w:55,h:42,min:1560,max:1710,speed:48,hp:1},
 // Keep the first dive above a grounded robot: the preceding gap already commits the player to a landing.
 {id:'fxDroneA',kind:'drone',x:3580,y:265,homeY:265,w:68,h:44,min:3520,max:3650,speed:46,hp:1},
 {id:'fxMoth',kind:'moth',x:4190,y:345,homeY:345,w:80,h:70,min:4130,max:4290,speed:42,hp:2},
 {id:'fxHauler',kind:'hauler',x:5710,y:400,homeY:400,w:82,h:116,min:5620,max:5790,speed:29,hp:3},
 {id:'fxCrawlerB',kind:'crawler',x:6630,y:480,homeY:480,w:55,h:42,min:6550,max:6670,speed:52,hp:1},
 {id:'fxDroneB',kind:'drone',x:7170,y:295,homeY:295,w:68,h:44,min:7130,max:7210,speed:48,hp:1}
 ],basins:[{x:2200,width:620},{x:4820,width:600}],
 drips:[{x:330,y:118},{x:890,y:190},{x:1530,y:120},{x:2090,y:270},{x:2860,y:175},{x:3480,y:140},{x:4030,y:170},{x:4620,y:210},{x:5530,y:145},{x:6050,y:160},{x:6740,y:190},{x:7520,y:150}]};
const approach=(v,target,step)=>v<target?Math.min(target,v+step):Math.max(target,v-step);
class FloodWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);this.raised=[!!saved?.raised?.[0],!!saved?.raised?.[1]];this.levels=this.raised.map((v,i)=>Number.isFinite(saved?.levels?.[i])?Math.max(540,Math.min(670,saved.levels[i])):v?540:670);this.sluiceOn=!!saved?.sluiceOn;this.projectiles=[];this.platforms=[{id:'rail01',x:2350,y:this.levels[0]-20,width:300,dx:0,dy:0},{id:'float02',x:4940,y:this.levels[1]-20,width:300,dx:0,dy:0}];this.platform=this.platforms[0];}
 snapshot(){return {...super.snapshot(),chapter:3,raised:[...this.raised],levels:[...this.levels],sluiceOn:this.sluiceOn};}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:1.8,defeatTime:0,dead:false}));}
 spawn(announce=true){super.spawn(announce);this.projectiles=[];}
 surfaces(){return [...this.terrain,...(this.platforms||[]).map(p=>({id:p.id,x:p.x,width:p.width,top_y:p.y,collision:'one_way'}))];}
 updatePlatform(dt){if(!this.platforms)return;this.platforms.forEach((p,i)=>{const old=p.y;this.levels[i]=approach(this.levels[i],this.raised[i]?540:670,38*dt);p.y=this.levels[i]-20;p.dx=0;p.dy=p.y-old;});}
 interaction(){const p=this.player;
 for(const c of entities){if(Math.abs(p.x-c.x)>76||Math.abs(p.y-c.y)>90)continue;
 if(c.type==='pumpControl')return {type:'pumpControl',basin:c.basin,label:this.raised[c.basin]?'Drain basin · lower the float':'Fill basin · raise the float'};
 if(c.type==='cache'&&!this.caches.has(c.label)&&!(c.label==='CACHE A'&&this.levels[0]<610))return {type:'cache',id:c.label,label:'Recover an exchange memory'};
 if(c.type==='sluiceControl'&&!this.sluiceOn)return {type:'sluiceControl',label:this.seeds.size===3?'Restore the exchange sluice':`Sluice controls · ${this.seeds.size}/3 seeds`};
 if(c.type==='exit')return {type:'exit',label:'Leave for the Glass Canopy'};}
 return null;}
 interact(){const i=this.interaction();if(!i)return;
 if(i.type==='pumpControl'){this.raised[i.basin]=!this.raised[i.basin];this.player.interact=.35;this.emit('waterPump',{basin:i.basin,raised:this.raised[i.basin]});this.emit('save');}
 if(i.type==='cache'){this.caches.add(i.id);this.player.interact=.4;this.emit('cache',{id:i.id});this.emit('save');}
 if(i.type==='sluiceControl'){if(this.seeds.size<3){this.emit('notice',{text:'Recover all three power seeds to restore the sluice.'});return;}this.sluiceOn=true;this.powered=true;this.emit('sluice');this.emit('save');}
 if(i.type==='exit'){if(!this.sluiceOn){this.emit('notice',{text:'Restore the sluice controls beside the gate first.'});return;}this.completed=true;this.emit('complete');this.emit('save');}}
 updateEnemy(e,dt,foot){if(e.kind==='crawler'||e.kind==='drone')return super.updateEnemy(e,dt,foot);return root.RootWorld.prototype.updateEnemy.call(this,e,dt,foot);}
 waterAt(x){const i=plan.basins.findIndex(b=>x>b.x&&x<b.x+b.width);return i<0?680:this.levels[i];}
 step(input={},dt=1/120){super.step(input,dt);if(this.completed||this.player.dead)return;const p=this.player;
 // Deep water reboots promptly; the opening background gush is entirely decorative.
 if(p.y>this.waterAt(p.x)+34){this.die('water');return;}
 this.projectiles=this.projectiles.filter(q=>q.life>0);for(const q of this.projectiles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(Math.abs(q.x-p.x)<p.w/2+8&&q.y>p.y-p.h&&q.y<p.y){this.hurt(q.x);q.life=0;}}
 }
}
root.FLOODED_LEVEL=plan;root.FloodWorld=FloodWorld;if(typeof module!=='undefined')module.exports={FloodWorld,plan};
})(typeof window!=='undefined'?window:globalThis);
