const assert=require('node:assert/strict')
require('./dist/core')
require('./dist/sky')
const P=require('./dist/progression')
const {HeartWorld,plan}=require('./dist/heart')
const route=require('./heart-route.cjs')
const arena=()=>new HeartWorld({ratingVersion:1,checkpoint:3,seeds:['1','2','3'],powered:true})
function test(name,f){f();console.log('PASS '+name)}
test('Chapter ten is earned after the Express, including with legacy saves',()=>{
 assert(!P.state(10,{},[],[]).playable)
 const saves=[];saves[8]={completed:true}
 assert(P.state(10,P.migrate({},saves),[],[]).playable)
})
test('Input-only journey from the Leviathan through all three phases and the full ending',()=>{
 const w=new HeartWorld(),states=new Set(),checkpoints=new Set(),hits=new Set()
 let finishedAt
 assert.equal(w.player.on,'crown');assert.equal(w.enemies.length,30)
 route(w,()=>{
  checkpoints.add(w.checkpoint)
  if(w.boss){states.add(w.boss.state);hits.add(w.boss.hp)}
  if(w.outro)finishedAt??=w.time
 })
 assert.deepEqual([...checkpoints],[0,1,2,3])
 for(const s of ['aim','open','wave','laser','rush','down'])assert(states.has(s),s)
 assert.deepEqual([...hits],[6,5,4,3,2,1,0]);assert.equal(w.seeds.size,3)
 assert.equal(w.time,finishedAt);assert(w.outro>=28.5);assert(w.completed)
 assert.equal(w.damageTaken+w.deaths,0);assert.equal(P.rate(10,w.snapshot()),3)
 assert.equal(w.events.filter(e=>e.type==='complete').length,1)
})
test('The altar rejects missing seeds and saves a separate full-health arena checkpoint',()=>{
 const w=new HeartWorld({ratingVersion:1,checkpoint:2,time:61})
 Object.assign(w.player,{x:plan.altar,y:507});w.interact();assert(!w.boss)
 w.seeds=new Set(['1','2','3']);w.caches.add('CACHE B');w.player.hp=1;w.interact()
 assert.equal(w.player.hp,3);assert.equal(w.checkpoint,3)
 w.boss.hp=2;w.damageTaken=1
 const reload=new HeartWorld(w.snapshot());assert.equal(reload.boss.hp,6)
 assert.equal(reload.damageTaken,1);assert.equal(reload.time,61);assert(reload.caches.has('CACHE B'))
 reload.die();for(let n=0;n<150;n++)reload.step()
 assert.equal(reload.deaths,1);assert.equal(reload.boss.hp,6);assert.equal(reload.player.x,plan.base+355)
})
test('A missed plate sends waves instead of exposing the heart',()=>{
 const w=arena();w.player.x=plan.base+640
 for(let n=0;n<380;n++)w.step()
 assert.equal(w.boss.state,'miss');assert.equal(w.boss.waves.length,2)
 assert(!w.surfaces().some(t=>t.id==='fist'))
})
test('Either disc locks the impact before the player evades',()=>{
 for(const x of [432,920]){
  const w=arena();w.player.x=plan.base+x
  for(let n=0;n<289;n++)w.step()
  assert(w.boss.lock);assert.equal(w.boss.target,x)
  for(let n=0;n<115;n++)w.step({left:x===432,right:x===920})
  assert.equal(w.damageTaken,0);assert.equal(w.boss.state,'open')
  assert(w.surfaces().some(s=>s.id==='fist'))
 }
})
test('Both beam directions hit the floor, spare the side ledge and respect a shield',()=>{
 for(const side of [-1,1])for(const [y,shield,damage] of [[554,0,1],[414,0,0],[554,6,0]]){
  const w=arena()
  Object.assign(w.boss,{state:'laser',beamSide:side,timer:1.94,phase:1})
  Object.assign(w.player,{x:plan.base+(side<0?200:1070),y,invuln:0})
  w.shieldTime=shield;w.step();assert.equal(w.damageTaken,damage)
  if(shield)assert.equal(w.shieldTime,0)
 }
})
test('A direct jump cannot bypass the fist launch',()=>{
 const w=arena();Object.assign(w.boss,{state:'open',timer:.8,target:432,stun:4})
 Object.assign(w.player,{x:plan.base+646,y:370,vy:240,grounded:false});w.step()
 assert.equal(w.boss.hp,6)
})
test('The last hit still requires restoration, with an optional skip after seven seconds',()=>{
 const w=arena();Object.assign(w.boss,{hp:0,state:'down',timer:2})
 w.player.x=plan.base+455;w.step();assert(!w.completed&&!w.outro)
 w.step({interactPressed:true});assert(w.outro)
 for(let i=0;i<800;i++)w.step()
 w.step({interactPressed:true});assert(!w.completed)
 for(let i=0;i<50;i++)w.step()
 w.step({interactPressed:true});assert(w.completed)
})
test('210 seconds clean, 300 seconds with damage, and completion medals',()=>{
 const run={completed:true,ratingVersion:1,time:210}
 assert.equal(P.rate(10,run),3)
 assert.equal(P.rate(10,{...run,time:300,damageTaken:1}),2)
 assert.equal(P.rate(10,{...run,time:300.01}),1)
})
