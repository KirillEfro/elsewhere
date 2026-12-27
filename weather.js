'use strict';
// A periodic world-space volume. The camera only affects projection and
// selection of the closest periodic copy. Fade out before that copy changes.
// Packed screen-space capsules are shared by both render paths.
const drops=new Float32Array(4096*8);
let nDrops=0;
function precipitation(){
 nDrops=0;
 if(endless&&route.dark>.9)return;
 localAir();
 if(isDome())nightAir();
 if(japan)blossomWind();
 if(greek)volcanicAir();
 if(env.flakes>.006)fallField(true);
 if(env.rain>.006||env.weather===4&&env.band>-145)fallField(false)
}
function fallField(snow){
 const cab=inCab(),p=isDome()?glassTail.pose:subjects[0].pos,ca=cab?cos(p.a):0,sa=cab?sin(p.a):0;
 const t=clock,front=env.weather===4&&!snow,density=snow?env.flakes:front?1:env.rain;
 const ax=snow?.81:wetX*3.1,az=snow?.39:wetZ*3.1;
 const breeze=.56*sin(t*.71)+.52*sin(t*.21);
 const scale=clamp(H/720,.7,1.84),power=quality===0?.48:ambient.on?.62:1;
 const layers=snow?[28,78,194]:[29,83,187];
 for(let level=0;level<3;level++){
  const L=layers[level],k=1/L,base=(snow?0:3011)+level*18600;
  const cap=base+6*floor((snow?3010:2520)*power);
  const soft=snow?(.85-.105*level):.444-level*.051;
  for(let i=base;i<cap;i+=6){
   let a=grid[i+3],b=grid[i+4],size=grid[i+5];
   let strength=step(a-.08,a+.02,density);
   if(strength<.001)continue;
   const fall=snow?.67+1.63*b:13+9*b;
   const drift=snow?sin(t*(.7+a*.6)+size*61)*.41:0;
   let x=L*(wrap(grid[i]+.5+(ax*t*(.81+.38*size)+breeze+drift-cam.x)*k)-.5);
   let z=L*(wrap(grid[i+1]+.5+(az*t*(.74+.4*b)-drift*.64-cam.z-(endless?route.base:0))*k)-.5);
   let d=x*sy+z*cy;
   if(d<.58)continue;
   if(inside()&&x*sin(retreat.axis)+z*cos(retreat.axis)<paneZ()+.08)continue;
   let q=1/d,v=(x*cy-z*sy)*q,X=mid+F*v;
   if(X<-6||X>=W+6)continue;
   let y=L*(wrap(grid[i+2]+.5-(fall*t+cam.y)*k)-.5);
   let h=y*q,Y=hz-F*h;
   if(Y< -23||Y>=H+6||y+cam.y<.03)continue;
   let rr=(x*x+y*y+z*z)*k*k;
   if(rr>=.247||level&&rr<.011)continue;
   if(baikal&&abs(cam.z+z+202)<31&&abs(cam.x+x+56+.34*(cam.z+z+202))<11&&y+cam.y<11)continue;
   if(cab&&abs(x*ca+z*sa+(isDome()?domeSeats[glassTail.index][0]:seat.other?1.134:6.25))<8.18&&abs(z*ca-x*sa+(isDome()?domeSeats[glassTail.index][1]:seat.other?.733:0))<1.9)continue;
   if(endless){strength*=1-route.dark;let s=cam.z+route.base+z;if(landmark(floor(s/span))===2&&abs(wrap(s/span)-.5)<.35)continue}
   if(front)strength*=step(-54,56,env.band-x*wetX-z*wetZ);
   strength*=soft*(.61+.39*size)*step(.247,.154,rr)*step(.6,2.4,d)*(level?step(.011,.033,rr):1);
   if(strength<.013)continue;
   const r=snow?clamp(F*(.010+.019*size)*q,.86*scale,3.8*scale):clamp(F*.008*q,.55*scale,1.03*scale);
   const length=snow?0:clamp(F*q*.015,scale*.19,scale*1.1);
   const vel=ax*sy+az*cy;
   const u=length*(ax*cy-az*sy-v*vel),w=length*(fall+h*vel);
   if(nDrops>=drops.length)return;
   drops[nDrops++]=X;drops[nDrops++]=Y;drops[nDrops++]=q;drops[nDrops++]=r;
   drops[nDrops++]=u;drops[nDrops++]=w;drops[nDrops++]=strength;drops[nDrops++]=snow?1:0
  }
 }
}
function drawWeatherCPU(){
 const ice=hex(0xf4faff),water=hex(0xd0e6f4);
 for(let i=0;i<nDrops;i+=8){
  let x=drops[i],y=drops[i+1],q=drops[i+2],r=drops[i+3],u=drops[i+4],v=drops[i+5],a=drops[i+6];
  if(drops[i+7]===2){
   const col=hex((u<<16)+v),inv=1/(r*r);
   let bottom=min(H,hz+cam.y*F*q,y+r);
   for(let j=max(0,floor(y-r));j<bottom;j++){
    const row=(j+.5-y)**2*inv,end=min(W,x+r);
    for(let k=max(0,floor(x-r));k<end;k++){
     let f=j*W+k;if(Z[f]>q)continue;
     const w=1-row-(k+.5-x)**2*inv;
     if(w>0)pixels[f]=fade(pixels[f],col,a*w*w*w)
    }
   }
   continue
  }
  let inv=1/max(.0001,u*u+v*v);
  const c=drops[i+7]===3?graded(hex(0xffbfda),.64+.36*R,.49+.51*G,.62+.38*B):drops[i+7]?ice:water;
  const x1=max(0,floor(min(x,x+u)-r)),x2=min(W,max(x,x+u)+r+.5);
  const y1=max(0,floor(min(y,y+v)-r)),y2=min(H,max(y,y+v)+r+.5);
  for(let j=y1;j<y2;j++)for(let m=x1;m<x2;m++){
   let f=j*W+m;if(Z[f]>q)continue;
   let dx=m+.5-x,dy=j+.5-y,t=clamp((dx*u+dy*v)*inv);
   dx-=t*u;dy-=t*v;
   const alpha=a*clamp(r+.5-sqrt(dx*dx+dy*dy))*(1-.38*t);
   if(alpha>.004)pixels[f]=fade(pixels[f],c,alpha)
  }
 }
}
function windowPoint(x,y,z){
 const p=isDome()?glassTail.pose:subjects[0].pos,c=cos(p.a),s=sin(p.a);
 return project(p.x+c*x-s*z,21.64+y,p.z+s*x+c*z)
}
// A little steam above the cup, projected onto the view from the table.
function teaSteam(){
 if(abs(angle(seat.pan+1.12))>1.3)return;
 for(let j=0;j<3;j++){
  const age=wrap(clock*.29+j/3);
  const a=windowPoint(2.01+.022*sin(clock*1.6+j),2.47+.201*age,1.416);
  if(a.d<.2||a.x<0||a.x>W||a.y>H||a.y<0)continue;
  const r=F/a.d*(.023+.032*age);
  let plume=pen.createRadialGradient(a.x,a.y,0,a.x,a.y,r);
  plume.addColorStop(0,'rgba(249,249,248,.26)');plume.addColorStop(1,'rgba(249,249,248,0)');
  pen.globalAlpha=sin(age*PI)*(.6+.4*daylight);pen.fillStyle=plume;
  pen.fillRect(a.x-r,a.y-r,2*r,2*r)
 }
 pen.globalAlpha=1
}
let glassWet=false;
function windshieldSnow(){
 const cover=seat.ice;
 if(cover<.015)return;
 const shade=clamp(.24+.64*daylight+.08*seat.light);
 // Frost grows inward from the two vertical seals and the upper frame.
 // The lower edge is behind the speedometer housing and the console.
 for(let pass=0;pass<2;pass++){
  pen.fillStyle=daylight>.4?(pass?'#f2faff':'#b9d1da'):'#a0badd';
  pen.beginPath();
  const amount=quality===0?550:1090;
  for(let j=pass;j<amount;j+=2){
   const i=j*5+3730,u=grid[i],v=grid[i+1],sz=grid[i+2];
   let z,y;
   if(j%5<2){
    z=(u-.5)*2.864;
    y=3.691-v*v*(.05+.19*Math.pow(abs(z)/1.44,4)+.04*noise(z*8,51))
   }else if(j%5<4){
    y=2.642+u*1.04;
    z=(grid[i+3]>.5?1:-1)*(1.43-v*v*(.091+.104*u+.03*sin(y*31)))
   }else{
    z=(u-.5)*2.86;y=2.632+1.01*v
   }
   const r=hypot(z,y-2.404),theta=atan2(z,y-2.404);
   const swept=r>.155&&r<1.352&&abs(theta)<1.39;
   const power=swept?step(.29,4.2,clock-lastWipe[Math.round(theta*57.5+80)]):1;
   if(grid[i+4]>cover*power)continue;
   const pt=windowPoint(8.023,y,z);
   if(pt.d<.3||pt.x<0||pt.y<0||pt.x>W||pt.y>H)continue;
   const radius=min(9,(j%5===4?.0024:.0043)*(1+sz*2.9)*F/pt.d);
   pen.moveTo(pt.x+radius,pt.y);
   for(let b=1;b<8;b++){
    let a=b*.7854,rr=radius*(.54+grid[i+b]*.69);
    pen.lineTo(pt.x+cos(a)*rr,pt.y+sin(a)*rr)
   }
   pen.closePath()
  }
  pen.globalAlpha=(pass?.62:.39)*shade;pen.fill()
 }
 pen.globalAlpha=1
}
function atmosphere(){
 if(glassWet)pen.clearRect(0,0,W,H);
 glassWet=false;
 if(isDome()){
  if(actions.train&&seat.light>.02){
   for(const s of [-1,1]){
    let p=windowPoint(-7.31,2.462,s*1.48);
    if(p.d<.2)continue;
    let r=.48*F/p.d;
    if(p.x<-r||p.y<-r||p.x>W+r||p.y>H+r)continue;
    let g=pen.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
    g.addColorStop(0,'rgba(255,230,145,.57)');g.addColorStop(.4,'rgba(255,194,88,.23)');g.addColorStop(1,'rgba(255,173,66,0)');
    pen.globalAlpha=seat.light;pen.fillStyle=g;pen.fillRect(p.x-r,p.y-r,2*r,2*r);pen.globalAlpha=1;glassWet=true
   }
  }
  return
 }
 if(inCab()&&seat.other){glassWet=true;teaSteam();return}
 if(!inCab()||endless&&route.dark>.8||max(env.rain,seat.ice)<.015||abs(seat.pan)>1.86)return;
 glassWet=true;
 windshieldSnow();
 if(env.rain<.03)return;
 // Rain beads stick to the front glazing, not to the observer.
 glassWet=true;
 const angleNow=bladeAngle();
 for(let j=0;j<320;j++){
  const i=47000+j*4;
  const age=wrap(clock*(.28+grid[i]*.32)+grid[i+2]);
  const z=(grid[i+1]-.5)*2.84,y=2.49+grid[i+3]*1.24-.31*age**4;
  if(y<2.623||y>3.688)continue;
  const dist=hypot(z,y-2.404),theta=atan2(z,y-2.404);
  if(dist>.17&&dist<1.38&&abs(theta)<1.39){
   const since=clock-lastWipe[Math.round(80+theta*57.5)];
   if(since<.178+.76*grid[i]||abs(angleNow-theta)<.036)continue
  }
  const pt=windowPoint(8.028,y,z);
  if(pt.d<.4||pt.x<0||pt.y<0||pt.x>=W||pt.y>=H)continue;
  const r=clamp((.0026+.0047*grid[i])*F/pt.d,.65,4.2);
  pen.globalAlpha=.52*env.rain*step(0,.15,age)*step(1,.83,age);
  pen.lineWidth=r*.62;pen.beginPath();pen.arc(pt.x,pt.y,r,.17,2.75);pen.strokeStyle='#e2f6ff';pen.stroke();
  pen.beginPath();pen.arc(pt.x,pt.y,r,3.45,5.87);pen.strokeStyle='#38535c';pen.stroke()
 }
 pen.globalAlpha=1
}

let optics=null,opticW=0,opticH=0;
function drawGlass(){
 // Static rubber eyecups with small scale marks. Render the landscape
 // with a narrower lens rather than upscaling a block of screen pixels.
 if(!optics||opticW!==W||opticH!==H){
  optics=document.createElement('canvas');opticW=optics.width=W;opticH=optics.height=H;
  const c=optics.getContext('2d'),r=min(H*.478,W*.337);
  c.fillStyle='rgba(6,14,18,.96)';c.fillRect(0,0,W,H);
  c.globalCompositeOperation='destination-out';
  for(let s of [-1,1]){
   const x=mid+s*.423*r;
   const g=c.createRadialGradient(x,H/2,r*.752,x,H/2,r);
   g.addColorStop(0,'black');g.addColorStop(.962,'rgba(0,0,0,.817)');g.addColorStop(1,'transparent');
   c.fillStyle=g;c.beginPath();c.arc(x,H/2,r,0,TAU);c.fill()
  }
  c.globalCompositeOperation='source-over';c.strokeStyle='rgba(23,32,31,.38)';
  c.lineWidth=1;c.beginPath();
  for(let i=-6;i<=6;i++){
   let x=mid+i*r*.055,y=H*.5;
   c.moveTo(x,y);c.lineTo(x,y+r*(i%3===0?.049:.022))
  }
  c.moveTo(mid-r*.36,H*.5);c.lineTo(mid+r*.36,H*.5);c.stroke()
 }
 glassWet=true;pen.drawImage(optics,0,0)
}

