// Optional development render inspection: uses the workspace's @napi-rs/canvas installation.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');const {createCanvas,loadImage}=require('@napi-rs/canvas');
require('./dist/core');require('./dist/rootworks');require('./dist/sky');const {QuarryWorld}=require('./dist/stonewake');
(async()=>{
 const artbox={window:{}};vm.runInNewContext(fs.readFileSync('dist/assets/manifest.js','utf8'),artbox);const A=artbox.window.MOSS_ASSETS,images={};
 await Promise.all(Object.entries(A.images).map(async([n,p])=>{images[n]=await loadImage(path.join('dist',p));}));
 const fxbox={window:{},document:{createElement:()=>createCanvas(1,1)}};vm.runInNewContext(fs.readFileSync('dist/stonewake-fx.js','utf8'),fxbox);
 for(const file of ['actors','yard-fx'])vm.runInNewContext(fs.readFileSync('dist/'+file+'.js','utf8'),fxbox);
 const figures=fxbox.window.RustedActors.init(images),RustedYardFX=fxbox.window.RustedYardFX;
 const js=fs.readFileSync('dist/game.js','utf8');function fn(name){const a=js.indexOf('function '+name+'(');if(a<0)throw Error(name);let p=js.indexOf('{',a),depth=1,i=p+1;for(;depth;i++){if(js[i]==='{')depth++;if(js[i]==='}')depth--;}return js.slice(a,i);}
 const output=process.argv[2]||path.join('..','stonewake-runtime-check');fs.mkdirSync(output,{recursive:true});
 for(const scene of ['opening','rockfall','stair-entry','summit']){
  const canvas=createCanvas(1280,720),ctx=canvas.getContext('2d'),world=new QuarryWorld();world.time=2.4;
  if(scene==='opening'){Object.assign(world.player,{x:240,y:560,on:'entry',grounded:true,invuln:0});}
  if(scene==='rockfall'){world.camera=2500;world.time=10;Object.assign(world.player,{x:3090,y:355,vy:250,grounded:false,invuln:0});const r=world.rockfalls[2];r.state='falling';r.timer=.19;}
  if(scene==='stair-entry'){world.camera=9250;world.time=40;Object.assign(world.player,{x:9885,y:520,grounded:true,on:'approachStep',invuln:0});}
  if(scene==='summit'){world.camera=world.plan.world.width-1280;world.time=50;world.quarryOn=true;world.keeperReveal=1.2;world.gateOn=true;world.keeperTime=.7;world.gateOpening=.05;Object.assign(world.player,{x:10860,y:276,grounded:true,on:'summit',invuln:0});}
  const context={ctx,A,images,figures,RustedYardFX,world,W:1280,prefs:{reduced:false},particles:[],now:world.time,window:fxbox.window,clamp:(n,a,b)=>Math.max(a,Math.min(b,n))};
  vm.createContext(context);vm.runInContext(['drawSprite','prop','checkpointArt','memoryArt','rootLamp','drawLivingActors','chapterNote','renderStormglass'].map(fn).join('\n')+'\nrenderStormglass();',context);
  fs.writeFileSync(path.join(output,scene+'.png'),canvas.toBuffer('image/png'));
 }
 console.log('Rendered opening, rockfall, stair entrance and summit with the production renderer.');
})().catch(e=>{console.error(e);process.exitCode=1;});
