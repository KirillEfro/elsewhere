'use strict';
// A rolling section of railway. The route coordinate survives a change of
// scenery origin, while all render coordinates stay within 2 km of zero.
const span=320;
const route={seed:Math.floor(Math.random()*2147483647),s:0,metres:0,v:17,base:0,index:null,cache:new Map(),stops:true,wait:0,last:-1,dark:0};
const lineWords=()=>([tr('Долина'),tr('Виадук'),tr('Тоннель'),tr('Станция'),tr('Еловый лес'),tr('Пастбища'),tr('Ущелье'),tr('Старый город'),tr('Виноградники'),tr('Крепость'),tr('Озёрный берег'),tr('Мельницы'),tr('Депо'),tr('Нагорье')]);
const waypoints=lineWords();
function dice(i,s=0){
 let a=Math.imul(i+1,0x45d9f3b)^Math.imul(s+7,0x27d4eb2d);
 a=Math.imul(a^(a>>>16),0x7feb352d);a=Math.imul(a^(a>>>15),0x846ca68b);
 return ((a^(a>>>16))>>>0)/4294967296
}
// One trip seed controls geography, settlements, trees and infrastructure.
// The seed never affects weather, particles or the two permanent maps.
const regional=(i,n)=>dice(i^route.seed,n);
function stopIndex(n){
 return 3+6*n+(n===0?0:floor(regional(n,88)*3)-1)
}
function sector(i){
 let n=floor((i-3)/6);
 if(stopIndex(n)>i)n--;
 if(stopIndex(n+1)<=i)n++;
 return n
}
const permutations=[[1,2,7],[9,1,2],[2,11,1],[10,2,8],[12,1,2],[1,8,2],[4,2,1],[1,9,10],[13,6,9],[7,10,5],[8,11,7],[1,4,0],[12,7,10],[4,2,13],[11,8,2],[5,1,7]];
const landscapes=[0,4,5,6,7,8,9,10,11,12,13];
const sectionKinds=new Map();
function landmark(i){
 let cached=sectionKinds.get(i);if(cached!==undefined)return cached;
 const n=sector(i),p=i-stopIndex(n),r=regional(n,191);
 let kind;
 if(i===-1)kind=1;
 else if(i===0)kind=[0,7,0,8,0,7][floor(regional(0,127)*6)];
 else if(i===1)kind=[1,10,11,9][floor(regional(0,144)*4)];
 else if(i===2)kind=2;
 else if(!p)kind=3;
 else if(p<=3)kind=permutations[floor(r*permutations.length)][p-1];
 else{
  let idx=floor(regional(i,4)*landscapes.length);
  kind=landscapes[idx];if(kind===landmark(i-1))kind=landscapes[(idx+4)%landscapes.length]
 }
 if(sectionKinds.size>64)sectionKinds.clear();
 sectionKinds.set(i,kind);return kind
}
function villageName(i){
 let n=sector(i)+1;
 const names=[tr('Сан-Луко'),tr('Монтевера'),tr('Ривальта'),tr('Вальдино'),tr('Кастельмо'),tr('Сантино'),tr('Белларо'),tr('Фонтанелла'),tr('Лузерна'),tr('Пьетра'),tr('Фиора'),tr('Вернето'),tr('Сан-Вито'),tr('Понте'),tr('Виллано'),tr('Ровето'),tr('Бринно'),tr('Пино'),tr('Каприно'),tr('Лугано')];
 return names[((n*7+floor(regional(n,301)*5))%names.length+names.length)%names.length]+(['','','',tr('-Альто'),tr('-дель-Рио'),tr('-Бассо')][floor(regional(n,313)*6)])
}
function lineX(s){
 const i=floor(s/span),t=s/span-i;
 const node=j=>107*sin(.92*j+(route.seed%413)*.012)+41*sin(1.47*j+(route.seed%239)*.017)+43*(regional(j,2)-.5);
 const a=node(i),b=node(i+1),slope=b-a;
 const left=landmark(i-1)===3?a-node(i-1):(b-node(i-1))*.5;
 const right=landmark(i+1)===3?node(i+2)-b:(node(i+2)-a)*.5;
 return a+slope*t+(landmark(i)===3?0:t*(1-t)*((left-slope)*(1-t)+(slope-right)*t))
}
const valleySide=i=>regional(i,303)<.68?-1:1;
const seedOffset=()=>route.seed%15857;
const lineRail=t=>[lineX(t),t-route.base];
const metresPerZ=t=>hypot(1,lineX(t+.5)-lineX(t-.5));
function lineGround(x,s){
 const i=floor(s/span),u=s-i*span,kind=landmark(i),dx=x-lineX(s),d=abs(dx);
 let k=step(0,68,min(u,span-u)),seedS=s+seedOffset(),n=noise(x*.013,seedS*.011);
 const side=dx*valleySide(i),region=noise(seedS*.00081,x*.0012);
 let a=20.82+step(4,28,d)*((n-.51)*5+2.6*sin(s*.013+dx*.048));
 a+=step(36,270,d)*(11+112*noise(x*.004,seedS*.006))*(.23+1.24*region);
 a+=step(125,640,d)*(.29+1.25*region)*(75+254*ridged(x*.0036+38,seedS*.0037)+58*noise(x*.013,seedS*.009));
 if(kind===7||kind===12||kind===11)a=mix(a,20.56,k*step(129,89,d));
 if(kind===8)a=mix(a,20.5+max(0,d-13)*.24,k*step(160,94,d));
 if(kind===9)a=mix(a,20.78+step(36,67,side)*42,k*step(173,117,side)*step(5,16,side));
 if(kind===10)a=mix(a,-16+6*n,k*step(7,33,side)*step(372,188,side));
 if(kind===11)a=mix(a,-9,k*step(7,25,side)*step(51,33,side));
 if(kind===13)a+=k*step(dx<0?14:50,173,d)*(74+128*n);
 if(kind===0||kind===5||kind===10&&side<0||kind===13&&dx>0||kind===3){
  let limit=kind===0&&dx<0?78:kind===3&&dx<0?96:41;
  a=mix(a,20.82+sin(s*.041+x*.013)*.64,k*step(limit+22,limit,d)*step(5,18,d))
 }
 if(kind===3)a=mix(a,20.78,k*step(70,20,d));
 if(kind===1)a=mix(a,-16+6*n,k*step(228+180*regional(i,223),85,d));
 if(kind===6)a-=k*step(14,32,d)*step(215,60,d)*36;
 if(kind===2)a+=k*step(8,70,d)*(48+66*n);
 if(kind===4)a+=k*step(9,65,d)*29;
 return a
}
function* valleyStrip(i,kind){
 const start=i*span;
 const side=[0,5,11,21,35,43,54,68,78,94,108,128,149,174,208,248,295,352,426,497,585,700,820,978,1160,1380,1590];
 const offsets=side.slice(1).reverse().map(v=>-v).concat(side);
 let prev;
 for(let j=0;j<=20;j++){
  const s=start+j*16,z=s-route.base;
  let row=offsets.map(d=>{
   let x=lineX(s)+d;
   return [x,lineGround(x,s),z]
  });
  if(prev){
   group(lineX(s),z,1610).ground=true;
   for(let h=1;h<row.length;h++){
    let a=prev[h-1],b=prev[h],c=row[h],e=row[h-1];
    if(max(a[1],b[1],c[1],e[1])<=0)continue;
    let ht=(a[1]+b[1]+c[1]+e[1])*.25,x=a[0],n=noise(x*.014,s*.012);
    const slope=abs(a[1]-b[1])/abs(a[0]-b[0]);
    let shade=fade(hex(kind===5||kind===8?0x93904d:0x46724c),hex(kind===4?0x7d995a:0xb1b561),n);
    if(kind===7||kind===12)shade=fade(shade,hex(kind===7?0xae9b77:0x8f856e),step(0,50,min(j,20-j)*16)*.77);
    if(ht<6)shade=fade(shade,hex(0xb19d78),step(6,0,ht));
    shade=fade(shade,hex(0x23504b),step(27,128,ht)*.92);
    shade=fade(shade,hex(0x485561),step(.8,2,slope)*.75);
    shade=fade(shade,hex(0xe4e9e9),step(280,418,ht+n*60));
    const sx=((b[1]-a[1])+(c[1]-e[1]))*.5/(b[0]-a[0]),sz=((c[1]-b[1])+(e[1]-a[1]))/32-sx*(c[0]-b[0])/16;
    shade=tint(shade,clamp((.98+.24*sx-.16*sz)/sqrt(1+.16*(sx*sx+sz*sz)),.62,1.15));
    // Clip the banks at the water plane, matching the reflection pass.
    for(const tri of [[a,b,c],[a,c,e]]){
     let pts=[];
     for(let q=0;q<3;q++){
      let m=tri[q],r=tri[(q+1)%3];if(m[1]>0)pts.push(m);
      if((m[1]>0)!=(r[1]>0)){let t=m[1]/(m[1]-r[1]);pts.push([mix(m[0],r[0],t),0,mix(m[2],r[2],t)])}
     }
     for(let q=2;q<pts.length;q++)face(pts[0],pts[q-1],pts[q],tint(shade,rand(.965,1.035)),ht>80?3:2)
    }
   }
  }
  if(j%3===0)yield;
  prev=row
 }
 for(let n=0;n<(kind===4?870:500);n++){
  if(n%80===0)yield;
  let s=start+rand(0,span),d=rand(8,271),side=random()<.5?-1:1;
  if((kind===0||kind===3)&&d<(side<0?104:48)||kind===2&&d<64||kind===13&&side>0&&d<50)continue;
  if((kind===7||kind===12||kind===8||kind===11)&&d<110||kind===9&&d<136&&side===valleySide(i))continue;
  if(kind===5&&d<68||kind===10&&d<82&&side!==valleySide(i))continue;
  if(kind===4&&n%3===0)d=rand(9,50);
  let x=lineX(s)+side*d,y=lineGround(x,s);
  if(y<4||y>132||d>40&&noise(x*.031,s*.025)<.33)continue;
  let amber=noise(88+(s+seedOffset())*.00088,1.2+x*.001);
  tree(x,y-.8-min(3,d*.009),s-route.base,rand(7,22),kind===4||d>105||random()<.72-.33*amber?0:amber>.52&&random()<amber?3:random()<.48?1:2)
 }
 if(kind===0||kind===3){
  const first=kind===0?23:56;
  for(let n=0;n<(kind===3?2:3);n++)for(let j=0;j<10;j++){
   let s=start+j*29+rand(17,26),x=lineX(s)-first-n*23-rand(0,8);
   if(random()<.18&&j!==4)continue;
   villa(x,s-route.base,rand(-.75,.65),rand(.86,1.19),n===1&&j===4);
   yield
  }
  for(let j=0;j<27;j++){
   let s=start+rand(2,315),x=lineX(s)-(kind===0?rand(8,11):rand(34,40));
   tree(x,lineGround(x,s)-.55,s-route.base,rand(7,12),1)
  }
 }
}
function* trackStrip(i,kind){
 let start=i*span;
 for(let j=0;j<40;j++){
  if(j%5===0)yield;
  let s=start+j*8,midS=s+4,z=midS-route.base,x=lineX(midS),a=lineX(s),b=lineX(s+8),l=hypot(b-a,8),ang=atan2(8,b-a);
  let bridge=kind===1&&j>=2&&j<38;
  let tube=kind===2&&j>=6&&j<34;
  group(x,z,11);
  const at=(d,h,end)=>[end?b+d:a+d,h,z+(end?4:-4)];
  const strip=(d,h,D,H,c,light=0)=>quad(at(d,h,0),at(D,H,0),at(D,H,1),at(d,h,1),hex(c),light);
  if(tube)strip(-4.81,21,4.81,21,0x211e21,17);
  strip(-2.51,21.13,2.51,21.13,tube?0x262227:0x69635c,tube?17:3);
  for(const sign of [-1,1]){
   strip(sign*2.5,21.13,sign*3.1,bridge?20.36:20.55,tube?0x332c26:0x57534d,tube?17:3);
   let t=sign*.915*metresPerZ(midS);
   strip(t-.078,21.61,t+.078,21.61,tube?0xe7bd87:0xddd8c9,tube?17:0);
   for(let q of [-1,1])strip(t+q*.077,21.61,t+q*.077,21.27,0x564f48);
   if(bridge){
    strip(sign*3.1,20.36,sign*3.1,19.41,0x786855);
    strip(sign*3.1,22.42,sign*3.1,22.56,0x39464a);
    strip(sign*3.1,21.94,sign*3.1,22.01,0x39464a);
    for(let k=0;k<4;k++)rod(mix(a,b,k/4)+3.1*sign,20.27,z-4+k*2,.1,2.28,.13,0x384843)
   }
  }
  if(bridge)strip(-3.1,19.41,3.1,19.41,0x514139);
  origin((a+b)*.5,z,ang);
  group(x,z,8,194);
  for(let k=0;k<8;k++){
   let t=l*((k+.5)/8-.5);
   quad([t-.16,21.31,-1.54],[t+.16,21.31,-1.54],[t+.16,21.31,1.54],[t-.16,21.31,1.54],hex(tube?0x332c26:k%2?0x674f3e:0x584632),tube?17:3)
  }
  if(!tube&&!bridge&&kind!==3&&j%5===1){
   rod(0,20.45,-3.85,.19,2,.19,0xf6e9c9);
   rod(0,21.92,-3.85,.2,.29,.2,0x443c32)
  }
  origin()
 }
 if(kind===1)for(let k=0;k<12;k++){
  let s=start+16+k*24,a=lineX(s),b=lineX(s+24),z=s+12-route.base;
  group((a+b)/2,z,24);
  for(let u=0;u<10;u++){
   let rim=(j,d,h=0)=>{let r=PI*j/10,t=.5-.44*cos(r);return [mix(a,b,t)+d,7.8+9.57*sin(r)+h,s+24*t-route.base]};
   for(let d of [-2.93,2.93]){
    let A=rim(u,d),B=rim(u+1,d);
    quad(A,B,[B[0],20.12,B[2]],[A[0],20.12,A[2]],hex(d>0?0xa38c72:0x907864));
    let f=d*1.01;quad(rim(u,f),rim(u+1,f),rim(u+1,f,.75),rim(u,f,.75),hex(0xcbb699))
   }
   quad(rim(u,2.93),rim(u+1,2.93),rim(u+1,-2.93),rim(u,-2.93),hex(0x524539))
  }
  rod(a,0,s-route.base,6.17,20,3.28,0x99836c);
  if(k===11)rod(b,0,s+24-route.base,6.17,20,3.28,0x99836c)
 }
}

// Lined bore cut through a second, folded skin of rock. Each cross
// section follows the same centreline as the track, including on curves.
function alpineTunnel(i){
 const start=i*span;
 function arch(j,s,r=4.7){
  let a=(clamp(j,1,13)-1)*PI/12;
  return [lineX(s)+cos(a)*r,j===0||j===14?19:25.04+sin(a)*r*.86,s-route.base]
 }
 for(let k=0;k<28;k++){
  const s=start+48+8*k,x=lineX(s),z=s-route.base;
  group(x,z,16);
  for(let n=0;n<14;n++){
   const lit=(k%4===0||k%4===3)&&n<4;
   quad(arch(n,s),arch(n+1,s),arch(n+1,s+8),arch(n,s+8),hex(lit?0x634733:n===0||n===13?0x312c29:0x1d1b20),17);
   if(k%2===0)quad(arch(n,s,4.62),arch(n+1,s,4.62),arch(n+1,s+.48,4.62),arch(n,s+.48,4.62),hex(0x524b49),17)
  }
  if(k%2===0){
   box(x+4.41,25.16,z,.36,.58,1.34,hex(0x383432),17);
   box(x+4.29,25.26,z,.39,.39,1.2,hex(0xffd686),16);
   box(x-4.32,22.94,z,.21,.15,.61,hex(0xffdb94),16)
  }
  for(const d of [-1,1]){
   let a=lineX(s)+4.47*d,b=lineX(s+8)+4.47*d;
   quad([a,22,z],[b,22,z+8],[b,22.18,z+8],[a,22.18,z],hex(0x917455),17);
   for(let h of [23.91,24.12]){
    let u=[a,h,z],v=[b,h,z+8];quad(u,v,[b,h+.064,z+8],[a,h+.064,z],hex(0x151819),17)
   }
  }
 }
 const offsets=[-190,-119,-72,-47,-26,-10,0,10,26,47,72,119,190];
 function rock(s,d){
  const n=noise(d*.027,s*.026);
  return [lineX(s)+d,15+step(189,5,abs(d))*(43+n*38+step(0,79,min(s-start-48,start+272-s))*(72+71*n)),s-route.base]
 }
 for(let k=0;k<=14;k++){
  let s=start+48+k*16,x=lineX(s),z=s-route.base;
  group(x,z,209);
  for(let j=1;j<offsets.length;j++){
   let l=offsets[j-1],r=offsets[j],a=rock(s,l),b=rock(s,r);
   if(k<14)quad(a,b,rock(s+16,r),rock(s+16,l),tint(hex(0x516058),rand(.78,1.14)),2);
   if(k!==0&&k!==14)continue;
   let dir=k?1:-1;
   let A=[a[0],abs(l)<=10?34:12,z+dir*min(26,max(0,abs(l)-10)*.65)];
   let B=[b[0],abs(r)<=10?34:12,z+dir*min(26,max(0,abs(r)-10)*.65)];
   face(a,b,A,tint(hex(0x766f64),rand(.65,1.04)));
   face(A,b,B,tint(hex(0x66655e),rand(.79,1.25)));
   if(l===10||r===-10)face(A,B,[x+(l===10?10:-10),12,z],hex(0x575955))
  }
  if(k===0||k===14){
   let dir=k?1:-1;
   for(let j=1;j<13;j++){
    const A=arch(j,s),B=arch(j+1,s);
    quad(A,B,[B[0],34,z],[A[0],34,z],hex(0x7b7467))
   }
   for(let d of [-1,1]){
    rod(x+d*7.35,17,z,5.3,17,.57,0x8c8275);
    rod(x+d*9.15,20,z,1.45,14,2.1,0x605e58);
    for(let h=21;h<33;h+=1.38)rod(x+d*7.7,h,z,4.3,.063,.76,0x6a645f)
   }
   rod(x,33.48,z,20.78,.78,2.2,0xbab19c);
   rod(x,30.84,z,3.8,1.46,1.1,0x343936);
   for(let j=0;j<14;j++){
    let f=(n,r)=>{let p=arch(n,s,r);p[2]+=dir*.5;return p};
    quad(f(j,4.69),f(j+1,4.69),f(j+1,5.71),f(j,5.71),hex(j%2?0xb5a892:0xcdbea5))
   }
   box(x+3.76,24.7,z+.94*dir,.31,.43,.38,hex(0x71ffab),16)
  }
 }
}
function station(i){
 const s=(i+.5)*span,x=lineX(s),z=s-route.base,a=atan2(1,lineX(s+.5)-lineX(s-.5));
 group(x,z,106);
 origin(x,z,a);
 current.capSnow=true;
 rod(0,19,7.1,167,3.53,9.24,0xa09381);
 rod(0,22.531,2.94,167,.04,.48,0xffd989);
 for(let j=-80;j<=80;j+=4){
  rod(j,22.53,7.41,.054,.03,8.5,0x786f60);
  rod(j,22.2,2.46,.06,.33,.06,0x675c51)
 }
 const style=floor(regional(i,371)*3),canopy=[0x39635e,0x354c6a,0x733e34][style],tiles=[0xa84632,0x4c494d,0x603329][style];
 const wall=hex([0xe5be8c,0xcf8161,0xf2dda4,0xaac0b1,0xcab39b][floor(regional(i,240)*5)]);
 for(let j=-1;j<=1;j++){
  const h=j?(style===1?32.8:29.4):31.92+regional(i,31)*3,t=j*14;
  box(t,19,16,14,h-19,10,wall);
  for(let k of [-1,1])quad([t-7.5,h,16+6*k],[t+7.5,h,16+6*k],[t+7.5,h+2.9,16],[t-7.5,h+2.9,16],hex(tiles),2);
  for(let k of [-1,1])face([t+7*k,h,10.99],[t+7*k,h,21.01],[t+7*k,h+2.9,16],wall);
  for(let f=0;f<=(j&&style!==1?0:1);f++)for(let k=-1;k<=1;k++){
   let X=t+k*4.06,y=22.54+f*6;
   rod(X,y,10.85,2.67,4.13,.28,0xffe6bc);
   rod(X,y,10.69,2.21,3.91,.25,0x25544f);
   box(X,y+.91,10.53,1.77,2.69,.13,hex(0x455356),1);
   rod(X,y+.92,10.44,.14,2.7,.11,0x30453d);
   box(X,y-.29,21.06,2.43,3.87,.2,hex(0x684d42));
   box(X,y+.08,21.21,1.98,3.14,.18,hex(0x394244),Number(k===0));
   rod(X,y+.06,21.32,.17,3.22,.13,0x654738);
   rod(X,y-.34,21.22,2.87,.33,.53,0xefd1a1)
  }
 }
 if(style===1||style===2){
  let X=style===1?18:-18;
  box(X,26,17,7.8,14,7.9,wall);
  rod(X,36.73,17,8.35,.56,8.22,0x8c644b);
  for(let n=-1;n<=1;n++)rod(X+n*1.95,37.31,13,1.23,1.78,.18,0x344442);
  frustum(X,40,17,6.6,0,style===1?11:5,hex(tiles),8);
  for(let n=-1;n<=1;n++){
   rod(X+n*1.95,37.31,21,1.23,1.78,.18,0x344442);
   for(let q of [-1,1])rod(X+q*3.93,37.31,17+n*1.95,.18,1.78,1.23,0x344442)
  }
 }
 current.capSnow=false;
 for(let j=-5;j<=5;j++){
  let X=j*11;
  rod(X,22.6,5.16,.22,4.47,.22,0x215350);
  rod(X,26.83,6.83,.24,.25,7.64,0x193b38);
  box(X,26.47,4,.58,.41,.58,hex(0xffc57d),1);
  if(abs(j)%2){
   rod(X,23.12,8.01,4.12,.18,.81,0xa4512b);
   rod(X,23.38,8.43,4.12,.5,.13,0x9b4427);
   for(let k of [-1,1])rod(X+1.41*k,22.5,8.1,.19,.64,.59,0x233d38)
  }else if(j){
   rod(X,22.55,7.6,2.45,.67,1.2,0xac5f48);
   for(let k=-3;k<=3;k++)rod(X+k*.3,23.23,7.6,.36,rand(.3,.57),.48,k%2?0xc02835:0x45672a)
  }
 }
 current.capSnow=true;
 rod(0,27,7.44,120,.27,8.41,canopy);
 rod(0,27,3.2,120,.37,.16,0xe9cc91);
 current.capSnow=false;
 for(let X of [-73,70]){
  rod(X,22.53,5,.18,4.8,.18,0x214139);
  enamel(villageName(i),X,25.13,4.82,7);
  box(X,27.34,5,.61,.67,.61,hex(0xffbe66),1)
 }
 for(let x of [-36,7.82,36]){
  enamel(villageName(i),x,25.22,7.36,7.15);
  for(let dx of [-3,3])rod(x+dx,25.95,7.36,.097,1.13,.098,0x214139)
 }
 rod(78,20,-4.32,.19,7,.2,0x293d3b);rod(78,26,-4.32,.72,1.81,.59,0x172221);
 box(78,27.08,-4.32,.86,.46,.49,hex(0x4af791),16);
 origin()
}
// The faces of the platform clocks are in the same time zone as the sky.
function platformClocks(){
 const i=route.index;
 if(landmark(i)!==3)return;
 const s=(i+.5)*span,x=lineX(s),z=s-route.base;
 group(x,z,68,227);origin(x,z,atan2(1,lineX(s+.5)-lineX(s-.5)));
 for(let X of [-27.5,2.01,27.5]){
  const y=25.53,Z=5;
  rod(X,26.1,Z,.14,1.04,.18,0x32403c);
  const point=(a,r,d)=>[X+sin(a)*r,y+cos(a)*r,Z-d];
  for(let n=0;n<24;n++){
   let a=n*TAU/24,b=a+TAU/24;
   quad(point(a,.72,0),point(b,.72,0),point(b,.72,.15),point(a,.72,.15),hex(0x40473f));
   quad(point(a,.72,.15),point(b,.72,.15),point(b,.63,.15),point(a,.63,.15),hex(0x254244));
   face(point(a,.63,.15),point(b,.63,.15),point(0,0,.15),hex(0xffefd7),1);
   if(!(n%2))quad(point(a-.043,.48,.169),point(a+.043,.48,.169),point(a+.043,.58,.169),point(a-.043,.58,.169),hex(0x172b32))
  }
  for(let k=0;k<2;k++){
   let a=TAU*env.hour/(k?1:12),r=k?.52:.34,d=.185+.02*k;
   quad(point(a-1.6,.039,d),point(a+1.6,.039,d),point(a+.061,r,d),point(a-.061,r,d),hex(k?0xad3f32:0x17272c))
  }
 }
 origin()
}
function* makeSection(id){
 const kind=landmark(id);
 yield* valleyStrip(id,kind);
 yield* trackStrip(id,kind);
 if(kind===5||kind===0){yield;farm(id,kind)}
 if(kind===2)alpineTunnel(id);if(kind===3){station(id);siding(id)}
 if(kind>=7||kind===5||kind===0||kind===3)yield* landmarks(id,kind);
 rootTrees(id);freezeGeometry()
}
// Spread the next section over idle parts of several frames. Geometry
// and random state stay private to that section until it is complete.
function prepareAhead(){
 if(route.s-route.base<42)return;
 const id=route.index+6;
 let p=route.prep;
 if(!p||p.id!==id)p=route.prep={id,worker:makeSection(id),geo:[],wood:[],seed:regional(id,51)*4294967296|0,base:route.base};
 if(p.done)return;
 const visible=meshes,wood=trees,oldSeed=seed,before=current,h=houses.length;
 meshes=p.geo;trees=p.wood;seed=p.seed;
 let until=performance.now()+1.9;
 try{
  do{p.done=p.worker.next().done}while(!p.done&&performance.now()<until)
 }finally{
  p.seed=seed;seed=oldSeed;current=before;meshes=visible;trees=wood;houses.length=h;origin()
 }
}
function mountLine(initial=false){
 const idx=floor(route.s/span);
 if(idx===route.index&&!initial)return;
 if(initial){route.cache.clear();route.prep=null}
 if(route.prep?.done&&route.prep.id===idx+5)route.cache.set(idx+5,route.prep);
 route.prep=null;
 const dz=route.base-idx*span;
 route.base=idx*span;route.index=idx;
 if(!initial){cam.z+=dz;if(env.weather===4)env.front+=dz*sin(env.bearing)}
 for(let id of route.cache.keys())if(id<idx-3||id>idx+5)route.cache.delete(id);
 houses.length=0;cachedTag=null;
 for(let id=idx-3;id<=idx+5;id++){
  let c=route.cache.get(id);
  if(!c){
   meshes=[];trees.length=0;seed=regional(id,51)*4294967296|0;
   for(let _ of makeSection(id)){} 
   c={geo:meshes,wood:trees.slice(),base:route.base};route.cache.set(id,c)
  }else if(c.base!==route.base){
   const offset=c.base-route.base;
   for(let g of c.geo){
    g.z+=offset;
    for(let j=2;j<g.vert.length;j+=3)g.vert[j]+=offset
   }
   for(let j=2;j<c.wood.length;j+=6)c.wood[j]+=offset;
   c.base=route.base
  }
 }
 meshes=[];trees.length=houses.length=0;
 for(let c of route.cache.values()){meshes.push(...c.geo);trees.push(...c.wood)}
 fixedMeshes=meshes.length;shelter();
 if(!initial&&hardware)hardware.rebuild()
}
function newLine(){
 sectionKinds.clear();
 Object.assign(route,{s:arriving?-119:0,metres:0,v:arriving?0:drive.line/3.6,index:null,base:0,last:-1,wait:0,dark:0,prep:null})
}
function distanceAlong(from,to){
 let d=0;
 for(let s=from;s<to;s+=24){
  let t=min(to,s+24);d+=hypot(t-s,lineX(t)-lineX(s))
 }
 return d
}
function stationAhead(){
 let n=sector(floor(route.s/span)),i=stopIndex(n);
 if((i+.5)*span<route.s-.001||i===route.last&&!route.wait)i=stopIndex(n+1);
 return i
}
function lineStep(dt){
 let u=dt,i=stationAhead(),r=route;
 let target=(i+.5)*span,d=target-r.s;
 if(r.wait>0)r.wait=route.stops?max(0,r.wait-u):0;
 else{
  let targetV=drive.line/3.6;
  if(r.stops&&d>=0&&r.last!==i)targetV=min(targetV,sqrt(3.92*d*metresPerZ(r.s)));
  r.v=railResponse(r.v,targetV,u)
 }
 let ds=r.v*u/metresPerZ(r.s);
 if(r.stops&&r.last!==i&&d>=0&&d<=ds+.04){
  ds=d;r.last=i;r.wait=8;r.v=0
 }
 r.metres+=ds*metresPerZ(r.s);r.s+=ds;
 mountLine();
 const eyeS=r.s+(isDome()?-98:6);let j=floor(eyeS/span),w=eyeS-j*span;
 r.dark=landmark(j)===2?step(44,59,w)*step(276,260,w):0
}
function skipLine(){
 if(!endless||travelling)return;
 let i=route.index+1,s=i*span+3;
 route.metres+=distanceAlong(route.s,s);route.s=s;
 route.wait=0;route.v=drive.line/3.6;
 lineStep(0);animateObjects();updateCamera(0);
 setPause(false);panels();status();notify(waypoints[landmark(i)])
}
function lineStatus(){
 const i=stationAhead(),s=route.s,d=distanceAlong(s,(i+.5)*span);
 const text=route.wait?tr('Стоянка · ')+Math.ceil(route.wait)+tr(' с'):(d>999?(d/1000).toFixed(1).replace('.',english()?'.':',')+tr(' км'):Math.round(d)+tr(' м'));
 $('mileage').textContent=(route.metres/1000).toFixed(1).replace('.',english()?'.':',')+tr(' км  ·  ')+Math.round(route.v*3.6)+tr(' км/ч  ·  ')+waypoints[landmark(route.index)];
 $('stationName').textContent=(route.wait?'':tr('До станции '))+villageName(i)+' · '+text;
 let next=tr('Дальше · ')+waypoints[landmark(route.index+1)].toLowerCase()+' →';
 if($('nextScene').textContent!==next)$('nextScene').innerHTML=icon('train')+next
}
// Exterior camera slides above the track on the approach to a tunnel.
function railCamera(){
 const s=route.s,t=s-39,x=lineX(t),z=t-route.base;
 let u=landmark(route.index)===2?step(0,40,s-route.base):0;
 if(landmark(route.index-1)===2)u=step(87,8,s-route.base);
 const yaw=atan2(lineX(t+12)-lineX(t-12),24)+idleYaw+.59;
 const d=60*zoom,near=step(.24,.99,u);
 const offset=s+8.57;
 cam.x=mix(x-d*sin(yaw),lineX(offset),u);
 cam.z=mix(z-d*cos(yaw),offset-route.base,u);
 cam.y=mix(max(ground(cam.x,cam.z)+12,35+d*(.16+idlePitch)),25.6,near)+6*sin(PI*u);
 cam.yaw=angle(yaw+angle(atan2(lineX(s+14)-lineX(s),14)-yaw)*u);
 cam.pitch=mix((28-cam.y)/d,-.04,u)
}

// Small painted enamel station boards. Stroke geometry makes the lettering
// work in reflections and behind the window frame on either renderer.
const alphabet={
 A:'062046 1434',B:'060030413303 33453606',C:'4130100105163645',D:'06002041452606',E:'40000646 0333',F:'400006 0333',
 G:'41301001051636454323',H:'0006 4046 0343',I:'0040 2026 0646',J:'104045361605',K:'0006 400346',L:'000646',M:'0600234046',
 N:'06004640',O:'011030414536160501',P:'06003041423303',Q:'011030414536160501 2446',R:'06003041423303 2346',
 S:'413010010213334445361605',T:'0040 2026',U:'000516364540',V:'002640',W:'0005234540',X:'0046 4006',Y:'002340 2326',Z:'00400646',
 'А':'062046 1434','Б':'400006363542331303','В':'060030413303 33453606','Г':'400006',
 'Д':'07051110304547 0545','Е':'40000646 0333','З':'00304133453606','И':'00064046',
 'Й':'00064046 112231','К':'0006 400346','Л':'06204046','М':'0600234046',
 'Н':'0006 4046 0343','О':'011030414536160501','П':'06004046','Р':'06003041423303',
 'С':'4130100105163645','Т':'0040 2026','У':'002340 2306','Ф':'2026 11020435424111',
 'Ц':'00063630 364647','Ь':'00063645443303','Э':'003041453606 1343','-':'0343'
};
function enamel(name,X,Y,Z,w){
 name=name.toUpperCase();
 const u=min(.114,w/(6*name.length+2)),h=min(.113,u*1.35);
 box(X,Y-.58,Z,w,1.16,.13,hex(0xfdeac0),1);
 box(X,Y-.507,Z-.09,w-.14,1.014,.09,hex(0x133d4b));
 for(let j=0;j<name.length;j++){
  const start=X+(j*6+1-name.length*3)*u;
  for(let path of (alphabet[name[j]]||'').split(' ')){
   for(let p=2;p<path.length;p+=2){
    let x=start+u*path[p-2],y=Y+h*(3-path[p-1]),a=start+u*path[p],b=Y+h*(3-path[p+1]);
    let l=hypot(a-x,b-y);if(l<.001)continue;
    let dx=(a-x)*u*.42/l,dy=(b-y)*u*.42/l,z=Z-.149;
    quad([x-dx-dy,y-dy+dx,z],[a+dx-dy,b+dy+dx,z],[a+dx+dy,b+dy-dx,z],[x-dx+dy,y-dy-dx,z],hex(0xffefd7),16)
   }
  }
 }
}
function farm(i,kind){
 const start=i*span;
 for(let j=0;j<16;j++){
  const s=start+20*j,x=lineX(s),z=s-route.base;
  let a=lineX(s+20),b=z+20;
  group(x,z,38,355);
  for(let side of kind===0?[-1]:[-1,1]){
   let d=side*(kind===0?6.81:10);
   let h=lineGround(x+d,s),t=lineGround(a+d,s+20);
   for(let n=0;n<5;n++){
    let u=n/5;
    rod(mix(x,a,u)+d,mix(h,t,u)-.4,z+20*u,.2,1.82,.21,0x76513a)
   }
   for(let k of [.63,1.1])
    quad([x+d,h+k,z],[a+d,t+k,b],[a+d,t+k+.15,b],[x+d,h+k+.15,z],hex(0x996c49))
  }
 }
 if(kind!==5)return;
 for(let j=0;j<40;j++){
  const s=start+rand(12,302),x=lineX(s)+(random()<.5?1:-1)*rand(17,66),z=s-route.base;
  if((x-lineX(s))*valleySide(i)<0&&abs(x-lineX(s))<41&&abs(s-start-58-Math.round((s-start-58)/98)*98)<13)continue;
  group(x,z,4,375);origin(x,z,rand(0,3),lineGround(x,s));
  for(let n=0;n<10;n++){
   let limit=(k,d)=>[d,1.07+1.4*sin(k*TAU/10),1.4*cos(k*TAU/10)];
   quad(limit(n,1.31),limit(n,-1.31),limit(n+1,-1.31),limit(n+1,1.31),tint(hex(0xd0a250),1+.22*sin(n*.628)),n<5?2:0);
   for(let side of [-1.31,1.31])face(limit(n,side),limit(n+1,side),[side,1.07,0],hex(0xb38245))
  }
  origin()
 }
}

const drive={line:60,lake:20,lakeV:20/3.6,travel:0,base:20};
const railLimit=()=>drive[endless?'line':'lake'];
const trainVelocity=()=>endless?route.v:drive.lakeV;
const railInputs=['lineSpeed','trainSpeed','cabSpeed','flightSpeed'];
let railText='',speedMessage='';
function railReadout(){
 if(greek)return;
 const actual=Math.round(trainVelocity()*3.6),goal=railLimit();
 const label=(endless&&arriving||actual===goal)?(goal?goal+tr(' км/ч'):tr('Стоп')):
  actual+' → '+goal+tr(' км/ч');
 if(label!==railText){
  railText=label;
  for(const id of railInputs)$(id+'Value').textContent=label
 }
 if(speedMessage&&$('hudMessage').textContent===speedMessage&&$('hudMessage').style.opacity!=='0'){
  const text=tr('Поезд · ')+label;
  if(speedMessage!==text){speedMessage=text;$('hudMessage').textContent=text}
 }else speedMessage=''
}
function setRailSpeed(v,say=false,scaled=false){
 const cap=endless?120:80;
 v=clamp(Math.round(v),0,cap);
 drive[endless?'line':'lake']=v;
 if(!endless&&!scaled)drive.base=v/motion.rate;
 for(const id of railInputs){
  const control=$(id);
  control.max=cap;control.step=endless?5:1;control.value=v;
  control.setAttribute('aria-valuetext',v?v+tr(' км/ч'):tr('Стоп'))
 }
 for(let b of $('railPresets').children)selectButton(b,+b.dataset.rail===v);
 railReadout();
 if(say){speedMessage=tr('Поезд · ')+railText;notify(speedMessage)}
 needsDraw=true
}
function adjustTrain(v,say=false){
 if(greek)return;
 if(motion.paused)setPause(false);
 setRailSpeed(v,say)
}
function railResponse(current,desired,dt){
 // Brake more firmly than we accelerate, without instantaneous speed jumps.
 return current+clamp(desired-current,-dt*4.25,dt*3.06)
}
function lakeStep(dt){
 const prev=drive.lakeV,goal=drive.lake/3.6;
 drive.lakeV=railResponse(prev,goal,dt);
 // Integrate only the fraction spent accelerating on the last step.
 const ramp=min(dt,abs(goal-prev)/(goal<prev?4.25:3.06));
 const d=drive.lakeV*dt+(prev-drive.lakeV)*ramp*.5;
 if(d>0){drive.travel+=d;railT=forwardTrain(railT,d)%TAU}
}
function changeLine(){
 if(!endless||travelling)return;
 endPanorama();if(aboard())board(0);
 releaseSignal();route.seed=(route.seed+1+Math.floor(Math.random()*2147483646))>>>0;
 route.cache.clear();sectionKinds.clear();newLine();mountLine();flight=0;
 animateObjects();updateCamera(0);setPause(false);panels();status();notify(tr('Новый маршрут · ')+villageName(stationAhead()))
}

// Architectural sets use a local street axis along the tracks. The positive
// local Z axis points towards the tracks for a house on the right.
function placeNear(i,u,d,r=14){
 const s=i*span+u,x=lineX(s)+d,z=s-route.base,h=lineGround(x,s);
 const a=atan2(1,lineX(s+.5)-lineX(s-.5));
 group(x,z,r);origin(x,z,a,h);return h
}
function roofHouse(w,h,d,col,roof,pitch){
 box(0,-9,0,w,h+9,d,hex(col));
 let f=d*.5+.58,l=w*.5+.52;
 for(let b of [-1,1]){
  quad([-l,h,f*b],[l,h,f*b],[l,h+pitch,0],[-l,h+pitch,0],tint(hex(roof),b>0?.77:1),b>0?3:2);
  face([b*w/2,h,-f],[b*w/2,h,f],[b*w/2,h+pitch,0],tint(hex(col),.89));
  box(0,h-.32,b*d*.5,w+.37,.32,.54,hex(0x714734))
 }
 rod(-w*.27,h+pitch*.45,1.76,.94,pitch*.68+1,1.1,0x985e4c);
 rod(-w*.27,h+pitch*1.13+1,1.76,1.23,.29,1.39,0xd7b283)
}
function townhouse(i,u,side,city=false){
 const h=placeNear(i,u,side*(city?25+regional(i,Math.floor(u))*2.3:29),22);
 const style=floor(regional(i,707)*3);
 const levels=city?floor(rand(style===1?2:3,style===0?6:5)):floor(rand(1,3)),top=levels*3.55+.45;
 const paint=[0xe9b870,0xc96a49,0xecdcb8,0xc38062,0x91a99d,0xc8afa0,0xf4ca94];
 let col=paint[floor(rand(0,paint.length))],accent=[0x305b50,0x614534,0x7f3930,0x35485a][floor(rand(0,4))];
 if(city&&style===1){
  col=[0xf1dfbc,0xc1bba7,0xf6ebdf][floor(regional(i,u+41)*3)];accent=0x465b55
 }else if(city&&style===2){
  col=[0xa45b45,0xc07d53,0xab7d6a,0xc58b63][floor(regional(i,u+82)*4)];
  accent=0x493932
 }
 const w=city?rand(11,14):13;
 current.foot=w;
 roofHouse(w,top,10,city?col:[0xcaa783,0xa96d4d,0xf0d6a5,0xc38963][floor(regional(i,u)*4)],city?regional(i,u+412)<.5?0x79564a:0x55505a:regional(i,u+44)<.54?0x543d34:0x853e2b,city?([3.5,5.3,2.1][style]):4.7);
 for(let n=0;n<levels;n++){
  let y=n*3.55,f=side;
  for(let b of [-1,1]){
   let z=b*5.09;
   quad([-w*.5,y,z],[w*.5,y,z],[w*.5,y+.23,z],[-w*.5,y+.23,z],hex(city?0xeee3c5:0x674331));
   for(let j=-1;j<=1;j++){
    const x=j*3.37,Y=y+(n===0&&j===0?.04:.92),t=y+2.92;
    const rect=(l,r,m,H,Z,c,e=0)=>quad([l,m,Z],[r,m,Z],[r,H,Z],[l,H,Z],hex(c),e);
    rect(x-.82,x+.82,Y,t,z,0x2d4144,random()<.42?1:0);
    if(b===f){
     for(let q of [-1,1])rect(x+.9*q,x+1.4*q,Y,t,z,accent);
     rect(x-.072,x+.072,Y,t,z+.046*b,0xd5c4a4);
     rect(x-1,x+1,Y-.15,Y,z,0xeedabe)
    }
   }
   if(b===1)for(let q of [-1,1])for(let t of [-1,1]){
    let Z=2.2*t,X=q*(w*.5+.12);
    quad([X,y+.89,Z-.78],[X,y+.89,Z+.78],[X,y+2.93,Z+.78],[X,y+2.93,Z-.78],hex(0x334444),random()<.47?1:0)
   }
  }
  if(n===1&&(!city||style!==2)){
   rod(0,y,side*5.72,w*.8,.25,1.63,city?0xcbb590:0x643a28);
   rod(0,y+1.11,side*6.41,w*.8,.12,.17,accent);
   for(let j=-6;j<=6;j++)rod(j*w*.062,y,side*6.42,.09,1.13,.09,accent);
   for(let j of [-3,3]){
    rod(j,y+.14,side*6.43,2,.56,.47,0x925439);
    rod(j,y+.69,side*6.45,1.91,.3,.43,0x44682d);
    rod(j,y+.87,side*6.48,1.64,.18,.44,0xd84e45)
   }
  }
 }
 if(city){
  if(style===2){
   for(let j=-1;j<=1;j++){
    const x=j*3.74,z=side*7.52;
    rod(x-1.86,-.1,z,.46,2.32,.56,0xf0cd99);
    for(let n=0;n<10;n++){
     let a=PI*n/10,b=a+PI/10;
     let corner=(t,h)=>[x+1.87*cos(t),h,z];
     quad(corner(a,2.03+1.22*sin(a)),corner(b,2.03+1.22*sin(b)),corner(b,3.55),corner(a,3.55),hex(0xe4b282))
    }
   }
   rod(5.58,-.1,side*7.52,.46,2.32,.56,0xf0cd99);
   rod(0,3.52,side*6.41,11.67,.24,2.91,0xeee2be)
  }else for(let k=0;k<11;k++){
   let x=k*.87-4.8,t=x+.87;
   quad([x,3.3,side*5.18],[t,3.3,side*5.18],[t,2.81,side*7.18],[x,2.81,side*7.18],hex(k%2?0xf9e4b7:accent),3)
  }
  rod(0,-.55,side*6.54,w+.18,.59,3.11,0xdfcaaa)
 }else{
  rod(0,-.15,side*6.12,3,.32,2.31,0xb5a290)
 }
 origin()
}
function castle(i,d){
 const s=span*i+155,h=placeNear(i,155,d*89,70);current.foot=38;
 const stone=hex(regional(i,77)>.55?0xa6977f:0xc2ac8b);
 const top=hex(0x36464b);
 for(let a of [-1,1]){
  box(a*22,-19,0,3.4,29,39,stone);box(0,-19,a*18,46,29,3.4,stone);
  for(let k=-4;k<=4;k++){
   box(a*22,10,k*3.74,3.2,1.86,2,stone);
   box(k*4.44,10,a*18,2,1.86,3.24,stone)
  }
  for(let b of [-1,1]){
   let x=a*22,z=b*18,height=rand(16,23);
   frustum(x,-20,z,6.57,5.6,height+20,stone,10);
   frustum(x,height,z,5.82,6.18,1.2,tint(stone,1.15),10);
   frustum(x,height+1.2,z,7,0,rand(9,15),top,10);
   for(let j=0;j<7;j++){
    let t=j*TAU/7;
    rod(x+sin(t)*5.5,height-4,z+cos(t)*5.5,.76,2.45,.76,0x253339)
   }
  }
 }
 roofHouse(21,27,17,0xefdfbe,0x4c4843,9);
 for(let b of [-1,1])for(let j of [-6,-2,2,6]){
  box(j,19,b*8.6,1.57,4.14,.28,hex(0x344145),1);
  box(b*10.6,19,j, .28,4.14,1.57,hex(0x344145),1)
 }
 rod(0,35,0,.24,10,.24,0x4c3522);
 face([0,44.9,0],[0,41.6,0],[7,43,1],hex(0xca4836));
 origin()
}
function winery(i){
 for(let d of [-1,1]){
  for(let j=0;j<15;j++){
   let s=i*span+j*16+40;
   group(lineX(s)+d*52,s-route.base,58,530);
   for(let r=0;r<10;r++){
    let loc=(v,t)=>{
     const x=lineX(v)+d*(18+r*6);
     return [x,lineGround(x,v)+t,v-route.base]
    };
    const a=loc(s,-.26),b=loc(s+16,-.26),c=loc(s+16,1.55),e=loc(s,1.55);
    quad(a,b,c,e,hex(r%2?0x455b2a:0x536329));
    quad(c,e,[e[0]+1.37,e[1],e[2]],[c[0]+1.37,c[1],c[2]],hex(r%2?0x93a044:0xb0a34d),2);
    rod(a[0],a[1],a[2],.22,2.25,.25,0x805b34)
   }
  }
 }
}
function mill(i,u,d){
 let y=placeNear(i,u,d,31);
 current.foot=9;
 frustum(0,-4,0,6.1,3.99,21,hex(0xf5e2bd),14);
 frustum(0,17,0,5.12,.32,6,hex(0x5d3940),14);
 for(let q of [-1,1]){
  rod(q*4.79,4,0,.51,2.4,1.21,0x303636);
  rod(0,8,q*4.71,1.38,1.69,.41,0x2e4140)
 }
 rod(0,13.42,0,.65,.65,12.41,0x503931);
 origin()
}
function movingMills(){
 for(let n=route.index-2;n<=route.index+2;n++)if(landmark(n)===11){
  let d=valleySide(n);
  for(let [u,o] of [[85,68],[201,80]]){
   placeNear(n,u,d*o,34);
   let z=d*6.23;
   for(let j=0;j<4;j++){
    let a=clock*.328+j*PI/2+u,P=(r,w)=>[cos(a)*r-sin(a)*w,13.74+sin(a)*r+cos(a)*w,z];
    quad(P(.1,0),P(12,0),P(12,-.49),P(.1,-.49),hex(0x6a462e));
    quad(P(2.6,.01),P(11.9,.01),P(11.9,1.69),P(2.6,1.1),hex(0xffefd0))
   }
   rod(0,13.14,z,1.05,1.05,.72,0x73432a);origin()
  }
 }
}
function railYard(i,d){
 for(let j=0;j<3;j++){
  placeNear(i,78+j*61,34*d,42);current.foot=22;
  roofHouse(41,9,20,j===0?0xaf6750:0xc3875d,0x565051,4.32);
  for(let k=-4;k<=4;k++){
   let c=hex(0x3d4a4a),z=10.15*d;
   box(k*4.26,3.51,z,2.98,3.52,.23,c,j%2);
   rod(k*4.26,3.51,z+.16*d,.14,3.52,.15,0x645645)
  }
  if(j===0){
   for(let x of [-10,6]){
    frustum(x,10,3,2.81,1.81,29,hex(0x8e4d3e));
    for(let k=0;k<3;k++)frustum(x,32+k*2.9,3,2.25,2.25,.93,hex(0xe9d5a5))
   }
  }
  origin()
 }
 placeNear(i,260,36*d,28);
 for(let a of [-3.6,3.6])for(let b of [-3.6,3.6])rod(a,-3,b,.89,19,.89,0x454a48);
 frustum(0,15,0,7.3,7.3,8,hex(0x8f4b39),12);
 frustum(0,23,0,7.9,.12,3,hex(0x434948),12);origin();
 for(let j=0;j<11;j++){
  let h=placeNear(i,53+j*19,11*d,15);
  rod(0,-.31,0,19.5,.52,3.2,0x635953);
  for(let k of [-.84,.84])rod(0,.22,k,19.5,.22,.13,0x9e9186);
  if(j>2&&j<10){
   rod(0,.43,0,17,.74,3.4,0x272d32);
   box(0,1.17,0,16.9,3.29,3.36,hex([0x815341,0x536a5a,0x49555e][j%3]));
   for(let k=-4;k<=4;k++)rod(k*1.74,1.34,d*1.75,.11,3.1,.13,0x3b4142)
  }
  origin()
 }
}
function* landmarks(i,kind){
 const d=valleySide(i),s=i*span;
 if(kind===7){
  for(let side of [-1,1]){
   for(let j=0;j<12;j++){
    townhouse(i,59+18*j,side,true);
    if(j%2===0){
     placeNear(i,54+j*18,side*11,9);
     rod(0,-1,0,.23,7,.23,0x273b3b);
     box(0,6,0,.66,1,.66,hex(0xf7de9a),1);
     rod(0,7,0,.97,.19,.97,0x223b3b);origin()
    }
    yield
   }
   for(let j=0;j<13;j++){
    let t=s+48+j*16,a=lineX(t),b=lineX(t+16),z=t-route.base;
    group(a+side*15,z,27,580);
    quad([a+side*12,20.79,z],[b+side*12,20.79,z+16],[b+side*18,20.79,z+16],[a+side*18,20.79,z],hex(0x8b7b68),3)
   }
   for(let j=0;j<8;j++){
    let t=s+61+27*j,x=lineX(t)+side*60;
    villa(x,t-route.base,rand(-.45,.45),rand(1,1.45),j===3&&side===d)
   }
  }
 }else if(kind===8){
  winery(i);yield;
  for(let j=0;j<5;j++){
   let t=s+71+43*j,x=lineX(t)+d*99;
   villa(x,t-route.base,.23,rand(1.04,1.31),j===1);yield
  }
 }else if(kind===9){
  castle(i,d);
  for(let j=0;j<4;j++)townhouse(i,96+j*36,d,false)
 }else if(kind===11){
  mill(i,85,d*68);mill(i,201,d*80);
  for(let j=0;j<6;j++)townhouse(i,66+j*31,-d,false)
 }else if(kind===12){
  railYard(i,d);yield;
  for(let j=0;j<4;j++)townhouse(i,59+j*52,-d,false)
 }else if(kind===10||kind===5||kind===3){
  for(let j=0;j<5;j++){
   if(kind===5&&j%2)continue;
   townhouse(i,58+j*49,kind===3?1:-d,false);yield
  }
  if(kind===10)for(let k=0;k<7;k++){
   let t=s+86+k*24,x=lineX(t)+d*(82+rand(-21,51)),z=t-route.base;
   group(x,z,24);origin(x,z,rand(0,TAU));rod(0,0,0,7,1.1,2.25,0x614032);
   rod(0,1,0,.15,10.4,.15,0x66442b);face([0,11,0],[.1,1.5,0],[4.2,1.5,.32],hex(k===5?0xe98547:0xf9eacd));origin()
  }
 }else if(kind===13||kind===0){
  for(let j=0;j<4;j++)townhouse(i,65+j*53,1,false)
 }
}
