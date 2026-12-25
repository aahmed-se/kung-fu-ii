// Palettes from the river at dusk to the Tiger's moonlit temple.
const worlds=[
 {name:'Sunset Pier',boss:'Iron Ox',sky:['#241b58','#503181','#a13a7b','#e25265','#fb7453','#ff9c54','#ffd173'],mist:['#cb4e61','#9b3864','#622754','#39204b','#211536'],sun:'#fff1a1',shine:'#ffb25e',wood:['#511328','#9e2936','#e44839','#ff9e46'],tile:['#171128','#3d2240','#633248','#af5551','#f7935f']},
 {name:'Bamboo Pass',boss:'Jade Viper',sky:['#0b1936','#0a354c','#0d616a','#1b8883','#45b59b','#9bd49a','#f4e899'],mist:['#5baf8c','#2a907c','#12626a','#123d4f','#102637'],sun:'#fff6b7',shine:'#b5e492',wood:['#10272d','#134846','#28735b','#76ac6a'],tile:['#0b1a2c','#153345','#25505a','#317363','#69bf87']},
 {name:'Lantern Row',boss:'Silk Fang',sky:['#170f3f','#271f62','#4c3082','#964685','#d8486d','#fe7858','#ffc669'],mist:['#b84971','#763573','#44265d','#271d49','#181332'],sun:'#ffcc81',shine:'#f58163',wood:['#4f1435','#8d2244','#df4040','#fa8a42'],tile:['#160f2a','#2e2046','#57325c','#89546c','#f58865']},
 {name:'Frost Peak',boss:'Storm Hawk',sky:['#141a40','#273976','#345faf','#5187c9','#7dc3e6','#abdff6','#f0f8ff'],mist:['#8dbede','#618dc2','#3b619c','#284277','#18274c'],sun:'#faffee',shine:'#c1effc',wood:['#211b37','#5a2747','#a34550','#f9915b'],tile:['#151835','#25305d','#395185','#6286b1','#d2eeff']},
 {name:'Tiger Keep',boss:'Red Tiger',sky:['#110d28','#201337','#44204a','#842047','#c02642','#e24837','#ff9149'],mist:['#ae303f','#7e263f','#491936','#2c1531','#180f26'],sun:'#ff8753',shine:'#f14542',wood:['#4d112b','#8d1538','#d43734','#ff8a34'],tile:['#110f23','#281a39','#492045','#8f3148','#df6649']}
].map(w=>({...w,name:w.name.toUpperCase(),boss:w.boss.toUpperCase()}));
const layers=new Map();
function mix(c,d,t){
 let a=parseInt(c.slice(1),16),b=parseInt(d.slice(1),16);
 return '#'+[16,8,0].map(s=>rnd(((a>>s)&255)*(1-t)+((b>>s)&255)*t).toString(16).padStart(2,'0')).join('')
}
function bank(x,y,len,h,c,r){
 let u=x;
 while(u<x+len){
  let w=rnd(3+r()*len*.29),ht=rnd(h*(.15+.85*r())*sin(PI*(u-x)/len));
  oval(u,y-ht*.5,w,max(1,ht*.6),c);
  u+=w*.9
 }
 box(x-len*.18,y+1,len*1.25,1,c)
}
function pagoda(x,y,tiers,scale,c,edge,light){
 let r=rng(x*x+y);
 function b(dx,dy,w,h,col){box(x+dx*scale,y+dy*scale,max(1,scale*w),max(1,scale*h),col)}
 function p(col,...a){poly(col,...a.map((v,i)=>(i%2?y:x)+v*scale))}
 for(let i=0;i<tiers;i++){
  let w=28-i*3,h=-i*17,d=w*.61;
  b(-d,h-14,d*2,15,c);b(-d-2,h-2,d*2+4,3,c);
  for(let j=-d+2;j<d-1;j+=4){b(j,h-9,2,6,edge);if(light&&r()>.24)b(j,h-8,1.4,3+r()*2,light)}
  b(-d-1,h-4,d*2+2,1,c);
  b(-w+4,h-11,2*w-8,2,c);
  for(let z of [-1,1]){
   p(c,0,h-12,0,h-22,z*9,h-17,z*(w-4),h-13,z*(w+1),h-16,z*(w-2),h-11,z*(w-7),h-9,0,h-9);
   line(x+z*(w-3)*scale,y+(h-13)*scale,x+z*7*scale,y+(h-17)*scale,edge);
   b(z*w-.5,h-17,1,3,c);b(z*(w-6)-1,h-9,2,2,c)
  }
  if(i==tiers-1){
   p(c,-10,h-16,0,h-29,10,h-16);b(-.8,h-43,1.6,18,c);
   for(let j=0;j<3;j++)b(-2,h-30-j*3,4,1.4,c)
  }
 }
}
function pine(x,y,h,c,r){
 box(x-1,y-h,2,h,c);
 for(let j=0;j<8;j++){
  let p=j*.105,u=h*(.05+p*.28)*(r()*.3+.8),v=y-h+p*h;
  poly(c,x,v-2,x-u,v+h*.18,x-u*.26,v+h*.15,x,v+h*.21,x+u,v+h*.2,x+u*.62,v+h*.1)
 }
}
function bamboo(x,y,h,c,edge,r){
 let lean=floor(16*r())-8;
 for(let i=0;i<h;i+=23){
  let u=x+lean*i/h,v=y-i;
  line(u,v,u+lean*22/h,v-21,c,4);line(u,v-2,u+lean*21/h,v-21,edge);
  box(u-1,v-1,6,2,c);
  if(r()>.45)continue;
  let d=r()>.5?1:-1;
  line(u,v,u+22*d,v-16,c);
  for(let j=0;j<6;j++){
   let q=j*4,e=j%2?12:-7;
   poly(c,u+q*d,v-q*.72,u+(q+8)*d,v-q*.72+e*.55-2,u+(q+10)*d,v-q*.72+e,u+(q+5)*d,v-q*.72+e*.5+1)
  }
 }
}
function ridge(w,y,amp,c,seed,snow=false){
 let r=rng(seed),nodes=seq(16,()=>r()*amp);
 let last;
 for(let i=0;i<w;i++){
  let t=i/w*16,j=floor(t),a=nodes[j],b=nodes[(j+1)%16],
   ht=rnd(y-a-(b-a)*(t-j)+2*sin(i*.21+seed)+sin(i*.6)+r()*1.8);
  box(i,ht,1,190-ht,c);
  if(snow&&ht<y-amp*.64)box(i,ht,1,max(0,(y-amp*.64-ht)*.7+sin(i*.44)*3+r()*3),snow);
  if(last&&last<ht-1)box(i,ht-1,1,2,c);last=ht
 }
}
function skyLayer(n,title){
 let w=worlds[n],r=rng(472+n);
 return surface(W,H,()=>{
  let sky=title?['#241543','#432072','#8f2a72','#de4261','#ff7045','#ffa044','#ffd779']:w.sky;
  for(let y=0;y<174;y+=4){
   let v=min(5.99,y/154*6);box(0,y,W,4,mix(sky[floor(v)],sky[floor(v)+1],v%1))
  }
  for(let i=0;i<55;i++){
   let x=r()*W,y=r()*81;
   if(i%13===0)flare(x,y,1,'#ffdaab');else px(x,y,mix(sky[1],ivory,r()*.74))
  }
  for(let k=0;k<18;k++){
   let x=r()*470-45,y=32+r()*83,t=y/154*6,c=mix(sky[floor(t)-1],sky[floor(t)],r());
   bank(x,y,22+r()*65,5+r()*8,c,r);
   box(x-6,y+4,8+r()*47,1,mix(c,w.shine,.54))
  }
  let sx=title?192:[263,89,280,164,206][n],sy=title?129:[112,92,94,85,102][n],rad=title?46:[35,28,33,24,42][n];
  for(let i=3;i>0;i--){g.globalAlpha=.08;oval(sx,sy,rad+i*5,rad+i*5,w.sun)}g.globalAlpha=1;
  for(let y=-rad;y<=rad;y++){
   let u=floor(Math.sqrt(rad*rad-y*y));
   if(y>7&&y%7===0)continue;
   box(sx-u,sy+y,u*2+1,1,mix(w.sun,w.shine,clamp((y+8)/rad,0,1)))
  }
  for(let k=0;k<15;k++){
   let x=r()*450-50,y=88+r()*48;
   if(abs(x-sx)<rad+22)continue;
   bank(x,y,28+r()*52,4+r()*6,mix(sky[3],w.shine,r()*.8),r);
   box(x-5,y+3,11+r()*38,1,w.shine)
  }
  for(let i=0;i<22;i++){
   let x=r()*410,y=91+r()*43;
   if(abs(x-sx)<rad-2)continue;
   box(x-24,y,19+r()*39,1,r()>.5?w.shine:sky[3]);
   box(x+6,y-2,12+r()*23,1,w.shine)
  }
  if(title){box(108,116,61,2,'#ffab4b');box(133,114,26,1,'#ffac51');box(215,126,60,2,'#ff9b43');box(229,124,31,1,'#ff9144')}
 })
}
function backdrops(n,title){
 let id=title?'title':n;if(layers.has(id))return layers.get(id);
 let w=worlds[n],p=w.mist,r=rng(n+772),length=576;
 let sky=skyLayer(n,title),far=surface(length,190,()=>{
  ridge(length,149,36,p[0],n+731,n===3?'#cee6f8':null);
  ridge(length,160,39,p[1],n+285,n===3?'#94b9df':null);
  if(title){pagoda(131,145,2,.45,p[1],p[0],w.shine);pagoda(261,148,2,.4,p[1],p[0],w.shine)}
  else for(let x=26;x<length;x+=69)pagoda(x,150,2,.32+r()*.42,p[1],p[0],w.shine)
 });
 let middle=surface(length,190,()=>{
  ridge(length,171,31,p[2],n*22+40);
  if(title){
   pagoda(310,145,4,.81,p[3],p[2],'#ff9e50');pagoda(53,144,3,.83,p[3],p[2],'#ff9e50');
   pagoda(101,155,2,.63,p[2],p[1],w.shine);pagoda(348,151,2,.6,p[2],p[1],w.shine)
  }else if(n===1){
   for(let x=0;x<length;x+=9+r()*14)bamboo(x,166,150+r()*24,p[2],p[1],r)
  }else if(n===3){
   for(let i=0;i<70;i++)pine(r()*length,166,20+r()*64,p[2],r)
  }else{
   for(let i=0;i<7;i++){
    let t=n===2?2:3;
    pagoda(36+i*81,152-r()*8,r()>.45?t:t-1,.6+r()*.3,p[2],p[1],w.shine)
   }
   pagoda(n===4?198:108,150,n===4?5:4,.96,p[3],p[2],w.shine);
   pagoda(438,160,4,.93,p[3],p[2],w.shine)
  }
  for(let i=0;i<90;i++){
   let x=r()*length;
   if(!title||abs(x-192)>74)pine(x,169,18+r()*38,p[3],r)
  }
  ridge(length,179,23,p[3],921+n)
 });
 let near=surface(length,190,()=>{
  if(!title&&n===1){
   for(let i=0;i<5;i++)for(let k=0;k<4;k++)bamboo(i*134+r()*35,181,168+r()*42,p[3],p[2],r)
  }else if(!title&&(n===2||n===4)){
   for(let i=0;i<7;i++)pagoda(39+i*81,179,1+rnd(r()),1.38,p[3],p[2],w.shine)
  }else if(n===0&&!title){
   box(0,147,length,37,'#64315c');box(0,148,length,1,'#ff9c53');
   for(let i=0;i<340;i++){
    let x=r()*length,y=149+r()*29;box(x,y,2+r()*19,1,r()>.54?p[1]:p[3])
   }
  }else if(title){
   for(let i=0;i<160;i++){let x=r()*length;if(abs(x-192)>84)pine(x,181,16+r()*38,p[4],r)}
  }
 });
 const obj={sky,far,middle,near};layers.set(id,obj);return obj
}
function tile(c,dx,y){let x=-mod(rnd(dx),c.width);put(c,x,y);if(x+c.width<W)put(c,x+c.width,y)}
function background(n,cam,title,t){
 let {sky,far,middle,near}=backdrops(n,title);
 put(sky,0,0);
 // A flight of swifts against the sun
 for(let i=0;i<5;i++){
  let x=title?167+i*11+sin(t*.009)*5:mod(325+i*13-t*.13-cam*.12,480)-46;
  let y=(title?104:85)+[7,1,4,-2,2][i]+sin(t*.02+i)*2;
  let a=sin(t*.1+i)>.0?2:-1;
  line(x,y,x-3,y-a,'#531b39');line(x,y,x+3,y-a,'#531b39');px(x,y+1,'#531b39')
 }
 tile(far,cam*.12,0);tile(middle,cam*.29,0);tile(near,cam*.54,0);
 if(n===0&&!title)for(let i=0;i<15;i++)box(257+sin(i*6+t*.025)*20+sin(i*8)*8,147+i*2,4+(i*7)%13,1,i<8?'#ffb55f':'#ce565e')
}
function lantern(x,y,s,t){
 g.save();g.translate(rnd(x),rnd(y));g.scale(s,s);
 box(-1,-18,2,19,ink);box(-4,-1,8,3,ink);box(-3,0,6,1,gold);
 oval(0,7,7,7,'#5f142e');oval(0,7,6,7,'#cd1933');oval(0,7,5,6,'#ff4c29');oval(0,7,3,6,'#ff902e');oval(0,7,2,5,sin(t*.1+x)>.03?'#ffdf64':'#fff18b');
 for(let i=0;i<3;i++)box(-6,4+i*3,13,1,'#e43427');
 box(-4,13,9,2,ink);box(-3,14,7,1,gold);box(-1,15,3,2,'#6f1830');box(-1,17,3,5,'#fa382e');box(-1,17,1,4,'#ff9d34');box(0,21,1,3,'#d91e36');
 g.restore()
}
function rail(n,cam,y,title){
 let w=worlds[n],a=w.wood;
 box(0,y+2,W,4,ink);box(0,y,W,3,a[1]);box(0,y,W,1,a[3]);
 box(0,y+13,W,5,ink);box(0,y+13,W,2,a[1]);box(0,y+13,W,1,a[2]);
 let m=title?48:40;
 for(let x=-mod(rnd(cam),m);x<=W+m;x+=m){
  for(let i=0;i<4;i++){let u=x+m*i/4;box(u-2,y+4,4,31,ink);box(u-2,y+5,2,25,a[0]);box(u-2,y+6,1,7,a[2])}
  box(x-5,y-4,10,37,ink);box(x-4,y-2,7,36,a[0]);box(x-4,y-2,3,36,a[1]);box(x-4,y,1,16,a[2]);
  box(x-6,y-5,12,4,ink);box(x-5,y-5,10,2,a[3]);box(x-4,y-3,8,1,a[1]);box(x-3,y-7,6,2,ink);
  box(x-2,y-8,4,3,a[2]);box(x-1,y-9,2,3,gold);
  if(n===3){box(x-5,y-6,10,2,'#c1e5f9');box(x-3,y-8,6,2,'#e1f6ff');box(x+6,y-1,m-10,2,'#c5eaf7');box(x+8,y-2,16,1,'#ecffff')}
 }
}
function column(x,n,title=false){
 let a=worlds[n].wood,k=title?13:9;
 box(x-k,0,k*2,182,ink);box(x-k+2,0,k*2-4,180,a[0]);box(x-3,0,7,182,a[1]);box(x+4,0,3,182,a[2]);box(x-7,0,2,182,'#31132a');
 for(let y of [37,46,146,150]){box(x-k-1,y,k*2+2,3,ink);box(x-k,y,k*2,1,y===37||y===150?gold:a[2])}
 box(x-k-2,160,k*2+4,20,ink);box(x-k,161,k*2,3,a[1]);box(x-k,165,k*2,1,a[2]);
 for(let i=0;i<3;i++){let d=k+8-i*3;box(x-d,24+i*4,d*2,5,ink);box(x-d+1,25+i*4,d*2-2,2,a[1]);box(x-d+3,25+i*4,d*2-6,1,a[3])}
}
function bridge(n,cam,t,title=false){
 let a=worlds[n].wood;
 if(n!==1||title)rail(n,cam,title?155:157,title);
 else{for(let i=0;i<400;i+=3)line(i,180,i+sin(i+t*.05)*5,172+cos(i*5)*6,worlds[n].mist[4],2)}
 if(title){
  for(let d of [1,-1]){
   g.save();g.translate(d===1?0:384,0);g.scale(d,1);
   column(0,0,true);
   box(0,17,41,6,ink);box(0,18,42,1,a[2]);box(0,20,39,2,a[1]);
   line(12,39,32,22,ink,4);line(13,38,32,22,a[1],2);
   box(31,21,6,6,ink);box(32,25,4,1,gold);box(33,26,2,27,ink);
   lantern(34,53,2,t);g.restore()
  }
 }else if(n!==1){
  let stride=n===2?160:224;
  for(let x=20-mod(rnd(cam),stride);x<W+55;x+=stride){
   column(x,n);box(x-32,28,64,4,ink);box(x-26,31,52,2,a[1]);
   if(n===0||n===3)lantern(x+27,48,1,t);
   if(n===3){box(x-30,31,60,3,'#cee6f8');for(let j=-28;j<31;j+=7)box(x+j,33,2,3+sin(j)*4,'#bcdcf5')}
   if(n===4){box(x-8,49,16,58,ink);box(x-7,49,14,56,a[1]);box(x-6,50,12,54,a[0]);for(let i=0;i<3;i++){let y=61+15*i;poly(gold,x,y-5,x+5,y,x,y+5,x-5,y);box(x-1,y-2,2,4,a[1])}}
  }
  box(0,27,W,4,ink);box(0,29,W,1,a[2])
 }
}
function platform(n,cam,title){
 let a=worlds[n].tile,y=180;
 box(0,y,W,36,a[0]);box(0,y,W,1,a[4]);
 for(let j=0;j<3;j++){
  let cy=y+1+5*j;
  for(let x=-mod(rnd(cam)+j*19,40);x<W;x+=40){
   box(x,cy,39,4,a[j===0?3:2]);box(x+1,cy,37,1,a[j===0?4:3]);box(x+37,cy+1,2,3,a[1]);box(x+4,cy+2,8,1,a[1]);box(x+19,cy+3,17,1,a[1])
  }
 }
 box(0,196,W,1,a[3]);box(0,198,W,2,a[2]);
 for(let x=-mod(rnd(cam),32);x<W;x+=32){
  box(x,202,31,13,a[1]);box(x,202,30,1,a[2]);box(x+3,205,25,8,a[0]);
  for(let k=0;k<3;k++){box(x+6+k*7,206,5,5,a[1]);box(x+7+k*7,207,3,3,a[0])}
 }
 if(title){box(0,199,W,17,'#110d25');box(0,200,W,1,'#53223c')}
}
const wind=seq(54,i=>{let r=rng(i*46177+939);return [r()*510,r()*220,r()*6,.45+r()*.7]});
function particles(n,t,cam,title=false){
 for(let i=0;i<(n===3?54:title?23:19);i++){
  let [u,v,s,f]=wind[i],x=rnd(mod(u+t*.32*f+sin(t*.02+s)*8-cam*.6,415)-15),y=rnd(mod(v+(n===4?-1:1)*t*f*(n===3?.44:.27)+5*cos(s+t*.035),198)-12);
  if(title&&x>43&&x<341&&y<90||!title&&y<32)continue;
  let c=n===1?'#b4e568':n===3?'#e6fcff':i%3===0?gold:'#ff6942';
  px(x,y,c);if(n!==3&&n!==4){box(x+1,y+sin(t*.09+s),2,1,c);px(x+1,y+1,n===1?'#5bb758':'#d82d3d')}
 }
}
