(function(){
'use strict';
const $=id=>document.getElementById(id),canvas=$('canvas'),ctx=canvas.getContext('2d',{alpha:false});
const P=window.RustedProgression;
const A=window.MOSS_ASSETS,LEVEL=window.MOSS_LEVEL,images={};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
let W=1280,H=720,dpr=1,world=null,screen='loading',settingsReturn='menu',now=0,accumulator=0,lastTime=0,toastTime=0,helpUntil=0,particles=[],hudCache='',lastSaveTime=0,waterClock=0;
const keys={left:false,right:false,jump:false,interact:false},press={jump:false,interact:false};
let figures,yard;
const yardDiagnostics=new URLSearchParams(location.search).has('diagnostics');
const coarse=matchMedia('(pointer:coarse)').matches;
let prefs=read('moss-machine-settings-v1')||{audio:false,music:.3,effects:.45,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches};
let saved=read('moss-machine-yard-v1'),rootSaved=read('rusted-rootworks-v1'),floodSaved=read('rusted-flooded-v1'),skySaved=read('rusted-sky-v1'),arborSaved=read('rusted-arboretum-v1'),stormSaved=read('rusted-stormglass-v1'),magneticSaved=read('rusted-magnetic-v1'),quarrySaved=read('rusted-stonewake-v1');
let heartSaved=read('rusted-heart-v1');
let expressSaved=read('rusted-express-v1');
let unlockedQuarry=!!read('rusted-stonewake-unlocked')||!!magneticSaved?.completed||!!quarrySaved;
let unlockedMagnetic=!!read('rusted-magnetic-unlocked')||!!stormSaved?.completed||!!magneticSaved;
let unlockedStorm=!!read('rusted-stormglass-unlocked')||!!arborSaved?.completed||!!stormSaved;
let unlockedArbor=!!read('rusted-arboretum-unlocked')||!!skySaved?.completed||!!arborSaved;
let unlockedSky=!!read('rusted-sky-unlocked')||!!floodSaved?.completed||!!skySaved;
let unlockedFlood=!!read('rusted-flooded-unlocked')||!!rootSaved?.completed||!!floodSaved;
let unlockedRoot=!!read('rusted-rootworks-unlocked')||!!saved?.completed||!!rootSaved;
function read(key){try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}}
function write(key,data){try{localStorage.setItem(key,JSON.stringify(data));}catch{}}
function chapterSaves(){return [saved,rootSaved,floodSaved,skySaved,arborSaved,stormSaved,magneticSaved,quarrySaved,expressSaved,heartSaved];}
function chapterFlags(){return [true,unlockedRoot,unlockedFlood,unlockedSky,unlockedArbor,unlockedStorm,unlockedMagnetic,unlockedQuarry,!!quarrySaved?.completed||!!expressSaved,!!expressSaved?.completed||!!heartSaved];}
let progression=P.migrate(read('rusted-progression-v1')||{},chapterSaves());write('rusted-progression-v1',progression);
let selectedChapter=clamp(Number(read('rusted-last-chapter'))||1,1,10);
const memories=new Set(read('rusted-memories-v1')||[]);
function catalogue(ch,slot){
 const before=memories.size;
 for(const id of slot?.caches||[])memories.add(ch+'/'+id);
 if(before!==memories.size)write('rusted-memories-v1',[...memories]);
}
chapterSaves().forEach((slot,i)=>catalogue(i+1,slot));
const plates=P.levels.map(l=>[l.name,l.image]).concat([['The storm gate','assets/he_gate.webp'],['The forge','assets/he_forge.webp'],['First light','assets/he_sunrise.webp']]);
let page=0;
function showPlate(i){
 page=(i+plates.length)%plates.length;
 $('plateTitle').textContent=(page+1)+' / '+plates.length+'   ·   '+plates[page][0];
 $('plateImg').src=plates[page][1];$('plateImg').alt=plates[page][0];
}
$('gallery').onclick=()=>{if(memories.size>=20){showPlate(0);$('album').showModal();}};
$('closeAlbum').onclick=()=>$('album').close();
$('nextPlate').onclick=()=>showPlate(page+1);
$('prevPlate').onclick=()=>showPlate(page-1);
function gold(){return P.levels.every(l=>progression[l.id]?.stars===3)}
function starIcons(n){return [1,2,3].map(i=>`<span class="rating-star ${i<=n?'filled':''}" aria-hidden="true">★</span>`).join('');}
function rememberRating(ch,slot){progression=P.record(progression,ch,slot);write('rusted-progression-v1',progression);}
function selectRegion(ch){
 const l=P.levels[ch-1],status=P.state(ch,progression,chapterSaves(),chapterFlags());selectedChapter=ch;
 for(const b of document.querySelectorAll('.route-node'))b.setAttribute('aria-pressed',Number(b.dataset.chapter)===ch?'true':'false');
 $('selectedLevelName').textContent=`${ch}. ${l.name}`;
 $('selectedLevelBest').textContent=status.stars?`${status.stars}/3 stars · best ${P.clock(status.bestTime)}`:'Ready to explore';
 $('selectedCriteria').textContent=l.three?`3★ ≤ ${P.clock(l.three)}, no damage or deaths · 2★ ≤ ${P.clock(l.two)} · 1★ finish`:'This region is still in development.';
 $('playSelected').disabled=!status.playable;$('playSelected').textContent=status.stars?'Replay level':'Play level';
}
function renderRouteMap(){
 document.querySelector('.route-heading span').textContent=progression[10]?.stars?'THE CITY IS RESTORED':'THE CITY IS WAKING';
 const saves=chapterSaves(),flags=chapterFlags(),states=P.levels.map(l=>P.state(l.id,progression,saves,flags));
 let paths='';for(let i=0;i<9;i++){const a=P.levels[i],b=P.levels[i+1];let d;
  if(a.x===b.x)d=`M ${a.x} ${a.y} C ${a.x+70} ${a.y+25} ${b.x+70} ${b.y-25} ${b.x} ${b.y}`;
  else{const mid=(a.x+b.x)/2;d=`M ${a.x} ${a.y} C ${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;}
  paths+=`<path d="${d}" class="route-line ${states[i+1].playable?'earned-route':''}"/>`;
 }
 $('routePaths').innerHTML=paths;$('routeNodes').replaceChildren();
 for(const l of P.levels){const st=states[l.id-1],button=document.createElement('button');button.type='button';button.className='route-node'+(st.playable?' available':' locked')+(st.stars?' completed':'');button.dataset.chapter=l.id;button.style.left=l.x/630*100+'%';button.style.top=l.y/350*100+'%';button.disabled=!st.playable;
  const reason=!st.available?'In development':!st.earned?`Complete level ${l.id-1} to unlock`:'Unlocked';button.title=`${l.name} · ${reason}`;button.setAttribute('aria-label',`Level ${l.id}: ${l.name}. ${st.stars} of 3 stars. ${reason}.`);button.setAttribute('aria-pressed','false');
  button.innerHTML=`<span class="region-medallion">${l.image?`<img src="${l.image}" alt="">`:'<span class="uncharted-mark">?</span>'}<b>${l.id}</b>${!st.playable?'<i aria-hidden="true">◆</i>':''}</span><span class="region-name">${l.short}</span><span class="region-stars">${starIcons(st.stars)}</span>`;
  button.onclick=()=>selectRegion(l.id);$('routeNodes').append(button);
 }
 $('mapStarTotal').textContent=Object.values(progression).reduce((n,r)=>n+(r.stars||0),0)+' / 30 ★';
 if(!states[selectedChapter-1]?.playable)selectedChapter=1;selectRegion(selectedChapter);
}
$('playSelected').onclick=()=>{if(P.state(selectedChapter,progression,chapterSaves(),chapterFlags()).playable)startGame(false,selectedChapter);};
function storeGame(){if(!world)return;const ch=world.plan.chapter||1,slot=world.snapshot();
 catalogue(ch,slot);
 if(ch===10){heartSaved=slot;write('rusted-heart-v1',slot);}else if(ch===9){expressSaved=slot;write('rusted-express-v1',slot);}else if(ch===8){quarrySaved=slot;unlockedQuarry=true;write('rusted-stonewake-v1',slot);}else if(ch===7){magneticSaved=slot;unlockedMagnetic=true;write('rusted-magnetic-v1',slot);}else if(ch===6){stormSaved=slot;unlockedStorm=true;write('rusted-stormglass-v1',slot);}else if(ch===5){arborSaved=slot;unlockedArbor=true;write('rusted-arboretum-v1',slot);}else if(ch===4){skySaved=slot;unlockedSky=true;write('rusted-sky-v1',slot);}else if(ch===3){floodSaved=slot;unlockedFlood=true;write('rusted-flooded-v1',slot);}else if(ch===2){rootSaved=slot;unlockedRoot=true;write('rusted-rootworks-v1',slot);}else{saved=slot;write('moss-machine-yard-v1',slot);}
 if(world.completed)rememberRating(ch,slot);write('rusted-last-chapter',ch);if(world.completed&&ch===1){unlockedRoot=true;write('rusted-rootworks-unlocked',true);}if(world.completed&&ch===2){unlockedFlood=true;write('rusted-flooded-unlocked',true);}if(world.completed&&ch===3){unlockedSky=true;write('rusted-sky-unlocked',true);}if(world.completed&&ch===7){unlockedQuarry=true;write('rusted-stonewake-unlocked',true);}if(world.completed&&ch===6){unlockedMagnetic=true;write('rusted-magnetic-unlocked',true);}if(world.completed&&ch===5){unlockedStorm=true;write('rusted-stormglass-unlocked',true);}if(world.completed&&ch===4){unlockedArbor=true;write('rusted-arboretum-unlocked',true);}
}

class Soundscape{
 constructor(){this.lastServo=-1;this.context=null;this.master=null;this.musicGain=null;this.effectsGain=null;this.nextNote=0;this.note=0;this.waterSource=null;this.waterGain=null;this.lastDrip=-1;}
 unlock(){
  try{
   if(!this.context){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;this.context=new AC();this.master=this.context.createGain();this.master.connect(this.context.destination);this.musicGain=this.context.createGain();this.musicGain.connect(this.master);this.effectsGain=this.context.createGain();this.effectsGain.connect(this.master);this.nextNote=this.context.currentTime+.15;}
   if(this.context.state==='suspended')this.context.resume();this.update();
  }catch{}
 }
 update(){if(!this.context)return;const t=this.context.currentTime;this.master.gain.setTargetAtTime(prefs.audio?1:0,t,.08);this.musicGain.gain.setTargetAtTime(prefs.music,t,.1);this.effectsGain.gain.setTargetAtTime(prefs.effects,t,.1);}
 tone(freq,duration=.15,volume=.04,type='sine',end=null,music=false,when=0){
  if(!this.context||!prefs.audio)return;const t=this.context.currentTime+when,o=this.context.createOscillator(),g=this.context.createGain();o.type=type;o.frequency.setValueAtTime(freq,t);if(end)o.frequency.exponentialRampToValueAtTime(end,t+duration);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(volume,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(music?this.musicGain:this.effectsGain);o.start(t);o.stop(t+duration+.04);
 }
 noise(duration=.08,volume=.025,cutoff=800){
  if(!this.context||!prefs.audio)return;const c=this.context,n=Math.round(c.sampleRate*duration),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n)**2;
  const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=cutoff;g.gain.value=volume;s.connect(f);f.connect(g);g.connect(this.effectsGain);s.start();
 }
 waterAmbience(){
  if(!this.context)return;const c=this.context,active=[3,4,5].includes(world?.plan.chapter)&&screen==='play'&&prefs.audio;
  const strength=active?(world.plan.chapter>=4?.28:Math.max(0,1-world.player.x/1900)):0;
  if(strength>0&&!this.waterSource){const buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate),data=buffer.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(.7+.3*Math.sin(i/c.sampleRate*2));
   const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();src.buffer=buffer;src.loop=true;filter.type='lowpass';filter.frequency.value=1150;gain.gain.value=0;src.connect(filter);filter.connect(gain);gain.connect(this.effectsGain);src.start();this.waterSource=src;this.waterGain=gain;}
  if(this.waterGain)this.waterGain.gain.setTargetAtTime(strength*.036,c.currentTime,.3);
  if(active){const beat=Math.floor(world.time*.75);if(beat!==this.lastDrip){this.lastDrip=beat;if((world.plan.drips||[]).some(d=>Math.abs(d.x-world.player.x)<450)){this.tone(780,.07,.006,'sine',420);this.noise(.035,.004,1600);}}}
 }
 bridgeCreak(duration=.65){
  if(!this.context||!prefs.audio)return;
  const c=this.context,t=c.currentTime,o=c.createOscillator(),filter=c.createBiquadFilter(),g=c.createGain();
  o.type='triangle';o.frequency.setValueAtTime(112,t);o.frequency.linearRampToValueAtTime(76,t+duration*.35);o.frequency.linearRampToValueAtTime(102,t+duration*.58);o.frequency.exponentialRampToValueAtTime(58,t+duration);
  filter.type='lowpass';filter.frequency.value=620;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.018,t+.07);g.gain.linearRampToValueAtTime(.008,t+duration*.45);g.gain.linearRampToValueAtTime(.015,t+duration*.65);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  o.connect(filter);filter.connect(g);g.connect(this.effectsGain);o.start(t);o.stop(t+duration+.02);
  const n=Math.ceil(c.sampleRate*duration),buffer=c.createBuffer(1,n,c.sampleRate),a=buffer.getChannelData(0);
  for(let i=0;i<n;i++){const f=i/n,texture=.4+.6*Math.sin(f*41)**2;a[i]=(Math.random()*2-1)*texture*Math.sin(Math.PI*f)*.022;}
  const friction=c.createBufferSource(),band=c.createBiquadFilter();friction.buffer=buffer;band.type='bandpass';band.frequency.setValueAtTime(1050,t);band.frequency.exponentialRampToValueAtTime(440,t+duration);band.Q.value=3;friction.connect(band);band.connect(this.effectsGain);friction.start(t);
 }
 event(type,kind){
  if(type==='bridgeMove')this.bridgeCreak();
  else if(type==='waterPump'){this.noise(.65,.018,420);this.tone(84,.65,.018,'sine',116);}
  else if(type==='mothWing')this.noise(.09,.008,1600);
  else if(type==='haulerFoot'){this.noise(.12,.025,240);this.tone(68,.12,.018,'sine');}
  else if(type==='jump')this.tone(165,.17,.025,'sine',320);
  else if(type==='foot')this.noise(.045,.025,700);
  else if(type==='land')this.noise(.09,.035,450);
  else if(type==='seed'||type==='cache'){this.tone(660,.25,.045);this.tone(880,.35,.025,'sine',null,false,.09);}
  else if(type==='checkpoint'){this.tone(330,.4,.035);this.tone(495,.6,.025,'sine',null,false,.14);}
  else if(type==='restore'||type==='complete'){[220,330,440,660].forEach((n,i)=>this.tone(n,1.2,.035,'sine',null,false,i*.12));}
  else if(type==='hurt'){this.tone(140,.2,.035,'triangle',80);this.noise(.07,.03,1200);}
  else if(type==='shutdown')this.tone(220,.7,.035,'sine',55);
  else if(type==='respawn')this.tone(140,.5,.025,'sine',300);
  else if(type==='enemyDefeat'&&kind==='lens'){this.noise(.22,.025,650);this.tone(180,.25,.014,'triangle',65);}
  else if(type==='enemyDefeat'&&kind==='storm'){this.noise(.15,.012,1700);this.tone(480,.4,.018,'sine',85);}
  else if(type==='enemyDefeat'){if(kind==='warden'){this.noise(.25,.04,500);this.tone(180,.3,.025,'triangle',55);}else if(kind==='crawler'){this.noise(.15,.035,1300);this.tone(220,.12,.02,'square',90);}else this.tone(620,.48,.03,'sine',80);}
  else if(type==='enemyAlert'){if(kind==='warden')this.tone(195,.12,.025,'triangle');else if(kind==='crawler')this.noise(.07,.02,1600);else this.tone(460,.15,.018,'sine',530);}
  else if(type==='enemyAttack'){if(kind==='keeper'){this.noise(.18,.025,750);this.tone(140,.18,.018,'triangle',250);}else if(kind==='moth')this.tone(680,.5,.025,'sine',260);else if(kind==='hauler'){this.noise(.3,.045,340);this.tone(80,.3,.03,'triangle',45);}else if(kind==='drone')this.tone(400,.2,.025,'sine',180);else this.noise(.1,.025,1000);}
 }
 tick(){if(world?.plan.chapter===9&&screen==='play'&&!world.rescue){
   const beat=Math.floor(world.time*3.5);
   if(beat!==this.lastRail){this.lastRail=beat;this.noise(.075,.003,540);this.tone(beat%2?95:72,.14,.005,'triangle',59);}
   const pass=Math.floor(world.time/13);
   if(pass!==this.lastPass){this.lastPass=pass;this.tone(132,2.2,.009,'sine',88);this.tone(197,2.8,.006,'sine',130);}
  }if(world?.plan.chapter===8&&screen==='play'){const n=Math.floor(world.time/8);if(n!==this.lastQuarry){this.lastQuarry=n;this.tone(69,.9,.004,'triangle',75);this.noise(.35,.003,390);}}if(world?.plan.chapter===7&&screen==='play'){const n=Math.floor(world.time/7);if(n!==this.lastCathedral){this.lastCathedral=n;this.tone(83,.6,.004,'triangle',76);this.noise(.22,.003,440);}}if(world?.plan.chapter===6&&screen==='play'){const n=Math.floor(world.time/6);if(n!==this.lastServo){this.lastServo=n;this.tone(74,.7,.005,'triangle',81);}}this.waterAmbience();if(!this.context||!prefs.audio||screen==='pause'||screen==='settings')return;if(screen==='play'&&world?.plan.chapter===10)return HeartFX.score(this,world);const t=this.context.currentTime;if(t>this.nextNote){const notes=[146.83,220,293.66,174.61,261.63,220,164.81,196];this.tone(notes[this.note++%notes.length],3.1,.014,'sine',null,true);if(this.note%4===0)this.tone(73.42,4,.01,'sine',null,true);this.nextNote=t+(world?.plan.chapter===9&&world.escape ? .68 : 1.8);}}
}
const audio=new Soundscape();
function resize(){W=Math.round(innerWidth/innerHeight*720);W=clamp(W,320,2300);dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';if(world)world.viewportWidth=world.plan.chapter===10?1280:W;}
addEventListener('resize',resize);resize();
function showScreen(next){
 if(next==='play')yard?.releaseMenu();
 screen=next;for(const [id,state]of[['loading','loading'],['menu','menu'],['pauseMenu','pause'],['settings','settings'],['complete','complete']])$(id).classList.toggle('hidden',next!==state);
 const gameVisible=['play','pause','settings','complete'].includes(next)&&world;
 $('hud').classList.toggle('hidden',!gameVisible);$('objective').classList.toggle('hidden',next!=='play');$('touch').classList.toggle('hidden',!coarse||next!=='play');$('help').classList.toggle('hidden',next!=='play'||now>helpUntil||coarse);$('prompt').classList.add('hidden');
 $('runRating').classList.toggle('hidden',next!=='play');
 $('cornerLabel').classList.toggle('hidden',next!=='menu');
 if(next!=='play'){resetKeys();$('toast').classList.remove('visible');}
 if(next==='menu'){$('continue').classList.toggle('hidden',!chapterSaves().some(Boolean));$('newGame').textContent=progression[1]?.stars?'Replay level 1':'Begin journey';$('newGame').classList.toggle('primary',!saved);$('newGame').classList.toggle('quiet',!!saved);renderRouteMap();}
 if(next==='pause')document.querySelector('#pauseMenu h2').textContent=world?.plan.chapter===10?'A moment between heartbeats.':world?.plan.chapter===9?'Hold the train.':world?.plan.chapter===8?'Let the mountain breathe.':world?.plan.chapter===7?'Let the lifts keep turning.':world?.plan.chapter===6?'Let the Eye watch the clouds.':world?.plan.chapter===5?'Let the clock keep time.':world?.plan.chapter===4?'Let the gardens sway.':world?.plan.chapter===3?'Let the waters settle.':world?.plan.chapter===2?'The roots can wait.':'The yard can wait.';
 if(next==='play')canvas.focus({preventScroll:true});
}
function resetKeys(){for(const key in keys)keys[key]=false;press.jump=false;press.interact=false;}
function startGame(resume=false,chapter=null){
 const ch=chapter||(resume?(read('rusted-last-chapter')||1):1);
 world=ch===10?new HeartWorld(resume&&!heartSaved?.completed?heartSaved:null):ch===9?new ExpressWorld(resume?expressSaved:null):ch===8?new QuarryWorld(resume?quarrySaved:null):ch===7?new MagneticWorld(resume?magneticSaved:null):ch===6?new StormWorld(resume?stormSaved:null):ch===5?new ArborWorld(resume?arborSaved:null):ch===4?new SkyWorld(resume?skySaved:null):ch===3?new FloodWorld(resume?floodSaved:null):ch===2?new RootWorld(resume?rootSaved:null):new MossWorld(LEVEL,resume?saved:null);
 world.viewportWidth=ch===10?1280:W;world.camera=clamp(world.player.x-world.viewportWidth*.4,0,world.plan.world.width-world.viewportWidth);world.player.golden=gold();hudCache='';particles=[];lastSaveTime=world.time;helpUntil=now+14;audio.unlock();
 document.querySelector('.hud-title span').textContent=['CHAPTER ONE','CHAPTER TWO','CHAPTER THREE','CHAPTER FOUR','CHAPTER FIVE · 5 / 10','CHAPTER SIX · 6 / 10','CHAPTER SEVEN · 7 / 10','CHAPTER EIGHT · 8 / 10','CHAPTER NINE · 9 / 10','CHAPTER TEN · 10 / 10'][ch-1];document.querySelector('.hud-title strong').textContent=['The Waking Yard','Rootworks','The Flooded Exchange','Sky Gardens','Clockwork Arboretum','Stormglass Observatory','Magnetic Cathedral','Stonewake Quarry','The Leviathan Express','The Heart Engine'][ch-1];showScreen('play');storeGame();
 toast(resume?'Welcome back, little machine.':ch===10?'Jump from the Leviathan. Follow the light through the gate.':ch===9?'Land on the brass springs and steer right. Jump off striped cars before they drop.':ch===8?'Loose pebbles warn of rockfall. Jump clear quickly; the first crossing has a recovery ledge below.':ch===7?'Step onto the chevron springs to bounce. Steer in the air; the first spring has a recovery ledge below.':ch===6?'Glass falls after 0.4 seconds. Jump quickly. It only returns after death.':ch===5?'Start each machine at its own switch. Look up for rare shields.':ch===4?'Look up for rare shield blooms before the toughest enemies. Amber seeds power the gardens.':ch===3?'Mind the wider gaps. Pump water to raise the guided floats.':ch===2?'The bridge is raised. Find its switch and lower it to cross.':'Find three power seeds. Bring the old crossing back to life.',6);
}

function pause(){if(screen!=='play')return;storeGame();$('pauseStats').textContent=`${world.seeds.size}/3 seeds · ${world.caches.size}/2 memories · checkpoint ${world.checkpoint}/3 · ${formatTime(world.time)}`;showScreen('pause');$('resume').focus();}
function settings(){
 $('gallery').disabled=memories.size<20;
 $('gallery').textContent=memories.size>=20?'Open the city art gallery':'Art gallery   ·   '+memories.size+' / 20 memories';
settingsReturn=screen;showScreen('settings');$('audioEnabled').checked=prefs.audio;$('musicVolume').value=prefs.music*100;$('effectsVolume').value=prefs.effects*100;$('reducedMotion').checked=prefs.reduced;$('closeSettings').focus();}
function toast(text,duration=3.6){$('toast').textContent=text;toastTime=now+duration;$('toast').classList.add('visible');}
function updateSound(){audio.update();$('soundSlash').classList.toggle('hidden',prefs.audio);$('sound').setAttribute('aria-label',prefs.audio?'Mute sound':'Turn sound on');write('moss-machine-settings-v1',prefs);}
$('nextLevel').onclick=()=>{if(world.plan.chapter!==10)startGame(false,(world.plan.chapter||1)+1)};$('newGame').onclick=()=>startGame(false,1);$('continue').onclick=()=>startGame(true);
$('pause').onclick=pause;$('resume').onclick=()=>showScreen('play');$('menuSettings').onclick=settings;$('pauseSettings').onclick=settings;
$('restartCheckpoint').onclick=()=>{world.spawn();showScreen('play');};
$('backMenu').onclick=()=>{storeGame();showScreen('menu');};$('completeMenu').onclick=()=>showScreen('menu');$('exploreAgain').onclick=()=>startGame(false,world?.plan.chapter||1);
$('closeSettings').onclick=()=>{showScreen(settingsReturn==='play'?'pause':settingsReturn);updateSound();};
$('audioEnabled').onchange=e=>{prefs.audio=e.target.checked;audio.unlock();updateSound();};
$('musicVolume').oninput=e=>{prefs.music=e.target.value/100;updateSound();};$('effectsVolume').oninput=e=>{prefs.effects=e.target.value/100;updateSound();};
$('reducedMotion').onchange=e=>{prefs.reduced=e.target.checked;updateSound();};
$('sound').onclick=()=>{prefs.audio=!prefs.audio;audio.unlock();updateSound();toast(prefs.audio?'Sound on':'Sound off',1.5);};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('game').requestFullscreen();}catch{toast('Fullscreen is unavailable here. The game still fills this window.');}};
const mapKey={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',KeyW:'jump',Space:'jump',KeyE:'interact',Enter:'interact'};
addEventListener('keydown',e=>{
 if($('album').open)return;
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(e.repeat)return;if(screen==='play')pause();else if(screen==='pause')showScreen('play');else if(screen==='settings')$('closeSettings').click();return;}
 if(screen!=='play')return;
 if(e.code==='KeyR'&&!e.repeat&&!world.outro){e.preventDefault();world.spawn();return;}
 const key=mapKey[e.code];if(key){e.preventDefault();if(!keys[key]&&!e.repeat){if(key==='jump')press.jump=true;if(key==='interact')press.interact=true;}keys[key]=true;}
});
addEventListener('keyup',e=>{const key=mapKey[e.code];if(key){if(screen==='play')e.preventDefault();keys[key]=false;}});
addEventListener('blur',()=>{resetKeys();if(screen==='play')pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&screen==='play')pause();});
canvas.addEventListener('pointerdown',()=>{if(screen==='play')canvas.focus({preventScroll:true});});
for(const button of document.querySelectorAll('[data-key]')){
 const key=button.dataset.key;
 button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);if(key==='jump')press.jump=true;if(key==='interact')press.interact=true;keys[key]=true;});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>{keys[key]=false;});
}
function burst(x,y,color='#ead19a',count=12){if(prefs.reduced)return;for(let i=0;i<count;i++)particles.push({x,y,vx:(Math.random()-.5)*100,vy:-40-Math.random()*80,life:1,max:1,color});}
function processEvents(){
 for(const e of world.events.splice(0)){
  audio.event(e.type,e.kind);if(world.plan.chapter===10)HeartFX.sound(audio,e.type);
  if(e.type==='save')storeGame();
  else if(e.type==='seed'){burst(e.x,e.y);toast(e.count===3?(world.plan.chapter===10?'Three seeds recovered. Connect them at the brass altar.':world.plan.chapter===9?'Three seeds recovered. Sound the whistle at the signal.':world.plan.chapter===8?'All three seeds found. Light the beacon below the stairs to reveal the Cairnkeeper.':world.plan.chapter===7?'All three seeds found. Restore the magnetic core.':world.plan.chapter===6?'All three seeds found. Power and align the Watching Eye.':world.plan.chapter===5?'All three seeds found. Synchronise the botanical clock.':world.plan.chapter===4?'All three seeds found. Restore the garden irrigation.':world.plan.chapter===3?'All three seeds found. Restore the exchange sluice.':world.plan.chapter===2?'All three seeds found. Restore the root pump.':'All three seeds found. Find the power socket.'):`Power seed recovered · ${e.count}/3`,2.8);}
  else if(e.type==='checkpoint'){burst(world.player.x,world.player.y-35,'#8cebdc');toast('Checkpoint lit. Your progress is safe.',2.7);}
  else if(e.type==='shieldBloom'){audio.tone(620,.4,.025,'sine',1040);burst(world.player.x,world.player.y-32,'#b9f7ed');toast('Shield bloom · protected for 6 seconds or one hit',3);}
  else if(e.type==='shieldBreak'){audio.tone(920,.25,.025,'sine',340);burst(world.player.x,world.player.y-32,'#b9f7ed');toast('Shield absorbed the hit',2);}
  else if(e.type==='machineStart'){audio.event('restore');toast(e.name+' powered',2.5);}
  else if(e.type==='glassCrack'){if(Math.abs(e.x-world.player.x)<W*.6){audio.noise(.09,.013,2600);audio.tone(960,.08,.007,'sine',650);}}
  else if(e.type==='glassDrop'){if(Math.abs(e.x-world.player.x)<W*.6){audio.noise(.2,.016,1400);audio.tone(210,.15,.009,'triangle',90);}}
  else if(e.type==='rockWarning'){if(Math.abs(e.x-world.player.x)<W*.6){audio.noise(.12,.009,1450);audio.tone(170,.18,.008,'triangle',110);}}
  else if(e.type==='boulderFall'){if(Math.abs(e.x-world.player.x)<W*.6)audio.noise(.16,.011,900);}
  else if(e.type==='rockImpact'){if(Math.abs(e.x-world.player.x)<W*.6){audio.noise(.25,.026,650);audio.tone(85,.25,.018,'sine',46);burst(e.x,e.y,'#bba47c',8);}}
  else if(e.type==='whistle'){audio.tone(370,1.8,.032,'sine',390);audio.tone(554,1.7,.014,'triangle',580);toast('The line is breaking up! Run right.',2.5);}
  else if(e.type==='safe'){audio.tone(138,2,.035,'sine',220);audio.tone(208,2,.012,'sine',330);toast('The gardens were waiting for you.',2);}
  else if(e.type==='uncouple'){audio.noise(.17,.018,770);audio.tone(102,.15,.02,'triangle',54);burst(e.x,e.y,'#ff9033',8);}
  else if(e.type==='hiss')audio.noise(.48,.013,2100);
  else if(e.type==='quarryRestore'){audio.event('restore');toast('The beacon reveals the Cairnkeeper! Climb the stone stairs and speak to him.',5);}
  else if(e.type==='keeperBlessing'){audio.tone(330,.8,.015,'sine',440);toast('“Stone yields to patient feet. You may pass, little machine.”',6);}
  else if(e.type==='keeperStamp'){audio.noise(.09,.012,500);audio.bridgeCreak(1.1);}
  else if(e.type==='springCompress'){audio.noise(.09,.008,700);audio.tone(115,.12,.009,'triangle',85);}
  else if(e.type==='springLaunch'){audio.noise(.12,.012,1300);audio.tone(140,.23,.018,'triangle',440);}
  else if(e.type==='magLiftPower'){audio.bridgeCreak(.8);toast('Freight lift powered. Board it and ride to the upper landing.',4);}
  else if(e.type==='magnetRestore'){audio.event('restore');toast('The magnetic core is awake. The onward passage is open.',5);}
  else if(e.type==='eyeRestore'){audio.event('restore');audio.bridgeCreak(1.2);toast('The Watching Eye is awake. Open the onward passage.',5);}
  else if(e.type==='clockRestore'){audio.event('restore');toast('The botanical clock is synchronised. The onward passage is open.',5);}
  else if(e.type==='gardenRestore'){audio.event('restore');toast('The gardens are awake. The Heart Engine passage is open.',5);}
  else if(e.type==='route')toast(e.text,4);
  else if(e.type==='waterPump'){toast(e.raised?'Filling basin. The guided float is rising.':'Draining basin. The lower service ledge will reappear.',4);}
  else if(e.type==='sluice'){audio.event('restore');toast('The exchange sluice is restored. The canopy passage is open.',5);}
  else if(e.type==='pump'){audio.event('restore');toast('The root pump is awake. The exchange passage is open.',5);}
  else if(e.type==='restore'){burst(2590,525,'#f6d08b',24);toast('The crossing is awake. Ride the platform to the far bank.',5);}
  else if(e.type==='cache'){burst(world.player.x,world.player.y-40,'#d8b0f5');toast(world.plan.chapter===10?(e.id==='CACHE A'?'“We gave the Gardener one order. Let nothing touch the Heart.”':'“The blue discs still carry a charge. Even its armour must open to let it through.”'):world.plan.chapter===9?(e.id==='CACHE A'?'“The bridge ends in open sky. Something still answers the whistle.”':'“Our gardens survived the winter on the back of the great machine.”'):world.plan.chapter===8?(e.id==='CACHE A'?'Memory recovered: “The Colossus carved shelter, long before it carved roads.”':'Memory recovered: “The old keeper waited above the quarry, even after the last train left.”'):world.plan.chapter===7?(e.id==='CACHE A'?'Memory recovered: “The lifts carried us home when the streets fell silent.”':'Memory recovered: “We left the old machines sleeping, in case the city needed them again.”'):world.plan.chapter===6?(e.id==='CACHE A'?'Memory recovered: “We watched the stars so the city could find its way.”':'Memory recovered: “The Eye still knows the roads beyond the storm.”'):world.plan.chapter===5?(e.id==='CACHE A'?'Memory recovered: “The gardens kept their own time, even after we left.”':'Memory recovered: “Beyond the glass, five more districts wait to wake.”'):world.plan.chapter===4?(e.id==='CACHE A'?'Memory recovered: “The Garden Keeper carried seedlings above the smoke.”':'Memory recovered: “The Heart Engine was built to nurture the city, not consume it.”'):world.plan.chapter===3?(e.id==='CACHE A'?'Memory recovered: “We kept the exchange running until the last train left.”':'Memory recovered: “Above the station, the glass gardens are still growing.”'):world.plan.chapter===2?(e.id==='CACHE A'?'Memory recovered: “Roots held the city together after the power failed.”':'Memory recovered: “The pumps still lead to the exchange below.”'):e.id==='CACHE A'?'Memory recovered: “We built these machines to help things grow.”':'Memory recovered: “If the yard wakes, follow the roots below.”',6);}
  else if(e.type==='notice')toast(e.text);
  else if(e.type==='shutdown')toast(e.reason==='collapse'?'The track gave way. Sound the whistle to try again.':e.reason==='boulder'?'Caught by rockfall. Rebooting at your checkpoint…':e.reason==='fall'?'A little detour. Rebooting at your checkpoint…':'Energy depleted. Rebooting…',2.1);
  else if(e.type==='enemyDefeat'||e.type==='enemyHit')burst(e.x,e.y-22,'#ffcb79',e.type==='enemyHit'?5:16);
  else if(e.type==='land'&&!world.plan.chapter)burst(world.player.x,world.player.y-2,'#d6bc7d',6);
  else if(e.type==='complete'){
   const ch=world.plan.chapter||1,run=world.snapshot(),rating=P.rate(ch,run),previous=progression[ch]?.stars||0;rememberRating(ch,run);
   $('completionRating').innerHTML=`<div class="completion-stars" aria-label="${rating} of 3 stars">${starIcons(rating)}</div><strong>${rating}/3 stars${rating>previous?' · New best!':''}</strong><span>${P.clock(run.time,true)} · ${run.ratingEligible===false?'Earlier damage unknown':run.damageTaken+' damage'} · ${run.deaths} deaths · Best: ${progression[ch].stars}/3</span><small>3★ ≤ ${P.clock(P.levels[ch-1].three)}, no damage or deaths · 2★ ≤ ${P.clock(P.levels[ch-1].two)} · 1★ finish</small>`;
   document.querySelector('#complete .eyebrow').textContent=['CHAPTER ONE RESTORED','CHAPTER TWO RESTORED','CHAPTER THREE RESTORED','CHAPTER FOUR RESTORED','CHAPTER FIVE RESTORED · 5 / 10','CHAPTER SIX RESTORED · 6 / 10','CHAPTER SEVEN RESTORED · 7 / 10','CHAPTER EIGHT RESTORED · 8 / 10','CHAPTER NINE RESTORED · 9 / 10','CHAPTER TEN RESTORED · 10 / 10'][ch-1];
   document.querySelector('#complete h2').textContent=['The yard is awake.','The roots are breathing.','The exchange flows again.','The gardens reach for the light.','The arboretum keeps time again.','The Eye sees beyond the storm.','The cathedral hums again.','The mountain grants passage.','The Leviathan answers.','The city is awake.'][ch-1];
   document.querySelector('#complete p').innerHTML=['Light returns to the old machinery.<br>Follow the roots into the city below.','The old pump turns again.<br>Beyond the sluice lies the Flooded Exchange.','The station pumps turn steadily.<br>High above, the Sky Gardens await.','Water returns to the hanging gardens.<br>Beyond the glass, the Clockwork Arboretum awaits.','The botanical clock turns steadily.<br>Beyond the canopy, Stormglass Observatory awaits.','The telescope finds the stars again.<br>Beyond the storm, the Magnetic Cathedral awaits.','The magnetic core holds steady.<br>Beyond the cathedral, Stonewake Quarry awaits.','The Cairnkeeper opens the mountain passage.<br>The Leviathan Express is waiting.','The gardens rise above the storm.<br>One last journey remains.','The Last Gardener opens its hand.<br>For the first time in years, it can rest.'][ch-1];
   $('nextLevel').classList.toggle('hidden',ch===10);$('nextLevel').textContent=ch===9?'Enter the Heart Engine':ch===8?'Board the Leviathan Express':ch===7?'Enter Stonewake Quarry':ch===6?'Enter Magnetic Cathedral':ch===5?'Enter Stormglass Observatory':ch===4?'Enter Clockwork Arboretum':ch===3?'Enter Sky Gardens':ch===1?'Enter Rootworks':'Enter the Flooded Exchange';$('exploreAgain').textContent='Replay this chapter';
   document.querySelector('.next-chapter').innerHTML=ch===10?'RUSTED <strong>All ten chapters restored</strong><span>'+(gold()?'Golden casing unlocked':'30 stars unlock the golden casing')+'</span>':ch===9?'NEXT CHAPTER <strong>The Heart Engine</strong><span>Enter the storm gate</span>':ch===8?'NEXT CHAPTER <strong>The Leviathan Express</strong><span>Ready to board</span>':ch===7?'NEXT CHAPTER <strong>Stonewake Quarry</strong><span>Ready to explore</span>':ch===6?'NEXT CHAPTER <strong>Magnetic Cathedral</strong><span>Ready to explore</span>':ch===5?'NEXT CHAPTER <strong>Stormglass Observatory</strong><span>Ready to explore</span>':ch===4?'NEXT CHAPTER <strong>Clockwork Arboretum</strong><span>Ready to explore</span>':ch===3?'NEXT CHAPTER <strong>Sky Gardens</strong><span>Ready to explore</span>':ch===2?'NEXT CHAPTER <strong>The Flooded Exchange</strong><span>Ready to explore</span>':'NEXT CHAPTER <strong>Rootworks</strong><span>Ready to explore</span>';
   $('completionStats').innerHTML=`<div><strong>${world.seeds.size} / 3</strong>Power seeds</div><div><strong>${world.caches.size} / 2</strong>Memories</div><div><strong>${formatTime(world.time)}</strong>Time</div>`;burst(world.player.x,world.player.y-50,'#e5e9b4',30);showScreen('complete');
  }
 }
}
function formatTime(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');}
function drawSprite(actor,action,index,x,foot,height,face=1,alpha=1){
 const name=actor+'_'+action,desc=A.sprites[name]||A.sprites[actor+'_walk'];if(!desc)return;
 const img=images[desc.image];if(!img)return;index=clamp(Math.floor(index),0,desc.count-1);const scale=height/desc.referenceHeight;
 ctx.save();ctx.translate(x,foot);ctx.scale(face*scale,scale);ctx.globalAlpha=alpha;
 ctx.drawImage(img,(index%desc.cols)*256,Math.floor(index/desc.cols)*320,256,320,-128,-300,256,320);ctx.restore();
}
function prop(name,x,y,height,alpha=1){const img=images[name];if(!img)return;const w=height*img.width/img.height;ctx.save();ctx.globalAlpha=alpha;ctx.drawImage(img,x-w/2,y-height,w,height);ctx.restore();}
// Item classes share neither their silhouette nor their colour. Keep fixed beacons anchored.
function checkpointArt(x,y,active){
 ctx.save();if(!active)ctx.filter='saturate(.25) brightness(.64)';
 prop('checkpoint_beacon',x,y,88);ctx.restore();
 if(active){rootLamp(x,y-65,'#8cebdc',3);ctx.save();ctx.strokeStyle='#8cebdcaa';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(x,y-2,23,4,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
}
function memoryArt(x,y){
 const bob=prefs.reduced?0:Math.sin(world.time*1.5+x)*2;
 prop('memory_capsule',x,y-9+bob,32);
}
function layer(name,offset,scale=1){const img=images[name];if(!img)return;const ih=720*scale,iw=img.width/img.height*ih;let start=-((offset%iw)+iw)%iw;for(let x=start-iw;x<W+iw;x+=iw){const n=Math.round((x-start)/iw);ctx.save();if(n%2){ctx.translate(x+iw,0);ctx.scale(-1,1);ctx.drawImage(img,0,0,iw,ih);}else ctx.drawImage(img,x,0,iw,ih);ctx.restore();}}
function yardRail(s,cam){
 const pl=s.platform,x=pl.x-cam;
 if(cam>3360||cam+W<2720)return;
 ctx.save();
 const track=images.rail;
 ctx.drawImage(track,2770-cam,342,530,track.height/track.width*530);
 for(const end of [x+18,x+162]){
   ctx.lineWidth=3;ctx.strokeStyle='#40392d';ctx.beginPath();ctx.moveTo(end,386);ctx.lineTo(end,487);ctx.stroke();
   ctx.lineWidth=1;ctx.strokeStyle='#d2ad70';ctx.stroke();
   if(s.powered)rootLamp(end,389,'#ffc973',3);
 }
 const deck=images.moving_platform;
 ctx.globalAlpha=s.powered?1:.53;
 ctx.drawImage(deck,x,pl.y-42*pl.width/deck.width,pl.width,deck.height*pl.width/deck.width);
 ctx.restore();
}
function actorShadow(s,cam){
 const p=s.player;
 let y=Infinity;
 for(const o of s.terrain){
   if(p.x>=o.x&&p.x<=o.x+o.width&&o.top_y>=p.y-1)y=Math.min(y,o.top_y);
 }
 if(p.on==='rail01'||p.grounded)y=p.y;
 if(Number.isFinite(y))RustedYardFX.foot(ctx,p.x-cam,y,20,Math.exp(-Math.max(0,y-p.y)/80));
}
function renderRootworks(){
 const s=world,cam=s.camera,p=s.player;
 ctx.fillStyle='#143b35';ctx.fillRect(0,0,W,720);layer('rw_background',cam*.16);
 // Steam drifts behind the canopy. The water tower passes behind the roots.
 ctx.save();ctx.globalAlpha=.22;ctx.strokeStyle='#637d65';ctx.lineWidth=18;
 for(let i=0;i<5;i++){const x=i*1230-cam*.45;ctx.beginPath();ctx.moveTo(x,-50);ctx.bezierCurveTo(x+200,200,x+60,420,x+350,730);ctx.stroke();}ctx.restore();
 for(let i=0;i<3;i++){
   const x=935+i*947-cam*.39;
   if(x>-160&&x<W+160)RustedYardFX.tower(ctx,images,i===1?0:2,x,720,i===1?565:485,.42,s.time);
 }
 RustedRootworksFX.draw(ctx,images,cam,W,s.time,prefs.reduced);
 for(const t of s.terrain)rootTerrain(t,cam);
 drawRootBridge(s,cam);
 const lift=s.platform,im=images.rw_lift;
 if(cam+W>2560&&cam<2820){
  ctx.save();
  for(const x of [2608,2772]){
   ctx.strokeStyle='#443e2e';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x-cam,114);ctx.lineTo(x-cam,720);ctx.stroke();
   ctx.strokeStyle='#c2ad71';ctx.lineWidth=1;ctx.stroke();
   ctx.save();ctx.translate(x-cam,115);ctx.rotate(lift.y/13*(x===2608?1:-1));ctx.drawImage(images.mag_pulley,-16,-16,32,32);ctx.restore();
  }
  for(const x of [2570,2800]){ctx.drawImage(images.dawn_greens,192,2,230,590,x-cam-30,-25,60,154);}
  ctx.drawImage(images.rail,2580-cam,79,220,42);
  ctx.restore();
 }
 ctx.strokeStyle='#b59762';ctx.lineWidth=2;for(const x of [2620,2760]){ctx.beginPath();ctx.moveTo(x-cam,120);ctx.lineTo(x-cam,lift.y-47);ctx.stroke();}
 if(im)ctx.drawImage(im,lift.x-cam,lift.y-102*lift.width/im.width,lift.width,im.height*lift.width/im.width);
 for(const e of s.plan.entities){if(e.x<cam-260||e.x>cam+W+260)continue;
 if(e.type==='seed'&&!s.seeds.has(e.label))prop('power_seed',e.x-cam,e.y-10+(prefs.reduced?0:Math.sin(s.time*2)*3),28);
 if(e.type==='checkpoint')checkpointArt(e.x-cam,e.y,s.checkpoint>=+e.label.slice(2));
 if(e.type==='selector'){prop('rw_switch',e.x-cam,e.y,76);ctx.fillStyle='#e6d4a2';ctx.font='15px YardCondensed, sans-serif';ctx.textAlign='center';ctx.fillText(s.routing==='lift'?'LIFT POWERED':'BRIDGE POWERED',e.x-cam,e.y-92);}
 if(e.type==='cache'&&!s.caches.has(e.label))memoryArt(e.x-cam,e.y);
 if(e.type==='pump'){prop('rw_pump',e.x-cam,e.y,155);if(s.pumpOn)rootLamp(e.x-cam,e.y-55,'#efc77e',7);}
 if(e.type==='exit')prop('exit_hatch',e.x-cam,e.y,145,s.pumpOn?1:.7);
 }
 for(const x of [4470,4710]){const mode=s.ventState(x);prop('rw_vent',x-cam,560,60);if(mode!=='calm')rootLamp(x-cam,502,'#ffd78a',mode==='warning'?3+Math.sin(s.time*14)*1.5:5);
 if(mode==='active'){ctx.save();const g=ctx.createLinearGradient(0,440,0,560);g.addColorStop(0,'#dfeddb00');g.addColorStop(.5,'#dbe7d57a');g.addColorStop(1,'#f3e9c9cc');ctx.fillStyle=g;for(let i=0;i<7;i++){ctx.beginPath();ctx.ellipse(x-cam+Math.sin(s.time*5+i)*7,550-((s.time*65+i*17)%115),10+i*1.4,16,0,0,Math.PI*2);ctx.fill();}ctx.restore();}}
 drawLivingActors(s,cam);
 // Sparse spores, never masking the platform edges.
 if(!prefs.reduced){ctx.fillStyle='#d6dfaa65';for(let i=0;i<18;i++){ctx.beginPath();ctx.arc(((i*157-cam*.6+s.time*6)%(W+40)+W+40)%(W+40),60+(i*83+s.time*7)%580,1.3,0,Math.PI*2);ctx.fill();}}
 for(const q of particles){ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.color;ctx.fillRect(q.x-cam,q.y,3,3);}ctx.globalAlpha=1;
}
function drawLivingActors(s,cam){const p=s.player;
 for(const e of s.enemies){if(e.x<cam-180||e.x>cam+W+180||(e.dead&&e.defeatTime>=1.2))continue;if(s.plan?.chapter===9){ExpressFX.enemy(ctx,e,cam,images,s.time);continue;}let action='walk',frame=Math.floor(e.animTime*(e.kind==='hauler'?6:e.kind==='wasp'?18:10))%(A.sprites[e.kind+'_walk']?.count||8),alpha=1,foot=e.y;
 if(['windup','strike','recover'].includes(e.state)){action='attack';frame=e.state==='windup'?Math.min(2,Math.floor(e.timer*3)):e.state==='strike'?4:Math.min(7,5+Math.floor(e.timer*2));}
 if(e.dead){action='attack';frame=Math.min(7,Math.floor(e.defeatTime*8));alpha=Math.max(0,1-e.defeatTime/1.2);}
 if(!e.dead&&['wasp','fox','sentinel'].includes(e.kind)){action='walk';frame=Math.floor(e.animTime*(e.kind==='wasp'?18:e.kind==='fox'?12:7))%4;}
 if(!e.dead&&e.kind==='keeper'){action=['windup','strike','recover'].includes(e.state)?'attack':'walk';frame=e.state==='windup'?(e.timer<.55?0:1):e.state==='strike'?2:e.state==='recover'?3:Math.floor(e.animTime*6)%4;}
 if(['storm','lens'].includes(e.kind)){action=e.dead?'defeat':e.state==='hurt'?'damage':['windup','strike','recover'].includes(e.state)?'attack':'walk';frame=e.dead?Math.min(1,Math.floor(e.defeatTime*4)):e.state==='hurt'?Math.min(1,Math.floor(e.timer*7)):e.state==='windup'?(e.timer<.4?0:1):e.state==='strike'?2:e.state==='recover'?3:Math.floor(e.animTime*(e.kind==='storm'?12:8))%8;if(e.dead&&e.kind==='storm')foot+=e.defeatTime*e.defeatTime*150;}
 if(!e.dead&&e.state==='hurt')alpha=Math.floor(s.time*20)%2?.45:1;
 if(!e.dead&&['fox','wasp','sentinel'].includes(e.kind)){
   const winding=e.state==='windup',charging=e.state==='strike',recovering=e.state==='recover';
   const ready=winding?Math.min(1,e.timer/(e.kind==='sentinel'?1.05:.8)):0;
   const force=charging?1:recovering?Math.max(0,1-e.timer/.6):0;
   ctx.save();ctx.translate(e.x-cam,foot);
   if(e.kind==='wasp'){
     ctx.translate(0,-e.h/2);ctx.rotate(e.facing*(force*.42-ready*.26));ctx.translate(0,e.h/2);
   }else if(e.kind==='fox'){
     ctx.transform(1,0,e.facing*(ready*.14-force*.17),1-ready*.12,0,0);
   }else{
     ctx.transform(1,0,e.facing*(force*.09-ready*.045),1,0,0);
     if(winding)rootLamp(e.facing*10,-65,'#ffb375',3+5*ready);
   }
   drawSprite(e.kind,'walk',frame,0,0,e.h,e.facing,alpha);ctx.restore();
 }
 else if(e.kind==='warden')figures.warden(ctx,e,e.x-cam,e.y,s.time,prefs.reduced);
 else if(e.dead){const t=Math.min(1,e.defeatTime);ctx.save();ctx.translate(e.x-cam,foot);ctx.translate(0,-Math.sin(t*Math.PI)*9+t*t*21);ctx.rotate(e.facing*t*.91);
 if(!A.sprites[e.kind+'_'+action])action='walk';
 drawSprite(e.kind,action,frame,0,0,e.h,e.facing,alpha);ctx.restore();}else drawSprite(e.kind,action,frame,e.x-cam,foot,e.h,e.facing,alpha);
 if(!e.dead&&e.state==='windup'){rootLamp(e.x-cam,e.y-e.h-10,e.kind==='moth'?'#d8f58d':'#ffd289',4);ctx.fillStyle='#ffdf9c';ctx.textAlign='center';ctx.font='bold 22px sans-serif';ctx.fillText('!',e.x-cam,e.y-e.h-22);
 if(e.kind==='hauler'){ctx.fillStyle='#f7b65d55';ctx.fillRect(e.x+e.facing*65-75-cam,e.y-5,150,5);}}
 if(!e.dead&&e.hp>1){ctx.fillStyle='#d2b578';for(let i=0;i<e.hp;i++)ctx.fillRect(e.x-cam-12+i*10,e.y-e.h-6,6,3);}}
 for(const q of s.projectiles)rootLamp(q.x-cam,q.y,'#d2ed88',6);
 if(typeof figures!=='undefined'){
   if(p.grounded)RustedYardFX.foot(ctx,p.x-cam,p.y,20);
   figures.player(ctx,p,p.x-cam,p.y,s.time,prefs.reduced);
 }
}
function rootLamp(x,y,color,r){ctx.save();ctx.fillStyle=color;ctx.shadowColor=color;ctx.shadowBlur=9;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();ctx.restore();}
function drawRootBridge(state,cam){
 const art=A.bridge,img=images[art.image];if(!img)return;
 // One uniform scale and one fixed local pivot for both poses and every frame between them.
 const scale=art.length/(art.tipX-art.pivot[0]);
 ctx.save();ctx.translate(art.hinge[0]-cam,art.hinge[1]);ctx.rotate(state.bridgeAngle);ctx.scale(scale,scale);
 ctx.drawImage(img,-art.pivot[0],-art.pivot[1]);ctx.restore();
}
function rootTerrain(t,cam){
 const x=t.x-cam;if(x>W+100||x+t.width<-100)return;
 if(t.collision!=='solid')return RustedPlatforms.ledge(ctx,images,x,t.top_y,t.width);
 function extend(start,bottom,k){
  if(bottom>=728)return;
  for(const [anchor,span] of [[146,107],[477,81]]){
   const dx=start+(anchor-span*.5)*k,w=span*k;
   for(let yy=bottom-12;yy<720;yy+=w*1.22)
    ctx.drawImage(images.dawn_decks,112,530,125,160,dx,yy,w,w*1.28);
   const shade=ctx.createLinearGradient(0,bottom-12,0,bottom+66);
   shade.addColorStop(0,'#09241c55');shade.addColorStop(1,'#143b35ee');
   ctx.fillStyle=shade;ctx.fillRect(dx,bottom-12,w,732-bottom);
   ctx.drawImage(images.dawn_greens,192,2,230,590,dx+w*.32,bottom-17,27,69);
  }
 }
 RustedPlatforms.bays(ctx,images.rw_terrain,x,t.top_y,t.width,103,316,32,574,extend);
}

// Cached, deterministic stonework: texture never swims with the camera or animation clock.
let floodSupportTexture=null;
function floodSupportArt(x,top,width){
 if(!floodSupportTexture){
  const tile=document.createElement('canvas');tile.width=320;tile.height=256;
  const g=tile.getContext('2d');let seed=9271;
  const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  g.fillStyle='#24484a';g.fillRect(0,0,320,256);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){
   const bx=col*80+(row%2)*40,by=row*32,tone=Math.floor(rand()*13);
   g.fillStyle=`rgb(${40+tone},${69+tone},${67+tone})`;g.fillRect(bx+1,by+1,78,30);
   g.fillStyle='#90a28b38';g.fillRect(bx+2,by+1,76,1);
   g.fillStyle='#102f345c';g.fillRect(bx,by+30,80,2);g.fillRect(bx,by,2,32);
   if(rand()>.55){g.strokeStyle='#162f3560';g.lineWidth=.8;g.beginPath();g.moveTo(bx+26,by+2);g.lineTo(bx+23,by+11);g.lineTo(bx+31,by+18);g.stroke();}
  }
  // Fine aggregate, worn mineral flecks and warm iron deposits in the joints.
  for(let i=0;i<11000;i++){
   const px=rand()*320,py=rand()*256;
   g.fillStyle=i%3===0?'#b8b29216':'#0b303125';g.fillRect(px,py,rand()*2+.3,.7+rand());
  }
  for(let i=0;i<55;i++){
   const px=rand()*320,py=rand()*256;
   g.fillStyle=i%2?'#a4774238':'#6c824337';
   g.fillRect(px,py,1+rand()*4,3+rand()*19);
  }
  floodSupportTexture=tile;
 }
 ctx.save();ctx.translate(x,top);
 ctx.fillStyle=ctx.createPattern(floodSupportTexture,'repeat');ctx.fillRect(0,0,width,720-top);
 const shade=ctx.createLinearGradient(0,0,0,720-top);
 shade.addColorStop(0,'#112e3440');shade.addColorStop(.3,'#17373b10');shade.addColorStop(1,'#092e4260');
 ctx.fillStyle=shade;ctx.fillRect(0,0,width,720-top);
 // Damp growth gathers where the illustrated arch meets the supporting masonry.
 for(let i=0;i<width;i+=11){const len=4+((i*17+Math.floor(top))%23);
  ctx.fillStyle=i%3?'#526d474d':'#75804a4d';ctx.fillRect(i,0,1+(i%3),len);
 }
 ctx.restore();
}

function floodTerrain(t,cam){
 const x=t.x-cam;if(x>W+40||x+t.width<-40)return;
 if(t.collision!=='solid')return RustedPlatforms.ledge(ctx,images,x,t.top_y,t.width);
 // Keep the water visible through each arch and continue each wet pier separately.
 function piers(start,bottom,k){
  if(bottom>=723)return;
  for(const cx of [79,423,769,1120])floodSupportArt(start+(cx-48)*k,bottom-4,96*k);
 }
 RustedPlatforms.bays(ctx,images.fx_terrain,x,t.top_y,t.width,5,505,2,1198,piers);
}
function drawFloodWater(left,width,y,cam,front=false){
 const x=left-cam;if(x>W||x+width<0)return;const end=Math.min(W,x+width),start=Math.max(0,x);
 ctx.save();const g=ctx.createLinearGradient(0,y,0,720);g.addColorStop(0,front?'#72baa145':'#84c9bb60');g.addColorStop(.25,'#286d68a0');g.addColorStop(1,'#113c43e8');ctx.fillStyle=g;ctx.fillRect(start,y,end-start,720-y);
 const tick=world.time*(prefs.reduced?.22:1);
 ctx.beginPath();ctx.rect(start,y-3,end-start,723-y);ctx.clip();
 ctx.beginPath();for(let xx=start;xx<=end+6;xx+=6){
   const u=xx+cam,yy=y+Math.sin(u*.052+tick*1.8)*1.15+Math.sin(u*.031-tick)*.73;
   if(xx===start)ctx.moveTo(xx,yy);else ctx.lineTo(xx,yy);
 }
 ctx.strokeStyle='#c4eee1aa';ctx.lineWidth=1.4;ctx.stroke();
 // Broken reflections vary with depth under the lights. Thin foam gathers beside masonry.
 for(const bank of world.terrain){
   if(bank.collision!=='solid')continue;
   for(const pos of [.207,.5,.793]){
     const u=bank.x+bank.width*pos;
     const a=u-cam;
     if(a<start-48||a>end+48||bank.top_y+54>=y)continue;
     for(let i=0;i<14;i++){
       const phase=tick*1.8+i*2.31+u,d=3+i*4.7;
       ctx.globalAlpha=(1-i/14)*(.21+.15*Math.sin(phase));
       ctx.fillStyle='#ffda83';ctx.fillRect(a-11+Math.sin(phase)*9,y+d,18+Math.cos(phase*1.7)*8,1.7);
     }
   }
 }
 ctx.globalAlpha=1;
 for(let i=Math.floor((cam+start)/43);i<=(cam+end)/43+1;i++){
   const xx=i*43+Math.sin(tick*.8+i)*9-cam,depth=(i*31)%Math.max(12,711-y);
   ctx.strokeStyle=i%5?'#c1f6dd4d':'#ffe1a75c';ctx.lineWidth=1;
   ctx.beginPath();ctx.moveTo(xx,y+depth+5);ctx.quadraticCurveTo(xx+10,y+depth+4,xx+13+6*Math.sin(i+tick),y+depth+5);ctx.stroke();
 }
 if(width<W)for(const [xx,dir] of [[x,1],[x+width,-1]]){
   for(let j=0;j<8;j++){
     ctx.strokeStyle='#d9ffed6e';ctx.beginPath();ctx.ellipse(xx+dir*(2+j*3),y+2+Math.sin(tick*3+j)*2,3+j%4,1.3,0,0,Math.PI*2);ctx.stroke();
   }
 }
 ctx.restore();
}

function burstPipeFX(s,cam){
 const im=images.fx_burst;if(!im)return;const h=280,w=im.width/im.height*h,cx=639-cam,bottom=565;if(cx+430<0||cx-w>W)return;
 const scale=h/im.height,left=cx-w/2,top=bottom-h,ox=left+366*scale,oy=top+64*scale,impact=680;
 ctx.drawImage(im,left,top,w,h);
 // Mask only the torn near lip. The jet emerges from the dark bore and passes
 // in front of the far edge, never through an outline around the whole hole.
 const lip=[[390,29],[389,41],[382,49],[380,58],[373,62],[376,70],[383,77],[384,85],[390,94],[396,102],[408,108],[420,116],[427,129]];
 ctx.save();ctx.beginPath();ctx.moveTo(left+390*scale,top);
 for(const [x,y] of lip)ctx.lineTo(left+x*scale,top+y*scale);
 ctx.lineTo(ox-42,oy+112);ctx.lineTo(ox-42,720);ctx.lineTo(ox+430,720);ctx.lineTo(ox+430,top);ctx.closePath();ctx.clip();
 RustedWaterFX.draw(ctx,ox,oy,impact-oy,waterClock,prefs.reduced);
 ctx.restore();
}
function basinWall(boundary,top,waterY,cam,leftSide){
 const im=images.fx_terrain,x=boundary-cam;if(!im||x< -50||x>W+50)return;
 const wallLeft=leftSide?x-30:x-4,width=34;
 ctx.save();ctx.beginPath();ctx.rect(wallLeft,top-1,width,722-top);ctx.clip();
 // Repeat a solid hand-painted masonry pier from the approved station tile.
 // Never stretch an open arch into a watertight boundary.
 ctx.fillStyle='#31524b';ctx.fillRect(wallLeft,top,width,730-top);
 const scale=width/45,tileHeight=150*scale;
 for(let yy=top;yy<730;yy+=tileHeight)ctx.drawImage(im,28,75,45,150,wallLeft,yy,width,tileHeight);
 ctx.drawImage(im,28,0,45,29,wallLeft,top-2,width,20);
 ctx.restore();
 // Wet side face and a small waterline reflection tie water to the wall.
 const edge=leftSide?x+2:x-2;
 ctx.save();ctx.fillStyle='#142f3590';ctx.fillRect(leftSide?edge-3:edge,top+17,3,720-top-17);
 ctx.strokeStyle='#b5dbca75';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(edge,waterY);ctx.lineTo(edge+(leftSide?12:-12),waterY+Math.sin(waterClock*2)*.8);ctx.stroke();ctx.restore();
}

function floodDrips(s,cam){
 const points=[...s.plan.drips,...s.terrain.filter(t=>t.width>300).map(t=>({x:t.x+t.width*.58,y:t.top_y+67}))];
 ctx.save();ctx.lineWidth=1;const tick=prefs.reduced?0:s.time;
 points.forEach((d,i)=>{if(prefs.reduced&&i%3)return;const x=d.x-cam;if(x< -20||x>W+20)return;
 let floor=s.waterAt(d.x);for(const t of s.terrain)if(d.x>t.x&&d.x<t.x+t.width&&t.top_y>d.y+12)floor=Math.min(floor,t.top_y);
 const dist=floor-d.y;if(dist<20)return;const f=(tick*(.43+.062*(i%6))+i*.371)%1,travel=Math.min(1,f/.71),y=d.y+dist*travel*travel;
 if(f<.71){
 ctx.strokeStyle='#a1d7d49c';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,Math.min(floor,y+3+f*5));ctx.stroke();}ctx.fillStyle='#b4dfd5b0';ctx.beginPath();ctx.arc(x,d.y,1.4,0,Math.PI*2);ctx.fill();
 if(f>=.71){const q=(f-.71)/.29;ctx.strokeStyle=`rgba(191,226,216,${(1-q)*.55})`;ctx.beginPath();ctx.ellipse(x,floor,2+q*13,1+q*3,0,0,Math.PI*2);ctx.stroke();}
 });ctx.restore();
}
function renderFlooded(){
 const s=world,cam=s.camera;ctx.fillStyle='#204f52';ctx.fillRect(0,0,W,720);layer('fx_background',cam*.19);
 drawFloodWater(cam,W,680,cam);burstPipeFX(s,cam);
 for(const t of s.terrain)floodTerrain(t,cam);
 s.plan.basins.forEach((b,i)=>{drawFloodWater(b.x,b.width,s.levels[i],cam);
 const bankLeft=s.terrain.find(t=>t.x+t.width===b.x),bankRight=s.terrain.find(t=>t.x===b.x+b.width);
 basinWall(b.x,bankLeft.top_y,s.levels[i],cam,true);basinWall(b.x+b.width,bankRight.top_y,s.levels[i],cam,false);
 const pl=s.platforms[i],im=images.fx_float;
 for(const xx of [pl.x+12,pl.x+pl.width-12]){
   ctx.strokeStyle='#493f35';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(xx-cam,446);ctx.lineTo(xx-cam,720);ctx.stroke();
   ctx.strokeStyle='#bfaa7e';ctx.lineWidth=1;ctx.stroke();ctx.drawImage(images.mag_pulley,xx-cam-10,436,20,20);
 }
 if(im){const scale=pl.width/im.width;ctx.drawImage(im,pl.x-cam,pl.y-92*scale,pl.width,im.height*scale);}
 });
 for(const e of s.plan.entities){if(e.x<cam-170||e.x>cam+W+170)continue;
 if(e.type==='seed'&&!s.seeds.has(e.label))prop('power_seed',e.x-cam,e.y-10+(prefs.reduced?0:Math.sin(s.time*2)*3),28);
 else if(e.type==='checkpoint')checkpointArt(e.x-cam,e.y,s.checkpoint>=+e.label.slice(2));
 else if(e.type==='cache'&&!s.caches.has(e.label)&&!(e.label==='CACHE A'&&s.levels[0]<610))memoryArt(e.x-cam,e.y);
 else if(e.type==='pumpControl'){prop('fx_pump',e.x-cam,e.y,79);ctx.fillStyle='#e6dab6';ctx.font='14px YardCondensed,sans-serif';ctx.textAlign='center';ctx.fillText(s.raised[e.basin]?(s.levels[e.basin]>541?'FILLING…':'BASIN HIGH'):(s.levels[e.basin]<669?'DRAINING…':'BASIN LOW'),e.x-cam,e.y-91);}
 else if(e.type==='sluiceControl'){prop('fx_pump',e.x-cam,e.y,86);if(s.sluiceOn)rootLamp(e.x-cam,e.y-55,'#ead195',4);}
 else if(e.type==='exit')prop('fx_exit',e.x-cam,e.y,205,s.sluiceOn?1:.75);
 }
 drawLivingActors(s,cam);floodDrips(s,cam);
 for(const q of particles){ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.color;ctx.fillRect(q.x-cam,q.y,3,3);}ctx.globalAlpha=1;
}

function chapterNote(label){
 ctx.save();ctx.font='15px YardCondensed,sans-serif';ctx.textAlign='left';
 const w=Math.min(W-38,Math.ceil(ctx.measureText(label).width)+30);
 ctx.fillStyle='#0c312fe0';ctx.beginPath();ctx.moveTo(20,132);ctx.lineTo(20+w,132);
 ctx.lineTo(12+w,159);ctx.lineTo(20,159);ctx.closePath();ctx.fill();
 ctx.fillStyle='#e1b66a';ctx.fillRect(20,132,2,27);ctx.fillStyle='#f9ecce';ctx.fillText(label,31,151,w-25);
 ctx.restore();
}
function renderSky(){
 const s=world,cam=s.camera;window.RustedSkyFX.environment(ctx,s,images,W,prefs.reduced);
 for(const e of s.plan.entities){if(e.x<cam-200||e.x>cam+W+200)continue;
  if(e.type==='seed'&&!s.seeds.has(e.label))prop('power_seed',e.x-cam,e.y-10+Math.sin(s.time*2)*2,28);
  else if(e.type==='checkpoint')checkpointArt(e.x-cam,e.y,s.checkpoint>=+e.label.slice(2));
  else if(e.type==='cache'&&!s.caches.has(e.label))memoryArt(e.x-cam,e.y);
  else if(e.type==='bloom'){
   const ready=!(s.bloomCooldown[e.label]>0);ctx.save();if(!ready)ctx.filter='saturate(.25) brightness(.7)';prop('sky_bloom',e.x-cam,e.y,53,ready?1:.65);ctx.restore();
   if(ready)rootLamp(e.x-cam,e.y-32,'#b9fff0',2+Math.sin(s.time*2)*.3);
  }else if(e.type==='canopyControl'){prop('power_socket',e.x-cam,e.y,70);if(s.canopyOn)rootLamp(e.x-cam,e.y-45,'#a0f4cd',4);}
  else if(e.type==='exit')prop('sky_exit',e.x-cam,e.y,185,s.canopyOn?1:.8);
 }
 drawLivingActors(s,cam);
 const p=s.player;
 if(s.shieldTime>0&&!p.dead){
  const fade=s.shieldTime<1.5?.5+.22*Math.sin(s.time*14):.7;
  ctx.save();ctx.globalAlpha=fade;const g=ctx.createRadialGradient(p.x-cam-10,p.y-45,3,p.x-cam,p.y-33,46);g.addColorStop(0,'#eafff02a');g.addColorStop(.8,'#8eeed91a');g.addColorStop(1,'#c7fff299');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x-cam,p.y-33,35,44,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c7fff2';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  ctx.fillStyle='#173f3dc9';ctx.fillRect(p.x-cam-23,p.y-88,46,4);ctx.fillStyle='#9ff3e1';ctx.fillRect(p.x-cam-23,p.y-88,46*s.shieldTime/6,4);
 }
 chapterNote(s.shieldTime>0?`SHIELD · ${s.shieldTime.toFixed(1)}s · ONE HIT`:'HIGH GARDENS · OPTIONAL SHIELDS');
 for(const q of particles){ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.color;ctx.fillRect(q.x-cam,q.y,3,3);}ctx.globalAlpha=1;
}

function renderArboretum(){
 const s=world,cam=s.camera;window.RustedArborFX.environment(ctx,s,images,A,W,prefs.reduced);
 for(const e of s.plan.entities){if(e.x<cam-200||e.x>cam+W+200)continue;
  if(e.type==='seed'&&!s.seeds.has(e.label))prop('power_seed',e.x-cam,e.y-10+Math.sin(s.time*2)*2,28);
  else if(e.type==='checkpoint')checkpointArt(e.x-cam,e.y,s.checkpoint>=+e.label.slice(2));
  else if(e.type==='cache'&&!s.caches.has(e.label))memoryArt(e.x-cam,e.y);
  else if(e.type==='bloom'){
   const ready=!(s.bloomCooldown[e.label]>0);ctx.save();if(!ready)ctx.filter='saturate(.25) brightness(.7)';prop('sky_bloom',e.x-cam,e.y,53,ready?1:.65);ctx.restore();
   if(ready)rootLamp(e.x-cam,e.y-32,'#b9fff0',2+Math.sin(s.time*2)*.3);
  }else if(e.type==='machine'){
   const on=s.power[e.key],x=e.x-cam;
   ctx.save();if(!on)ctx.filter='saturate(.45) brightness(.78)';
   prop('arb_switch',x,e.y,73);ctx.restore();
   if(on)rootLamp(x,e.y-57,'#89ffe5',5);
   ctx.save();ctx.textAlign='center';ctx.font='15px YardCondensed,sans-serif';
   ctx.shadowColor='#061910';ctx.shadowBlur=5;ctx.fillStyle=on?'#a2ffe5':'#ffe6a2';
   ctx.fillText(e.label.toUpperCase()+(on?'  ·  ON':'  ·  OFF'),x,e.y-84);ctx.restore();
  }else if(e.type==='clockControl'){prop('power_socket',e.x-cam,e.y,70);if(s.clockOn)rootLamp(e.x-cam,e.y-45,'#a0f4cd',4);}
  else if(e.type==='exit')prop('sky_exit',e.x-cam,e.y,185,s.clockOn?1:.8);
 }
 drawLivingActors(s,cam);
 const p=s.player;
 if(s.shieldTime>0&&!p.dead){
  const fade=s.shieldTime<1.5?.5+.22*Math.sin(s.time*14):.7;
  ctx.save();ctx.globalAlpha=fade;const g=ctx.createRadialGradient(p.x-cam-10,p.y-45,3,p.x-cam,p.y-33,46);g.addColorStop(0,'#eafff02a');g.addColorStop(.8,'#8eeed91a');g.addColorStop(1,'#c7fff299');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x-cam,p.y-33,35,44,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c7fff2';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  ctx.fillStyle='#173f3dc9';ctx.fillRect(p.x-cam-23,p.y-88,46,4);ctx.fillStyle='#9ff3e1';ctx.fillRect(p.x-cam-23,p.y-88,46*s.shieldTime/6,4);
 }
 chapterNote(s.shieldTime>0?`SHIELD · ${s.shieldTime.toFixed(1)}s · ONE HIT`:`MACHINES STARTED · ${Object.values(s.power).filter(Boolean).length} / 3`);
 for(const q of particles){ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.color;ctx.fillRect(q.x-cam,q.y,3,3);}ctx.globalAlpha=1;
}

function renderStormglass(){
 const s=world,cam=s.camera,magnetic=s.plan.chapter===7,quarry=s.plan.chapter===8,express=s.plan.chapter===9;(express?window.ExpressFX:quarry?window.RustedQuarryFX:magnetic?window.RustedMagneticFX:window.RustedStormFX).environment(ctx,s,images,A,W,prefs.reduced);
 for(const e of s.plan.entities){if(e.x<cam-200||e.x>cam+W+200)continue;
  if(e.type==='seed'&&!s.seeds.has(e.label))prop('power_seed',e.x-cam,e.y-10+Math.sin(s.time*2)*2,28);
  else if(e.type==='checkpoint')checkpointArt(e.x-cam,e.y,s.checkpoint>=+e.label.slice(2));
  else if(e.type==='cache'&&!s.caches.has(e.label))memoryArt(e.x-cam,e.y);
  else if(e.type==='bloom'){
   const ready=!(s.bloomCooldown[e.label]>0);ctx.save();if(!ready)ctx.filter='saturate(.25) brightness(.7)';prop('sky_bloom',e.x-cam,e.y,53,ready?1:.65);ctx.restore();
   if(ready)rootLamp(e.x-cam,e.y-32,'#b9fff0',2+Math.sin(s.time*2)*.3);
  }else if(e.type==='liftControl'){prop('arb_switch',e.x-cam,e.y,73);rootLamp(e.x-cam,e.y-57,s.liftOn?'#a2e6df':'#eacc8c',3);}
  else if(e.type==='whistle'){prop('power_socket',e.x-cam,e.y,78);if(s.escape)rootLamp(e.x-cam,e.y-50,'#fceb73',5);}
  else if(e.type==='eyeControl'||e.type==='magnetControl'||e.type==='quarryControl'){prop('power_socket',e.x-cam,e.y,70);if(s.eyeOn||s.magnetOn||s.quarryOn)rootLamp(e.x-cam,e.y-45,'#f5d99d',4);}
  else if(e.type==='exit'&&!quarry)prop('sky_exit',e.x-cam,e.y,185,(s.eyeOn||s.magnetOn)?1:.8);
 }
 if(express&&s.rescue){ctx.save();ctx.translate(0,-s.rescue*24)}
 drawLivingActors(s,cam);
 if(express&&s.rescue)ctx.restore();
 const p=s.player;
 if(s.shieldTime>0&&!p.dead){
  const fade=s.shieldTime<1.5?.5+.22*Math.sin(s.time*14):.7;
  ctx.save();ctx.globalAlpha=fade;const g=ctx.createRadialGradient(p.x-cam-10,p.y-45,3,p.x-cam,p.y-33,46);g.addColorStop(0,'#eafff02a');g.addColorStop(.8,'#8eeed91a');g.addColorStop(1,'#c7fff299');ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(p.x-cam,p.y-33,35,44,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#c7fff2';ctx.lineWidth=1.4;ctx.stroke();ctx.restore();
  ctx.fillStyle='#173f3dc9';ctx.fillRect(p.x-cam-23,p.y-88,46,4);ctx.fillStyle='#9ff3e1';ctx.fillRect(p.x-cam-23,p.y-88,46*s.shieldTime/6,4);
 }
 chapterNote(s.shieldTime>0?`SHIELD · ${s.shieldTime.toFixed(1)}s · ONE HIT`:express?(s.rescue?'ABOARD THE LEVIATHAN':s.escape?(p.x>13800?'JUMP TO THE MOSS':'TRACK FALLING · '+Math.max(0,(p.x-s.collapse)/201).toFixed(1)+'s AHEAD'):p.x<1710?'CHEVRONS · SPRING LAUNCH':p.x<3600?'STRIPES · JUMP OFF QUICKLY':p.x<10800?'RED VENTS · STEAM BURST':'SIGNAL · SOUND THE WHISTLE'):quarry?(s.player.x>9860?'SUMMIT · THE CAIRNKEEPER':'ROCKFALL · KEEP MOVING'):magnetic?'SPRINGS · STEER IN THE AIR':'FRAGILE GLASS · JUMP AGAIN QUICKLY');
 for(const q of particles){ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.color;ctx.fillRect(q.x-cam,q.y,3,3);}ctx.globalAlpha=1;
}

function render(){
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(!yard)return;
 const isMenu=!world||screen==='menu'||screen==='loading'||(screen==='settings'&&settingsReturn==='menu');
 if(isMenu&&progression[10]?.stars)return HeartFX.dawn(ctx,images,W,now,prefs.reduced);
 if(isMenu)return yard.menu(ctx,menuWorld,W,now,prefs.reduced,dpr);
 ctx.fillStyle='#234b40';ctx.fillRect(0,0,W,H);
  switch(world.plan.chapter){
   case 10:return HeartFX.render(ctx,world,images,W,prefs.reduced,figures,prop,checkpointArt,memoryArt,yard,menuWorld);
   case 9: case 8: case 7: case 6: return renderStormglass();
   case 5: return renderArboretum();
   case 4: return renderSky();
   case 3: return renderFlooded();
   case 2: return renderRootworks();
  }
 const state=world,cam=world.camera,time=state.time;
 yard.environment(ctx,state,cam,W,time,prefs.reduced);
 yardRail(state,cam);
 for(const e of LEVEL.entities){
  if(e.x<cam-180||e.x>cam+W+180)continue;
  if(e.type==='socket'){prop('power_socket',e.x-cam,e.y,70);if(state.powered){ctx.fillStyle='#e9c977';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(e.x-cam-15+i*15,e.y-36,2,0,Math.PI*2);ctx.fill();}}}
  else if(e.type==='exit'){prop('exit_hatch',e.x-cam,e.y,153);if(state.powered){ctx.save();ctx.globalAlpha=.1+.025*Math.sin(time);ctx.fillStyle='#f2d38c';ctx.beginPath();ctx.ellipse(e.x-cam,e.y-65,44,68,0,0,Math.PI*2);ctx.fill();ctx.restore();}}

 }
 const fault=images.electrical_fault;if(fault){const width=145,hh=fault.height/fault.width*width;ctx.drawImage(fault,3780-.64*width-cam,560-hh,width,hh);if(!prefs.reduced){ctx.strokeStyle='#f5d995';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(3780-cam,537);ctx.lineTo(3792-cam,530+Math.sin(time*23)*5);ctx.lineTo(3800-cam,542);ctx.lineTo(3814-cam,532);ctx.stroke();}}
 for(const e of state.enemies){
  if(e.x<cam-150||e.x>cam+W+150||(e.dead&&e.defeatTime>=1.2))continue;
  let action='walk',index=Math.floor(e.animTime*9)%8,alpha=1,foot=e.y;
  if(e.dead){action='defeat';index=Math.min(3,Math.floor(e.defeatTime*4.5));if(e.kind==='drone')foot=e.homeY+(560-e.homeY)*Math.min(1,e.defeatTime/.8);alpha=Math.max(0,1-e.defeatTime/1.2);}
  else if(e.state==='hurt'){action='damage';index=Math.min(3,Math.floor(e.timer*11));}
  else if(['windup','strike','recover'].includes(e.state)){action='attack';index=e.state==='windup'?(e.timer<.22?1:2):e.state==='strike'?(e.timer<.13?3:4):e.timer<.27?5:e.timer<.6?6:7;}
  if(e.kind!=='drone')RustedYardFX.foot(ctx,e.x-cam,e.homeY,25,e.dead?Math.max(0,1-e.defeatTime/.54):1);
  if(e.kind==='warden')figures.warden(ctx,e,e.x-cam,e.y,time,prefs.reduced);
  else drawSprite(e.kind,action,index,e.x-cam,foot,e.h,e.facing,alpha);
  if(!e.dead&&e.state==='windup'){ctx.fillStyle='#f6d287';ctx.font='bold 20px Georgia';ctx.textAlign='center';ctx.fillText('!',e.x-cam,e.y-e.h-10);}
  if(e.kind==='warden'&&e.hp===1&&!e.dead){ctx.fillStyle='#edbf68';ctx.fillRect(e.x-cam-9,e.y-e.h-9,18,3);}
 }
 const p=state.player;
 actorShadow(state,cam);
 figures.player(ctx,p,p.x-cam,p.y,time,prefs.reduced,false);
 yard.foreground(ctx,cam,W,time,prefs.reduced);
 for(const q of particles){ctx.globalAlpha=Math.max(0,q.life);ctx.fillStyle=q.color;ctx.beginPath();ctx.arc(q.x-cam,q.y,2,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
 if(state.powered){const glow=ctx.createLinearGradient(0,0,W,0);glow.addColorStop(0,'#f4d99708');glow.addColorStop(1,'#f4d99718');ctx.fillStyle=glow;ctx.fillRect(0,0,W,720);}
}
function updateHUD(){
 $('game').classList.toggle('finale',!!world?.outro&&screen!=='menu');
 if(!world||screen==='menu'||(screen==='settings'&&settingsReturn==='menu'))return;const p=world.player,cache=p.hp+'|'+world.seeds.size;
 if(cache!==hudCache){$('energy').innerHTML=Array.from({length:3},(_,i)=>`<span class="energy-cell ${i>=p.hp?'empty':''}"></span>`).join('');$('energy').setAttribute('aria-label',`${p.hp} of 3 energy`);$('seedCount').innerHTML=world.seeds.size+' <small>/ 3</small>';hudCache=cache;}
 $('routeProgress').style.width=(world.boss?100:clamp(p.x/world.plan.world.width*100,0,100))+'%';
 const objective=world.plan.chapter>=9?world.objective:world.plan.chapter===8?(world.gateOn?'The Cairnkeeper grants passage · enter the gate':world.quarryOn?'Climb the stairs · speak to the Cairnkeeper':world.seeds.size===3?'Light the keeper beacon below the stairs':`Explore Stonewake · ${world.seeds.size}/3 power seeds`):world.plan.chapter===7?(world.magnetOn?'Reach the onward passage':world.seeds.size===3?'Restore the magnetic core':p.x>4600&&p.x<5430?world.liftOn?'Ride the freight lift · jump to the upper landing':'Power the freight lift at its switch':`Explore the cathedral · ${world.seeds.size}/3 power seeds`):world.plan.chapter===6?(world.eyeOn?'Reach the onward passage':world.seeds.size===3?'Power and align the Watching Eye':`Explore Stormglass · ${world.seeds.size}/3 power seeds`):world.plan.chapter===5?world.objective:world.plan.chapter===4?(world.canopyOn?'Reach the greenhouse gate':world.seeds.size===3?'Restore the garden irrigation':`Explore Sky Gardens · ${world.seeds.size}/3 power seeds`):world.plan.chapter===3?(world.sluiceOn?'Reach the canopy passage':world.seeds.size===3?'Restore the exchange sluice':p.x<1800?'Cross the broken transit platforms':p.x<2820?(world.raised[0]?'Ride the float to the upper platform':'Fill the first basin · raise its float'):p.x>4380&&p.x<5420?(world.raised[1]?'Ride the second float · reach the far bank':'Fill the second basin · raise its float'):`Recover power seeds · ${world.seeds.size}/3`):world.plan.chapter===2?(world.pumpOn?'Reach the exchange passage':world.seeds.size===3?'Restore the root pump':world.bridgeMotion&&p.x<2300?(world.routing==='bridge'?'Lowering the root bridge…':'Raising the root bridge…'):p.x<1920?(world.routing==='lift'?'Find the switch · lower the root bridge':'Cross the lowered root bridge'):p.x<2300?'Route power to the freight lift':p.x<3200?'Power the lift · ride to the upper landing':`Restore the pump · ${world.seeds.size}/3 power seeds`):world.powered?'Reach the old exit hatch':world.seeds.size===3?'Find the socket · restore the crossing':`Find the power seeds · ${world.seeds.size}/3`;
 const rule=P.levels[(world.plan.chapter||1)-1],target=P.clean(world)&&world.time<=rule.three+1e-7?`3★ ≤ ${P.clock(rule.three)}`:world.time<=rule.two+1e-7?`2★ ≤ ${P.clock(rule.two)}`:'1★ · finish';$('runRating').title=world.ratingEligible===false?'Replay from the entrance for a clean three-star attempt; earlier damage was not recorded.':`${world.damageTaken} damage · ${world.deaths} deaths`;const ratingText=`${P.clock(world.time)} · ${target}`;if($('runRating').textContent!==ratingText)$('runRating').textContent=ratingText;
 if($('objectiveText').textContent!==objective)$('objectiveText').textContent=objective;
 const item=screen==='play'&&!p.dead?world.interaction():null;
 $('prompt').classList.toggle('hidden',!item);if(item)$('prompt').lastElementChild.textContent=item.label;
 $('help').classList.toggle('hidden',screen!=='play'||coarse||now>helpUntil);
}
const menuWorld=new MossWorld(LEVEL);menuWorld.enemies=[];menuWorld.player.invuln=0;
function loop(t){
 const elapsed=Math.max(0,(t-lastTime)/1000||0),dt=Math.min(elapsed,1/20);lastTime=t;now=t/1000;
 if(screen==='play'&&[3,4,5].includes(world?.plan.chapter))waterClock+=Math.min(elapsed,.2);
 if(screen==='play'&&world){accumulator+=dt;let loops=0;while(accumulator>=1/120&&loops++<8){world.step({...keys,jumpPressed:press.jump,interactPressed:press.interact},1/120);RustedActors.advance(world,1/120);press.jump=false;press.interact=false;accumulator-=1/120;}processEvents();if(world.time-lastSaveTime>6){storeGame();lastSaveTime=world.time;}}
 else accumulator=0;
 if(now>toastTime)$('toast').classList.remove('visible');
 if(screen==='play'||screen==='complete'){for(const q of particles){q.life-=dt*.8;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vy+=75*dt;}particles=particles.filter(q=>q.life>0);}
 const renderStart=yardDiagnostics?performance.now():0;audio.tick();render();updateHUD();if(yardDiagnostics){canvas.dataset.renderMs=(performance.now()-renderStart).toFixed(2);canvas.dataset.frameMs=(elapsed*1000).toFixed(2);canvas.dataset.simTime=world?.time.toFixed(2)||'0';}requestAnimationFrame(loop);
}
// The original matte survived inside closed cable loops and trusses.
// Mask only those apertures once at load time, preserving the lit motor.
function openRigging(name,image){
 const areas={
  rail:[[84,58,150,90],[190,58,217,79],[244,79,265,86],[293,58,322,71]],
  moving_platform:[[55,7,71,22],[374,7,390,22],[49,78,88,94],[113,78,325,94],[368,78,394,94]],
  floating_platform:[[49,57,87,72],[114,57,325,72],[366,57,394,72]]
 }[name];
 const canvas=document.createElement('canvas');
 canvas.width=image.width;canvas.height=image.height;
 const g=canvas.getContext('2d');
 g.drawImage(image,0,0);
 const pixels=g.getImageData(0,0,canvas.width,canvas.height),rgba=pixels.data;
 for(const [l,t,r,b] of areas){
  for(let y=t;y<b;y++)for(let x=l;x<r;x++){
   const i=4*(y*canvas.width+x);
   // Use blue to distinguish the pale matte from warm brass at the edges.
   const light=Math.min(rgba[i],rgba[i+1],rgba[i+2]+15);
   rgba[i+3]*=clamp((210-light)/85,0,1);
  }
 }
 g.putImageData(pixels,0,0);
 return canvas;
}
async function loadArtwork(entries,pool,onProgress,ImageType=Image){
 let cursor=0,done=0;
 await Promise.all(Array.from({length:Math.min(8,entries.length)},async()=>{
  while(cursor<entries.length){const [name,path]=entries[cursor++];
   const image=await new Promise((resolve,reject)=>{let attempts=0;const image=new ImageType();image.onload=()=>resolve(image);image.onerror=()=>{if(attempts++===0)image.src=path+(path.includes('?')?'&':'?')+'artRetry=1';else reject(new Error(path));};image.src=path;});
   // Predecode the first moving parts to avoid a stall on each atlas boundary.
   if(name.startsWith('dawn_vanes')&&image.decode)await image.decode();
   pool[name]=image;onProgress(++done);
  }
 }));
}
async function load(){
 // Skip superseded sheets. The old sprites remain in the source manifest for art tools.
 const entries=Object.entries(A.images).filter(([name])=>!(/^(player_|warden_)/.test(name)||['foreground','middle_background','far_background','ground','left_endcap','right_endcap','checkpoint_on','checkpoint_off'].includes(name)));
 try{await loadArtwork(entries,images,done=>{$('loadProgress').style.width=done/entries.length*100+'%';});
 for(const name of ['rail','moving_platform','floating_platform'])images[name]=openRigging(name,images[name]);
 figures=RustedActors.init(images);yard=RustedYardFX.init(images);$('seedIcon').src=A.images.power_seed;updateSound();showScreen('menu');const requestedChapter=Number(new URLSearchParams(location.search).get('chapter'));if([2,3,4,5,6,7,8].includes(requestedChapter)||(requestedChapter===9&&P.state(9,progression,chapterSaves(),chapterFlags()).playable&&!expressSaved)||(requestedChapter===10&&P.state(10,progression,chapterSaves(),chapterFlags()).playable&&!heartSaved))startGame(false,requestedChapter);requestAnimationFrame(loop);}
 catch(err){$('loadStatus').textContent='Some artwork could not load. Keep the assets folder beside index.html, then reload.';const button=document.createElement('button');button.className='primary';button.textContent='Try again';button.onclick=()=>location.reload();$('loading').append(button);console.error('Artwork loading failed:',err);}
}
load();
})();
