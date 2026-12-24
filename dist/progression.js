/* Completion medals and campaign access. No clock time while paused. */
(function(root){
'use strict';
const levels=Object.freeze([
 {id:1,name:'The Waking Yard',short:'Waking Yard',image:'assets/dawn_depot.webp',three:35,two:55,x:64,y:88},
 {id:2,name:'Rootworks',short:'Rootworks',image:'assets/rw_background.webp',three:55,two:85,x:189,y:72},
 {id:3,name:'The Flooded Exchange',short:'Flooded Exchange',image:'assets/fx_background.webp',three:55,two:85,x:314,y:96},
 {id:4,name:'Sky Gardens',short:'Sky Gardens',image:'assets/sky_background.webp',three:50,two:80,x:439,y:72},
 {id:5,name:'Clockwork Arboretum',short:'Clockwork Arboretum',image:'assets/arb_background.webp',three:90,two:140,x:564,y:96},
 {id:6,name:'Stormglass Observatory',short:'Stormglass Observatory',image:'assets/obs_backplate.webp',three:65,two:100,x:564,y:239},
 {id:7,name:'Magnetic Cathedral',short:'Magnetic Cathedral',image:'assets/mag_background.webp',three:70,two:105,x:439,y:255},
 {id:8,name:'Stonewake Quarry',short:'Stonewake Quarry',image:'assets/sw_background.webp',three:70,two:105,x:314,y:239},
 {id:9,name:'The Leviathan Express',short:'Leviathan Express',image:'assets/express_sky.webp',three:72,two:110,x:189,y:255},
 {id:10,name:'The Heart Engine',short:'Heart Engine',image:'assets/he_stage.webp',three:210,two:300,x:64,y:239}
].map(Object.freeze));
function number(n,fallback=0){return Number.isFinite(n)&&n>=0?n:fallback;}
function clean(run){return run.ratingVersion===1&&run.ratingEligible!==false&&number(run.damageTaken)===0&&number(run.deaths)===0;}
function rate(ch,run){const level=levels[ch-1];if(!level?.three||!run.completed)return 0;const time=number(run.time,Infinity);if(time<=level.three+1e-7&&clean(run))return 3;if(time<=level.two+1e-7)return 2;return 1;}
function record(records,ch,run){const stars=rate(ch,run);if(!stars)return {...records};const old=records?.[ch]||{},time=number(run.time,Infinity);return {...records,[ch]:{stars:Math.max(Math.min(3,number(old.stars)),stars),bestTime:Math.min(number(old.bestTime,Infinity),time),bestCleanTime:clean(run)?Math.min(number(old.bestCleanTime,Infinity),time):(old.bestCleanTime??null),completed:true}};}
function migrate(records={},saves=[]){const out={};for(const l of levels){const r=records?.[l.id];if(r?.stars>0)out[l.id]={stars:Math.min(3,Math.floor(number(r.stars))),bestTime:Number.isFinite(r.bestTime)?number(r.bestTime):null,bestCleanTime:Number.isFinite(r.bestCleanTime)?number(r.bestCleanTime):null,completed:true};}
 saves.forEach((s,i)=>{if(s?.completed&&!out[i+1])out[i+1]={stars:s.ratingVersion===1?rate(i+1,s):1,bestTime:Number.isFinite(s.time)?number(s.time):null,bestCleanTime:clean(s)&&Number.isFinite(s.time)?number(s.time):null,completed:true};});return out;}
function unlockedThrough(records={},saves=[],flags=[]){let n=1;for(let i=0;i<10;i++){if(records[i+1]?.stars>0)n=Math.max(n,i+2);if(saves[i]||flags[i])n=Math.max(n,i+1);}return Math.min(10,n);}
function state(ch,records,saves,flags){const l=levels[ch-1],earned=ch<=unlockedThrough(records,saves,flags);return {earned,available:!!l?.three,playable:earned&&!!l?.three,stars:Math.min(3,number(records?.[ch]?.stars)),bestTime:records?.[ch]?.bestTime??null};}
function clock(t,precise=false){if(!Number.isFinite(t))return '—';t=precise?Math.ceil(Math.max(0,t)*10-1e-7)/10:Math.floor(Math.max(0,t));return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')+(precise?'.'+Math.round(t%1*10):'');}
root.RustedProgression={levels,rate,record,migrate,unlockedThrough,state,clock,clean};
if(typeof module!=='undefined')module.exports=root.RustedProgression;
})(typeof window!=='undefined'?window:globalThis);
