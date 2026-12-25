// Arcade overlay, stage cards and controls.
function meter(x,y,w,h,value,colors,div=10){
 box(x-1,y-1,w+2,h+2,'#514064');box(x,y,w,h,'#2b203c');
 let length=rnd(clamp(value,0,1)*w);box(x,y,length,h,colors[1]);box(x,y,length,1,colors[0]);box(x,y+h-1,length,1,colors[2]);
 if(div)for(let i=1;i<div;i++)box(x+i*w/div,y,1,h,ink)
}
function hud(){
 let G=game,p=player,w=worlds[G.stage];
 box(0,0,W,27,black);box(0,26,W,1,'#6f3852');
 // Tiny portrait
 box(6,4,19,18,'#553249');box(7,5,17,16,'#242347');
 let [c,b,a,r,d,f,s,z,h,l]=suits.hero;art(faces.hero,8,6,{k:'#07081a',h,l,c,b,a:z,f,s,r,d,w:ivory});
 tiny('X'+G.lives,29,5,gold);tiny('LIFE',45,5,ivory);tiny('CHI',47,15,aqua);
 meter(64,4,87,6,p.life/100,p.life<26&&tick%20<9?[ivory,'#ff9a68',red]:['#ffbb78','#f5453d','#aa213a']);
 meter(64,15,87,5,p.chi/100,p.chi>=100&&tick%26<12?[ivory,gold,'#ea772c']:['#90fff5','#2ddfcf','#1884a9'],5);
 if(p.chi===100){tiny(activeTouch?'MAX':'Z+X',29,15,tick%36<18?aqua:ivory)}
 tiny('TIME',192,3,gold,'center',2);type(pad(G.time/60,3),192,10,G.time<900?red:ivory,2,'center');
 if(G.boss){
  tiny('BOSS',238,4,red);type(w.boss,376,3,ivory,1,'right',2);
  meter(238,14,138,6,G.boss.life/G.boss.total,['#ffc862','#ee3541','#a41c3f'])
 }else{
  tiny('STAGE '+(G.stage+1),233,5,gold);type(w.name,377,4,ivory,1,'right',1);
  let v=clamp(G.cam/G.length,0,1);
  box(235,17,139,2,'#514064');box(235,17,139*v,2,'#fe7e40');
  for(let i=0;i<6;i++){let x=235+27.6*i;box(x,16,3,4,i/5<=v?gold:'#947091')}
  let x=235+v*139;poly(gold,x,13,x+4,17,x,22,x-4,17);px(x,17,ivory)
 }
 box(0,199,W,17,black);box(0,199,W,1,'#533252');
 tiny('SCORE',8,206,'#ff9760');type(pad(G.score),36,205,ivory);
 tiny('HI',89,206,gold);type(pad(max(best,G.score)),104,205,ivory);
 if(G.chainT&&G.chain>1&&p.chi<100)type(G.chain+' HIT',193,205,gold,1,'center',2);
 else if(p.chi===100)tiny(activeTouch?'FIST + KICK':'Z + X  BURST',204,206,aqua,'center');
 else if(G.boss)tiny('DUEL',193,206,red,'center',2);
 else tiny('KO '+pad(G.killed,2),193,206,'#b698bd','center',2);
 if(!activeTouch)tiny('P PAUSE',302,206,'#ccacc7','right')
}
function icons(showPause){
 let y=207,x=347;
 if(showPause){
  if(state==='pause')arrow(322,y-4,gold);else{box(322,y-4,3,9,ivory);box(327,y-4,3,9,ivory)}
 }
 box(x-6,y-2,4,5,ivory);poly(ivory,x-4,y-2,x+1,y-6,x+1,y+7,x-4,y+3);
 if(muted){line(x+3,y-2,x+7,y+2,red);line(x+7,y-2,x+3,y+2,red)}
 else{box(x+3,y-2,1,5,ivory);box(x+5,y-3,1,7,ivory);px(x+4,y-4,ivory);px(x+4,y+4,ivory)}
 for(let i of [-1,1])for(let j of [-1,1]){
  let a=371+5*i,b=y+4*j;box(a,b,-i*4,1,ivory);box(a,b,1,-j*4,ivory)
 }
}
function drawBurst(p,x,y){
 let stage=clamp((p.mt-4)/13,0,1);
 for(let j=0;j<3;j++){
  let t=stage-j*.11;if(t<0||t>=1)continue;
  let rad=rnd(12+t*110);
  for(let i=0;i<124;i++){
   let a=2*PI*i/124;
   box(x+cos(a)*rad,y-22+sin(a)*rad*.65,2,2,j===0?ivory:aqua)
  }
 }
}
function paintBattle(){
 let G=game,p=player,cam=rnd(G.cam),n=G.stage,t=G.frame;
 g.save();
 if(G.quake&&state==='play')g.translate((tick%3-1)*min(3,Math.ceil(G.quake/3)),tick%2?1:-1);
 background(n,cam,false,t);bridge(n,cam,t);platform(n,cam,false);
 if(n===2){
  for(let x=20-mod(cam,160)-160;x<W;x+=160){
   for(let u=0;u<160;u+=2)box(x+u,30+12*sin(PI*u/160),2,2,ink);
   for(let j=1;j<6;j++)lantern(x+27*j,38+13*sin(j*PI/6),1,t)
  }
 }
 if(n===4)for(let x=20-mod(cam,224);x<W+60;x+=224)for(let d of [-1,1])lantern(x+d*40,53,1,t);
 particles(n,t,cam);
 let px1=rnd(p.x-cam),py=rnd(ground-p.h);
 if(!G.boss&&state==='play'&&G.enemies.some(e=>!e.corpse&&e.x<G.cam+3)&&!G.enemies.some(e=>!e.corpse&&e.x>p.x)){
  let left=G.enemies.filter(e=>!e.corpse&&e.x<p.x).length;
  if(left&&tick%52<33){label('FOES',41,59,gold,1,1,0);arrow(19,58,gold,-1)}
 }else if(!G.boss&&t%62<41&&state==='play'&&(G.frame<230||!G.enemies.length)){
  label('GO',349,58,gold,1,1,1);arrow(362,57,gold)
 }
 for(let item of G.bonuses){
  if(item.t<100&&item.t%10>5)continue;
  let x=item.x-cam,y=ground-item.h+sin(t*.1)*2;
  oval(x,y,7,7,ink);oval(x,y,6,6,aqua);oval(x,y,5,5,'#1b6e70');
  box(x-1,y-3,3,7,ivory);box(x-3,y-1,7,3,ivory);if(t%32<14)flare(x+5,y-5,2)
 }
 for(let e of [...G.enemies,p]){
  if(e.corpse>=32)continue;oval(e.x-cam,ground+1,e.boss?22:16,2,'#281630')
 }
 for(let e of G.enemies){
  if(e.corpse>=32||(e.corpse>=22&&e.corpse%4===0))continue;
  let x=rnd(e.x-cam),y=rnd(ground-e.h),size=e.boss?1.27:1;
  if(x<-65||x>W+65)continue;
  if(e.mode==='wind'&&!e.corpse){
   let q=e.attack==='slide'||e.attack==='sweep',color=q?aqua:gold,u=y-(q?37:e.boss?72:58);
   if(e.clock%10<7){box(x-3,u-2,7,11,ink);type('!',x,u,color,1,'center',1,1)}
   if(e.clock<12)flare(x+15*e.dir,y-(q?10:31),3,color)
  }
  fighter(e.type,e.pose,x,y,e.dir,e.pose==='walk'?floor(e.walk/7)%4:floor(t/19)%2,size,e.blink>=3,-min(1,e.corpse/15)*1.24);
  if(e.type==='violet'&&e.life<e.total&&!e.corpse)meter(x-9,y-50,18,3,e.life/e.total,[gold,red,'#89162e'],0)
 }
 if(p.chi===100){
  for(let i=0;i<7;i++){
   let a=i*.89+t*.04;px(px1+cos(a)*18,py-mod(7*i+t*.35,40),aqua)
  }
 }
 if(state!=='ko'||age%8<6){
  let ko=state==='ko',pose=state==='clear'?'burst':p.pose;
  if(p.immune<1||p.stun||p.immune%6>=2||state!=='play')
   fighter('hero',pose,px1,ko?py-10*sin(min(age/30,1)*PI)+min(age*.42,12):py,p.dir,pose==='walk'?floor(p.walk/6)%4:floor(t/21)%2,1,p.stun>14,ko?-min(1,age/22)*1.47:0)
 }
 if(state!=='clear'&&p.move==='burst')drawBurst(p,px1,py);
 for(let shot of G.shots){
  let x=rnd(shot.x-cam),y=ground-shot.h;
  if(shot.kind==='star'){
   for(let i=0;i<4;i++){
    let a=i*PI/2+t*.46;
    line(x,y,x+6*cos(a),y+6*sin(a),ink,3);line(x+1,y+1,x+6*cos(a)+1,y+6*sin(a)+1,ivory,1)
   }
   box(x-1,y-1,4,4,gold);box(x,y,2,2,ink)
  }else{
   poly(red,x-10,y+6,x-3,y-10,x+1,y-4,x+3,y-15,x+10,y+6);poly(gold,x-7,y+6,x,y-6,x+5,y+6);px(x+1,y,ivory)
  }
 }
 for(let a of G.sparks)line(a.x-cam,ground-a.h,a.x-cam-a.vx,ground-a.h+a.vh,a.c,a.len);
 for(let q of G.texts)label(q.text,clamp(q.x-cam,32,352),ground-q.h,q.c,1,1,0);
 g.restore();
 if(G.hit>4&&state==='play'){g.globalAlpha=.14;box(0,29,W,170,red);g.globalAlpha=1}
 hud();
 if(state==='play'&&G.banner)label(G.frame>0&&G.frame<60?'FIGHT!':'READY',192,76,ivory,2);
 if(state==='intro'||state==='boss'){
  let boss=state==='boss',w=worlds[n];
  box(52,55,280,54,ink);box(56,58,272,1,'#b24542');box(56,105,272,1,'#b24542');
  type(boss?'GATEKEEPER':'STAGE 0'+(n+1),192,64,boss?red:gold,1,'center',3);
  type(boss?w.boss:w.name,192,80,ivory,2,'center',1,1)
 }
 if(state==='ko')label(G.time<=0?'TIME UP':'K.O.',192,77,gold,2);
 if(state==='clear'&&age>22){
  panel(78,54,228,64);label('STAGE CLEAR',192,65,gold,2);
  type('BONUS  '+pad(G.bonus),192,93,ivory,1,'center',2)
 }
}
function shade(opacity=.67){g.globalAlpha=opacity;box(0,0,W,H,'#080622');g.globalAlpha=1}
function panel(x,y,w,h){
 box(x+2,y+4,w,h,'#3b112e');box(x,y,w,h,ink);box(x+2,y+2,w-4,h-4,'#ca573c');box(x+3,y+3,w-6,h-6,'#211735');box(x+5,y+5,w-10,h-10,'#120f29');
 for(let i of [x+3,x+w-4])for(let j of [y+3,y+h-4])flare(i,j,2,gold)
}
function guide(t){
 background(0,0,true,t);bridge(0,0,t,true);platform(0,0,true);shade(.45);panel(25,10,334,185);
 type('HOW TO PLAY',192,22,gold,2,'center',1,1);
 type('CROSS FIVE GATES AND DEFEAT RED TIGER',192,45,ivory,1,'center');
 box(46,59,292,1,'#69304a');
 let rows=activeTouch?[['LEFT / RIGHT','MOVE'],['UP / DOWN','JUMP / DUCK'],['FIST / KICK','ATTACK'],['DOWN + KICK','SWEEP'],['UP + KICK','FLYING KICK'],['FIST + KICK','CHI BURST']]:[['ARROWS / WASD','MOVE / JUMP / DUCK'],['Z / X','PUNCH / KICK'],['DOWN + X','LOW SWEEP'],['UP + X','FLYING KICK'],['Z + X','CHI BURST'],['P / M / F','PAUSE / SOUND / FULL']];
 for(let i=0;i<rows.length;i++){
  let y=68+i*13;type(rows[i][0],168,y,gold,1,'right',2);
  type(rows[i][1],189,y,ivory,1,'left',1)
 }
 box(46,148,292,1,'#69304a');
 tiny('LAND HITS TO FILL CHI. BURST HITS BOTH SIDES.',192,155,aqua,'center',2);
 tiny('DUCK HIGH STARS AND JUMP LOW ATTACKS.',192,166,ivory,'center',2);
 menuRow('BACK',192,179,true,1,t);icons(false)
}
function dialog(t,heading,items,desc=''){
 shade();let y=items.length===3?39:48;panel(73,y,238,216-y*2);
 type(heading,192,y+15,gold,2,'center',1,1);
 if(desc)type(desc,192,y+41,ivory,1,'center',2);
 for(let i=0;i<items.length;i++)menuRow(items[i],192,y+61+i*20,selection===i,1,t)
}
function render(){
 if(state==='title'){titleScreen(tick,selection,best);icons(false);return}
 if(state==='guide'){guide(tick);return}
 if(state==='win'){
  background(0,0,true,tick);bridge(0,0,tick,true);platform(0,0,true);
  fighter('hero','burst',192,180,1,floor(tick/18)%2,2);particles(0,tick,0,true);
  label('VICTORY',192,19,gold,2);label('THE FIVE GATES ARE FREE',192,46,ivory);
  label('SCORE '+pad(game.score),192,65,ivory,1,2,0);
  label('BEST CHAIN '+game.longest,192,79,aqua,1,1,0);menuRow('TITLE SCREEN',192,188,true,1,tick);icons(false);return
 }
 paintBattle();
 if(state==='pause')dialog(tick,'PAUSED',['RESUME','HOW TO PLAY','QUIT TO TITLE'],'STAGE '+(game.stage+1)+'   '+worlds[game.stage].name);
 if(state==='over')dialog(tick,'GAME OVER',['CONTINUE','TITLE SCREEN'],'SCORE  '+pad(game.score));
 icons(state==='play'||state==='pause')
}
