const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');const js=fs.readFileSync('dist/game.js','utf8');const a=js.indexOf('async function loadArtwork('),b=js.indexOf('\nasync function load(){',a);const box={};vm.runInNewContext(js.slice(a,b)+';this.loadArtwork=loadArtwork;',box);
(async()=>{
 let active=0,maxActive=0;const requests={},pool={},progress=[];
 class ImageMock{set src(path){const name=path.split('?')[0];requests[name]=(requests[name]||0)+1;active++;maxActive=Math.max(maxActive,active);setImmediate(()=>{active--;if(name==='image-3.webp'&&requests[name]===1)this.onerror();else this.onload();});}}
 const entries=Array.from({length:23},(_,i)=>['art'+i,'image-'+i+'.webp']);await box.loadArtwork(entries,pool,n=>progress.push(n),ImageMock);
 assert.equal(Object.keys(pool).length,23);assert(maxActive<=8);assert.equal(requests['image-3.webp'],2);assert.equal(progress.length,23);assert.equal(progress.at(-1),23);assert.equal(Object.values(requests).reduce((a,b)=>a+b,0),24);console.log('PASS Artwork loading limits concurrent requests and retries only the failed image once');
 let tries=0;class BrokenImage{set src(path){tries++;setImmediate(()=>this.onerror());}}
 await assert.rejects(box.loadArtwork([['broken','missing.webp']],{},()=>{},BrokenImage),/missing.webp/);assert.equal(tries,2);console.log('PASS A persistent asset failure reports an error instead of hanging or substituting a placeholder');
})().catch(e=>{console.error(e);process.exitCode=1;});
