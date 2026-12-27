'use strict';
// On-board viewpoints share their vehicle's exact transform every frame.
// Local +X points forward, +Z is the left side of the cabin or deck.
const seat={deck:0,scope:false,radio:false,light:0,held:false,ice:0,other:false,pan:0,tilt:0,lens:1,zoom:1,sway:true,wipers:true,signal:-20,swipe:0,swiping:false,lastRail:0};
const aboard=(i=-1)=>motion.mode==='ride'&&(i<0||motion.chosen===i);
const inCab=()=>aboard(0)&&!greek&&!baikal;
const onboardName=i=>baikal&&i===0?words("Сани","Dog sled"):i===2?tr('Корзина шара'):i===1?tr('Палуба парома'):greek?tr('Алые паруса'):tr('Кабина поезда');
const ridePitch=()=>isDome()?domeSeats[glassTail.index][3]:baikal&&aboard(0)?(seat.other?-.16:-.205):inCab()?(seat.other?-.205:-.073):aboard(2)?(seat.other?-.331:-.148):aboard(1)?[-.125,-.171,-.168][seat.deck]:seat.other?-.307:-.188;
const movableSeat=()=>aboard();
const exchangeName=()=>isDome()?domeName((glassTail.index+1)%domeSeats.length):baikal&&aboard(0)?(seat.other?words("В сани","Passenger"):words("На полозья","Musher")):inCab()?(seat.other?tr('В кабину'):tr('К окну вагона')):aboard(2)?(seat.other?tr('В центр корзины'):tr('К краю корзины')):aboard(1)?[tr('На корму'),tr('На верхнюю палубу'),tr('На нос')][seat.deck]:(seat.other?tr('На нос'):tr('К штурвалу'));
function useGlass(){
 seat.scope=!seat.scope;
 seat.zoom=seat.scope?2.45:1;
 if(motion.paused)seat.lens=seat.zoom;
 needsDraw=true;selectButton($('optics'),seat.scope);
 panels();hideHover()
}
function exchangeSeat(){
 if(!movableSeat())return;
 if(isDome()){openDome((glassTail.index+1)%domeSeats.length);return}
 releaseSignal();
 seat.deck=aboard(1)?(seat.deck+1)%3:0;
 seat.other=aboard(1)?seat.deck!==0:!seat.other;
 panels();centerSeat();refreshMode()
}
function rideView(dt){
 const i=motion.chosen,p=isDome()?glassTail.pose:subjects[i].pos;
 if(!p)return;
 const wobble=seat.sway?1:0;
 const sway=sin(clock*1.08+p.z*.01);
 const x=isDome()?domeSeats[glassTail.index][0]:baikal&&!i?(seat.other?-1.27:-.4):i===0?(greek?(seat.other?-4.94:3.43):seat.other?1.134:6.25):i===1?[8.26,-10.65,6.07][seat.deck]:seat.other?.28:0;
 const z=isDome()?domeSeats[glassTail.index][1]:baikal&&!i?0:i===0?(greek?(seat.other?-.937:.39):(seat.other?.733:0)+.009*sin((endless?route.metres:drive.travel)*.18)*wobble):i===1?(seat.deck===2?1.59:0)+.085*wobble*sin(clock*.69):(seat.other?.966:0)+.05*wobble*sin(clock*.56);
 const a=i===2?0:p.a;
 cam.x=p.x+cos(a)*x-sin(a)*z;cam.z=p.z+sin(a)*x+cos(a)*z;
 cam.y=baikal&&!i?(seat.other?1.79:1.28)+.016*wobble*sin(team.stride*2):i===2?p.y-(seat.other?15.05:15.23):inCab()?(seat.other?24.51:24.69)+.006*wobble*sin((endless?route.metres:drive.travel)*.61):(i===1?(seat.deck===2?6.24:3.83):3.55)+.12*sway;
 const direction=i===2?.33+.48*sin(flight*.014):PI*.5-a-(greek&&i===0&&!seat.other?.97:0);
 if(!motion.paused){
  seat.pan=angle(seat.pan+(down('ArrowRight')-down('ArrowLeft'))*dt*1.28/seat.zoom);
  seat.tilt=clamp(seat.tilt+(down('ArrowUp')-down('ArrowDown'))*dt*.84/seat.zoom,-.89,isDome()?1.14:.63);
  seat.lens=mix(seat.lens,seat.zoom,1-exp(-dt*9))
 }
 cam.yaw=angle(direction+seat.pan+(i===2?.026*sin(clock*.38)*wobble:0));
 cam.pitch=seat.tilt+wobble*(inCab()?.0022*sin((endless?route.metres:drive.travel)*.25):i===2?.009*sin(clock*.58):.006*sin(clock*.91));
}
function centerSeat(){
 seat.pan=isDome()?domeSeats[glassTail.index][2]:baikal&&aboard(0)?0:seat.other?(inCab()?-.682:aboard(1)?(seat.deck===1?PI:-.352):aboard(2)?0:.261):0;
 seat.tilt=ridePitch();seat.zoom=seat.lens=1;seat.scope=false;
 selectButton($('optics'),false);
 rideView(0);needsDraw=true
}
function board(i){
 if(!ready||travelling||endless&&i!==0||baikal&&i===1)return;
 if(endless){endNightRun();glassTail.chosen=false}
 keys.clear();drag=null;
 seat.other=seat.scope=false;seat.deck=0;setMode('ride',i);centerSeat();seat.lastRail=floor((endless?route.metres:drive.travel)/13);
 if(sound)ambience()
}
const holds=new Set();
const lastWipe=new Float32Array(161).fill(-100);
function sweep(a,b){
 const lo=clamp(floor(80+min(a,b)*57.5),0,160);
 const hi=clamp(Math.ceil(80+max(a,b)*57.5),0,160);
 lastWipe.fill(clock,lo,hi+1)
}
function releaseSignal(key){
 if(key===undefined)holds.clear();else holds.delete(key);
 if(holds.size||!seat.held)return;
 seat.held=false;needsDraw=true;
 if(sound)sound.releaseHorn(key===undefined);
 $('signal').classList.remove('sounding')
}
function listenOnBoard(){
 if(motion.paused)setPause(false);
 if(!sound||!+$('volume').value)setVolume(storedVolume);
 return !!sound
}
function soundSignal(key='tap'){
 if(!aboard())return;
 if(aboard(2)||(baikal||greek)&&aboard(0)){performAction(motion.chosen);return}
 if(!listenOnBoard())return;
 if(aboard(1)){
  if(clock-seat.signal>.8){seat.signal=clock;sound.event(1,0);notify(tr('Гудок парома'))}
  return
 }
 holds.add(key);
 if(key==='tap')setTimeout(()=>releaseSignal('tap'),390);
 if(seat.held)return;
 seat.held=true;seat.signal=clock;needsDraw=true;
 $('signal').classList.add('sounding');
 sound.startHorn()
}
function radioSwitch(){
 if(!inCab()&&!inside())return;
 if(!seat.radio&&!listenOnBoard())return;
 seat.radio=!seat.radio;if(inside()&&!musicOnly())retreat.mesh=null;
 if(sound){sound.tune(seat.radio);sound.event(8,.15)}
 notify(inside()&&musicOnly()?(seat.radio?tr('Вечер у озера'):tr('Музыка выключена')):seat.radio?tr('Радио · Вечер у озера'):tr('Радио выключено'));
 refreshMode();hideHover();panels();needsDraw=true
}
function wipeOnce(){
 if(!inCab()||seat.other||isDome())return;
 if(motion.paused)setPause(false);
 seat.swiping=true;panels()
}
function onboardTick(dt){
 seat.light=mix(seat.light,+actions.train,1-exp(-dt*5.7));
 if(!inCab()||isDome()){seat.ice=0;return}
 if(inCab()){
  let w=max(env.rain,env.flakes*.81)*(endless?1-route.dark:1);
  seat.ice=mix(seat.ice,env.flakes,1-exp(-dt*.94));
  if(seat.swiping||seat.wipers&&w>.06){
   const prev=bladeAngle();seat.swiping=true;seat.swipe+=dt*(.29+w*.39);
   if(seat.swipe>=1){seat.swipe=0;seat.swiping=false}
   sweep(prev,bladeAngle())
  }
  let rail=floor((endless?route.metres:drive.travel)/13);
  if(seat.lastRail!==rail&&sound&&+$('volume').value)sound.event(7,0);
  seat.lastRail=rail
 }
}
function onboardFocal(){
 if(inside())return clamp(W*.556,H*.6,H*1.32)*retreat.zoom;
 return aboard()?clamp(W*.557,H*.69,H*1.17)*seat.lens:clamp(W*.68,H*.85,H*1.35)
}
// A square-section beam between two local points, also used for rope.
function beam(a,b,r,c,lit=0){
 let u=b[0]-a[0],v=b[1]-a[1],w=b[2]-a[2],l=hypot(u,v,w);
 if(l<.00001)return;
 u/=l;v/=l;w/=l;
 let h=hypot(u,w),dx=h<.0001?r:w*r/h,dz=h<.0001?0:-u*r/h;
 let ex=v*dz,ey=w*dx-u*dz,ez=-v*dx;
 let corners=p=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>[p[0]+i*dx+j*ex,p[1]+j*ey,p[2]+i*dz+j*ez]);
 let A=corners(a),B=corners(b),col=hex(c);
 for(let i=0;i<4;i++){let j=(i+1)%4;quad(A[i],A[j],B[j],B[i],tint(col,[.82,.64,.92,1.08][i]),lit)}
}
function diskX(x,y,z,r,c,lit=0,n=24){
 for(let i=0;i<n;i++){
  const a=i*TAU/n,b=(i+1)*TAU/n;
  face([x,y,z],[x,y+r*sin(a),z+r*cos(a)],[x,y+r*sin(b),z+r*cos(b)],hex(c),lit)
 }
}
function dial(x,y,z,r,f){
 diskX(x,y,z,r,0x243439);
 diskX(x-.003,y,z,r*.946,0xb09262);
 diskX(x-.005,y,z,r*.855,0x1c2b2c);
 let polar=(a,s,t)=>[x-t,y+sin(a)*r*s,z+cos(a)*r*s];
 for(let i=0;i<19;i++){
  let a=-.64+i*.243;
  beam(polar(a,i%3?.7:.61,.008),polar(a,.78,.008),r*.013,0xffe6aa,1)
 }
 beam(polar(f,-.09,.012),polar(f,.69,.012),r*.024,0xef693d);
 diskX(x-.016,y,z,r*.061,0xf4cb81,0,10)
}
const bladeAngle=()=>1.39-2.78*(.5-.5*cos(seat.swipe*TAU));
// The lead coach is hollow when occupied. Looking back reveals a
// timber ceiling, luggage racks and upholstered observation seats.
// Reuse the rigid train furnishings. Only the live controls, radio,
 // clock hands and blade are rebuilt when the train moves.
let coachShell=null;
function trainCab(){
 current.indoor=true;
 if(!coachShell){
  const world=[ox,oz,atan2(rotZ,rotX),oy],active=current;
  origin();
  current={indoor:true,vert:[],tint:[],lamp:[]};
  makeCoachShell();
  coachShell={vert:new Float32Array(current.vert),tint:new Uint32Array(current.tint),lamp:new Uint8Array(current.lamp)};
  current=active;origin(...world)
 }
 const dst=current;
 const a=coachShell.vert,b=coachShell.moved||(coachShell.moved=new Float32Array(a.length));
 for(let k=0;k<a.length;k+=3){
  b[k]=ox+rotX*a[k]-rotZ*a[k+2];b[k+1]=oy+a[k+1];b[k+2]=oz+rotZ*a[k]+rotX*a[k+2]
 }
 dst.vert=b;dst.tint=coachShell.tint;dst.lamp=coachShell.lamp;
 group(dst.x,dst.z,11,2450);current.indoor=true;
 liveCab()
}
function makeCoachShell(){
 current.indoor=true;
 const oak=0xa0653d,edge=0xd19756,trim=0x203337,rubber=0x142427,main=0x374b48;
 rod(.13,.74,0,15.87,.4,3.8,0x392b24);
 for(let j=-7;j<=7;j++)rod(.15,1.14,j*.241,15.7,.014,.235,j%2?0x935935:0x9e6643);
 rod(-7.52,1,0,.24,3.47,3.71,main);
 rod(-7.387,1.15,0,.05,2.38,1.06,oak);
 rod(-7.35,2.09,0,.05,1.25,.78,trim);
 rod(-7.31,1.92,-.39,.06,.24,.055,edge);
 rod(.18,4.23,0,15.9,.26,3.84,0x554331);
 for(let j=-5;j<=5;j++)rod(.12,4.18,j*.298,15.78,.075,.292,j%2?0x8c633e:0x835939);
 for(let j=0;j<4;j++){
  const xx=5.1-j*3.47;
  rod(xx,4.109,0,1.43,.071,.32,rubber);
  box(xx,4.086,0,1.32,.031,.2,hex(0xc2bca4))
 }
 for(let s of [-1,1]){
  rod(.16,1.08,s*1.804,15.98,1.29,.155,main);
  rod(.2,2.324,s*1.72,15.8,.091,.235,oak);
  rod(.2,2.395,s*1.71,15.78,.019,.23,edge);
  rod(.22,3.83,s*1.774,15.86,.47,.23,main);
  rod(.17,3.814,s*1.682,15.79,.084,.085,trim);
  for(let i=0;i<7;i++){
   let x=4.94-i*2.04;
   rod(x,2.39,s*1.753,.163,1.52,.118,trim);
   rod(x,2.41,s*1.675,.097,1.46,.079,oak);
   if(i<1||(s>0&&i===1))continue;
   let y=s>0&&i===2?1.13:x+.03;
   rod(y,1.14,s*1.11,.53,.42,.89,trim);
   rod(y,1.49,s*1.11,.84,.19,1.06,0x366765);
   rod(y-.357,1.58,s*1.11,.179,1.19,1.06,0x295759);
   rod(y-.354,2.627,s*1.11,.22,.21,.97,0x416f6b);
   rod(y-.24,2.43,s*1.11,.037,.39,.61,0xe2d6ae);
   for(let j of [-1,1])rod(y,1.75,s*1.11+j*.5,.78,.075,.068,oak)
  }
  rod(-1.32,3.48,s*1.478,12.29,.063,.52,oak);
  rod(-1.32,3.554,s*1.268,12.29,.063,.063,edge);
  for(let j=0;j<3;j++){
   let x=1.96-j*3.6;
   rod(x,3.551,s*1.49,.708,.303,.44,j%2?0x914328:0x503b28);
   for(let d of [-1,1])rod(x+d*.23,3.55,s*1.49,.041,.31,.456,0xbb905d)
  }
  rod(8.013,1.1,s*1.653,.217,3.12,.31,trim);
  rod(7.885,2.37,s*1.608,.063,1.52,.182,oak);
  rod(7.84,2.37,s*1.558,.038,1.54,.031,edge);
  rod(7.999,2.38,s*1.483,.075,1.53,.036,rubber);
  for(let j=0;j<4;j++)rod(7.806,2.49+j*.418,s*1.605,.02,.026,.026,0xdac389)
 }
 driverCompartment();
 // A reading table at the observation window.
 rod(2.314,2.218,1.146,.886,.065,1.11,oak);
 rod(2.314,2.283,1.146,.89,.018,1.116,edge);
 for(let i=0;i<5;i++)rod(2.314,2.301, .70+i*.223,.889,.004,.219,i%2?0xa46238:0xac6a3d);
 rod(2.42,1.12,1.508,.087,1.11,.065,trim);
 // Linen-covered notebook, cream page block, stitched spine and ribbon.
 rod(2.408,2.308,1.407,.337,.064,.272,0x163f43);
 rod(2.4,2.316,1.4,.344,.046,.265,0xffe6b5);
 rod(2.408,2.368,1.407,.339,.011,.274,0x265554);
 rod(2.408,2.38,1.521,.335,.004,.006,0xd39853);
 for(let i=0;i<3;i++)rod(2.45+i*.019,2.38,1.396,.009,.004,.093-i*.018,0xe3b976);
 rod(2.224,2.339,1.354,.113,.005,.023,0xd0442a);
 const tx=2.011,tz=1.419;
 const coaster=hex(0xdac6a0);
 for(let j=0;j<12;j++){
  const a=j*TAU/12,b=a+TAU/12;
  face([tx,2.319,tz],[tx+.145*cos(a),2.319,tz+.145*sin(a)],[tx+.145*cos(b),2.319,tz+.145*sin(b)],coaster)
 }
 frustum(tx,2.303,tz,.128,.145,.015,hex(0xb9c7bc),12);
 frustum(tx,2.318,tz,.063,.083,.15,hex(0xf1dfbf),16);
 frustum(tx,2.403,tz,.077,.081,.028,hex(0x285567),16);
 for(let j=0;j<14;j++){
  const p=a=>[tx+.047*sin(a),2.401+.052*cos(a),tz-.063-.061*sin(a)];
  let a=j*TAU/14,b=(j+1)*TAU/14;
  if(j<7)beam(p(a),p(b),.009,0xe6d7bf);
  for(let r of [.083,.069])
   face([tx,2.469+(r<.08?.001:0),tz],[tx+r*sin(a),2.469+(r<.08?.001:0),tz+r*cos(a)],[tx+r*sin(b),2.469+(r<.08?.001:0),tz+r*cos(b)],hex(r<.08?0x4d3021:0xffe6c3))
 }
 rod(8.05,3.811,0,.26,.56,3.69,main);
 rod(7.887,3.793,0,.086,.14,3.33,oak);
 rod(7.812,3.805,0,.078,.026,3.18,edge);
 rod(8.05,1,0,.36,1.37,3.7,0xb93826);
 rod(7.722,1.1,0,.536,1.244,3.46,main);
 rod(7.697,2.328,0,.63,.084,3.46,oak);
 rod(7.36,2.322,0,.059,.074,3.46,edge);
 rod(7.768,2.4,0,.39,.069,3.0,rubber);
} 
function liveCab(){
 const trim=0x203337,main=0x374b48;
 tableRadio();
 clockHands();
 if(actions.train)for(let j=0;j<4;j++){
  const xx=5.1-j*3.47;
  quad([xx-.66,4.081,-.1],[xx+.66,4.081,-.1],[xx+.66,4.081,.1],[xx-.66,4.081,.1],warmWhite,1)
 }
 // Brass-edged speed controller and light switch.
 rod(7.735,2.427,0,.39,.163,.436,0x243338);
 rod(7.525,2.46,0,.032,.114,.392,0x755637);
 rod(7.503,2.474,0,.021,.082,.351,0x18272b);
 const velocity=trainVelocity()*.091;
 for(let i=0;i<16;i++){
  const z=.155-i*.0206;
  box(7.488,2.491,z,.012,i%4?.041:.055,.012,hex(i<velocity*6.4?0xf9bd53:0x516461),i<velocity*6.4?1:0)
 }
 rod(7.679,2.41,-.432,.295,.178,.211,0x202c30);
 diskX(7.521,2.53,-.44,.066,0xb09364);
 diskX(7.513,2.53,-.44,.048,actions.train?0xffd564:0xeee7d7,actions.train?1:0);
 beam([7.499,2.53,-.44],[7.435,2.53+(actions.train?.044:-.044),-.44],.015,0x866043);
 for(let s of [-1,1]){
  rod(7.694,2.38,s*1.325,.349,.16,.29,0x223135);
  for(let j=0;j<5;j++)rod(7.51,2.407+j*.024,s*1.325,.021,.009,.217,0x101c20)
 }
 // Dashboard with two mechanically driven pointers.
 rod(7.787,2.396,.736,.265,.213,.87,trim);
 dial(7.632,2.485,.728,.133,-.48+velocity*1.35+.012*sin(clock*4.8));
 dial(7.639,2.47,.422,.095,1.21+.18*sin(flight*.29));
 for(let j=0;j<3;j++)diskX(7.634,2.518,.94+.061*j,.018,j===0?0x95dfab:j===1&&actions.train?0xffbf55:0x713b33,j===1&&actions.train?1:0,10);
 rod(7.77,2.39,-.82,.2,.11,.61,main);
 let knob=seat.held||clock-seat.signal<.18?.045:0;
 beam([7.74,2.48,-.85],[7.65+knob,2.621-knob,-.85],.021,0xb69460);
 rod(7.65+knob,2.598-knob,-.85,.077,.054,.21,0xba3d26);
 for(let j=0;j<6;j++)rod(7.632,2.437,-.62-j*.061,.024,.021,.036,0xe1bb85);
 let a=bladeAngle(),point=r=>[8.039,2.404+cos(a)*r,sin(a)*r];
 beam(point(0),point(.91),.010,0x233239);
 beam(point(.38),point(1.34),.014,0x16252b);
 diskX(8.005,2.447,0,.047,0x323838);
}


function shipDeck(sail){
 const len=sail?6.6:12.9,w=sail?1.67:3.64,nose=len*.62;
 const wood=0xb47b48,iron=0x46585a;
 // Planked bow and rails follow the outline of the hull.
 for(let i=0;i<24;i++){
  const left=-w+i*w/12+.006,right=left+w/12-.012;
  const end=z=>len-(len-nose)*abs(z)/w;
  quad([end(left),2.013,left],[end(right),2.013,right],[-len,2.013,right],[-len,2.013,left],hex([0xbc8b5a,0xc79560,0xb78551][i%3]))
 }
 const top=sail?2.666:2.99;
 for(let s of [-1,1]){
  const rail=t=>[mix(len-.1,nose,t),top,s*w*.948*t];
  let p=rail(1);
  beam(rail(0),p,.043,wood);
  beam(p,[-len,top,p[2]],.043,wood);
  for(let i=0;i<4;i++){
   let f=rail(i*.25);
   beam([f[0],2,f[2]],f,.029,iron);
   if(i===2&&!sail){
    let x=f[0]-.06,z=f[2];
    for(let j=0;j<20;j++){
     let a=j*TAU/20,b=(j+1)*TAU/20;
     let ring=t=>[x-.208*cos(t),2.622+.306*sin(t),z+s*.18*cos(t)];
     beam(ring(a),ring(b),.067,j%5===0?0xffecd3:0xdc4d23)
    }
   }
  }
  for(let j=0;j<13;j++){
   let x=p[0]-(nose+len)*j/12;
   rod(x,2,p[2],.053,top-2,.053,iron)
  }
  for(let k of [.31,.64]){
   let y=mix(2,top,k);beam([len-.1,y,0],[p[0],y,p[2]],.013,iron);beam([p[0],y,p[2]],[-len,y,p[2]],.013,iron)
  }
  if(sail)beam([0,13,0],[.5,top,s*w*.95],.015,0x765540);
  else{
   for(let z of [1.32,2.1]){
    frustum(8.97,2.01,s*z,.119,.114,.28,ironColor(),10);
    rod(8.97,2.272,s*z,.34,.071,.27,iron)
   }
   for(let j=0;j<2;j++){
    const u=7.201+j*.24;
    rod(u,2.11,s*1.91,.163,.434,2.01,wood)
   }
   for(let j=0;j<6;j++)rod(6.982,2.663,s*(1.17+j*.31),.054,1.055,.051,0x365466)
  }
 }
 if(sail)helm();
 if(!sail){
  for(const s of [-1,1]){
   const x=10.4,z=s*1.66;
   rod(x,2.96,z,.089,.224,.103,iron);
   box(x,3.10,z,.135,.17,.141,hex(actions.lanterns?0xffc15c:0x786355),actions.lanterns?1:0);
   rod(x,3.27,z,.175,.038,.184,iron);
   box(-12.82,2.98,s*2.52,.136,.172,.143,hex(actions.lanterns?0xffbf4c:0x796a50),actions.lanterns?1:0);
   for(let j=1;j<=6;j++)rod(-9.958,2.47,s*(.42*j),.043,1.43,.037,iron);
  }
  for(const y of [2.31,2.62,top]){
   let r=y===top?.043:.014;beam([-len,y,-w*.948],[-len,y,w*.948],r,y===top?wood:iron)
  }
  for(let j=-2;j<=2;j++)rod(-len,2.01,j*1.212,.049,.98,.054,iron);
  // A low railing on the forward observation deck.
  for(let j=-5;j<=5;j++){
   rod(7.147,4.55,j*.628,.037,.91,.042,iron);
   if(j===0)continue;
   if(abs(j)===5)rod(7.148,5.46,j*.628,.11,.08,.102,wood)
  }
  for(const y of [4.96,5.438]){
   rod(7.14,y,0,.052,.045,6.35,y>5?wood:iron);
   for(const s of [-1,1])rod(-1.50,y,s*3.145,17.29,.045,.054,y>5?wood:iron)
  }
  for(let s of [-1,1]){
   for(let j=0;j<=9;j++)rod(6-j*1.72,4.55,s*3.145,.044,.914,.042,iron);
   for(let j=-3;j<=3;j++)rod(5.68,5.174,j*.656,.041,.989,.059,0xeee4d4)
  }
  const u=len-.57;
  rod(u,2.01,0,.052,1.81,.052,0xbca17a);
  let pt=(j,top)=>[u-j*.21,3.737-.045*j+.039*sin(clock*3.23-j)+(top?0:-.34+.076*j),j*.092+sin(clock*4.3-j*1.1)*.067*j];
  for(let j=0;j<4;j++)quad(pt(j,true),pt(j+1,true),pt(j+1,false),pt(j,false),hex(j===1?0xf9eed6:greek?0x2965a2:0xc83824))
 }
 function ironColor(){return hex(iron)}
}
function wickerBasket(){
 const cane=0xa26936,rim=0x744024,leather=0x593320;
 rod(0,-6,0,3.38,.14,3.38,rim);
 for(let i=-6;i<=6;i++)rod(i*.25,-5.868,0,.244,.04,3.22,cane);
 for(let s of [-1,1]){
  rod(0,-5.9,s*1.617,3.32,1.016,.087,cane);
  rod(s*1.617,-5.9,0,.087,1.016,3.32,cane);
  for(let j=0;j<10;j++){
   let y=-5.87+j*.099;
   let c=[0xc78b4b,0xae6b36,0xd39858][j%3];
   rod(0,y,s*1.563,3.22,.082,.053,c);
   rod(s*1.563,y,0,.053,.082,3.22,c)
  }
  for(let k=-6;k<=6;k++){
   let x=k*.24;
   rod(s*1.543,-5.87,x,.033,1.02,.049,rim);
   rod(x,-5.87,s*1.543,.049,1.02,.033,rim)
  }
  rod(0,-4.915,s*1.586,3.36,.137,.197,rim);
  rod(s*1.586,-4.915,0,.197,.137,3.36,rim);
  rod(0,-4.821,s*1.584,3.32,.058,.143,0xb47642);
  rod(s*1.584,-4.821,0,.143,.058,3.32,0xb47642);
  for(let k of [-1,1]){
   let x=s*1.41,z=k*1.41;
   beam([x,-5.82,z],[x*.86,-.25,z*.86],.045,leather);
   beam([x,-4.78,z],[x*.36,-2.36,z*.36],.021,0xe6b975);
   beam([x,-4.78,z],[x*.99,-2.09,z*.8],.018,0xbc8e58);
   for(let j=0;j<3;j++){
    rod(s*1.4,-4.76+.073*j,z*.99,.129,.054,.127,0xc2955d);
    rod(k*(.74+.051*j),-4.794,s*1.59,.046,.039,.232,j===1?0xd89853:leather);
    rod(s*1.59,-4.794,k*(.74+.051*j),.232,.039,.046,j===1?0xd89853:leather)
   }
   let u=s*1.05,v=k*1.28;
   frustum(u,-5.813,v,.175,.21,.42,hex(0xcd9e5e));
   frustum(u,-5.393,v,.21,.043,.206,hex(0xddad71));
   beam([u,-5.202,v],[u,-4.844,k*1.56],.03,rim)
  }
 }
 rod(0,-2.412,0,1.28,.151,1.28,0x393834);
 for(let s of [-1,1])beam([s*.61,-2.415,-.61],[s*.61,-2.415,.61],.043,0xbf793b)
}


let photoQueued=false;
function takePhoto(){
 if(!ready||travelling)return;
 panels();photoQueued=needsDraw=true
}
function savePhoto(){
 // Read the scene before the compositor discards the WebGL drawing buffer.
 photoQueued=false;
 const paper=document.createElement('canvas'),m=Math.round(W*.023),s=Math.round(W*.019);
 paper.width=W+m*2;paper.height=H+m*4;
 const p=paper.getContext('2d');
 const frame=framesAlbum[book.frame];
 p.fillStyle=frame[2];p.fillRect(0,0,paper.width,paper.height);
 p.filter=looks[lensId][2];p.drawImage(canvas,m,m);p.drawImage(fxCanvas,m,m);p.filter="none";
 p.textBaseline='middle';p.fillStyle=frame[3];p.font=s*1.35+'px Lora,serif';
 p.fillText('Elsewhere',m,H+m*2.52);
 p.textAlign='right';p.font=s+'px Inter,sans-serif';
 const title=endless?(landmark(route.index)===3?villageName(route.index):tr('Дальняя линия · ')+(route.metres/1000).toFixed(1).replace('.',english()?'.':',')+tr(' км')):$('name').textContent;
 const condition=greek&&env.weather===5?[tr('Вулкан в покое'),tr('Жар кратера'),tr('Потоки лавы'),tr('Извержение')][vent.stage]:skies[env.weather];
 p.fillText(title+'   /   '+condition+'   /   '+$('digits').textContent,W+m,H+m*2.58,W*.71);
 const message=collectPhoto(paper);
 notify(message)
}

function driverCompartment(){
 // The driver's station is a room of its own. A glazed door in the bulkhead
 // is the only opening between it and the passenger saloon.
 const teal=0x284746,brass=0xc39357,trim=0x172b2e,wood=0x955b37;
 for(let s of [-1,1]){
  rod(4.948,1.05,s*1.113,.175,3.146,1.278,teal);
  for(let j=0;j<7;j++)rod(4.948,1.108,s*(.6+j*.176),.19,.95,.162,wood);
  rod(4.948,2.06,s*1.1,.197,.046,1.23,brass);
  rod(4.948,1.1,s*.485,.225,2.689,.095,trim);
  rod(4.942,2.22,s*.384,.139,1.31,.142,wood);
  rod(4.94,2.32,s*.333,.172,1.145,.044,brass);
  rod(4.947,3.78,s*.86,.217,.078,1.72,wood);
  rod(5.18,1.145,s*1.387,.383,1.21,.577,teal);
  rod(5.38,1.17,s*1.387,.036,1.16,.464,trim);
  for(let n=0;n<6;n++)rod(5.41,1.391+n*.102,s*1.387,.029,.035,.329,0x4c6160);
  // Grab rails either side of the windscreen, and the roller blinds.
  rod(7.756,2.55,s*1.541,.034,1.046,.034,brass);
  for(let k of [2.54,3.58])rod(7.802,k,s*1.542,.137,.025,.048,brass);
  rod(7.976,3.721,s*.734,.087,.17,1.442,0x263937);
  rod(7.926,3.72,s*.734,.037,.026,1.443,brass);
  rod(7.913,3.665,s*.734,.052,.064,.13,trim);
 }
 rod(4.947,3.655,0,.18,.56,1.05,teal);
 rod(4.942,1.124,0,.132,1.21,.92,wood);
 rod(4.942,3.42,0,.14,.273,.932,wood);
 for(let y of [2.33,3.435])rod(4.942,y,0,.173,.044,.688,brass);
 for(let s of [-1,1]){
  rod(4.94+s*.09,2.102,-.338,.075,.105,.055,brass);
  rod(4.94+s*.145,2.148,-.27,.064,.036,.19,brass);
  rod(4.94+s*.105,3.799,0,.033,.213,.68,trim);
  for(let j of [-1,1])rod(4.94+s*.128,3.853,j*.099,.018,.104,.029,brass)
 }
 // Driver's seat with upholstered back and headrest.
 rod(6.01,1.15,0,.348,.568,.486,trim);
 rod(6.082,1.72,0,.75,.154,.734,0x673e2a);
 rod(5.762,1.82,0,.159,.673,.711,0x613928);
 rod(5.777,2.491,0,.155,.094,.587,0x784c35);
 for(let s of [-1,1])rod(6.055,2.04,s*.403,.53,.068,.071,trim);
 // A small wall clock seen from the driver's seat.
 diskX(5.054,3.111,.893,.234,0xc3a372);
 diskX(5.065,3.111,.893,.208,0xf5eac9);
 for(let k=0;k<12;k++){
  const a=k*TAU/12;
  rod(5.074,3.106+.178*cos(a),.893+.178*sin(a),.011,.016,.013,trim)
 }
 // Passenger-side bench faces the reading table.
 rod(3.355,1.26,1.13,.74,.437,1.04,0x2d5a5a);
 rod(3.702,1.56,1.13,.176,1.081,1.04,0x214c50);
 rod(3.684,2.51,1.13,.218,.2,.961,0x386765);
 rod(3.56,2.38,1.13,.051,.297,.581,0xdccda6);
}
function clockHands(){
 for(let [speed,r] of [[2,.10],[24,.157]]){
  let a=env.hour*speed*PI/12;
  beam([5.085,3.111,.893],[5.085,3.111+r*cos(a),.893+r*sin(a)],.008,0x172b2e)
 }
}
function tableRadio(){
 const trim=0x462e23,wood=0x8b512e,brass=0xd0985b;
 for(let k of [-1,1]){
  rod(2.58,2.303,.984+k*.164,.142,.035,.054,trim);
  rod(2.59,2.64,.984+k*.123,.038,.057,.024,brass)
 }
 rod(2.59,2.685,.984,.046,.03,.277,trim);
 rod(2.59,2.331,.984,.199,.313,.471,wood);
 rod(2.485,2.352,.984,.024,.274,.434,trim);
 rod(2.464,2.37,1.076,.023,.24,.211,0xbd9660);
 for(let j=0;j<11;j++)rod(2.449,2.378+j*.021,1.076,.008,.008,.192,0x6a462c);
 for(let j=0;j<8;j++)rod(2.443,2.372,.988+j*.025,.004,.232,.004,0xdcbd84);
 box(2.466,2.505,.87,.018,.093,.162,hex(seat.radio?0xf8c24d:0x847968),seat.radio?1:0);
 for(let j=0;j<10;j++)rod(2.453,2.557,.799+j*.015,.009,j%3?.018:.03,.004,trim);
 rod(2.449,2.505,seat.radio?.847:.932,.009,.084,.005,0xa7341c);
 for(let z of [.823,.921]){
  diskX(2.451,2.435,z,.04,brass,0,14);
  diskX(2.44,2.435,z,.031,0x263233,0,14);
  rod(2.436,2.438,z,.01,.021,.005,0xf7e4c3)
 }
 diskX(2.444,2.488,.803,.009,seat.radio?0xffad27:0x725343,seat.radio?1:0,10);
 beam([2.641,2.631,.817],[2.683,2.989,.726],.004,0x91948b)
}


function helm(){
 const bronze=0xb2864c,wood=0x66371d,iron=0x203c43;
 const x=-4.14,z=-.93,y=2.971;
 rod(x+.148,2.025,z,.194,.955,.212,wood);
 rod(x+.129,y-.092,z,.243,.19,.256,bronze);
 const angle=sin(clock*.47)*.17;
 function at(a,r){return [x,y+r*sin(a+angle),z+r*cos(a+angle)]}
 for(let i=0;i<32;i++){
  const a=i*TAU/32;
  beam(at(a,.31),at(a+TAU/32,.31),.023,i%4?wood:bronze);
  if(i%4===0){
   beam(at(a,.038),at(a,.394),.015,wood);
   beam(at(a,.362),at(a,.415),.023,bronze)
  }
 }
 diskX(x-.029,y,z,.086,bronze);diskX(x-.033,y,z,.065,iron);
 diskX(x-.036,y,z,.029,bronze);
 for(let s of [-1,1]){
  beam([-6.51,2.662,s*1.58],[-6.51,2.662,0],.032,wood);
  rod(-6.486,2,s*.64,.034,.652,.032,iron);
  rod(-2.872,2.017,s*1.318,1.53,.39,.39,wood);
  rod(-2.872,2.408,s*1.318,1.56,.056,.44,0xdac597);
  beam([0,8.35,0],[3.75,2.079,s*1.60],.014,0xbd9864)
 }
}

