require('./dist/core');require('./dist/rootworks');require('./dist/sky');const {QuarryWorld}=require('./dist/stonewake');
function traverse(w,combat=false,dt=1/120){let held=0,lastJump=-1,aim=null;const trace=[];
 for(let i=0;i<300/dt&&!w.completed;i++){
  const p=w.player;let right=true,left=false,jumpPressed=false,interactPressed=false;
  const surface=w.surfaces().find(s=>s.id===p.on);
  if(p.grounded)aim=null;
  if(p.grounded&&surface&&!surface.stair&&surface.id!=='summit'){
   const next=w.surfaces().filter(s=>s.x>=surface.x+surface.width-.1&&s.collision!=='optional_one_way'&&s.id!=='introCatch').sort((a,b)=>a.x-b.x)[0];
   if(next&&surface.x+surface.width-p.x<28&&w.time-lastJump>.16){jumpPressed=true;held=next.top_y<surface.top_y-15?.18:.075;lastJump=w.time;
    if(next.width<160)aim=next.x+next.width*.55;
   }
   if(combat&&!jumpPressed&&w.enemies.some(e=>!e.dead&&e.kind!=='drone'&&e.x>p.x+10&&e.x<p.x+155&&Math.abs(e.y-p.y)<120)&&w.time-lastJump>.4){jumpPressed=true;held=.55;lastJump=w.time;aim=null;}
  }
  if(!p.grounded&&aim!==null){const stop=p.vx>0?p.vx*p.vx/(2*1450):0;if(p.x+stop>aim+3){right=false;left=true;}else if(p.x<aim-3){right=true;left=false;}else right=false;}
  if(p.x>9670&&p.x<9790&&!w.quarryOn){right=false;interactPressed=true;}
  if(p.x>10930&&!w.gateOn){right=false;interactPressed=true;}
  if(p.x>11265){right=false;interactPressed=true;}
  w.step({right,left,jump:held>0,jumpPressed,interactPressed},dt);held=Math.max(0,held-dt);
  if(i%Math.round(2.5/dt)===0)trace.push([+w.time.toFixed(1),Math.round(p.x),Math.round(p.y),p.on,w.deaths,w.damageTaken]);
  if(w.deaths>2)break;
 }
 return trace;
}
if(require.main===module){const w=new QuarryWorld(),combat=process.argv.includes('combat');if(!combat)w.enemies=[];const trace=traverse(w,combat);console.log(JSON.stringify({completed:w.completed,time:w.time,p:w.player,seeds:[...w.seeds],deaths:w.deaths,damage:w.damageTaken,checkpoint:w.checkpoint,impacts:w.events.filter(e=>e.type==='rockImpact').length,trace},null,2));}
module.exports=traverse;
