const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const box={window:{}};
vm.runInNewContext(fs.readFileSync('dist/yard-fx.js','utf8'),box);
const fx=box.window.RustedYardFX;
const images=Object.fromEntries(Array.from({length:6},(_,id)=>['dawn_vanes'+id,{id}]));
function trace(run){
 const calls=[];
 const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),drawImage:(img,...args)=>calls.push(['image',img.id,...args])},{get:(o,k)=>k in o?o[k]:(...args)=>calls.push([k,...args])});
 run(ctx);return calls;
}
const render=(t,reduced=false)=>trace(g=>fx.mechanicalWheel(g,images,fx.pose(t,reduced)));
const vine=t=>trace(g=>fx.stem(g,{id:'ivy',width:230,height:590},732,78,96,.47,2.2,t,1.12));
function test(n,f){f();console.log('PASS '+n);}
test('Viewed from the front, the rotor turns anticlockwise through all 120 projected phases',()=>{
 const phases=Array.from({length:121},(_,i)=>fx.pose(i/60));
 assert.equal(phases[0].frame,0);assert.equal(phases[1].frame,119);
 assert.equal(new Set(phases.map(p=>p.frame)).size,120);
 for(let i=1;i<=120;i++){
   const p=phases[i];assert(p.angle<phases[i-1].angle);
   assert.equal(p.sheet*20+p.row*5+p.col,(120-i)%120);
 }
 assert.equal(fx.pose(20).angle,-2*Math.PI);
});
test('The aperture, inclination and axle stay fixed when the rotor phase changes',()=>{
 const a=render(.11),b=render(.93);
 assert.deepEqual(a.filter(c=>c[0]!=='image'),b.filter(c=>c[0]!=='image'));
 assert.deepEqual(a.find(c=>c[0]==='translate'),['translate',865,593]);
 assert.deepEqual(a.find(c=>c[0]==='rotate'),['rotate',-.024]);
 assert.deepEqual(a.find(c=>c[0]==='ellipse').slice(1,5),[0,0,228,464]);
 assert.notDeepEqual(a.find(c=>c[0]==='image'),b.find(c=>c[0]==='image'));
});
test('The hanging frond has one fixed anchor with a moving tip',()=>{
 const a=vine(.1),b=vine(1.2);
 assert.deepEqual(a.find(c=>c[0]==='translate'),['translate',732,78]);
 assert.deepEqual(a.find(c=>c[0]==='translate'),b.find(c=>c[0]==='translate'));
 assert.equal(a.filter(c=>c[0]==='image').length,17);
 assert.notDeepEqual(a.filter(c=>c[0]==='rotate').at(-1),b.filter(c=>c[0]==='rotate').at(-1));
});
test('Reduced motion slows the same direction and damps the foliage',()=>{
 const slow=fx.pose(3,true),normal=fx.pose(3);
 assert(slow.angle<0&&slow.angle>normal.angle);assert.equal(slow.amount,.25);
 assert.notDeepEqual(render(.1,true),render(1.2,true));
});
test('Pausing freezes both foliage and rotor',()=>{
 assert.deepEqual(render(12.3),render(12.3));assert.deepEqual(vine(12.3),vine(12.3));
 assert.notDeepEqual(render(12.3),render(12.4));
});
