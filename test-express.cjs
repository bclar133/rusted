const assert=require('node:assert/strict');
require('./dist/core');require('./dist/sky');
const {ExpressWorld,plan,coast}=require('./dist/express');
const P=require('./dist/progression');
const traverse=require('./express-route.cjs');
function check(label,f){f();console.log('PASS '+label)}
function run(w,n,input={},dt=1/120){for(let i=0;i<n;i++)w.step(input,dt)}
const save={checkpoint:3,seeds:['1','2','3'],ratingVersion:1,time:45};
check('The Express has 24 guards, three springs, nine breakaway cars and two optional blooms',()=>{
 assert.equal(plan.enemies.length,24);assert.equal(plan.terrain.filter(t=>t.kind==='spring').length,3);
 assert.equal(plan.terrain.filter(t=>t.kind==='break').length,9);assert.equal(plan.entities.filter(t=>t.type==='bloom').length,2)
});
check('Existing completions and saved games unlock the Express, fresh profiles do not',()=>{
 assert(!P.state(9,{},[],[]).playable);assert(P.state(9,{8:{stars:1}},[],[]).playable);
 const saves=[];saves[7]={completed:true};assert(P.state(9,P.migrate({},saves),saves,[]).playable)
});
check('Springs carry the robot up with jump released at 60 and 120 Hz',()=>{
 for(const hz of [60,120])for(let i of [1,9,25]){
  let w=new ExpressWorld(),a=w.terrain[i];if(i===25)w.escape=5;w.enemies=[];Object.assign(w.player,{x:a.x+50,y:a.top_y,vx:260});
  run(w,1,{right:true},1/hz);assert(w.bounce);
  for(let n=0;n<2*hz&&!w.player.grounded;n++)run(w,1,{right:true},1/hz)
  assert.equal(w.player.on,'car'+(i+1))
 }
});
check('Breakaway decks detach and reset on respawn',()=>{
 let w=new ExpressWorld();w.enemies=[];Object.assign(w.player,{x:2470,y:480});
 run(w,49);assert.equal(w.player.on,'car4');run(w,4);assert(!w.player.grounded);
 w.spawn();assert.equal(w.terrain[4].drop,0)
});
check('Parallel shuttle carries an idle passenger without sliding',()=>{
 let w=new ExpressWorld(),a=w.platforms[0];w.enemies=[];Object.assign(w.player,{x:a.x+55,y:a.top_y,on:a.id});
 run(w,180);assert(Math.abs(w.player.x-a.x-55)<.1);assert.equal(w.player.y,a.top_y)
});
check('A shield blocks a steam jet with no damage and no second hit inside the same burst',()=>{
 let w=new ExpressWorld();w.enemies=[];w.shieldTime=6;w.age=2.38-2140*.009+6*2.9;Object.assign(w.player,{x:2140,y:458,invuln:0});
 run(w,34);assert(!w.shieldTime);assert.equal(w.player.hp,3);assert.equal(w.damageTaken,0)
});
check('Whistle requires all seeds and cannot be skipped',()=>{
 let w=new ExpressWorld();Object.assign(w.player,{x:11255,y:467});w.interact();assert(!w.escape);
 w.player.x=11455;run(w,10,{right:true});assert.equal(w.player.x,11455)
});
check('A failed escape restarts at the whistle with the clock and pickups intact',()=>{
 let w=new ExpressWorld(save);w.player.x=11255;w.interact();assert(w.escape);run(w,300);assert(w.player.dead);
 run(w,135);assert(!w.escape);assert.equal(w.seeds.size,3);assert.equal(w.player.x,11120);assert.equal(w.deaths,1);
 const again=new ExpressWorld(w.snapshot());assert.equal(again.time,w.time);assert.equal(again.checkpoint,3);
 assert.equal(new ExpressWorld().player.x,100);
});
check('Full right, jump and interact route earns three stars without shields, teleports or enemy changes',()=>{
 let w=new ExpressWorld();traverse(w);assert(w.completed);assert(w.rescue>2);assert.equal(w.player.y,coast(w.player.x));
 assert.equal(w.seeds.size,3);assert.equal(w.checkpoint,3);assert.equal(w.damageTaken+w.deaths,0);
 assert(!w.events.some(e=>e.type==='shieldBloom'));assert.equal(P.rate(9,w.snapshot()),3);
 assert.equal(w.events.filter(e=>e.type==='complete').length,1);
 assert.equal(P.rate(9,{...w.snapshot(),damageTaken:1}),2);assert.equal(P.rate(9,{...w.snapshot(),time:111}),1)
})
