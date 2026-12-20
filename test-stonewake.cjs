const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');require('./dist/core');require('./dist/rootworks');require('./dist/sky');const {QuarryWorld,plan}=require('./dist/stonewake');const P=require('./dist/progression');const traverse=require('./stonewake-route.cjs');
const checks=[];function test(n,f){f();checks.push(n);console.log('PASS '+n);}const steps=(w,n,input={},dt=1/120)=>{for(let i=0;i<n;i++)w.step(input,dt);};
function onRock(i=1){const w=new QuarryWorld();w.enemies=[];const r=w.rockfalls[i];Object.assign(w.player,{x:r.x+r.width/2,y:r.top_y,grounded:true,on:r.id,vx:0,invuln:0});return {w,r};}
test('Region eight has thirteen boulder platforms, eighteen existing enemies, three checkpoints and a summit sanctuary',()=>{assert.equal(plan.chapter,8);assert.equal(plan.rocks.length,13);assert.equal(plan.enemies.length,18);assert.equal(plan.checkpoints.length,4);assert(plan.stairs.length>=8);assert(plan.enemies.every(e=>e.x<9940));assert(plan.enemies.every(e=>!plan.rocks.some(r=>e.x>=r.x&&e.x<=r.x+r.width)));});
test('Landing arms a rock once; passing below and jumping through do not arm it',()=>{const {w,r}=onRock();Object.assign(w.player,{y:r.top_y+120,vy:-300,grounded:false,on:null});steps(w,5,{jump:true});assert.equal(r.state,'ready');Object.assign(w.player,{y:r.top_y,vy:0,grounded:true,on:r.id});w.step();assert.equal(r.state,'warning');assert.equal(r.timer,0);steps(w,4);assert.equal(w.events.filter(e=>e.type==='rockWarning').length,1);});
test('Later platforms allow 0.50 seconds; the introduction gives a longer 0.64-second warning and fall',()=>{for(const i of [0,1]){const {w,r}=onRock(i);w.step();assert.equal(r.warning+.24,i===0?.64:.5);const before=Math.round((r.warning+.24)*120)-1;Object.assign(w.player,{x:110,y:560,grounded:true,on:'entry'});steps(w,before);assert.notEqual(r.state,'smashed');w.step();assert.equal(r.state,'smashed');assert(!w.surfaces().some(s=>s.id===r.id));assert.equal(w.events.filter(e=>e.type==='boulderFall').length,1);assert.equal(w.events.filter(e=>e.type==='rockImpact').length,1);}});
test('Moving departures clear each rockfall at 60 and 120 Hz, including delayed jumps',()=>{for(const dt of [1/60,1/120])for(const i of [0,2,5,9])for(const reaction of [.08,.12]){const {w,r}=onRock(i);w.step({},dt);steps(w,Math.ceil(reaction/dt),{},dt);w.step({right:true,jump:true,jumpPressed:true},dt);steps(w,Math.round(.55/dt),{right:true,jump:true},dt);assert.equal(w.deaths,0,JSON.stringify({dt,i,reaction}));assert(w.player.x>r.x+r.width);}});
test('Introductory rockfall allows a stationary learner a quarter-second response',()=>{const {w}=onRock(0);w.step();steps(w,29);w.step({right:true,jump:true,jumpPressed:true});steps(w,66,{right:true,jump:true});assert.equal(w.deaths,0);});
test('An unshielded boulder still crushes a waiting player despite ordinary contact invulnerability',()=>{const {w,r}=onRock();w.player.invuln=5;steps(w,75);assert(w.deaths>=1);assert(w.events.some(e=>e.type==='shutdown'&&e.reason==='boulder'));assert.equal(r.state,'smashed');});
test('A shield absorbs the whole boulder overlap without health loss, damage rating or shutdown',()=>{
 for(const dt of [1/60,1/120])for(const invuln of [0,5]){
  const {w,r}=onRock();w.shieldTime=6;w.player.invuln=invuln;
  // Stop shortly after impact, before falling off the destroyed platform.
  steps(w,Math.round(.7/dt),{},dt);
  assert(r.shieldBlocked);assert.equal(r.state,'smashed');assert.equal(w.player.hp,3);assert.equal(w.damageTaken,0);assert.equal(w.deaths,0);assert(!w.player.dead);
  assert(!w.events.some(e=>e.type==='hurt'||e.type==='shutdown'));
  assert.equal(w.events.filter(e=>e.type==='shieldBreak').length,invuln?0:1);
  // Removing ordinary invulnerability must not let this same rock hit again.
  w.player.invuln=0;const b=w.boulderPose(r);Object.assign(w.player,{x:b.x+b.size/2,y:b.y+b.size/2,vy:0,grounded:false,on:null});w.step({},dt);
  assert.equal(w.deaths,0);assert.equal(w.damageTaken,0);
  w.spawn();assert(w.rockfalls.every(r=>!r.shieldBlocked));
 }
});
test('A destroyed platform stays destroyed and cannot support or carry a player until checkpoint restart',()=>{const {w,r}=onRock();w.step();Object.assign(w.player,{x:110,y:560,grounded:true,on:'entry'});steps(w,1000);assert.equal(r.state,'smashed');assert(!w.surfaces().some(s=>s.id===r.id));w.checkpoint=1;w.spawn();assert(w.rockfalls.every(r=>r.state==='ready'));assert.equal(w.player.x,2400);assert.equal(w.player.y,520);});
test('Boulder collision follows the actual falling silhouette; safe neighbouring ledges are unharmed',()=>{const {w,r}=onRock();w.step();Object.assign(w.player,{x:r.x+r.width+130,y:r.top_y,grounded:true,on:null});steps(w,65);assert.equal(w.deaths,0);assert(w.events.some(e=>e.type==='rockImpact'));const p=w.boulderPose({...r,state:'falling',timer:.24});assert.equal(p.y+p.size,r.top_y);assert.equal(p.x+p.size/2,r.x+r.width/2);});
test('Every boulder approaches from the upper left at 12 degrees and continues without an impact snap',()=>{
 const w=new QuarryWorld(),slope=Math.tan(12*Math.PI/180);
 for(const r of w.rockfalls){
  const poses=[0,.06,.12,.18,.24].map(timer=>w.boulderPose({...r,state:'falling',timer}));
  for(let i=1;i<poses.length;i++){const a=poses[i-1],b=poses[i];assert(b.x>a.x);assert(b.y>a.y);assert(Math.abs((b.x-a.x)/(b.y-a.y)-slope)<1e-10);}
  const impact=poses.at(-1),after=w.boulderPose({...r,state:'smashed',impactAge:0});assert.deepEqual(impact,after);
  const exit=w.boulderPose({...r,state:'smashed',impactAge:.1});assert(exit.x>impact.x);assert(Math.abs((exit.x-impact.x)/(exit.y-impact.y)-slope)<1e-10);
  // At the player's head height, the rock is further left than a vertical fall.
  const near=w.boulderPose({...r,state:'falling',timer:.22});assert(near.x<impact.x);
 }
});
test('The first missed jump lands on a safe catch and can return to the entrance',()=>{const w=new QuarryWorld();w.enemies=[];Object.assign(w.player,{x:590,y:610,vy:150,grounded:false,on:null});steps(w,60);assert.equal(w.player.on,'introCatch');w.step({left:true,jump:true,jumpPressed:true});steps(w,70,{left:true,jump:true});assert(w.player.x<540);assert.equal(w.deaths,0);});
test('Stone stair risers match the approved art and can be walked without repeated jumps',()=>{for(const dt of [1/60,1/120]){const w=new QuarryWorld();w.enemies=[];Object.assign(w.player,{x:9870,y:560,grounded:true,on:'stairBase'});steps(w,Math.round(5.2/dt),{right:true},dt);assert(w.player.x>10740);assert.equal(w.player.on,'gateLanding');assert.equal(w.player.y,261);assert.equal(w.deaths,0);assert(!w.events.some(e=>e.type==='jump'));}});
test('Two rare shield blooms require a high optional detour and do not block a clean route',()=>{const blooms=plan.entities.filter(e=>e.type==='bloom');assert.equal(blooms.length,2);for(const b of blooms){const w=new QuarryWorld();w.enemies=[];const ground=w.terrain.find(t=>t.collision==='solid'&&t.x<=b.x&&t.x+t.width>=b.x);assert.equal(ground.top_y-b.y,160);Object.assign(w.player,{x:b.x,y:ground.top_y,grounded:true,on:ground.id});w.step();assert.equal(w.shieldTime,0);w.step({jump:true,jumpPressed:true});steps(w,140,{jump:true});assert(w.shieldTime>0);w.player.invuln=0;w.hurt(b.x+70);assert.equal(w.damageTaken,0);assert.equal(w.shieldTime,0);}});
test('Seeds restore the quarry; the goat then grants passage with one stamp and a hinged gate',()=>{const w=new QuarryWorld();w.enemies=[];Object.assign(w.player,{x:9730,y:560});w.interact();assert(!w.quarryOn);w.seeds=new Set(['1','2','3']);w.interact();assert(w.quarryOn);assert(!w.gateOn);Object.assign(w.player,{x:11000,y:276,grounded:true,on:'summit'});w.interact();assert(w.gateOn);assert.equal(w.gateOpening,0);assert(!w.completed);steps(w,79);assert(w.gateOpening>0);assert.equal(w.events.filter(e=>e.type==='keeperStamp').length,1);steps(w,140);assert.equal(w.gateOpening,1);w.player.x=11290;w.interact();assert(w.completed);assert.equal(w.events.filter(e=>e.type==='keeperBlessing').length,1);});
test('The keeper and gate cannot bypass the three seeds or the restored quarry',()=>{const w=new QuarryWorld();Object.assign(w.player,{x:11000,y:276});w.interact();assert(!w.gateOn);w.player.x=11290;w.interact();assert(!w.completed);assert(w.events.some(e=>e.type==='notice'));});
test('Continue preserves restoration, goat access, seeds and rating history; replay begins fresh',()=>{const w=new QuarryWorld();w.checkpoint=3;w.quarryOn=true;w.gateOn=true;w.time=40;w.damageTaken=1;w.deaths=1;w.seeds=new Set(['1','2','3']);w.caches.add('CACHE A');w.rockfalls[2].state='smashed';const r=new QuarryWorld(w.snapshot());assert.equal(r.player.x,7960);assert(r.quarryOn&&r.gateOn);assert.equal(r.gateOpening,1);assert.equal(r.seeds.size,3);assert.equal(r.time,40);assert.equal(r.damageTaken,1);assert.equal(r.deaths,1);assert(r.caches.has('CACHE A'));assert(r.rockfalls.every(p=>p.state==='ready'));const fresh=new QuarryWorld();assert.equal(fresh.player.x,110);assert(!fresh.gateOn&&!fresh.quarryOn);assert.equal(fresh.time,0);});
test('The existing enemy types react to stomps, defeat and stop inflicting contact damage',()=>{for(const kind of ['crawler','drone','fox','hauler']){const w=new QuarryWorld(),e=w.enemies.find(e=>e.kind===kind),hp=e.hp;for(let i=0;i<hp;i++){Object.assign(w.player,{x:e.x,y:e.y-e.h+1,vy:200,dead:false});w.updateEnemy(e,1/120,e.y-e.h-8);}assert(e.dead);const health=w.player.hp;Object.assign(w.player,{x:e.x,y:e.y,invuln:0});for(let i=0;i<160;i++)w.updateEnemy(e,1/120,w.player.y);assert.equal(w.player.hp,health);assert(e.defeatTime>1.2);}});
const box={window:{}};vm.runInNewContext(fs.readFileSync('dist/stonewake-fx.js','utf8'),box);const fx=box.window.RustedQuarryFX;
test('The keeper is invisible and cannot be spoken to until the three-seed beacon reveals him',()=>{
 const w=new QuarryWorld();w.enemies=[];Object.assign(w.player,{x:11000,y:276});assert.equal(w.interaction(),null);w.interact();assert(!w.gateOn);
 Object.assign(w.player,{x:9730,y:560});w.interact();assert(!w.quarryOn);w.seeds=new Set(['1','2','3']);w.interact();assert(w.quarryOn);assert.equal(w.keeperReveal,0);
 steps(w,72);assert(w.keeperReveal>.5&&w.keeperReveal<.7);steps(w,80);assert.equal(w.keeperReveal,1.2);
 const restored=new QuarryWorld(w.snapshot());assert.equal(restored.keeperReveal,1.2);assert(restored.quarryOn);assert.equal(new QuarryWorld().keeperReveal,0);
 const draws=[],alpha=[];const ctx=new Proxy({save(){},restore(){},drawImage:(im)=>draws.push(im.id)},{set:(o,k,v)=>{if(k==='globalAlpha')alpha.push(v);o[k]=v;return true;},get:(o,k)=>k in o?o[k]:()=>{}});
 const images={sw_goat:{id:'goat'}};fx.sanctuary(ctx,{camera:10000,time:1,quarryOn:false,gateOn:false},images,1280);assert(!draws.includes('goat'));
 fx.sanctuary(ctx,{camera:10000,time:1,quarryOn:true,keeperReveal:.6},images,1280);assert.equal(draws.filter(x=>x==='goat').length,1);assert.equal(alpha.at(-1),.5);
 fx.sanctuary(ctx,{camera:10000,time:1,quarryOn:true,keeperReveal:1.2},images,1280);assert.equal(alpha.at(-1),1);
});
test('Cairnkeeper idle and stamp poses change while all atlas cells retain the same foot pivot',()=>{assert.notEqual(fx.keeperPose(.75,false,0),fx.keeperPose(0,false,0));assert.equal(fx.keeperPose(0,true,.3),4);assert.equal(fx.keeperPose(0,true,.55),5);assert.equal(fx.keeperPose(0,true,.7),6);assert.equal(fx.keeperPose(0,true,2),0);});
test('Complete geometry routes clear all thirteen boulders and all checkpoints at 60 and 120 Hz',()=>{for(const dt of [1/60,1/120]){const w=new QuarryWorld();w.enemies=[];traverse(w,false,dt);assert(w.completed);assert.equal(w.deaths,0);assert.equal(w.checkpoint,3);assert.equal(w.seeds.size,3);assert.equal(w.events.filter(e=>e.type==='rockImpact').length,13);assert.equal(w.events.filter(e=>e.type==='shieldBloom').length,0);}});
test('Controller traversal with every enemy active and both blooms unavailable completes cleanly within three-star time',()=>{const w=new QuarryWorld();w.bloomCooldown={SW_BLOOM1:9999,SW_BLOOM2:9999};traverse(w,true);assert(w.completed,JSON.stringify(w.player));assert.equal(w.deaths,0);assert.equal(w.damageTaken,0);assert.equal(w.checkpoint,3);assert.equal(w.seeds.size,3);assert.equal(w.events.filter(e=>e.type==='rockImpact').length,13);assert.equal(w.events.filter(e=>e.type==='shieldBloom').length,0);assert.equal(P.rate(8,w.snapshot()),3);});
test('Furnace flames and smoke animate deterministically behind clipped openings with no drill or cog',()=>{
 const calls=[];const context=new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:(...a)=>calls.push([k,...a])});
 const images={sw_background:{id:'background'},sw_rotor:{id:'rotor'},sw_drill:{id:'old-drill'},sw_flywheel:{id:'old-cog'}};
 const frame=(t,reduced=false)=>{fx.colossus(context,images,t,reduced,false);return calls.splice(0);};
 const a=frame(0),b=frame(2);assert.notDeepEqual(a,b);assert.deepEqual(b,frame(2));assert.notDeepEqual(b,frame(2,true));
 assert(a.filter(c=>c[0]==='clip').length>=4);assert(a.some(c=>c[0]==='bezierCurveTo'));assert(a.filter(c=>c[0]==='fillRect').length>=27);
 assert(![...a,...b].some(c=>['rotor','old-drill','old-cog'].includes(c[1]?.id)));
 const assetBox={window:{}};vm.runInNewContext(fs.readFileSync('dist/assets/manifest.js','utf8'),assetBox);assert(!assetBox.window.MOSS_ASSETS.images.sw_rotor);assert(!assetBox.window.MOSS_ASSETS.images.sw_drill);
});
test('The same quarry backdrop remains behind the staircase and gate; only transparent foreground is composited',()=>{
 const calls=[];const context=()=>new Proxy({createLinearGradient:()=>({addColorStop(){}}),createRadialGradient:()=>({addColorStop(){}})},{get:(o,k)=>k in o?o[k]:(...a)=>calls.push([k,...a])});
 box.document={createElement:()=>({width:1,height:1,getContext:()=>context()})};
 const images={sw_background:{id:'quarry'},sw_sanctuary:{id:'foreground'},sw_summit:{id:'old-panorama'},sw_rotor:{id:'rotor'}};
 for(const camera of [0,9250,10146])fx.environment(context(),{camera,time:1,quarryOn:false,terrain:[],rockfalls:[]},images,{},1280,false);
 const draws=calls.filter(c=>c[0]==='drawImage');assert.equal(draws.filter(c=>c[1]?.id==='quarry').length,6);assert(draws.some(c=>c[1]?.id==='foreground'));assert(!draws.some(c=>c[1]?.id==='old-panorama'));
});
fs.writeFileSync('stonewake-verification.json',JSON.stringify({checks_passed:checks,scope:'All-enemy, no-shield clean controller completion at the production fixed 120 Hz step; geometry/controller and delayed rock departures also tested at 60 Hz. Rendering and browser presentation checked separately.'},null,2));
