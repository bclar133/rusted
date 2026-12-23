// Fixed 120 Hz inputs. Each tuple gives the run-up, hold and total ticks of one move.
const moves=
[[52,60,167],[0,60,245],[31,60,209],[10,60,141],[45,12,193],[34,27,144],[25,15,120],[17,26,118],[42,60,219],[14,11,103],[25,15,120],[0,24,165],[10,60,119],[34,27,203],[0,10,229],[17,26,183],[0,24,117],[34,27,149],[0,24,168],[0,10,88],[0,10,92],[0,10,88],[0,0,41],[20,60,194],[42,60,154],[31,60,149],[20,60,135],[0,60,77],[10,60,142],[10,60,187],[25,15,120],[31,60,152],[0,60,177],[20,60,194],[42,60,157],[0,10,88],[42,60,153],[14,11,106],[0,24,102],[0,24,104],[0,60,245],[52,60,245],[42,60,164],[52,60,167],[47,60,151]];
module.exports=function traverse(w,onTick=()=>{}){
 let frame=0;
 function tick(input){w.step(input,1/120);onTick(w,frame++)}
 for(const [delay,hold,duration] of moves){
   for(let i=0;i<duration;i++)tick({right:true,jumpPressed:i===delay&&hold>0,jump:i>=delay&&i<delay+hold,interactPressed:w.player.x>=11200&&!w.escape});
 }
 for(let i=0;i<300&&!w.completed;i++)tick({});
};
