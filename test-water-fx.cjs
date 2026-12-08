const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const gradient=()=>({addColorStop(){}});
const textureContext={createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){},createRadialGradient:gradient,fillRect(){}};
const scope={window:{},document:{createElement:()=>({width:0,height:0,getContext:()=>textureContext})}};
vm.runInNewContext(fs.readFileSync('dist/water-fx.js','utf8'),scope);
function render(t,reduced){const rows=[];const ctx=new Proxy({createLinearGradient:gradient,drawImage:(...args)=>{if(args.length===9)rows.push(args[2]);}},{get:(o,key)=>key in o?o[key]:(()=>{})});scope.window.RustedWaterFX.draw(ctx,600,320,360,t,reduced);return rows;}
for(const reduced of [false,true]){const a=render(.1,reduced),b=render(.7,reduced);assert.equal(a.length,64);assert(a.every(Number.isFinite));assert(a.some((row,i)=>Math.abs(row-b[i])>.1));console.log('PASS Water texture moves between frames with reduced motion '+(reduced?'enabled':'disabled'));}
