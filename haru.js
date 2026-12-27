'use strict';
// A fictional lakeside temple surrounded by a spring cedar forest.
const haru={x:65,z:-170,base:13,glows:[],fleet:[],launches:[],serial:0,grove:[],breath:-50};
function haruHeight(x,z){
 const n=noise(x*.0064,z*.006),fine=noise(x*.031,z*.037);
 const d=hypot((x-17*sin(z*.014))/531,(z-95)/690);
 let y=(d-1+.35*(n-.49))*(210+84*n)+step(.85,1.94,d)*(10+122*noise(x*.004,z*.008)+29*fine);
 y=min(y,20+max(0,railDist(x,z)-10)*.41);
 const bank=(u,v,w,l,h)=>h*(1-hypot((x-u)/w,(z-v)/l));
 y=max(y,bank(189,-205,198,83,24),bank(216,-164,118,136,35),bank(370,-223,145,250,59),
     bank(-276,-168,149,156,27),bank(-405,-244,149,236,63),bank(-6,-391,121,99,36),
     bank(366,317,161,190,38),bank(-332,252,115,202,26),bank(42,708,272,106,28));
 let rock=bank(68,-169,58,50,31);
 y=max(y,min(rock,13),min(8,bank(28,-228,39,35,18)));
 y*=1-.78*step(610,1470,z)*step(1.05,.25,abs(x/z||0));
 return min(y+(fine-.5)*min(3,abs(y)*.19),19.6+max(0,railDist(x,z)-14)*.39)
}
function cedars(){
 for(let n=0;n<16500;n++){
  let x=rand(-1190,1190),z=rand(-1270,1410),y=haruHeight(x,z);
  if(y<3||y>199||railDist(x,z)<13||noise(x*.014,z*.016)<.29)continue;
  if(z<0&&z>-345&&x>-366&&x<285||z<-305&&z>-453&&abs(x)<117)continue;
  tree(x,y,z,rand(12,28),random()<.63?0:random()<.68?1:2)
 }
 for(let n=0;n<540;n++){
  let x=rand(-460,508),z=rand(-339,-68),y=ground(x,z);
  if(y<1.6||railDist(x,z)<13||x>-166&&x<124||x>119&&x<225&&z< -142||x<0&&z< -134&&z> -241&&x> -328)continue;
  tree(x,y,z,rand(10,25),random()<.74?1:0)
 }
}
// Tapered spreading branches, with individual sprays attached to each tip.
function limb(a,b,r,s){
 let A=b[0]-a[0],B=b[1]-a[1],C=b[2]-a[2],d=hypot(A,C)||1,e=hypot(A,B,C)||1;
 const ring=(p,w,t)=>{
  let v=w*sin(t),u=w*cos(t);
  return [p[0]+u*C/d-v*A*B/(d*e),p[1]+v*d/e,p[2]-u*A/d-v*C*B/(d*e)]
 };
 for(let i=0;i<5;i++){
  const t=i*TAU/5,k=t+TAU/5;
  quad(ring(a,r,t),ring(a,r,k),ring(b,s,k),ring(b,s,t),hex([0x604235,0x684937,0x402c30,0x33262b,0x443034][i]))
 }
}
function cherry(x,z,h,detail=1,y=ground(x,z)){
 if(y<.3)return;
 group(x,z,h*1.2,1470);current.foot=.55*h;
 const key=rand(0,TAU),tone=rand(.85,1.067),t=key*4;
 const P=(u,a,w)=>[x+h*u*cos(a),y+h*w,z+h*u*sin(a)];
 const spray=(p,w,g)=>{
  trees.push(p[0],p[1]-.39*w,p[2],w,12+floor(random()*4),tone*g)
 };
 let A=[x,y-2,z],B=P(.062,key,.206),C=P(.043,key+1.81,.397);
 limb(A,B,.048*h,.036*h);limb(B,C,.037*h,.029*h);
 for(let j=0;j<(detail?6:3);j++){
  let a=t+j*2.39,b=rand(.32,.61),height=rand(.51,.81),r=j===0?.12:b;
  let m=P(r*.52,a-.32,height*.73),p=P(r,a,j?height:.91);
  limb(j===1?B:C,m,.028*h,.019*h);limb(m,p,.019*h,.009*h);
  spray(p,h*rand(.32,.49),j?1.03:1.1);
  if(detail){
   let q=P(r*.93,a+.54,p[1]/h-y/h-.102);
   limb(m,q,.016*h,.004*h);spray(q,h*rand(.26,.41),.88);
   if(detail===2){
    let u=P(r+.11,a-.17,(p[1]-y)/h-.095);
    limb(p,u,.009*h,.003*h);spray(u,h*.28,.98);
    for(let n=0;n<3;n++){
     let dest=P(r+rand(-.09,.12),a+rand(-.21,.26),(p[1]-y)/h+rand(-.18,.16));
     limb(p,dest,h*.005,h*.0016)
    }
   }
  }
 }
 if(detail)haru.grove.push([x,y,z,h])
}
function tiledRoof(y,w,d,rise,col=0x303f4b,detail=true){
 // Swept corners of a hipped roof. Separate ridge caps, eaves and soffits.
 let steps=detail?10:4;
 for(let side=0;side<4;side++){
  const dir=side<2?1:-1,flip=side%2!==0;
  let point=(a,t,dy=0)=>{
   let r=mix(w*.5,max(.17,(w-d)*.48),t),s=mix(d*.5,.18,t);
   let X=flip?r:a*r,Z=flip?s*a:s;
   let h=y+dy+rise*(.42*t+.58*t*t+.28*abs(a)**4*(1-t)**2);
   return [dir*X,h,dir*Z]
  };
  for(let i=0;i<steps;i++){
   let l=2*i/steps-1,r=l+2/steps;
   for(let j=0;j<(detail?3:1);j++){
    let t=j/(detail?3:1),u=(j+1)/(detail?3:1);
    let shade=tint(hex(col),[.78,1.08,1,.61][side]*(1+j*.085+(i%2)*.028));
    quad(point(l,t),point(r,t),point(r,u),point(l,u),shade,side===1||side===2?2:3);
    if(detail&&i%2===0)quad(point(l,t,.064),point(l+.017,t,.064),point(l+.017,u,.064),point(l,u,.064),tint(shade,1.21));
   }
   const v=min(.61,w*.028);
   quad(point(l,0),point(r,0),point(r,0,-v),point(l,0,-v),hex(0x1e2b30));
   quad(point(l,0,-v),point(r,0,-v),point(r,.31,-v-.32),point(l,.31,-v-.32),hex(detail?0x853323:0x49332b))
  }
 }
 rod(0,y+rise,0,max(.75,w-d+.99),.49,.63,0x354147)
}
function woodHall(x,z,base,angle,w,d,h,detail=false){
 group(x,z,w+8,1370);origin(x,z,angle,base);current.foot=w*.92;
 houses.push([x,z,base+h+d*.46,w*.63]);
 rod(0,-8,0,w+.57,8.88,d+.64,0x665c53);
 rod(0,.88,0,w,h-.88,d,detail?0xce6337:0xe2c697);
 for(let b of [-1,1]){
  let f=b*(d/2+.11);
  for(let q=0;q<5;q++){
   let u=w*(q-2)*.183;
   box(u,1.36,f,w*.147,h-1.96,.21,hex(detail?0xe8c294:0x354548),detail||q===1||q===3?1:0);
   rod(u,1.36,f+.15*b,.153,h-1.96,.16,0x52362d);
   rod(u+w*.083,.92,f+.19*b,.37,h-.91,.46,detail?0xb23220:0x482c23)
  }
  rod(0,.9,f,w*1.1,.29,.88,0x522e24);
  rod(0,h-.51,f,w*1.11,.48,.86,0x472b22);
  for(let q of [-1,1])box(b*(w/2+.08),1.85,d*q*.215,.23,h-3,d*.27,hex(0x40504c),1)
 }
 if(detail){
  rod(0,1,-d*.5-.69,4.18,h-1.37,.68,0x3f2521);
  rod(0,1,-d*.5-1.06,3.54,h-1.9,.13,0x251d1f);
  for(let n of [-1,1]){
   rod(n*2.39,.8,-d*.5-1.37,.47,h-.94,.54,0x96281a);
   frustum(n*3.47,3.66,-d*.5-1.78,.64,.65,1.84,hex(0xe43420),9);
   for(let p of [3.52,5.48])rod(n*3.47,p,-d*.5-1.78,1.06,.22,1.13,0x3d2920);
   rod(n*3.47,5.64,-d*.5-1.78,.11,h-5,.12,0x33231f)
  }
  for(let j=0;j<9;j++)rod(0,.63-j*.39,-d*.5-1.41-.56*j,6.42,.45,.69,0x887568)
 }
 tiledRoof(h+.25,w*1.3,d*1.41,d*.382,0x3c4651,detail);origin()
}
function pagoda(){
 const {x,z,base}=haru;
 group(x,z,91);origin(x,z,-.17,base);current.foot=29;
 houses.push([x,z,base+68,18]);
 const red=0xb8391f;
 for(let j=0;j<4;j++)rod(0,-11+j*3.35,0,31-1.49*j,3.54,30-j*1.49,j===3?0xb19a84:0x726660);
 for(let i=0;i<5;i++){
  const y=2.58+i*10.15,w=19.2-i*1.7,f=w*.5,deck=w+5.25;
  rod(0,y,0,w,10.22,w,0x803322);
  rod(0,y,0,deck,.66,deck,0x522b21);
  rod(0,y+.61,0,w+4.57,.29,w+4.57,0xc44a21);
  for(let b of [-1,1]){
   for(let j=-2;j<=2;j++){
    let q=j*w*.18;
    for(let t of [false,true]){
     const rect=(u,h,z,l,H,d,color,lit=0)=>box(t?z:u,y+h,t?u:z,t?d:l,H,t?l:d,hex(color),lit);
     rect(q,1.23,b*(f+.18),w*.143,4.52,.38,j===0?0x4c2b21:0xf8d9af,j!==0?1:0);
     rect(q,1.18,b*(f+.43),.19,4.5,.18,0x653123);
     rect(q-.082*w,.88,b*(f+.42),.55,5.45,.57,red);
     rect(q,3.96,b*(f+.42),w*.164,.22,.21,0x753527)
    }
   }
   for(let j=-5;j<=5;j++){
    let u=j*deck*.09;
    rod(u,y+.88,b*(deck/2-.47),.21,1.56,.23,red);
    rod(b*(deck/2-.47),y+.88,u,.23,1.56,.21,red);
    rod(u,y+5.56,b*(f+.67),.39,.52,1.91,0x9d381e);
    rod(b*(f+.67),y+5.56,u,1.91,.52,.39,0x9d381e)
   }
   for(let h of [1.32,2.4]){
    rod(0,y+h,b*(deck*.5-.51),deck,.24,.31,0xc6421e);
    rod(b*(deck*.5-.51),y+h,0,.31,.24,deck,0xc6421e)
   }
  }
  rod(0,y+5.8,0,deck+.48,.53,deck+.48,0xc74a22);
  tiledRoof(y+6.6,w+13.9,w+13.9,5.13,0x303e47)
 }
 rod(0,54.1,0,1.08,15.92,1.08,0x403b31);
 frustum(0,54,0,2.2,.95,4,hex(0x987040),10);
 for(let i=0;i<9;i++)frustum(0,58+i*.83,0,1.93-i*.114,1.72-i*.115,.33,hex(0xbd8e45),10);
 frustum(0,68,0,1.24,0,4.4,hex(0xefbd55),10);origin()
}
function gate(){
 group(-43,-172,42);origin(-43,-172,-.165,0);
 for(let b of [-1,1]){
  let x=b*11.4;
  frustum(x,-.3,0,1.91,1.25,24.25,hex(0xd13b19),12);
  for(let n of [-1,1]){
   frustum(x,0,n*4.82,.74,.72,8,hex(0xc73519));
   rod(x,7,n*3,1.25,1.26,6.41,0xad281a);
   rod(x,8.24,n*4.82,1.87,.42,1.86,0x263138)
  }
  frustum(x,-.15,0,2.1,2.02,3.15,hex(0x282e2d),12);
  rod(x,22.26,0,4,.86,4,0x211c23)
 }
 rod(0,16.35,0,34,1.56,1.47,0xd7401c);
 rod(0,18,0,1.56,5.32,1.47,0xaf2517);
 rod(0,17.92,-.94,3.23,4.32,.42,0xdeb661);rod(0,18.19,-1.23,2.68,3.78,.26,0x203438);
 for(let n=0;n<3;n++)rod(0,18.82+n*.91,-1.43,.68,.44,.17,0xefbf5b);
 for(let j=0;j<20;j++){
  const p=(n,h,z)=>[(n-10)*2,22.83+h+2.67*((n-10)*.10)**4,z];
  for(let s of [-1,1]){
   for(let [a,b,z,c] of [[0,1.77,1.19,0xcc3919],[1.77,2.29,1.4,0xf5c880],[2.29,3.4,1.72,0x203339]]){
    quad(p(j,a,s*z),p(j+1,a,s*z),p(j+1,b,s*z),p(j,b,s*z),hex(c))
   }
  }
  for(let [h,z] of [[0,1.19],[3.4,1.72]])quad(p(j,h,z),p(j+1,h,z),p(j+1,h,-z),p(j,h,-z),hex(0x253437))
 }
 origin()
}
function stoneLamp(x,z,y,h=1){
 group(x,z,8,590);origin(x,z,0,y);
 rod(0,-.8,0,1.52*h,1.51*h,1.52*h,0x797267);
 rod(0,.64*h,0,.61*h,2.21*h,.61*h,0x8c8276);
 rod(0,2.76*h,0,1.89*h,.35*h,1.89*h,0x484441);
 box(0,3.04*h,0,1.32*h,1.37*h,1.32*h,hex(0xf19c4c),1);
 frustum(0,4.4*h,0,1.86*h,.36*h,1.24*h,hex(0x41494b),8);
 rod(0,5.53*h,0,.41*h,.61*h,.41*h,0x8d7561);origin()
}
function moonBridge(){
 group(35,-276,63);origin(35,-276,1.81);
 const arch=(u,z,h)=>[u,5.25+u*.068+5.33*(1-(u/41)**2)+h,z];
 for(let j=0;j<34;j++){
  let a=-41+j*82/34,b=a+82/34;
  quad(arch(a,-4,0),arch(a,4,0),arch(b,4,0),arch(b,-4,0),hex(j%2?0xa35b39:0x9c5035),2);
  for(let s of [-1,1]){
   let z=4*s;
   for(let [y,h] of [[-1.6,1.6],[.82,.27],[2.25,.46]]){
    quad(arch(a,z,y),arch(a,z,y+h),arch(b,z,y+h),arch(b,z,y),hex(y<0?0xa42618:0xe2411c));
    quad(arch(a,z,y+h),arch(a,z-s*.48,y+h),arch(b,z-s*.48,y+h),arch(b,z,y+h),hex(0xef6530))
   }
   if(j%2===0){
    let h=arch(a,0,0)[1];rod(a,h-.21,z,.51,3.35,.46,0xca3219);
    rod(a,h+3.09,z,.57,.53,.52,0x252931);
    if(j%6===0)rod(a,-.42,z,.97,h+1,.89,0x82311e)
   }
  }
 }
 origin()
}
function haruWorld(){
 haru.grove.length=0;haru.breath=-50;haru.launches.length=0;haru.serial=0;
 prepareLights();
 viaduct();pagoda();gate();moonBridge();
 woodHall(28,-226,7,-.11,21,12,8,true);
 woodHall(116,-193,ground(116,-193),.21,33,19,10.6,true);
 for(let j=0;j<10;j++){
  const x=-310+j*16.8,z=-201+15*sin(j*.46);
  if(ground(x,z)>1.65)woodHall(x,z,ground(x,z),rand(-.31,.27),rand(10,14),10,rand(6,10),j%5===1)
 }
 for(let j=0;j<17;j++){
  let z=-304+j*31,x=296+rand(-19,22);
  if(ground(x,z)>2)woodHall(x,z,ground(x,z),1.2,17,10,7)
 }
 for(let j=0;j<18;j++){
  let x=2+j*3,z=-261+j*3.93,y=ground(x,z);
  if(y>1.8&&j%3===0)stoneLamp(x,z,y,1.17)
 }
 for(let j=0;j<6;j++){
  const x=-81+j*8,z=-327;
  if(ground(x,z)>1.9)stoneLamp(x,z,ground(x,z))
 }
 for(let n=0;n<116;n++){
  let a=n*2.39,x=(n%2?220:-248)+105*cos(a),z=-167+98*sin(a),h=ground(x,z);
  if(h>1.5&&railDist(x,z)>16&&!(x<0&&abs(z+194)<17)&&abs(x-298)>19&&abs(x-116)>21)cherry(x,z,rand(10,21),0)
 }
 for(let [x,z,h] of [[44,-186,20],[84,-183,22],[39,-159,15],[90,-148,22],[65,-135,23],[104,-170,20],[27,-207,14],[14,-238,14],[46,-230,16],[57,-209,13],[71,-213,12],[113,-235,19],[132,-211,25],[-170,-188,24],[-220,-227,22],[-192,-167,17],[-146,-168,13],[-241,-169,27],[-322,-209,29]])cherry(x,z,h);
 for(let [x,z,h] of [[-55,-302,35],[-62,-318,22],[62,-316,19],[82,-330,24],[-34,-324,18]])cherry(x,z,h,2);
 // Close, overhanging spray above the overlook.
 group(-24,-315,46);origin();
 const A=[-32,14,-321],B=[-23,27,-317],C=[-19,32,-315],D=[-14,35,-313],E=[-8,37,-312];
 limb([-34,ground(-34,-324)-1,-324],A,1.3,.96);
 limb(A,B,.93,.67);limb(B,C,.67,.46);limb(C,D,.44,.28);limb(D,E,.27,.11);
 for(let [x,y,z,h] of [[-21,28,-316,8],[-18,34,-318,8],[-12,36,-312,7],[-7,37,-312,5],[-4,39,-312,4],[-14,41,-312,8],[-19,39,-318,11],[-16,30,-316,5],[-9,34,-310,3],[-24,22,-311,7],[-17,23,-311,5]]){
  let p=[x,y,z],base=x< -20?B:x< -14?C:x< -10?D:E;
  let m=[mix(base[0],x,.56)+(y<base[1]?-.34:.41),mix(base[1],y,.47),mix(base[2],z,.57)];
  limb(base,m,.125,.082);limb(m,p,.083,.045);
  trees.push(x,y-.36*h,z-.38,h,12+floor(random()*4),rand(.85,1.08));
  // Offset the closest flower clusters so the tips fade into the canopy.
  for(let side of [-1,1]){
   const u=[x+side*h*.19,y+h*(side>0?.09:-.06),z-h*.18];
   limb(m,u,.059,.013);
   trees.push(u[0],u[1]-h*.204,u[2]-.26,h*.45,12+((h+side)&3),side>0?1.04:.91)
  }
 }
 haru.grove.push([-17,13,-315,26]);
 // Broken basalt retaining walls at the water's edge.
 for(let k=0;k<57;k++){
  let a=-.1+k*.082,x=26+34*cos(a),z=-226-32*sin(a);
  if(z> -210)continue;
  group(x,z,11,721);origin(x,z,a,.23);
  let u=rand(1.74,4.68);frustum(0,-.8,0,u,u*.75,2.4,hex(k%2?0x655f59:0x544d49),6);
  frustum(0,1.3,0,u*.68,.1,1.63,hex(0x677743),6);origin()
 }
 for(let j=0;j<18;j++){
  let a=j*2.39,x=66+cos(a)*49,z=-169+sin(a)*39,h=ground(x,z);
  if(h<.5||x<35&&z< -182)continue;
  group(x,z,12);origin(x,z,0,h);
  frustum(0,-4,0,rand(3.21,7),rand(1,3),rand(4.5,7.23),hex(0x645e52),7);origin()
 }
}
function blossomWind(){
 if(!japan)return;
 if(dusk>.15)lampLight();
 if(env.snow>.64)return;
 const gust=1-step(2,11,clock-haru.breath),t=clock*(1+env.rain*.13),count=quality===0?13:29;
 for(let [x,y,z,h] of haru.grove){
  let dx=x-cam.x,dz=z-cam.z;
  if(dx*dx+dz*dz>75000)continue;
  let j=(floor((x+353)*37+z*13)&32767);
  for(let k=0;k<count+(gust>0?16:0)&&nDrops<drops.length;k++,j+=6){
   let a=grid[j],b=grid[j+1],c=grid[j+2],p=wrap(a+t*(.043+.045*b));
   let xx=dx+h*(c-.6+p*.59)+1.4*sin(t*1.14+j)+gust*3*cos(t+j);
   let zz=dz+h*(grid[j+3]-.41)+2.5*cos(t*.62+j);
   if(inside()&&xx*sin(retreat.axis)+zz*cos(retreat.axis)<paneZ()+.18)continue;
   let d=xx*sy+zz*cy;if(d<1.6)continue;
   let q=1/d,r=F*q,X=mid+(xx*cy-zz*sy)*r;if(X<0||X>=W)continue;
   let yy=y+h*(.68+.21*b)-p*(h*.87+1)+.52*cos(t+j);
   let Y=hz+(cam.y-yy)*r;if(Y<0||Y>=H||yy<0)continue;
   let opacity=step(0,.12,p)*step(1,.83,p)*(k<count?.97:gust)*(.72+.24*sin(j+t*2.4));
   if(opacity<.03)continue;
   let size=clamp(r*(.036+.045*a),.71,4.9);
   drops[nDrops++]=X;drops[nDrops++]=Y;drops[nDrops++]=q;drops[nDrops++]=size;
   drops[nDrops++]=size*1.33*cos(j+t);drops[nDrops++]=size*.87*sin(t*2+j);
   drops[nDrops++]=opacity;drops[nDrops++]=3
  }
 }
}
// Paper lanterns keep their own moorings with a little slack for wind.
// Prepare and shade the paper only once. The meshes just translate on the lake.
function paperLight(i,x,z,s,guest=false){
 origin(0,0,i*2.39);
 const g=group(x,z,3.8,1300);meshes.pop();
 const ink=0x613326,apricot=guest?0xff7350:[0xffad43,0xff7843,0xffcb76,0xff9a41][i%4];
 rod(0,-.214,0,2.24*s,.47,2.24*s,ink);
 const low=.244,high=low+1.79*s;
 for(let a=0;a<4;a++){
  const p=(j,y)=>[s*(j===0||j===3?-.798:.798),y,s*(j<2?-.798:.798)];
  const band=(l,h,c)=>quad(p(a,l),p((a+1)%4,l),p((a+1)%4,h),p(a,h),hex(c),16);
  band(low,low+.95*s,a%2?apricot:guest?0xff9a4c:0xffd887);
  band(low+.95*s,high,a%2?apricot:0xffb35a)
 }
 rod(0,high,0,1.71*s,.09,1.71*s,0x964325);
 quad([-.68*s,high+.11,-.68*s],[.68*s,high+.11,-.68*s],[.68*s,high+.11,.68*s],[-.68*s,high+.11,.68*s],hex(0xffcc78),16);
 origin();
 g.local=new Float32Array(g.vert);g.vert=new Float32Array(g.local.length);
 return {x,z,phase:i*2.127,g,start:clock,s}
}
function prepareLights(){
 haru.fleet.length=0;
 // Sheltered gap between the bridge, the main gate and the temple island.
 const rows=[[-285,[-11,1,16,24]],[-278,[-28,-17,9,21]],[-272,[-17,-4,4,14]],[-266,[-14,0,8,17]],
  [-259,[-22,-11,0]],[-252,[-30,-17,-6]],[-245,[-42,-26,-13]],[-237,[-34,-19,-9]],
  [-229,[-45,-32,-21]],[-219,[-50,-37,-23]],[-208,[-43,-27]],[-198,[-53,-35]],[-188,[-46,-32]]];
 for(let [z,xs] of rows)for(let x of xs){
  let j=haru.fleet.length,zz=z+sin(j*3.786)*1.76;
  if(terrain(x,zz)<-1.6)haru.fleet.push(paperLight(j,x,zz,.82+.29*grid[83+j]))
 }
}
function launchLight(){
 if(!japan||travelling)return;
 if(motion.paused)setPause(false);
 panels();hideHover();
 if(haru.launches.length&&clock-haru.launches.at(-1).start<2.5)return;
 if(haru.launches.length>=6)haru.launches.shift();
 const i=haru.serial++,x=8+(i%3)*3;
 haru.launches.push(paperLight(62+i,x,-287,1.38,true));
 ripples.push({x,z:-287,time:clock,scale:.72});if(ripples.length>5)ripples.shift();
 if(sound&&+$('volume').value)sound.event(6,-.26);
 notify(tr('Фонарик плывёт к тории'));needsDraw=true
}
function lanterns(){
 haru.glows.length=0;
 const t=clock;
 function place(p,x,z){
  const g=p.g,b=g.local,v=g.vert,dy=.152+.074*sin(t*1.58+p.phase);
  g.x=x;g.z=z;
  for(let i=0;i<b.length;i+=3){v[i]=x+b[i];v[i+1]=dy+b[i+1];v[i+2]=z+b[i+2]}
  meshes.push(g);haru.glows.push(x,z)
 }
 for(let p of haru.fleet)place(p,p.x+.69*sin(.122*t+p.phase),p.z+.64*cos(.154*t+p.phase));
 for(let j=haru.launches.length-1;j>=0;j--){
  const p=haru.launches[j],u=(clock-p.start)/116;
  if(u>=1){haru.launches.splice(j,1);continue}
  const x=mix(p.x,-42,1-(1-u)**2.4)+1.4*sin(u*13+p.phase);
  place(p,x,p.z+116*u)
 }
}
function lampLight(){
 function halo(x,y,z,r,alpha,offset=1){
  let p=project(x,y,z);
  if(p.d<offset+3||p.d>550||nDrops>=drops.length)return;
  let size=r*F/p.d;
  if(p.x< -size||p.x>W+size||p.y< -size||p.y>H+size)return;
  drops.set([p.x,p.y,1/(p.d-offset),size,255,140*256+54,dusk*alpha,2],nDrops);nDrops+=8
 }
 for(let i=0;i<haru.glows.length;i+=2){
  let x=haru.glows[i],z=haru.glows[i+1];
  halo(x,1.15,z,5.63,.37+.09*sin(i+clock*2.34),1.71)
 }
 for(let i=0;i<5;i++){
  halo(65,18.7+i*10.15,-170,21-i*1.1,.19,12-i*.8)
 }
 for(let x of [-55,-32])halo(x,18,-172,10,.12,3);
 halo(28,11,-228,17,.21,7)
}
