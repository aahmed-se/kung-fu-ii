// The world advances in fixed 1/60 second steps. Positions are in game pixels.
const ground=180,chiefs=['ox','viper','fang','hawk','tiger'];
const stagePlan=[
 'r r rr b rR rrb rR rr',
 'r g rB rg Rb gR rr gbr',
 'b rg v Rr vg rb gbR vB rg',
 'v bG rv gR Rv bgr vv Bg vrB',
 'vg Bv grR gv rbG vB rvg vbR vgR'
];
const moves={
 punch:{start:3,end:9,length:14,reach:35,y:28,damage:2},low:{start:3,end:9,length:14,reach:34,y:14,damage:2},
 kick:{start:6,end:14,length:22,reach:43,y:30,damage:3},sweep:{start:5,end:14,length:22,reach:43,y:6,damage:3},
 fly:{start:3,end:35,length:38,reach:44,y:15,damage:4},airfist:{start:2,end:11,length:15,reach:36,y:21,damage:3},
 burst:{start:4,end:20,length:30,reach:121,y:20,damage:9}
};
let state='title',selection=0,best=0,muted=false,tick=0,game,player,age=0,returnTo='title',activeTouch=matchMedia('(pointer: coarse)').matches;
const inputs=new Set(),pressed=new Set();
const has=key=>inputs.has(key),tap=key=>pressed.has(key);
try{best=Number(localStorage.getItem('tigerRecord'))||0;muted=localStorage.getItem('tigerSilent')==='yes'}catch{}
function record(){if(game&&game.score>best){best=game.score;try{localStorage.setItem('tigerRecord',String(best))}catch{}}}
function change(to){
 state=to;selection=0;age=0;pressed.clear();
 document.body.classList.toggle('play',to==='play'||to==='intro'||to==='boss');
 updateMusic()
}
function menu(){record();game=player=null;change('title')}
function startRun(){game={score:0,lives:3,stage:0,kos:0,longest:0,carry:0};newStage()}
function newStage(){
 let n=game.stage,plan=stagePlan[n].split(' '),length=plan.length*210+120;
 let waves=plan.map((pattern,i)=>({x:i*210+78,pattern}));
 Object.assign(game,{length,waves,cam:0,next:0,frame:0,freeze:0,quake:0,hit:0,time:(100+game.stage*7)*60,chain:0,chainT:0,enemies:[],shots:[],sparks:[],spawns:[],texts:[],bonuses:[],boss:null,killed:0,bonus:0,checkpoint:false,banner:0});
 spawnPlayer(70,game.carry);change('intro')
}
function spawnPlayer(x,chi=0){
 player={x,h:0,v:0,dir:1,life:100,chi,immune:0,stun:0,bump:0,move:null,mt:0,struck:new Set(),buffer:'',bufT:0,duck:false,walking:false,walk:0,pose:'idle',jumpBuffer:0}
}
function foe(type,x,dir,boss=false){
 let e={type,boss,x,dir,h:0,v:0,walk:0,pose:'idle',mode:'chase',clock:0,cool:0,stun:0,blink:0,immune:0,bump:0,attack:'',attempt:0,hit:false,throws:0,corpse:0,life:boss?[22,26,30,33,42][game.stage]:type==='violet'?4:type==='green'?3:2};
 e.total=e.life;game.enemies.push(e);return e
}
function wave(){
 let G=game;
 if(G.next<G.waves.length&&(G.next===0||player.x>=G.waves[G.next].x)&&G.enemies.filter(e=>!e.corpse).length+G.spawns.length<4){
  let w=G.waves[G.next++];
  [...w.pattern].forEach((ch,i)=>{
   let back=ch===ch.toUpperCase(),name={r:'red',g:'green',b:'blue',v:'violet'}[ch.toLowerCase()];
   G.spawns.push({name,back,delay:i*32+1})
  })
 }
 for(let i=G.spawns.length-1;i>=0;i--){
  let s=G.spawns[i];
  if(--s.delay<=0){
   let x=G.cam+(s.back?-12:W+11);
   if(G.next===1)x=G.cam+320;
   foe(s.name,x,s.back?1:-1);G.spawns.splice(i,1)
  }
 }
 if(G.next===G.waves.length&&G.cam===G.length&&G.enemies.length===0&&!G.spawns.length&&!G.shots.length&&!G.boss){
  G.checkpoint=true;spawnBoss()
 }
}
function spawnBoss(){
 let G=game;
 G.cam=G.length;G.chain=G.chainT=0;
 G.boss=foe(chiefs[G.stage],G.cam+307,-1,true);
 G.time=max(G.time,60*55);player.x=G.cam+86;player.dir=1;player.h=player.v=player.stun=player.bump=0;player.pose='idle';player.move=null;player.duck=false;
 player.life=min(100,player.life+25);G.shots=[];G.bonuses=[];
 sfx('boss');change('boss')
}
function respawn(){
 let G=game;
 G.lives--;G.enemies=G.enemies.filter(e=>!e.corpse);G.shots=[];G.sparks=[];G.texts=[];G.quake=G.hit=G.freeze=G.chain=G.chainT=0;
 spawnPlayer(G.cam+95,min(100,player.chi+25));player.immune=100;G.time=max(60*60,G.time);
 if(G.checkpoint){G.enemies=[];spawnBoss();return}
 for(let e of G.enemies){
  e.x=G.cam+(e.x<player.x?-21:W+8)+e.dir*5;e.h=e.v=e.stun=e.bump=0;e.mode='chase';e.clock=0;e.pose='idle'
 }
 G.banner=54;change('play')
}
function effect(x,h,c=gold,k=8){
 for(let i=0;i<k;i++){
  let a=i*PI*2/k,v=1.4+Math.random()*2.2;
  game.sparks.push({x,h,vx:cos(a)*v,vh:sin(a)*v+.55,c:i%3===2?ivory:c,t:8+floor(Math.random()*6),len:1+(i%3)})
 }
}
function note(x,h,text,c=ivory,duration=40){game.texts.push({x,h,text,c,t:duration})}
function atmosphere(){
 let G=game;
 for(let p of G.sparks){p.x+=p.vx;p.h+=p.vh;p.vh-=.15;p.t--}
 for(let p of G.texts){p.h+=.37;p.t--}
 G.sparks=G.sparks.filter(p=>p.t>0);G.texts=G.texts.filter(p=>p.t>0);
 if(G.quake)G.quake--;if(G.hit)G.hit--;if(G.banner)G.banner--
}
function hurt(damage,direction){
 let p=player,G=game;
 if(p.immune>0||p.life<=0||p.move==='burst'||state!=='play')return false;
 p.life=max(0,p.life-damage);p.stun=17;p.bump=direction*2.7;p.immune=63;p.move=null;p.bufT=0;p.pose='hit';p.duck=false;
 p.chi=min(100,p.chi+9);
 G.chain=G.chainT=0;G.quake=6;G.hit=7;G.freeze=4;effect(p.x,p.h+25,red,9);sfx('hurt');return true
}
function gain(amt){
 let p=player;if(p.chi<100&&p.chi+amt>=100){note(p.x,55+p.h,'CHI READY',aqua,58);sfx('ready')}
 p.chi=min(100,p.chi+amt)
}
function hitEnemy(e,move,dir){
 let p=player,G=game,m=moves[move],burst=move==='burst';
 if(e.immune||e.corpse||p.struck.has(e))return;
 p.struck.add(e);
 let armor=e.boss&&e.mode==='attack'&&['rush','pounce','slide','quake','dash'].includes(e.attack)&&!burst;
 let damage=m.damage;
 e.life=max(0,e.life-damage);e.blink=5;e.immune=e.boss?12:6;
 e.bump=dir*(e.boss?1.9:3);
 if(!armor){
  e.stun=e.boss?10:17;e.mode='chase';e.pose='hit';e.clock=0;
  if(e.boss)e.cool=min(7,e.cool)
 }
 G.chain=G.chainT>0?G.chain+1:1;G.chainT=94;G.longest=max(G.chain,G.longest);
 if(!burst)gain(e.boss?9:move==='punch'||move==='low'?16:13);
 let dead=e.life<=0,points=(dead?(e.boss?2000:e.type==='red'?100:200):50)+min(10,G.chain-1)*10;
 G.score+=points;
 G.freeze=max(G.freeze,e.boss&&dead?10:burst||damage>=3?5:3);G.quake=max(G.quake,burst?8:damage>=3?4:2);
 effect(e.x-dir*6,e.h+clamp(p.h+m.y-e.h,8,40),burst?aqua:gold,burst?14:9);
 sfx(dead?'ko':'hit');
 if(dead){
  e.corpse=1;e.v=3.3;e.bump=dir*3.4;e.pose='fall';e.stun=0;e.h=max(e.h,1);
  G.kos++;G.killed++;note(e.x,e.h+46,String(points),gold);
  if(!e.boss&&G.killed%6===0)G.bonuses.push({x:e.x,h:16,v:3.2,t:530});
  if(e.boss){
   G.shots=[];G.bonus=Math.ceil(G.time/60)*10+player.life*10;G.score+=G.bonus;record();change('clear');sfx('clear')
  }
 }
}
function beginMove(name){
 let p=player;
 p.move=name;p.mt=0;p.struck.clear();p.bufT=0;
 if(name==='burst'){
  p.chi=0;p.immune=max(p.immune,40);effect(p.x,p.h+25,aqua,18);sfx('burst');game.quake=8
 }else sfx(name==='kick'||name==='sweep'||name==='fly'?'kick':'punch')
}
function strike(){
 let p=player,m=moves[p.move],burst=p.move==='burst';
 if(!m||p.mt<m.start||p.mt>m.end)return;
 let reach=burst?min(m.reach,28+(p.mt-4)*10):m.reach;
 for(let e of game.enemies){
  let dx=(e.x-p.x)*p.dir,y=p.h+m.y-e.h,low=e.pose==='slide'||e.pose==='duck'||e.pose==='sweep';
  if(burst?abs(dx)<reach:dx>=-5&&dx<reach+(e.boss?4:0)&&y>=-3&&y<=(low?23:e.boss?56:46))
   hitEnemy(e,p.move,Math.sign(e.x-p.x)||p.dir)
 }
 for(let s of game.shots){
  let dx=(s.x-p.x)*p.dir;
  if(s.dead||(!burst&&s.kind==='wave'))continue;
  if(burst?abs(dx)<reach+5:dx>=-4&&dx<reach&&abs(p.h+m.y-s.h)<11){
   s.dead=true;effect(s.x,s.h,aqua);game.score+=50;if(!burst)gain(7);sfx('hit')
  }
 }
}
function movePlayer(){
 let p=player,G=game,dx=Number(has('right'))-Number(has('left'));
 if(p.immune)p.immune--;if(p.stun)p.stun--;
 if(tap('up'))p.jumpBuffer=8;
 if(p.jumpBuffer>0)p.jumpBuffer--;
 if(tap('kick')||tap('punch')){p.buffer=tap('kick')?'kick':'punch';p.bufT=10}
 if(p.bufT)p.bufT--;
 if(!p.stun){
  if(!p.move&&dx)p.dir=dx;
  p.duck=!p.h&&has('down')&&(!p.move||['low','sweep'].includes(p.move));
  if(p.jumpBuffer&&!p.h&&!p.move){p.jumpBuffer=0;p.v=5.9;p.h=.1;p.duck=false;sfx('jump')}
  if(p.chi>=100&&((has('kick')&&has('punch'))||tap('burst'))&&p.move!=='burst')beginMove('burst');
  if(!p.move){
   let action=p.bufT?p.buffer:has('kick')?'kick':has('punch')?'punch':'';
   if(action)beginMove(action==='kick'?(p.h?'fly':p.duck?'sweep':'kick'):(p.h?'airfist':p.duck?'low':'punch'))
  }
  let speed=p.h?1.87:p.move?0.66:p.duck?0:1.91;
  if(p.move==='burst')speed=0;
  p.walking=dx!==0&&!p.move&&!p.h&&!p.duck;
  if(p.walking)p.walk++;p.x+=speed*dx;
  p.pose=p.h?'jump':p.duck?'duck':p.walking?'walk':'idle';
  if(p.move){
   let m=moves[p.move];p.mt++;
   p.pose=p.mt<m.start?(p.move==='kick'||p.move==='fly'?'coil':p.duck?'duck':'wind'):p.mt<=m.end?p.move:(p.h?'jump':p.duck?'duck':'idle');
   strike();
   if(p.mt>=m.length)p.move=null
  }
 }else p.pose='hit';
 p.x+=p.bump;p.bump*=.86;
 if(p.h>0||p.v>0){
  p.h+=p.v;p.v-=.32;
  if(p.h<=0){p.h=p.v=0;if(p.move==='fly'||p.move==='airfist')p.move=null}
 }
 p.x=clamp(p.x,G.cam+16,G.cam+W-16);
 G.cam=clamp(p.x-138,G.cam,G.length)
}
function projectile(e,h,speed,kind='star'){
 game.shots.push({x:e.x+e.dir*18,h,vx:e.dir*speed,kind,dead:false});sfx('throw')
}
function warning(e,attack,duration){
 e.mode='wind';e.clock=duration;e.attack=attack;e.hit=false;e.pose=['slide','sweep','pounce','quake'].includes(attack)?'duck':'wind'
}
function commit(e){
 let a=e.attack;
 e.mode='attack';e.clock=({rush:30,throw:16,double:30,slide:32,leap:34,pounce:36,quake:38,dash:21})[a]||12;
 if(a==='throw'||a==='double'){projectile(e,34,e.boss?3.2:2.7);e.throws++}
 if(a==='leap'||a==='pounce'||a==='quake'){e.v=a==='quake'?5.8:5.3;e.h=.1;sfx('jump')}
 if(['rush','dash','slide'].includes(a))sfx('kick')
}
function bossTactics(e,dist){
 let n=game.stage,low=e.life<e.total/2;
 let script=[
  ['rush','quake','rush','punch'],
  ['slide','throw','leap','slide'],
  ['double','dash','throw','double'],
  ['pounce','quake','pounce','dash'],
  ['dash','double','slide','quake','pounce','rush']
 ][n];
 if(e.cool)return false;
 let attack=script[e.attempt%script.length];
 if(dist<45&&e.attempt%3===1)attack=n===1?'sweep':'punch';
 if(attack==='punch'&&dist>43)return false;
 if(dist>195&&attack!=='double'&&attack!=='throw')return false;
 e.attempt++;
 warning(e,attack,(attack==='punch'?19:33)-2*n-(low?4:0));return true
}
function enemyAI(e){
 let G=game,p=player,dx=p.x-e.x,d=abs(dx),n=G.stage,dir=dx>=0?1:-1;
 if(e.corpse){
  e.corpse++;if(e.blink)e.blink--;e.x+=e.bump;e.h+=e.v;e.v-=.32;
  if(e.h<0){e.h=0;e.bump*=.66;e.v=0}return
 }
 if(e.blink)e.blink--;if(e.immune)e.immune--;if(e.cool)e.cool--;
 e.x+=e.bump;e.bump*=.83;
 if(e.stun){e.stun--;e.pose='hit'}
 else if(e.mode==='chase'){
  e.dir=dir;e.pose='walk';e.walk++;
  let acted=false,fast=1+.055*n;
  if(e.boss)acted=bossTactics(e,d);
  else if(!e.cool){
   if(e.type==='blue'&&d<191&&d>67&&e.throws<1){warning(e,'throw',28);acted=true}
   else if(e.type==='green'&&d<124&&d>35){warning(e,'slide',23);acted=true}
   else if(e.type==='violet'&&d<134&&d>41){warning(e,'leap',19);acted=true}
   else if(d<=36){warning(e,e.type==='green'?'sweep':'punch',19-n*2);acted=true}
  }
  if(!acted){
   if(d>28)e.x+=dir*fast*(e.boss?1.17:e.type==='green'?1.38:e.type==='red'?1.14:1.02);
   else e.pose='idle'
  }
 }else if(e.mode==='wind'){
  if(--e.clock<=0)commit(e)
 }else if(e.mode==='attack'){
  let a=e.attack,u=e.dir,melee=true,height=29,reach=e.boss?47:36;
  e.pose='punch';
  if(a==='throw'||a==='double'){
   melee=false;if(a==='double'&&e.clock===15)projectile(e,10,3.2)
  }else if(a==='slide'||a==='sweep'){
   e.pose=a;height=6;reach=42;if(a==='slide')e.x+=u*(e.boss?4.25:3.52)
  }else if(a==='rush'||a==='dash'){
   e.x+=u*(a==='dash'?6.2:4.6);height=22;e.pose=a==='dash'?'kick':'thrust';reach=42
  }else if(a==='leap'||a==='pounce'||a==='quake'){
   e.pose=a==='quake'?'jump':'fly';height=14;reach=40;e.x+=u*(a==='quake'?1.1:a==='leap'?2.88:3.6);
   if(a==='quake'){
    melee=false;
    if(e.clock===1){e.h=e.v=0;for(let dir of [-1,1])projectile({...e,dir},6,3,'wave');G.quake=8;effect(e.x,0,gold,12);sfx('hurt')}
   }
  }
  let delta=(p.x-e.x)*u,vert=e.h+height-p.h;
  if(melee&&!e.hit&&delta>=-10&&delta<=reach&&vert>=-1&&vert<=(p.duck?24:43)){
   if(hurt(e.boss?15+n:9+n,u))e.hit=true
  }
  if(--e.clock<=0){
   e.mode='wait';e.clock=e.boss?32-n*2:24;
   e.pose='idle';e.cool=e.clock+(e.boss?9:17)
  }
 }else{
  e.pose='idle';if(--e.clock<=0)e.mode='chase'
 }
 if(e.h>0){e.h+=e.v;e.v-=.32;if(e.h<0)e.h=e.v=0}
 if(e.boss)e.x=clamp(e.x,G.cam+21,G.cam+W-21);
 else if(e.x<G.cam-48)e.x=G.cam-48;
 if(e.h<19&&p.h<23&&abs(e.x-p.x)<19&&e.mode!=='attack'&&!e.stun){
  let dir=e.x<p.x?-1:1;
  e.x=p.x+dir*19;if(e.boss)e.x=clamp(e.x,G.cam+20,G.cam+W-20)
 }
}
function updateBattle(){
 let G=game,p=player;
 if(G.freeze>0){G.freeze--;return}
 G.frame++;G.time--;atmosphere();
 if(G.chainT>0)G.chainT--;
 movePlayer();if(state!=='play')return;
 for(let e of G.enemies)enemyAI(e);
 G.enemies=G.enemies.filter(e=>!e.corpse||e.corpse<33);
 for(let i=0;i<G.enemies.length;i++)for(let j=i+1;j<G.enemies.length;j++){
  let a=G.enemies[i],b=G.enemies[j];
  if(a.corpse||b.corpse||a.mode!=='chase'||b.mode!=='chase')continue;
  let dist=a.x-b.x;
  if(abs(dist)<23){let f=(23-abs(dist))*.29*(dist>=0?1:-1);a.x+=f;b.x-=f}
 }
 for(let s of G.shots){
  if(s.dead)continue;
  s.x+=s.vx;
  if(abs(s.x-p.x)<10&&s.h>=p.h-2&&s.h<=p.h+(p.duck?24:42)){
   hurt(s.kind==='wave'?15:10,Math.sign(s.vx));s.dead=true
  }
 }
 G.shots=G.shots.filter(s=>!s.dead&&s.x>G.cam-24&&s.x<G.cam+W+24);
 for(let item of G.bonuses){
  item.t--;item.h+=item.v;item.v-=.24;if(item.h<9){item.h=9;item.v=0}
  if(abs(item.x-p.x)<21&&p.h<item.h+4){
   item.t=0;let heal=min(20,100-p.life);
   if(heal){p.life+=heal;note(p.x,p.h+48,'+'+heal,aqua)}else{G.score+=300;note(p.x,p.h+48,'300',gold)}
   sfx('ready')
  }
 }
 G.bonuses=G.bonuses.filter(i=>i.t>0&&i.x>G.cam-14);
 if(p.life<=0||G.time<=0){p.pose='fall';record();sfx('loss');change('ko');return}
 if(!G.boss)wave()
}
function stepGame(){
 tick++;age++;
 switch(state){
 case 'intro':if(age>=95||tap('punch')||tap('kick')){game.banner=55;change('play')}break;
 case 'boss':if(age>=90||tap('punch')||tap('kick')){change('play')}break;
 case 'play':updateBattle();break;
 case 'ko':if(age>=95){if(game.lives>1)respawn();else change('over')}break;
 case 'clear':
  if(age<36){enemyAI(game.boss);atmosphere()}
  if(age>=170||(age>=50&&(tap('kick')||tap('punch'))))advance();break
 }
 pressed.clear()
}
function advance(){
 if(game.stage===4){record();change('win')}
 else{game.carry=player.chi;game.stage++;newStage()}
}
