// Repack the approved Waking Yard source kit and its rendered rotor phases.
// Run from the project root with the source folder as argument. Requires sharp.
const fs=require("node:fs"),path=require("node:path"),sharp=require("sharp")
const source=process.argv[2]||"../yard-study"
const dest=name=>"dist/assets/dawn_"+name+".webp"
async function build(){
 for (const [name,width] of Object.entries({depot:1672,shroud:1254,greens:1536,decks:2172,step:1086,player:768,warden:768})){
   await sharp(path.join(source,'sources',name+'.png')).resize(width).webp({quality:name==='depot'?89:92,effort:5,smartSubsample:true}).toFile(dest(name))
 }
 // Keep the ten-blade repeat in chronological order. Playback direction is a runtime choice.
 // Only the area under the fixed aperture is visible. Leave a gutter to avoid texture bleed.
 for(let sheet=0;sheet<6;sheet++){
   const frames=[]
   for(let i=0;i<20;i++){
     const file=path.join(source,'wheels','f'+(sheet*20+i)+'.rgba')
     const input=await sharp(fs.readFileSync(file),{raw:{width:660,height:1100,channels:4}})
       .extract({left:104,top:20,width:534,height:1060}).resize(268,532,{fit:'fill'}).flatten({background:'#102625'}).png().toBuffer()
     frames.push({input,left:i%5*268,top:Math.floor(i/5)*532})
   }
   await sharp({create:{width:1340,height:2128,channels:3,background:'#102625'}})
     .composite(frames).webp({quality:82,effort:5}).toFile(dest('vanes'+sheet))
 }
}
build().catch(error=>{console.error(error);process.exitCode=1})
