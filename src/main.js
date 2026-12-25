// Browser input and audio. The entire game, including the music, works offline.
const song=document.getElementById('song');
let sound=null,unlocked=false,pausedFrom='play',lastPad=new Set();
song.volume=.28;
function unlock(){
 if(!sound)try{sound=new (window.AudioContext||window.webkitAudioContext)()}catch{}
 if(sound&&sound.state==='suspended')sound.resume().catch(()=>{});
 if(!unlocked){unlocked=true;updateMusic()}
}
function updateMusic(){
 if(unlocked&&!muted&&['play','intro','boss','clear','win'].includes(state)&&!document.hidden){
  if(song.paused)song.play().catch(()=>{})
 }else song.pause()
}
function toggleMute(){
 muted=!muted;try{localStorage.setItem('tigerSilent',muted?'yes':'no')}catch{}
 updateMusic();sfx('select')
}
function sfx(name){
 if(!sound||muted||sound.state!=='running')return;
 let at=sound.currentTime;
 function beep(a,b,t,amp=.055,wave='square',start=0){
  let o=sound.createOscillator(),v=sound.createGain(),z=at+start;
  o.type=wave;o.frequency.setValueAtTime(a,z);o.frequency.exponentialRampToValueAtTime(b,z+t);v.gain.setValueAtTime(amp,z);v.gain.exponentialRampToValueAtTime(.0001,z+t);o.connect(v);v.connect(sound.destination);o.start(z);o.stop(z+t+.01)
 }
 function noise(len,gain,cut=1300){
  let buf=sound.createBuffer(1,Math.ceil(sound.sampleRate*len),sound.sampleRate),a=buf.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)**2;
  let o=sound.createBufferSource(),f=sound.createBiquadFilter(),v=sound.createGain();
  o.buffer=buf;f.type='lowpass';f.frequency.value=cut;v.gain.value=gain;o.connect(f);f.connect(v);v.connect(sound.destination);o.start()
 }
 switch(name){
 case 'select':beep(640,950,.09,.045);break;
 case 'start':beep(220,1190,.25,.082);break;
 case 'jump':beep(190,680,.19,.052);break;
 case 'punch':noise(.08,.23,1850);break;
 case 'kick':noise(.15,.24,1900);beep(260,77,.1,.025);break;
 case 'throw':beep(1180,360,.19,.036);break;
 case 'hurt':noise(.26,.54,850);beep(190,32,.3,.13,'sawtooth');break;
 case 'ko':noise(.23,.54,1950);beep(240,42,.21,.1);break;
 case 'hit':noise(.18,.51,2600);beep(220,42,.14,.11);break;
 case 'ready':beep(640,1550,.25,.06);break;
 case 'burst':noise(.55,.5,2900);beep(170,1400,.42,.08,'sawtooth');break;
 case 'boss':beep(180,51,.62,.12,'sawtooth');break;
 case 'loss':beep(420,28,.88,.095);break;
 case 'clear':beep(320,1600,.64,.06);break
 }
}
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyZ:'punch',KeyJ:'punch',KeyX:'kick',KeyK:'kick',KeyC:'burst',Enter:'confirm',Space:'confirm',Escape:'back',KeyP:'pause',KeyM:'mute',KeyF:'full'};
function full(){
 try{
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else if(document.documentElement.requestFullscreen)document.documentElement.requestFullscreen().catch(()=>{});
  else if(document.documentElement.webkitRequestFullscreen){if(document.webkitFullscreenElement)document.webkitExitFullscreen();else document.documentElement.webkitRequestFullscreen()}
 }catch{}
}
function pauseGame(){
 if(state==='pause'){change(pausedFrom);sfx('select')}
 else if(['play','intro','boss'].includes(state)){pausedFrom=state;change('pause');sfx('select')}
}
function showGuide(){returnTo=state;change('guide');sfx('select')}
function choose(){
 sfx('start');
 switch(state){
 case 'title':if(selection)showGuide();else{song.currentTime=0;startRun()}break;
 case 'guide':change(returnTo);break;
 case 'pause':if(selection===0)pauseGame();else if(selection===1)showGuide();else menu();break;
 case 'over':if(selection)menu();else{game.score=game.kos=game.longest=game.carry=0;game.lives=3;newStage()}break;
 case 'win':menu();break;
 case 'intro':game.banner=48;change('play');break;
 case 'boss':change('play');break;
 case 'clear':if(age>40)advance();break
 }
}
function command(k){
 if(k==='mute'){toggleMute();return}
 if(k==='full'){full();return}
 if(k==='back'||k==='pause'){
  if(state==='guide')change(returnTo);else if(state==='over'||state==='win')menu();else pauseGame();return
 }
 if(state==='play'){if(k==='confirm')pauseGame();else pressed.add(k);return}
 if(k==='up'||k==='down'){
  if(['pause','title','over'].includes(state)){
   selection=mod(selection+(k==='down'?1:-1),state==='pause'?3:2);sfx('select')
  }
  return
 }
 if(['confirm','punch','kick'].includes(k))choose()
}
const held=new Map();
function press(code,k){
 if(held.has(code))return;
 held.set(code,k);inputs.add(k);command(k)
}
function release(code){
 let k=held.get(code);held.delete(code);
 if(![...held.values()].includes(k))inputs.delete(k)
}
function clearInput(){
 held.clear();inputs.clear();pressed.clear();
 for(let b of buttons)b.classList.remove('down')
}
function useTouch(b){activeTouch=b;document.body.classList.toggle('touch',b)}
useTouch(activeTouch);
window.addEventListener('keydown',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey)return;
 let k=keyMap[e.code];if(!k)return;e.preventDefault();
 if(!e.repeat){useTouch(false);unlock();press(e.code,k)}
});
window.addEventListener('keyup',e=>release(e.code));
function blurGame(){
 clearInput();
 if(['play','intro','boss'].includes(state))pauseGame()
}
window.addEventListener('blur',blurGame);
document.addEventListener('visibilitychange',()=>{if(document.hidden)blurGame();updateMusic()});
function point(e){
 let b=canvas.getBoundingClientRect();
 return [(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]
}
function menuAt(x,y){
 if(state==='title'&&x>94&&x<290)return y>=142&&y<180?0:y>=180&&y<199?1:-1;
 if(state==='pause'&&x>87&&x<297&&y>=94&&y<154)return floor((y-94)/20);
 if(state==='over'&&x>87&&x<297&&y>=102&&y<142)return floor((y-102)/20);
 if(state==='guide'&&y>=172&&y<199||state==='win'&&y>=178&&y<199)return 0;
 return -1
}
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse')return;
 let [x,y]=point(e),item=menuAt(x,y);
 if(item>=0&&selection!==item){selection=item;sfx('select')}
 canvas.style.cursor=item>=0||y>195&&x>=314?'pointer':'default'
});
canvas.addEventListener('pointerdown',e=>{
 e.preventDefault();unlock();if(e.pointerType==='touch')useTouch(true);
 let [x,y]=point(e),item=menuAt(x,y);
 if(y>=196&&x>=314){
  if(x>=360)full();else if(x>=337)toggleMute();else pauseGame();return
 }
 if(item>=0){selection=item;choose();return}
 if(state==='intro'||state==='boss'||state==='clear'||state==='win'||state==='guide')choose();
 else if(state==='title'&&y>=199&&x>135&&x<250){selection=0;choose()}
});
const buttons=[...document.querySelectorAll('[data-key]')];
function touchButton(e,b){
 let id='touch'+e.pointerId,key=b?.dataset.key;
 if(held.get(id)===key)return;
 release(id);if(b)press(id,key);
 for(let el of buttons)el.classList.toggle('down',has(el.dataset.key))
}
for(let b of buttons){
 b.addEventListener('pointerdown',e=>{e.preventDefault();unlock();b.setPointerCapture(e.pointerId);touchButton(e,b)});
 b.addEventListener('pointermove',e=>{
  if(!b.hasPointerCapture(e.pointerId))return;
  let q=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-key]');
  if(q&&q.parentNode===b.parentNode)touchButton(e,q)
 });
 for(let name of ['lostpointercapture','pointerup','pointercancel'])b.addEventListener(name,e=>touchButton(e,null))
}
function gamepad(){
 if(!navigator.getGamepads)return;
 let pad;try{pad=Array.from(navigator.getGamepads()).find(p=>p&&p.connected)}catch{return}
 let now=new Set();
 if(pad){
  let btn=i=>pad.buttons[i]?.pressed;
  if(btn(12)||pad.axes[1]<-.5)now.add('up');
  if(btn(13)||pad.axes[1]>.5)now.add('down');
  if(btn(14)||pad.axes[0]<-.5)now.add('left');
  if(btn(15)||pad.axes[0]>.5)now.add('right');
  if(btn(0)||btn(2))now.add('punch');if(btn(1)||btn(3))now.add('kick');
  if(btn(9))now.add('confirm');if(btn(8))now.add('back');if(btn(5))now.add('burst')
 }
 for(let k of lastPad)if(!now.has(k))release('pad'+k);
 for(let k of now)if(!lastPad.has(k)){unlock();useTouch(false);press('pad'+k,k)}
 lastPad=now
}
ctx.imageSmoothingEnabled=false;
let previous=performance.now(),accumulator=0;
function animate(ms){
 gamepad();accumulator+=min(110,max(0,ms-previous));previous=ms;
 while(accumulator>=1000/60){stepGame();accumulator-=1000/60}
 render();requestAnimationFrame(animate)
}
render();requestAnimationFrame(animate);
