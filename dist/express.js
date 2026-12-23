/* Chapter nine. Coordinates are relative to the train. The railbed moves beneath it. */
(function(root){
'use strict';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function maxAdvance(edge,x,dt){return Math.max(10800,edge+201*dt,x-362)}
const cars=[
 [0,510,475],[625,188,568,'spring'],[925,665,340],[1710,570,458],
 [2410,135,480,'break'],[2640,130,485,'break'],[2870,580,465],
 [3590,690,477],[4410,570,442],[5110,140,537,'spring'],[5410,515,305],
 [6070,202,413,'shuttle'],[6420,650,450],[7190,630,476],
 [7950,130,465,'break'],[8170,120,442,'break'],[8390,120,465,'break'],
 [8610,650,467],[9370,680,435],[10170,590,482],[10880,670,467],
 [11680,130,466,'break'],[11900,120,441,'break'],[12125,125,465,'break'],
 [12365,475,452],[12950,160,552,'spring'],[13250,400,315],
 [13775,122,405,'break'],[14000,590,454,'engine']
].map(([x,width,top_y,kind='coach'],i)=>({id:'car'+i,x,width,top_y,kind,base:top_y,collision:'one_way'}));
const sidings=[[1860,285],[3770,304],[6740,281],[8880,295]].map(([x,top_y],i)=>({id:'shelf'+i,x,width:154,top_y,kind:'shelf',collision:'optional_one_way'}));
const checkpoints=[{x:100,y:475},{x:3700,y:477},{x:7280,y:476},{x:11120,y:467}];
const entities=[
 ...[[408,475],[5590,305],[10300,482]].map(([x,y],i)=>({type:'seed',x,y,label:String(i+1)})),
 ...checkpoints.slice(1).map((c,i)=>({...c,type:'checkpoint',label:'CP'+(i+1)})),
 ...sidings.map((s,i)=>({x:s.x+77,y:s.top_y,type:i%2?'bloom':'cache',label:['CACHE A','BLOOM A','CACHE B','BLOOM B'][i]})),
 {type:'whistle',x:11255,y:467}
];
const vents=[[2140,458],[4640,442],[7540,476],[9810,435],[12600,452]];
const enemies=[];
function guard(car,kind,x,range=42){
 const s=cars[car],fly=kind==='harpoon',ram=kind==='ram';
 const y=s.top_y-(fly?238:0);
 enemies.push({kind,id:'guard'+enemies.length,x,y,homeY:y,w:fly?70:ram?69:56,h:fly?32:ram?46:50,
 min:x-range,max:x+range,left:s.x+40,right:s.x+s.width-40,speed:fly?58:ram?61:38,hp:1});
}
for(const [i,x] of [[2,1290],[3,1970],[6,3110],[7,4030],[8,4830],[10,5740],[12,6710],[13,7710],[17,8990],[18,9570],[19,10540],[26,13507]])guard(i,'crab',x);
for(const [i,x] of [[6,3330],[7,4180],[12,6950],[17,9170],[18,9910],[20,10990]])guard(i,'ram',x,48);
for(const [i,x] of [[3,2220],[7,3950],[13,7480],[18,9850],[19,10680],[24,12700]])guard(i,'harpoon',x,63);
const plan={chapter:9,title:'Rusted — The Leviathan Express',world:{width:15480,height:720},signals:[{x:1540,y:340},{x:6600,y:450},{x:12398,y:452}],terrain:cars.concat(sidings),entities,checkpoints,enemies,vents};
// Walkable curve sampled on the moss above the eye. The sprite and collision use the same offset.
const shore=[[14774,480],[14834,448],[14954,408],[15104,369],[15214,346],[15480,300]];
function coast(x){
 for(let i=1;i<shore.length;i++){const [u,v]=shore[i-1],[a,b]=shore[i];if(x<=a)return v+(b-v)*clamp((x-u)/(a-u),0,1)}
 return 300;
}
class ExpressWorld extends root.MossWorld{
 constructor(save=null){super(plan,save);this.projectiles=[];this.shieldTime=clamp(save?.shieldTime||0,0,6);this.bloomCooldown={...save?.bloomCooldown};this.resetTrain();}
 resetEnemies(){this.enemies=enemies.map(e=>({...e,dead:false,defeatTime:0,timer:0,animTime:0,facing:-1,state:'patrol',cooldown:1.2}));}
 resetTrain(){
  this.age=0;this.escape=0;this.collapse=-Infinity;this.rescue=0;this.bounce=false;
  this.terrain=plan.terrain.map(s=>({...s,drop:0,compress:0}));
  this.platforms=this.terrain.filter(s=>s.kind==='shuttle');
  this.jets=vents.map(([x,y])=>({x,y,phase:0}));
  this.shieldTime=0;this.bloomCooldown={};
 }
 spawn(announce=true){super.spawn(announce);this.resetTrain();}
 snapshot(){return {...super.snapshot(),chapter:9,shieldTime:this.shieldTime,bloomCooldown:{...this.bloomCooldown}}}
 surfaces(){return this.terrain.filter(s=>(!s.drop||s.drop<.42)&&s.x+s.width>this.collapse)}
 hurt(x){root.SkyWorld.prototype.hurt.call(this,x)}
 interaction(){
  const p=this.player;
  if(this.escape||p.dead)return null;
  for(const e of entities){
   if(Math.abs(e.x-p.x)>85||Math.abs(e.y-p.y)>76)continue;
   if(e.type==='cache'&&!this.caches.has(e.label))return {type:e.type,id:e.label,label:'Read a conductor’s log'};
   if(e.type==='whistle')return {type:e.type,label:this.seeds.size===3?'Sound the whistle · start the escape':'Whistle needs three seeds'};
  }
  return null;
 }
 interact(){
  const i=this.interaction();if(!i)return;
  if(i.type==='cache'){this.caches.add(i.id);this.emit('cache',{id:i.id});this.emit('save');return}
  if(this.seeds.size!==3){this.emit('notice',{text:'Find the missing seeds before leaving the train.'});return}
  this.checkpoint=3;this.escape=.001;this.emit('whistle');this.emit('save');
 }
 updatePlatform(dt){
  this.age+=dt;
  const p=this.player;
  for(const s of this.terrain){
   if(s.kind==='shuttle'){
    let x=6070+42*Math.sin(this.age*1.85),y=413+22*Math.sin(this.age*2.1);
    s.dx=x-s.x;s.dy=y-s.top_y;s.x=x;s.top_y=y;
   }
   s.compress=Math.max(0,s.compress-dt);
   if(s.drop>0){
    s.drop+=dt;
    if(s.drop>=.42&&p.on===s.id){p.on=null;p.grounded=false;p.coyote=0;p.buffer=0}
    if(s.drop>2.8&&!this.escape)s.drop=0;
   }
  }
  for(const v of this.jets){
   const prev=v.phase;v.phase=(this.age+v.x*.009)%2.9;
   if(prev<2.28&&v.phase>=2.28&&Math.abs(v.x-p.x)<600)this.emit('hiss');
  }
  if(this.escape&&!this.rescue){
   this.escape+=dt;this.collapse=maxAdvance(this.collapse,p.x,dt);
   if(p.x<this.collapse+10)this.die('collapse');
  }
 }
 updateEnemy(e,dt,foot){
  const p=this.player;e.animTime+=dt;
  if(e.dead){e.defeatTime+=dt;return}
  if(Math.abs(e.x-p.x)>920)return;
  const fly=e.kind==='harpoon',ram=e.kind==='ram',dx=p.x-e.x;
  e.cooldown=Math.max(0,e.cooldown-dt);e.timer+=dt;
  if(e.state==='patrol'){
   e.x=clamp(e.x+e.speed*dt*e.facing,e.min,e.max);
   if(e.x<=e.min)e.facing=1;if(e.x>=e.max)e.facing=-1;
   if(fly)e.y=e.homeY+8*Math.sin(e.animTime*2.7);
   if(!e.cooldown&&Math.abs(dx)<(fly?275:ram?210:148)&&!p.dead){
    e.state='windup';e.facing=dx<0?-1:1;e.timer=0;e.ax=e.x;e.ay=e.y;
    e.tx=fly?e.x+e.facing*177:clamp(e.x+e.facing*184,e.left,e.right);
    this.emit('enemyAlert',{kind:e.kind});
   }
  }else if(e.state==='windup'){
   if(e.timer>.66){e.state='strike';e.timer=0;this.emit(e.kind==='crab'?'hiss':'enemyAttack',{kind:e.kind})}
  }else if(e.state==='strike'){
   const u=Math.min(1,e.timer/.48);
   if(ram||fly)e.x=e.ax+(e.tx-e.ax)*u;
   if(fly)e.y=e.ay+220*u;
   if(u===1){e.state='recover';e.timer=0}
  }else{
   const t=Math.min(1,e.timer/.92);
   if(fly)e.y=e.ay+220*(1-t)*(1-t);
   if(ram||fly)e.x=e.tx+(e.ax-e.tx)*t;
   if(t===1){e.state='patrol';e.cooldown=1.3;e.timer=0}
  }
  const top=e.y-e.h,near=Math.abs(p.x-e.x)<(p.w+e.w)/2;
  if(near&&p.vy>85&&foot<=top+13&&p.y>=top&&p.y<e.y+10&&!p.dead){
   e.dead=true;e.hp=0;p.y=top;p.vy=-560;p.grounded=false;p.on=null;p.invuln=Math.max(.46,p.invuln);
   this.emit('enemyDefeat',{x:e.x,y:e.y,kind:e.kind});return
  }
  const steam=e.kind==='crab'&&e.state==='strike';
  if((near||steam&&Math.abs(p.x-e.x)<83)&&p.y>top+5&&p.y-p.h<e.y-3)this.hurt(e.x)
 }
 get arrival(){return this.rescue?1:clamp((this.player.x-13400)/625,0,1)}
 get objective(){
  if(this.rescue)return 'The Leviathan carries you onward';
  if(this.escape)return this.player.x>13800?'Leap onto the mossy brow':'Run right · the track is falling!';
  return this.seeds.size===3?'Sound the brass whistle ahead':'Follow the Express · '+this.seeds.size+'/3 seeds';
 }
 step(input={},dt=1/120){
  if(this.completed)return;
  dt=clamp(dt,0,1/30);
  const p=this.player;
  if(this.rescue){
   this.rescue+=dt;
   if(this.rescue>=2.3){this.completed=true;this.emit('complete');this.emit('save')}
   return;
  }
  const before=p.y;
  this.shieldTime=Math.max(0,this.shieldTime-dt);
  for(const k in this.bloomCooldown)this.bloomCooldown[k]=Math.max(0,this.bloomCooldown[k]-dt);
  super.step(this.bounce?{...input,jump:true}:input,dt);
  if(p.dead||p.respawn>0)return;
  if(this.bounce&&p.vy>=0)this.bounce=false;
  const s=p.grounded&&this.terrain.find(t=>t.id===p.on);
  if(s?.kind==='spring'){
   s.compress=.28;this.bounce=true;p.vy=-1120;p.grounded=false;p.on=null;p.buffer=0;p.coyote=0;this.emit('springLaunch')
  }
  if(s?.kind==='break'&&!s.drop){s.drop=.001;this.emit('uncouple',{x:s.x+s.width/2,y:s.top_y})}
  for(const gate of plan.signals)if(Math.abs(p.x-gate.x)<24&&p.y>gate.y-96&&p.y-p.h<gate.y)this.hurt(gate.x);
  for(const v of this.jets)if(v.phase>=2.28&&Math.abs(p.x-v.x)<30&&p.y>v.y-105&&p.y-p.h<v.y)this.hurt(v.x);
  // The roof magnets pull in seeds as the robot passes over them, even on a spring arc.
  for(const e of entities){
   if(e.type==='seed'&&!this.seeds.has(e.label)&&Math.abs(p.x-e.x)<42&&p.y<=e.y+2){
    this.seeds.add(e.label);this.emit('seed',{x:e.x,y:e.y-25,count:this.seeds.size});this.emit('save')
   }
   if(e.type==='bloom'&&!this.bloomCooldown[e.label]&&Math.abs(p.x-e.x)<36&&p.grounded&&Math.abs(p.y-e.y)<12){
    this.shieldTime=6;this.bloomCooldown[e.label]=14;this.emit('shieldBloom');this.emit('save')
   }
  }
  // The signal arm guards the escape until the whistle has sounded.
  if(!this.escape&&p.x>11455){p.x=11455;p.vx=Math.min(0,p.vx)}
  if(this.escape&&p.x>=14774&&p.vy>=0&&before<=coast(p.x)+8&&p.y>=coast(p.x)){
   this.rescue=.001;p.y=coast(p.x);p.vx=p.vy=0;p.grounded=true;p.on='leviathan';this.emit('safe')
  }
 }
}
root.ExpressWorld=ExpressWorld;
if(typeof module!=='undefined')module.exports={ExpressWorld,plan,coast};
})(typeof window!=='undefined'?window:globalThis);
