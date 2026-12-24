/* The Heart Engine. The arena uses the original 1280 x 720 physics scale. */
(function(root){
'use strict'
const {abs,max,min,sin,cos}=Math,cl=x=>max(0,min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x))
const surface=(id,x,width,top_y,kind='deck')=>({id,x,width,top_y,kind,collision:'one_way',base:top_y,drop:0,dx:0,dy:0})
const terrain=[surface('crown',0,476,388),surface('dock',627,435,442),...Array.from({length:6},(_,i)=>surface('step'+i,1062+17*i,17,432-i*10)),surface('door',1164,120,382)]
const checkpoints=[{x:338,y:371},{x:1510,y:490}],entities=[],enemies=[]
let next=1340
// width, elevation from top, mechanism, patrols, gap after deck
const rows=[
 [690,490,'deck','',128],[480,497,'belt','hound'],[410,445,'deck','crawler'],[192,468,'press'],[580,515,'deck','sentinel'],
 [165,535,'spring'],[630,296,'deck','wasp crawler'],[206,400,'drop'],[510,461,'reverse','hound'],
 [182,475,'press'],[630,487,'deck','crawler warden'],[163,489,'drop'],[162,475,'drop'],[562,483,'deck','wasp sentinel'],
 [400,512,'belt','hound'],[178,505,'press'],[598,467,'deck','crawler hound'],
 [748,503,'rest','wasp'],[512,486,'deck','sentinel'],[150,516,'spring'],[620,290,'deck','wasp hound'],
 [164,395,'drop'],[450,472,'reverse','crawler'],[169,486,'press'],[550,521,'deck','warden'],[156,493,'drop'],
 [151,466,'drop'],[595,485,'belt','hound crawler'],[190,477,'press'],[446,449,'deck','wasp'],
 [170,528,'spring'],[575,307,'deck','sentinel crawler'],[160,413,'drop'],[174,462,'press'],
 [580,498,'deck','hound warden'],[400,490,'deck','crawler'],[155,470,'drop'],[145,453,'drop'],
 [630,478,'deck','wasp sentinel'],[165,488,'press'],[580,506,'deck','warden'],[720,507,'altar']
]
for(const [i,[w,y,k,names='',gap=118]] of rows.entries()){
 const x=next;next+=w+gap
 const s=surface('path'+i,x,w,y,k);terrain.push(s)
 if(k==='rest')checkpoints.push({x:x+170,y})
 if([2,16,35].includes(i))entities.push({type:'seed',x:x+85,y,label:String(entities.filter(e=>e.type==='seed').length+1)})
 if([4,10,18,31].includes(i)){
  let type=i===4||i===18?'cache':'bloom'
  terrain.push(surface('high'+i,x+68,142,y-171,'shelf'))
  entities.push({type,x:x+139,y:y-171,label:(type==='cache'?'CACHE ':'BLOOM ')+(i<15?'A':'B')})
 }
 if(names)names.split(' ').forEach((kind,j,all)=>{
  const fly=kind==='wasp',px=x+w*(all.length===1?.60:j?.78:.31),py=y-(fly?252:0)
  enemies.push({kind,id:'e'+enemies.length,x:px,y:py,homeY:py,w:fly?49:kind==='hound'?77:53,h:fly?37:kind==='sentinel'?83:kind==='warden'?76:48,
   min:px-39,max:px+39,left:x+40,right:x+w-40,speed:kind==='hound'?65:38,hp:1})
 })
}
const altar=next-298,base=next+1100
entities.push({type:'socket',x:altar,y:507},...checkpoints.slice(1).map((c,i)=>({...c,type:'checkpoint',label:'CP'+(i+1)})))
checkpoints.push({x:base+355,y:554})
const plan={chapter:10,title:'The Heart Engine',world:{width:base+1280,height:720},terrain,entities,enemies,checkpoints,base,altar}
const arena=[surface('floor',base,1280,554),surface('west',base,251,414),surface('east',base+1021,259,414),surface('bloom',base+1138,101,216),surface('sL',base+124,69,506),surface('sR',base+1080,69,506)]
const plates=[432,920]
// Common centre line for the aiming light, firing animation and laser contact.
function cannon(b){
 const t=b.timer
 const breath=sin(2*Math.PI*b.clock/3.2)
 const kick=smooth((t-1.83)/.1)-smooth((t-1.98)/.31)
 const aim=smooth((t-.76)/.91)-smooth((t-2.79)/.66)
 const a=.025*breath+.06*kick
 const x=879+6*breath-18*kick+147*cos(a)+94*sin(a)
 const y=494+6*breath+6*aim+147*sin(a)-94*cos(a)
 const end=880+190*b.beamSide
 const theta=-.56+.4*a+(Math.atan2(698-y,end-x)+.56-.4*a)*aim
 const start=b.phase===2?.59:0
 const length=75+79*(start+(1-start)*(smooth((t-.23)/.81)-smooth((t-2.79)/.64)))-22*kick
 return {x,y,theta,length,mx:x+length*cos(theta),my:y+length*sin(theta),end}
}

class HeartWorld extends root.MossWorld{
 constructor(save){super(plan,save);this.projectiles=[];this.outro=0}
 resetEnemies(){this.enemies=enemies.map(e=>({...e,animTime:0,state:'patrol',dead:false,facing:-1,timer:0,cooldown:1.15,defeatTime:0}))}
 spawn(announce=true){
  super.spawn(announce);this.age=0;this.shieldTime=0;this.bloomCooldown={};this.bounce=false;this.outro=0;this.gateTime=0
  this.terrain=terrain.map(t=>({...t}));this.platforms=this.terrain.filter(t=>['belt','reverse','crown'].includes(t.kind))
  this.boss=this.checkpoint===3?{state:'idle',timer:0,hp:6,side:-1,phase:0,cycles:0,waves:[],fires:[],clock:0,broken:0,stun:0}:null
  if(this.boss){this.enemies=[];this.camera=base}
  if(!this.checkpoint)this.player.on='crown'
 }
 snapshot(){return {...super.snapshot(),chapter:10}}
 hurt(x){root.SkyWorld.prototype.hurt.call(this,x)}
 get objective(){
  const b=this.boss
  if(this.outro)return this.outro>7?'E · Skip ending':'The Heart Engine awakens'
  if(b){
   if(!b.hp)return 'Approach the open palm · E to restore the Heart'
   if(b.state==='open'&&b.sprung&&this.bounce)return 'Steer towards the golden core!'
   if(b.state==='open')return 'Jump onto the glowing fist. Steer towards the core!'
   if(b.state==='laser')return 'Cannon charging · climb to a side ledge'
   if(b.state==='rush')return 'Keep moving · dodge the rapid strikes'
   if(b.waves.length)return 'Jump the shockwave'
   if(b.state==='aim')return b.lock?'Dodge away from the marked disc!':'Lure the fist onto a blue disc'
   return 'Stand on a blue disc until it turns red, then dodge'
  }
  if(!this.checkpoint)return 'Leap to the landing · enter the storm gate'
  return this.seeds.size<3?'Reach the Heart · '+this.seeds.size+'/3 power seeds':'Connect the seeds at the brass altar'
 }
 interaction(){
  if(this.outro)return null
  const p=this.player
  if(this.boss)return !this.boss.hp&&this.boss.timer>1.7&&abs(p.x-base-455)<138?{type:'restore',label:'Restore the Heart'}:null
  if(abs(p.x-altar)<95&&abs(p.y-507)<95)return {type:'boss',label:'Ground the arena'}
  const m=entities.find(e=>e.type==='cache'&&!this.caches.has(e.label)&&abs(p.x-e.x)<65&&abs(p.y-e.y)<58)
  if(m)return {type:'cache',id:m.label,label:'Read the Gardeners’ log'}
  return null
 }
 interact(){
  const a=this.interaction();if(!a)return
  if(a.type==='cache'){this.caches.add(a.id);this.emit('cache',{id:a.id})}
  if(a.type==='boss'){
   if(this.seeds.size<3){this.emit('notice',{text:'Three seeds are required.'});return}
   this.checkpoint=3;this.powered=true;this.spawn(false);this.emit('restore')
  }
  if(a.type==='restore'){this.outro=.001;this.emit('restore')}
  this.emit('save')
 }
 surfaces(){
  if(this.boss){
   const b=this.boss
   let a=arena
   if(b.state==='open'&&b.timer>.12)a=a.concat(surface('fist',base+b.target-40,80,501))
   return a
  }
  return this.terrain.filter(t=>t.drop<.43)
 }
 updatePlatform(dt){
  this.age+=dt;if(this.boss)return
  const p=this.player
  for(let [k,v] of Object.entries(this.bloomCooldown))this.bloomCooldown[k]=max(0,v-dt)
  for(let s of this.terrain){
   if(s.kind==='crown'){
    const y=370+(p.x-338)*.37+5*sin(this.age*1.8);s.dy=y-s.top_y;s.top_y=y
   }
   if(s.kind==='belt'||s.kind==='reverse')s.dx=(s.kind==='belt'?51:-46)*dt
   if(s.drop){s.drop+=dt;if(s.drop>2.75)s.drop=0}
   if(s.kind==='press'){
    let t=(this.age+s.x*.0011)%3.6
    s.ram=smooth((t-2.12)/.24)-smooth((t-2.7)/.63);s.warn=t>=1.22&&t<2.36
    if(s.ram===1&&!s.down&&abs(p.x-s.x)<620)this.emit('impact')
    s.down=s.ram===1
   }
  }
 }
 updateEnemy(e,dt,foot){
  e.animTime+=dt;if(e.dead){e.defeatTime+=dt;return}
  const p=this.player,dx=p.x-e.x,fly=e.kind==='wasp'
  if(abs(dx)>740)return
  e.timer+=dt;e.cooldown-=dt
  if(e.state==='patrol'){
   e.x+=dt*e.facing*e.speed;if(e.x<e.min||e.x>e.max)e.facing*=-1
   if(fly)e.y=e.homeY+sin(3*this.age)*8
   if(abs(dx)<(fly?220:165)&&e.cooldown<=0){e.state='windup';e.timer=0;e.facing=dx<0?-1:1;e.ax=e.x;this.emit('enemyAlert',{kind:e.kind})}
  }else if(e.state==='windup'&&e.timer>.58){e.state='strike';e.timer=0;this.emit('enemyAttack',{kind:e.kind})}
  else if(e.state==='strike'){
   const t=cl(e.timer/.56)
   if(fly)e.y=e.homeY+213*sin(Math.PI*t)
   e.x=max(e.left,min(e.right,e.ax+e.facing*(fly?145:e.kind==='hound'?132:34)*sin(t*Math.PI/2)))
   if(t>=1){e.state='recover';e.timer=0}
  }else if(e.state==='recover'){
   if(e.timer>.57){e.state='patrol';e.cooldown=1.3;e.facing=e.x>e.min?-1:1}
   else if(e.x>e.max||e.x<e.min)e.x+=cl(dt/(.57-e.timer))*(max(e.min,min(e.max,e.x))-e.x)
  }
  const top=e.y-e.h,near=abs(p.x-e.x)<(e.w+p.w)*.5
  if(near&&foot<=top+12&&p.y>=top&&p.vy>65&&!p.dead){
   e.dead=true;p.y=top;p.vy=-565;p.on=null;p.grounded=false;p.invuln=max(p.invuln,.43);this.emit('enemyDefeat',{kind:e.kind,x:e.x,y:e.y})
  }else if((near||e.kind==='sentinel'&&e.state==='strike'&&abs(p.x-e.x)<85)&&p.y>top+6&&p.y-p.h<e.y-3)this.hurt(e.x)
 }
 launch(speed){const p=this.player;p.vy=-speed;p.coyote=0;p.buffer=0;p.grounded=false;p.on=null;this.bounce=true;this.emit('springLaunch')}
 step(input={},dt=1/120){
  if(this.completed)return
  if(this.outro){
   this.boss.clock+=dt;this.outro+=dt
   if(this.outro>28.5||this.outro>7&&input.interactPressed){this.completed=true;this.emit('complete');this.emit('save')}
   return
  }
  const p=this.player,old=p.y,was=this.boss
  this.shieldTime=max(0,this.shieldTime-dt)
  super.step(this.bounce?{...input,jump:true}:input,dt)
  if(p.vy>=0)this.bounce=false
  if(p.dead||p.respawn>0||this.outro||was!==this.boss)return
  if(this.checkpoint===1&&this.age<.01)this.emit('notice',{text:'Jump from striped platforms quickly. Red lights warn of a press.'})
  if(this.boss){this.fight(dt,old);return}
  if(!this.checkpoint){
   if(p.on==='crown')p.y=this.terrain[0].top_y
   if(p.x>=1148){this.checkpoint=1;this.spawn(false);this.emit('checkpoint');this.emit('save')}
   return
  }
  p.x=max(1365,min(altar+92,p.x))
  if(this.checkpoint===1&&p.x>=checkpoints[2].x&&p.grounded){this.checkpoint=2;this.emit("checkpoint");this.emit("save")}
  const cur=this.terrain.find(t=>t.id===p.on)
  if(cur?.kind==='spring')this.launch(1110)
  if(cur?.kind==='drop'&&!cur.drop){cur.drop=.001;this.emit('uncouple',{x:cur.x,y:cur.top_y})}
  for(const t of this.terrain)if(t.kind==='press'&&abs(p.x-t.x-t.width/2)<t.width/2+9&&p.y-p.h<t.top_y-378*(1-t.ram)&&p.y<t.top_y+55)this.hurt(t.x)
  for(const e of entities){
   if(e.type==='seed'&&!this.seeds.has(e.label)&&abs(p.x-e.x)<44&&p.y<=e.y+2){this.seeds.add(e.label);this.emit('seed',{x:e.x,y:e.y,count:this.seeds.size});this.emit('save')}
   if(e.type==='bloom'&&!this.bloomCooldown[e.label]&&abs(p.x-e.x)<32&&p.grounded&&abs(p.y-e.y)<10){this.shieldTime=6;this.bloomCooldown[e.label]=20;this.emit('shieldBloom')}
  }
  if(p.y>645)this.die()
 }
 fight(dt,foot){
  const b=this.boss,p=this.player
  p.x=min(base+1253,max(base+27,p.x));const x=p.x-base
  this.camera=base;b.timer+=dt;b.clock+=dt
  const go=state=>{b.timer=0;b.state=state}
  const aim=()=>{b.lock=false;b.side=x<675?-1:1;b.target=plates[b.side<0?0:1];go('aim');this.emit('prime')}
  const damage=from=>this.hurt(base+from)
  if(!b.hp)return
  if(p.on==='bloom'&&!this.bloomCooldown.A){this.shieldTime=6;this.bloomCooldown.A=1;this.emit('shieldBloom')}
  if(p.on==='sL'||p.on==='sR')this.launch(1120)
  for(let v of b.waves){v.x+=v.v*dt;if(abs(v.x-x)<26&&p.y>511)damage(v.x)}
  b.waves=b.waves.filter(v=>v.x>0&&v.x<1280)
  for(let v of b.fires){
   v.t+=dt
   if(v.t>=.94&&v.t<1.35&&abs(x-v.x)<43&&p.y>v.y-86&&p.y<=v.y+35)damage(v.x)
  }
  b.fires=b.fires.filter(v=>v.t<1.5)
  if(b.state==='idle'&&b.timer>1.46)aim()
  else if(b.state==='aim'){
   const wait=[1.65,1.32,1.14][b.phase]
   if(!b.lock){
    b.side=x<675?-1:1;const pad=plates[b.side<0?0:1]
    b.grounded=abs(x-pad)<72&&p.y>490
    b.target=b.grounded?pad:max(292,min(1020,x))
    if(b.timer>=wait-.79){b.lock=true;this.emit('lock')}
   }
   if(b.timer>=wait){
    this.emit('impact')
    if(abs(x-b.target)<77&&p.y>436)damage(b.target)
    if(b.grounded){b.sprung=false;b.stun=4-.5*b.phase;go('open');this.emit('conduct')}
    else{b.waves=[-1,1].map(k=>({x:b.target,v:k*310}));go('miss')}
   }
  }else if(b.state==='open'){
   if(p.on==='fist'){this.launch(938);b.sprung=true}
   const core=b.side<0?646:698
   if(b.sprung&&b.timer>.38&&p.vy>0&&foot<=376&&p.y>=371&&abs(x-core)<72){
    b.hp--;b.phase=b.hp<=2?2:b.hp<=4?1:0
    b.broken=b.hp===4||b.hp===2
    this.emit('coreHit');b.waves=[];b.fires=[]
    p.invuln=1.15;this.launch(575);p.vx=b.side*160
    go(b.hp?'hit':'down')
   }else if(b.timer>b.stun)go('miss')
  }else if(b.state==='miss'&&b.timer>1.23)aim()
  else if(b.state==='hit'&&b.timer>1.55){
   b.cycles++
   if(!b.phase){
    b.waves=[-1,1].map(k=>({x:674,v:k*329}));go('wave');this.emit('impact')
   }else{go('laser');b.beamSide=x<675?-1:1;this.emit('prime')}
  }else if(b.state==='wave'&&b.timer>1.87)aim()
  else if(b.state==='laser'){
   if(b.timer>=1.82&&!b.fired){this.emit('beam');b.fired=true}
   if(b.timer>=1.85&&b.timer<2.62){
    const {mx,my,end}=cannon(b),X=x*1672/1280
    const near=cl((X-mx)/(end-mx))
    const dx=abs(mx+near*(end-mx)-X),height=(my+near*(698-my))*720/941
    if((dx<24&&p.y>height-6&&p.y-p.h<height+6)||((X-end)*b.beamSide>=0&&p.y>527))damage(675)
   }
   if(b.timer>3.48){b.fired=false;if(b.phase===2){go('rush');b.count=0}else aim()}
  }else if(b.state==='rush'){
   if(b.count<3&&b.timer>=b.count*.72){
    b.fires.push({x,y:(x<251||x>1021)&&p.y<=415?414:554,t:0});b.count++;this.emit('lock')
   }
   if(b.timer>3.3)aim()
  }
 }
}
HeartWorld.cannon=cannon
root.HeartWorld=HeartWorld
if(typeof module!=='undefined')module.exports={HeartWorld,plan}
})(typeof window!=='undefined'?window:globalThis)
