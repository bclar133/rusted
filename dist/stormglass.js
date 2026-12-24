/* Region 6 of 10: quick glass-panel departures, short precision jumps, optical guardians. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const terrain=[['entry',0,540,560],['primerBank',720,560,560],['firstGallery',1380,500,520],['rest1',1980,440,520],['landing1',3060,600,520],['lensGallery',3760,600,480],['memoryRest',4460,460,480],['rest2',5020,460,520],['twinGallery',6200,580,520],['upperGallery',6880,500,480],['rest3',7480,460,520],['lastGallery',8540,560,520],['exitBank',9200,1100,520]].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'solid'}));
terrain.push(
 {id:'memoryA',x:4610,width:130,top_y:320,collision:'optional_one_way'},{id:'memoryB',x:9380,width:140,top_y:350,collision:'optional_one_way'},
 {id:'shieldFirst',x:3180,width:130,top_y:350,collision:'optional_one_way'},{id:'shieldLast',x:7760,width:130,top_y:350,collision:'optional_one_way'});
const panels=[['glassIntro',585,90,550],...[[2500,82,500],[2640,82,490],[2780,82,500],[2920,82,490],[5540,78,500],[5670,78,475],[5800,78,450],[5930,78,470],[6060,78,490],[8000,76,500],[8130,76,500],[8260,76,480],[8390,76,500]].map(([x,w,y],i)=>['glass'+i,x,w,y])].map(([id,x,width,top_y])=>({id,x,width,top_y,collision:'one_way'}));
const entities=[{type:'seed',x:1150,y:560,label:'1'},{type:'seed',x:4860,y:480,label:'2'},{type:'seed',x:9030,y:520,label:'3'},
 {type:'checkpoint',x:2100,y:520,label:'CP1'},{type:'checkpoint',x:5110,y:520,label:'CP2'},{type:'checkpoint',x:7650,y:520,label:'CP3'},
 {type:'cache',x:4675,y:320,label:'CACHE A'},{type:'cache',x:9450,y:350,label:'CACHE B'},
 {type:'bloom',x:3245,y:350,label:'OBS_BLOOM0'},{type:'bloom',x:7825,y:350,label:'OBS_BLOOM1'},
 {type:'eyeControl',x:9890,y:520,label:'EYE'},{type:'exit',x:10160,y:520,label:'EXIT'}];
function enemy(id,kind,x,y,min,max,hp=1){return {id,kind,x,y,homeY:y,min,max,hp,w:kind==='lens'?66:62,h:kind==='lens'?62:65,speed:kind==='lens'?55:49};}
const plan={title:'Rusted — Stormglass Observatory',chapter:6,world:{width:10300,height:720},terrain,entities,panels,
 checkpoints:[{x:110,y:560},{x:2100,y:520},{x:5110,y:520},{x:7650,y:520}],
 enemies:[enemy('lens1','lens',1070,560,990,1190),enemy('lens2','lens',1640,520,1550,1740),enemy('storm1','storm',1790,400,1700,1830),enemy('lens3','lens',3460,520,3390,3570,2),enemy('lens4','lens',4000,480,3920,4050),enemy('storm2','storm',4210,360,4120,4290),enemy('storm3','storm',4740,370,4650,4810),enemy('lens5','lens',6450,520,6360,6500,2),enemy('lens6','lens',6670,520,6590,6710),enemy('storm4','storm',7090,365,7000,7170),enemy('lens7','lens',7240,480,7180,7310),enemy('lens8','lens',8680,520,8630,8740,2),enemy('storm5','storm',8860,400,8790,8920),enemy('lens9','lens',8990,520,8930,9030),enemy('lens10','lens',9460,520,9400,9530,2),enemy('storm6','storm',9700,395,9620,9760)]};
class StormWorld extends root.MossWorld{
 constructor(saved=null){super(plan,saved);this.eyeOn=!!saved?.eyeOn;this.eyeOpening=this.eyeOn?1:0;this.shieldTime=clamp(saved?.shieldTime||0,0,6);this.bloomCooldown={...(saved?.bloomCooldown||{})};this.projectiles=[];this.resetPanels(saved?.spentGlass);}
 resetEnemies(){this.enemies=plan.enemies.map(e=>({...e,facing:-1,state:'patrol',timer:0,animTime:0,cooldown:1.8,defeatTime:0,dead:false,attackX:e.x,attackY:e.y}));}
 resetPanels(spent=[]){
  this.collapsibles=panels.map(p=>({...p,state:spent.includes(p.id)?'gone':'ready',timer:0,drop:0}));
 }
 spawn(announce=true){
  const afterDeath=this.player.dead;
  super.spawn(announce);
  if(afterDeath||!this.collapsibles)this.resetPanels();
  if(afterDeath)this.emit('save');
  this.projectiles=[];this.shieldTime=0;this.bloomCooldown={};}
 snapshot(){return {...super.snapshot(),chapter:6,spentGlass:this.player.dead?[]:this.collapsibles.filter(p=>p.state!=='ready').map(p=>p.id),eyeOn:this.eyeOn,shieldTime:this.shieldTime,bloomCooldown:{...this.bloomCooldown}};}
 surfaces(){return [...this.terrain,...(this.collapsibles||[]).filter(p=>p.state==='ready'||p.state==='cracking')];}
 updatePlatform(dt){for(const panel of this.collapsibles||[]){if(panel.state==='ready'||panel.state==='gone')continue;panel.timer+=dt;
  if(panel.state==='cracking'&&panel.timer>=.4-1e-9){panel.state='falling';panel.timer=0;this.emit('glassDrop',{x:panel.x+panel.width/2,y:panel.top_y});
   if(this.player.on===panel.id){this.player.grounded=false;this.player.on=null;this.player.coyote=0;this.player.buffer=0;}}
  if(panel.state==='falling'){panel.drop=140*panel.timer+550*panel.timer*panel.timer;if(panel.timer>=.85)panel.state='gone';}
 }}
 hurt(sourceX){return root.SkyWorld.prototype.hurt.call(this,sourceX);}
 interaction(){const p=this.player;for(const e of entities){if(Math.abs(p.x-e.x)>72||Math.abs(p.y-e.y)>90)continue;
  if(e.type==='cache'&&!this.caches.has(e.label))return {type:'cache',id:e.label,label:'Recover an observatory memory'};
  if(e.type==='eyeControl'&&!this.eyeOn)return {type:'eyeControl',label:this.seeds.size===3?'Align and power the Watching Eye':`Lens power · ${this.seeds.size}/3 seeds`};
  if(e.type==='exit')return {type:'exit',label:'Open the passage beyond Stormglass'};
 }return null;}
 interact(){const i=this.interaction();if(!i)return;
  if(i.type==='cache'){this.caches.add(i.id);this.player.interact=.4;this.emit('cache',{id:i.id});this.emit('save');}
  if(i.type==='eyeControl'){if(this.seeds.size<3){this.emit('notice',{text:'Three power seeds are needed to restore the Watching Eye.'});return;}this.eyeOn=true;this.powered=true;this.emit('eyeRestore');this.emit('save');}
  if(i.type==='exit'){if(!this.eyeOn){this.emit('notice',{text:'Restore the Watching Eye at the control pedestal first.'});return;}if(this.eyeOpening<1){this.emit('notice',{text:'The Watching Eye is still aligning. Give it a moment.'});return;}this.completed=true;this.emit('complete');this.emit('save');}}
 updateEnemy(e,dt,oldFoot){const p=this.player;e.animTime+=dt;e.cooldown=Math.max(0,e.cooldown-dt);if(e.dead){e.defeatTime+=dt;return;}if(Math.abs(p.x-e.x)>1050)return;
  if(e.state==='patrol'){e.x+=e.facing*e.speed*dt;if(e.x<e.min||e.x>e.max){e.x=clamp(e.x,e.min,e.max);e.facing*=-1;}if(e.kind==='storm')e.y=e.homeY+Math.sin(e.animTime*2.7)*5;
   if(Math.abs(p.x-e.x)<(e.kind==='lens'?185:220)&&Math.abs(p.y-e.y)<190&&e.cooldown===0){e.state='windup';e.timer=0;e.attackX=e.x;e.attackY=e.y;e.facing=p.x>=e.x?1:-1;this.emit('enemyAlert',{kind:e.kind});}}
  else{e.timer+=dt;
   if(e.state==='hurt'&&e.timer>.38){e.state='patrol';e.timer=0;e.cooldown=1.4;}
   else if(e.state==='windup'&&e.timer>(e.kind==='lens'?.85:.95)){e.state='strike';e.timer=0;this.emit('enemyAttack',{kind:e.kind});}
   else if(e.state==='strike'){const f=clamp(e.timer/.32,0,1);e.x=clamp(e.attackX+e.facing*(e.kind==='lens'?74:60)*f,e.min-10,e.max+10);if(e.kind==='storm')e.y=e.attackY+90*Math.sin(f*Math.PI/2);
    if(e.timer>.32){e.state='recover';e.timer=0;}}
   else if(e.state==='recover'){e.y+=(e.homeY-e.y)*Math.min(1,dt*5);if(e.timer>1.15){e.state='patrol';e.timer=0;e.cooldown=1.6;e.x=clamp(e.x,e.min,e.max);e.y=e.homeY;}}
  }
  const top=e.y-e.h,overlap=Math.abs(p.x-e.x)<(p.w+e.w)/2;
  if(overlap&&p.vy>90&&oldFoot<=top+12&&p.y>=top&&p.y<e.y+12&&!p.dead){e.hp--;p.y=top;p.vy=-570;p.grounded=false;p.on=null;p.invuln=Math.max(p.invuln,.5);e.state='hurt';e.timer=0;if(e.hp<=0){e.dead=true;e.defeatTime=0;this.emit('enemyDefeat',{kind:e.kind,x:e.x,y:e.y});}else this.emit('enemyHit',{kind:e.kind});return;}
  if(overlap&&p.y>top+7&&p.y-p.h<e.y-5)this.hurt(e.x);
 }
 step(input={},dt=1/120){dt=clamp(dt,0,1/30);if(this.completed)return;
  this.shieldTime=Math.max(0,(this.shieldTime||0)-dt);for(const id in this.bloomCooldown)this.bloomCooldown[id]=Math.max(0,this.bloomCooldown[id]-dt);
  if(this.eyeOn)this.eyeOpening=Math.min(1,(this.eyeOpening||0)+dt/2);
  const p=this.player;if(!p.dead)for(const b of entities.filter(e=>e.type==='bloom'))if(!(this.bloomCooldown[b.label]>0)&&p.grounded&&Math.abs(p.x-b.x)<38&&Math.abs(p.y-b.y)<18){this.shieldTime=6;this.bloomCooldown[b.label]=14;this.emit('shieldBloom');this.emit('save');}
  super.step(input,dt);
  if(!p.dead&&p.grounded){const panel=this.collapsibles.find(c=>c.id===p.on);if(panel?.state==='ready'){panel.state='cracking';panel.timer=0;this.emit('save');this.emit('glassCrack',{x:panel.x+panel.width/2,y:panel.top_y});}}
 }
}
root.STORMGLASS_LEVEL=plan;root.StormWorld=StormWorld;if(typeof module!=='undefined')module.exports={StormWorld,plan};
})(typeof window!=='undefined'?window:globalThis);
