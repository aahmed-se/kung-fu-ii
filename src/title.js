// Gold, vermilion, and a bevel cut into each hand-lettered glyph.
const shapes={
 K:[0,0,10,0,10,14,21,0,33,0,19,17,31,36,19,36,11,23,10,24,10,36,0,36],
 U:[0,0,10,0,10,26,12,28,19,28,21,26,21,0,31,0,31,30,25,36,6,36,0,30],
 N:[0,0,10,0,22,19,22,0,31,0,31,36,22,36,9,16,9,36,0,36],
 G:[6,0,31,0,31,8,12,8,10,10,10,26,12,28,22,28,22,22,16,22,16,15,32,15,32,36,6,36,0,30,0,6],
 F:[0,0,29,0,29,8,10,8,10,15,26,15,26,23,10,23,10,36,0,36],
 I:[0,0,36,0,36,6,31,6,31,30,36,30,36,36,0,36,0,30,5,30,5,6,0,6],
};
function titleLogo(){
 let sprite=surface(298,52,()=>{
  for(let [ch,x] of [['K',4],['U',40],['N',76],['G',112],['F',158],['U',191],['I',237]]){
   let is2=ch==='I',map=surface(38,36,()=>{poly('#ffffff',...shapes[ch]);if(is2){g.clearRect(15,6,6,24)}}).getContext('2d').getImageData(0,0,38,36).data;
   let has=(x,y)=>x>=0&&x<38&&y>=0&&y<36&&map[(x+y*38)*4+3];
   for(let y=0;y<36;y++)for(let i=0;i<38;i++)if(has(i,y)){
    let col=is2?['#ffed83','#ffab4e','#ff7741','#ff4a2a','#ff351e','#ec1d27','#ce1030','#a30e2d']:['#fffed3','#fff595','#ffe05d','#ffcb35','#ffaa21','#ff8518','#ff6817','#ff4d14'];
    let a=col[[0,1,1,2,2,3,3,3,4,4,5,5,5,6,6,6,7,7][floor(y/2)]];
    if(!has(i,y-2)||!has(i-1,y))a=is2?'#ffdf78':'#fffddb';
    if(!has(i,y+2)||!has(i+1,y))a=is2?'#a50b2f':'#df3810';
    if(!has(i,y+1))a=is2?'#6f1123':'#ad1b13';
    px(x+i+floor((36-y)*.22)+6,y+4,a)
   }
  }
 });
 let cut=outline(sprite,'#531128');
 return outline(surface(298,52,()=>{for(let i=6;i>=1;i--)put(cut,-floor(i*.25),i);g.globalCompositeOperation='source-in';box(0,0,298,52,'#76112a');box(0,41,298,10,'#460f27');g.globalCompositeOperation='source-over';put(cut,0,0)}),ink,2)
}
const logo=titleLogo();
function menuRow(name,x,y,sel,sz,t=0){
 let width=(name.length*7-1)*sz;
 if(sel){let off=rnd(sin(t*.11)*1.5);arrow(x-width/2-12+off,y+3.5*sz-4,ink);arrow(x-width/2-13+off,y+3.5*sz-5,gold);arrow(x+width/2+12-off,y+3.5*sz-4,ink,-1);arrow(x+width/2+11-off,y+3.5*sz-5,gold,-1)}
 label(name,x,y,sel?gold:ivory,sz,1,1)
}
function titleScreen(t,sel,best){
 background(0,0,true,t);bridge(0,0,t,true);platform(0,0,true);
 oval(77,182,33,3,'#241328');oval(305,182,48,3,'#241328');
 fighter('hero','title',77,180,1,floor(t/16)%2,2);
 fighter('tiger','idle',301,180,-1,floor(t/24)%2,2);
 particles(0,t,0,true);
 put(logo,43,15);
 for(let [x,y,q] of [[65,20,0],[184,21,60],[258,46,103],[322,18,156]]){
  let r=6-abs(mod(t+q,218)-11)*.62;
  if(r>0)flare(x,y,floor(r),'#fff')
 }
 for(let d of [-1,1]){
  let x=192+d*90;
  line(x,75,x+d*27,75,ink,2);line(x,75,x+d*27,75,'#ffae39');
  poly(ink,x,69,x+6,75,x,81,x-6,75);poly(gold,x,71,x+4,75,x,79,x-4,75)
 }
 label('SHADOW OF THE TIGER',192,72,ivory,1,2,1);
 // Inlaid lacquer sign over the bridge
 poly('#4a1028',98,151,107,143,277,143,286,151,286,172,277,181,107,181,98,172);
 poly(ink,99,150,106,143,278,143,285,150,285,171,278,178,106,178,99,171);
 for(let i of [-1,1]){
  let x=192+i*86;
  line(x,146,x+i*4,150,'#d6593d');line(x+i*4,150,x+i*4,171,'#d6593d');line(x,175,x+i*4,171,'#d6593d');
 }
 box(106,146,172,1,'#e8773f');box(106,175,172,1,'#993242');
 menuRow('START GAME',192,154,sel===0,2,t);
 menuRow('HOW TO PLAY',192,184,sel===1,1,t);
 tiny('HI',10,206,'#ff8544');tiny(pad(best),22,206,ivory);
 tiny(activeTouch?'TAP START':'PRESS ENTER',192,206,'#dfa4a5','center',2)
}
