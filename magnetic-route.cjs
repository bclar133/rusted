require('./dist/core');require('./dist/rootworks');require('./dist/sky');const {MagneticWorld}=require('./dist/magnetic');
function traverse(w,combat=false){let held=0,lastJump=-1,aim=null,targetEnemy=null;const trace=[];
 for(let i=0;i<36000&&!w.completed;i++){
  const p=w.player;let right=true,left=false,jumpPressed=false,interactPressed=false;
  const surface=w.surfaces().find(s=>s.id===p.on);
  if(p.grounded){aim=null;targetEnemy=null;}
  if(p.x>4920&&p.x<5050&&!w.liftOn)interactPressed=true;
  if(p.grounded&&surface){
   const next=w.surfaces().filter(s=>s.x>=surface.x+surface.width-.1&&s.collision!=='optional_one_way'&&s.id!=='introCatch').sort((a,b)=>a.x-b.x)[0];
   if(surface.id==='magLift'){
    right=w.lift.y<=401;if(right&&p.x>surface.x+surface.width-35){jumpPressed=true;held=.45;lastJump=w.time;}
   }else if(surface.id==='liftBank'&&p.x>5055){
    right=w.lift.y>=470;if(right){jumpPressed=true;held=.4;lastJump=w.time;}
   }else if(!surface.id.startsWith('spring')&&next&&!next.id.startsWith('spring')&&surface.x+surface.width-p.x<25&&w.time-lastJump>.2){jumpPressed=true;held=.45;lastJump=w.time;}
   if(combat&&!jumpPressed&&!surface.id.startsWith('spring')){
    const e=w.enemies.find(e=>!e.dead&&e.kind!=='drone'&&e.x>p.x-20&&e.x<p.x+155&&Math.abs(e.y-p.y)<100);
    if(e&&w.time-lastJump>.4){jumpPressed=true;held=.55;targetEnemy=null;lastJump=w.time;}
   }
  }
  if(combat&&!p.grounded&&!p.boosted&&p.x>8020&&p.x<8420)aim=8290;
  if(!p.grounded&&targetEnemy&&!targetEnemy.dead){aim=targetEnemy.x;}
  else if(targetEnemy?.dead){targetEnemy=null;aim=null;}
  if(!p.grounded&&aim!==null){const stop=p.vx>0?p.vx*p.vx/(2*1450):0;if(p.x+stop>aim+4){right=false;left=true;}else if(p.x<aim-4){right=true;left=false;}else right=false;}
  if(p.x>10530&&!w.magnetOn||p.x>10805&&w.magnetOn)interactPressed=true;
  if(p.x>10865)right=false;
  w.step({right,left,jump:held>0,jumpPressed,interactPressed});held=Math.max(0,held-1/120);
  if(i%300===0)trace.push([+w.time.toFixed(1),Math.round(p.x),Math.round(p.y),p.on,w.deaths,w.damageTaken]);
  if(w.deaths>2)break;
 }
 return trace;
}
if(require.main===module){const w=new MagneticWorld();const combat=process.argv.includes('combat');if(!combat)w.enemies=[];const trace=traverse(w,combat);console.log(JSON.stringify({completed:w.completed,time:w.time,p:w.player,seeds:[...w.seeds],deaths:w.deaths,damage:w.damageTaken,launches:w.events.filter(e=>e.type==='springLaunch').length,trace},null,2));}
module.exports=traverse;
