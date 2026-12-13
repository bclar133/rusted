// Deterministic keyboard route fixture; production code does not import this file.
require('./dist/core.js');require('./dist/sky.js');const {StormWorld,plan}=require('./dist/stormglass.js');
function traverse(w,combat=false){let held=0,lastJump=-1,jumpOrigin=null,aim=null;const trace=[];
 for(let i=0;i<36000&&!w.completed;i++){
  const p=w.player;let right=true,left=false,jumpPressed=false,interactPressed=false;
  const surface=w.surfaces().find(s=>s.id===p.on);
  if(p.grounded)aim=null;
  if(p.grounded&&surface){
   const next=w.surfaces().filter(s=>s.x>=surface.x+surface.width-.1&&s.collision!=='optional_one_way'&&s.id!=='introCatch').sort((a,b)=>a.x-b.x)[0];
   if(next&&surface.x+surface.width-p.x<30&&w.time-lastJump>.18){jumpPressed=true;held=next.top_y<surface.top_y-50?.18:.075;lastJump=w.time;jumpOrigin=surface.id;aim=next.x+Math.min(next.width*.5,80);}
   if(combat&&!jumpPressed&&w.enemies.some(e=>!e.dead&&e.x>p.x+30&&e.x<p.x+140&&Math.abs(e.y-p.y)<160)&&w.time-lastJump>.4){jumpPressed=true;held=.4;aim=null;lastJump=w.time;}
  }
  if(!p.grounded&&aim!==null){const stop=p.vx>0?p.vx*p.vx/(2*1450):0;if(p.x+stop>aim+3){right=false;left=true;}else if(p.x<aim-3){right=true;left=false;}else{right=false;left=false;}}
  if(p.x>9825&&!w.eyeOn||p.x>10100&&w.eyeOn)interactPressed=true;
  if(p.x>10165)right=false;
  w.step({right,left,jump:held>0,jumpPressed,interactPressed});held=Math.max(0,held-1/120);
  if(i%300===0)trace.push([w.time.toFixed(1),Math.round(p.x),Math.round(p.y),p.on,p.dead,w.deaths]);
  if(w.deaths>2)break;
 }
 return trace;
}
if(require.main===module){const w=new StormWorld();if(!process.argv.includes('combat'))w.enemies=[];const trace=traverse(w,process.argv.includes('combat'));console.log(JSON.stringify({completed:w.completed,p:w.player,deaths:w.deaths,seeds:[...w.seeds],trace},null,2));}
module.exports=traverse;
