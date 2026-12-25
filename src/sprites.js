// Fighter parts share a palette so each silhouette stays legible at low resolution.
const suits={
 hero:['#fff6d5','#c5d1db','#7482a9','#ff3627','#9c1832','#ffe1a0','#e68a51','#74323f','#293052','#526080'],
 red:['#ff5b38','#ce2e35','#7e1938','#ffcb4c','#bd5524','#ffca79','#da704a','#862940','#2e2141','#593659'],
 blue:['#539aea','#2f52bc','#282a73','#60f4e2','#1797ab','#ffca82','#dc7644','#902c42','#182044','#503877'],
 green:['#65e2a6','#1fa080','#155268','#f9c152','#cc5625','#ffbc70','#d86c3d','#722039','#142743','#42516e'],
 violet:['#ce8bf1','#8b44af','#4a286e','#ff5177','#a41c53','#ffbe7a','#d86c4d','#792140','#2e194e','#594279'],
 ox:['#fa9839','#bf5030','#702538','#fbe26b','#d67232','#fdc476','#e47941','#883039','#3f203b','#634557'],
 viper:['#99e674','#26ac7b','#176463','#f5e979','#e77a2e','#ffbb6b','#e27137','#832a3a','#153651','#355465'],
 fang:['#ff7caa','#cb2f69','#7d265f','#ffd24a','#ed7140','#ffe1a0','#ee8348','#74323f','#271838','#724071'],
 hawk:['#ddfaf6','#56b8cf','#285ba8','#fe6645','#aa2044','#ffcc82','#e97c46','#692041','#162145','#44568b'],
 tiger:['#8a71c1','#48387e','#28214d','#ff3029','#a41630','#ffd96e','#f4832e','#9a3340','#1b1638','#63459a']
};
const faces={
 hero:[
 '    kkkkkkk  k',
 '  kkkhhhhkkkkk',
 ' kkhhllhhhkkk',
 ' kkhhhkkkkhhkk',
 'kkhhkkkkkkkkkk',
 ' krrrrrrrrrrr',
 ' ddddrdddddds',
 '  khhkksskkkf',
 '  kfahksfswks',
 '  ksshsffffsf',
 '   kksffssssf',
 '    asssfkkf',
 '    aassssf',
 '     aaaa'
 ],
 ninja:[
 '    kkkkkk',
 '  kkhhlbbckk',
 ' khhhbbcccbbk',
 ' khhhhbcccbbk',
 'khhbbbhhhbbhhk',
 'khhhhbbbhhhkkk',
 'khkhhkkksssff',
 ' khbhhhsfwwkf',
 ' khbbbhkkffss',
 '  khhhbbbbbbk',
 '   khhhhhhbbk',
 '   khhhhhhhk',
 '   kkkkkkkk'
 ],
 ox:[
 '     kkkkk',
 '   kkssssfk',
 '  ksffffffsk',
 ' ksfffffffffk',
 ' kssffssffffk',
 ' ksssfffsffsk',
 ' kaaaasskkkkk',
 ' ksasssfswwkf',
 ' kasssffffssf',
 '  kkkksskffsk',
 '   khhkkksskk',
 '   khhhkkwwk',
 '    khhhhhhkk',
 '    khhkhhkk',
 '     kkkk'
 ],
 tiger:[
 '  k         k',
 '  kfk  kk  kfk',
 '  kfskkkkkkffk',
 '  kssahhlhafsk',
 '  kkhhlbhbhhkk',
 ' khhhbbbrbbbhk',
 ' khhbbrrfrrbbk',
 'khhbbrrfffrrbk',
 'khhhkkkssskkkk',
 ' khhhhkkffkkfk',
 ' khhbhskkfrwf',
 ' khhbbrssffffk',
 '  khbhsfkffaa',
 '  khhhasfkwwk',
 '   khhkasffk',
 '    khhhaak',
 '    kkkkkk'
 ]
};
function art(rows,x,y,pal){for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){let c=pal[rows[j][i]];if(c)px(x+i,y+j,c)}}
const sprites=new Map();
function sprite(who,pose,phase){
 let key=who+'-'+pose+phase;if(sprites.has(key))return sprites.get(key);
 let hero=who==='hero',tiger=who==='tiger',ox=who==='ox',ninja=!hero&&!tiger&&!ox;
 let [c,b,a,r,d,f,s,z,h,l]=suits[who];
 let pal={k:ink,h,l,c,b,a:z,f,s,r,d,w:'#fffbe1'};
 const img=surface(104,68,()=>{
  g.translate(48,62);
  // feet, knees, belt, shoulder, neck and wrists
  let hip=[0,-17],neck=[1,-31],rear=[-14,-3],front=[14,-3],rk=[-8,-10],fk=[11,-12];
  let re=[-10,-20],fe=[10,-22],rh=[-4,-23],fh=[15,-30];
  let wave=phase%2,low=false,step=pose==='walk',hit=pose==='hit';
  if(!wave&&(pose==='idle'||pose==='wind')){hip[1]++;neck[1]++;rh[1]++;fh[1]++;fe[1]++;re[1]++}
  if(step){
   let k=phase%4;
   if(k===0){rk=[-7,-10];fk=[9,-11];front=[10,-3];rear=[-10,-3]}
   if(k===1){rk=[1,-13];fk=[3,-11];front=[2,-3];rear=[-6,-7]}
   if(k===2){rk=[10,-11];fk=[-7,-10];front=[-10,-3];rear=[10,-3]}
   if(k===3){rk=[3,-11];fk=[6,-15];front=[-4,-8];rear=[0,-3]}
   neck=[3,-31-wave];rh=[-4+wave*4,-22];fh=[13+wave*2,-29+wave*2]
  }
  if(['duck','sweep','low','slide'].includes(pose)){
   low=true;neck=[3,-17];hip=[-2,-7];rk=[-10,-4];fk=[9,-10];front=[11,-3];rear=[-16,-3];re=[-8,-8];fe=[11,-10];rh=[-3,-12];fh=[14,-17];
   if(pose==='low'){neck=[6,-17];fh=[25,-14];fe=[15,-14]}
   if(pose==='sweep'||pose==='slide'){hip=[-3,-6];neck=[-9,-15];re=[-15,-9];rh=[-18,-3];fe=[1,-9];fh=[6,-13];fk=[12,-5];front=[31,-4];rk=[-6,-6];rear=[-9,-3]}
  }
  if(pose==='punch'||pose==='thrust'){
   neck=[7,-30];hip=[2,-16];re=[-6,-20];rh=[1,-22];fe=[17,-28];fh=[28,-28];front=[15,-3];rear=[-15,-3];fk=[13,-12]
  }
  if(pose==='kick'||pose==='fly'||pose==='title'){
   let big=pose==='title';neck=[-9,-31];hip=[-1,-19];re=[-19,-25];rh=[-15,-32];fe=[2,-22];fh=[6,-30];
   rk=[-4,-10];rear=[-8,-3];fk=[15,-26];front=[31,-32];
   if(big){neck=[-10,-32];re=[-21,-21];rh=[-23,-28];fh=[6,-34];fe=[2,-26];fk=[17,-29];front=[34,-38];rear=[-9,-3]}
   if(pose==='fly'){fk=[15,-16];front=[31,-15];rk=[-11,-12];rear=[-18,-17];rh=[-22,-20]}
  }
  if(pose==='coil'||pose==='jump'||pose==='airfist'){
   neck=[0,-31];hip=[-1,-18];rear=[-12,-7];rk=[-4,-9];fk=[11,-21];front=[8,-9];rh=[-12,-23];fh=[14,-33];
   if(pose==='airfist'){neck=[6,-31];fe=[14,-26];fh=[25,-21]}
  }
  if(pose==='wind'){neck=[-5,-30];hip=[-1,-15];re=[-15,-22];rh=[-17,-30];fe=[8,-26];fh=[12,-29]}
  if(pose==='burst'||pose==='block'){neck=[0,-31];re=[-12,-24];fe=[12,-25];rh=[-19,-32];fh=[20,-33];if(pose==='block'){rh=[7,-30];fh=[11,-34];re=[-5,-23]}}
  if(hit||pose==='fall'){neck=[-8,-29];hip=[1,-16];re=[-17,-23];rh=[-22,-29];fe=[6,-25];fh=[10,-32];fk=[12,-15];front=[14,-8];
   if(pose==='fall'){neck=[-14,-23];rear=[-5,-10];re=[-22,-11];rh=[-29,-12];fk=[12,-19];front=[20,-26]}
  }
  if(tiger&&pose==='idle'){fh=[20,-25+wave];fe=[10,-21];rh=[-8,-27];re=[-14,-20];neck=[3,-30+wave];rear=[-17,-3];front=[17,-3];fk=[14,-12]}
  let [x,y]=hip,[nx,ny]=neck;
  function limb(A,B,rad1,rad2,tone,dx=0,dy=0){
   let [u,v]=A,[m,n]=B,N=max(abs(m-u),abs(n-v),1);
   for(let j=0;j<=N;j++){let t=j/N,k=rnd(rad1+(rad2-rad1)*t);
    box(u+(m-u)*t+dx-k,v+(n-v)*t+dy-k,2*k+1,2*k+1,tone)
   }
  }
  function leg(K,F,near){
   let [u,v]=K,[m,n]=F;
   let main=near?c:b,sh=near?b:a;
   let wide=hero||tiger?5:4;
   let bottom=hero?h:ink;
   limb(hip,K,wide+1,5,ink);limb(K,F,5,3,ink);
   limb(hip,K,wide,4,sh);limb(K,F,4,2,sh);
   limb(hip,K,wide-1,3,main,0,-1);limb(K,F,3,1,main,-1,-1);
   line(u-2,v+1,u+2,v-1,sh);
   line(u-1,v+2,u+2,v+2,sh);
   if(tiger||ox)line(u-2,v-3,u+2,v-3,f);
   if(n<=-13&&m>18){ // turned heel
    box(m-3,n-3,4,7,hero?b:h);box(m-1,n-4,5,9,ink);box(m,n-5,3,10,bottom);box(m+2,n-5,2,9,ink);
    box(m+3,n-5,1,9,hero?'#f3bf74':r);box(m-1,n-4,2,2,l);box(m-3,n-3,1,6,r)
   }else{
    box(m-3,n-2,7,4,ink);box(m-3,n-1,9,4,ink);box(m+4,n,4,3,ink);box(m-2,n-2,5,2,hero?ivory:a);
    box(m-2,n,6,2,bottom);box(m-3,n-3,6,2,hero?h:d);box(m-2,n+1,9,1,hero?l:a);box(m+3,n,3,1,hero?b:r)
   }
  }
  function arm(E,F,near){
   let shoulder=[nx+(near?4:-4),ny+3],u=E[0],v=E[1],m=F[0],n=F[1];
   let skin=ninja||tiger?h:s,glint=ninja||tiger?l:f,main=near?c:b;
   let sleeve=ox?s:main,sh=ox?z:near?b:a;
   limb(shoulder,E,5,3,ink);limb(shoulder,E,4,3,sh);limb(shoulder,E,3,2,sleeve,0,-1);
   limb(E,F,3,2,ink);limb(E,F,2,1,skin);limb(E,F,1,1,glint,0,-1);
   let U=rnd(m*.6+u*.4),V=rnd(n*.6+v*.4);
   if(abs(m-u)>abs(n-v)){box(U-2,V-2,4,5,d);box(U-1,V-2,2,4,r);box(U-1,V-2,2,1,hero?'#ffb259':f)}
   else{box(U-2,V-2,5,4,d);box(U-2,V-1,5,2,r);box(U-2,V-1,1,2,gold)}
   box(m-3,n-2,7,5,ink);box(m-2,n-3,5,7,ink);box(m-2,n-2,5,5,skin);box(m-2,n-2,5,2,glint);box(m-2,n,2,2,glint);px(m+1,n+1,ink);
   if(tiger){box(m-2,n-3,4,1,f);box(m+3,n-1,1,2,s)}
  }
  // Long fabric tails follow the turn of the body.
  if(hero||tiger||who==='fang'||who==='hawk'){
   let u=nx-5,v=ny-6,k=wave?2:-1;
   let len=tiger?6:1;
   poly(d,u,v,u-8,v+3,u-16,v+k,u-22-len,v+2+k,u-16,v+4+k,u-9,v+6,u,v+3);
   poly(r,u,v,u-8,v+1,u-16,v-2+k,u-24-len,v+1+k,u-16,v+1+k,u-9,v+4,u,v+2);
   poly(r,u,v+1,u-6,v+5,u-13,v+6-k,u-17,v+10-k,u-11,v+8-k,u-6,v+8,u,v+4)
  }
  leg(rk,rear,false);arm(fe,fh,true);
  if(!low||pose==='duck'||pose==='low')leg(fk,front,true);
  let fat=ox||tiger?2:0;
  limb(hip,[nx,ny+4],6+fat,8+fat,ink);
  limb(hip,[nx,ny+4],5+fat,7+fat,b);limb([x+2,y],[nx+1,ny+3],3+fat,5+fat,c);
  poly(a,nx-6,ny+3,nx-2,ny+5,x+3,y-1,x-4,y+1);
  poly(hero||ox?s:h,nx-3,ny-1,nx+5,ny-1,x+3,y-6);
  line(nx-4,ny,nx+2,ny+8,hero?ivory:b,2);
  line(nx+5,ny+1,x+1,y-3,hero?h:r,2);
  if(tiger){line(nx-6,ny+2,x+1,y-3,s,2);box(nx-1,ny+5,3,3,f);box(nx,ny+6,1,1,red)}
  if(pose==='sweep'||pose==='slide')leg(fk,front,true);
  box(x-6-fat,y-3,14+fat*2,4,ink);box(x-6-fat,y-2,14+fat*2,2,r);
  box(x+3,y-3,4,4,d);box(x+4,y-3,2,2,r);
  if(!low){poly(d,x+3,y-1,x-2,y+6,x-8,y+8,x-5,y+4);line(x+4,y,x+7,y+6,r,2)}
  if(pose==='title'||pose==='kick')arm(fe,fh,true);
  arm(re,rh,false);
  if(ox||tiger){box(nx-11,ny,7,3,ink);box(nx-10,ny,6,2,f);box(nx-9,ny+2,5,1,s)}
  let face=hero?'hero':tiger?'tiger':ox?'ox':'ninja',rows=faces[face];
  art(rows,nx-6,ny-rows.length+2,pal);
  if(!hero&&!ox){box(nx-6,ny,11,3,d);box(nx-5,ny,12,1,r);box(nx-4,ny+1,8,1,r)}
  if(who==='hawk'){poly(ivory,nx-5,ny-8,nx-14,ny-14,nx-8,ny-6)}
  if(who==='fang'){oval(nx-8,ny-11,3,3,h);box(nx-10,ny-12,4,1,r)}
 });
 let out=outline(img);sprites.set(key,out);return out
}
function fighter(who,pose,x,y,dir,phase=0,scale=1,flash=false,tilt=0){
 let img=sprite(who,pose,phase);
 g.save();g.translate(rnd(x),rnd(y));g.scale(dir*scale,scale);
 if(tilt){g.translate(0,-19);g.rotate(tilt);g.translate(0,19)}
 if(flash){
  let key=who+pose+phase+'light';
  if(!sprites.has(key))sprites.set(key,surface(104,68,()=>{put(img,0,0);g.globalCompositeOperation='source-in';box(0,0,104,68,ivory)}));
  img=sprites.get(key)
 }
 put(img,-48,-62);g.restore()
}
