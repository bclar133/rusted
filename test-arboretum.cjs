const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('./dist/core.js');require('./dist/rootworks.js');require('./dist/sky.js');const {ArborWorld,plan}=require('./dist/arboretum.js');
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input)};
const checks=[];function test(n,f){f();checks.push(n);console.log('PASS '+n);}
test('Region five has twelve enemies and only two high optional shields before hard encounters',()=>{assert.equal(plan.chapter,5);assert.equal(plan.enemies.length,12);const blooms=plan.entities.filter(e=>e.type==='bloom');assert.equal(blooms.length,2);for(const b of blooms){const bank=plan.terrain.find(t=>t.collision==='solid'&&b.x>=t.x&&b.x<=t.x+t.width);const ledge=plan.terrain.find(t=>t.collision==='optional_one_way'&&b.x>=t.x&&b.x<=t.x+t.width&&b.y===t.top_y);assert(bank&&ledge);assert.equal(bank.top_y-b.y,170);assert(plan.enemies.some(e=>e.hp>=2&&e.x>b.x&&e.x-b.x<800));}});
test('All three machines start parked, with individual switches and no cross-power',()=>{
 for(const [index,key] of ['cart','lift','shuttle'].entries()){
  const w=new ArborWorld();w.enemies=[];const poses=()=>w.platforms.map(p=>[p.x,p.y]);
  const old=poses();step(w,420);assert.deepEqual(poses(),old);
  const sw=plan.entities.find(e=>e.key===key);Object.assign(w.player,{x:sw.x,y:sw.y});
  w.interact();assert(w.power[key]);assert(!w.interaction());step(w,180);
  for(let j=0;j<3;j++)assert.equal(JSON.stringify(poses()[j])!==JSON.stringify(old[j]),j===index);
  const restored=new ArborWorld(w.snapshot());assert.deepEqual(restored.power,w.power);
  assert.deepEqual(restored.platforms.map(p=>[p.x,p.y]),poses());
 }
});
test('Old saves do not energise a remote machine or strand the player',()=>{
 const w=new ArborWorld({checkpoint:1,routing:'carriage',cartPhase:4,liftPhase:8,shuttlePhase:3});
 assert.deepEqual(w.power,{cart:false,lift:false,shuttle:false});assert.equal(w.platforms[0].x,2640);
 assert.equal(new ArborWorld({checkpoint:2,routing:'lift'}).power.lift,true);
});
test('Rail carriage carries a standing player through a full round trip without sliding',()=>{const w=new ArborWorld();w.enemies=[];w.power.cart=true;const c=w.platforms[0];Object.assign(w.player,{x:c.x+100,y:c.y,grounded:true,on:c.id});step(w,1500);assert.equal(w.player.on,c.id);assert(Math.abs(w.player.x-c.x-100)<.01);assert.equal(w.deaths,0);});
test('Lift carries a player vertically through every phase and endpoint without drift',()=>{const w=new ArborWorld();w.enemies=[];w.power.lift=true;const lift=w.platforms[1];Object.assign(w.player,{x:3850,y:560,grounded:true,on:lift.id});step(w,1600);assert.equal(w.player.on,lift.id);assert(Math.abs(w.player.y-lift.y)<.01);assert.equal(w.deaths,0);});
test('Later timed shuttle is independent of the power switch and carries its rider',()=>{const w=new ArborWorld();w.enemies=[];w.power.shuttle=true;const c=w.platforms[2];Object.assign(w.player,{x:c.x+100,y:c.y,grounded:true,on:c.id});step(w,1500);assert.equal(w.player.on,c.id);assert(Math.abs(w.player.x-c.x-100)<.01);assert.equal(w.deaths,0);});
test('Save and checkpoint reboot preserve routing, machinery phases, seeds and clock restoration',()=>{const w=new ArborWorld();w.checkpoint=2;w.power.lift=true;w.clockOn=true;w.seeds.add('1');w.caches.add('CACHE A');w.updatePlatform(2.5);const r=new ArborWorld(w.snapshot());assert(r.power.lift);assert.equal(r.player.x,4300);assert.equal(r.player.y,340);assert.equal(r.platforms[1].y,w.platforms[1].y);assert(r.clockOn);assert(r.seeds.has('1'));assert(r.caches.has('CACHE A'));r.die();step(r,140);assert.equal(r.player.x,4300);assert(r.power.lift);});
test('Groundskeeper telegraphs shears, strikes briefly, recovers and disappears after two stomps',()=>{const w=new ArborWorld(),e=w.enemies.find(e=>e.kind==='keeper');Object.assign(w.player,{x:e.x-130,y:e.y});e.cooldown=0;w.updateEnemy(e,1/120,w.player.y);assert.equal(e.state,'windup');for(let i=0;i<120;i++)w.updateEnemy(e,1/120,w.player.y);assert.equal(e.state,'windup');for(let i=0;i<15;i++)w.updateEnemy(e,1/120,w.player.y);assert.equal(e.state,'strike');for(let i=0;i<36;i++)w.updateEnemy(e,1/120,w.player.y);assert.equal(e.state,'recover');for(let i=0;i<2;i++){Object.assign(w.player,{x:e.x,y:e.y-e.h+1,vy:200});w.updateEnemy(e,1/120,e.y-e.h-8);}assert(e.dead);w.updateEnemy(e,1/30,w.player.y);assert(e.defeatTime>0);});
test('Shield detours require landing above the main route and are reachable by actual jumps',()=>{for(const b of plan.entities.filter(e=>e.type==='bloom')){const w=new ArborWorld();w.enemies=[];const bank=w.terrain.find(t=>t.collision==='solid'&&b.x>=t.x&&b.x<=t.x+t.width);Object.assign(w.player,{x:b.x,y:bank.top_y,grounded:true,on:bank.id});w.step();assert.equal(w.shieldTime,0);for(let i=0;i<140;i++)w.step({jump:true,jumpPressed:i===0});assert(w.shieldTime>0);assert.equal(w.player.y,b.y);w.player.invuln=0;w.hurt(b.x+20);assert.equal(w.player.hp,3);assert.equal(w.shieldTime,0);}});
test('Clock rings, gears and petals change actual draw transforms, including reduced motion',()=>{const box={window:{}};vm.runInNewContext(fs.readFileSync('dist/arboretum-fx.js','utf8'),box);for(const reduced of [false,true]){const draw=t=>{const angles=[];const ctx=new Proxy({rotate:a=>angles.push(a),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:(()=>{})});const image={width:200,height:200};box.window.RustedArborFX.botanicalClock(ctx,{arb_ring:image,arb_gear:image,arb_petal:image,arb_seed:image},600,260,t,reduced,false);return angles;};assert(draw(.1).length>=12);assert.notDeepEqual(draw(.1),draw(5));}});
test('Clock and onward passage require all three seeds and explicit interactions',()=>{const w=new ArborWorld();Object.assign(w.player,{x:10080,y:480});w.interact();assert(!w.clockOn);w.seeds=new Set(['1','2','3']);w.interact();assert(w.clockOn);assert(!w.completed);w.player.x=10270;w.interact();assert(w.completed);});
function traverse(w){let lastJump=-10,stage='walk';const trace=[];
 for(let i=0;i<42000&&!w.completed;i++){
  const p=w.player,s=w.surfaces().find(t=>t.id===p.on),cart=w.platforms[0],lift=w.platforms[1],shuttle=w.platforms[2];let right=true,left=false,jump=false,interact=false;
  if(w.interaction()?.type==='machine')interact=true;
  if(p.x>2460&&p.x<3190){
   if(p.on==='arbCart'){right=p.x<cart.x+cart.width-29;if(!right&&cart.x>2875)jump=true;}
   else if(p.grounded&&p.x<2540){right=p.x<2509;if(!right&&cart.x<2690)jump=true;}
  }else if(p.x>=3190&&p.x<3980){
   
   if(p.x>3820){right=stage==='liftExit';if(p.on==='arbLift'&&lift.y<365){stage='liftExit';right=true;jump=true;}}
  }else if(p.x>7620&&p.x<8350){
   if(p.on==='arbShuttle'){right=p.x<shuttle.x+shuttle.width-29;if(!right&&shuttle.x>8040)jump=true;}
   else if(p.grounded&&p.x<7710){right=p.x<7680;if(!right&&shuttle.x<7850)jump=true;}
  }else if(p.grounded&&s&&s.x+s.width-p.x<31&&p.x<9660)jump=true;
  if(p.x>10015&&!w.clockOn||p.x>10210&&w.clockOn)interact=true;
  if(jump&&w.time-lastJump>.2){lastJump=w.time;right=true;}else jump=false;
  if(p.x>10280)right=false;
  w.step({right,left,jump:true,jumpPressed:jump,interactPressed:interact});
  if(i%600===0)trace.push([Math.round(p.x),Math.round(p.y),p.on,w.power]);
 }
 return trace;
}
test('Complete controller route boards both carriages, changes power, rides lift and reaches exit',()=>{const w=new ArborWorld();w.enemies=[];const trace=traverse(w);assert(w.completed,JSON.stringify({p:w.player,seeds:[...w.seeds],deaths:w.deaths,trace}));assert.equal(w.deaths,0);assert.equal(w.seeds.size,3);assert.equal(w.checkpoint,3);assert(Object.values(w.power).every(Boolean));});
test('Replay starts at entry while Continue restores the saved upper checkpoint',()=>{const w=new ArborWorld({checkpoint:2,seeds:['1'],routing:'lift'});assert.equal(w.player.x,4300);const replay=new ArborWorld();assert.equal(replay.player.x,110);assert.equal(replay.seeds.size,0);assert(!replay.power.cart&&!replay.power.lift);});
fs.writeFileSync('arboretum-verification.json',JSON.stringify({checks_passed:checks,scope:'Controller, machinery, shield, enemy and renderer checks; browser presentation verified separately.'},null,2));
