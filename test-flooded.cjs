const assert=require('node:assert/strict');require('./dist/core.js');require('./dist/rootworks.js');const {FloodWorld,plan}=require('./dist/flooded.js');
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input)};
const checks=[];function test(name,fn){fn();checks.push(name);console.log('PASS',name)}
test('Chapter 3 has six enemies and larger main-route jumps',()=>{const w=new FloodWorld();assert.equal(w.enemies.length,6);for(const id of ['station02','station03','droneGallery','mothGallery','crawlerIsland','droneIsland','exitBank']){const t=w.terrain.find(s=>s.id===id);const before=w.terrain.filter(s=>!['optional_one_way','one_way'].includes(s.collision)&&s.x+s.width<=t.x).sort((a,b)=>b.x-a.x)[0];const gap=t.x-before.x-before.width;assert(gap>=170&&gap<=200);}});
test('Pump raises water gradually and carries a player on its float without sliding',()=>{const w=new FloodWorld();Object.assign(w.player,{x:2120,y:500});w.interact();assert(w.raised[0]);assert.equal(w.levels[0],670);Object.assign(w.player,{x:2500,y:650,on:'rail01',grounded:true,vy:0});step(w,450);assert.equal(w.levels[0],540);assert.equal(w.player.y,520);assert.equal(w.player.x,2500);assert.equal(w.player.on,'rail01');assert.equal(w.deaths,0);});
test('Second float has its own circuit and carries the player down as well as up',()=>{const w=new FloodWorld();w.raised[1]=true;Object.assign(w.player,{x:5090,y:650,on:'float02',grounded:true,vy:0});step(w,450);assert.equal(w.player.y,520);assert.equal(w.levels[0],670);w.raised[1]=false;step(w,450);assert.equal(w.player.y,650);assert.equal(w.player.on,'float02');assert.equal(w.deaths,0);});
test('Pump saves and reboots retain both circuits, float height, seeds and memories',()=>{const w=new FloodWorld();w.checkpoint=2;w.raised=[true,false];step(w,90);w.seeds.add('1');w.caches.add('CACHE A');const saved=w.snapshot(),r=new FloodWorld(saved);assert.deepEqual(r.raised,[true,false]);assert.deepEqual(r.levels,w.levels);assert.equal(r.player.x,3000);assert.equal(r.player.y,400);assert(r.seeds.has('1'));assert(r.caches.has('CACHE A'));});
test('Flooding hides the lower memory and draining reveals it',()=>{const w=new FloodWorld();Object.assign(w.player,{x:2730,y:590});assert.equal(w.interaction()?.type,'cache');w.levels[0]=540;assert(!w.interaction());w.levels[0]=670;w.interact();assert(w.caches.has('CACHE A'));});
test('Deep water reboots quickly; the opening background gush adds no damage volume',()=>{const w=new FloodWorld();Object.assign(w.player,{x:670,y:720,grounded:false});w.step();assert(w.player.dead);step(w,140);assert.equal(w.player.x,110);assert.equal(w.player.hp,3);const s=new FloodWorld();Object.assign(s.player,{x:400,y:560});step(s,100);assert.equal(s.player.hp,3);assert.equal(s.deaths,0);});
test('Sluice requires three seeds and explicit exit interaction',()=>{const w=new FloodWorld();Object.assign(w.player,{x:7780,y:500});w.interact();assert(!w.sluiceOn);w.seeds=new Set(['1','2','3']);w.interact();assert(w.sluiceOn);w.player.x=7910;w.interact();assert(w.completed);});
test('First drone allows a damage-free landing and onward jump across patrol phases at 60/120 Hz',()=>{
 for(const dt of [1/60,1/120])for(const takeoff of [3130,3140,3150])for(let phase=0;phase<48;phase++){
  const w=new FloodWorld();w.time=phase*.43;
  Object.assign(w.player,{x:3100,y:400,grounded:true,on:'upperA',respawn:0});
  // Isolate the reported encounter; retain its real attack, collision and movement code.
  w.enemies=w.enemies.filter(e=>e.id==='fxDroneA');
  Object.assign(w.enemies[0],{x:3520+phase/47*130,cooldown:0,facing:phase%2?1:-1});
  for(let n=0;n<8/dt&&w.player.x<3970;n++){
   const p=w.player;
   w.step({right:true,jump:true,jumpPressed:p.grounded&&(p.on==='upperA'&&p.x>takeoff||p.on==='droneGallery'&&p.x>3710)},dt);
  }
  const context=JSON.stringify({dt,takeoff,phase,x:w.player.x});
  assert(w.player.x>=3970,context);assert.equal(w.damageTaken,0,context);assert.equal(w.deaths,0,context);
  assert(w.seeds.has('2'),context);
 }
});
test('Complete controller traversal clears both basins, all checkpoints and six-enemy route',()=>{
 const w=new FloodWorld();
 for(let i=0;i<32000&&!w.completed;i++){
  const p=w.player;let right=true,jump=false,interact=false;
  if(p.x>2070&&p.x<2190&&!w.raised[0]){right=false;interact=true;}
  if(p.x>4650&&p.x<4790&&!w.raised[1]){right=false;interact=true;}
  if(p.grounded){const t=w.surfaces().find(s=>s.id===p.on);
   if(t?.id==='rail01'||t?.id==='float02'){
    const i=t.id==='rail01'?0:1;right=w.levels[i]<=541;
    if(right&&t.x+t.width-p.x<25)jump=true;
   }else if(t&&t.x+t.width-p.x<25){
    const next=w.terrain.filter(s=>s.collision==='solid'&&s.x>=t.x+t.width).sort((a,b)=>a.x-b.x)[0];
    if(t.id==='pumpBankA'||t.id==='pumpBankB'){const i=t.id==='pumpBankA'?0:1;right=w.levels[i]<=541;jump=right;}
    else jump=!!next&&(next.x>t.x+t.width||next.top_y<t.top_y);
   }
   if(p.x>1510&&p.x<1540||p.x>5590&&p.x<5620||p.x>6490&&p.x<6520)jump=true;
  }
  if(p.x>7730&&p.x<7830&&!w.sluiceOn){right=false;interact=true;}
  if(p.x>7850)interact=true;
  w.step({right,jump:true,jumpPressed:jump,interactPressed:interact});
 }
 assert(w.completed,JSON.stringify({p:w.player,water:w.levels,raised:w.raised,seeds:[...w.seeds],deaths:w.deaths}));assert.equal(w.checkpoint,3);assert.equal(w.seeds.size,3);assert.equal(w.deaths,0);
});
require('fs').writeFileSync('flooded-verification.json',JSON.stringify({checks_passed:checks},null,2));
