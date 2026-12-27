'use strict';
// A seated viewpoint. Furniture lives in the same depth buffer as the landscape.
let roomSerial=0;
const retreat={pan:0,tilt:0,zoom:1,open:false,lamp:true,hearth:true,tea:-240,mesh:null,axis:0,
              shade:null,steam:null,eye:null,aperture:0,slide:0};
const inside=()=>motion.mode==='room';
const alpine=()=>!endless&&!greek&&!japan;
const roomName=()=>baikal?words("Зимовье","Winter cabin"):endless?tr('Ночное купе'):japan?tr('Дом у сакуры'):greek?tr('Дом у моря'):tr('Горное шале');
const paneZ=()=>endless?1.64:2.22;
const paneHalf=()=>endless?1.2:1.55;
const roomPoint=(x,y,z)=>{
 let c=cos(retreat.axis),s=sin(retreat.axis);
 return project(cam.x+c*x+s*z,cam.y-1.42+y,cam.z-s*x+c*z)
};
function roomView(dt){
 const p=subjects[0].pos,r=retreat;
 if(endless){
  cam.x=p.x;cam.y=24.65;cam.z=p.z;r.axis=-p.a
 }else{Object.assign(cam,lodge);r.axis=lodge.yaw}
 r.pan=angle(r.pan+(down('ArrowRight')-down('ArrowLeft'))*dt*.94);
 r.tilt=clamp(r.tilt+(down('ArrowUp')-down('ArrowDown'))*dt*.56,-.76,.46);
 cam.yaw=angle(r.axis+r.pan);cam.pitch=r.tilt
}
function roomCenter(){
 Object.assign(retreat,{pan:0,zoom:1,tilt:greek?-.122:japan?-.014:-.075});
 roomView(0);needsDraw=true
}
function leaveRoom(){
 if(!inside())return;
 setMode(endless?'follow':'free');
 if(endless)railCamera();else Object.assign(cam,porchView());
 animateObjects();needsDraw=true
}
function enterRoom(){
 if(travelling)return;
 if(arriving)depart(true);
 if(inside()){leaveRoom();return}
 setMode('room');retreat.slide=retreat.aperture=+retreat.open;roomCenter();retreat.mesh=null;$('hudMessage').style.opacity=0;
 clearWindow();animateObjects();roomLabels();hideHover();needsDraw=true;
 if(sound)ambience()
}
const musicOnly=()=>japan||greek;
const drinkLabel=()=>japan?tr('Взбить матча'):greek?tr('Сварить греческий кофе'):endless?tr('Заварить чай с лимоном'):tr('Приготовить горячий шоколад');
const keepsakeLabel=()=>baikal?words("Отправиться на санях","Ride the sled"):japan?tr('Пустить фонарик по воде'):endless?tr('Посмотреть маршрут'):greek?(env.low?tr('Прилив у храма'):tr('Отлив у храма')):tr('Позвонить в колокола');
function roomLabels(){
 $('lodgeName').textContent=roomName();
 $('roomLabel').textContent=inside()?roomName():tr('Тихое место');
 tip('roomKey',inside()?tr('Выйти · U'):roomName()+' · U');
 const r=retreat;
 $('openPane').textContent=r.open?(japan?tr('Задвинуть створки'):endless?tr('Поднять стекло'):tr('Закрыть окно')):(japan?tr('Раздвинуть створки'):endless?tr('Опустить стекло'):tr('Открыть окно'));
 tip('windowToggle',$('openPane').textContent+' · O');
 $('lightRoom').textContent=r.lamp?tr('Погасить лампу'):tr('Зажечь лампу');
 $('shelfRoom').hidden=endless;
 $('shelfRoom').textContent=shelfLabel();
 $('heatRoom').hidden=!alpine();$('heatRoom').textContent=r.hearth?tr('Потушить камин'):tr('Растопить камин');
 const music=musicOnly()?tr('музыку'):tr('радио');
 $('tuneRoom').textContent=(seat.radio?tr('Выключить '):tr('Включить '))+music;
 $('drinkRoom').textContent=drinkLabel();
 $('specialRoom').textContent=keepsakeLabel();
 tip('musicKey',$('tuneRoom').textContent+' · L');
 tip('drinkKey',drinkLabel());
 $('musicKey').innerHTML=icon(musicOnly()?'tune10':'radio08');
 $('drinkKey').innerHTML=icon(japan?'chawan10':'tea08');
 $('roomExit').textContent=endless?tr('Вид снаружи'):tr('Выйти наружу');
 for(let b of document.querySelectorAll('#roomDock [data-do]')){
  let key=b.dataset.do;const yes=key==='lamp'?r.lamp:key==='radio'?seat.radio:key==='pane'?r.open:false;
  b.classList.toggle('active',yes)
 }
 selectButton($('roomKey'),inside())
}
function shelfLabel(){
 return japan?tr('Вечер у храма'):greek?actionLabel(0):tr('Перевести часы')
}
function shelfAction(){
 if(endless)return;
 if(greek){performAction(0);return}
 if(japan){
  setTimeMode(0);hrsTarget=21.2;haru.breath=clock;
  notify(tr('Вечер у храма'))
 }else{
  const time=hrsTarget??env.hour;
  const [hour,label]=[[5.9,tr('Рассвет')],[12.6,tr('День')],[18.4,tr('Закат')],[22,tr('Ночь')]].find(([h])=>h>time+.06)||[5.9,tr('Рассвет')];
  setTimeMode(0);hrsTarget=hour;notify(label)
 }
 if(sound&&+$('volume').value)sound.event(japan?12:8,.17);
 roomLabels();needsDraw=true
}
function roomAction(key){
 if(!inside())return;
 if(motion.paused)setPause(false);
 const r=retreat;
 panels();hideHover();
 if(key==='out')return leaveRoom();
 if(key==='shelf')return shelfAction();
 if(key==='keepsake'){
  if(baikal){leaveRoom();board(0);return}
  if(japan)return launchLight();
  if(endless)return panels('routePanel');
  return performAction(5)
 }
 if(key==='look'){roomCenter();return}
 if(key==='radio'){radioSwitch();roomLabels();return}
 if(key==='lamp')r.lamp=!r.lamp;
 if(key==='fire'&&alpine())r.hearth=!r.hearth;
 if(key==='pane')r.open=!r.open;
 if(key==='bell'){if(listenOnBoard())sound.event(12,.44);return}
 if(key==='tea'){
  if(clock-r.tea<(japan?2.54:1.6))return;
  r.tea=clock;notify(japan?tr('Матча готов'):greek?tr('Кофе по-гречески готов'):endless?tr('Чай с лимоном заварен'):tr('Горячий шоколад готов'))
 }
 if(sound&&+$('volume').value)sound.event(key==='tea'?10:key==='pane'?11:8,0);
 if(key!=='pane')r.mesh=null;
 needsDraw=true;roomLabels()
}
function roomPick(e){
 let x=sceneX(e)*W/playWidth(),y=sceneY(e)*H/playHeight();
 const things=[['out',0,1.22,-2.27,.64],['tea',-.27,1.009,1.15,.146],['lamp',.74,greek?1.14:japan?1.16:1.35,1.31,greek?.168:.207],
  ['keepsake',.14,japan?1.037:.937,1.14,japan?.159:.172]];
 if(!musicOnly())things.push(['radio',-.72,1.08,1.24,.225]);
 else if(japan)things.push(['tea',.463,1.042,1.31,.119]);
 if(!endless)things.push(['shelf',2.52,1.81,.15,.557]);
 if(alpine())things.push(['fire',-1.81,.84,1.75,.39]);
 if(japan)things.push(['bell',.95,1.91,2.01,.128]);
 for(let [key,a,b,c,r] of things){
  const tabletop=japan&&['tea','keepsake','lamp'].includes(key);
  const pt=roomPoint(a,b-(tabletop?.036:0),c-(tabletop?.023:0));
  if(pt.d>.2&&hypot(x-pt.x,y-pt.y)<r*F/pt.d)return key
 }
 return glassUV(e)?'pane':''
}
const roomWords=()=>({out:tr('Выйти · U'),pane:tr('Окно · O'),lamp:tr('Лампа · X'),radio:tr('Радио · L'),fire:tr('Камин'),bell:tr('Фурин')});
const roomTips=roomWords();
function roomHover(e){
 let key=roomPick(e);if(!key||key==='pane'&&!nearLatch(e))return hideHover();
 let n=$('hover');n.textContent=key==='tea'?drinkLabel():key==='keepsake'?keepsakeLabel():key==='shelf'?shelfLabel():key==='pane'?$('openPane').textContent+' · O':roomTips[key];scene.classList.add('linked');
 n.style.left=clamp(e.clientX,103,innerWidth-103)+'px';n.style.top=max(8,e.clientY-39)+'px';n.style.opacity=1
}
function createRetreat(){
 const r=retreat,d=paneZ(),w=paneHalf(),oak=japan?0x794329:endless?0x713b25:greek?0x216181:0x864528;
 const trim=greek?0xfff1cc:endless?0xd4a15f:japan?0x452a24:0x46291e;
 const wall=greek?0xf9ebcc:japan?0xf3dbac:endless?0x476665:0xb47245;
 const brass=0xd6a259,wood=greek?0xb6764d:japan?0x633425:0x865035;
 const top=endless?2.16:2.34,bottom=greek?.48:japan?.26:endless?.876:.762;
 origin();group(0,0,8);const g=meshes.pop();
 const slab=(x,y,z,a,b,c,col,emit=false)=>box(x,y,z,a,b,c,hex(col),emit?16:0);
 function lathe(x,z,rows,n=14){
  for(let i=1;i<rows.length;i++){
   const [y,a]=rows[i-1],[t,b,c,lit]=rows[i];
   for(let j=0;j<n;j++){
    const u=j*TAU/n,v=u+TAU/n;
    quad([x+a*cos(u),y,z+a*sin(u)],[x+a*cos(v),y,z+a*sin(v)],[x+b*cos(v),t,z+b*sin(v)],[x+b*cos(u),t,z+b*sin(u)],tint(hex(c),.83+.18*cos(u)-.12*sin(u)),lit?16:0)
   }
  }
 }
 function circle(x,y,z,a,b,c,light=false){
  for(let k=0;k<12;k++){
   let f=k*TAU/12,h=f+TAU/12;
   face([x,y,z],[x+a*sin(f),y,z+b*cos(f)],[x+a*sin(h),y,z+b*cos(h)],hex(c),light?16:0)
  }
 }
 const far=d+.045,side=endless?1.69:2.86;
 slab(0,0,d,w*2,bottom,.15,wall);slab(0,top,d,2*w,2.94-top,.19,wall);
 slab(0,.01,(d-2.43)*.5,side*2,.056,d+2.55,japan?0xc2aa76:greek?0xd7b191:0x734333);
 slab(0,2.69,(d-2.43)*.5,side*2,.2,d+2.55,greek?0xf0d6b3:0x81503b);
 if(japan)for(let k=-2;k<=2;k++)slab(k*1.133,.067,-.086,.034,.007,4.55,0x405046);
 for(let i=endless?-3:-5;i<=(endless?3:5);i++){
  if(!japan)slab(i*.49,.067,(d-2.45)/2,.013,.003,d+2.45,0x56372e);
  slab(i*.55,2.6,(d-2.45)/2,.1,.14,d+2.54,trim)
 }
 for(let s of [-1,1]){
  // A pair of framed landscape prints and their wooden surrounds.
  let X=s*(side-.107);
  if(s<0||endless){
  slab(X,1.14,.28,.066,.84,1.17,trim);
  slab(X-s*.042,1.19,.28,.023,.74,1.07,0xf4ddae);
  let a=X-s*.057;
  for(let n=0;n<3;n++)for(let j=0;j<14;j++){
   let edge=k=>[a-s*.004*n,1.61-.089*n+.07*sin(k*.65+n)+.063*sin(k*1.46+n),-.17+.064*k];
   let p=edge(j),q=edge(j+1);
   quad(p,q,[q[0],1.29,q[2]],[p[0],1.29,p[2]],hex([0x95afb0,0x4b7f81,0x284652][n]))
  }
  diskX(a-s*.002,1.715,.534,.067,0xc45c37);
  }
  const h=side-w+.1,xx=s*(w+h/2);
  slab(s*side,0,(d-2.45)*.5,.13,2.8,d+2.76,wall);
  if(japan){
   for(let j=0;j<15;j++)slab(s*(side-.076),.084,-2.241+j*.311,.025,2.539,.019,oak);
   for(let j=0;j<9;j++)slab(s*(side-.076),.126+j*.291,-.084,.024,.024,4.36,oak)
  }
  if(greek){
   for(let j=0;j<2;j++)slab(s*(side-.076),.85+j*.141,-.09,.025,.02,4.412,0x32628d);
   for(let j=0;j<26;j++){
    const u=-2.206+.168*j,x=s*(side-.084);
    quad([x,.92,u],[x,.973,u+.079],[x,.92,u+.158],[x,.867,u+.079],hex(j%2?0x639596:0x4275a3))
   }
  }
  slab(xx,0,far,h,2.85,.14,wall);
  slab(s*w,0,d-.035,.115,2.73,.19,oak);
  slab(s*(w-.044),bottom,d-.119,.019,top-bottom,.021,trim);
  if(japan){
   for(let k=0;k<9;k++)slab(s*(w+.098+k*.151),.18,d+.043,.016,2.24,.029,oak);
   for(let k=0;k<13;k++)slab(xx,.21+k*.176,d+.032,h,.013,.018,oak)
  }
  if(alpine())for(let j=0;j<20;j++){
   slab(xx,.14*j,far-.083,h,.132,.029,j%3?0x985938:0xa46039);
   slab(xx,.14*j,far-.1,h,.008,.01,trim)
  }
 }
 slab(0,bottom-.063,d-.04,w*2+.16,.088,.32,oak);
 slab(0,bottom+.017,d-.115,w*2+.08,.012,.162,brass);
 slab(0,top-.041,d-.044,w*2+.18,.115,.22,oak);
 slab(0,top-.05,d-.16,w*2+.12,.02,.02,trim);
 if(greek){
  for(let i=0;i<24;i++){
   const pt=(j,k)=>{let a=j*PI/24;return [(1.56+k)*cos(a),1.69+(.66+k)*sin(a),d-.107]};
   quad(pt(i,0),pt(i+1,0),pt(i+1,.32),pt(i,.32),hex(i%2?0xf5dfbd:0xffebce));
   let a=pt(i,.32),b=pt(i+1,.32);
   quad(a,b,[b[0],2.65,b[2]],[a[0],2.65,a[2]],hex(wall))
  }
  for(let s of [-1,1]){
   for(let i=0;i<11;i++)slab(s*1.95,.64+i*.128,d-.123,.63,.089,.092,0x327796);
   slab(s*2.35,.512,d-.123,.024,1.63,.092,0x296287)
  }
  for(let k=0;k<56;k++){
   let x=1.44-.65*grid[k]*grid[k+78],z=2.01+grid[k+66]*.12,y=2.18-grid[k+123]*.864*step(.74,1.38,x);
   const rad=.038+.044*grid[k+182];
   beam([1.52,2.25,2.14],[x,y,z],.005,0x597346);
   let col=k%3?k%2?0xbf3262:0xec6189:0x598348;
   for(let j=0;j<3;j++){
    const a=2.094*j+k,dx=rad*sin(a),dy=rad*cos(a);
    quad([x,y,z-.015],[x+dx*.53+dy*.39,y+dy*.49-dx*.39,z-.039],[x+dx,y+dy,z-.007],[x+dx*.48-dy*.42,y+dy*.49+dx*.42,z+.013],tint(hex(col),.86+.17*j))
   }
  }
 }
 furnishHome(slab,lathe,side,wall,wood,trim,brass);
 if(japan){
  // Furin, with a folded paper wind strip.
  beam([.95,2.34,2.01],[.95,1.91,2.01],.004,0x312820);
  lathe(.95,2.01,[[1.91,.083],[1.92,.082,brass],[2,.065,0x3e7372],[2.033,.025,0x395753],[2.04,0,brass]]);
  slab(.95,1.87,2.01,.011,.066,.01,0x25231e)
 }
 if(alpine()){
  const x=-1.85,z=1.785;
  slab(x,.1,z,.88,1.31,.35,0x322c2b);
  for(let s of [-1,1])for(let n=0;n<6;n++)slab(x+s*.382,.13+.173*n,z-.202,.19,.166,.24,n%2?0x866755:0x967c6a);
  slab(x,1.124,z-.19,.94,.231,.243,0x65554a);
  slab(x,1.336,z-.21,1.09,.076,.365,0x472824);
  slab(x,.13,z-.22,.924,.271,.33,0x6a5951);
  slab(x,1.41,z,.53,1.24,.25,0x4d4641);
  for(let k=-2;k<3;k++)beam([x-.25,.44+.024*k,z-.22+k*.034],[x+.25,.478-.026*k,z-.22+k*.034],.039,0x4c261c);
 }
 if(endless){
  for(let s of [-1,1]){
   for(let k=0;k<7;k++)slab(s*(1.37-.019*k),.84,1.46+.035*cos(k*2),.049,1.45,.099,k%2?0x7d3131:0xaa5048);
   slab(s*1.311,1.36,1.406,.182,.047,.12,brass);
   for(let y of [.5,2.105]){
    slab(s*1.38,y,-.13,.77,.1,2.86,wood);
    slab(s*1.38,y+.1,-.13,.747,.106,2.88,0xe2cbae);
    slab(s*1.38,y+.204,.24,.77,.067,2.02,0x375364);
    for(let n=0;n<7;n++)slab(s*1.38,y+.21,1.1-.056*n,.774,.064,.022,0xd19968);
    slab(s*1.404,y+.268,.94,.547,.132,.347,0xffe6c6)
   }
  }
  slab(0,2.32,1.554,2.91,.23,.11,wood);
  slab(0,2.355,1.492,2.7,.015,.013,brass)
 }else{
  for(let s of [-1,1]){
   if(japan){
   for(let u of [-.44,.43]){
    slab(s*1.7,.08,u,.862,.092,.777,u<0?0x36554f:0x75392e);
    slab(s*1.7,.172,u,.818,.059,.738,u<0?0x496d62:0xa9563e);
    for(let k of [-1,1])slab(s*1.7,.235,u+.297*k,.759,.006,.014,0xd4a15f)
   }
   continue
  }
  slab(s*1.6,.1,.06,.975,.294,1.54,greek?0x406879:0x294746);
   slab(s*1.95,.355,.06,.18,.645,1.51,greek?0x51859e:0x345551);
   for(let k=-2;k<3;k++)slab(s*1.79,.4,k*.295,.23,.433,.28,greek?(k%2?0x42718b:0xfff0d7):k%2?0xb05d35:0xc59362)
  }
 }
 // The writing desk, tea set, linen-bound travel journal and shortwave set.
 const deskStart=g.vert.length,ht=.892;
 const desk=greek?0xc68a58:japan?0x6d3725:endless?0x8e5738:0x9f6138;
 slab(0,ht-.083,1.11,1.995,.081,.82,desk);
 for(let i=0;i<11;i++)slab(0,ht, .729+.075*i,1.99,.006,.074,i%2?desk:wood);
 for(let i=0;i<82;i++){
  let a=grid[123+i];
  const x=(grid[i+231]-.5)*(1.96-a),z=.71+.805*grid[i+569],v=ht+.007;
  face([x-a*.5,v,z],[x+a*.5,v,z],[x,v,z+.004],hex(grid[i+384]>.5?0x633724:0xc98452))
 }
 for(let x of [-.9,.9])for(let z of [.82,1.4])slab(x,.06,z,.09,.75,.085,wood);
 const lit=r.lamp;
 const mat=(x,y,z,w,d,c)=>quad([x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2],hex(c));
 const penLine=(a,b,y,r,col)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1],f=r/(hypot(dx,dz)||1),u=f*dz,v=-f*dx;
  quad([a[0]+u,y,a[1]+v],[b[0]+u,y,b[1]+v],[b[0]-u,y,b[1]-v],[a[0]-u,y,a[1]-v],hex(col))
 };
 const ware={slab,lathe,circle,mat,penLine,brass,wood,trim,lit,hot:clock-r.tea<110};
 if(japan)haruTable(ware);
 else if(greek)eosTable(ware);
 else carriageAndChalet(ware);
 if(!musicOnly()){
 circle(-.72,.912,1.24,.24,.14,0x46251c);
 const rc=endless?0x325652:0x914726;
 slab(-.72,.922,1.24,.4,.249,.16,rc);slab(-.72,1.16,1.24,.39,.021,.147,wood);
 slab(-.72,.94,1.153,.363,.203,.018,0x29232a);
 for(let k=0;k<13;k++)slab(-.875+.014*k,.948,1.14,.005,.183,.013,0xb8976b);
 slab(-.61,1.067,1.14,.129,.054,.013,seat.radio?0xffb54c:0xc8ac72,seat.radio);
 for(let i=0;i<8;i++)slab(-.663+i*.015,1.091,1.13,.003,i%3?.013:.022,.008,0x4e3727);
 for(let i of [-.644,-.572])slab(i,.978,1.132,.047,.046,.026,brass);
 beam([-.864,1.181,1.24],[-.941,1.448,1.24],.003,0xa88769);
 circle(.74,.913,1.31,.155,.121,0x46251c);
 const shade=0xf4be6c;
 lathe(.74,1.31,[[.915,.108],[.932,.119,trim],[.959,.044,brass],[1.228,.018,brass],[1.232,.044,brass],[1.241,0,brass]]);
 lathe(.74,1.31,[[1.19,.159],[1.21,.163,trim],[1.245,.164,shade,lit],[1.34,.151,lit?0xffdd94:shade,lit],[1.49,.098,lit?0xffcf78:shade,lit],[1.508,.1,trim],[1.516,0,brass]],20);
 }
 if(japan)for(let k=deskStart;k<g.vert.length;k+=3){
  if(g.vert[k+1]>.19)g.vert[k+1]-=.036;
  g.vert[k+2]-=.023
 }
 const M=g.vert.length/9;
 g.source=new Float32Array(g.vert);g.vert=new Float32Array(M*9);
 g.original=new Uint32Array(g.tint);g.tint=new Uint32Array(M);
 g.emit=new Uint8Array(g.lamp);g.lamp=new Uint8Array(M).fill(16);
 g.warm=new Float32Array(M);g.flame=new Float32Array(M);
 for(let i=0;i<M;i++){
  let v=g.source,p=i*9,x=(v[p]+v[p+3]+v[p+6])/3,y=(v[p+1]+v[p+4]+v[p+7])/3,z=(v[p+2]+v[p+5]+v[p+8])/3;
  g.warm[i]=1/(1+3.1*((x-.74)**2+(y-(japan?1.095:greek?1.14:1.33))**2+(z-1.31)**2));
  g.flame[i]=1/(1+2*((x+1.85)**2+(y-.8)**2+(z-1.54)**2))
 }
 g.indoor=true;g.radio=seat.radio;r.mesh=g;roomSerial++
}
function drawRetreat(){
 const r=retreat;
 if(!r.mesh)createRetreat();
 let g=r.mesh,v=g.source,dest=g.vert;
 let a=endless?subjects[0].pos:null,x=a?a.x:lodge.x,z=a?a.z:lodge.z,y=(a?24.65:lodge.y)-1.42;
 const rotation=a?a.a:-lodge.yaw;
 let c=cos(rotation),s=sin(rotation);
 if(a||!g.hasPosition){
  g.x=x;g.z=z;
  for(let i=0;i<v.length;i+=3){
   dest[i]=x+c*v[i]-s*v[i+2];dest[i+1]=y+v[i+1];dest[i+2]=z+s*v[i]+c*v[i+2]
  }
  g.hasPosition=true
 }
 let sun=daylight*(endless?1-route.dark:1),light=sun*(1-env.rain*.54-env.cloud*.32);
 let stage=Math.round(light*48);
 if(g.light!==stage){
  g.light=stage;
  for(let i=0;i<g.tint.length;i++){
   const b=.153+.632*light,l=((r.lamp?(musicOnly()?.29:.216)+.565*g.warm[i]:0)+(alpine()&&r.hearth?.129+.79*g.flame[i]:0))*(1-.59*light);
   g.tint[i]=g.emit[i]?g.original[i]:graded(g.original[i],b+l*1.19,b+.048+l*.773,b+.099+l*.45)
  }
 }
 if(japan)stirMatcha(g.whisk,g.light,r.lamp);
 if(inside())wallClock();
 drawSashes(x,y,z,rotation,light);
 meshes.push(g)
}

// The same local frame is shared by the roof, the interior and the seat.
// The ridge faces the inlet. Only the three fixed worlds need foundations.
let lodge;
function atLodge(u,v){
 const c=cos(lodge.yaw),s=sin(lodge.yaw);
 return [lodge.x+c*u+s*v,lodge.z-s*u+c*v]
}
function porchView(){
 const [x,z]=atLodge(greek?8.3:-8.3,14.4);
 const y=max(lodge.y+2.42,ground(x,z)+4.2);
 return {x,z,y,yaw:atan2(lodge.x-x,lodge.z-z),pitch:(lodge.y-.252-y)/16.6}
}
function hitLodge(e){
 if(!lodge||hypot(cam.x-lodge.x,cam.z-lodge.z)>94)return false;
 const a=cam.yaw-lodge.yaw,u=(sceneX(e)*W/playWidth()-mid)/F;
 const c=cos(lodge.yaw),s=sin(lodge.yaw),dx=cam.x-lodge.x,dz=cam.z-lodge.z;
 let near=.1,far=115;
 for(const [p,v,lo,hi] of [[dx*c-dz*s,sin(a)+u*cos(a),-3.1,3.1],[dz*c+dx*s,cos(a)-u*sin(a),-2.7,2.77],[cam.y-lodge.y,(hz-sceneY(e)*H/playHeight())/F,-2.36,greek?2.06:2.84]]){
  if(abs(v)<1e-6){if(p<lo||p>hi)return false;continue}
  let l=(lo-p)/v,h=(hi-p)/v;near=max(near,min(l,h));far=min(far,max(l,h));
  if(near>far)return false
 }
 for(let d=3;d<near-2;d+=3.5)if(ground(cam.x+d*(sy+cy*u),cam.z+d*(cy-sy*u))>cam.y+d*(hz-sceneY(e)*H/playHeight())/F)return false;
 return true
}
function buildLodge(){
 lodge=baikal?{x:-408,z:-396,yaw:.72}:japan?{x:26,z:-348,yaw:.013}:greek?{x:242,z:-562,yaw:-.654}:{x:-185,z:-555,yaw:1.021};
 const {x,z,yaw}=lodge,c=cos(yaw),s=sin(yaw);
 let floorY=0;
 for(let a of [-3,0,3])for(let b of [-2.7,0,2.7])floorY=max(floorY,ground(...atLodge(a,b)));
 floorY+=greek?.88:.67;
 lodge.y=floorY+1.42;retreat.mesh=null;retreat.sashKey='';
 // Keep the doorway and a narrow strip in front of the house clear.
 let n=0;
 for(let i=0;i<trees.length;i+=6){
  const u=trees[i]-x,v=trees[i+2]-z,across=abs(c*u-s*v),along=s*u+c*v,h=trees[i+3];
  if(across<5+h*.27&&along> -5-h*.28&&along<17+h*.34||!japan&&along>5&&along<65&&across<.59*along+h*.26)continue;
  if(n!==i)for(let k=0;k<6;k++)trees[n+k]=trees[i+k];
  n+=6
 }
 trees.length=n;
 garden();
 houses.push([x,z,floorY+(greek?3.5:4.7),4.3]);
 const plank=japan?0x5c362a:greek?0x226886:0x663827;
 const wall=greek?0xfff9ed:japan?0xffedc9:0xba7244,roof=japan?0x36464e:0x773c2b;
 const rim=greek?0xf9f4e3:japan?0x512d23:0x4f3027;
 const bottom=japan?.26:greek?.48:.762;
 origin(x,z,-yaw,floorY);group(x,z,10);
 rod(0,-6,0,6.03,5.94,5.02,greek?0xe5d2b7:0x796c63);
 for(let i=0;i<6;i++)rod(0,-.235-i*.327,2.496,6.07,.267,.154,greek?0xd7c3a9:i%2?0x736359:0x917d69);
 rod(0,-.14,-.07,6.32,.19,5.47,rim);
 rod(0,.01,-2.566,6.1,2.93,.16,wall);
 rod(0,.012,2.425,3.14,bottom-.01,.154,wall);
 rod(0,2.34,2.425,3.14,.6,.154,wall);
 for(let i of [-1,1]){
  rod(2.98*i,.01,0,.159,2.94,5.18,wall);
  rod(2.31*i,.01,2.425,1.51,2.94,.154,wall);
  for(let k of [-1,1])rod(3.028*i,.014,2.47*k,.191,2.99,.23,rim);
  if(!greek)for(let j of [0,.62,2.36,2.86]){
   rod(3.06*i,j,0,.09,.124,5.3,plank);
   rod(i*2.293,j,2.519,1.46,.104,.104,plank)
  }
  rod(i*1.562,.01,2.46,.137,2.89,.205,plank);
  for(let k of [-1,1]){
   const b=k*1.28;
   rod(i*3.073,.883,b,.13,1.321,1.334,plank);
   box(i*3.145,.96,b,.043,1.157,1.213,hex(0x56747d),1);
   rod(i*3.17,.92,b,.046,1.24,.055,plank);
   rod(i*3.171,1.68,b,.045,.054,1.23,plank);
   rod(i*3.126,.84,b,.296,.092,1.5,rim)
  }
  if(alpine())for(let j=0;j<14;j++)rod(i*2.296,.092+.197*j,2.522,1.36,.022,.042,0x71412c);
  if(greek)for(let j=0;j<12;j++)rod(i*2.046,.749+j*.115,2.556,.78,.101,.122,0x226380);
  if(japan)for(let j=0;j<9;j++)rod(i*(1.71+.143*j),.18,2.517,.03,2.43,.047,plank)
 }
 for(let h of [bottom-.095,2.306])rod(0,h,2.43,3.37,.118,.313,plank);
 // Rear door opens onto a short flight of stone steps cut into the slope.
 rod(0,.02,-2.671,1.41,2.21,.15,rim);
 rod(0,.04,-2.765,1.23,2.096,.07,plank);
 rod(-.456,1.018,-2.833,.104,.076,.085,0xd4a15b);
 for(let i=0;i<7;i++)rod(0,-3,-2.9-i*.305,1.89,3.04-i*.197,.312,greek?0xe9decd:0x867b70);
 // Overhanging deck, handrail with a broad gap at the view and flower boxes.
 current.capSnow=true;
 rod(0,-.185,3.215,6.89,.23,1.591,greek?0xf4debf:plank);
 current.capSnow=false;
 for(let k=-3;k<=3;k++)rod(0,.047,3.237+k*.213,6.88,.009,.018,greek?0xcaaa88:rim);
 for(let i of [-1,1]){
  const X=i*3.24;
  rod(X,-7,3.812,.229,9.97,.227,rim);
  rod(X,.736,3.05,.122,.091,1.63,rim);
  for(let k=0;k<6;k++){
   let x=i*(1.56+k*.324);if(!japan||k>=3)rod(x,.038,3.87,.083,.724,.082,rim);
   rod(X,.039,2.56+k*.22,.066,.717,.065,rim)
  }
  rod(i*(japan?2.871:2.4),.756,3.866,japan?.968:1.923,.083,.111,rim);
  if(!japan){
   rod(i*2.32,.821,3.859,1.28,.234,.276,greek?0xaf5635:0x75392a);
   for(let j=0;j<18;j++){
    const u=i*(1.76+grid[44+j]*1.111),h=1.066+.185*grid[16+j],v=3.87+.22*(grid[34+j]-.5);
    rod(u,1.046,v,.079,h-1.024,.088,j%2?0x577239:0x365132);
    if(j%3)rod(u,h,v,.091,.077,.077,j%2?0xfcab98:greek?0xdb3674:0xd43a25)
   }
  }else{
   rod(i*2.56,1.99,3.67,.022,.86,.021,rim);
   frustum(i*2.56,1.79,3.67,.15,.197,.379,hex(0xd64925),10);
   box(i*2.56,1.84,3.67,.268,.268,.324,hex(0xf49b53),1)
  }
 }
 if(greek){
  rod(0,2.887,.04,6.77,.25,5.78,wall);
  for(let i of [-1,1]){
   rod(3.16*i,3.1,0,.22,.21,5.6,0xf5ebda);
   rod(0,3.1,2.72*i,6.37,.21,.23,wall)
  }
  for(let j=0;j<14;j++)rod(-3.17+j*.489,2.814,3.38,.097,.142,1.96,plank);
  rod(0,2.689,3.817,6.94,.151,.146,plank);
  rod(0,2.821,3.402,6.32,.048,1.527,0xf0dcac);
  rod(2.23,3.03,-1.47,.72,.722,.72,wall);rod(2.23,3.735,-1.47,.881,.128,.872,wall)
 }else{
  const peak=japan?4.37:4.91;
  for(let i of [-1,1]){
   const float=japan?.22:0;
   face([-3.08,2.88,2.487*i],[3.08,2.88,2.487*i],[0,peak,2.487*i],hex(wall));
   rod(0,2.825,i*2.558,6.67,.151,.22,rim);
   rod(0,2.883,i*2.555,.144,peak-2.891,.139,plank);
   for(let j=0;j<9;j++){
    const h=(j/9),t=(j+1)/9,point=(r,z)=>[i*3.795*r,peak+(2.788-peak)*r+float*r**5,z];
    const a=point(h,-3.28),b=point(h,4.35),c=point(t,4.35),d=point(t,-3.28);
    quad(a,b,c,d,tint(hex(roof),j%2?.92:1.058),2);
    for(let [p,q] of [[b,c],[d,a]])beam(p,q,.089,rim);
    if(j===8)beam(c,d,.092,rim)
   }
  }
  rod(0,peak-.03,.53,.26,.164,7.88,roof);
  if(!japan){
   rod(-1.85,2.82,1.78,.682,2.24,.692,0x877566);
   rod(-1.85,5.036,1.78,.772,.141,.765,0x493733)
  }
 }
 origin()
}
function lodgeWindow(){
 if(!lodge)return;
 let dist=hypot(lodge.x-cam.x,lodge.z-cam.z);
 if(dist>470)return;
 if(dist<54&&abs(cam.y-lodge.y)<38){
  if(retreat.mesh?.radio!==seat.radio)retreat.mesh=null;
  drawRetreat();return
 }
 const {x,y,z,yaw}=lodge;
 origin(x,z,-yaw,y-1.42);group(x,z,4,490);
 box(0,.18,2.172,3.11,2.24,.037,hex(0x30414d),retreat.lamp?1:0);origin()
}

const sillHeight=()=>greek?.48:japan?.26:endless?.876:.762;
const sashTop=()=>endless?2.104:2.28;
function slideStep(dt){
 const r=retreat;
 if(r.slide===+r.open)return;
 r.slide=clamp(r.slide+(r.open?1:-1)*dt/(endless?.86:japan?1.32:1.07));
 r.aperture=smooth(r.slide)
}
function sashMotion(){
 const b=sillHeight()+.032,h=sashTop()-b,w=paneHalf()-.06;
 return {b,h,w,shift:endless?0:retreat.aperture*(w-.094),drop:endless?retreat.aperture*(h-.098):0}
}
function nearLatch(e){
 const p=glassUV(e);if(!p)return false;
 const {shift,drop,h,w}=sashMotion();
 return endless?abs(p.x-.5)<.1&&abs(p.y-(drop+.06)/h)<.082:abs(abs((p.x-.5)*2*w)-shift-.038)<.082&&abs(1-p.y-.36)<.12
}
// Split glazing retracts behind the jambs. Train windows lower into the coach wall.
function drawSashes(x,y,z,rotation,light){
 const r=retreat,{w,h,b,shift,drop}=sashMotion(),d=paneZ()-.056;
 let key=[r.aperture,Math.round(light*48),+r.lamp,+endless,+greek,+japan].join(',');
 if(r.sashKey===key){
  if(endless)moveSash(r.sash,x,y,z,rotation);
  meshes.push(r.sash);return
 }
 if(endless)origin();else origin(x,z,rotation,y);
 const g=group(x,z,4,125);r.sash=g;r.sashKey=key;g.indoor=true;
 const oak=greek?0x287298:japan?0x754130:endless?0x775042:0x9a5634,brass=0xd6ac6c;
 const f=.24+.69*light+(r.lamp?.19:0);
 const bar=(a,q,k,l,t,s,c)=>box(a,q,k,l,t,s,graded(hex(c),f,f*.95,f*.93),16);
 if(endless){
  const u=b+h-drop;
  bar(0,u-.052,d,w*2,.056,.067,oak);
  bar(0,u-.014,d-.032,w*2,.011,.012,brass);
  for(let i of [-1,1])bar(.135*i,u-.046,d-.049,.021,.029,.064,brass);
  bar(0,u-.04,d-.087,.29,.02,.025,brass)
 }else for(let i of [-1,1]){
  const cx=i*(w+shift)/2,v=i*(shift+.018),l=w-shift;
  for(let a of [b,b+h-.036])bar(cx,a,d,l,.036,.058,oak);
  bar(v,b,d,.035,h,.062,oak);
  bar(i*(shift+.038),b+.024,d,.008,h-.048,.033,0x352a26);
  const a=b+h*.36;
  for(let u of [-1,1])bar(v,a+u*.068,d-.053,.021,.019,.053,brass);
  bar(v,a-.081,d-.084,.016,.166,.022,brass);
  if(japan&&shift<.184){
   const lattice=.184-shift;
   bar(i*(w-lattice),b,d,.021,h,.047,oak);
   for(let j=1;j<10;j++)bar(i*(w-.5*lattice),b+h*j/10,d,lattice,.015,.04,oak)
  }
 }
 if(endless){
  g.local=new Float32Array(g.vert);g.vert=new Float32Array(g.local.length);
  moveSash(g,x,y,z,rotation)
 }
 origin()
}
function moveSash(g,x,y,z,a){
 const c=cos(a),s=sin(a),v=g.local,d=g.vert;
 g.x=x;g.z=z;
 for(let j=0;j<v.length;j+=3){
  d[j]=x+c*v[j]-s*v[j+2];d[j+1]=y+v[j+1];d[j+2]=z+s*v[j]+c*v[j+2]
 }
}
function furnishHome(slab,lathe,side,wall,wood,trim,brass){
 const z=-2.38;
 slab(0,0,z,2*side,2.77,.14,wall);
 slab(0,.068,z+.091,2*side,.152,.093,trim);
 slab(0,.07,z+.118,1.392,2.255,.143,trim);
 slab(0,.07,z+.211,1.21,2.16,.06,greek?0x296f96:japan?0x6a3827:0x8c4a31);
 slab(.435,1.02,z+.275,.071,.202,.072,brass);
 slab(.382,1.139,z+.326,.207,.04,.05,brass);
 const oak=japan?0x5d3628:greek?0x246889:0x663827;
 const cushion=japan?0x455b53:greek?0x5589a3:0x934135;
 for(let a of [-1,1]){
  slab(a*.553,.19,z+.26,.069,1.914,.051,oak);
  slab(a*(side-.105),.072,-.1,.089,.148,4.52,trim);
  slab(a*(side-.108),2.46,-.1,.142,.146,4.61,trim)
 }
 for(let y of [.196,.941,2.073])slab(0,y,z+.257,1.12,.071,.056,oak);
 if(endless){
  slab(0,1.1,z+.26,.867,.877,.052,0xe2be7e);
  slab(0,1.139,z+.292,.774,.787,.023,0x93afab);
  for(let i=0;i<9;i++)slab(0,1.15+.09*i,z+.322,.799,.018,.02,trim);
  slab(0,2.416,z+.081,.448,.158,.067,0x2a4746);
  slab(0,2.45,z+.141,.331,.089,.067,0xffd686,true);
  return
 }
 for(let i=0;i<10;i++)slab(-.45+.1*i,1.022,z+.251,.013,1.02,.009,oak);
 if(japan){
  slab(0,1.086,z+.271,.981,.913,.016,0xe8cda4);
  for(let i=-4;i<5;i++)slab(i*.11,1.082,z+.292,.014,.923,.013,oak);
  for(let i=0;i<6;i++)slab(0,1.14+i*.152,z+.292,1.01,.012,.014,oak)
 }
 // A woven runner between the armchairs.
 for(let [i,c] of [trim,cushion,0xd7b982,cushion].entries())slab(0,.071+.002*i,-.435,2.12-.094*i,.001,2.71-.084*i,c);
 for(let i of [-1,1])for(let j=0;j<20;j++)slab(-.959+.099*j,.074,1.37*i-.435,.044,.003,.073,0xc3a17b);
 for(let x of [-2.69,-.824,.824,2.69])slab(x,.071,-2.268,.091,2.61,.083,trim);
 // Recessed bookcase and low dresser.
 const paper=[0x963c2b,0x435f63,0xe0bb7e,0x69402f,0x425346,0xc78740];
 slab(1.75,.12,-2.24,1.722,2.27,.136,oak);
 for(let j=0;j<4;j++){
  const y=.767+j*.416;
  slab(1.75,y,-2.065,1.658,.044,.376,wood);
  const n=j===3?8:j===2?11:16;
  for(let k=0;k<n;k++){
   let x=.997+k*.1,h=.207+.154*grid[k+289+j*25];
   slab(x,y+.045,-2.043,.094,h,.213,paper[(k+j*3+k%3)%6]);
   slab(x,y+.045+h*.71,-1.932,.081,.013,.012,brass)
  }
 }
 for(let s of [-1,1]){
  slab(1.75+s*.81,.13,-2.068,.073,2.306,.388,trim);
  slab(1.75+s*.39,.145,-2.058,.746,.592,.32,wood);
  slab(1.75+s*.109,.492,-1.873,.056,.058,.06,brass)
 }
 slab(1.75,2.4,-2.078,1.782,.084,.468,trim);
 slab(-1.733,.119,-2.037,1.652,.691,.518,wood);
 slab(-1.733,.802,-2.016,1.711,.077,.643,trim);
 for(let x of [-2.284,-1.751,-1.218])for(let y of [.196,.484]){
  slab(x,y,-1.754,.504,.271,.044,oak);
  slab(x,y+.125,-1.713,.076,.044,.045,brass)
 }
 // Wheel-thrown vase and branches with hand-shaped leaves.
 const glaze=greek?0x317598:japan?0x456762:0x836541;
 lathe(-2.123,-2.031,[[.876,.097],[.93,.155,glaze],[1.13,.185,glaze],[1.16,.183,0xf7deab],[1.29,.08,glaze],[1.369,.076,glaze],[1.38,.093,brass],[1.39,.05,glaze]],12);
 for(let i=0;i<7;i++){
  const a=[-2.123,1.324,-2.032],b=[-2.11+.391*sin(i*2.52),1.58+.461*grid[i+27],-1.96+.173*cos(i*1.35)];
  beam(a,b,.006,0x566044);
  for(let j=1;j<=6;j++){
   let u=.42+.093*j,x=mix(a[0],b[0],u),y=mix(a[1],b[1],u),z=mix(a[2],b[2],u),s=j%2?1:-1;
   quad([x,y,z],[x+.035*s,y+.065,z-.034],[x+.123*s,y+.103,z],[x+.077*s,y+.022,z+.028],hex(japan&&j>3?(j%2?0xf9bdc6:0xdb7395):j%2?0x58764c:0x85905e))
  }
 }
 // Right wall. A small scene unique to each destination.
 const X=side-.274;
 slab(X,1.193,.157,.471,.075,1.78,trim);
 for(let a of [-1,1])beam([X+.179,.981,.157+a*.639],[X-.177,1.19,.157+a*.639],.038,oak);
 if(greek){
  slab(X,1.268,.157,.134,.097,.719,oak);
  slab(X,1.365,.157,.237,.153,.943,wood);
  slab(X,1.517,.157,.244,.034,1.113,0xf2dda3);
  slab(X,1.551,.123,.027,.772,.028,wood);
  face([X-.04,1.609,-.361],[X-.18,1.604,.075],[X-.044,2.261,.075],hex(0xf7e4b7));
  face([X-.038,1.615,.18],[X-.05,1.626,.715],[X-.023,2.17,.179],hex(0xcb6842));
  for(let i=0;i<5;i++)slab(X-.115,1.415,-.178+i*.162,.014,.052,.054,brass)
 }else if(japan){
  slab(X+.149,1.423,.156,.044,1.041,.844,trim);
  slab(X+.116,1.504,.156,.034,.877,.684,0xf1dcb7);
  diskX(X+.094,2.124,.141,.129,0xbc4d38);
  for(let i=0;i<3;i++){
   let y=1.63+i*.026,h=.295-i*.061,z=.023+i*.15;
   face([X+.066,y,z-.19],[X+.066,y+h,z],[X+.066,y,z+.19],hex([0x415558,0x46656b,0x738685][i]))
  }
  for(let z of [-.271,.21,.484])lathe(X-.046,z,[[1.27,.056],[1.38,.094,glaze],[1.395,.094,brass],[1.388,.076,0xffedcd],[1.338,.055,glaze],[1.32,0,glaze]],10)
 }else{
  // Wooden mantel clock, with hands driven by the local scene time.
  slab(X,1.27,.15,.273,.114,.831,wood);
  slab(X,1.384,.15,.241,.791,.715,oak);
  slab(X,2.164,.15,.304,.083,.814,wood);
  diskX(X-.127,1.815,.15,.307,brass);diskX(X-.137,1.815,.15,.274,0xf2daac);
  for(let j=0;j<12;j++)slab(X-.145,1.8+.223*cos(j*PI/6),.15+.223*sin(j*PI/6),.014,.033,.026,trim)
 }
}

function garden(){
 origin();
 if(japan){
  for(const [u,v,h] of [[-7.9,-2.8,8.75],[9,.6,8.46],[7.2,-6.8,5.51]]){
   const [x,z]=atLodge(u,v);cherry(x,z,h,1)
  }
  for(const u of [-4.33,4.33]){
   let [x,z]=atLodge(u,2.4);stoneLamp(x,z,ground(x,z)-.02,.37)
  }
 }else{
  for(const [u,v,h] of [[-5.8,-1.58,7.37],[6.76,-1.56,6.99],[9,-4.75,9.42],[-12.6,-4,12.61],[-7.83,-7.11,9.57],[5.23,-10.51,13.07],[-5.48,1.7,4.3]]){
   const [x,z]=atLodge(u,v);tree(x,ground(x,z)-.64,z,h,greek?1:0)
  }
 }
 for(let i=0;i<38;i++){
  const [x,z]=atLodge((i%2?1:-1)*(3.66+grid[i+93]*3.5),-3+grid[i+34]*8.73);
  tree(x,ground(x,z)-.283,z,1.43+1.66*grid[i+77],2)
 }
 for(let i=0;i<12;i++){
  let [x,z]=atLodge(1.69*sin(i*.27),-5.04-i*.774);
  group(x,z,1.9,190);origin(x,z,-lodge.yaw+.045*i,ground(x,z));
  rod(0,-.54,0,1.296,.687,.697,greek?0xecdbc3:i%2?0xa9a69a:0x848682)
 }
 origin()
}
function wallClock(){
 if(!alpine()||abs(angle(retreat.pan-PI*.48))>1.23)return;
 const m=floor(env.hour*60);
 if(retreat.timeKey!==m||retreat.clockRoom!==lodge){
  retreat.timeKey=m;retreat.clockRoom=lodge;
  origin(lodge.x,lodge.z,-lodge.yaw,lodge.y-1.42);
  retreat.hands=group(lodge.x,lodge.z,4,50);
  for(const [turn,length] of [[m/720,.149],[m/60,.206]]){
   const a=turn*TAU;
   beam([2.426,1.815,.15],[2.426,1.815+length*cos(a),.15-length*sin(a)],.011,0x3e3027,16)
  }
  origin()
 }else meshes.push(retreat.hands)
}

// Lacquered tray, chawan, split bamboo whisk, three-colour dango and a paper boat.
function haruTable({slab,lathe,circle,mat,penLine,lit,hot}){
 const dark=0x291e1b,rim=0x953226,ivory=0xffe6bc;
 const x=-.27,z=1.15;
 mat(-.483,.905,1.175,.799,.547,dark);
 slab(-.481,.907,1.175,.781,.019,.53,rim);
 mat(-.481,.928,1.175,.746,.496,0x472421);
 for(const side of [-1,1])slab(-.481,.926,1.175+side*.259,.784,.01,.012,0xc45c39);
 circle(x,.931,z,.171,.158,dark);
 lathe(x,z,[[.932,.069],[.949,.069,0x4b5143],[.954,.104,0x3a483f],[.982,.133,0x587162],[1.057,.147,0x91a384],[1.07,.15,0xcabb8b],[1.074,.136,0xede4bc],[1.05,.132,0x77815b],[1.05,0,hot?0x9aca45:0x84b438]],24);
 for(let i=0;i<36;i++){
  const a=i*2.39,b=.124*sqrt(grid[70+i]),w=.002+grid[i+28]*.005;
  circle(x+b*cos(a),1.051,z+b*sin(a),w,w,i%3?0xc9d971:0x51752c)
 }
 // Chasen bristles, gathering at the dark thread.
 const u=.463;
 const parent=current,whisk=group(0,0,3);meshes.pop();
 lathe(u,1.31,[[.901,.049],[.931,.035,0x95602d],[.996,.04,0xc48341],[1.009,.036,0xecc78d],[1.02,.04,dark],[1.035,.035,0xf2bc73]],12);
 for(let i=0;i<16;i++){
  const a=TAU*i/16,pt=(r,y)=>[u+cos(a)*r,y,1.31+r*sin(a)];
  beam(pt(.031,1.022),pt(.065,1.103),.004,0xf4c475);
  beam(pt(.065,1.103),pt(.057,1.143),.003,0xe7b565)
 }
 whisk.local=new Float32Array(whisk.vert);
 whisk.vert=new Float32Array(whisk.vert.length);
 whisk.original=new Uint32Array(whisk.tint);
 whisk.lamp.fill(16);whisk.indoor=true;
 current=parent;current.whisk=whisk;
 // Thin bamboo sweet pick on a celadon dish.
 lathe(-.688,1.259,[[.929,.096],[.956,.143,0x648773],[.966,.146,ivory],[.966,.121,0xaec6a6],[.949,.106,0x8cad91],[.95,0,0x94b19a]],16);
 beam([-.706,1.003,1.021],[-.706,1.003,1.41],.005,0xe4b765);
 for(let i=0;i<3;i++){
  let col=[0x88aa54,0xffe6ba,0xf7a4aa][i];
  lathe(-.706,1.165+i*.094,[[.951,.016],[.977,.044,col],[1.004,.048,col],[1.032,.04,col],[1.047,.015,col],[1.049,0,col]],10)
 }
 // Indigo cloth with staggered seigaiha wave motifs.
 mat(.177,.904,1.125,.477,.428,0x223653);
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  const xc=.006+i*.084+.04*(j%2),zc=.961+j*.073;
  for(let k=0;k<=1;k++)for(let n=0;n<6;n++){
   const p=m=>[xc+(.037-k*.014)*cos(PI*m/6),zc+(.037-k*.014)*sin(PI*m/6)];
   penLine(p(n),p(n+1),.906,.0022,0x659393)
  }
 }
 circle(.154,.909,1.14,.176,.085,0x172633);
 const A=[-.046,1.031,1.175],B=[.348,1.031,1.11],C=[.147,1.026,1.041],D=[.147,1.018,1.24];
 const E=[.026,.918,1.14],G=[.27,.918,1.1],T=[.147,1.114,1.142];
 for(const [p,c] of [[C,0xedc295],[D,ivory]]){
  face(A,p,E,hex(c));face(B,G,p,hex(c));face(E,p,G,hex(0xf7c785));
  face([.061,1.001,1.147],T,p,hex(0xc14d36));face(p,T,[.236,1.001,1.12],hex(0xe88e4a))
 }
 // Wood and washi lamp. The narrow footprint leaves the water in view.
 circle(.74,.907,1.31,.162,.148,0x392020);
 slab(.74,.911,1.31,.256,.04,.247,dark);
 slab(.74,.951,1.31,.213,.359,.214,lit?0xffd595:0xe9c896,lit);
 for(let a of [-1,1])for(let b of [-1,1])slab(.74+.11*a,.952,1.31+.11*b,.017,.374,.018,dark);
 for(let j=0;j<5;j++)slab(.74,.974+j*.075,1.31,.224,.007,.224,0x89512d);
 slab(.74,1.31,1.31,.248,.029,.242,dark);
 mat(.74,1.34,1.31,.185,.175,0xbe874b)
}

function cupHandle(x,y,z,r,col){
 for(let k=0;k<11;k++){
  const p=j=>[x-.044*sin(j*PI/11),y+r*cos(j*PI/11),z];
  beam(p(k),p(k+1),.008,col)
 }
}
function eosTable({slab,lathe,circle,mat,penLine,brass,lit,hot}){
 const blue=0x1e5485,cream=0xffefc9,ink=0x263e50,clay=0xb05631;
 // Flatwoven cotton runner with a woven Greek-key edge.
 mat(0,.903,1.14,1.982,.555,cream);
 for(let side of [-1,1]){
  const a=1.14+side*.198;
  for(let d of [-.048,.049])mat(0,.906,a+d,1.975,.008,blue);
  for(let i=0;i<20;i++){
   const p=(u,v)=>[-.973+i*.097+u*.012,a+side*v*.012];
   const motif=[[0,-3],[6,-3],[6,1],[4,1],[4,-1],[2,-1],[2,3],[8,3],[8,-3]];
   for(let j=1;j<motif.length;j++)penLine(p(...motif[j-1]),p(...motif[j]),.908,.006,blue)
  }
 }
 // Small cup with a cobalt band and the pale edge of the coffee foam.
 circle(-.27,.91,1.15,.156,.141,0xc0a480);
 lathe(-.27,1.15,[[.911,.089],[.926,.135,blue],[.93,.137,cream],[.932,.126,blue],[.924,.088,cream],[.924,0,cream]],20);
 lathe(-.27,1.15,[[.924,.041],[.94,.054,blue],[1.021,.073,cream],[1.041,.073,blue],[1.051,.075,cream],[1.053,.066,blue],[1.039,.063,cream],[1.039,.054,0xc98d53],[1.04,0,hot?0x814123:0x502817]],20);
 cupHandle(-.337,.993,1.15,.032,blue);
 for(let j=0;j<13;j++)circle(-.27+sin(j*3.48)*.052,1.041,1.15+cos(j*3.48)*.052,.003,.003,0xe6bc7e);
 // Shallow blue-glazed plate of freshly picked lemons.
 circle(-.662,.91,1.268,.219,.183,0xb89c74);
 lathe(-.662,1.268,[[.91,.127],[.977,.21,blue],[.987,.212,0xf5ebd2],[.991,.201,blue],[.986,.182,0x598bb2],[.95,.148,cream],[.95,0,0x487499]],18);
 for(let [x,z,r] of [[-.561,1.295,.077],[-.72,1.337,.084],[-.676,1.18,.081]]){
  lathe(x,z,[[.951,.041],[.988,r*.92,0xffae19],[1.046,r,0xfebe12],[1.089,r*.67,0xffde37],[1.107,r*.17,0xffdc4d],[1.122,0,0xfac128]],12);
  for(let i of [-1,1]){
   const p=[x,1.106,z],q=[x+i*.117,1.137,z+.078];
   face(p,[x+i*.025,1.161,z+.062],q,hex(0x68873b));
   face(p,q,[x+i*.079,1.123,z+.003],hex(0x375934))
  }
 }
 // Hand-drawn chart and compass rose. Touch the chart to change the tide.
 slab(.14,.911,1.143,.439,.008,.308,0x9a6d3e);
 mat(.14,.922,1.143,.427,.297,0xc2d7cd);
 for(let k=0;k<5;k++)mat(.14,.923,1.024+k*.059,.42,.003,0x9abdb9);
 for(let j=0;j<6;j++){
  const x=[-.015,.085,.071,.145,.286,.179][j],z=[1.195,1.24,1.14,1.062,1.209,1.257][j];
  for(let k=0;k<12;k++){
   const p=i=>[x+(.038+.012*sin(i*2.7+j))*cos(i*PI/6),.926,z+(.041+.017*cos(i+j))*sin(i*PI/6)];
   face([x,.926,z],p(k),p(k+1),hex(j%2?0xe9c291:0xd9ae79))
  }
 }
 for(let i=0;i<14;i++){
  const p=n=>[-.038+n*.025,1.039+.007*n+.045*sin(.32*n)];
  penLine(p(i),p(i+.58),.928,.004,0xaa543e)
 }
 circle(.246,.93,1.09,.071,.071,brass);circle(.246,.932,1.09,.06,.06,cream);
 for(let k=0;k<8;k++){
  let a=k*PI/4,p=(t,r)=>[.246+sin(a+t)*r,.934,1.09+cos(a+t)*r];
  face(p(0,k%2?.038:.065),p(1.57,.013),p(-1.57,.013),hex(k?blue:clay))
 }
 // A copper lamp with a small flame inside a wire cage.
 const l=.74,d=1.31;
 circle(l,.91,d,.154,.145,0xb7986b);
 lathe(l,d,[[.91,.11],[.931,.133,ink],[.946,.126,brass],[.99,.105,clay],[1.02,.068,0xc98744],[1.026,0,ink]],16);
 for(let s of [-1,1])beam([l+.122*s,.945,d],[l+.119*s,1.304,d],.011,ink);
 lathe(l,d,[[1.024,.033],[1.084,.055,lit?0xffad29:clay,lit],[1.158,.032,lit?0xffe7a5:ink,lit],[1.208,0,lit?0xffa52f:ink,lit]],12);
 for(let i=0;i<4;i++){
  let a=i*PI/2+.24;
  beam([l+.086*cos(a),.998,d+.086*sin(a)],[l+.075*cos(a),1.248,d+.075*sin(a)],.006,brass)
 }
 lathe(l,d,[[1.241,.137],[1.26,.137,ink],[1.321,.066,clay],[1.33,.066,brass],[1.347,0,ink]],16);
 for(let k=0;k<12;k++){
  const p=j=>[l+.119*cos(j*PI/12),1.287+.135*sin(j*PI/12),d];
  beam(p(k),p(k+1),.008,ink)
 }
}

function carriageAndChalet({slab,lathe,circle,mat,penLine,brass,hot}){
 const x=-.27,z=1.15,red=0x9c3530,cream=0xffebce;
 if(endless){
  mat(.02,.903,1.175,.972,.52,0x366064);
  for(let s of [-1,1])for(let q of [.217,.237])mat(.02,.906,1.175+s*q,.97,.008,brass);
  circle(x,.909,z,.136,.112,0x182b2e);
  // Faceted glass, metal tea holder and slice of lemon.
  lathe(x,z,[[.912,.104],[.931,.111,brass],[.95,.083,0x987049],[1.028,.084,0xd1ae75],[1.041,.087,brass],[1.044,.073,0x98633b],[1.11,.073,hot?0xcd6219:0xad5921],[1.117,.076,0xffdba0],[1.119,.067,cream],[1.106,.066,0xf6b141],[1.106,0,0x9f4b0d]],16);
  cupHandle(x-.08,.994,z,.048,brass);
  for(let j=0;j<12;j++){
   let a=TAU*j/12;
   beam([x+.081*cos(a),.945,z+.081*sin(a)],[x+.081*cos(a),1.032,z+.081*sin(a)],.006,0x75563a)
  }
  circle(x+.015,1.108,z,.044,.044,0xffda49);
  for(let j=0;j<7;j++)penLine([x+.015,z],[x+.015+.039*cos(j*TAU/7),z+.039*sin(j*TAU/7)],1.109,.002,cream);
  // A folded route card and a punched ticket.
  slab(.146,.91,1.158,.469,.015,.282,0x1d3337);
  mat(.146,.929,1.158,.448,.267,0xfcdfaa);
  for(let j=0;j<6;j++){
   const p=i=>[-.038+.062*i,1.198+.036*sin(i*1.24)];
   penLine(p(j),p(j+1),.931,.008,red);
   circle(p(j)[0],.933,p(j)[1],.015,.015,0x3e6261);
   circle(p(j)[0],.934,p(j)[1],.008,.008,cream)
  }
  mat(.132,.936,1.098,.298,.118,red);mat(.132,.938,1.098,.279,.098,0xffb961);
  for(let i=0;i<5;i++)mat(.079,.939,1.07+i*.014,.139,.005,0x845233);
  for(let i=0;i<6;i++)mat(.172,.94,1.058+i*.016,.006,.008,0x703b28);
  circle(.221,.941,1.099,.028,.028,0x386366);circle(.221,.942,1.099,.013,.013,0xf4bf73)
 }else{
  mat(-.095,.903,1.18,1.126,.529,0xffe6bf);
  for(let i=0;i<13;i++)mat(-.633+.087*i,.904,1.18,.042,.529,0xcf7860);
  for(let k=0;k<6;k++){
   mat(-.095,.905,.942+k*.087,1.126,.043,0xd47e61);
   for(let j=0;j<13;j++)mat(-.633+.087*j,.906,.942+k*.087,.042,.043,red)
  }
  circle(x,.908,z,.16,.141,0x794133);
  // Enamel mug with an alpine flower, hot chocolate and small marshmallows.
  lathe(x,z,[[.909,.074],[.923,.092,0x762a20],[1.066,.099,0xb7352b],[1.074,.101,cream],[1.081,.091,cream],[1.068,.089,0xd8b089],[1.068,0,hot?0x87401a:0x602713]],18);
  cupHandle(x-.091,.992,z,.047,cream);
  for(let j=0;j<8;j++){
   const p=(a,r)=>[x+r*cos(a),.996+r*sin(a),z-.1];
   const k=j*PI/4;
   quad(p(k,0),p(k+.47,.019),p(k,.042),p(k-.45,.019),hex(cream))
  }
  slab(x,.987,z-.102,.015,.015,.004,brass);
  for(let [a,b] of [[-.038,-.014],[.017,-.036],[.008,.033]])lathe(x+a,z+b,[[1.063,.021],[1.083,.022,0xf1cfa6],[1.087,0,cream]],8);
  slab(.14,.909,1.144,.49,.034,.338,0x244339);
  for(let s of [-1,1]){
   slab(.14+s*.112,.942,1.145,.223,.022,.319,0xeacc94);
   mat(.14+s*.112,.966,1.145,.218,.314,cream)
  }
  for(let j=0;j<12;j++)mat(.257,.969,1.033+j*.02,.107+.061*grid[860+j],.004,0x9e7856);
  for(let i=0;i<3;i++){
   let pt=j=>[-.065+j*.012,.968+i*.002,1.198-.037*i+.03*sin(i+j*.51)+.018*cos(i+j*1.04)];
   for(let j=0;j<15;j++){
    const a=pt(j),b=pt(j+1);
    quad(a,b,[b[0],b[1],1.041],[a[0],a[1],1.041],hex([0x8db6bc,0x527f89,0x315860][i]))
   }
  }
  mat(.146,.976,1.101,.012,.292,0xac352a)
 }
}

// Separate the chasen from the stationary room. Only its little bamboo
// bundle needs to move during the lift, turn, whisk and return.
function stirMatcha(g,stage,lit){
 const t=clock-retreat.tea;
 const moving=t>=0&&t<2.5;
 const pulse=step(.51,.68,t)*step(1.95,1.8,t);
 if(g.stage!==stage){
  const k=.195+.61*stage/48+(lit?.49:0);
  for(let i=0;i<g.tint.length;i++)g.tint[i]=graded(g.original[i],k,k*.94,k*.86);
  g.stage=stage
 }
 if(moving||!g.settled){
  const f=step(0,.61,t)*step(2.5,1.84,t),lift=sin(f*PI),a=f*(PI-.124)+pulse*.14*sin(t*24);
  const x=mix(.463,-.265,f)+.027*pulse*sin(t*22),y=.984+.122*f+.25*lift+.008*pulse*cos(t*22),z=mix(1.287,1.127,f);
  const c=cos(a),s=sin(a),cx=cos(lodge.yaw),sx=sin(lodge.yaw),v=g.local,d=g.vert;
  for(let i=0;i<v.length;i+=3){
   const u=v[i]-.463,h=v[i+1]-1.02,w=v[i+2]-1.31+z,l=x+c*u-s*h;
   d[i]=lodge.x+cx*l+sx*w;d[i+1]=lodge.y-1.42+y+s*u+c*h;d[i+2]=lodge.z-sx*l+cx*w
  }
  g.x=lodge.x;g.z=lodge.z;g.settled=!moving
 }
 meshes.push(g)
}
