(function(root){
'use strict'
const {PI,sin,cos,min,max,abs}=Math,TAU=2*PI,cl=x=>min(1,max(0,x))
let guardian
function line(g,x,y,X,Y,w,col){
 g.lineWidth=w;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
}
function light(g,x,y,r,c,a){
 const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,c);b.addColorStop(1,c+'00')
 g.save();g.globalAlpha*=cl(a);g.globalCompositeOperation='lighter';g.fillStyle=b;g.fillRect(x-r,y-r,r*2,r*2);g.restore()
}
function flecks(g,t,hot=false){
 for(let i=0;i<68;i++){
  let h=(i*137+t*(hot?65:27)*(1+i%5*.36))%762,x=(i*251.87+32*sin(t+i)+75)%1280
  light(g,x,735-h,2+i%4,hot?'#ffb038':'#fff1b1',.4+.23*cos(i+t*4))
 }
}
function spray(g,t,x,y,end,w,c){
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<28;j++){
  let k=(j*27.47+t*(120+j%6*19))%(end-y)
  let at=x+sin(j*13.9)*w*.45
  line(g,at,y+k,at+.65,y+min(end-y,k+12+j%21),1+j%3,c)
 }
 g.restore()
}
function descent(g,w,im,reduced){
 const t=w.age,x=w.player.x
 g.drawImage(im.he_gate,0,0,1280,720)
 let open=cl((x-705)/390)
 if(open){
  g.save();g.beginPath();g.ellipse(1126,210,112,165,0,0,TAU);g.clip()
  let half=open*62;g.drawImage(im.he_forge,295,115,238,501,1010,42,226,339);light(g,1126,259,201,'#ffdc77',.97)
  for(let d of [-1,1])g.drawImage(im.he_gate,1472+min(d,0)*197,38,197,499,1127+min(d,0)*151+half*d,29,151,382)
  g.restore();light(g,1128,248,199,'#ffc14a',open*.79)
 }
 const depart=cl((x-710)/415)
 g.save();g.translate(558-126*depart,-51+5*sin(t*1.8)+400*depart);g.scale(-1,1)
 ExpressFX.landing(g,{arrival:1,camera:14695,rescue:0,player:{x:14800}},im.express_crown,t);g.restore()
 if(!reduced){
  for(let i=0;i<103;i++){let X=(i*311.7+1330-t*68%1280)%1280,Y=(i*151.31+t*474)%740;line(g,X,Y,X-3,Y+17,1,'#c1ecff65')}
  light(g,353,133,387,'#8cc7f4',.13+.31*powFlash(t))
 }
 light(g,685,357,45,'#20fffb',.32+.13*sin(t*5))
 if(open>.8){g.fillStyle='rgba(255,229,163,'+cl((x-1050)/103)+')';g.fillRect(0,0,1280,720)}
}
function powFlash(t){return Math.pow(max(0,cos(t*2.2)),68)}
function machinery(g,w,im,camera,reduced){
 const t=w.age,art=im.he_forgekit,x=w.player.x
 const chamber=cl((x-15500)/1640)
 g.save()
 const pan=115*(x-1400)/14500
 if(chamber<1){
  g.save();g.translate(-pan,0);g.scale(1.12,1);g.drawImage(im.he_forge,0,0,1280,720)
  if(!reduced){
   spray(g,t,431,237,464,44,'#ffcb634d');spray(g,t,935,281,411,31,'#ffda5e48');spray(g,t,890,424,502,28,'#fff8a437')
   for(let i=0;i<39;i++){let a=(t*62+213*i)%1280,y=626+i*29%91;line(g,a,y,a+26,y,1.4,'#ffe5a175')}
   for(let i=0;i<2;i++)for(let j=0;j<12;j++){
    const u=(j/12+t*.51)%1
    light(g,(i?793:574)+sin(u*6+i)*12,262-u*142,13+u*30,'#ffe4c7',.15*sin(PI*u))
   }
  }g.restore()
 }
 if(chamber>0){
  g.save();g.globalAlpha=chamber
  g.drawImage(im.he_stage,344,0,984,554,0,0,1280,720)
  light(g,320,257,210,'#ff4b08',.13+.32*powFlash(t*2.2))
  if(!reduced){spray(g,t,77,608,720,50,'#a3fffc35');spray(g,t,1110,373,707,43,'#acfff52c')}
  g.restore()
 }
 g.restore()
 g.fillStyle='#1928272e';g.fillRect(0,0,1280,720)
 if(!reduced)flecks(g,t,!chamber)
 for(const s of w.terrain){
  const a=s.x-camera,b=s.width,k=s.kind,y=s.top_y
  if(a+b< -10||a>1290||s.x<1300)continue
  g.save();g.translate(a,y)
  const draw=(u,v,l,h,dx,dy,dw,dh)=>g.drawImage(art,u,v,l,h,dx,dy,dw,dh)
  if(k==='belt'||k==='reverse'){
   const d=k==='belt'?1:-1
   draw(29,160,716,140,0,-3,b,b*.2)
   g.save();g.translate(b/2,b*.2)
   for(let j of [-1,1]){g.save();g.translate(j*b*.27,0);for(let y=-5;y<264;y+=117)draw(1092,624,92,242,-23,y,46,121);g.restore()}g.restore()
   for(let j=0;j<3;j++){
    g.save();g.translate(b*(.218+.277*j),b*.112);g.rotate(d*t*1.82);g.beginPath();g.arc(0,0,b*.049,0,TAU);g.clip()
    draw(150,203,76,77,-b*.052,-b*.052,b*.104,b*.104);g.restore()
   }
   for(let j=16;j<b-34;j+=32){
    let q=j+(t*abs(d>0?51:46)%32)*d
    if(q>12&&q<b-16)line(g,q,4,q+3,11,3,'#ffe196')
   }
  }else if(k==='press'){
   draw(888,493,504,474,-4,-3,b+8,b*.95)
   const bottom=-378*(1-s.ram)
   g.save();g.translate(b/2,bottom)
   for(let y=-710;y< -127;y+=60)draw(333,600,130,140,-29,y,58,58*140/130)
   draw(112,425,570,578,-b*.65,-b*1.31,b*1.30,b*1.32)
   if(s.warn||s.down){light(g,-b*.345,-.6*b,37,'#ff1300',.9);light(g,b*.345,-.6*b,37,'#ff1300',.9)}
   g.restore()
   if(s.warn){line(g,0,1,b,1,5,'#ff4a1e');light(g,b/2,0,85,'#ff4616',.46)}
  }else if(k==='spring'){
   g.drawImage(im.express_cars,907,260,580,205,0,8,b,b*.39)
   g.drawImage(im.express_cars,934,224,526,41,0,0,b,b*41/526)
   for(let j=-1;j<=1;j++)for(let d of [-1,1])line(g,b/2+29*j,3,b/2+29*j+10*d,12,4,'#77ffff')
  }else if(k==='drop'||k==='shelf'){
   if(s.drop>=.43){g.translate(0,1500*(s.drop-.43)**2);g.rotate((s.drop-.43)*.75)}
   else if(s.drop>0)g.translate(2*sin(96*t),0)
   draw(898,497,472,89,0,-1,b,b*89/472)
   if(k==='drop'){for(let i=10;i<b-12;i+=23)line(g,i,24,i+10,11,8,s.drop?'#ff4824':'#ffbf39')}
  }else{
   const ratio=(b+2)/719,h=ratio*285
   for(let u of [.157,.501,.844]){
    for(let z=h-8;z<730-y;z+=57*ratio)draw(865,251,58,59,u*b-29*ratio,z,58*ratio,59*ratio)
   }
   draw(785,85,719,285,-1,-2,b+2,h)
  }
  g.restore()
 }
 if(w.age<.55&&w.checkpoint===1){g.fillStyle='rgba(255,229,163,'+cl(1-w.age/.55)+')';g.fillRect(0,0,1280,720)}
}
function guard(g,e,cam,im){
 if(e.dead&&e.defeatTime>.46||abs(e.x-cam-640)>782)return
 const t=e.animTime,a=e.state==='windup'?cl(e.timer/.58):0,u=e.state==='strike'?sin(e.timer*PI/.56):0,
  freq=e.kind==='hound'?11:7,k=sin(freq*t),art=im.he_guards
 g.save();g.translate(e.x-cam,e.y)
 if(e.dead){g.globalAlpha=cl(1-e.defeatTime/.46);g.translate(0,-sin(7*e.defeatTime)*18);g.rotate(e.defeatTime*3)}
 g.scale(-e.facing,1)
 function part(x,y,w,h,X,Y,W,H,theta=0,px=.5,py=.5){
  g.save();g.translate(X,Y);g.rotate(theta);g.drawImage(art,x,y,w,h,-px*W,-py*H,W,H);g.restore()
 }
 if(e.kind==='hound'){
  for(let j of [1,-1])for(let q of [1,-1])part(1130,3,230,266,16*j,-21,18,25,q*k*.6*j,.52,.13)
  part(539,8,524,248,4,-30+abs(k)*2,69,32,-a*.19)
  part(113,6,337,250,-29-8*u,-34+a*7,44,36,.12*k-.28*a)
 }else if(e.kind==='wasp'){
  for(let j=0;j<2;j++)part(581,308,413,136,-7,-22,66,19,-.73+.64*sin(39*t+j*1.4),.05,.61)
  part(66,283,456,201,0,-19,83,39,.13*k-.47*u)
 }else if(e.kind==='sentinel'){
  for(let j of [1,-1])part(678,506,185,242,j*14,-32,29,37,k*.4*j,.56,.12)
  part(149,492,321,267,0,-53+abs(k)*3,72,61,.16*a)
  part(1133,481,229,282,-23,-31,48,62,-1.05+1.34*a-1.1*u,.5,.89)
 }else{
  for(let j=0;j<3;j++)part(632,780,300,232,12*(j-1),-15,65,34,.2*sin(t*12+j*2))
  part(111,771,383,245,0,-26+2*k,62,42,-.16*a)
 }
 if(a){light(g,-16,-e.h,22,'#fa3b0b',a);g.fillStyle='#ffe081';g.font='bold 23px sans-serif';g.fillText('!',-5,-e.h-12)}
 g.restore()
}
// Return to each district before dawn reaches the original gardener.
function cover(g,img,width,scale=1){
 const z=max(width/img.width,720/img.height)*scale
 g.drawImage(img,(width-img.width*z)/2,(720-img.height*z)/2,img.width*z,img.height*z)
}
function dawn(g,im,W,t,reduced){
 cover(g,im.he_sunrise,W)
 if(!reduced)flecks(g,t)
}
function ending(g,w,im,reduced,yard,menu){
 const t=w.outro-6.7,index=Math.floor(t/1.7),u=t/1.7-index
 if(t<0){g.fillStyle='rgba(255,249,215,'+cl(1+t*1.5)+')';g.fillRect(0,0,1280,720);return}
 g.save()
 if(index<9){
  const level=RustedProgression.levels[index],img=im[level.image.split('/')[1].split('.')[0]]
  if(index===0)yard.menu(g,menu,1280,w.outro,reduced,1)
  else cover(g,img,1280,reduced?1:1+.035*u)
  if(index===8)ExpressFX.whale(g,{player:{x:6200},camera:5540},im.express_leviathan,1280,t,reduced)
  if(!reduced){light(g,821,221,582,'#ffde83',.11+.27*u);flecks(g,t)}
  g.fillStyle='#12362edb';g.fillRect(0,625,1280,95)
  g.textAlign='center';g.fillStyle='#fff2c8';g.font='italic 33px Georgia,serif';g.fillText(level.name,640,682)
  g.fillStyle='rgba(255,249,215,'+max(0,1-min(u,1-u)*6)+')';g.fillRect(0,0,1280,720)
 }else{
  const s=t-15.3
  dawn(g,im,1280,t,reduced)
  const shade=g.createLinearGradient(0,0,820,0)
  shade.addColorStop(0,'#092925ed');shade.addColorStop(1,'#09292500');g.fillStyle=shade;g.fillRect(0,0,820,720)
  g.textAlign='left';g.fillStyle='#fff2cf';g.font='italic 31px Georgia,serif'
  g.globalAlpha=cl(s*1.6);g.fillText('It was built to maintain a machine.',86,282)
  g.globalAlpha=cl((s-1.3)*1.5);g.fillText('It learned to care for a world.',86,330)
  g.globalAlpha=cl(s-3);g.font='bold 26px Georgia,serif';g.fillStyle='#efc279';g.fillText('R U S T E D',89,425)
  g.globalAlpha=cl(1-s*2.4);g.fillStyle='#fff9d7';g.fillRect(0,0,1280,720)
 }
 g.restore()
}
function render(g,w,im,W,reduced,figures,prop,checkpointArt,memoryArt,yard,menu){
 g.save();g.fillStyle='#0a1b1d';g.fillRect(0,0,W,720)
 const z=min(W/1280,1);g.translate((W-1280*z)/2,(720-720*z)/2);g.scale(z,z)
 g.beginPath();g.rect(0,0,1280,720);g.clip()
 const p=w.player,cam=w.boss?w.plan.base:w.checkpoint?min(w.plan.altar-1020,max(1330,w.camera)):0
 if(!w.checkpoint)descent(g,w,im,reduced)
 else if(w.boss){
  guardian ||= GardenerRig({hero:figures.drawHero,parts:im.he_rig,worn:im.he_worn,arena:im.he_stage})
  if(w.outro<6.7)guardian(g,w,reduced)
  if(w.outro)ending(g,w,im,reduced,yard,menu)
 }else{
  machinery(g,w,im,cam,reduced)
  for(const e of w.plan.entities){
   const x=e.x-cam
   if(x< -100||x>1380)continue
   if(e.type==='seed'&&!w.seeds.has(e.label))prop('power_seed',x,e.y-10+sin(w.time*2)*2,28)
   if(e.type==='checkpoint')checkpointArt(x,e.y,w.checkpoint>=+e.label.slice(2))
   if(e.type==='cache'&&!w.caches.has(e.label))memoryArt(x,e.y)
   if(e.type==='bloom'&&!w.bloomCooldown[e.label])prop('sky_bloom',x,e.y,53)
   if(e.type==='socket')prop('power_socket',x,e.y,85)
  }
  for(const e of w.enemies){
   if(abs(e.x-cam-640)>790)continue
   if(e.kind==='warden')figures.warden(g,e,e.x-cam,e.y,w.time,reduced)
   else guard(g,e,cam,im)
  }
 }
 if(!w.outro){
  figures.player(g,p,p.x-cam,p.y,w.time,reduced)
  if(w.shieldTime>0){
   g.save();g.globalAlpha=cl(w.shieldTime*2);g.strokeStyle='#adfff6';g.fillStyle='#45ffe522';g.lineWidth=2
   g.beginPath();g.arc(p.x-cam,p.y-36,49+sin(w.time*6),0,TAU);g.fill();g.stroke();g.restore()
  }
 }else if(w.outro>7&&w.outro<21){
  g.fillStyle='#12362e';g.font='16px sans-serif';g.textAlign='right';g.fillStyle='#f8e8c3';g.fillText('E   Skip',1240,680)
 }
 g.restore()
}
function score(a,w){
 const t=a.context.currentTime,mode=w.outro?'dawn':w.boss?'fight':'forge'
 if(a.track!==mode){a.track=mode;a.note=0;a.nextNote=t}
 if(t<a.nextNote)return
 const notes={dawn:[293.66,440,587.33,659.25,554.37,440,369.99,329.63],fight:[110,164.81,220,146.83,110,174.61,220,196],forge:[146.83,220,293.66,261.63,196,174.61,220,164.81]}[mode]
 const i=a.note++%8,pace=w.outro?1.15:w.boss?.hp ? .61-.093*w.boss.phase : 1.21
 a.tone(notes[i],pace*2,.014,'sine',null,true)
 if(i%4===0)a.tone(notes[0]/2,pace*3.6,.012,'triangle',null,true)
 if(mode==='fight')a.tone(75,.18,.017,'sine',39,true)
 a.nextNote=t+pace
}
function sound(a,type){
 switch(type){
  case 'prime':a.tone(91,.67,.024,'triangle',166);break
  case 'lock':a.tone(381,.17,.026,'triangle',211);break
  case 'beam':a.noise(.78,.018,1120);a.tone(312,.75,.021,'triangle',74);break
  case 'impact':a.noise(.33,.028,398);a.tone(111,.42,.042,'sine',32);break
  case 'coreHit':a.noise(.27,.019,813);a.tone(285,.33,.036,'triangle',56);a.tone(880,.75,.016);break
  case 'conduct':a.tone(330,.53,.024,'sine',660);a.tone(493.88,.66,.021);break
 }
}
root.HeartFX={render,score,sound,dawn}
})(window)
