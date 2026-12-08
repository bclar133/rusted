(function(root){
'use strict';
const terrain=[
 ['entry',0,620,560,'solid'],['catch',620,100,650,'safe_catch'],['tunnel',720,620,560,'solid'],
 ['bridgeBank',1340,220,560,'solid'],['farBank',1920,380,560,'solid'],
 ['shaftBottom',2300,480,620,'solid'],['shaftLanding',2820,440,350,'one_way'],
 ['galleryStep',3370,180,430,'one_way'],['gallery',3660,540,500,'solid'],
 ['ventHall',4200,700,560,'solid'],['ventBypass',4420,190,420,'one_way'],
 ['haulerHall',4900,760,560,'solid'],['endStep',5790,180,480,'one_way'],['exitBank',6100,500,560,'solid'],
 ['secretA',1020,140,390,'optional_one_way'],['secretB',3910,150,330,'optional_one_way'],
 ['haulerBypassA',5030,150,400,'one_way'],['haulerBypassB',5300,180,380,'one_way']
].map(([id,x,width,top_y,collision])=>({id,x,width,top_y,collision}));
const entities=[
 {type:'checkpoint',x:1260,y:560,label:'CP1'}, {type:'checkpoint',x:3050,y:350,label:'CP2'}, {type:'checkpoint',x:4980,y:560,label:'CP3'},
 {type:'selector',x:1460,y:560,label:'SWITCH A'}, {type:'selector',x:2150,y:560,label:'SWITCH B'}, {type:'selector',x:2700,y:620,label:'SWITCH C'},
 {type:'seed',x:290,y:560,label:'1'}, {type:'seed',x:3140,y:350,label:'2'}, {type:'seed',x:5580,y:560,label:'3'},
 {type:'cache',x:1090,y:390,label:'CACHE A'},{type:'cache',x:3980,y:330,label:'CACHE B'},
 {type:'pump',x:6320,y:560,label:'PUMP'}, {type:'exit',x:6500,y:560,label:'EXIT'}
];
const plan={title:'Rusted — Rootworks',chapter:2,world:{width:6600,height:720},terrain,entities,
 checkpoints:[{x:110,y:560},{x:1260,y:560},{x:3050,y:350},{x:4980,y:560}],
 enemies:[{id:'rwCrawler',kind:'crawler',x:960,y:560,homeY:560,w:55,h:42,min:880,max:1130,speed:43,hp:1},
 {id:'moth',kind:'moth',x:3860,y:360,homeY:360,w:80,h:70,min:3750,max:4080,speed:40,hp:2},
 {id:'hauler',kind:'hauler',x:5460,y:560,homeY:560,w:82,h:116,min:5210,max:5520,speed:27,hp:3}]};
class RootWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);// Start with the bridge raised. Migrate old pre-bridge saves once; preserve later checkpoints.
 this.routing=saved?.routing||'lift';if(saved&&saved.routingVersion!==2&&(saved.checkpoint||0)<2)this.routing='lift';this.bridgeAngle=this.routing==='bridge'?0:-Math.PI/2;this.bridgeMotion=null;this.pumpOn=!!saved?.pumpOn;this.projectiles=[];this.platform={id:'rail01',x:2600,y:620,width:180,dx:0,dy:0};this.platformTime=saved?.platformTime||0;this.ventWarning=false;this.updatePlatform(0);}
 snapshot(){return {...super.snapshot(),chapter:2,routingVersion:2,routing:this.routing,pumpOn:this.pumpOn,platformTime:this.platformTime};}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:1.8,defeatTime:0,dead:false}));}
 spawn(announce=true){super.spawn(announce);this.projectiles=[];}
 surfaces(){return [...this.terrain,...(this.routing==='bridge'&&!this.bridgeMotion?[{id:'rootBridge',x:1560,width:380,top_y:560,collision:'one_way'}]:[]),...(this.platform?[{id:'rail01',x:this.platform.x,width:180,top_y:this.platform.y,collision:'one_way'}]:[])];}
 updatePlatform(dt){if(!this.platform)return;const old=this.platform.y;if(this.routing==='lift')this.platformTime+=dt;const phase=(this.platformTime||0)%12;this.platform.x=2600;this.platform.y=phase<1.5?620:phase<6?620-(phase-1.5)/4.5*270:phase<7.5?350:350+(phase-7.5)/4.5*270;this.platform.dx=0;this.platform.dy=this.platform.y-old;}
 interaction(){const p=this.player;
 for(const s of entities.filter(e=>e.type==='selector'))if(Math.abs(p.x-s.x)<82&&Math.abs(p.y-s.y)<85)return {type:'selector',label:this.bridgeMotion?'Bridge moving…':this.routing==='bridge'?'Route power to freight lift':'Lower the root bridge'};
 for(const c of entities.filter(e=>e.type==='cache'))if(!this.caches.has(c.label)&&Math.abs(p.x-c.x)<78&&Math.abs(p.y-c.y)<100)return {type:'cache',id:c.label,label:'Recover a rootworks memory'};
 if(Math.abs(p.x-6320)<85&&Math.abs(p.y-560)<80&&!this.pumpOn)return {type:'pump',label:this.seeds.size===3?'Restore the root pump':`Root pump · ${this.seeds.size}/3 power seeds`};
 if(Math.abs(p.x-6500)<80&&Math.abs(p.y-560)<80)return {type:'exit',label:'Enter the Flooded Exchange passage'};return null;}
 interact(){const i=this.interaction();if(!i)return;
 if(i.type==='selector'){if(this.bridgeMotion)return;const from=this.bridgeAngle;this.routing=this.routing==='bridge'?'lift':'bridge';this.bridgeMotion={from,to:this.routing==='bridge'?0:-Math.PI/2,elapsed:0,duration:.65};this.player.interact=.35;this.emit('bridgeMove',{duration:.65});this.emit('route',{text:this.routing==='lift'?'Freight lift powered. Raising the bridge.':'Lowering the root bridge. Lift paused.'});this.emit('save');}
 if(i.type==='cache'){this.caches.add(i.id);this.emit('cache',{id:i.id});this.emit('save');}
 if(i.type==='pump'){if(this.seeds.size<3){this.emit('notice',{text:'Find all three power seeds to restart the pump.'});return;}this.pumpOn=true;this.powered=true;this.emit('pump');this.emit('save');}
 if(i.type==='exit'){if(!this.pumpOn){this.emit('notice',{text:'Restore the root pump beside the exit first.'});return;}this.completed=true;this.emit('complete');this.emit('save');}}
 ventState(x){const phase=(this.time+(x===4470?0:2.5))%6;return phase<3.4?'calm':phase<4.3?'warning':'active';}
 step(input={},dt=1/120){
 if(!this.completed&&this.bridgeMotion){const b=this.bridgeMotion;b.elapsed=Math.min(b.duration,b.elapsed+Math.max(0,Math.min(dt,1/30)));const t=b.elapsed/b.duration,ease=t*t*(3-2*t);this.bridgeAngle=b.from+(b.to-b.from)*ease;if(t>=1){this.bridgeAngle=b.to;this.bridgeMotion=null;}}
 super.step(input,dt);if(this.completed||this.player.dead)return;
 const p=this.player;for(const x of [4470,4710])if(this.ventState(x)==='active'&&Math.abs(p.x-x)<26&&p.y>440&&p.y-p.h<560)this.hurt(x);
 this.projectiles=this.projectiles.filter(q=>q.life>0);for(const q of this.projectiles){q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(Math.abs(q.x-p.x)<p.w/2+8&&q.y>p.y-p.h&&q.y<p.y){this.hurt(q.x);q.life=0;}}
 }
 updateEnemy(e,dt,oldFoot){if(e.kind==='crawler')return super.updateEnemy(e,dt,oldFoot);const p=this.player;e.animTime+=dt;e.cooldown=Math.max(0,e.cooldown-dt);if(e.dead){e.defeatTime+=dt;return;}if(Math.abs(e.x-p.x)>1000)return;
 const dx=p.x-e.x;
 if(e.state==='patrol'){const beat=e.kind==='moth'?.65:.85;if(Math.floor(e.animTime/beat)!==Math.floor((e.animTime-dt)/beat))this.emit(e.kind==='moth'?'mothWing':'haulerFoot');}
 if(e.state==='patrol'){e.x+=e.facing*e.speed*dt;if(e.x<e.min||e.x>e.max){e.x=Math.max(e.min,Math.min(e.max,e.x));e.facing*=-1;}if(e.kind==='moth')e.y=e.homeY+Math.sin(this.time*2)*5;
 if(Math.abs(dx)<(e.kind==='moth'?320:170)&&Math.abs(p.y-e.y)<220&&e.cooldown===0){e.state='windup';e.timer=0;e.facing=dx>=0?1:-1;this.emit('enemyAlert',{kind:e.kind});}}
 else {e.timer+=dt;if(e.state==='hurt'&&e.timer>.35){e.state='patrol';e.cooldown=1.2;}
 if(e.state==='windup'&&e.timer>(e.kind==='moth'?1:1.15)){e.state='strike';e.timer=0;this.emit('enemyAttack',{kind:e.kind});if(e.kind==='moth'){const dy=p.y-32-e.y,len=Math.hypot(dx,dy)||1;for(const a of [-.12,0,.12]){const v=Math.atan2(dy,dx)+a;this.projectiles.push({x:e.x,y:e.y-28,vx:Math.cos(v)*155,vy:Math.sin(v)*155,life:3.5});}}}
 else if(e.state==='strike'&&e.timer>.25){e.state='recover';e.timer=0;}
 else if(e.state==='recover'&&e.timer>1.15){e.state='patrol';e.cooldown=1.8;}}
 const top=e.y-e.h;const overlap=Math.abs(p.x-e.x)<(p.w+e.w)/2;
 if(overlap&&p.vy>90&&oldFoot<=top+12&&p.y>=top&&p.y<e.y+12){e.hp--;p.y=top;p.vy=-570;p.grounded=false;p.on=null;p.invuln=Math.max(p.invuln,.5);e.state='hurt';e.timer=0;if(e.hp<=0){e.dead=true;e.defeatTime=0;this.emit('enemyDefeat',{kind:e.kind,x:e.x,y:e.y});}return;}
 if(overlap&&p.y>top+8&&p.y-p.h<e.y-5)this.hurt(e.x);
 if(e.kind==='hauler'&&e.state==='strike'&&Math.abs(p.x-(e.x+e.facing*65))<90&&p.y>e.y-30&&p.y-p.h<e.y+10)this.hurt(e.x);
 }
}
root.ROOTWORKS_LEVEL=plan;root.RootWorld=RootWorld;
if(typeof module!=='undefined')module.exports={RootWorld,plan};
})(typeof window!=='undefined'?window:globalThis);
