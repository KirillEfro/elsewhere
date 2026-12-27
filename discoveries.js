'use strict';
// Ice caves grow in the local frame of the trail, not in camera space.
const sealPool={x:-22.8,z:-330.6,dive:-90};
const iceCave={entry:1.215,start:1.39,end:1.74};
function tunnelFrame(u){
 const [x,z]=trailAt(u),[X,Z]=trailAt(u+.0003),yaw=atan2(X-x,Z-z);
 const c=cos(yaw),s=sin(yaw);
 return (d,y,v=0)=>[x+c*d+s*v,y,z-s*d+c*v]
}
function frozenArch(){
 const {start,end}=iceCave;
 const faceIce=(a,b,c,d,hue)=>{
  const col=hex(hue);
  face(a,b,c,tint(col,rand(.88,1.08)));
  face(a,c,d,tint(col,rand(.84,1.06)))
 };
 const facets=14;
 let previous;
 for(let j=0;j<=18;j++){
  const at=tunnelFrame(mix(start,end,j/18)),center=at(0,0);
  group(center[0],center[2],28);
  const inner=[],outer=[];
  for(let i=0;i<=facets;i++){
   const a=PI*i/facets,t=cos(a),h=sin(a);
   inner.push(at(t*(8.7+rand(-.65,.85)),h*rand(7.7,9.3),rand(-.75,.75)));
   outer.push(at(t*(rand(14,18)+5*(1-h)),h*rand(13,17),rand(-1.6,1.6)))
  }
  for(let i=0;i<facets;i++){
   const side=i<3||i>10;
   if(previous){
    faceIce(inner[i],inner[i+1],previous.inner[i+1],previous.inner[i],side?0x4090ad:i%3===0?0x346d92:0x6199b2);
    faceIce(outer[i],outer[i+1],previous.outer[i+1],previous.outer[i],side?0x7ab5cd:0xd9f4fa)
   }
   if(!j||j===18)faceIce(outer[i],outer[i+1],inner[i+1],inner[i],i%3?0xb7e6f4:0x86c8dd)
  }
  // Tapered, asymmetric icicles stop well above the driver.
  for(let n=0;n<17;n++){
   const u=rand(-7.65,7.65),y=8.95*sqrt(1-(u/8.9)**2);
   const length=min(y-3.68,rand(1.05,4.52)),w=rand(.09,.34),v=rand(-1.55,1.55);
   const tip=at(u+.093,y-length,v);
   for(let k=0;k<4;k++){
    const A=k*PI*.5,B=A+PI*.5;
    face(at(u+cos(A)*w,y+1.12,v+sin(A)*w),at(u+cos(B)*w,y+1.12,v+sin(B)*w),tip,hex([0x99d7eb,0xbce7f1,0x68abc9,0xd3f7fc][k]))
   }
  }
  for(let s of [-1,1])for(let n=0;n<7;n++){
   let x=s*rand(6.6,9.35),v=rand(-1.76,1.76),h=rand(.4,2.77),d=rand(.25,1.52);
   const a=at(x-d,.003,v),b=at(x+d,.003,v+.28),c=at(x,.003,v+1.13),top=at(x+s*d,h,v-.39);
   face(a,b,top,hex(0x9fe5f6));face(a,c,top,hex(0x68c3dc));face(c,b,top,hex(0x548fb8))
  }
  previous={inner,outer}
 }
 group(sealPool.x,sealPool.z,6);origin(sealPool.x,sealPool.z);
 for(let i=0;i<28;i++){
  const edge=(j,r,y)=>[cos(j*TAU/28)*r,y,sin(j*TAU/28)*r*.77];
  face([0,.021,0],edge(i,1.12,.021),edge(i+1,1.12,.021),hex(0x194462));
  const pad=j=>edge(j,1.21+.047*sin(7*j),.063);
  quad(edge(i,1.12,.021),edge(i+1,1.12,.021),pad(i+1),pad(i),hex(i%2?0xa9dce6:0xdff6fc))
 }
 origin()
}
function flyToIce(){
 if(!baikal||travelling)return;
 if(arriving)depart(true);
 team.u=iceCave.entry;team.pace=1;team.fast=false;
 animateObjects();board(0);seat.tilt=-.075;rideView(0);
 notify(words('Ледяной грот · X — темп','Ice grotto · X to change pace'))
}
function visitSeals(){
 if(!baikal||travelling)return;
 if(arriving)depart(true);
 setMode('follow',1);idleYaw=idlePitch=0;zoom=1;
 sealView();animateObjects();needsDraw=true
}
function sealView(){
 const d=4.2*clamp(zoom,.77,2.65),a=idleYaw+(hardware?.056*sin(clock*.112):0);
 cam.x=sealPool.x-d*sin(a);cam.z=sealPool.z-d*cos(a);cam.y=max(.64,.42+d*(.213+idlePitch));
 cam.yaw=a;cam.pitch=(.56-cam.y)/d
}
function sealDive(){
 if(clock-sealPool.dive<4.2)return;
 sealPool.dive=clock;
 if(sound&&+$('volume').value)sound.event(6,0,.49);
 needsDraw=true
}
// Shared rings keep the close-up smooth. Parts are defined in metres.
const roundBands=Array.from({length:11},(_,i)=>[cos(i*TAU/10),sin(i*TAU/10)]);
function ovalPart(x,y,z,w,h,d,c,lit=0,n=4){
 let prev;
 for(let j=0;j<=n;j++){
  const v=PI*(j/n-.5),r=cos(v);
  const ring=roundBands.map(([a,b])=>[x+a*r*w,y+h*sin(v),z+b*r*d]);
  if(prev)for(let i=0;i<10;i++){
   const color=tint(hex(c),.806+.195*sin(v)+.103*roundBands[i][0]-.063*roundBands[i][1]);
   if(j>1)face(prev[i],prev[i+1],ring[i],color,lit);
   if(j<n)face(ring[i],ring[i+1],prev[i+1],color,lit)
  }
  prev=ring
 }
}
function drawSeals(){
 const {x,z,dive}=sealPool;
 subjects[1].pos={x,y:.46,z,a:0};
 const dist=hypot(cam.x-x,cam.z-z);
 if(dist>112)return;
 const near=dist<15,age=clock-dive;
 const t=clock%23,duck=max(step(.08,.72,age)*step(4.0,2.79,age),age>5?step(14,14.74,t)*step(18,16.9,t):0);
 group(x,z,5);
 for(let i=0;i<3;i++){
  const pup=i===1,k=pup?.72:1,body=pup?0xf9f3dc:0x74828a,light=pup?0xfff9eb:0xbac7c7;
  const h=i===0?.296-duck*1.14+.034*sin(clock*2):.342*k+.008*sin(clock*2+i);
  if(h<-.74)continue;
  const dx=[0,-1.62,1.84][i],dz=[0,-.165,.32][i],a=[-.18,.34,-.6][i]+sin(clock*.79+i*3)*.07;
  origin(x+dx,z+dz,a,h);
  const obj=(u,v,r,W,H,D,c,n=4)=>ovalPart(u*k,v*k,r*k,W*k,H*k,D*k,c,0,near?n:3);
  if(i){
   obj(0,-.298,.26,.56,.052,1.02,0x4e7384);
   obj(0,.045,.276,.461,.361,.956,body,6);
   for(let s of [-1,1]){
    obj(s*.396,-.205,-.042,.17,.086,.36,body);
    obj(s*.146,-.079,1.108,.182,.097,.325,body)
   }
  }else if(h>.06)obj(0,-.105,0,.443,.443,.471,body);
  const faceZ=i?-.343:-.067;
  const lift=(i?.384:.208)+.036*sin(clock*1.6+i)+.072*step(.06,.68,age)*step(5.42,4,age);
  if(h+lift*k<.043)continue;
  obj(0,lift,faceZ,.357,.33,.33,body,6);
  if(!near)continue;
  obj(0,lift-.136,faceZ-.136,.263,.165,.197,light);
  obj(0,lift-.043,faceZ-.365,.066,.037,.036,0x212933,3);
  const blink=wrap(clock*.206+i*.3)<.026;
  for(let s of [-1,1]){
   obj(.155*s,lift+.042,faceZ-.284,.052,blink?.009:.06,.042,0x12212c);
   if(!blink)obj(.148*s,lift+.063,faceZ-.321,.016,.018,.009,0xf6f6ec,3);
   obj(.075*s,lift-.091,faceZ-.299,.101,.063,.071,light);
   for(let j=0;j<3;j++)beam([s*.092*k,(lift-.085-.013*j)*k,(faceZ-.37)*k],[s*(.274+.035*j)*k,(lift-.045-j*.071)*k,(faceZ-.4)*k],.0029,0xc0caca)
  }
 }
 if(age<4.71){
  origin(x,z);
  for(let j=0;j<2;j++){
   const r=.26+wrap(age*.65+j*.49)*.784;
   for(let n=0;n<24;n++){
    const p=(u,w)=>[w*cos(u*TAU/24),.036,w*.753*sin(u*TAU/24)];
    face(p(n,r),p(n+1,r),p(n+.5,r+.021),hex(0xa6e9fa))
   }
  }
 }
 origin()
}

const teaSeat=4;
const service={drink:0,poured:-150,night:null};
const serviceName=(drink=service.drink)=>drink?words('Капучино','Cappuccino'):words('Какао','Cocoa');
function freshDrink(){
 if(!isDome())return;
 if(motion.paused)setPause(false);
 service.drink^=1;service.poured=clock;glassTail.mesh=null;
 if(sound&&+$('volume').value)sound.event(10,.2);
 animateObjects();needsDraw=true;notify(serviceName());expressLabels()
}
function coffeeTable(){
 const x=-2.09,z=1.293;
 const plate=(x,y,z,r,c,n=22)=>{
  for(let i=0;i<n;i++){
   const pt=i=>[x+cos(i*TAU/n)*r,y,z+sin(i*TAU/n)*r];
   face([x,y,z],pt(i),pt(i+1),hex(c))
  }
 };
 rod(-2.16,1.1,1.22,.1,.97,.149,0x523b2a);
 rod(-2.16,2.053,1.22,1.66,.08,1.207,0x633522);
 rod(-2.16,2.134,1.22,1.67,.022,1.21,0xc38c57);
 for(let i=0;i<8;i++)rod(-2.16,2.156,1.24+(i-4)*.141,1.636,.002,.003,0x774731);
 // Linen placemat with woven edge. Brass rim, enamel cup, and foam.
 rod(-2.06,2.16,1.232,.68,.007,.739,0x294e55);
 for(let t of [1,-1])for(let s of [.29,.312])rod(-2.06+t*s,2.168,1.232,.007,.003,.727,0xecc88e);
 plate(x,2.169,z,.216,0x173138);
 frustum(x,2.17,z,.136,.195,.026,hex(0xffe6be),24);plate(x,2.196,z,.195,0xfffcde);
 plate(x,2.197,z,.145,0xcc9650);plate(x,2.198,z,.137,0xf6e6c6);
 frustum(x,2.199,z,.087,.134,.15,hex(service.drink?0x216069:0xc85338),24);
 frustum(x,2.348,z,.134,.133,.009,hex(0xffde9d),24);
 plate(x,2.357,z,.133,0xffefc9);plate(x,2.358,z,.122,service.drink?0xc37840:0x643324);
 for(let j=0;j<8;j++){
  const handle=t=>[x-.098-.104*sin(t*PI/8),2.277+.055*cos(t*PI/8),z];
  beam(handle(j),handle(j+1),.012,0xf7deaf)
 }
 if(service.drink){
  const pt=i=>{
   const a=TAU*i/32;
   return [x+.004*sin(a)**3*16,2.359,z+.004*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
  };
  for(let j=0;j<32;j++)face([x,2.359,z],pt(j),pt(j+1),hex(0xfff0cc))
 }else for(let j=0;j<4;j++)ovalPart(x+.064*sin(j*1.72),2.362,z+.06*cos(j*1.72),.032,.021,.027,0xfff3dd,0,3);
 // A leather journal, stamped travel ticket and two butter biscuits.
 rod(-1.56,2.16,1.28,.364,.047,.542,0x693832);
 rod(-1.559,2.172,1.279,.351,.026,.55,0xf4d9ae);
 rod(-1.57,2.207,1.29,.22,.006,.42,0xf6d79e);
 for(let j of [-1,1])rod(-1.57,2.214,1.29+j*.133,.211,.003,.009,0xc8553b);
 for(let i=0;i<7;i++)rod(-1.57,2.214,1.239+i*.018,.137-.036*(i%3),.002,.007,0x654333);
 for(let i=0;i<2;i++){
  const X=-2.692+i*.1,Z=1.26+i*.109,Y=2.16+i*.043;
  frustum(X,Y,Z,.106,.102,.042,hex(0xb46731),12);
  plate(X,Y+.042,Z,.102,0xedb266,12);
  for(let j=0;j<6;j++)plate(X+.062*sin(j*1.38),Y+.043,Z+.062*cos(j*1.38),.012,0x703322,6)
 }
}
function endNightRun(){
 const old=service.night;
 if(!old)return;
 service.night=null;
 if(abs(env.hour-23.48)<.001&&env.weather===0&&!modeTime&&hrsTarget===null){
  const paused=motion.paused;
  setTimeMode(old.mode);setWeather(old.sky);env.hour=old.hour;hrsTarget=old.target;
  if(paused)setPause(true);status()
 }
 cachedTag=null;needsDraw=true
}
function starRun(){
 if(!endless||!passValid('dome')||travelling)return;
 if(service.night){endNightRun();expressLabels();panels();return}
 if(auroraOn)endAurora();
 openDome(3);
 const saved={hour:env.hour,sky:env.weather,mode:modeTime,target:hrsTarget,epoch:clock};
 setWeather(0);setTimeMode(0);service.night=saved;hrsTarget=null;env.hour=23.48;
 expressLabels();status();notify(words('Звёздный рейс · смотри в купол','Starlight run · look through the roof'))
}
function nightAir(){
 if(!isDome())return;
 const p=glassTail.pose;
 const age=clock-service.poured;
 if(age>=0&&age<90&&glassTail.index===teaSeat){
  for(let i=0;i<15;i++){
   const t=wrap(age*.318+i/15),x=-2.09+.057*sin(t*13+i%2+clock*2)*t,z=1.293+.028*cos(t*9);
   mote(p.x+x*cos(p.a)-z*sin(p.a),24.01+t*.32,p.z+x*sin(p.a)+z*cos(p.a),.019+.039*t,0xfffcdd,.144*step(1,.24,t)*step(90,63,age),1,38)
  }
 }
 if(!service.night)return;
 const t=clock-service.night.epoch,power=clamp(1-shroud*1.6)*dusk*(1-route.dark);
 if(power<.045)return;
 // World azimuth, with real depth tests against mountains and roof ribs.
 const sky=(a,h,r,c,v,small,limit)=>mote(cam.x+2400*sin(a),cam.y+2400*h,cam.z+2400*cos(a),r,c,v*power,small,limit);
 const N=quality===0?94:210;
 for(let i=0;i<N;i++){
  const a=PI+(grid[5200+i]-.5)*2.59,shape=.618+.334*sin(1.86*a-.26)+.056*sin(7*a),k=grid[183+i];
  const h=shape+(grid[4891+i]-.5)*(.17+.326*k);
  if(h<.27||abs(angle(a-cam.yaw))>1.16)continue;
  if(i<32)sky(a,h,221+125*k,i%3?0xb881f8:0x5cbdff,.128,10,122);
  sky(a,h,3.8+6*k,i%4?0xcbecff:0xffcea5,.49+.35*sin(t*.71+i*4),1.06,3.6)
 }
 for(let i=0;i<4;i++){
  const u=wrap(t*.119+i*.25);
  if(u>.172)continue;
  const phase=u/.172,cycle=floor(t*.119+i*.25),r=grid[(238+i+cycle*11)&65535];
  for(let n=0;n<28;n++){
   const v=phase-.008*n;
   if(v<0)break;
   sky(PI-.56+r*.64+v*.49,.83+.14*sin(i*8+cycle)-.406*v,n===0?29:9-n*.19,0xc8eeff,(1-n/28)*step(1,.67,phase),1.01,n?3.5:9)
  }
 }
}
function bindDiscoveries(){
 $('sealTrip').onclick=$('sealTool').onclick=visitSeals;
 $('archTrip').onclick=$('archTool').onclick=flyToIce;
 $('nightRun').onclick=starRun;
 $('coffeeOrder').onclick=()=>{if(!isDome()||glassTail.index!==teaSeat)openDome(teaSeat);freshDrink();panels()}
}
function discoveryLabels(){
 $('lakeTrips').hidden=$('iceTools').hidden=!baikal;
 $('sealTrip').innerHTML=$('sealTool').innerHTML=icon('focus')+words('Нерпы','Baikal seals');
 $('archTrip').innerHTML=$('archTool').innerHTML=icon('winter')+words('Ледяной грот','Ice grotto');
 $('nightRun').hidden=$('coffeeOrder').hidden=!endless||!passValid('dome');
 $('nightRun').innerHTML=icon('moon')+(service.night?words('Завершить звёздный рейс','End starlight run'):words('Звёздный рейс','Starlight run'));
 $('coffeeOrder').innerHTML=icon('tea08')+words('Заказать ','Order ')+serviceName(!service.drink).toLowerCase()
}
