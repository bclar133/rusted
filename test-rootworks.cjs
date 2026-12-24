const assert=require('node:assert/strict');
require('./dist/core.js');const {RootWorld,plan}=require('./dist/rootworks.js');
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input)};
const checks=[];function test(n,f){f();checks.push(n);console.log('PASS',n)}
test('Selectors exchange lift and bridge power, including safe reverse access',()=>{const w=new RootWorld();w.player.x=1460;assert.equal(w.routing,'lift');assert(!w.surfaces().some(s=>s.id==='rootBridge'));assert.equal(w.interaction().label,'Lower the root bridge');w.interact();assert.equal(w.routing,'bridge');assert(!w.surfaces().some(s=>s.id==='rootBridge'));step(w,80);assert(w.surfaces().some(s=>s.id==='rootBridge'));const restored=new RootWorld(w.snapshot());assert.equal(restored.routing,'bridge');w.player.x=2150;w.interact();assert.equal(w.routing,'lift');assert(!w.surfaces().some(s=>s.id==='rootBridge'));});
test('Bridge rotates smoothly in both directions, ignores switch spam, and lands before becoming walkable',()=>{
 const w=new RootWorld();w.player.x=1460;assert.equal(w.bridgeAngle,-Math.PI/2);w.interact();const original=w.bridgeMotion;
 w.interact();assert.equal(w.bridgeMotion,original);assert.equal(w.routing,'bridge');
 step(w,36);assert(w.bridgeAngle> -Math.PI/2&&w.bridgeAngle<0);assert(!w.surfaces().some(s=>s.id==='rootBridge'));
 step(w,48);assert.equal(w.bridgeAngle,0);assert(!w.bridgeMotion);assert(w.surfaces().some(s=>s.id==='rootBridge'));
 w.player.x=2150;w.interact();assert(!w.surfaces().some(s=>s.id==='rootBridge'));step(w,36);assert(w.bridgeAngle<0&&w.bridgeAngle> -Math.PI/2);step(w,48);assert.equal(w.bridgeAngle,-Math.PI/2);
 assert.equal(w.events.filter(e=>e.type==='bridgeMove').length,2);
});
test('Legacy saves raise the unvisited bridge without resetting later checkpoints',()=>{const early=new RootWorld({checkpoint:1,routing:'bridge',seeds:['1']});assert.equal(early.routing,'lift');assert.equal(early.checkpoint,1);assert(early.seeds.has('1'));const later=new RootWorld({checkpoint:2,routing:'bridge',seeds:['1','2']});assert.equal(later.routing,'bridge');assert.equal(later.checkpoint,2);assert.equal(later.seeds.size,2);});
test('Lift carries player vertically at every phase without losing ground contact',()=>{const w=new RootWorld();w.routing='lift';w.platformTime=2;w.updatePlatform(0);Object.assign(w.player,{x:2690,y:w.platform.y,grounded:true,on:'rail01',vx:0,vy:0});step(w,900);assert.equal(w.player.on,'rail01');assert(Math.abs(w.player.y-w.platform.y)<.1);assert.equal(w.deaths,0);});
test('Checkpoint 2 respawn and save preserve height, routing and seeds',()=>{const w=new RootWorld();w.routing='lift';w.checkpoint=2;w.seeds.add('2');w.die();step(w,140);assert.equal(w.player.x,3050);assert.equal(w.player.y,350);const r=new RootWorld(w.snapshot());assert.equal(r.routing,'lift');assert.equal(r.player.y,350);assert(r.seeds.has('2'));});
test('Steam vent gives a warning before damage, with safe cooldown',()=>{const w=new RootWorld();assert.equal(w.ventState(4470),'calm');w.time=3.7;assert.equal(w.ventState(4470),'warning');Object.assign(w.player,{x:4470,y:560,invuln:0});w.time=4.5;w.step();assert.equal(w.player.hp,2);w.step();assert.equal(w.player.hp,2);});
test('Moth telegraphs a three-pulse attack then recovers',()=>{const w=new RootWorld();const e=w.enemies.find(e=>e.kind==='moth');Object.assign(w.player,{x:3890,y:500});e.cooldown=0;w.updateEnemy(e,1/120,500);assert.equal(e.state,'windup');for(let i=0;i<80;i++)w.updateEnemy(e,1/120,500);assert.equal(w.projectiles.length,0);for(let i=0;i<45;i++)w.updateEnemy(e,1/120,500);assert.equal(w.projectiles.length,3);assert(['strike','recover'].includes(e.state));});
test('Hauler warning and recovery are longer than the active strike',()=>{const w=new RootWorld();const e=w.enemies.find(e=>e.kind==='hauler');Object.assign(w.player,{x:5360,y:560});e.cooldown=0;w.updateEnemy(e,1/120,560);assert.equal(e.state,'windup');for(let i=0;i<100;i++)w.updateEnemy(e,1/120,560);assert.equal(e.state,'windup');for(let i=0;i<50;i++)w.updateEnemy(e,1/120,560);assert.equal(e.state,'strike');for(let i=0;i<40;i++)w.updateEnemy(e,1/120,560);assert.equal(e.state,'recover');});
test('Pump and chapter completion require all seeds and explicit interaction',()=>{const w=new RootWorld();Object.assign(w.player,{x:6320,y:560});w.interact();assert(!w.pumpOn);w.seeds=new Set(['1','2','3']);w.interact();assert(w.pumpOn);w.player.x=6500;w.interact();assert(w.completed);});
test('Opening is clear below the first jump',()=>{
 const w=new RootWorld();assert(!w.surfaces().some(t=>t.x<720&&t.x+t.width>620));
 step(w,330,{right:true});assert.equal(w.deaths,1);
});
// Controller-driven route: no teleporting; waits and jumps use the actual physics.
test('Full Rootworks traversal completes with three seeds, three checkpoints and no deaths',()=>{
 const w=new RootWorld();let lastJump=-10;
 for(let i=0;i<26000&&!w.completed;i++){
  const p=w.player;let right=true,jump=false,interact=false;
  if(p.x>1400&&p.x<1520&&w.routing==='lift'){right=false;interact=true;}
  if(p.x>2080&&p.x<2200&&w.routing!=='lift'){right=false;interact=true;}
  if(p.grounded){const t=w.surfaces().find(s=>s.id===p.on);
   if(t?.id==='shaftBottom'&&p.x>=2660){right=false;}
   if(t?.id==='rail01'){right=w.platform.y<365;jump=right;}
   else if(t&&t.x+t.width-p.x<32){const next=w.terrain.filter(s=>!s.id.startsWith('secret')&&!s.id.startsWith('haulerBypass')&&s.x>=t.x+t.width&&s.id!==t.id).sort((a,b)=>a.x-b.x)[0];jump=!!next&&(next.x>t.x+t.width+1||next.top_y<t.top_y);}
   if(p.x>4400&&p.x<4450||p.x>4630&&p.x<4680)jump=true;
   if(p.x>5090&&p.x<5140||p.x>5370&&p.x<5420)jump=true;
  }
  if(p.x>6270&&p.x<6380&&!w.pumpOn){right=false;interact=true;}
  if(p.x>6440)interact=true;
  w.step({right,jump:true,jumpPressed:jump,interactPressed:interact});
 }
 assert(w.completed,JSON.stringify({p:w.player,x:w.platform,route:w.routing,seeds:[...w.seeds]}));assert.equal(w.seeds.size,3);assert.equal(w.checkpoint,3);assert.equal(w.deaths,0);
});
require('fs').writeFileSync('rootworks-verification.json',JSON.stringify({checks_passed:checks},null,2));
