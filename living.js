'use strict';
const ambient={on:false,fps:60,until:0,gain:1,angles:0,turn:0,weather:0,timer:null,enabled:true,next:0,offset:0};
const mixLevels={forestMix:.85,carsMix:.82,rainMix:.86,musicMix:.78};
const savedKey='elsewhere.quiet.08';
const optionIds=['localTime','wander','changing','encounters','keep','limitFps','sway','wiper','stops'];
let previousPlace=null,prefsReady=false;
function readPrefs(){
 let f;
 try{f=JSON.parse(localStorage.getItem(savedKey)||'null')}catch{}
 if(f&&f.rev===8){
  for(const id of optionIds)if(typeof f[id]==='boolean')$(id).checked=f[id];
  for(const key in mixLevels){if(Number.isFinite(f[key])){mixLevels[key]=clamp(f[key]);$(key).value=Math.round(mixLevels[key]*100)}}
  if([15,24,30,45,60].includes(f.pace)&&(f.smooth||f.pace!==24))$('pace').value=f.pace;
  if([0,5,15,30,60,120].includes(f.nap))$('nap').value=f.nap;
  setQuality(clamp(f.quality|0,0,2));storedVolume=clamp(f.volume||35,1,100);
  seat.sway=$('sway').checked;seat.wipers=$('wiper').checked;route.stops=$('stops').checked;
  if(Number.isFinite(f.line))drive.line=clamp(f.line|0,0,120);
  if(Number.isFinite(f.lake))drive.lake=clamp(f.lake|0,0,80);
  drive.lakeV=drive.lake/3.6;
  let reload=performance.getEntriesByType?.('navigation')[0]?.type==='reload'&&location.hash==='#'+f.place;
  if((!location.hash||reload)&&(['japan','aegean','line','alps'].includes(f.place)||f.place==='baikal'&&passValid('baikal'))){
   previousPlace=f;baikal=f.place==='baikal';endless=f.place==='line';japan=f.place==='japan';greek=f.place==='aegean';env.hour=defaultHour();
   if(endless&&Number.isInteger(f.seed))route.seed=f.seed
  }
  placeLabels();setRailSpeed(railLimit());refreshMode()
 }
 ambient.enabled=$('encounters').checked;
 prefsReady=true
}
function restorePlace(){
 const p=previousPlace;previousPlace=null;if(!p)return;
 if(Number.isFinite(p.hour))env.hour=clamp(p.hour,0,23.999);
 setWeather(clamp(p.sky|0,0,greek?5:6));setTimeMode(clamp(p.time|0,0,2));
 if(greek){vent.stage=clamp(p.lava|0,0,3);volcanoUI()}
 if(p.winter&&!greek)env.winter=$('keepSnow').checked=true;
 if(p.room){
  Object.assign(retreat,{hearth:!!p.fire,lamp:!!p.lamp,open:!!p.open});
  enterRoom();retreat.pan=angle(p.pan||0);retreat.tilt=clamp(p.tilt||0,-.76,.46);roomView(0)
 }
}
function rememberPrefs(){
 if(!prefsReady||travelling)return;
 try{
  if(!$('keep').checked){localStorage.removeItem(savedKey);return}
  let f={rev:8,smooth:1,place:tripKey(),room:inside(),pan:retreat.pan,tilt:retreat.tilt,open:retreat.open,lamp:retreat.lamp,fire:retreat.hearth,sky:env.weather,lava:vent.stage,seed:route.seed,quality,volume:storedVolume,pace:+$('pace').value,nap:+$('nap').value,time:modeTime,hour:env.hour,winter:env.winter,lake:drive.lake,line:drive.line,...mixLevels};
  for(let id of optionIds)f[id]=!!$(id).checked;
  localStorage.setItem(savedKey,JSON.stringify(f))
 }catch{$('ambientNote').textContent=tr('Браузер ограничил сохранение. Настройки действуют в этой вкладке.')}
}
function bindLiving(){
 $('launchLight').onclick=launchLight;
 $('shelterBtn').onclick=$('roomKey').onclick=enterRoom;
 for(let b of document.querySelectorAll('[data-do]'))b.onclick=()=>roomAction(b.dataset.do);
 $('startAmbient').onclick=startAmbient;
 $('encounters').onchange=()=>{ambient.enabled=$('encounters').checked;clearEvents()};
 $('keep').onchange=rememberPrefs;
 for(let key in mixLevels)$(key).oninput=()=>{mixLevels[key]=+$(key).value*.01;if(sound)ambience()};
 window.addEventListener('pagehide',rememberPrefs);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberPrefs();else if(ambient.on)checkSleep()});
 let delayed;
 const saveSoon=()=>{clearTimeout(delayed);delayed=setTimeout(rememberPrefs,850)};
 document.addEventListener('change',saveSoon);document.addEventListener('click',saveSoon);
 document.addEventListener('keyup',saveSoon);
 clearEvents()
}
function checkSleep(){
 if(!ambient.on||!ambient.until)return;
 let t=(ambient.until-Date.now())/1000;ambient.gain=clamp(t/22);
 if(t<=0){stopAmbient(true);setPause(true);notify(tr('Таймер сна · Пробел для продолжения'))}
 else if(document.hidden&&sound)ambience()
}
function startAmbient(){
 if(travelling)return;
 if(arriving)depart(true);
 panels();hideHover();if(motion.paused)setPause(false);
 const delay=+$('nap').value;
 Object.assign(ambient,{on:true,angles:clock,turn:clock+38,weather:clock+36,fps:+$('pace').value||60,
  until:delay?Date.now()+delay*60000:0,gain:1,offset:inside()?retreat.pan:0,tilt:inside()?retreat.tilt:0,base:!endless&&!inside()?{...cam}:null});
 if($('localTime').checked){if(service.night)endNightRun();setTimeMode(0)}
 if(!$('ui').classList.contains('gone'))hideUI();
 document.body.classList.add('screening');
 if(delay)ambient.timer=setInterval(checkSleep,1000);
 if(sound)ambience();
 rememberPrefs();resizeNextFrame();epoch=0;measured=0;slow=0
}
function stopAmbient(sleep=false){
 if(!ambient.on)return;
 ambient.on=false;clearInterval(ambient.timer);ambient.timer=null;ambient.gain=1;
 document.body.classList.remove('screening');
 if($('ui').classList.contains('gone'))hideUI();
 if(sound&&!sleep)ambience();
 resizeNextFrame();status();epoch=0;slow=0;measured=0
}
function livingStep(dt){
 const a=ambient;
 if(a.on){
  if($('localTime').checked){
   const date=new Date();env.hour=date.getHours()+date.getMinutes()/60+floor(date.getSeconds()/10)/360;hrsTarget=null
  }
  if(!service.night&&$('changing').checked&&clock>a.weather){
   let choices=baikal?[0,1,2,5,6]:greek?[0,1,2,3,4]:env.winter?[1,2,5,6]:[0,1,2,3,4,0,1];
   if(env.weather===4||env.weather===3)choices=[0,1];
   let options=choices.filter(x=>x!==env.weather);
   setWeather(options[floor(Math.random()*options.length)]);
   a.weather=clock+70+Math.random()*124
  }
  if($('wander').checked){
   if(clock>=a.turn){
    a.turn=clock+43+Math.random()*21;
    if(inside()){
     a.offset=[-.68,0,.62,0][a.next++%4];a.tilt=a.offset?-.152:-.083
    }else if(aboard()){exchangeSeat();panels()}
    else if(endless){idleYaw=(a.next++%3-1)*.92}
    else if(motion.mode==='free'){setMode('auto');autoT=0}
    else if(motion.mode==='follow')setMode('follow',baikal?({0:1,1:2,2:3,3:0})[motion.chosen]:(motion.chosen+1)%5)
   }
   if(inside()){
    const k=1-exp(-dt*.38);
    retreat.pan=abs(retreat.pan-a.offset)<.003?a.offset:mix(retreat.pan,a.offset,k);
    retreat.tilt=abs(retreat.tilt-a.tilt)<.003?a.tilt:mix(retreat.tilt,a.tilt,k);roomView(0)
   }
  }
 }
 if(inside())weatherGlass(dt);
 eventStep(dt)
}
function clearWindow(){
 retreat.beads=[];
 for(let i=0;i<122;i++)retreat.beads.push({x:grid[152+i*4],y:grid[153+i*4],r:.0009+.00235*grid[154+i*4],v:.0004+grid[155+i*4]*.0031})
}
function glassUV(e){
 if(!inside())return null;
 const u=(sceneX(e)*W/playWidth()-mid)/F,v=(hz-sceneY(e)*H/playHeight())/F;
 const z=cos(retreat.pan)-u*sin(retreat.pan);if(z<=.1)return null;
 const t=(paneZ()-.056)/z,x=(sin(retreat.pan)+u*cos(retreat.pan))*t,y=1.42+v*t;
 const b=sillHeight()+.032,top=sashTop();
 if(abs(x)>paneHalf()-.05||y<b||y>top)return null;
 return {x:x/((paneHalf()-.05)*2)+.5,y:(top-y)/(top-b)}
}
// A drop cannot cross a joint, or merge with one on the opposite sash.
// Bucket on horizontal position to avoid scanning every drop for every trail.
const rainBins=new Int16Array(66),rainNext=new Int16Array(122);
function weatherGlass(dt){
 const r=retreat;if(env.rain<.01||r.aperture===1&&!endless)return;
 const beads=r.beads,n=quality===0?68:122;
 rainBins.fill(-1);
 for(let i=0;i<n;i++){
  const p=beads[i];
  if(p.y>1){p.y=0;p.x=Math.random();p.r=.0009+.00225*Math.random();p.v=Math.random()**3*.017}
  p.y+=dt*(p.v+max(0,p.r-.00256)*65)*(1+sin(clock*3+i)*.41);
  const x=p.x+.048*sin(137*p.y+i)*dt*p.v;
  p.x=endless?clamp(x):p.x<.5?clamp(x,0,.49999):clamp(x,.5,1);
  const col=1+min(63,floor(p.x*64));rainNext[i]=rainBins[col];rainBins[col]=i
 }
 for(let i=0;i<n;i++){
  const p=beads[i];
  if(p.y>1||p.v<.005&&p.r<.0026)continue;
  const col=1+min(63,floor(p.x*64));
  for(let bin=col-1;bin<=col+1;bin++)for(let j=rainBins[bin];j!==-1;j=rainNext[j]){
   const q=beads[j];
   if(i===j||q.y>1||(!endless&&(p.x<.5)!==(q.x<.5)))continue;
   if(abs(p.x-q.x)<(q.r+p.r)*.88&&abs(p.y-q.y)<(q.r+p.r)*1.84){
    p.r=min(.0054,hypot(p.r,q.r));p.v=min(.26,.025+p.v+q.v);q.y=1.05
   }
  }
 }
}
// A rain bead belongs to one glass panel. Project its position after translation,
// and clip both the highlight and its trail to that panel's visible rectangle.
function glassLayer(){
 const r=retreat;if(env.rain<.01||abs(r.pan)>1.6||r.aperture>=1&&!endless||!r.mesh)return;
 const {w,h,b,shift,drop}=sashMotion(),z=paneZ()-.056,t=b+h;
 const c=cos(r.pan),s=sin(r.pan);
 function bound(u){
  const k=c-u*s;
  return k<=.001?(s<0?-w:w):clamp(z*(s+u*c)/k,-w,w)
 }
 const viewL=bound(-mid/F),viewR=bound(mid/F);
 if(viewR-viewL<.002)return;
 const xy=(x,y)=>roomPoint(x,y,z);
 const wet=rainVisibility(r.mesh,w,b,h,z);
 for(let side of endless?[0]:[-1,1]){
  const offset=side*shift,top=t-drop-(endless?.054:.037);
  const left=max(viewL,side===1?offset+.044:-w),right=min(viewR,side===-1?offset-.044:w),base=b+(endless?0:.036);
  if(right-left<.002||top<=base)continue;
  const a=xy(left,top),q=xy(right,top),m=xy(right,base),k=xy(left,base);
  if(min(a.d,q.d)<=.09)continue;
  pen.save();
  pen.beginPath();pen.moveTo(a.x,a.y);pen.lineTo(q.x,q.y);pen.lineTo(m.x,m.y);pen.lineTo(k.x,k.y);pen.closePath();pen.clip();
  {
   const n=quality===0?68:122;
   for(let i=0;i<n&&i<=env.rain*n;i++){
    let bead=r.beads[i];if(bead.y>1||side&&side*(bead.x-.5)<0)continue;
    let x=(bead.x-.5)*2*w+offset,y=t-h*bead.y-drop;
    if(x<left||x>right||y<base||y>top||!wet(x,y))continue;
    const pt=xy(x,y);if(pt.x<0||pt.x>W||pt.y<0||pt.y>H)continue;
    let radius=clamp(bead.r*2.7*F/pt.d,.81,5.5);
    pen.globalAlpha=.46;pen.lineWidth=radius*.51;
    for(let j=0;j<2;j++){
     pen.beginPath();pen.ellipse(pt.x,pt.y,radius,radius*(1.16+4*bead.v),0,j?3.3:.24,j?5.83:2.88);
     pen.strokeStyle=j?'#213541':'#d6f1ff';pen.stroke()
    }
    if(bead.v>.012||bead.r>.0027){
     const y1=min(top,y+h*min(.09,.016+bead.v*.36));
     if(!wet(x,y1))continue;
     const trail=xy(x,y1);pen.globalAlpha=.17;
     pen.beginPath();pen.moveTo(pt.x,pt.y);pen.lineTo(trail.x,trail.y);pen.stroke()
    }
   }
  }
  pen.restore()
 }
}
// The glass and the seat share one local coordinate system. Project only
// once per furniture layout, independent of the camera, keys and moving panels.
function rainVisibility(g,w,base,height,z){
 if(g.beadVisible)return g.beadVisible;
 const width=320,rows=192,mask=new Uint8Array(width*rows),v=g.source;
 const X=x=>(x/w+1)*width*.5,Y=y=>(y-base)*rows/height;
 for(let i=0;i<v.length;i+=9){
  const lo=min(v[i+2],v[i+5],v[i+8]),hi=max(v[i+2],v[i+5],v[i+8]);
  if(lo>=z||hi<.08)continue;
  const px=k=>X(v[i+k]*z/max(.01,v[i+k+2])),py=k=>Y(1.42+(v[i+k+1]-1.42)*z/max(.01,v[i+k+2]));
  const x0=px(0),x1=px(3),x2=px(6),y0=py(0),y1=py(3),y2=py(6);
  if(min(x0,x1,x2)>width||max(x0,x1,x2)<0)continue;
  const end=min(rows,Math.ceil(max(y0,y1,y2)));
  for(let row=max(0,floor(min(y0,y1,y2)));row<end;row++){
   const y=row+.5;let l=width,r=0;
   function edge(xa,ya,xb,yb){
    if((ya>y)===(yb>y))return;
    const x=xa+(xb-xa)*(y-ya)/(yb-ya);l=min(l,x);r=max(r,x)
   }
   edge(x0,y0,x1,y1);edge(x1,y1,x2,y2);edge(x2,y2,x0,y0);
   if(l<r)mask.fill(1,row*width+max(0,floor(l)-1),row*width+min(width,Math.ceil(r)+1))
  }
 }
 return g.beadVisible=(x,y)=>!mask[floor(Y(y))*width+floor(X(x))]
}
function roomAura(x,y,z,r,col,k){
 const p=roomPoint(x,y,z);if(p.d<=.07)return;
 let rad=min(W,r*F/p.d);if(p.x< -rad||p.x>W+rad||p.y< -rad||p.y>H+rad)return;
 let light=pen.createRadialGradient(p.x,p.y,0,p.x,p.y,rad);
 light.addColorStop(0,col);light.addColorStop(1,'rgba(250,142,38,0)');
 pen.globalAlpha=k;pen.fillStyle=light;pen.fillRect(p.x-rad,p.y-rad,2*rad,2*rad);pen.globalAlpha=1
}
function drawLiving(){
 const flash=clock-moments.flash;
 if(flash>=0&&flash<.76){
  glassWet=true;pen.fillStyle='#cee1ff';pen.globalAlpha=.185*exp(-flash*5.7);pen.fillRect(0,0,W,H);pen.globalAlpha=1
 }
 if(!inside())return;
 glassWet=true;
 glassLayer();
 const r=retreat;
 if(r.lamp){
  const flicker=greek?.044*sin(7.5*clock)+.023*sin(17.6*clock):0;
  roomAura(.74,greek?1.171:japan?1.086:1.344,japan?1.287:1.31,greek?.37:.45,'#fff2bb',.39+.16*dusk+flicker)
 }
 if(alpine()&&r.hearth&&r.pan<.12){
  for(let n=0;n<12;n++){
   let x=-1.85+sin(n*2.43)*.201,u=wrap(clock*(1.42+.54*grid[n])+n*.32);
   roomAura(x+u*.026*sin(clock*4+n),.47+.478*u,1.558,.078+.085*(1-u),u<.22?'#fff5b4':'#ff660c',.97*(1-u))
  }
  for(let i=0;i<9;i++){
   const x=-1.85+.04*(i-4),y=.548,h=.18+.115*sin(clock*5+i*19)+.071*sin(clock*9-i)+.154*(1-abs(i-4)/5);
   const a=roomPoint(x,.54,1.58),b=roomPoint(x+.05*cos(clock*6+i),y+h,1.58);
   if(a.d<.2||b.d<.2||a.x< -56||a.x>W+56)continue;
   const u=F*.041/a.d;
   const fill=pen.createLinearGradient(a.x,a.y,b.x,b.y);
   fill.addColorStop(0,'#ffec8c');fill.addColorStop(.51,'#ff9b20e0');fill.addColorStop(1,'#fb432748');
   pen.fillStyle=fill;pen.beginPath();pen.moveTo(a.x-u,a.y);
   pen.bezierCurveTo(a.x-2*u,a.y-3*u,b.x-u,b.y+3*u,b.x,b.y);
   pen.quadraticCurveTo(a.x+2*u,a.y-3*u,a.x+u,a.y);pen.fill()
  }
  roomAura(-1.85,.633,1.56,.628,'#ff8028',.392+.036*sin(clock*8))
 }
 if(clock-r.tea<110)for(let k=0;k<8;k++){
  const p=wrap(clock*.32+k*.16);
  roomAura(-.27+sin(7*p+clock)*.025,(japan?1.034:endless?1.116:1.068)+p*.255,japan?1.127:1.15,.022+p*.044,'#ffffff',.185*sin(p*PI)*step(110,84,clock-r.tea))
 }
 if(japan){
  const swing=(.028+.08*r.aperture)*sin(2.27*clock+.3*cos(4.5*clock));
  const p=roomPoint(.95,1.885,2.01),q=roomPoint(.95+swing,1.663,2.01);
  if(p.d>.37&&q.d>.37){
   pen.lineWidth=clamp(.042*F/p.d,2,40);pen.strokeStyle='#c63528';pen.beginPath();pen.moveTo(p.x,p.y);pen.lineTo(q.x,q.y);pen.stroke()
  }
 }
}

// Events use scene coordinates, including when the camera moves during a shower.
let moments={};clearEvents();
function clearEvents(){
 moments={next:clock+8+Math.random()*12,sky:null,splash:null,lastWet:-80,after:-80,
  flash:-60,thunder:-1,strike:clock+8,flock:clock+6,crackle:clock,drip:clock,
  chime:clock+4,station:null,pass:-1,previousRain:0};
}
function earEvent(id,x,z,volume=1){
 if(!sound||!+$('volume').value)return;
 const side=clamp(sin(atan2(x-cam.x,z-cam.z)-cam.yaw),-.94,.94);
 sound.event(id,side,volume)
}
function eventStep(dt){
 let m=moments,t=clock;
 if(m.previousRain>.31&&env.rain<=.31){m.after=t;m.arc=cam.yaw+(Math.random()-.5)*.8}
 m.previousRain=env.rain;
 if(ambient.enabled&&env.weather===4&&env.rain>.48&&t>m.strike){
  m.flash=t;m.strike=t+25+Math.random()*67;m.thunder=t+2.6+Math.random()*3.4;
  m.bearing=cam.yaw+(Math.random()-.5)*1.32
 }
 if(m.thunder>0&&t>=m.thunder){m.thunder=-1;earEvent(9,cam.x+sin(m.bearing)*900,cam.z+cos(m.bearing)*900)}
 if(inside()&&sound){
  if(t>m.crackle&&alpine()&&retreat.hearth){m.crackle=t+.39+Math.random()*1.7;sound.event(13,sin(-.88-retreat.pan)*.84)}
  if(t>m.chime&&japan&&retreat.aperture>.48){m.chime=t+9+Math.random()*33;sound.event(12,.81*sin(.46-retreat.pan))}
  if(t>m.drip&&env.rain>.07&&(!endless||route.dark<.1)){
   m.drip=t+.16+Math.random()*.43;const s=Math.random()-.5;
   sound.event(14,sin(s*1.35-retreat.pan),env.rain)
  }
 }
 if(!ambient.enabled)return;
 if(t>m.flock){
  m.flock=t+10+Math.random()*30;
  if(daylight>.7&&env.rain<.08&&!endless)earEvent(3,cam.x+sin(t)*34,cam.z+cos(t)*34,.38)
 }
 if(endless){
  if(landmark(route.index)===3&&m.station!==route.index&&route.s-route.base>1){
   m.station=route.index;m.pass=t;m.meet=regional(route.index,164)>.38||route.index===3
  }
  return
 }
 if(t<m.next)return;
 m.next=t+14+Math.random()*35;
 if(dusk>.44&&env.rain<.2&&env.flakes<.1){
  const show=Math.random();
  m.sky={time:t,az:cam.yaw+(Math.random()-.5)*.69,burst:show<.13,count:show>.84?7:1};return
 }
 if(baikal)return;
 for(let n=0;n<10;n++){
  const a=cam.yaw+(Math.random()-.5)*1.04,d=max(38,cam.y*2.85)+Math.random()*130;
  const x=cam.x+sin(a)*d,z=cam.z+cos(a)*d;
  if(terrain(x,z)<-3&&terrain(x+4,z+1)<-2){m.splash={x,z,time:t};break}
 }
}
function mote(x,y,z,rad,col,alpha,small=0,maxRadius=86){
 if(nDrops>=drops.length||alpha<.004)return;
 const p=project(x,y,z);if(p.d<.9)return;
 const r=clamp(rad*F/p.d,small,maxRadius);
 if(p.x< -r||p.x>W+r||p.y< -r||p.y>H+r)return;
 drops[nDrops++]=p.x;drops[nDrops++]=p.y;drops[nDrops++]=1/p.d;drops[nDrops++]=r;
 drops[nDrops++]=col>>16;drops[nDrops++]=col&65535;drops[nDrops++]=alpha;drops[nDrops++]=2
}
function localAir(){
 let m=moments,t=clock;
 const age=t-m.flash;
 if(age>=0&&age<.6){
  const k=exp(-age*7),az=m.bearing;
  for(let n=0;n<14;n++){
   const point=i=>{
    const a=az+(grid[355+i]-.5)*.064-i*.005;
    return project(cam.x+sin(a)*850,cam.y+423-23*i,cam.z+cos(a)*850)
   };
   const a=point(n),b=point(n+1);if(a.d<48||b.d<48)continue;
   if(nDrops<=drops.length-8){
    drops.set([a.x,a.y,1/a.d,1.14,b.x-a.x,b.y-a.y,k,1],nDrops);nDrops+=8
   }
   if(n%3===0)mote(cam.x+sin(az)*860,cam.y+420-24*n,cam.z+cos(az)*860,158,0xc0e7ff,k*.41,0,124)
  }
 }
 const wetAge=t-m.after;
 if(ambient.enabled&&wetAge>0&&wetAge<54&&daylight>.55&&env.rain<.25&&env.flakes<.1&&env.mist<.26){
  const strength=step(0,5,wetAge)*step(54,29,wetAge)*(.98-env.rain)*daylight;
  const colors=[0xc182ff,0x68bbff,0x80e98c,0xffdb71,0xff7454];
  for(let i=0;i<5;i++){
   const r=.393+.0076*i;
   for(let j=0;j<=96;j++){
    const u=j*PI/96,a=m.arc+r*cos(u),h=r*sin(u)-.042;
    if(h<.08)continue;
    mote(cam.x+sin(a)*1200,cam.y+h*1200,cam.z+cos(a)*1200,25,colors[i],.22*strength*step(.08,.27,h),0,29)
   }
  }
 }
 const morning=step(4.5,6.45,env.hour)*step(9.4,6.75,env.hour)*(1-env.rain);
 if((morning>.01||env.mist>.13)&&!endless){
  let strength=max(morning,env.mist);
  for(let i=0;i<32;i++){
   let x=grid[i+314]*681-344+32*sin(t*.022+i*.28),z=grid[i+111]*522-243;
   mote(x,6+grid[i+546]*7,z,32+19*grid[i+18],0xe9efed,strength*.205*(.42+.58*daylight),0,quality===0?43:91)
  }
 }
 if(!ambient.enabled||endless)return;
 if(!greek&&!baikal&&env.rain<.3&&env.flakes<.05&&(dusk>.085||env.hour>17.9)){
  const h=japan?17:68;
  for(let j=0;j<68;j++){
   let i=1234+j*5,k=grid[i+3];
   const x=(grid[i]-.5)*117+2.15*sin(t*.63+j),z=(japan?-313:-581)+grid[i+1]*72+1.97*cos(t*.27+j),
    y=h+1+6*grid[i+2]+sin(t*.72+j)*1.37,p=step(.16,.97,sin(t*(1.9+k)+j*5));
   if(p<.02)continue;
   mote(x,y,z,.32,0xc5f558,p*.46,3,14);mote(x,y,z,.091,0xf6ffad,p,1.3,4)
  }
 }
 if(alpine()&&lodge&&retreat.hearth&&!inside()){
  const [x,z]=atLodge(-1.85,1.78);
  for(let j=0;j<10;j++){
   const age=wrap(j*.1+t*.162);
   mote(x+age*age*2.35+.083*sin(8*age+t),lodge.y+3.81+age*3.92,z+age*.71,.196+age*.761,0xd1c9bd,.214*(1-age)*(.48+.52*daylight),0,56)
  }
 }
 if(!baikal&&alpine()&&env.rain<.26)for(let k=0;k<min(houses.length,40);k+=5){
  const [x,z,y]=houses[k];
  if(x===lodge.x&&z===lodge.z)continue;
  for(let j=0;j<6;j++){
   const age=wrap(j/6+t*.091+k*.73);
   mote(x+age*7,y-3+age*21,z+age*3,3+6*age,0xc8c1b9,.244*(1-age)*(.49+.51*daylight))
  }
 }
 const sky=m.sky;
 if(sky&&dusk>.35){
  let age=t-sky.time;
  if(sky.burst&&age<5){
   for(let j=0;j<3;j++){
    const u=(age-j*.95)*.45;if(u<0||u>1)continue;
    const a=sky.az+(j-1)*.164;
    for(let k=0;k<39;k++){
     const phase=k*2.4,r=(1-exp(-u*4.4))*(22+grid[419+k]*32);
     mote(cam.x+sin(a)*595+cos(phase)*r,cam.y+125+sin(phase)*r-42*u*u,cam.z+cos(a)*595,2.1,[0xffcd6b,0xff8573,0x93f1ff][j],.92*step(1,.35,u),1.6,6)
    }
   }
  }else if(!sky.burst&&age<sky.count*1.6+1){
   for(let j=0;j<sky.count;j++){
    const a=sky.az+sin(j*3.47)*.33;
    for(let k=0;k<22;k++){
     let u=(age-j*1.57)*1.41-k*.0096;
     if(u<0||u>=1)continue;
     mote(cam.x+sin(a+u*.285)*890,cam.y+333-u*148+44*cos(j*2.8),cam.z+cos(a+u*.285)*890,3.54,0xfff7dc,step(0,.14,u)*step(1,.58,u)*(1-k/22),1.6,7)
    }
   }
  }
 }
}
// A station loop on the side opposite the main platform, with a waiting local train.
function siding(i){
 const s=(i+.5)*span,x=lineX(s),z=s-route.base,a=atan2(1,lineX(s+.5)-lineX(s-.5));
 group(x,z,159);origin(x,z,a);
 for(let j=-15;j<15;j++){
  const off=t=>-6.55*step(148,99,abs(t));
  let u=j*10,v=u+10,l=off(u),r=off(v);
  for(let [b,w,h,c] of [[0,2.22,21.103,0x655b55],[-.91,.083,21.596,0xdedbc9],[.91,.083,21.596,0xdedbc9]]){
   quad([u,h,l+b-w],[u,h,l+b+w],[v,h,r+b+w],[v,h,r+b-w],hex(c))
  }
  if(j%2===0&&abs(j)<11)rod(u,20.86,l,8,.207,4.23,0x62554d)
 }
 origin()
}
function animals(){
 if(!ambient.enabled||!endless||env.rain>.57)return;
 for(let i=route.index;i<=route.index+1;i++){
  const kind=landmark(i);
  if(![0,4,5,8,13].includes(kind)||regional(i,711)<.28)continue;
  const fox=regional(i,725)<.44,scale=fox?.61:1;
  let u=(i+.48)*span+11*sin(clock*.11+i),x=lineX(u)-(kind===4?10:17),z=u-route.base;
  if(abs(z-cam.z)>160)continue;
  let h=lineGround(x,u);
  group(x,z,5);origin(x,z,PI*.48+PI*(cos(clock*.11+i)<0),h);
  const c=fox?0xd4672f:0x9a613d;
  const part=(x,y,z,w,h,d,m=c)=>rod(x*scale,y*scale,z*scale,w*scale,h*scale,d*scale,m);
  const joint=(a,b,r,col=c)=>beam(a.map(v=>v*scale),b.map(v=>v*scale),r*scale,col);
  part(0,.73,0,1.24,.47,.44);part(.69,1.12,0,.32,fox?.21:.44,.29);
  joint([.3,.99,0],[.7,1.48,0],.14);part(.919,1.28,0,.3,.162,.22);
  part(1.08,1.33,0,.07,.07,.14,0x292527);
  for(let side of [-1,1]){
   part(.59,1.49,side*.112,.114,.219,.08);
   if(!fox)joint([.63,1.6,.12*side],[.55,1.99,.29*side],.024,0x5c4331);
   for(let k of [-1,1])joint([k*.46,.84,side*.14],[k*.46+.198*sin(clock*4.6+k*side*1.57),0,side*.14],.053,0x684433)
  }
  joint([-.56,1,0],[fox?-1.42:-.74,.679,0],fox?.135:.061,fox?c:0xedcc9a);
  if(fox)joint([-1.42,.679,0],[-1.59,.623,0],.103,0xffebcc);
  origin()
 }
}
function incidents(){
 if(!ambient.enabled||baikal)return;
 if(endless){
  animals();
  let i=route.index,m=moments;
  if(m.station!==i||!m.meet||landmark(i)!==3)return;
  const s=(i+.5)*span,x=lineX(s),z=s-route.base,a=atan2(1,lineX(s+.5)-lineX(s-.5));
  const move=69-139*step(3,19,clock-m.pass);
  group(x,z,120);origin(x,z,a);
  for(let k=-1;k<=1;k++){
   let u=move+k*16;
   rod(u,21.68,-6.55,15.77,1.83,3.56,0x205d70);rod(u,23.51,-6.55,15.72,2.03,3.55,0xe9d9b8);
   rod(u,25.54,-6.55,15.72,.4,3.56,0x494447);
   for(let j=-3;j<=3;j++)box(u+j*2.08,23.96,-6.55,1.65,1.11,3.59,hex(0x334a54),1);
   if(k===-1)for(let side of [-1,1]){
    box(u-7.871,22.94,-6.55+side*1.03,.12,.325,.28,hex(0xffcd87),16);
    box(u-7.871,23.995,-6.55+side*.74,.105,1.04,1.375,hex(0x263e48))
   }
  }
  origin();return
 }
 const e=moments.splash;if(!e)return;
 const u=(clock-e.time)*.73;
 if(u>1){ripples.push({x:e.x+4,z:e.z+1,time:clock,scale:1.04});earEvent(6,e.x,e.z,.72);moments.splash=null;return}
 const x=e.x+4*u,z=e.z+u,y=sin(u*PI)*2.1;
 group(x,z,5);origin(x,z,.24,y);rod(0,0,0,1.27,.334,.326,0x58767a);rod(0,0,0,.91,.136,.368,0xccd7c3);
 face([-.5,.14,0],[-1,.534,0],[-1,-.162,0],hex(0x395458));origin()
}
