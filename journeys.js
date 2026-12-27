'use strict';
let fixedMeshes=0;
const subjects=[
 {name:tr('Альпийский экспресс'),icon:'train',size:10},
 {name:tr('Озёрный паром'),icon:'boat',size:16},
 {name:tr('Воздушный шар'),icon:'balloon',size:14},
 {name:tr('Стая птиц'),icon:'bird',size:9},
 {name:tr('Парусник'),icon:'sail',size:9}
];
const actions={train:false,lanterns:false,boost:false,spread:false,sail:true,red:true,rise:0,wing:0,rig:1,rigRed:1,lastBell:-30};
function updateActions(dt){
 const k=1-exp(-dt*.64);
 actions.rise=mix(actions.rise,+actions.boost,k*.35);
 actions.wing=mix(actions.wing,+actions.spread,k);
 actions.rig=mix(actions.rig,+actions.sail,k);
 actions.rigRed=mix(actions.rigRed,+actions.red,k);
}
function chooseSubjects(){
 Object.assign(subjects[0],greek?{name:tr('Алые паруса'),icon:'sail',size:14}:{name:japan?tr('Экспресс «Хару»'):tr('Альпийский экспресс'),icon:'train',size:10});
 if(baikal)Object.assign(subjects[0],{name:words('Собачья упряжка','Dog sled'),icon:'sled',size:5});
 subjects[1].icon=baikal?'focus':'boat';subjects[1].size=baikal?2.45:16;
 subjects[1].name=baikal?words('Байкальские нерпы','Baikal seals'):greek?tr('Морской паром'):tr('Озёрный паром');
 subjects[3].name=greek?tr('Морские чайки'):tr('Стая птиц')
}
let railT=-.026;
const motion={rate:1,mode:'auto',chosen:0,paused:false};
function forwardTrain(t,distance){
 for(let i=0;i<4;i++){
 let dx=regionX*cos(t),dz=regionZ*sin(t)+dx*.5;
 t+=distance/(4*hypot(dx,dz))
 }
 return t
}
// One bounded buffer per car. Rebuild only on changes in livery, lights or detail.
const coachBuffers=[];
function positionCoach(m){
 const {v,p}=m;
 for(let j=0;j<v.length;j+=3){
  p[j]=ox+rotX*v[j]-rotZ*v[j+2];p[j+1]=oy+v[j+1];p[j+2]=oz+rotZ*v[j]+rotX*v[j+2]
 }
 current.vert=p;current.tint=m.colors;current.lamp=m.light;origin()
}
function train(index,t){
 const [x,z]=endless?lineRail(t):railPos(t),[x2,z2]=endless?lineRail(t+.02):railPos(t+.002),a=atan2(z2-z,x2-x);
 if(endless&&index===6)glassTail.pose={x,y:24.6,z,a};
 if(!index)subjects[0].pos={x,y:24.6,z,a};
 if(endless&&inside())return;
 const red=hex(japan?0x176058:0xcd2720),ivory=hex(0xffedc2),dark=hex(0x193442);
 origin(x,z,a,21.64);group(x,z,11,2450);
 if(index===6&&isDome()){domeShell();origin();return}
 if(index===0&&inCab()&&!isDome()){trainCab();origin();return}
 if(endless&&index===6&&glassTail.chosen){domeExterior();origin();return}
 current.vehicle=true;
 const l=7.73,w=1.875;
 const dist=hypot(x-cam.x,z-cam.z),detail=dist<124;
 const lit=actions.train;
 const blendLevel=Math.round(32*step(125,370,dist));
 const key=blendLevel+64*detail+128*lit+256*japan;
 const cached=coachBuffers[index];
 if(cached&&key===cached.key){positionCoach(cached);return}
 origin();
 const panel=(a,b,h,H,d,col,lamp=0)=>quad([a,h,d],[b,h,d],[b,H,d],[a,H,d],col,lamp);
 // The entire window belt is an actual cut in the side of each coach.
 // No window sits a fraction of a depth-buffer unit in front of a wall.
 box(0,.34,0,15.38,.52,3.54,hex(0x29373c));
 for(let d of [-1,1]){
  const s=d*w,paint=tint(hex(japan?0x155955:0xba2e24),d>0?.77:1),cream=tint(ivory,d>0?.81:1);
  panel(-l,l,.86,1.31,s,tint(paint,.76));
  panel(-l,l,1.31,1.94,s,cream);
  panel(-l,l,1.94,2.27,s,paint);
  panel(-l,l,3.99,4.43,s,paint);
  panel(-l,-7.12,2.27,3.99,s,paint);
  const glass=lit?hex(0xffbf5b):hex(0x223946);
  let frame=fade(paint,lit?hex(0xf6b766):hex(0x47535a),blendLevel*(.75/32));
  for(let j=0;j<8;j++){
   let x0=-7.12+j*1.78;
   panel(x0,x0+.26,2.27,3.99,s,frame);
   if(detail)panel(x0+.26,x0+1.78,3.59,3.99,s,lit?glass:hex(0x527581),+lit);
   panel(x0+.26,x0+1.78,2.27,detail?3.59:3.99,s,glass,+lit)
  }
  panel(7.12,l,2.27,3.99,s,paint);
  quad([-l,4.43,s],[l,4.43,s],[l,4.8,d*1.55],[-l,4.8,d*1.55],tint(hex(0xdad7c8),d>0?.76:1));
  quad([d*l,.86,-w],[d*l,.86,w],[d*l,4.43,w],[d*l,4.43,-w],d===1&&index===0||d===-1&&index===6?red:hex(0x602d2a));
  quad([d*l,4.43,-w],[d*l,4.43,w],[d*l,4.8,1.55],[d*l,4.8,-1.55],hex(0x939588));
  box(d*4.85,.01,0,3.41,.84,3.7,hex(0x232524));
  if(detail){
   for(let j of [-1,1])rod(d*6.99,1.13,1.918*j,.065,2.93,.074,0xd8bc8d)
  }
 }
 quad([-l,4.8,-1.55],[l,4.8,-1.55],[l,4.8,1.55],[-l,4.8,1.55],hex(0xe4ddc9));
 box(0,4.8,0,11.44,.32,2.48,hex(0x879391));
 if(index>0)box(7.97,1.32,0,.62,2.82,2.6,hex(0x35383a));
 if(index===0||index===6){
  const k=index===0?1:-1;
  box(8.02*k,.92,0,.57,1.4,3.62,red);
  quad([8.31*k,2.32,-1.81],[8.31*k,2.32,1.81],[7.73*k,4.43,1.81],[7.73*k,4.43,-1.81],dark);
  for(let s of [-1.81,1.81])face([8.31*k,2.32,s],[7.73*k,2.32,s],[7.73*k,4.43,s],red);
  for(let s of [-1.23,1.23])box(8.35*k,1.21,s,.10,.53,.58,ivory,1)
 }
 const saved=coachBuffers[index]={key,v:new Float32Array(current.vert),p:new Float32Array(current.vert.length),
  colors:new Uint32Array(current.tint),light:new Uint8Array(current.lamp)};
 origin(x,z,a,21.64);positionCoach(saved)
}
function craft(x,z,a,sail=false,red=false){
 const h=.12*sin(clock*1.08+z*.01);
 group(x,z,26);origin(x,z,a,h);
 const white=hex(0xfff1d8),hull=hex(red?0x65372c:0x204754);
 let len=sail?6.6:12.9,w=sail?1.67:3.64;
 current.vehicle=true;
 const bow=len*.62;
 for(let dir of [-1,1]){
  let d=w*dir;
  const edge=(bottom,top,f,t,col)=>{
   quad([-len,bottom,d],[f,bottom,d],[t,top,d],[-len,top,d],tint(col,dir>0?.81:1));
   quad([f,bottom,d],[len,bottom,0],[len,top,0],[t,top,d],tint(col,dir>0?.95:1.13))
  };
  edge(-.18,1.46,len*.55,bow,hull);edge(1.46,2,bow,bow,white);
  for(let j=0;j<16;j++){
   let l=-len*.32-((j*2+clock*4)%30),r=(len*.55-l)*.215+d*dir*.73;
   if(sail)r*=.72;
   let m=sin(j*3.445+clock*1.2)*.74;
   face([l,.18,dir*(r+m)],[l-3.25,.18,dir*(r+.67+m)],[l-3.07,.20,dir*(r-.05+m)],hex(j%2?0xa9d0c3:0xe4f8d7));
  }
 }
 quad([-len,0,-w],[-len,0,w],[-len,2,w],[-len,2,-w],hull);
 quad([-len,2,-w],[bow,2,-w],[bow,2,w],[-len,2,w],hex(0xd3ae80));
 face([bow,2,-w],[len,2,0],[bow,2,w],hex(0xd3ae80));
 if((!sail&&aboard(1))||(red&&aboard(0)))shipDeck(sail);
 if(sail){
  let r=red?actions.rigRed:actions.rig;
  let m=red?22:16.5;
  rod(0,1.6,0,.18,m,.18,0x645040);rod(-3,2.86,0,6,.22,.24,0x69402c);
  let u=[-.25,3+(m-2)*r,0],v=[-6.46,3,.18],w=[-.25,3,0],p=[-2.6,3+4*r,1.16*r];
  let silk=red?hex(0xca3d24):white;
  face(u,v,p,silk);face(p,v,w,tint(silk,.84));face(u,p,w,tint(silk,1.15));
  face([.22,2.3+(m-3)*r,0],[5.91,2.3,red?-.32:.52],[.22,2.34,0],hex(red?0xef643d:0xe4b468));
  face([0,m+1.6,0],[0,m+.62,0],[-2.8,m+1.1,sin(clock*4)*.5],hex(0xeb6b38));
 }else{
  const glow=+actions.lanterns,ports=glow?hex(0xffbe66):hex(0x223f4c);
  box(-1.5,2,0,16.8,.48,6.12,white);
  box(-1.5,2.48,0,16.8,1.53,6.12,ports,glow);
  if(hypot(cam.x-x,cam.z-z)<184)for(let s of [-1,1])for(let j=0;j<=8;j++)box(j*2.08-9.82,2.48,s*3.1,.145,1.53,.129,white);
  box(-1.5,4.01,0,17.4,.51,6.62,white);
  box(2.68,4.52,0,5.78,.57,4.7,white);
  box(2.68,5.09,0,5.78,1.15,4.7,ports,glow);
  box(2.66,6.24,0,6.13,.42,4.99,white);rod(2,6.66,0,.17,4.19,.17,0x565152);
  rod(-4.2,4.52,0,2.23,3.12,2.39,0xc44a2b);rod(-4.2,7.64,0,2.23,.7,2.39,0x2c363a);
 }
 origin()
}
function balloon(x,y,z){
 group(x,z,22);origin(x,z,0,y);
 const rings=[[0,1.8],[5,4.4],[13,9.3],[18,10.22],[22,9.15],[25,6.7],[26.8,3.4],[27.2,0]];
 for(let j=0;j<20;j++){
  const a=j*TAU/20,b=(j+1)*TAU/20;
  for(let i=1;i<rings.length;i++){
   let [h,r]=rings[i-1],[h2,r2]=rings[i];
   let col=hex(i===1||i===7?0x9b3730:[0xb53925,0xf6ad55,0xffe6ad,0xe26632][j%4]);
   quad([sin(a)*r,h,cos(a)*r],[sin(b)*r,h,cos(b)*r],[sin(b)*r2,h2,cos(b)*r2],[sin(a)*r2,h2,cos(a)*r2],tint(col,.78+sin(a)*.24+i*.024),actions.boost&&i<4?1:0)
  }
 }
 if(actions.boost){
  frustum(0,-3,0,.62,1.64,4+.62*sin(clock*11),hex(0xffb52c),8);
  box(0,-2.6,0,1,3,1,hex(0xffef87),1)
 }
 if(aboard(2)){wickerBasket();origin();return}
 rod(0,-6,0,3.3,2.73,3.05,0x653729);
 for(let i of [-1,1])for(let j of [-1,1])rod(i*1.14,-3.3,j*1.12,.12,3.4,.12,0x363339);
 origin()
}
function animateObjects(){
 activeObjects();incidents();
 if(inside())drawRetreat();
 else if(!endless)lodgeWindow()
}
function activeObjects(){
 if(!fixedMeshes)fixedMeshes=meshes.length;
 meshes.length=fixedMeshes;drawRipples();
 if(endless){
  movingMills();platformClocks();
  let s=route.s;
  for(let i=0;i<7;i++){train(i,s);s-=16.32/metresPerZ(s-8)}
  return
 }
 if(japan)lanterns();
 let t=railT;
 let x,z,a;
 if(baikal){subjects[4].pos=null;drawSeals();dogTeam()}
 else{
 if(greek){
  magma();
  t=flight*.026-.84;
  let x=39+154*sin(t),z=-398-139*cos(t),a=atan2(139*sin(t),154*cos(t));
  subjects[0].pos={x,y:9,z,a};craft(x,z,a,true,true)
 }else for(let j=0;j<7;j++){train(j,t);t=forwardTrain(t,-16.32)}
 t=flight*.020-.19;
 x=(japan?1:greek?40:-95)+(japan?108:157)*sin(t);z=(japan?130:greek?86:18)-(japan?184:240)*cos(t);
 a=atan2((japan?184:240)*sin(t),(japan?108:157)*cos(t));
 subjects[1].pos={x,y:3.3,z,a};craft(x,z,a);
 }
 t=flight*.0054-.432;x=344*sin(t);z=70-378*cos(t);
 let y=(greek?96:149)+sin(t*3)*11+actions.rise*80;
 subjects[2].pos={x,y:y+11,z,a:t};balloon(x,y,z);
 t=flight*.037-.85;x=257*sin(t);z=-180+226*cos(t);y=max(84+19*sin(3*t),ground(x,z)+36,greek?volcanicFloor(x,z)+28:0)+actions.wing*23;
 a=atan2(-226*sin(t),257*cos(t));subjects[3].pos={x,y,z,a};
 group(x,z,69,1170);
 for(let i=0;i<11;i++){
  let b=i%2?1:-1,tx=-i*2.9+cos(i*70)*3,tz=b*(i*1.98+sin(i*50)*3.1)*(1+actions.wing*1.23),f=flight*3.45+i*7;
  origin(x+cos(a)*tx-sin(a)*tz,z+sin(a)*tx+cos(a)*tz,a,y+sin(i*3.6+flight*.71)*3+i*.66);
  for(let s of [-1,1]){
   let w=.74*sin(f)+.15;
   quad([.4,0,0],[-.41,0,0],[-.45,w,1.04*s],[.25,w,1.04*s],hex(greek?0xf9f7f2:0x2a373a));
   face([-.45,w,1.04*s],[.25,w,1.04*s],[-.94,1.65*w-.45,2.68*s],hex(0x1e2b30));
  }
  face([1,0,0],[-.78,.07,-.29],[-.78,.04,.29],hex(0x283740));origin()
 }
 if(baikal)return;
 t=flight*.012+1.84;x=(japan?107:greek?-82:-55)+(japan?74:128)*sin(t);z=(japan?435:greek?421:256)-(japan?91:greek?206:250)*cos(t);a=atan2((japan?91:greek?206:250)*sin(t),(japan?74:128)*cos(t));
 subjects[4].pos={x,y:7,z,a};craft(x,z,a,true);
 if(!greek&&clock-actions.lastBell<16){
  let dt=clock-actions.lastBell,base=japan?42:ground(140,-279),X=japan?65:132,Z=japan?-170:-282;
  group(X,Z,110);
  for(let i=0;i<16;i++){
   let ang=i*2.39+dt*.36,rad=(3+i*.37+dt*4),u=X+cos(ang)*rad,v=Z+sin(ang)*rad;
   origin(u,v,ang,base+30+dt*(6+i*.18));
   for(let j of [-1,1])face([0,0,.38],[0,0,-.45],[1.67*j,.8*sin(6*clock+i),-.46],hex(0x2d313f))
  }
  origin()
 }
}


const ripples=[];
function drawRipples(){
 while(ripples.length&&clock-ripples[0].time>4.5)ripples.shift();
 for(let r of ripples){
  let dt=clock-r.time;
  group(r.x,r.z,65);origin(r.x,r.z);
  for(let k=0;k<3;k++){
   let t=dt-k*.33;if(t<=0||t>=3.8)continue;
   let radius=(1+6*sqrt(t))*r.scale,width=radius*.051*(1-t/3.8);
   for(let i=0;i<32;i++){
    let a=TAU*i/32,b=a+TAU/32;
    if(sin(a*6+t*3+k)<-.78+t*.38)continue;
    let u=[sin(a)*radius,.14,cos(a)*radius],v=[sin(b)*radius,.14,cos(b)*radius];
    quad(u,v,[sin(b)*(radius-width),.14,cos(b)*(radius-width)],[sin(a)*(radius-width),.14,cos(a)*(radius-width)],hex(i%2?0xa9dada:0xc2e8df))
   }
  }
  origin()
 }
}
