// All art lives on a 384 x 216 pixel grid.
const W=384,H=216,canvas=document.getElementById('game'),ctx=canvas.getContext('2d',{alpha:false});
let g=ctx;
const PI=Math.PI, abs=Math.abs, min=Math.min, max=Math.max, rnd=Math.round, floor=Math.floor, sin=Math.sin, cos=Math.cos;
const clamp=(n,l,h)=>max(l,min(n,h)),mod=(a,n)=>((a%n)+n)%n,seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const ink='#100d25',black='#09091b',ivory='#fff3d4',gold='#ffca4b',red='#fc4141',aqua='#60f3dc';
function surface(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const prev=g;g=c.getContext('2d');g.imageSmoothingEnabled=false;fn(g);g=prev;return c
}
function put(c,x,y,scale=1){g.drawImage(c,rnd(x),rnd(y),c.width*scale,c.height*scale)}
function box(x,y,w,h,c){if(c)g.fillStyle=c;g.fillRect(rnd(x),rnd(y),rnd(w),rnd(h))}
function px(x,y,c){box(x,y,1,1,c)}
function line(x,y,u,v,c,t=1){
 x=rnd(x);y=rnd(y);u=rnd(u);v=rnd(v);
 let n=max(abs(x-u),abs(y-v),1);
 for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,t,t,c)
}
function oval(x,y,w,h,c){
 x=rnd(x);y=rnd(y);w=rnd(w);h=rnd(h);
 for(let i=-h;i<=h;i++){
  let a=floor((w+.45)*Math.sqrt(1-i*i/((h+.35)*(h+.35))));
  box(x-a,y+i,a*2+1,1,c)
 }
}
function poly(c,...a){
 let y0=Infinity,y1=-Infinity;
 for(let i=1;i<a.length;i+=2){y0=min(y0,a[i]);y1=max(y1,a[i])}
 for(let i=rnd(y0);i<rnd(y1);i++){
  let xs=[],y=i+.5;
  for(let j=0,k=a.length-2;j<a.length;k=j,j+=2){
   let x1=a[j],y1=a[j+1],x2=a[k],y2=a[k+1];
   if((y1<=y&&y2>y)||(y2<=y&&y1>y))xs.push(rnd(x1+(y-y1)*(x2-x1)/(y2-y1)))
  }
  xs.sort((a,b)=>a-b);
  for(let j=0;j<xs.length;j+=2)box(xs[j],i,xs[j+1]-xs[j],1,c)
 }
}
function outline(sprite,c=ink,t=1){
 return surface(sprite.width,sprite.height,()=>{
  for(let y=-t;y<=t;y++)for(let x=-t;x<=t;x++)if(abs(x)+abs(y)<=t+1)put(sprite,x,y);
  g.globalCompositeOperation='source-in';box(0,0,sprite.width,sprite.height,c);g.globalCompositeOperation='source-over';put(sprite,0,0)
 })
}
const font={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,27,17],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,4,8,8],8:[14,17,17,14,17,17,14],9:[14,17,17,15,1,1,14],
 '!':[4,4,4,4,4,0,4],'-':[0,0,0,31,0,0,0],'+':[0,4,4,31,4,4,0],'.':[0,0,0,0,0,0,4],'/':[1,1,2,4,8,16,16],':':[0,4,4,0,4,4,0],"'":[4,4,8,0,0,0,0],'<':[0,2,4,8,4,2,0],'>':[0,8,4,2,4,8,0]
};
const miniature={};
'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-+.!/:'.split('').forEach((c,i)=>miniature[c]=[
 '25755','65656','34443','65556','74647','74644','34553','55755','72227','11152','55655','44447','57755','57555','25552','65644','25573','65655','34216','72222','55557','55552','55775','55255','55222','71247',
 '75557','26227','71247','71217','55711','74617','34757','71122','25752','75716','00700','02720','00002','22202','11244','02020'][i].split('').map(Number));
function type(s,x,y,c=ivory,sz=1,align='left',gap=1,bold=0,sm=false){
 s=String(s);let w=sm?3:5,advance=(w+gap)*sz+bold;
 x=rnd(x-(align==='center'?.5:align==='right'?1:0)*(s.length*advance-gap*sz));
 for(let ch of s){
  let rows=(sm?miniature:font)[ch];
  if(rows)for(let j=0;j<rows.length;j++)for(let k=0;k<w;k++)if(rows[j]&(1<<(w-1-k)))box(x+k*sz,y+j*sz,sz+bold,sz,c);
  x+=advance
 }
}
function tiny(s,x,y,c=ivory,align='left',gap=1){type(s,x,y,c,1,align,gap,0,true)}
function label(s,x,y,c=ivory,sz=1,gap=1,bold=1,border=ink){
 for(let i=-1;i<=1;i++)for(let j=-1;j<=2;j++)if(i||j)type(s,x+i,y+j,border,sz,'center',gap,bold);
 type(s,x,y,c,sz,'center',gap,bold)
}
function flare(x,y,r,c=ivory){box(x-r,y,2*r+1,1,c);box(x,y-r,1,2*r+1,c);if(r>=3)box(x-1,y-1,3,3,c)}
function arrow(x,y,c=gold,d=1){for(let i=0;i<5;i++)box(x+i*d,y+i,2,9-i*2,c)}
function pad(n,l=6){return String(max(0,Math.ceil(n))).padStart(l,'0')}
