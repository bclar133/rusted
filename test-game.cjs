const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {MossWorld}=require('./dist/core.js');
const plan=JSON.parse(fs.readFileSync('./dist/assets/level.json'));
const results=[];
function test(name,fn){fn();results.push(name);console.log('PASS',name);}
function step(w,n,input={}){for(let i=0;i<n;i++)w.step(input,1/120);}
test('Running accelerates to full speed and collects the first seed',()=>{const w=new MossWorld(plan);step(w,120,{right:true});assert(w.player.x>340&&w.player.x<370);assert(w.seeds.has('1'));assert.equal(w.player.y,560);});
test('Holding jump gives a meaningfully higher leap than a tap',()=>{function apex(hold){const w=new MossWorld(plan);w.step({jumpPressed:true,jump:true});let y=w.player.y;for(let i=0;i<120;i++){w.step({jump:hold||i<3});y=Math.min(y,w.player.y);}return 560-y;}assert(apex(true)>185);assert(apex(false)<140);assert(apex(true)-apex(false)>50);});
test('Coyote time permits a jump just after leaving a ledge',()=>{const w=new MossWorld(plan);Object.assign(w.player,{x:550,y:560,grounded:false,coyote:.07});w.step({jumpPressed:true,jump:true});assert(w.player.vy< -700);});
test('A jump buffered shortly before landing fires after contact',()=>{const w=new MossWorld(plan);Object.assign(w.player,{x:300,y:549,vy:180,grounded:false,coyote:0});w.step({jumpPressed:true,jump:true});step(w,20,{jump:true});assert(w.player.vy<0);assert(w.player.y<549);});
test('Safe catch-floor side collision blocks walking through raised ground',()=>{const w=new MossWorld(plan);Object.assign(w.player,{x:600,y:650,grounded:true});step(w,120,{right:true});assert(w.player.x<=621.01);assert.equal(w.player.y,650);});
test('One-way platforms allow upward passage and catch the returning player',()=>{const w=new MossWorld(plan);Object.assign(w.player,{x:1740,y:520,vy:-620,grounded:false,coyote:0});let min=520;for(let i=0;i<150;i++){w.step({jump:true});min=Math.min(min,w.player.y);}assert(min<450);assert.equal(w.player.y,450);assert.equal(w.player.on,'p01');});
test('The moving platform carries a standing player without drift',()=>{const w=new MossWorld(plan);w.powered=true;w.platformTime=2;w.platform.x=2900;Object.assign(w.player,{x:2990,y:500,grounded:true,on:'rail01',vx:0,vy:0});step(w,120);assert(Math.abs(w.player.x-w.platform.x-90)<1);assert.equal(w.player.on,'rail01');});
test('Damage grants temporary invulnerability',()=>{const w=new MossWorld(plan);w.player.invuln=0;w.hurt(200);assert.equal(w.player.hp,2);w.hurt(200);assert.equal(w.player.hp,2);});
test('Checkpoint reboot preserves seeds, recovered memories and restored power',()=>{const w=new MossWorld(plan);w.checkpoint=2;w.seeds=new Set(['1','2','3']);w.caches.add('CACHE A');w.powered=true;w.die();step(w,135);assert.equal(w.player.x,2680);assert.equal(w.player.hp,3);assert.equal(w.seeds.size,3);assert.equal(w.caches.size,1);assert(w.powered);const r=new MossWorld(plan,w.snapshot());assert.equal(r.checkpoint,2);assert.equal(r.seeds.size,3);assert(r.powered);});
test('Power restoration requires all three seeds and an interaction at the socket',()=>{const w=new MossWorld(plan);w.player.x=2590;w.interact();assert(!w.powered);w.seeds=new Set(['1','2','3']);w.interact();assert(w.powered);assert(w.player.interact>0);});
test('A complete controller-driven route reaches the exit without teleporting or deaths',()=>{
 const w=new MossWorld(plan);
 for(let i=0;i<14000&&!w.completed;i++){
  const p=w.player;let right=true,jump=false,interact=false;
  if(!w.powered&&p.x>2540&&p.x<2640){right=false;interact=true;}
  const surface=w.surfaces().find(s=>s.id===p.on);
  if(surface&&p.grounded){
   if(surface.id==='g05'&&p.x>2690){right=w.platform.x-(p.x+p.w/2)<145;jump=right;}
   else if(surface.id==='rail01'){right=w.platform.x+w.platform.width>3155;jump=right;}
   else if(surface.x+surface.width-p.x<35){const next=w.terrain.filter(s=>!s.id.startsWith('bonus')&&s.x>=surface.x+surface.width&&s.id!==surface.id).sort((a,b)=>a.x-b.x)[0];jump=!!next&&(next.x>surface.x+surface.width+1||next.top_y<surface.top_y);}
   if(p.x>3700&&p.x<3770&&surface.id==='g07')jump=true;
  }
  if(p.x>5790)interact=true;
  w.step({right,jump:true,jumpPressed:jump,interactPressed:interact});
 }
 assert(w.completed);assert.equal(w.seeds.size,3);assert.equal(w.checkpoint,3);assert(w.powered);assert.equal(w.deaths,0);
});
test('All art manifest references resolve to included files',()=>{const box={window:{}};vm.runInNewContext(fs.readFileSync('./dist/assets/manifest.js','utf8'),box);for(const name of Object.values(box.window.MOSS_ASSETS.images))assert(fs.existsSync(path.join('dist',name)),name);for(const sprite of Object.values(box.window.MOSS_ASSETS.sprites)){assert(box.window.MOSS_ASSETS.images[sprite.image]);assert(sprite.count>0&&sprite.cols>0);}});
fs.writeFileSync('verification.json',JSON.stringify({checks_passed:results,scope:'Deterministic controller and asset checks; browser visuals and menus checked separately.'},null,2));
console.log(`${results.length} checks passed.`);
