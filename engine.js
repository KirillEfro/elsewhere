'use strict';
// Depth-correct scanline triangles, reflected about the plane of the lake.
function tri(x1,y1,q1,x2,y2,q2,x3,y3,q3,c) {
 if((x1<0&&x2<0&&x3<0)||(x1>=W&&x2>=W&&x3>=W))return;
 let t;
 if(y1>y2){t=x1;x1=x2;x2=t;t=y1;y1=y2;y2=t;t=q1;q1=q2;q2=t}
 if(y2>y3){t=x2;x2=x3;x3=t;t=y2;y2=y3;y3=t;t=q2;q2=q3;q3=t}
 if(y1>y2){t=x1;x1=x2;x2=t;t=y1;y1=y2;y2=t;t=q1;q1=q2;q2=t}
 if(y3<=0||y1>=H)return;
 const dy=y3-y1,dx=x3-x1,dq=q3-q1;
 let y=max(0,Math.ceil(y1)),end=min(H,Math.ceil(y3));
 if(y>=end)return;
 const k=dx/dy,v=dq/dy;
 let area=(x2-x1)*dy-dx*(y2-y1);
 if(abs(area)<.12)return;
 const grad=((q2-q1)*dy-dq*(y2-y1))/area;
 let u=x1+(y-y1)*k,w=q1+(y-y1)*v;
 for(let seg=0;seg<2;seg++){
  let lim=seg?end:min(end,Math.ceil(y2));
  if(y>=lim)continue;
  const m=seg?(x3-x2)/(y3-y2):(x2-x1)/(y2-y1);
  let b=x2+(y-y2)*m;
  for(;y<lim;y++,u+=k,b+=m,w+=v){
   let a=max(0,Math.ceil(min(u,b))),e=min(W,Math.ceil(max(u,b))),z=w+(a-u)*grad;
   let off=y*W,stop=off+e;
   for(let p=off+a;p<stop;p++,z+=grad)if(z>Z[p]){pixels[p]=c;Z[p]=z}
  }
 }
}
const near=.12;
function clipped(v,i,c){
 let p=[];
 for(let j=0;j<9;j+=3){
  let a=i+j,b=i+(j+3)%9,da=v[a+2],db=v[b+2];
  if(da>=near)p.push([v[a],v[a+1],da]);
  if((da<near)!=(db<near)){
   let t=(near-da)/(db-da);p.push([mix(v[a],v[b],t),mix(v[a+1],v[b+1],t),near]);
  }
 }
 const pt=p.map(a=>[mid+a[0]*F/a[2],hz+(cam.y-a[1])*F/a[2],1/a[2]]);
 for(let j=2;j<pt.length;j++)tri(...pt[0],...pt[j-1],...pt[j],c)
}
let meshes=[],current,ox=0,oz=0,rotX=1,rotZ=0,oy=0;
function origin(x=0,z=0,theta=0,y=0){ox=x;oz=z;rotX=cos(theta);rotZ=sin(theta);oy=y}
function group(x,z,r,range=2700){
 current={x,z,r,range,vert:[],tint:[],lamp:[]};meshes.push(current);return current
}
function face(a,b,c,col,emit=0){
 let pts=current.vert;
 for(let v of [a,b,c])pts.push(ox+rotX*v[0]-rotZ*v[2],oy+v[1],oz+rotZ*v[0]+rotX*v[2]);
 // Keep the room lighting independent of sky, precipitation and exterior lights.
 if(current.indoor&&!emit){
  const y=(a[1]+b[1]+c[1])/3,z=abs(a[2]+b[2]+c[2])/3;
  emit=y<1.6||z>1.75?5:y>3.64||z<.87?7:6
 }
 current.tint.push(col);current.lamp.push((current.tidal?8:0)+emit)
}
function quad(a,b,c,d,col,emit=0){face(a,b,c,col,emit);face(a,c,d,col,emit)}
function box(x,y,z,w,h,d,c,lit=0){
 const l=x-w*.5,r=x+w*.5,n=z-d*.5,f=z+d*.5,t=y+h;
 let a=[l,y,n],b=[r,y,n],e=[r,y,f],g=[l,y,f],A=[l,t,n],B=[r,t,n],E=[r,t,f],G=[l,t,f];
 quad(a,b,B,A,tint(c,.93),lit);quad(b,e,E,B,tint(c,1.02),lit);
 quad(e,g,G,E,tint(c,.83),lit);quad(g,a,A,G,tint(c,.68),lit);
 quad(A,B,E,G,tint(c,1.12),current.capSnow?2:lit);
 if(y>0)quad(a,b,e,g,tint(c,.56))
}
function rod(x,y,z,w,h,d,c){box(x,y,z,w,h,d,hex(c))}
function frustum(x,y,z,w,w2,h,c,n=8){
 for(let j=0;j<n;j++){
  const a=j/n*TAU,b=(j+1)/n*TAU;
  quad([x+w*sin(a),y,z+w*cos(a)],[x+w*sin(b),y,z+w*cos(b)],[x+w2*sin(b),y+h,z+w2*cos(b)],[x+w2*sin(a),y+h,z+w2*cos(a)],tint(c,.83+.17*sin(a)+.11*cos(a)))
 }
}
function boxBounds(g){
 let v=g.vert,loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;
 for(let j=0;j<v.length;j+=3){
  const x=v[j],z=v[j+2];loX=min(loX,x);hiX=max(hiX,x);loZ=min(loZ,z);hiZ=max(hiZ,z)
 }
 if(v.length){g.x=(hiX+loX)*.5;g.z=(hiZ+loZ)*.5;g.r=.5*hypot(hiX-loX,hiZ-loZ)+.15}
}
function freezeGeometry(){
 for(let m of meshes){
  m.vert=new Float32Array(m.vert);m.tint=new Uint32Array(m.tint);m.lamp=new Uint8Array(m.lamp);boxBounds(m)
 }
}
let cachedTag=null,cachedPixels,cachedZ,lastRain=0,lastMist=0,lastCloud=0;
function drawMeshes(first=0,last=meshes.length){
 const eye=cam.y*F,ratio=mid/F,plane=sqrt(1+ratio*ratio),cx=cam.x,cz=cam.z;
 for(let mIndex=first;mIndex<last;mIndex++){
  const g=meshes[mIndex];
  let gx=g.x-cx,gz=g.z-cz,side=gx*cy-gz*sy,dep=gx*sy+gz*cy;
  if(dep+g.r<near||abs(side)>dep*ratio+g.r*plane||gx*gx+gz*gz>g.range*g.range)continue;
  if(g.drift&&env.snow<.08)break;
  const a=g.vert,n=g.tint.length,lamps=g.lamp;
  const dim=ambient.enabled&&dusk>.16&&dep>32&&!g.vehicle&&!g.indoor?.66*dusk*step(.55,.95,cos(floor(clock/28)*1.1+g.x*.397+g.z*.73)):0;
  const rise=g.tidal?env.tide*14:g.drift?(env.snow-1)*4.8:0,close=dep<g.r+100;
  for(let j=0,i=0;j<n;j++,i+=9){
   let x1=a[i]-cx,z1=a[i+2]-cz,x2=a[i+3]-cx,z2=a[i+5]-cz,x3=a[i+6]-cx,z3=a[i+8]-cz;
   let d1=x1*sy+z1*cy,d2=x2*sy+z2*cy,d3=x3*sy+z3*cy;
   if(d1<near&&d2<near&&d3<near)continue;
   let l=x1*cy-z1*sy,m=x2*cy-z2*sy,r=x3*cy-z3*sy;
   let y1=a[i+1]+rise,y2=a[i+4]+rise,y3=a[i+7]+rise;
   if(g.tidal){
    if(max(y1,y2,y3)<=0)continue;
    y1=max(0,y1);y2=max(0,y2);y3=max(0,y3)
   }
   if(close&&min(d1,d2,d3)<near){
    clipped([l,y1,d1,m,y2,d2,r,y3,d3],0,shade(g.tint[j],dep,lamps[j]));continue
   }
   let p=1/d1,q=1/d2,s=1/d3;
   l=mid+l*p*F;m=mid+m*q*F;r=mid+r*s*F;
   if(max(l,m,r)<0||min(l,m,r)>=W)continue;
   let A=hz+(cam.y-y1)*F*p,B=hz+(cam.y-y2)*F*q,C=hz+(cam.y-y3)*F*s;
   if(min(A,B,C)>=H)continue;
   if(!close&&abs((m-l)*(C-A)-(r-l)*(B-A))<.24)continue;
   if(max(A,B,C)<0&&hz+eye*min(p,q,s)>=H)continue;
   let col=shade(g.tint[j],(d1+d2+d3)*.333,lamps[j]);
   if(dim&&lamps[j]===1)col=fade(col,shade(g.tint[j],dep,0),dim);
   if(env.weather===4&&!g.indoor){
    const wet=wetFactor(cx+(x1+x2+x3)/3,cz+(z1+z2+z3)/3);
    if(wet>.01)col=fade(col,hex(0x325771),wet*.29)
   }
   if(g.ground)col&=0xfeffffff;
   tri(l,A,p,m,B,q,r,C,s,col);
   if(hz+eye*min(p,q,s)<H&&max(y1,y2,y3)>0)
    tri(l,hz+(cam.y+y1)*F*p,p,m,hz+(cam.y+y2)*F*q,q,r,hz+(cam.y+y3)*F*s,s,col)
  }
 }
}
function project(x,y,z){
 let a=x-cam.x,b=z-cam.z,d=a*sy+b*cy;
 return {x:mid+F*(a*cy-b*sy)/d,y:hz+F*(cam.y-y)/d,d}
}
let trees=[];const sprites=[];
const tw=320,th=480,atlasCols=4,atlasW=tw*atlasCols,atlasH=th*4;
// Pre-render sixteen silhouettes once. Branches overlap in depth order
// and carry shade rather than a pre-baked summer or winter colour.
let forests=null;
function botanical(id,flowers=false){
 const type=id>>2,variant=id%4;
 let a=new Uint8Array(tw*th),key=1937+id*71537;
 const rand=(l,h)=>{key=(Math.imul(key,1664525)+1013904223)>>>0;return l+(h-l)*key/4294967296};
 function stroke(x,y,u,v,r,tone,w=.48){
  let n=Math.ceil(max(abs(u-x),abs(v-y)))+1;
  for(let j=0;j<=n;j++){
   let t=j/n,X=mix(x,u,t),Y=mix(y,v,t),s=mix(r,w,t);
   for(let z=max(0,Math.round(Y-s));z<=min(th-1,Math.round(Y+s));z++){
    const left=max(0,Math.round(X-s)),right=min(tw-1,Math.round(X+s));
    if(left<=right)a.fill(tone,z*tw+left,z*tw+right+1)
   }
  }
 }
 function lobe(x,y,w,h,tone,skew=0){
  // The three irregular lobes define the lit, half-lit and shaded planes.
  let f=rand(0,6),b=rand(0,6);
  for(let j=max(0,floor(y-h));j<=min(th-1,y+h);j++){
   const v=(j-y)/h,r=w*sqrt(max(0,1-v*v)),m=x+skew*v*w+.083*r*sin(f+v*5);
   const p=m-r*(.97+.1*sin(b+v*7)),q=m+r*(.95+.07*cos(f+v*9));
   for(let i=max(0,Math.ceil(p));i<=min(tw-1,q);i++){
    let u=(i-m)/w,c=u*.52-v+.1*sin(f+u*5)+.095*sin(b+v*7);
    a[j*tw+i]=clamp(Math.round(tone+(c>.39?3:c<-.29?-3:0)+c*2.7),6,31)
   }
  }
 }
 const lean=rand(-15,15),X=y=>160+lean*(1-y/480)+3*sin(y*.021+id);
 if(!flowers)for(let j=0;j<12;j++)stroke(X(480-j*35),480-j*35,X(445-j*35),445-j*35,max(1,(type===0?6:9)-j*.61),1,max(.7,8-j*.65));
 if(flowers){
  // Short, wind-spread sprays. The trunk and limbs are separate 3D meshes.
  let p=[];
  for(let n=0;n<65;n++){
   let f=n*2.399,g=sqrt(n/65),u=sin(f)*g,v=cos(f)*g;
   let x=159+u*117,y=245+v*153+34*sin(u*4+id);
   p.push([x,y,18-5*v+rand(-2.7,2.4),rand(16,33),rand(26,55)])
  }
  p.sort((a,b)=>a[2]-b[2]);
  for(let [x,y,t,w,h] of p){
   lobe(x,y,w,h,t-3);
   for(let j=0;j<35;j++){
    let f=j*2.399,r=rand(.26,1.03),s=cos(f)*r,a=x+sin(f)*w*r,b=y+s*h;
    let c=t-s*3+rand(-2,3);
    lobe(a,b,rand(3,8.5),rand(5,13),c);
    for(let n=0;n<4;n++)lobe(a+rand(-8,8),b+rand(-9,9),rand(1.2,3.8),rand(2,5.3),c+rand(-3,4))
   }
  }
 }else if(type===0){
  // Alternating sprays on downward-curving spruce limbs.
  let layers=21+variant,base=381-variant*6;
  for(let j=layers;j>=0;j--){
   let t=j/layers,y=26+(base-26)*t,x=X(y);
   let w=(6+119*t**.85)*(.93+.07*sin(j*.47+id));
   for(let row=0;row<5;row++){
    const side=(row+j)%2?1:-1,k=(row===4?.23:row>1?.8:1);
    let L=side*w*rand(.79,1.08)*k,D=rand(22,39)+abs(L)*rand(.13,.25);
    let Y=y+rand(-8,8),tone=13+rand(-2,3)+side*2.2-row*.41+4*(1-t);
    let px=x,py=Y-6,n=floor(9+abs(L)*.11);
    for(let i=1;i<=n;i++){
     let f=i/n,u=x+L*f,v=Y+D*(1-(1-f)**2)-f**4*rand(4,11);
     const s=1+9*(1-f)+3*t;
     stroke(px,py,u,v,s,clamp(floor(tone-4),6,30),s*.83);
     for(let q=0;q<3;q++){
      let m=rand(.64,1.17),h=q===0?rand(4,13):-rand(7,20),dx=side*(4+s)*m;
      let c=clamp(Math.round(tone+f*4+(q===0?-5:q===1?2:0)+rand(-2,2)),6,31);
      stroke(u,v,u+dx,v+h*m,s*.49,c,.51);
      if(q>0)stroke(u+dx*.44,v+h*m*.44,u+dx*1.3,v+h*.72,1.88,min(31,c+2),.42)
     }
     px=u;py=v
    }
   }
  }
  stroke(X(35),43,X(0),3,5,21)
 }else{
  const cypress=type===1;
  let points=[];
  if(cypress){
   for(let j=0;j<17;j++){
    let t=j/16,y=64+t*318,w=19+63*Math.pow(sin(PI*(.03+.84*t)),.77);
    points.push([X(y),y,w,46+14*t,14+t*1.3,0]);
    for(let d of [-1,1])points.push([X(y)+d*w*.67,y+rand(-13,10),w*rand(.37,.59),rand(34,58),16+d*3-t*2,d*.15])
   }
  }else{
   const spread=variant%2?108:99;
   for(let j=0;j<16;j++){
    let p=j*2.399,u=rand(.44,1),x=155+spread*sin(p)*u,y=205+143*cos(p)*u;
    let mid=X(363)+(x-X(363))*.37;
    stroke(X(381),381,mid,y*.44+176,5.6,1,3.8);
    stroke(mid,y*.44+176,x,y,3.3,1,.8);
    points.push([x,y,rand(32,56),rand(46,67),12+sin(p)*2,rand(-.24,.24)])
   }
   for(let j=0;j<22;j++){
    let p=j*2.399,u=sqrt((j+.4)/22),x=159+u*98*sin(p),y=197+128*u*cos(p);
    points.push([x,y,rand(38,57),rand(46,68),17+3*u*sin(p)-3*u*cos(p),rand(-.17,.17)])
   }
  }
  points.sort((a,b)=>a[4]-b[4]);
  for(let [x,y,w,h,t,s] of points){
   lobe(x,y,w*.92,h*.94,t-2.7,s);
   for(let i=0;i<21;i++){
    let p=i*2.399,u=rand(.41,.93),v=cos(p)*u,b=sin(p)*u;
    let m=x+(b+s*v)*w,n=y+h*v,k=t+rand(-2,2)+2*b-4*v;
    lobe(m,n,w*rand(.17,.31),h*rand(.16,.33),k,s);
    for(let r=0;r<7;r++){
     let dx=rand(-.27,.28),dy=rand(-.27,.29);
     lobe(m+dx*w,n+dy*h,rand(2,5.9),rand(2,6),k+3*dx-7*dy+rand(-1,1))
    }
   }
  }
 }
 for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
  const n=y*tw+x;
  if(a[n]<5)continue;
  const g=grid[(n*71+id)&65535];
  let tone=a[n]+(g-.5)*1.32+1.6*noise(x*.11,y*.15)-.9;
  a[n]=clamp(Math.round(tone),6,31)
 }
 // Prefilter coverage and illumination separately for subpixel foliage.
 const levels=[a];
 for(let level=1;level<=4;level++){
  const old=levels.at(-1),w=tw>>level,h=th>>level,b=new Uint8Array(w*h);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   let o=j*w*4+i*2,p=old[o],q=old[o+1],r=old[o+w*2],s=old[o+w*2+1];
   const k=!!p+!!q+!!r+!!s;
   b[j*w+i]=k>=2?Math.round((p+q+r+s)/k):0
  }
  levels.push(b)
 }
 return {data:a,levels,type,shape:(flowers?1.64:[.55,.37,.91,.85][type])*[.96,1.05,1,.91][variant]}
}
function atlasPixels(){
 const pixels=new Uint8Array(atlasW*atlasH*2);
 sprites.forEach(({data},i)=>{
  let ox=i%4*tw,oy=(i>>2)*th;
  for(let y=0;y<th;y++)for(let x=0;x<tw;x++){
   const k=((oy+y)*atlasW+ox+x)*2,d=data[y*tw+x];
   pixels[k]=d*8;pixels[k+1]=d?255:0
  }
 });
 return pixels
}
function tree(x,y,z,h,type=0){trees.push(x,y,z,h,type*4+(random()*4|0),rand(.82,1.12))}
// Sample the rendered facets, not the continuous noise field between
// grid vertices. Steep banks and slopes can otherwise leave trunks in midair.
function rootTrees(section=0){
 let out=0;
 for(let j=0;j<trees.length;j+=6){
  const x=trees[j],z=trees[j+2];
  const id=endless?floor((z+route.base-section*span)/16):(13+floor(x/144))*26+13+floor(z/144);
  let g=meshes[id];if(!g?.ground)continue;
  const a=g.vert;
  for(let k=0;k<a.length;k+=9){
   const X=a[k],Z=a[k+2],x1=a[k+3],z1=a[k+5],x2=a[k+6],z2=a[k+8];
   if(x<min(X,x1,x2)||x>max(X,x1,x2)||z<min(Z,z1,z2)||z>max(Z,z1,z2))continue;
   const u=x1-X,v=z1-Z,r=x2-X,t=z2-Z,den=u*t-v*r;
   if(abs(den)<1e-8)continue;
   const l=((x-X)*t-(z-Z)*r)/den,m=((z-Z)*u-(x-X)*v)/den;
   if(l<-.00001||m<-.00001||l+m>1.00001)continue;
   const y=a[k+1]*(1-l-m)+l*a[k+4]+m*a[k+7];
   if(y<.68)break;
   trees[j+1]=y-min(.78,y*.44);
   for(let h=0;h<6;h++)trees[out++]=trees[j+h];
   break
  }
 }
 trees.length=out
}
let petalsAtlas=null;
function makeTrees(){
 if(!forests)forests=Array.from({length:16},(_,i)=>botanical(i));
 if(japan&&!petalsAtlas)petalsAtlas=Array.from({length:4},(_,i)=>botanical(12+i,true));
 const palette=japan?[0x264f42,0x224d42,0x557848,0xe29fb7]:greek?[0x38594b,0x405e4b,0x788952,0x8c9758]:[0x32594c,0x446045,0x718445,0xad6e2b];
 for(let f of japan?forests.slice(0,12).concat(petalsAtlas):forests)sprites.push({...f,col:hex(palette[f.type])})
}
const tones=new Uint32Array(32);
function drawTrees(){
 const half=mid/F,E=cam.y*F,span=visibleSpan();
 if(span.right<=span.left)return;
 for(let i=0;i<trees.length;i+=6){
  let dx=trees[i]-cam.x,dz=trees[i+2]-cam.z,d=dx*sy+dz*cy;
  if(d<1.6||d>1850)continue;
  let sx=dx*cy-dz*sy;
  if(abs(sx)>half*d+15)continue;
  let q=1/d,sc=F*q,h=trees[i+3]*sc,y=trees[i+1]*sc,bot=hz+E*q-y;
  if(h<1||bot-h>H)continue;
  let sp=sprites[trees[i+4]],w=sp.shape*h,px=mid+sx*sc-w*.5;
  const level=h<41?4:h<83?3:h<160?2:h<326?1:0,aw=tw>>level,ah=th>>level,leaves=sp.levels[level];
  let x0=max(span.left,Math.ceil(px)),x1=min(span.right,Math.ceil(px+w)),wi=aw/w;
  if(x1<=x0)continue;
  let fog=fogTable[d|0];
  const base=tint(sp.col,trees[i+5]*(1-wetFactor(trees[i],trees[i+2])*.23));
  if(h<8){
   let val=fade(graded(fade(base,hex(0xd6e8f4),env.snow*.59),R,G,B),fogC,fog);tones.fill(val);
  }else if(env.snow<.002){
   tones[5]=tones[4]=tones[3]=tones[2]=tones[1]=composite(graded(0xff283646,R,G,B),fogC,fog);
   const red=(base&255)*R,green=(base>>8&255)*G,blue=(base>>16&255)*B;
   for(let n=6;n<32;n++){let f=.20+n*.0505;tones[n]=composite(rgb(red*f,green*f,blue*f),fogC,fog)}
  }else for(let n=1;n<32;n++)tones[n]=fade(graded(n<5?hex(0x463628):fade(tint(base,.20+n*.0505),tint(hex(0xe4f0ff),.46+n*.0205),env.snow*step(6.8,20,n)),R,G,B),fogC,fog);
  for(let pass=0;pass<2;pass++){
   let top=pass?hz+E*q+y:bot-h;
   if(top>H)break;
   let sh=pass?-ah/h:ah/h;
   for(let v=max(0,Math.ceil(top)),end=min(H,Math.ceil(top+h));v<end;v++){
    let row=clamp((v-top)*sh+(pass?ah:0),0,ah-1.001),off=floor(row)*aw,p=v*W+x0,j=(x0-px)*wi;
    for(let u=x0;u<x1;u++,p++,j+=wi){
     if(q<Z[p])continue;
     let idx=off+(j|0),val=leaves[idx];
     if(h>ah*.65&&val>=6&&j<aw-1){
      let t=j-floor(j),f=row-floor(row),a=leaves;
      if(a[idx+1]&&a[idx+aw]&&a[idx+1+aw])val=Math.round(mix(mix(val,a[idx+1],t),mix(a[idx+aw],a[idx+aw+1],t),f))
     }
     if(val){pixels[p]=tones[val];Z[p]=q}
    }
   }
  }
 }
}
function resizeBuffer(limit){
 const ar=clamp(playWidth()/playHeight(),.28,4);
 W=Math.round(min(1920,max(320,min(playWidth()*min(devicePixelRatio,1.35),sqrt(limit*ar)))));H=Math.round(W/ar);
 canvas.width=W;canvas.height=H;
 mid=W*.5;F=clamp(W*.68,H*.85,H*1.35);
 fxCanvas.width=W;fxCanvas.height=H;
 if(hardware)hardware.resize();
 else{buf=ctx.createImageData(W,H);pixels=new Uint32Array(buf.data.buffer);Z=new Float32Array(W*H)}
}
// The furnishings stay fixed in passenger coordinates while the train moves.
// Seed the depth buffer from the interior first, hiding work under the desk.
function visibleSpan(){
 return inside()&&retreat.mesh?.opening||{left:0,right:W,top:0,bottom:H}
}
function primeRoom(g){
 const index=meshes.length-1,tag=[W,H,F,retreat.pan,retreat.tilt,g.light].join(',');
 if(g.tag!==tag){
  Z.fill(0);pixels.fill(0);drawMeshes(index,index+1);
  if(g.floorZ?.length!==Z.length){g.floorZ=new Float32Array(Z.length);g.floorRGB=new Uint32Array(pixels.length)}
  g.floorZ.set(Z);g.floorRGB.set(pixels);g.tag=tag;
  // The uncovered pixels of the seated view stay in place as the train moves.
  // Limit the sky, water and tree loops to the visible span of the opening.
  const span={left:W,right:0,top:H,bottom:0};
  for(let y=0;y<H;y++){
   let l=0,r=W,off=y*W;
   while(l<r&&Z[off+l]>0)l++;
   if(l===W)continue;
   while(r>l&&Z[off+r-1]>0)r--;
   span.left=min(span.left,l);span.right=max(span.right,r);
   span.top=min(span.top,y);span.bottom=y+1
  }
  g.opening=span
 }else{Z.set(g.floorZ);pixels.set(g.floorRGB)}
}
function drawScene(){
 F=onboardFocal();
 hz=H*.49+F*cam.pitch;sy=sin(cam.yaw);cy=cos(cam.yaw);
 weather();precipitation();
 const stillRoom=inside()&&!drag?.moved&&!down('ArrowLeft')&&!down('ArrowRight')&&!down('ArrowUp')&&!down('ArrowDown')&&!(ambient.on&&(retreat.pan!==ambient.offset||retreat.tilt!==ambient.tilt));
 // The bridge vista and a train at a standstill can share the shore cache.
 const railStill=endless&&!inside()&&(arriving||route.v===0&&route.dark===0);
 let stationary=(!endless||railStill)&&(stillRoom||!inside()&&(arriving||motion.mode==='free'||baikal&&motion.mode==='follow'&&motion.chosen===1||railStill)&&!drag&&keys.size===0)&&abs(vX)+abs(vZ)+abs(vY)<.005&&modeTime===0&&hrsTarget===null&&env.weather!==4&&abs(env.rain-lastRain)<.001&&abs(env.mist-lastMist)<.001&&abs(env.cloud-lastCloud)<.001;
 let tag=stationary?[endless?route.s:null,cam.yaw,cam.pitch,cam.x,cam.y,cam.z,env.hour,W,H,F,env.weather,env.snow,env.tide,Math.round(env.wet*24),Math.round(env.rain*80),Math.round(env.cloud*80),Math.round(env.mist*80),ambient.enabled,floor(clock/28)].join(','):null;
 lastRain=env.rain;lastMist=env.mist;lastCloud=env.cloud;
 if(hardware){hardware.paint(tag);return}
 const foreground=inside()&&meshes.at(-1)===retreat.mesh;
 if(foreground)tag=tag?tag+','+retreat.mesh.light+','+roomSerial:null;
 if(tag&&cachedTag===tag){
  // Update a twelfth of the distant sky. Clouds travel less than one
  // source texel between two visits, while waves keep their full cadence.
  const buffer=pixels,depth=Z;
  pixels=cachedPixels;Z=cachedZ;drawSky(true);
  pixels=buffer;Z=depth;Z.set(cachedZ);pixels.set(cachedPixels)
 }
 else {
   if(foreground)primeRoom(retreat.mesh);else Z.fill(0);
   drawMeshes(0,fixedMeshes);finishGround();drawTrees();
   cachedTag=tag;
   if(tag){drawSky();if(cachedZ?.length!==Z.length){cachedZ=new Float32Array(Z.length);cachedPixels=new Uint32Array(pixels.length)}cachedZ.set(Z);cachedPixels.set(pixels)}
 }
 drawMeshes(fixedMeshes,meshes.length-(foreground?1:0));if(!tag)drawSky();water();if(nDrops)drawWeatherCPU();
 ctx.putImageData(buf,0,0)
}


// A single-channel footprint field shared by the software and GL renderers.
// It covers the actual ground, including steep slopes and the mirrored pass.
// Its cost is independent of trip length, and it needs no extra scene redraw.
const shadowField=new Uint8Array(1024*1024);
function shelter(){
 shadowField.fill(0);
 function stamp(x,z,size,square){
  if(abs(x)>1035||abs(z)>1035)return;
  const u=x*.5+511.5,v=z*.5+511.5,r=max(1.48,size*.5),q=1/(r*r);
  for(let j=max(0,Math.ceil(v-r));j<=min(1023,v+r);j++){
   let f=(j-v)**2*q;
   for(let i=max(0,Math.ceil(u-r));i<=min(1023,u+r);i++){
    let h=(i-u)**2*q,k=square?1-max(h,f):1-h-f;
    if(k<=0)continue;
    let at=j*1024+i;
    shadowField[at]=max(shadowField[at],min(255,298*k))
   }
  }
 }
 for(let i=0;i<trees.length;i+=6)stamp(trees[i],trees[i+2],trees[i+3]*(trees[i+4]>>2===1?.26:.393),false);
 if(!endless)for(let [x,z,y,w] of houses)stamp(x,z,w*.94,true);
 else for(let g of meshes)if(g.foot)stamp(g.x,g.z,g.foot,true)
}
function shadowSample(x,z){
 let u=x|0,v=z|0,t=x-u,r=z-v,a=v*1024+u,b=a+1024;
 return mix(mix(shadowField[a],shadowField[a+1],t),mix(shadowField[b],shadowField[b+1],t),r)
}
function finishGround(){
 let length=2.1+gold*2.7,dx=sin(lightAz)*length,dz=cos(lightAz)*length;
 let sx=511.5+cam.x*.5,sz=511.5+cam.z*.5,rr=cy*.5/F,tt=-sy*.5/F;
 const direct=(1-shroud)*daylight;
 const cheap=quality===0||endless||ambient.on||quality===1&&!inside()&&!arriving&&motion.mode!=='free';
 const shift=(Math.round(dx*.81))+(Math.round(dz*.81)*1024);
 for(let p=0;p<pixels.length;p++){
  let col=pixels[p];
  if(col>>>24!==254)continue;
  pixels[p]=col|0xff000000;
  let q=Z[p];if(q<.00092)continue;
  let a=p%W-mid,u=sx+(sy*.5+a*rr)/q,v=sz+(cy*.5+a*tt)/q;
  if(u<10||v<10||u>1013||v>1013)continue;
  if(cheap){
   const f=(u|0)+((v|0)<<10);
   const sh=(shadowField[f]*.29+direct*shadowField[f+shift]*.346)/255;
   const noise=q<.004?0:(sparkle[((((v-511.5)*1.6)|0)&255)*512+(((u-511.5)*8|0)&511)]-128)*.00032*(1-.73*env.snow);
   const gain=(256+256*(noise-.667*sh))|0;
   pixels[p]=0xff000000|((min(65535,(col&255)*gain)>>8))|(min(0xffff00,(col&65280)*gain)>>8&65280)|(min(65535,(col>>16&255)*(gain+(sh*50|0)))<<8&16711680);
   continue
  }
  let k=(shadowSample(u,v)*.31+direct*(shadowSample(u+dx,v+dz)*.27+shadowSample(u+dx*.48,v+dz*.48)*.14))/255;
  if(k>.014||q>.003){
   k*=step(.00092,.002,q);
   let g=1;
   if(q>.003){
    let h=(((v-511.5)*1.6|0)&255)<<9,x=(u-511.5);
    g+=(sparkle[h+((x*8|0)&511)]-127)*.00057*step(.003,.012,q)*(1-.73*env.snow)
   }
   pixels[p]=graded(col,g-.75*k,g-.61*k,g-.365*k)
  }
 }
}
