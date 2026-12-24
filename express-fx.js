/* The Leviathan Express. All movement follows the fixed simulation clock. */
(function(root){
'use strict';
const {sin,cos,PI,min,max,abs}=Math,TAU=PI*2;
const clamp=(x,a=0,b=1)=>max(a,min(b,x)),ease=x=>clamp(x)**2*(3-2*clamp(x));
function oval(g,x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fill()}
function line(g,x,y,X,Y,w,c){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function glow(g,x,y,r,c,a=1){
 const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,c);grad.addColorStop(1,c+'00');
 g.save();g.globalAlpha*=a;g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);g.restore()
}
function steam(g,x,y,t,scale,jet=false){
 for(let i=0;i<11;i++){
 const f=(i/11+t*(jet?2.2:.52))%1,r=scale*(5+f*24);
 glow(g,x-scale*(jet?11:127)*f+sin(7*f+i)*r*.35,y-scale*f*(jet?133:73),r,jet?'#fffbe6':'#ffefe6',(.84-f*.8)*(jet?1:.7))
 }
}
function eye(g,x,y,r,look,t){
 g.save();g.translate(x,y);const blink=1-.96*max(0,1-abs((t+1)%5.4-4.9)*5);
 g.scale(1,blink);
 let lens=g.createRadialGradient(0,r*.4,2,0,0,r);
 lens.addColorStop(0,'#fff3a1');lens.addColorStop(.62,'#ffa51a');lens.addColorStop(1,'#6b2707');
 oval(g,0,0,r,r*.89,lens);
 for(let i=0;i<36;i++){let u=i*TAU/36;line(g,cos(u)*r*.44,sin(u)*r*.37,cos(u)*r*.96,sin(u)*r*.81,1,'#ffed7a66')}
 const u=look*r*.39,v=r*.24*sin(t*.8);
 oval(g,u,v,r*.43,r*.51,'#32180f');oval(g,u,v,r*.32,r*.42,'#160e12');
 oval(g,u+r*.22,v-r*.33,r*.13,r*.095,'#fffbd9');
 g.restore();glow(g,x,y,r*2.1,'#ffb636',.14*blink)
}
function segment(g,img,x,y,w,h,dx,dy,dw,dh){g.drawImage(img,x,y,w,h,dx,dy,dw,dh)}
// Separate rigid vertebrae. The overlap hides the joint at both ends of each stroke.
function flukes(g,img,t,amount){
 g.save()
 for(const [joint,y,a,lag,sx,ex] of [[540,388,.113,0,373,564],[390,369,.146,.52,267,410],[282,330,.18,1,0,301]]){
  g.translate(joint,y);g.rotate(a*amount*sin(t-lag));g.translate(-joint,-y)
  if(!sx){
   // The upper fluke extends over the narrow tail stock.
   g.save();g.beginPath();g.moveTo(0,0);g.lineTo(390,0);g.lineTo(390,201);g.lineTo(261,242);g.lineTo(326,299);g.lineTo(258,399);g.lineTo(0,399);g.closePath();g.clip();
   g.drawImage(img,0,0,392,404,0,0,392,404);g.restore()
  }else g.drawImage(img,sx,230,ex-sx,286,sx,230,ex-sx,286)
 }
 g.restore()
}
function fin(g,img,x,y,t,back=false){
 g.save();g.translate(x,y);g.rotate(t);if(back){g.scale(.62,.41);g.globalAlpha*=.83}
 g.drawImage(img,266,578,868,425,-795,-68,868,425);g.restore()
}
function whale(g,s,img,W,t,reduced){
 const p=s.player.x;
 if(p>13480)return;
 // Distant first contact, a slow pass across the train and a dive beneath the track.
 const appear=ease((p-250)/1520),dive=ease((p-10800)/1900);
 const size=Math.min(1.04,W/1310)*(.51+.245*ease((p-1200)/4400));
 const amp=reduced?.28:1,phase=t*1.38;
 let x=W*(.18+.54*ease(p/11100))+(reduced?0:sin(t*.35)*51),y=186+(1-appear)*482+520*dive+amp*36*sin(t*.79);
 if(y>685)return;
 g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.095+.055*sin(phase-.8)*amp+.24*dive);g.translate(-820,-268);
 g.globalAlpha=.91;
 fin(g,img,1060,347,-.59+amp*.19*sin(phase-.4),true);
 flukes(g,img,phase,amp);
 g.drawImage(img,513,0,1023,536,513,0,1023,536);
 fin(g,img,972,356,-.11+amp*.235*sin(phase+.65));
 eye(g,1166,282,17,clamp((p-s.camera-x-340*size)/280,-1,1),t);
 for(let j=0;j<2;j++)steam(g,820+j*28,185-j*16,t+j*.3,1.12);
 for(let j=0;j<9;j++){
 const xx=888+j*24,yy=251-8*j;
 g.save();g.translate(xx,yy);g.rotate(.1*amp*sin(t*3+j));g.drawImage(img,xx-11,yy-45,22,45,-11,-45,22,45);g.restore()
 }
 glow(g,943,214,38,'#ffd878',.36+.1*sin(t));g.restore()
}
function landing(g,s,im,t){
 if(s.arrival<=0)return;
 g.save();g.translate(14695-s.camera,31+387*(1-ease(s.arrival))-s.rescue*24);g.scale(.88,.88);
 g.beginPath();g.moveTo(49,630);g.bezierCurveTo(11,594,60,559,82,535);
 g.quadraticCurveTo(116,487,216,452)
 for(const [x,y] of [[275,432],[322,423],[337,411],[393,402],[434,390],[493,370],[522,364],[554,349],[549,338],[557,332],[558,307],[568,332],[562,333],[566,345],[584,350],[637,334],[659,306],[663,285],[672,312],[685,304],[701,239],[723,298],[739,285],[752,248],[744,246],[762,218],[771,175],[783,219],[800,254],[810,273],[818,213],[837,177],[863,156],[885,146],[889,101],[896,146],[913,157],[913,943],[290,943]])g.lineTo(x,y)
 g.quadraticCurveTo(110,837,53,696);g.quadraticCurveTo(25,672,49,630)
 g.closePath();g.clip();g.drawImage(im,0,0);
 // Rotate just the painted iris inside the bronze socket.
 g.save();g.translate(574,576);g.beginPath();g.ellipse(0,0,78,66,-.21,0,TAU);g.clip();
 g.rotate(.12*sin(t*2.2)+clamp((s.player.x-14600)/500)*.32)
 g.drawImage(im,485,487,178,178,-89,-89,178,178);g.restore()
 glow(g,867,218,82,'#ffd076',.32);g.restore()
}
function wheel(g,x,y,r,t){
 g.save();g.translate(x,y);g.rotate(t);
 oval(g,0,0,r,r,'#211d22');oval(g,0,0,r*.9,r*.9,'#ab6f37');oval(g,0,0,r*.82,r*.82,'#34252a')
 for(let i=0;i<7;i++){g.rotate(TAU/7);line(g,0,0,r*.82,0,r*.11,'#956336')}
 oval(g,0,0,r*.41,r*.41,'#50301e');oval(g,0,0,r*.23,r*.23,'#edab56');oval(g,r*.52,0,r*.108,r*.108,'#ffd688');g.restore()
}
function streaks(g,t,W,reduced){
 if(reduced)return;
 for(let i=0;i<28;i++){
 const a=i*371.71,x=W+55-(a+t*(165+i%4*54))%(W+145),y=80+(a*2.71)%585+26*sin(t*2+a)
 g.save();g.translate(x,y);g.rotate(t*4+.3*i);g.globalAlpha=.64;
 oval(g,0,0,2+i%5,.65+abs(sin(a+t*4))*1.4,i%4?'#dec767':'#af3725');g.restore()
 }
}
function overhead(g,x,y){
 // Brass signal hoop, open in the middle with no invisible wall.
 for(let dx of [-5,5])line(g,x+dx,y,x+dx,y-78,4,'#483234');
 line(g,x,y,x,y-77,5,'#bc7b38');
 for(let i=0;i<5;i++)line(g,x-9,y-i*16,x+9,y-i*16+7,4,'#ffc149');
 oval(g,x,y-85,15,16,'#462925');oval(g,x,y-85,10,11,'#cc381c');glow(g,x,y-85,22,'#ff7954',.84)
}
function rails(g,cam,t,W,edge,end,reduced){
 const travel=cam+t*(reduced?25:349)
 g.save();g.beginPath();g.rect(edge,0,max(0,end-edge),720);g.clip()
 for(let x=-(travel%126);x<W;x+=126){
  line(g,x,695,x+30,720,13,'#462a2c');line(g,x,695,x-30,720,12,'#784938');
  line(g,x,695,x,724,16,'#382931')
 }
 for(const [y,c,h] of [[689,'#d59851',8],[697,'#31222a',16],[693,'#654033',5],[688,'#ffe2a1',2]]){
 g.fillStyle=c;g.fillRect(0,y,W,h)}
 for(let x=-(travel%42);x<W;x+=42){g.fillStyle='#94613a';g.fillRect(x,700,25,6)}
 g.restore()
}
function roof(g,x,y,w,c='#c77b26'){
 g.fillStyle='#372326';g.fillRect(x,y,w,11);g.fillStyle=c;g.fillRect(x,y,w,7);
 g.fillStyle='#ffe596';g.fillRect(x,y,w,2);
 for(let u=x+6;u<x+w;u+=18)oval(g,u,y+5,1.3,1.3,'#512f27')
}
// The train has a fixed rail height. Add full picture windows and courses
// of steel below them instead of squeezing the body to reach the tracks.
function coach(g,art,w,h,speed){
 const rows=h>w*.7?2:1;
 const cols=Math.ceil((282*rows*w/(h-39)-109)/227);
 const k=w/(109+cols*227),body=282*rows*k;
 const r=min(32,(h-body)*.42,w*.057);
 // Exposed riveted cross members and paired bogies hang under the sill.
 g.fillStyle='#271b18';g.fillRect(12,body-3,w-24,h-body-r-1);
 const nr=max(1,Math.ceil((h-body-r)/21));
 for(let j=1;j<=nr;j++)line(g,13,body-3+j*(h-body-r-3)/nr,w-13,body-3+j*(h-body-r-3)/nr,3,'#86552c');
 for(const x of [w*.22,w*.78]){
  for(let d of [-1,1]){
   line(g,x+d*2*r,body-4,x,h-r,11,'#3b2a20');
   line(g,x+d*2*r,body-4,x,h-r,4,'#ab7b46')
  }
  const sc=r/41;
  segment(g,art,107,386,249,84,x-124*sc,h-83*sc,249*sc,84*sc);
  for(const d of [-1,1]){
   const cx=x+d*56*sc,cy=h-44*sc;
   oval(g,cx+sc*23*cos(speed),cy+sc*23*sin(speed),sc*3,sc*3,'#ebb66b')
  }
 }
 const ins=min((h-body-r+2)/124,w*.00097);
 segment(g,art,948,259,493,124,(w-493*ins)*.5,body-2,493*ins,124*ins);
 for(let j=0;j<rows;j++){
  const top=j*282*k;
  const part=(src,n,offset)=>segment(g,art,src,102,n,283,offset*k,top,n*k,283*k);
  part(49,58,-4);
  for(let i=0;i<cols;i++)part(105+(i%3)*227,228,52+i*227);
  part(786,60,52+cols*227);
 }
}
function carriage(g,a,s,im,t,reduced){
 const x=a.x-s.camera,y=a.top_y,w=a.width,h=690-y,art=im.express_cars;
 g.save();g.translate(x,y);
 if(a.kind==='shelf'){
  roof(g,0,0,w);
  for(let u of [13,w-13]){line(g,u,14,u,61,3,'#503536');line(g,u,60,w/2,12,3,'#ae7036');oval(g,u,61,5,5,'#ffe797')}
  g.restore();return
 }
 const fall=max(0,a.drop-.42,(s.collapse-a.x-w)/201);
 if(fall>0){g.translate(w*.5,fall*fall*1080);g.rotate((a.x%3-1||1)*fall*.62);g.translate(-w*.5,0)}
 if(a.kind==='engine'){
   const scale=h/420,tail=w-716*scale;
   coach(g,art,tail,h,t*9);
   segment(g,art,34,539,728,427,tail,-1,728*scale,427*scale);
   roof(g,tail,0,w-tail);
   steam(g,tail+492*scale,-3,t,1.4);
   for(const u of [244,413])wheel(g,tail+u*scale,h*.811,h*.137,t*9)
   const offset=14*sin(t*9);
   for(const [size,c] of [[8,'#502c1a'],[4,'#ffd07b']])
    line(g,tail+244*scale+offset,h*.81-12*cos(t*9),tail+460*scale,h*.79,size,c);
   glow(g,tail+630*scale,h*.445,58,'#ffae47',.53)
 }else if(a.kind==='spring'||a.kind==='shuttle'){
   const c=a.kind==='spring'?sin(PI*a.compress/.28)*15:0;
   const scale=w/518,offset=h-239*scale;
   segment(g,art,904,224,584,247,-31*scale,offset,584*scale,247*scale);
   for(let u of [w*.22,w*.78]){
    const turns=max(3,Math.round(offset/11));
    for(let j=0;j<turns;j++){
     const y1=c+(offset-c)*j/turns,y2=c+(offset-c)*(j+1)/turns;
     line(g,u-14,y1,u+14,y2,6,'#392323');line(g,u-14,y1,u+14,y2,3,'#c78133');
     line(g,u+14,y2,u-14,y2,6,'#422322');line(g,u+14,y2,u-14,y2,3,'#f9bf59')
    }
   }
   roof(g,0,c,w);
   for(let i=-1;i<2;i++){
    let u=w*.5+31*i;line(g,u-10,c+11,u,c+2,4,'#65fff6');line(g,u,c+2,u+10,c+11,4,'#65fff6');
    glow(g,u,c-9,19,'#68ffe3',.6)
   }
 }else if(a.kind==='break'){
    const k=w/339,under=h-99*k;
    // Join at the painted vertical girders so the vent has two finished ends.
    const span=under-89*k,count=Math.ceil(span/(191*k));
    for(let i=0;i<count;i++){
     const y=89*k+span*i/count,scale=span/count/191,frame=(w-225*scale)*.5;
     segment(g,art,1039,690,225,191,frame,y-1,225*scale,191*scale+1);
     for(let side of [-1,1]){
      g.save();g.translate(side<0?0:w,0);g.scale(-side,1);
      const sw=frame/scale;
      segment(g,art,829,690,sw,191,0,y-1,frame+.4,191*scale+1);
      g.restore()
     }
    }
    segment(g,art,812,605,170,88,0,0,170*k,88*k);
    segment(g,art,1321,605,170,88,169*k,0,170*k,88*k);
    segment(g,art,831,858,220,105,0,under-5*k,220*k,105*k);
    segment(g,art,1350,858,120,105,219*k,under-5*k,120*k,105*k);
    const danger=a.drop>0;
    for(const xx of [11,w-11]){glow(g,xx,7,danger?30:15,'#ff3b14',danger?.86:.4);oval(g,xx,7,4,4,danger?'#fffaba':'#ff5a23')}
    if(danger){g.fillStyle='#ff5f35';g.fillRect(0,-4,w*clamp(1-a.drop/.42),4)}
 }else{
   coach(g,art,w,h,t*(reduced?2:12));
   for(let j=0;j<2;j++){
    let u=j?w-15:7;
    g.save();g.translate(u,-1);g.rotate(-.08+.05*sin(t*3+x*.002));g.drawImage(im.dawn_greens,608,575,502,427,-12,-25,35,30);g.restore()
   }
   if(a.x%3===0)steam(g,w*.81,55,t,.42)
 }
 if(a.kind!=='shuttle')for(let i=0;i<(a.kind==='engine'?13:3);i++){let u=(t*2.5+i*.31)%1;oval(g,28-80*u,h-4-10*sin(u*3+i),3,1,'#ffc058')}
 g.restore()
}
function enemy(g,e,cam,im,t){
 const fly=e.kind==='harpoon',ram=e.kind==='ram',wind=e.state==='windup',strike=e.state==='strike';
 const pose=wind?e.timer/.66:0;
 const a=im.express_patrol;
 const wing=(back)=>{
  g.save();g.translate(5,-19);g.rotate((back?-.42:0)+.65*sin(t*21)+pose*.55);
  g.scale(back?.8:1,back?.76:1);
  for(let j=0;j<4;j++){
   g.rotate(-.14);g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(11,-17,37-j*2,-22);g.quadraticCurveTo(21,-4,0,1);
   g.fillStyle=j%2?'#7bb1a0':'#29474b';g.fill();g.strokeStyle='#f5bc6a';g.lineWidth=1.3;g.stroke()
  }
  g.restore()
 }
 g.save();g.translate(e.x-cam,e.y);g.scale(-e.facing,1);
 if(e.dead){let k=clamp(e.defeatTime/.85);g.globalAlpha=1-k;g.translate(0,k*k*140-k*68);g.rotate(-k*3)}
 if(!fly&&!e.dead)oval(g,0,0,35,4,'#2f1c2990')
 if(fly){
  g.translate(0,-16);g.rotate(strike?-.74:pose*.43+.06*sin(t*3));g.translate(0,16);
  wing(true);segment(g,a,731,108,344,147,-43,-33,86,35);wing(false)
 }else if(ram){
  for(let x of [0,23])wheel(g,x,-8,10,-t*(strike?33:7));
  g.translate(0,pose*4);segment(g,a,370,77,330,194,-40,-53,80,46);
  steam(g,5,-50,t,.2)
 }else{
  const bounce=sin(t*12)*1.5+pose*5;
  for(let i=0;i<4;i++){
   const u=i<2?-1:1,q=t*8+i*PI*.5,hip=13*u,knee=(i%2?31:21)*u+cos(q)*4,foot=knee+u*6,high=-17+bounce,dy=-max(0,sin(q))*7;
   for(const [w,c] of [[6,'#311c19'],[3,'#d08b43']]){line(g,hip,-11,knee,high,w,c);line(g,knee,high,foot,dy,w,c)}
   oval(g,knee,high,4,4,'#65371d');oval(g,knee-1,high-1,2,2,'#ffd785')
  }
  segment(g,a,62,86,249,173,-31,-51+bounce,62,43);
  if(strike)for(const u of [-1,1])for(let i=0;i<8;i++){let q=(t*3+.125*i)%1;glow(g,u*(18+49*q),-16-12*q,10+8*q,'#fff4ce',.86-.56*q)}
 }
 if(!e.dead&&wind){
  glow(g,fly?-14:ram?-21:-24,fly?-17:-25,26,'#ff3119',.45+pose*.4);
  g.strokeStyle='#ffe8ab';g.lineWidth=2;g.beginPath();g.arc(0,-e.h-14,8,-PI/2,TAU*pose-PI/2);g.stroke();
  if(fly){
   g.setLineDash([4,8]);line(g,0,0,-177,220,1.5,'#ffba7a');g.setLineDash([])
  }
 }
 g.restore()
}
function environment(g,s,im,A,W,reduced){
 const cam=s.camera,t=(s.time+s.rescue)*(reduced?.32:1),speed=reduced?.12:1;
 const skyW=max(1450,W+185),skyH=skyW*941/1672,shift=cam/15480;
 g.drawImage(im.express_sky,-(skyW-W)*(.15+.78*shift),-(skyH-720)*.29,skyW,skyH);
 if(!reduced){
  // Mist travels at three different depths.
  for(let i=0;i<24;i++){
   let u=i*775,px=W+240-(u+t*(8+6*(i%3))+cam*.095)%(W+480);
   g.save();g.translate(px,421+85*sin(i*4)+8*sin(i+t));g.scale(2.7,1);glow(g,0,0,87,'#fff7f4',.31);g.restore()
  }
  const flash=(t%13);
  if(flash<.18){g.fillStyle='rgba(255,244,242,'+(.115*(1-flash/.18))+')';g.fillRect(0,0,W,720)}
 }
 whale(g,s,im.express_leviathan,W,t,reduced);
 // A nearer signal house anchors the departure and the two crossings.
 const distance=cam*.49+(s.time*speed)*78
 for(let i=0;i<4;i++){
  const x=W*.78+3850*i-distance,h=i%2?560:700;
  if(x<W&&x>-h&&s.player.x<13200){
   g.save();g.globalAlpha=.96;g.drawImage(im.express_station,x,762-h,h*2/3,h)
   glow(g,x+h*.218,762-h*.815,18,'#ff5233',.7+.2*sin(t*4));g.restore()
  }
 }
 // A train on the line below passes in the opposite direction.
 let lead=W+100-((s.time*133*speed+cam*.48)%(W+1720));
 if(s.player.x<13650){
 g.save();g.globalAlpha=.59;line(g,0,587,W,587,5,"#423444");for(let x=-(distance%140);x<W;x+=140){line(g,x,588,x,720,8,"#4d4051");line(g,x,591,x+80,720,5,"#755051");line(g,x+140,592,x+62,720,5,"#755051")}g.restore()
 g.save();g.translate(lead,585);g.scale(-.42,.42);g.globalAlpha=.78;
 for(let i=1;i<=5;i++)segment(g,im.express_cars,33,100,822,369,-i*341,-151,341,151);
 segment(g,im.express_cars,37,534,731,432,0,-196,332,196);steam(g,225,-194,t,1.25);
 line(g,-1705,2,330,2,11,'#452e39');g.restore()
 }
 const end=14600-cam,edge=max(-320,s.collapse-cam);
 rails(g,cam,s.time,W,edge,end,reduced);
 for(let i=1;i<s.terrain.length;i++){
  const a=s.terrain[i],prev=s.terrain[i-1];if(a.kind==='shelf'||a.x<cam-10||prev.x>cam+W||prev.drop>.42||a.drop>.42||prev.x<s.collapse)continue;
  const l=prev.x+prev.width-cam,r=a.x-cam;
  line(g,l-4,640,r+4,640,12,'#392531');line(g,l-4,637,r+4,637,4,'#976044');
  g.beginPath();g.moveTo(l,640);g.quadraticCurveTo((l+r)/2,711,r,640);g.strokeStyle='#43303a';g.lineWidth=4;g.stroke()
 }
 for(const a of s.terrain)if(a.x+a.width>cam-98&&a.x<cam+W+98)carriage(g,a,s,im,t,reduced)
 if(s.escape&&edge>-110&&edge<W+40){
  for(let i=0;i<17;i++){const u=(t*1.4+i*.063)%1;g.save();g.translate(edge-155*u,487+(i%4)*51+265*u*u);g.rotate(u*6+i);roof(g,-28,0,56,'#994c26');g.restore()}
  glow(g,edge,649,90,'#f97228',.45+.15*sin(t*10));
 }
 for(const v of s.jets){
  let x=v.x-cam,y=v.y;if(x<-90||x>W+90)continue;
  segment(g,im.express_cars,498,541,78,96,x-21,y-14,42,37);
  if(v.phase>=2.28)steam(g,x,y-9,s.time,.86,true)
  if(v.phase>1.46){
   glow(g,x,y-8,34,'#fd4617',.84);
   for(let i=-1;i<=1;i++)oval(g,x+12*i,y-7,4,3,v.phase>2.28?'#fff7ca':'#fb5314');
   if(v.phase<2.28)steam(g,x,y-10,s.time,.21,true)
  }
 }
 for(const gate of s.plan.signals)if(abs(gate.x-cam)<W+82){
   overhead(g,gate.x-cam,gate.y);
   glow(g,gate.x-cam,gate.y-85,23,'#ff8243',.45+.4*sin(7*t))
 }
 if(abs(11455-cam)<W+200){
  g.save();g.translate(11466-cam,467);g.rotate(ease(s.escape/.5)*PI*.49);overhead(g,0,0);g.restore()
 }
 if(s.player.x>12800){
  let k=ease((s.player.x-12800)/1450);g.fillStyle='rgba(104,29,66,'+k*.13+')';g.fillRect(0,0,W,720);
  glow(g,14672-cam,373,250,'#ffce76',.64*k)
 }
 landing(g,s,im.express_crown,t);
 streaks(g,t,W,reduced)
}
root.ExpressFX={environment,enemy,landing,whale}
})(typeof window!=='undefined'?window:globalThis)
