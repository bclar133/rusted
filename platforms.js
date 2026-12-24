// Lay out integer numbers of complete illustrated bays. Register the walkable
// edge instead of the transparent bounds, keeping a single scale on both axes.
(function(root){
 'use strict';
 function bays(g,img,x,y,width,deck,nominal,left=0,right=img.width,foot=null){
  const count=Math.max(1,Math.round(width/nominal)),span=width/count;
  const scale=span/(right-left),top=y-deck*scale;
  for(let i=0;i<count;i++){
   const start=x+i*span-left*scale;
   if(foot)foot(start,top+img.height*scale,scale);
   g.drawImage(img,start,top,img.width*scale,img.height*scale);
  }
 }
 function ledge(g,images,x,y,width){
  const im=images.floating_platform;
  bays(g,im,x,y,width,12,width);
 }
 root.RustedPlatforms={bays,ledge};
})(typeof window!=='undefined'?window:globalThis);
