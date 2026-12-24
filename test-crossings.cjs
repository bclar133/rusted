const assert=require('node:assert/strict')
require('./dist/platforms')
require('./dist/core')
require('./dist/sky')
const {ArborWorld}=require('./dist/arboretum')
const {StormWorld}=require('./dist/stormglass')
// Registration at the painted edge, even when the source has transparent margins.
for(const [w,h,deck,nominal,left,right] of [[585,328,103,316,32,574],[1200,235,23,564,9,1191],[1200,260,5,505,2,1198],[476,282,39,327,11,465]]){
 for(const span of [120,220,300,380,480,540,620,740,1100]){
  const g={drawImage:(im,x,y,width,height)=>{
   assert(Math.abs(width/w-height/h)<1e-9)
   assert(Math.abs(x+left*width/w-pos)<1e-6)
   assert(Math.abs(y+deck*height/h-560)<1e-6)
   pos=x+right*width/w
  }}
  let pos=13.5
  RustedPlatforms.bays(g,{width:w,height:h},pos,560,span,deck,nominal,left,right)
  assert(Math.abs(pos-span-13.5)<1e-6)
 }
}
console.log('PASS Complete platform bays retain their aspect ratio and meet both collision edges')
// Input-only recordings. Each tuple is the delay to jump, hold duration and
// total ticks. Keep all enemies, hazards and switches in the production state.
const paths={
 5:[[58,66,173],[60,28,161],[40,11,189],[0,60,109],[19,65,195],[0,60,126],[48,65,163],[58,66,170],[57,13,148],[29,65,208],[57,13,132],[48,65,143],[58,66,173],[0,12,95],[0,60,78],[0,0,41],[20,28,154],[12,12,100],[20,28,127],[19,65,141],[34,26,139],[0,60,107],[37,65,119],[29,65,160],[37,65,216],[48,65,165],[58,66,178],[57,13,148],[19,65,140],[12,12,158],[58,66,173],[29,65,144],[0,60,101]],
 6:[[58,66,173],[48,65,163],[58,66,173],[0,60,109],[20,28,190],[34,26,138],[60,28,164],[58,66,172],[10,50,128],[58,66,236],[20,10,97],[20,10,167],[37,65,152],[10,50,125],[29,65,150],[58,66,170],[37,65,144],[58,66,180],[105,0,106],[19,65,244],[29,65,137],[48,6,194],[58,66,136],[48,65,182],[19,65,134],[46,25,213],[58,66,173],[40,11,188],[58,66,173],[19,65,127]]
}
function replay(w,visit=()=>{}){
 const ch=w.plan.chapter
 for(const [delay,hold,count] of paths[ch])for(let i=0;i<count;i++){
  const item=w.interaction(),p=w.player
  const interactPressed=!!item&&item.type!=='cache'&&p.interact===0&&(item.type!=='exit'||w.eyeOpening===undefined||w.eyeOpening>=1)
  w.step({right:!(delay>0&&!hold)&&p.x<(ch===5?10280:10160),jumpPressed:i===delay&&hold>0,jump:i>=delay&&i<delay+hold,interactPressed})
  visit(w)
 }
 assert(w.completed);assert.equal(w.damageTaken+w.deaths,0);assert.equal(w.seeds.size,3)
 assert(w.time<=(ch===5?90:65))
 if(ch===5)assert(Object.values(w.power).every(Boolean))
 else assert(w.collapsibles.some(p=>p.state==='gone'))
 console.log('PASS Chapter '+ch+' with all enemies, three seeds and no damage in '+w.time.toFixed(2)+'s')
}
if(require.main===module){replay(new ArborWorld());replay(new StormWorld())}
module.exports=replay
