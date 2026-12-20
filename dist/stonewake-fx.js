/* Painted quarry layers and fixed-axis machinery; collisions use the same rock/stair geometry. */
(function(root){
'use strict';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));let summitLayer=null;
function keeperPose(time,gateOn,keeperTime){
 if(gateOn&&keeperTime<1.2){if(keeperTime<.22)return 2;if(keeperTime<.42)return 4;if(keeperTime<.65)return 5;if(keeperTime<.82)return 6;return 7;}
 const phase=time%5;return phase>.7&&phase<.86?1:phase>2.6&&phase<3?2:phase>3&&phase<3.4?3:0;
}
// Sources are traced in the original painting's 1536 x 512 coordinate space.
// The grille is restored above its fire, so the metal never burns or vanishes.
function flame(ctx,x,y,width,height,time,seed){
 const sway=Math.sin(time*3.9+seed)*width*.13;
 const h=height*(.83+.12*Math.sin(time*6.1+seed)+.05*Math.sin(time*11.3+seed*2));
 const g=ctx.createLinearGradient(x,y,x,y-h);g.addColorStop(0,'#fff3ac');g.addColorStop(.24,'#ffd75c');g.addColorStop(.58,'#f78c27cc');g.addColorStop(1,'#db562000');ctx.fillStyle=g;
 ctx.beginPath();ctx.moveTo(x-width*.52,y+3);
 ctx.bezierCurveTo(x-width*.78,y-h*.27,x+width*.25,y-h*.44,x+sway-width*.15,y-h);
 ctx.bezierCurveTo(x+width*.7+sway,y-h*.67,x+width*.17,y-h*.36,x+width*.57,y+3);ctx.closePath();ctx.fill();
 const core=ctx.createLinearGradient(x,y,x,y-h*.62);core.addColorStop(0,'#fff8ceef');core.addColorStop(1,'#ffce4200');ctx.fillStyle=core;
 ctx.beginPath();ctx.moveTo(x-width*.23,y);ctx.quadraticCurveTo(x-width*.19,y-h*.28,x+sway*.6,y-h*.66);ctx.quadraticCurveTo(x+width*.3,y-h*.2,x+width*.23,y);ctx.fill();
}
function aperture(ctx,points){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();ctx.clip();}
function colossus(ctx,images,time,reduced,powered){
 const im=images.sw_background;if(!im)return;ctx.drawImage(im,0,0,1536,512);
 const t=time*(reduced?.32:1);
 ctx.save();
 // Furnace behind the chest grille. Warm light stays within its steel opening.
 ctx.save();aperture(ctx,[[838,207],[918,201],[957,263],[870,276]]);
 for(let i=0;i<13;i++)flame(ctx,866+i*6.6,277,12,48+(i%4)*9,t+i*.09,i*2.7);
 ctx.restore();
 // Repaint only the solid slats: the moving flames remain visibly behind them.
 ctx.save();ctx.beginPath();
 const bars=[[[844,208],[851,207],[878,274],[871,276]],[[861,205],[869,204],[895,271],[887,273]],[[881,203],[888,202],[912,269],[905,270]],[[900,202],[908,201],[931,266],[923,268]],[[919,204],[927,208],[948,263],[940,265]]];
 for(const points of bars){ctx.moveTo(...points[0]);for(const p of points.slice(1))ctx.lineTo(...p);ctx.closePath();}ctx.clip();ctx.drawImage(im,0,0,1536,512);ctx.restore();
 // A small fire is recessed into the empty arm bearing, with its rim untouched.
 ctx.save();ctx.beginPath();ctx.ellipse(1085,218,11,21,.12,0,Math.PI*2);ctx.clip();
 for(let i=0;i<4;i++)flame(ctx,1078+i*4,237,8,29+i*4,t+i*.2,i+7);ctx.restore();
 // Fire through the dark mouth opening under the robot's helmet.
 ctx.save();aperture(ctx,[[724,119],[773,105],[789,115],[739,135]]);
 for(let i=0;i<7;i++)flame(ctx,734+i*7,137-i*2.4,10,26,t+i*.15,i+13);ctx.restore();
 // Thin, wind-carried smoke: translucent feathered wisps rather than solid discs.
 for(const source of [[884,210,1],[1084,205,.6],[754,112,.55]]){
  const [sx,sy,size]=source;
  for(let i=0;i<9;i++){
   const age=((t*.19+i/9)%1+1)%1,spread=(5+age*15)*size;
   const x=sx+age*23+Math.sin(age*5+i*1.8)*5*size,y=sy-age*87*size;
   const g=ctx.createRadialGradient(x,y,0,x,y,spread);g.addColorStop(0,`rgba(113,109,96,${Math.sin(age*Math.PI)*.12})`);g.addColorStop(1,'rgba(113,109,96,0)');
   ctx.fillStyle=g;ctx.fillRect(x-spread,y-spread,spread*2,spread*2);
  }
 }
 // Occasional embers rise from the furnace and fade before reaching the foliage.
 if(!reduced)for(let i=0;i<7;i++){const age=(t*.37+i*.173)%1;ctx.globalAlpha=Math.sin(age*Math.PI)*.6;ctx.fillStyle='#ffcb70';ctx.beginPath();ctx.arc(872+i*8+Math.sin(age*7+i)*3,254-age*44,.65,0,Math.PI*2);ctx.fill();}
 ctx.restore();
}
function rockDeck(ctx,images,x,y,width){const im=images.sw_platform;if(!im)return;const tile=Math.min(330,width),scale=tile/im.width;
 ctx.save();ctx.beginPath();ctx.rect(x,y-39*scale,width,720);ctx.clip();for(let xx=x;xx<x+width;xx+=tile)ctx.drawImage(im,xx,y-39*scale,tile,im.height*scale);ctx.restore();}
function boulder(ctx,s,r,images,reduced){const x=r.x-s.camera,im=images.sw_platform;if(!im)return;
 if(r.state!=='smashed')rockDeck(ctx,images,x,r.top_y,r.width);
 else if(r.impactAge<1.2){const age=r.impactAge,w=im.width/3,scale=r.width/im.width;
  for(let i=0;i<3;i++){ctx.save();ctx.globalAlpha=Math.max(0,1-age/1.2);ctx.translate(x+r.width*(i+.5)/3+(i-1)*age*75,r.top_y-39*scale+age*75+age*age*380);ctx.rotate((i-1)*age*1.7);ctx.drawImage(im,i*w,0,w,im.height,-r.width/6,0,r.width/3,im.height*scale);ctx.restore();}}
 if(r.state==='warning'||r.state==='falling'){
  ctx.fillStyle='#302a225c';ctx.beginPath();ctx.ellipse(x+r.width/2,r.top_y+1,r.width*.46,4,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#d7c49a';for(let i=0;i<8;i++){const age=(r.timer+i*.027)%.24;const yy=r.top_y-160+age*640,xx=x+r.width*.2+i*r.width*.08+(yy-r.top_y)*Math.tan(12*Math.PI/180);ctx.fillRect(xx,yy,2+i%2,3+i%3);}
 }
 if(r.state==='falling'||r.state==='smashed'&&r.impactAge<.55){const p=s.boulderPose(r);ctx.drawImage(images.sw_boulder,p.x-s.camera,p.y,p.size,p.size);}
 if(r.state==='smashed'&&r.impactAge<.8&&!reduced){ctx.save();const age=r.impactAge;ctx.fillStyle='#c4b18a';ctx.globalAlpha=.18*(1-age/.8);for(let i=0;i<10;i++){ctx.beginPath();ctx.ellipse(x+r.width/2+Math.sin(i*2.7)*age*170,r.top_y-Math.abs(Math.cos(i))*age*85+age*age*180,5+age*18,3+age*9,0,0,Math.PI*2);ctx.fill();}ctx.restore();}
}
function sanctuary(ctx,s,images,W){const left=9890-s.camera;if(left>W+100)return;
 if(!summitLayer&&images.sw_sanctuary){
  summitLayer=document.createElement('canvas');summitLayer.width=1536;summitLayer.height=720;const c=summitLayer.getContext('2d');
  // Continue the illustrated rock mass below the camera-facing stair plate.
  c.drawImage(images.sw_sanctuary,800,400,736,112,0,480,1536,240);
  const front=document.createElement('canvas');front.width=1536;front.height=512;const f=front.getContext('2d');f.drawImage(images.sw_sanctuary,0,0);f.globalCompositeOperation='destination-in';const lower=f.createLinearGradient(0,480,0,512);lower.addColorStop(0,'#fff');lower.addColorStop(1,'#ffffff00');f.fillStyle=lower;f.fillRect(0,0,1536,512);c.drawImage(front,0,0);
  const shade=c.createLinearGradient(0,480,0,720);shade.addColorStop(0,'#17333200');shade.addColorStop(1,'#17333255');c.fillStyle=shade;c.fillRect(0,480,1536,240);
  c.globalCompositeOperation='destination-in';const g=c.createLinearGradient(0,0,45,0);g.addColorStop(0,'#ffffff00');g.addColorStop(1,'#fff');c.fillStyle=g;c.fillRect(0,0,1536,720);
 }
 if(summitLayer)ctx.drawImage(summitLayer,left,0);
 const leaf=images.sw_gate_leaf,opening=s.gateOpening||0;if(leaf){const narrow=Math.max(4,75*Math.cos(opening*Math.PI*.48)),lx=11131-s.camera,rx=11281-s.camera;
  ctx.save();ctx.beginPath();ctx.moveTo(lx,261);ctx.lineTo(lx,166);ctx.quadraticCurveTo(lx,88,(lx+rx)/2,88);ctx.quadraticCurveTo(rx,88,rx,166);ctx.lineTo(rx,261);ctx.closePath();ctx.clip();
  ctx.drawImage(leaf,lx,88,narrow,173);ctx.translate(rx,0);ctx.scale(-1,1);ctx.drawImage(leaf,0,88,narrow,173);ctx.restore();}
 const goat=images.sw_goat;if(goat&&(s.quarryOn||s.gateOn)){ctx.save();const reveal=clamp((s.keeperReveal??1.2)/1.2,0,1);ctx.globalAlpha=reveal*reveal*(3-2*reveal);const i=keeperPose(s.time,s.gateOn,s.keeperTime),scale=.34;ctx.drawImage(goat,i%4*384,Math.floor(i/4)*512,384,512,11000-s.camera-260*scale,276-455*scale,384*scale,512*scale);ctx.restore();}
}
function environment(ctx,s,images,art,W,reduced){
 ctx.fillStyle='#78918c';ctx.fillRect(0,0,W,720);
 const sc=Math.max((W+320)/1536,1),ww=sc*1536,x=(W-ww)/2-Math.min(100,s.camera*.012),bottom=512*sc;
 ctx.save();ctx.translate(x,0);ctx.scale(sc,sc);colossus(ctx,images,s.time,reduced,s.quarryOn);ctx.restore();
 const mist=ctx.createLinearGradient(0,bottom-80,0,bottom);mist.addColorStop(0,'#78918c00');mist.addColorStop(1,'#78918c');ctx.fillStyle=mist;ctx.fillRect(0,bottom-80,W,80);
 if(bottom<720){const depth=ctx.createLinearGradient(0,bottom,0,720);depth.addColorStop(0,'#78918c');depth.addColorStop(1,'#456563');ctx.fillStyle=depth;ctx.fillRect(0,bottom,W,720-bottom);}
 for(const p of s.terrain){if(p.stair&&p.id!=='approachStep'||p.id==='summit')continue;const xx=p.x-s.camera;if(xx>W+100||xx+p.width< -100)continue;rockDeck(ctx,images,xx,p.top_y,p.width);}
 for(const r of s.rockfalls)if(r.x-s.camera<W+140&&r.x+r.width-s.camera> -140)boulder(ctx,s,r,images,reduced);
 sanctuary(ctx,s,images,W);
 if(!reduced){ctx.fillStyle='#eadcc070';for(let i=0;i<15;i++){const xx=((i*179+s.time*7-s.camera*.16)%(W+40)+W+40)%(W+40);ctx.beginPath();ctx.arc(xx,110+(i*71+s.time*3)%540,1,0,Math.PI*2);ctx.fill();}}
}
root.RustedQuarryFX={environment,colossus,keeperPose,boulder,sanctuary,rockDeck};
})(typeof window!=='undefined'?window:globalThis);
