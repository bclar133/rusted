const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('./dist/core.js');const {RootWorld}=require('./dist/rootworks.js');require('./dist/flooded.js');
const {FloodWorld}=require('./dist/flooded.js');
const source=fs.readFileSync('dist/game.js','utf8');
const actorRenderer=source.slice(source.indexOf('function drawLivingActors('),source.indexOf('function rootLamp('));
const calls=[];const ctx=new Proxy({},{get:()=>()=>{}});
const scope={A:{sprites:{}},ctx,W:1280,now:0,drawSprite:(...args)=>calls.push(args),rootLamp(){}};
vm.runInNewContext(actorRenderer,scope);
for(const World of [RootWorld,FloodWorld]){
 const w=new World(),e=w.enemies.find(e=>e.kind==='moth');
 // Kill through the actual stomp collision, which leaves state='hurt'.
 e.hp=1;Object.assign(w.player,{x:e.x,y:e.y-e.h+1,vy:200,invuln:0});
 w.updateEnemy(e,1/120,e.y-e.h-8);assert(e.dead);assert.equal(e.state,'hurt');
 const playerHP=w.player.hp;
 w.updateEnemy(e,.9,w.player.y);assert.equal(w.player.hp,playerHP);
 calls.length=0;scope.drawLivingActors({...w,enemies:[e]},e.x-640);
 const moth=calls.find(a=>a[0]==='moth');assert(moth);assert(Math.abs(moth[7]-.25)<1e-8,'Defeat opacity must win over the hurt flash');
 w.updateEnemy(e,.4,w.player.y);calls.length=0;scope.drawLivingActors({...w,enemies:[e]},e.x-640);
 assert(!calls.some(a=>a[0]==='moth'),'Defeated moth must stop rendering after 1.2 seconds');
 console.log('PASS '+World.name+' stomped moth fades and disappears without further damage');
}
