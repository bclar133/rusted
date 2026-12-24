/* Painted observatory layers, projected lens and fixed-axle elevation scan. */
(function(root){
'use strict';
function pose(time,reduced=false){const t=time*(reduced?.35:1);return {angle:-(reduced?.8:3)*Math.PI/180*Math.sin(t*Math.PI/6),ring:t*.035};}
function watchingEye(ctx,images,art,time,reduced,opening){
 const {angle,ring}=pose(time,reduced),g=art.stormglass,p=g.pivot,[cx,cy]=g.lensCenter,[rx,ry]=g.lensRadii,body=images.obs_barrel,lens=images.obs_lens,shutter=images.obs_shutter;
 if(!body||!lens||!shutter)return;
 ctx.save();ctx.translate(...p);ctx.rotate(angle);ctx.translate(-p[0],-p[1]);ctx.drawImage(body,0,0,1536,1024);
 ctx.save();ctx.translate(cx,cy);ctx.rotate(g.lensAngle);ctx.scale(rx,ry);ctx.beginPath();ctx.arc(0,0,.97,0,Math.PI*2);ctx.clip();ctx.rotate(ring);ctx.drawImage(lens,-1,-1,2,2);ctx.restore();
 const i=Math.min(31,Math.floor(Math.max(0,opening)*31)),b=g.shutterBox;ctx.drawImage(shutter,i%8*256,Math.floor(i/8)*384,256,384,b[0],b[1],256,384);
 if(opening>.65){ctx.save();ctx.translate(cx,cy);ctx.rotate(-Math.atan(.48));const len=2400,wide=150;const glow=ctx.createLinearGradient(0,0,len,0);const alpha=Math.min(.32,(opening-.65)*.9);glow.addColorStop(0,`rgba(255,225,168,${alpha})`);glow.addColorStop(1,'rgba(255,225,168,0)');ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(8,-28);ctx.lineTo(len,-wide);ctx.lineTo(len,wide);ctx.lineTo(8,28);ctx.closePath();ctx.fill();ctx.restore();}
 ctx.restore();
 // Foreground bearing covers the moving cradle joint, with the same axle in every pose.
 ctx.save();ctx.beginPath();ctx.ellipse(p[0],p[1],69,72,0,0,Math.PI*2);ctx.clip();ctx.drawImage(images.obs_backplate,0,0,1536,1024);ctx.restore();
}
function terrain(ctx,p,cam,images,art,width){
 const x=p.x-cam;if(x>width+50||x+p.width< -50)return;
 if(p.collision==='optional_one_way')return root.RustedPlatforms.ledge(ctx,images,x,p.top_y,p.width);
 root.RustedPlatforms.bays(ctx,images.obs_terrain,x,p.top_y,p.width,art.stormglass.terrainDeck,564,9,1191);
}
// Follow contact outwards. The visual countdown uses the exact glass timer.
function fracture(ctx,p,x,reduced){
 const falling=p.state==='falling',q=falling?1:Math.min(1,p.timer/.4);
 const y=p.top_y+p.drop,w=p.width;
 ctx.save();
 if(!falling){
  ctx.strokeStyle='#fff7d9';ctx.lineWidth=1.2;
  for(let k=0;k<7;k++){
    const progress=Math.min(1,Math.max(0,q*1.75-(k%4)*.24));
    ctx.beginPath();ctx.moveTo(x+w*.5,y+2);
    for(let i=1;i<=5;i++){
     const u=i/5*progress;
     ctx.lineTo(x+w*(.5+(k%2?-1:1)*u*(.32+.16*Math.cos(k)))+Math.sin(i*4+k)*2,y+2+u*(4+k*2.7)+Math.sin(i*5+k)*1.8);
    }
    ctx.stroke();
  }
 }else if(!reduced&&p.timer<.6){
  ctx.globalAlpha=Math.max(0,1-p.timer/.6);
  for(let i=0;i<14;i++){
    const t=p.timer,xx=x+w*(.04+.92*i/13)+Math.sin(i*9)*t*94;
    const yy=p.top_y+6+t*t*650-t*(15+Math.cos(i*13)*90);
    ctx.save();ctx.translate(xx,yy);ctx.rotate(i*7+t*(i-5)*2);
    ctx.fillStyle=i%3?'#bfecfbd6':'#fff7bce3';ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(4,-2);ctx.lineTo(1,6+i%4);ctx.closePath();ctx.fill();ctx.restore();
  }
 }
 ctx.restore();
}
function environment(ctx,s,images,art,W,reduced){
 const scale=Math.max((W+160)/1536,720/1024),sw=1536*scale,base=Math.max(-(sw-W),Math.min(0,W*.78-1221*scale)),shift=Math.min(120,s.camera*.025,Math.max(0,sw-W+base)),x=base-shift;
 ctx.fillStyle='#344859';ctx.fillRect(0,0,W,720);ctx.save();ctx.translate(x,0);ctx.scale(scale,scale);ctx.drawImage(images.obs_backplate,0,0,1536,1024);watchingEye(ctx,images,art,s.time,reduced,s.eyeOpening||0);ctx.restore();
 // One broad, soft storm reflection per cycle. Gameplay layers stay at full contrast.
 if(!reduced){
   const q=(s.time%10)/10,cx=W*(1.25-1.65*q);
   ctx.save();ctx.globalAlpha=.23*Math.pow(Math.sin(q*Math.PI),3);
   const reflection=ctx.createLinearGradient(cx-250,0,cx+230,184);
   reflection.addColorStop(0,'#abc9ff00');reflection.addColorStop(.5,'#d8eaff');reflection.addColorStop(1,'#b1d3ff00');
   ctx.fillStyle=reflection;ctx.fillRect(0,0,W,720);ctx.restore();
 }
 // Sink the distant arcade into mist so it cannot read as a rescue ledge.
 const veil=ctx.createLinearGradient(0,418,0,720);
 veil.addColorStop(0,"#7c8da400");veil.addColorStop(.64,"#63759475");veil.addColorStop(1,"#465778e0");
 ctx.fillStyle=veil;ctx.fillRect(0,418,W,302);
 for(const p of s.terrain)terrain(ctx,p,s.camera,images,art,W);
 const sheet=images.obs_glass;
 if(sheet)for(const p of s.collapsibles){const xx=p.x-s.camera;if(xx>W+90||xx+p.width< -90||p.state==='gone'||p.drop>650)continue;
  const k=p.state==='ready'?0:1,scale=p.width/512,shake=p.state==='cracking'&&!reduced?Math.sin(s.time*95)*1.5:0,y=p.top_y-art.stormglass.glassDeck*scale+p.drop;
  ctx.save();ctx.globalAlpha=p.state==='falling'?Math.max(0,1-p.timer/.85):1;ctx.drawImage(sheet,k*512,0,512,264,xx+shake,y,p.width,264*scale);ctx.restore();
  if(p.state!=='ready')fracture(ctx,p,xx+shake,reduced);
  if(p.state==='cracking'){ctx.fillStyle='#142d39aa';ctx.fillRect(xx,p.top_y+39,p.width,3);ctx.fillStyle='#f7cc8c';ctx.fillRect(xx,p.top_y+39,p.width*Math.max(0,1-p.timer/.4),3);}
 }
 if(!reduced){ctx.save();ctx.fillStyle='#f3dfba60';for(let i=0;i<15;i++){const xx=((i*137+s.time*9-s.camera*.18)%(W+50)+W+50)%(W+50);ctx.beginPath();ctx.ellipse(xx,80+(i*67)%510,1.3,.7,Math.sin(s.time+i),0,Math.PI*2);ctx.fill();}ctx.restore();}
}
root.RustedStormFX={environment,watchingEye,pose,fracture};
})(typeof window!=='undefined'?window:globalThis);
