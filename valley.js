'use strict';
const regionX=523,regionZ=605;
const railPos=t=>[regionX*sin(t),185-regionZ*cos(t)+.5*regionX*sin(t)];
const railDist=(x,z)=>abs(hypot(x/regionX,(z-.5*x-185)/regionZ)-1)*490;
function terrain(x,z){
 if(baikal)return iceShore(x,z);
 if(endless)return lineGround(x,z+route.base);
 if(japan)return haruHeight(x,z);
 if(greek)return coastHeight(x,z);
 const n=noise(x*.0041,z*.0041),j=noise(x*.009,z*.009);
 let coast=hypot((x-68*sin(z*.006))/558,z/939)-1+.20*(n-.5)+.07*(j-.5);
 let base=coast*(148+115*n)+max(0,coast-.12)*(179*noise(x/93,z/114)+65*j);
 const slope=coast>.86?1:step(.26,.86,coast);
 base+=slope*(25+109*noise(x*.007,z*.005)+21*noise(z*.027,x*.024));
 base*=1-.76*step(1.09,2.1,coast)-.55*step(.28,.99,coast);
 let town=1-hypot((x-280)/206,(z+295-.34*(x-186))/134);
 let p=town*40+5*n+2*j;
 let island=(1-hypot((x+310)/102,(z-222)/74))*29+j*3;
 let nearHill=1-hypot((x+262)/181,(z+660)/205);
 let shore=1-hypot((x-370)/188,(z-315)/163);
 let hill=max(base,p,island,nearHill*75+8*n,shore*38+j*4);
 const dist=railDist(x,z);
 hill=min(hill,20+max(0,dist-8)*.59);
 return hill
}
function ground(x,z){return max(0,terrain(x,z))}
function buildValley(){
 // Concentric detail bands around the lake, half submerged shore cells.
 for(let k=-13;k<=12;k++)for(let m=-13;m<=12;m++){
  const X=k*144,Z=m*144;
  group(X+72,Z+72,115,2650).ground=true;
  let split=baikal?(abs(X)<360&&abs(Z)<360?12:6):(abs(X+72)>810||abs(Z+72)>1080)?4:9;
  if(abs(Z+320)<236&&abs(X-120)<380)split=16;
  let points=[],step=144/split;
  for(let a=0;a<=split;a++)for(let b=0;b<=split;b++){
   let x=X+a*step+(a>0&&a<split&&b>0&&b<split?rand(-.3,.3)*step:0);
   let z=Z+b*step+(a>0&&a<split&&b>0&&b<split?rand(-.3,.3)*step:0);
   let y=terrain(x,z);
   points.push([x,y,z])
  }
  for(let a=0;a<split;a++)for(let b=0;b<split;b++){
   let i=a*(split+1)+b;
   let A=points[i],B=points[i+1],C=points[i+split+2],D=points[i+split+1];
   land(A,B,C);land(A,C,D)
  }
 }
 if(baikal){buildBaikal();return}
 if(japan){cedars();return}
 if(greek)return;
 for(let i=0;i<22600;i++){
  const x=rand(-1280,1280),z=rand(-1460,1460),h=terrain(x,z);
  if(h<.9||railDist(x,z)<10||h>355||noise(x*.008,z*.009)<.315+random()*.17)continue;
  if((x>70&&x<410&&z>-430&&z<-170)||(x<-240&&x>-395&&z>170&&z<270))continue;
  let type=random()<.83?0:random()<.86?2:3;
  tree(x,max(0,h-2),z,rand(10,25),type);
 }
 for(let i=0;i<470;i++){
  const x=rand(-435,460),z=rand(-784,-458),h=terrain(x,z);
  if(h>1&&railDist(x,z)>9)tree(x,h-1,z,rand(10,25),random()<.7?0:2)
 }
}
function land(a,b,c){
 let h=(a[1]+b[1]+c[1])/3;if(max(a[1],b[1],c[1])<=0)return;
 let x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
 let u=b[0]-a[0],v=b[2]-a[2],p=c[0]-a[0],q=c[2]-a[2];
 let dy1=b[1]-a[1],dy2=c[1]-a[1];
 let slope=((dy1*q-dy2*v)*.89+(dy2*u-dy1*p)*.41)/(u*q-v*p);
 let a1=noise(x*.013,z*.012),light=clamp(.89-slope*.31,.53,1.22)*rand(.95,1.055);
 let color=fade(hex(0x345941),hex(0xb6b95b),a1);
 if(h>35)color=fade(color,hex(0x0c3437),step(35,145,h)*.79);
 if(h>225||abs(slope)>1.3)color=fade(color,hex(0x234653),clamp((h-225)*.006+max(0,abs(slope)-.9)*.3));
 if(h<2)color=hex(0x8c8063);
 if(japan){
  color=fade(hex(0x254e45),hex(0x97a657),a1);
  color=fade(color,hex(0x264554),step(27,128,h)*.82);
  if(h<4||abs(slope)>1.24)color=hex(0x836f60)
 }
 if(noise(x*.008,z*.009)>.54&&h>15)color=tint(color,.73);
 if(greek){
  color=fade(hex(0xa1866c),hex(0xe4cfa8),a1);
  if(abs(slope)<.43&&h>4)color=fade(color,hex(0x919057),.65*step(.24,.73,a1));
  if(h<3)color=hex(0xe5d3aa)
 }
 let pts=[];
 for(let [A,B] of [[a,b],[b,c],[c,a]]){
  if(A[1]>0)pts.push(A);
  if((A[1]>0)!=(B[1]>0)){
   let t=A[1]/(A[1]-B[1]);pts.push([mix(A[0],B[0],t),0,mix(A[2],B[2],t)])
  }
 }
 const col=tint(color,light);
 for(let i=2;i<pts.length;i++)face(pts[0],pts[i-1],pts[i],col,light<.87?3:2)
}
function viaduct(){
 const pieces=144,step=TAU/pieces;
 for(let j=0;j<pieces;j++){
  const t=(j+.5)*step,p0=railPos(t-step/2),p1=railPos(t+step/2),[x,z]=railPos(t);
  const ang=atan2(p1[1]-p0[1],p1[0]-p0[0]),w=hypot(p1[0]-p0[0],p1[1]-p0[1])+.18;
  group(x,z,w);
  origin((p0[0]+p1[0])*.5,(p0[1]+p1[1])*.5,ang);
  const col=tint(hex(0xa89377),rand(.955,1.05)),l=w/2;
  if(ground(x,z)<17.9){
   for(let dir of [-1,1]){
    let r=l-1.6;
    for(let i=0;i<9;i++){
     let a=PI*i/9,b=PI*(i+1)/9,X=-r*cos(a),X1=-r*cos(b),y=8+sin(a)*9.4,y1=8+sin(b)*9.4;
     quad([X,y,dir*3.2],[X,20,dir*3.2],[X1,20,dir*3.2],[X1,y1,dir*3.2],tint(col,dir<0?.93:.83));
     if(dir<0)quad([X,y,-3.2],[X1,y1,-3.2],[X1,y1,3.2],[X,y,3.2],tint(col,.44));
     quad([X,y,dir*3.23],[X,y+.74,dir*3.23],[X1,y1+.74,dir*3.23],[X1,y1,dir*3.23],tint(col,1.13));
    }
   }
   for(let dir of [-1,1]){
    box(dir*(l-.76),-.24,0,1.72,20.35,6.6,col);
    box(dir*(l-.76),0,0,2.25,2.35,7.6,tint(col,.74));
    box(dir*(l-.76),7.3,0,2.05,.82,7,tint(col,1.04));
   }
  }else box(0,11,0,w,9,6.4,col);
  current.capSnow=true;box(0,19.5,0,w+.3,1.44,7.05,tint(col,1.13));
  rod(0,20.94,0,w+.3,.48,6.4,0x47443f);
  current.capSnow=false;
  for(let dir of [-1,1]){
   rod(0,21.42,dir*1.1,w+.3,.17,.18,0xa69b8a);
   quad([-l,21.594,dir*1.1-.04],[l,21.594,dir*1.1-.04],[l,21.594,dir*1.1+.04],[-l,21.594,dir*1.1+.04],hex(0xd2c7af));
   rod(0,21.38,dir*3.12,w+.31,.58,.21,0x777566);
  }
  group(x,z,w,160);
  const ties=Math.round(w/1.26);
  for(let i=0;i<ties;i++){
   const u=(w-.18)*((i+.5)/ties-.5);
   quad([u-.17,21.49,-1.62],[u+.17,21.49,-1.62],[u+.17,21.49,1.62],[u-.17,21.49,1.62],hex(i%3?0x5d493b:0x56443a),3)
  }
  if(j%9===1){
   rod(0,21.43,2.77,.16,4.87,.16,0x443f3a);
   rod(0,25.24,2.77,.35,1.32,.68,0x213137);
   rod(-.1,26.5,2.77,.65,.082,.78,0x363f3b);
   for(let b=0;b<2;b++)diskX(-.187,25.59+b*.60,2.77,.178,b?0x71edb9:0x552f28,0,9);
   for(let b=0;b<3;b++)rod(-.01,22.53+b*.47,2.77,.17,.211,.174,0xf6e8cd)
  }
  group(x,z,w,440);
  for(let i=0;i<8;i++)rod(-w*.5+w*i/8,21.88,-3.12,.15,.93,.15,0x363e41);
  rod(0,22.78,-3.12,w,.105,.1,0x3c3936);
  origin()
 }
}
const roofColors=[0xa74527,0xb25532,0xc85530,0x783c28,0x664238,0xa74d2b,0x99412b];
const walls=[0xf3dfbd,0xecc99c,0xe49d73,0xf6d692,0xd99064,0xd4e1d6,0xfff0cc];
const houses=[];
function villa(x,z,ang=0,s=1,tower=false){
 const h=ground(x,z),w=s*rand(7.6,11.4),d=s*rand(7,10.8),floors=(random()*2|0)+2,y=floors*3.12*s;
 const col=hex(walls[floor(random()*walls.length)]),roof=hex(roofColors[floor(random()*roofColors.length)]);
 houses.push([x,z,h+y+5,w]);
 group(x,z,w+6).foot=w;
 origin(x,z,ang,h);
 box(0,-min(h,11),0,w,min(h,11)+y,d,col);
 box(0,y-.48,0,w+.3,.4,d+.38,hex(0x8c644b));
 const l=w*.5+.7,f=d*.5+.62;
 for(let sign of [-1,1]){
  quad([-l,y,sign*f],[l,y,sign*f],[l,y+f*.56,0],[-l,y+f*.56,0],tint(roof,sign<0?1.09:.78),sign<0?2:3);
  face([sign*(l-.72),y,0],[sign*(l-.72),y,-f],[sign*(l-.72),y+f*.56,0],tint(col,.86));
  face([sign*(l-.72),y,0],[sign*(l-.72),y,f],[sign*(l-.72),y+f*.56,0],tint(col,.86));
 }
 rod(l*.48,y+1,.5,1.1,f*.6,1.3,0xcdab87);
 group(x,z,w+5,670);
 for(let f=0;f<floors;f++)for(let i=-1;i<=1;i++)for(let sign of [-1,1]){
  let xx=i*w*.303,bt=f*3.12*s+.66,zz=sign*(d*.5+.059);
  let C=hex(0x384442),a=sign*(w*.5+.06),lit=random()<.58?1:0;
  quad([xx-.75,bt,zz],[xx+.75,bt,zz],[xx+.75,bt+1.6,zz],[xx-.75,bt+1.6,zz],C,lit);
  const zs=i*d*.289;
  let door=f===0&&i===0;
  let lower=door?-.54:bt;
  quad([a,lower,zs-.64],[a,lower,zs+.64],[a,bt+1.64,zs+.64],[a,bt+1.64,zs-.64],door?hex(0x67452d):C,door?0:lit);
  if(door){
   const X=a+sign*.046;
   quad([X,bt+.21,-.42],[X,bt+.21,.42],[X,bt+1.31,.42],[X,bt+1.31,-.42],C,lit);
   quad([a,bt+1.87,-1.13],[a,bt+1.87,1.13],[a+sign*1.1,bt+1.64,1.13],[a+sign*1.1,bt+1.64,-1.13],roof,2)
  }else if(d>7.5){
   const trim=hex(roof&1?0x3c5a51:0x684437);
   for(let q of [-1,1]){
    let L=zs+q*.69,U=zs+q*.995;
    quad([a,bt,L],[a,bt,U],[a,bt+1.64,U],[a,bt+1.64,L],trim)
   }
   quad([a,bt-.18,zs-.91],[a,bt-.18,zs+.91],[a,bt,zs+.91],[a,bt,zs-.91],hex(0xffebcc))
  }
  if(!i&&!f){
   const u=y+.23;
   quad([a,u,-.46],[a,u,.46],[a,u+.89,.46],[a,u+.89,-.46],hex(0x534135))
  }
  if(w>8.3){
   let c=hex(roof&1?0x405e56:0x694234);
   for(let q of [-1,1]){
    let l=xx+q*.79,r=xx+q*1.14;
    quad([l,bt,zz],[r,bt,zz],[r,bt+1.6,zz],[l,bt+1.6,zz],c)
   }
   quad([xx-.9,bt-.16,zz],[xx+.9,bt-.16,zz],[xx+.9,bt,zz],[xx-.9,bt,zz],hex(0xf6e2b9))
  }
 }
 if(tower){
  group(x,z,23);let stone=hex(0xf8e2b9);
  box(-8,-min(h,7),-2,7.6,29+min(h,7),7.6,stone);
  for(let y of [16,21.7,28.8])box(-8,y,-2,8.2,.7,8.2,hex(0x92745d));
  for(let sign of [-1,1])for(let i of [-1.4,1.4]){
   rod(-8+i,23,-2+sign*3.87,1.45,4.52,.23,0x303936);
   rod(-8+sign*3.87,23,-2+i,.2,4.52,1.45,0x303936);
  }
  for(let j=0;j<12;j++){
   let a=j*TAU/12,b=a+TAU/12;
   face([-8,19.1,-5.95],[-8+sin(a)*1.95,19.1+cos(a)*1.95,-5.95],[-8+sin(b)*1.95,19.1+cos(b)*1.95,-5.95],hex(0x314047))
  }
  rod(-8,18.95,-6.02,1.26,.2,.2,0xf7dc9f);rod(-8,18.95,-6.02,.16,1.5,.2,0xf7dc9f);
  frustum(-8,29,-2,5.9,3.9,2,hex(0x395654),8);
  frustum(-8,31,-2,4.0,0,12.5,hex(0x34565b),8);
  rod(-8,43,-2,.26,2.5,.26,0xcc9552);rod(-8,44,-2,1.3,.22,.22,0xfde5a3);
 }
 origin()
}
function village(){
 villa(140,-279,.18,1.63,true);
 for(let [X,Z,w,d,num] of [[198,-276,117,127,275],[-300,220,72,65,58],[352,325,72,90,90],[-472,506,75,95,55],[-490,-190,61,97,40],[250,870,215,95,96]]){
  for(let j=0;j<num;j++){
   let x=X+rand(-w,w),z=Z+rand(-d,d),y=terrain(x,z);
   if(y<3||y>52||railDist(x,z)<13||houses.some(a=>hypot(a[0]-x,a[1]-z)<a[3]*.63+9))continue;
   villa(x,z,rand(-.16,.68),rand(.78,1.21));
  }
  for(let i=0;i<num*1.7;i++){
   let x=X+rand(-w,w),z=Z+rand(-d,d),y=terrain(x,z);
   if(y<1.6||railDist(x,z)<8||houses.some(a=>hypot(a[0]-x,a[1]-z)<a[3]*.62+2))continue;
   let typ=random()<.64?1:random()<.8?2:3;
   tree(x,y-1,z,typ===1?rand(13,25):rand(9,17),typ);
  }
 }
 for(let i=0;i<8;i++){
  let z=-318+i*13,x=0;
  while(x<230&&terrain(x,z)<1.6)x+=1;
  if(x>=230||railDist(x,z)<10)continue;
  group(x,z,29);origin(x,z);rod(-6,.96,0,21,.58,2.6,0x87664e);
  for(let j of [-3,-9,-15])rod(j,0,0,.43,2.64,.48,0x604834);
  origin()
 }
}
function snowbanks(){
 // Rounded banks follow local slopes beside houses and at the treeline.
 let spots=[];
 for(let [x,z,y,w] of houses)for(let k=0;k<4;k++){
   let a=rand(0,TAU);spots.push([x+sin(a)*(w*.65+3),z+cos(a)*(w*.65+3),rand(2,5)])
 }
 for(let i=0;i<trees.length;i+=6*14)spots.push([trees[i],trees[i+2],rand(3,8)]);
 for(let [x,z,r] of spots){
   if(hypot(x-lodge.x,z-lodge.z)<6+r*1.6)continue;
   let h=terrain(x,z);if(h<1.6||h>135||!greek&&railDist(x,z)<9)continue;
   let high=.58*r+rand(.15,.55);
   let g=group(x,z,r*2,560);g.drift=true;
   let p=[x,h+high,z];
   let ring=(a,k)=>{let u=x+cos(a)*r*1.6*k,v=z+sin(a)*r*k;return [u,terrain(u,v)+(k===1?-1.35:high*.69),v]};
   for(let j=0;j<7;j++){
    let a=TAU*j/7,b=TAU*(j+1)/7;
    let u=ring(a,.54),v=ring(b,.54),c=tint(hex(0xe9f3ff),.91+.1*cos(a));
    face(p,u,v,c,4);
    quad(u,v,ring(b,1),ring(a,1),tint(c,.93),4)
   }
 }
}
function buildWorld(){
 seed=5236;
 meshes.length=trees.length=houses.length=sprites.length=fixedMeshes=0;cachedTag=null;
 origin();makeBackdrop();makeTrees();route.cache.clear();route.prep=null;
 if(endless){newLine();mountLine(true);return}
 buildValley();
 if(japan){rootTrees();haruWorld()}
 else{if(baikal)env.snow=1;else if(greek)buildCoast();else{viaduct();village()}rootTrees()}
 buildLodge();
 if(!baikal)snowbanks();
 freezeGeometry();shelter();
}

