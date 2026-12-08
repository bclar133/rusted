const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('./dist/core.js');require('./dist/rootworks.js');const {SkyWorld,plan}=require('./dist/sky.js');
const step=(w,n,input={})=>{for(let i=0;i<n;i++)w.step(input)};
function test(n,f){f();console.log('PASS '+n);}
test('Sky Gardens has ten enemies, three distinct new types and three checkpoints',()=>{assert.equal(plan.enemies.length,10);for(const k of ['wasp','fox','sentinel'])assert(plan.enemies.some(e=>e.kind===k));assert.equal(plan.checkpoints.length,4);});
test('Shield bloom activates on contact, counts down, and regrows after cooldown',()=>{const w=new SkyWorld();Object.assign(w.player,{x:330,y:560});w.step();assert(w.shieldTime>5.9);assert(w.bloomCooldown.BLOOM0>13);step(w,120);assert(w.shieldTime<5.1);assert(w.shieldTime>4.9);w.shieldTime=0;w.step();assert.equal(w.shieldTime,0);step(w,1600);assert(w.shieldTime>0);});
test('One shield absorbs one hit, honours invulnerability and cannot protect against falls',()=>{const w=new SkyWorld();w.player.invuln=0;w.shieldTime=6;w.hurt(300);assert.equal(w.player.hp,3);assert.equal(w.shieldTime,0);w.hurt(300);assert.equal(w.player.hp,3);w.player.invuln=0;w.hurt(300);assert.equal(w.player.hp,2);w.shieldTime=6;w.die('fall');assert(w.player.dead);step(w,140);assert.equal(w.shieldTime,0);});
test('Saved checkpoint, seeds, memories, irrigation and remaining shield restore; replay starts at entry',()=>{const w=new SkyWorld();w.checkpoint=2;w.seeds.add('1');w.caches.add('CACHE A');w.canopyOn=true;w.shieldTime=3;const r=new SkyWorld(w.snapshot());assert.equal(r.player.x,3370);assert(r.seeds.has('1'));assert(r.caches.has('CACHE A'));assert(r.canopyOn);assert.equal(r.shieldTime,3);assert.equal(new SkyWorld().player.x,110);});
test('Irrigation and exit need all three seeds and explicit interaction',()=>{const w=new SkyWorld();Object.assign(w.player,{x:8630,y:480});w.interact();assert(!w.canopyOn);w.seeds=new Set(['1','2','3']);w.interact();assert(w.canopyOn);w.player.x=8830;assert(!w.completed);w.interact();assert(w.completed);});
test('New enemies telegraph before attack, recover, and stop attacking when defeated',()=>{for(const kind of ['wasp','fox','sentinel']){const w=new SkyWorld(),e=w.enemies.find(e=>e.kind===kind);Object.assign(w.player,{x:e.x-150,y:e.y+20});e.cooldown=0;w.updateEnemy(e,1/120,w.player.y);assert.equal(e.state,'windup');for(let i=0;i<50;i++)w.updateEnemy(e,1/120,w.player.y);assert.equal(e.state,'windup');for(let i=0;i<90;i++)w.updateEnemy(e,1/120,w.player.y);assert(['strike','recover'].includes(e.state));e.dead=true;e.defeatTime=0;const count=w.projectiles.length;w.updateEnemy(e,.5,w.player.y);assert.equal(w.projectiles.length,count);assert.equal(e.defeatTime,.5);}});
test('Every background waterfall changes across frames, including reduced motion',()=>{const scope={window:{},document:{createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}};vm.runInNewContext(fs.readFileSync('dist/sky-fx.js','utf8'),scope);for(const reduced of [false,true]){const draw=t=>{const points=[];const ctx=new Proxy({createLinearGradient:()=>({addColorStop(){}}),moveTo:(x,y)=>points.push([x,y])},{get:(o,k)=>k in o?o[k]:(()=>{})});scope.window.RustedSkyFX.waterfall(ctx,320,240,15,250,t,reduced);return points;};assert.notDeepEqual(draw(.1),draw(.8));}});
test('Full route clears ten-enemy encounters, shields, seeds, checkpoints and final gate without deaths',()=>{
 const w=new SkyWorld();let lastJump=-10;
 for(let i=0;i<20000&&!w.completed;i++){
  const p=w.player,s=w.surfaces().find(t=>t.id===p.on);const nearEdge=s&&s.x+s.width-p.x<31&&p.x<8200;
  let jump=p.grounded&&nearEdge&&w.time-lastJump>.2;
  if(jump)lastJump=w.time;
  w.step({right:p.x<8840,jump:true,jumpPressed:jump,interactPressed:p.x>8590});
 }
 assert(w.completed,JSON.stringify({p:w.player,seeds:[...w.seeds],deaths:w.deaths}));assert.equal(w.deaths,0);assert.equal(w.seeds.size,3);assert.equal(w.checkpoint,3);
});

test('Sky Gardens ambience works with sound enabled and no pipe drip map',()=>{
 const scope={world:new SkyWorld(),screen:'play',prefs:{audio:true}};
 const src=fs.readFileSync('dist/game.js','utf8');
 vm.runInNewContext(src.slice(src.indexOf('class Soundscape{'),src.indexOf('const audio='))+';globalThis.Soundscape=Soundscape;',scope);
 const audio=new scope.Soundscape();audio.context={currentTime:1};audio.waterSource={};audio.waterGain={gain:{setTargetAtTime(){}}};
 audio.waterAmbience();assert.equal(audio.lastDrip,0);
});
