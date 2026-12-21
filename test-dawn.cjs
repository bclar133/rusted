// Rendering-only invariants. These tests do not require a browser or third-party modules.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const box={window:{}};
for(const n of ['actors','yard-fx','magnetic-fx','stormglass-fx','stonewake-fx','assets/manifest']){
  vm.runInNewContext(fs.readFileSync('dist/'+n+'.js','utf8'),box);
}
const {RustedQuarryFX:quarry,RustedMagneticFX:magnet,RustedStormFX:storm,RustedYardFX:yard,MOSS_ASSETS:art}=box.window;
function test(label,fn){fn();console.log('PASS',label);}
test('Every possible turbine pose uses a valid, bounded atlas rectangle',()=>{
 for(let frame=0;frame<120;frame++){
  const p=yard.pose(frame/60);
  assert(art.images['dawn_vanes'+p.sheet]);
  assert(p.row>=0&&p.row<4&&p.col>=0&&p.col<5);
 }
});
test('Menu and game both use the new assets and the same direction',()=>{
 const js=fs.readFileSync('dist/game.js','utf8');
 assert(js.includes('yard.environment(ctx,state,cam,W,time,prefs.reduced)'));
 assert(!js.includes('images.yard_rotor'));
 assert(art.images.dawn_shroud&&art.images.dawn_warden&&art.images.dawn_player);
 assert(!art.images.yard_rotor);
});
test('Menu reuses the artwork, advances the blades, and releases both layers for play',()=>{
 const calls=[];
 const g=new Proxy({globalAlpha:1,drawImage:image=>calls.push(image)},{
   get:(o,k)=>k in o?o[k]:()=>({addColorStop(){}})
 });
 box.document={createElement:()=>({getContext:()=>g})};
 const images=Object.fromEntries(Object.keys(art.images).map(name=>[name,{width:1400,height:920,name}]));
 const stage=yard.init(images);
 const draw=(t,width=1000)=>{
   calls.length=0;
   stage.menu(g,{terrain:[]},width,t,false,1);
   return calls.filter(img=>img.name).map(img=>img.name);
 };
 assert(draw(0).includes('dawn_depot'));
 assert.deepEqual(draw(.1),['dawn_vanes5']);
 assert.deepEqual(draw(.6),['dawn_vanes4']);
 assert(draw(.7,1300).includes('dawn_depot'));
 stage.releaseMenu();
 assert(draw(.8,1300).includes('dawn_depot'));
});
test('The lift pulley rolls exactly one cable length in both motion modes',()=>{
 for(const reduced of [false,true])for(let i=0;i<6;i++){
  const a=magnet.liftPose(1,i,reduced),b=magnet.liftPose(2.7,i,reduced);
  assert(Math.abs((b.angle-a.angle)*19+(b.y-a.y))<1e-8);
  assert(Math.abs((b.angle-a.angle)*19-(b.weightY-a.weightY))<1e-8);
 }
});
test('Fractures branch before drop and reduced motion removes loose shards',()=>{
 const frame=(timer,state='cracking',reduced=false)=>{
  const trace=[];
  const ctx=new Proxy({},{get:(_,key)=>(...args)=>trace.push([key,...args])});
  storm.fracture(ctx,{state,timer,top_y:500,width:80,drop:0},100,reduced);
  return trace;
 };
 assert.notDeepEqual(frame(.04),frame(.32));
 assert.deepEqual(frame(.38),frame(.38,true));
 assert(frame(.2,'falling').some(a=>a[0]==='rotate'));
 assert(!frame(.2,'falling',true).some(a=>a[0]==='rotate'));
});
test('The beacon cannot finish the visual reveal before the camera arrives',()=>{
 const s={time:42,quarryOn:true,keeperReveal:1.2,camera:9200,player:{x:9730}};
 assert.equal(quarry.revealProgress(s,1280,false),0);s.time+=6;
 assert.equal(quarry.revealProgress(s,1280,false),0);
 s.camera=9870;s.player.x=10320;
 assert.equal(quarry.revealProgress(s,1280,false),0);
 s.time+=.39;
 const half=quarry.revealProgress(s,1280,false);
 assert(Math.abs(half-.5)<1e-8);
 assert.equal(quarry.revealProgress(s,1280,false),half);
 s.time+=.5;assert.equal(quarry.revealProgress(s,1280,false),1);
 s.camera=9000;assert.equal(quarry.revealProgress(s,1280,false),1);
});
test('On a narrow screen, reaching the goat takes priority over the cosmetic fade',()=>{
 const s={time:35,camera:10750,player:{x:10910},quarryOn:true,keeperReveal:1.2};
 assert.equal(quarry.revealProgress(s,320,false),1);
 s.player.x=10200;assert.equal(quarry.revealProgress(s,320,true),1);
});
