'use strict';
const $=id=>document.getElementById(id);
const art={
 album:'<rect x="3" y="5" width="18" height="15" rx="2"/><path d="M7 5v15m3-4 3-4 2.5 2.5 1-1L19 16M14 9h.1M6 2h12"/>',
 home08:'<path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-8h4v8M17 7V3h2v6"/>',
 tune10:'<path d="M9 17V5l12-3v13M9 9l12-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="18" cy="15" rx="3" ry="2.5"/>',
 chawan10:'<path d="M3 10h18c-.3 5.2-3.1 9-9 9s-8.7-3.8-9-9Zm5 10 8 0M9 7c2-2-2-2 0-5m5 5c2-2-2-2 0-5"/>',
 tea08:'<path d="M3 9h14v4a7 7 0 0 1-14 0ZM17 10h2a3 3 0 0 1-3 6M2 21h18M8 6c2-2-2-2 0-4m5 4c2-2-2-2 0-4"/>',
 ambient08:'<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10ZM18 2v6m-3-3h6"/>',
 bulb08:'<path d="M8 3h8l4 10H4ZM12 13v8M8 21h8M17 14v4"/>',
 window08:'<path d="M3 3h18v18H3zM12 3v18M3 10h18"/>',
 radio08:'<rect x="2" y="7" width="20" height="14" rx="3"/><circle cx="9" cy="14" r="4"/><path d="m6 7 13-5m-4 10h4m-4 4h3"/>',
 torii:'<path d="M2 4Q12 6 22 4M3 6q9 2 18 0M4 10h16M8 7l-1 14m9-14 1 14M12 7v3M5.5 21h3m7 0h3"/>',
 vista:'<rect x="2.5" y="4.3" width="19" height="15.4" rx="3"/><path d="m3 17 5.5-6 4 4 3.5-3.5 5.2 5.4M16 8.5h.02" />',
 volcano:'<path d="m2 20 7-11 3 2 3-2 7 11H2Zm10-9-1 4 3 2-1 3M5 5l2 2m10 0 2-2m-7 1V2"/>' ,
 seat:'<path d="M5 4a2 2 0 0 1 4-.5l1 7a2 2 0 0 0 2 1.5h6a2 2 0 0 1 0 4H9a3 3 0 0 1-3-2.5L5 4ZM10 16l-2 5m9-5 2 5M4 21h17"/>',
 photo:'<path d="M3 6h4l2-3h6l2 3h4q1 0 1 2v10q0 2-2 2H4q-2 0-2-2V8q0-2 1-2Z"/><circle cx="12" cy="12.8" r="4.3"/>',
 up:'<path d="m6 15 6-6 6 6" stroke-width="2"/>',
 mount:'<path d="M1 20 9 5l3 5 4-7 7 17ZM7 10l2 2 2-2m2-1 3 2 3-2"/>',
 ruins:'<path d="m2 8 10-5 10 5zm1 11h18M2 22h20M5 10v7m5-7v7m4-7v7m5-7v7"/>',
 hand:'<path d="M9 12V4a1.7 1.7 0 1 1 3.4 0v7m0-3.1a1.65 1.65 0 1 1 3.3 0v3.7m0-2.6a1.6 1.6 0 0 1 3.2 0v3m0-1.6a1.55 1.55 0 1 1 3.1 0v3.8q-.1 7-7.5 7.5-4 0-7.3-3.9L3 13q-1-3.2 2.2-2.5L9 14z"/>',
 bell:'<path d="M5 10a7 7 0 0 1 14 0q0 5 2 7H3q2-2 2-7m4 10q3 4 6 0M12 1v2"/>',
 winter:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m0 16-3-3-3 3M4 10l4-1-1-4m13 9-4 1 1 4M7 19l1-4-4-1m13-9-1 4 4 1"/>',
 flurry:'<path d="M7 14c-6 0-6-8 0-8 2-6 11-5 11 1 6 0 5 7 0 7ZM6 17h.1m3 4h.1m3-4h.1m3 4h.1m3-4h.1" stroke-width="2"/>',
 logo:'<path d="M1 27 15 9l5.5 7M10 28 28 4l18 23-10-4-7-8-4 5-4-2M3 30c12 5 27-4 42 0"/><path d="m22 12 3 1 3-3 6 6M16 28l7-1 6-5 5 5M6 22l6-3 3-4"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/>',
 mute:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5"/>',
 volume:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 keyboard:'<rect x="1.5" y="5" width="21" height="14" rx="3"/><path d="M5 9h.4m3 0h.4m3 0h.4m3 0h.4m3 0h.4M5 12h.4m3 0h.4m3 0h.4m3 0h.4m3 0h.4M8 15h8"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 shrink:'<path d="M9 4v5H4m16 0h-5V4m-6 16v-5H4m11 5v-5h5"/>',
 settings:'<circle cx="12" cy="12" r="3.15"/><path d="M9.8 2h4.4l.5 2.5 2.2 1.3 2.5-.7 2.1 3.8-1.9 1.8v2.6l1.9 1.8-2.1 3.8-2.5-.7-2.2 1.3-.5 2.5H9.8l-.5-2.5-2.2-1.3-2.5.7-2.1-3.8 1.9-1.8v-2.6L2.5 9l2.1-3.8 2.5.7 2.2-1.3z"/>',
 pilot:'<path d="M12 12C8 6.5 7 6.5 5.5 6.5a5 5 0 1 0 0 10C10 16.5 14 6.5 18.5 6.5a5 5 0 1 1 0 10c-1.7 0-3-.75-4.1-2.1" stroke-width="2"/>',
 flight:'<path d="M20.5 3.5 14 21l-3.45-7.55L3 10z"/>',
 focus:'<circle cx="12" cy="12" r="5"/><path d="M4 9V5.75A1.75 1.75 0 0 1 5.75 4H9m6 0h3a2 2 0 0 1 2 2v3M4 15v3a2 2 0 0 0 2 2h3m6 0h3a2 2 0 0 0 2-2v-3"/>',
 pause:'<path d="M8.5 5.5v13m7-13v13" stroke-width="3"/>',
 play:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
 mouse:'<rect x="5.5" y="2" width="13" height="20" rx="6.5"/><path d="M12 6v4"/>',
 sunset:'<path d="M2 17h20M6 21h12m-12-5a6 6 0 0 1 12 0M3 8l2 2m14 0 2-2M12 2v5M9 4l3 3 3-3"/>',
 dawn:'<path d="M2 17h20M6 21h12m-12-5a6 6 0 0 1 12 0M3 8l2 2m14 0 2-2M12 2v5M9 5l3-3 3 3"/>',
 moon:'<path d="M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
 sun:'<circle cx="12" cy="12" r="4.65"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 cloud:'<path d="M7 18c-6 0-6-9 0-9 1-7 12-6 12 1 5 1 4 8-1 8Z"/>',
 fog:'<path d="M5 6h12M2 10h13m4 0h3M4 14h17M2 18h6m4 0h7"/>',
 rain:'<path d="M7 14c-6 0-6-8 0-8 2-6 11-5 11 1 6 0 5 7 0 7ZM7 17l-2 4m8-4-2 4m8-4-2 4"/>',
 front:'<path d="M4 14a5 5 0 0 1 5-8c3-5 10-2 9 3 6 0 5 7 0 7h-5M9 12l-4 9m9-14-4 9"/><path d="M12 20h8"/>',
 train:'<rect x="5" y="2" width="14" height="16" rx="4"/><path d="M5 10h14m-7-7v7m-4 4h.3m7.4 0h.3M8 18l-3 4m11-4 3 4M7 21h10"/>',
 boat:'<path d="M6 10V6h12v4M12 6V3m-7 15-3-6 10-3 10 3-3 6m-7-9v8M3 21l4-1 5 1 5-1 4 1"/>',
 sail:'<path d="M11 3L4 14h7zM14 6l6 8h-6zM2 17h20l-4 4H6z"/>',
 balloon:'<path d="M9 17C-8-2 32-2 15 17ZM10 20v2h4v-2M11 17c-6-17 8-17 2 0"/>',
 bird:'<path d="M2 8q6-1 10 6 3-8 10-8-7 3-10 11Q7 11 2 8Z"/>',
 home:'<path d="M3 9a9 9 0 1 1 1 8M3 3v6h6"/>',
 eye:'<path d="M3 3l18 18M10 6Q17 4 22 12l-3 4M6 7l-4 5q6 9 15 5M9 10a3 3 0 0 0 5 5"/>',
 save:'<path d="M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M12 3v12m-5-5 5 5 5-5"/>',
 sled:'<path d="M2 19h15q5 0 5-4M3 5l3 9h12l-2-5H5m3 5v5m7-5v5"/>',
 lens:'<circle cx="12" cy="8" r="5.6"/><circle cx="8" cy="15" r="5.6"/><circle cx="16" cy="15" r="5.6"/>',
 dome:'<path d="M2 18V11a10 9 0 0 1 20 0v7ZM2 12h20M6 4l3 8v6m9-14-3 8v6M4 21h16"/>',
 close:'<path d="M5 5l14 14m0-14L5 19"/>'
};
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 '+(k==='logo'?'47 36':'24 24')+'">'+art[k]+'</svg>';
const skyWords=()=>([tr('Ясно'),tr('Облачно'),tr('Туман'),tr('Дождь'),tr('Фронт'),tr('Снег'),tr('Снегопад')]);
const skies=skyWords(),skyIcons=['sun','cloud','fog','rain','front','winter','flurry'];
const scene=$('scene'),keys=new Set();
let quality=1,cap=30,res=1,frameRate=0,sound=null,storedVolume=35,toastTimer,autoT=0,modeTime=0;
let idleYaw=0,idlePitch=0,zoom=1,blend=0,drag=null,lastMove=0,hrsTarget=null,selected=-1,ready=false,needsDraw=true;
let vX=0,vY=0,vZ=0,epoch=0,hideTimer=0,seenHint=false;
let trackFromHere=false;
Object.assign(env,{front:0,drift:true,bearing:0,direction:1});
function notify(t){
 $('hudMessage').textContent=t;$('hudMessage').style.opacity=1;
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('hudMessage').style.opacity=0,2000)
}
function tip(id,s){
 const b=$(id);b.dataset.tip=s;b.setAttribute('aria-label',s)
}
function changeIcon(id,key){
 const b=$(id);if(b.dataset.sprite!==key){b.querySelector('svg').outerHTML=icon(key);b.dataset.sprite=key}
}
function selectButton(b,v){
 b.classList.toggle('on',v);b.setAttribute('aria-pressed',String(v))
}
function panels(id){
 const show=id&&!$(id).classList.contains('show');
 document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('show',!!show&&p.id===id));
 document.querySelectorAll('[data-panel]').forEach(p=>p.setAttribute('aria-expanded',String(!!show&&p.dataset.panel===id)));
 if(show)hideHover();
 if(show&&['boarding','lenses','places'].includes(id))expressLabels();
 if(show&&id==='boarding')$('boarding').scrollTop=0;
 if(show&&id==='albumPanel'){
  selectedCard=null;albumTab=activeCard?cardSites.indexOf(activeCard.map):baikal?4:cardSites.indexOf(tripKey());renderAlbum();$('albumPanel').scrollTop=0
 }
}
function hideHover(){$('hover').style.opacity=0;scene.classList.remove('linked');selected=-1}
function hideUI(){
 panels();hideHover();
 let off=$('ui').classList.toggle('gone');
 $('ui').inert=off;
 if(off)notify(tr('Вернуть интерфейс — H или двойной щелчок'))
}
function refreshMode(){
 roomLabels();expressLabels();
 $('spotTrainText').textContent=trackFromHere?tr('Отпустить камеру · C'):tr('Следить с места · C');
 selectButton($('spotTrain'),trackFromHere);
 for(let k of ['auto','free','follow','ride'])selectButton($(k),motion.mode===k);
 Array.from($('subjectItems').children).forEach((b,i)=>selectButton(b,motion.mode==='follow'&&motion.chosen===i));
 let b=$('hint');
 if(endless)$('outside').innerHTML=icon('focus')+(aboard()?tr('Вид снаружи · Esc'):tr('Вернуться в кабину · 6'));
 $('rideTools').hidden=!aboard();
 $('cabSpeedBlock').hidden=!inCab();
 $('rideLabel').textContent=aboard()?tr('В пути'):tr('Сесть');
 Array.from($('rideItems').children).forEach((el,i)=>selectButton(el,aboard(i)&&!isDome()));
 if(aboard()){
  selectButton($('optics'),seat.scope);
  $('exchange').hidden=!movableSeat();$('exchange').innerHTML=icon('seat')+exchangeName()+' · N';
  $('wipeLabel').hidden=$('wipeOnce').hidden=!inCab()||seat.other||isDome();
  $('radio').hidden=!inCab();$('radio').innerHTML=icon('volume')+(seat.radio?tr('Выключить'):tr('Включить'))+tr(' радио · L');
  selectButton($('radio'),seat.radio);
  $('signal').innerHTML=icon('volume')+(inCab()?tr('Гудок · удерживай V'):tr('Гудок · V'));
 $('signal').hidden=!(inCab()||aboard(1));
  $('aboardAction').innerHTML=icon('hand')+actionLabel(motion.chosen)+' · X';
  const prompt=isDome()?words('N — пересесть · X — свет · B — места','N · move seat · X · lights · B · seats'):baikal&&aboard(0)?words('N — пересесть · X — темп · Z — бинокль','N · move seat · X · pace · Z · binoculars'):inCab()?(seat.other?tr('L — радио · X — свет · N — в кабину'):tr('Зажми V — гудок · X — свет · N — к окну')):tr('Z — бинокль · N — пересесть · X — действие');
  b.innerHTML=icon('mouse')+tr('<span>Тяни мышью · ')+prompt+(endless?tr(' · Esc — снаружи'):tr(' · Esc — выйти'))+'</span>';b.style.opacity=1;
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(aboard())b.style.opacity=0},7700)
 }else if(motion.mode==='follow'){
  b.innerHTML=icon(subjects[motion.chosen].icon)+'<span>'+subjects[motion.chosen].name+' &nbsp; · &nbsp; X — '+actionLabel(motion.chosen).toLowerCase()+'</span>';b.style.opacity=1;
 }else if(motion.mode==='free'){
  b.innerHTML=trackFromHere?icon('train')+tr('<span>Поезд · − / + скорость &nbsp; C · Свободный обзор</span>'):icon('flight')+tr('<span>WASD · Полёт &nbsp; E / Q · Высота &nbsp; Мышь · Обзор</span>');b.style.opacity=1;
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(motion.mode==='free')b.style.opacity=0},4700)
 }else{
  b.innerHTML=baikal?icon('sled')+words('6 — сесть в сани · 1 — следовать за упряжкой','6 · ride the sled · 1 · follow the team'):icon('mouse')+tr('<span>Щёлкни по объекту или воде · G — карты · X — действия</span>');
  b.style.opacity=seenHint?0:1;
 }
}
function setMode(mode,n=0){
 if(baikal&&(n===4||n===1&&mode==='ride'))return;
 if(endless&&(n!==0||!['ride','follow','room'].includes(mode)))return;
 if(isDome()&&mode!=='ride')endNightRun();
 trackFromHere=false;
 if(mode!==motion.mode){document.body.classList.toggle('inside',mode==='room');needsDraw=true;cachedTag=null}
 releaseSignal();
 if(seat.radio&&(mode!=='ride'||n!==0||greek||inside())){seat.radio=false;if(sound)sound.tune(false)}
 if(aboard()&&mode!=='ride'){seat.scope=false;cam.y+=aboard(2)?43:8;transition=null;motion.leg=null}
 if(mode==='auto'&&motion.mode==='free')motion.leg=null;
 if(mode!==motion.mode||n!==motion.chosen){
  clearTimeout(hideTimer);seenHint=true;
  if(mode==='auto')autoT=26;
  idleYaw=idlePitch=0;zoom=1;blend=0;
 }
 vX=vY=vZ=0;motion.mode=mode;motion.chosen=n;
 panels();refreshMode();hideHover();if(motion.paused)setPause(false)
}
function watchTrain(){
 if(endless||greek||baikal||inside())return;
 const lock=!trackFromHere;
 setMode('free');
 if(lock){
  trackFromHere=true;
  refreshMode()
 }
 needsDraw=true
}
function setPause(v){
 if(v)releaseSignal();
 motion.paused=v;epoch=0;measured=0;countFrames=0;totalCost=0;
 changeIcon('pause',v?'play':'pause');tip('pause',(v?tr('Продолжить'):tr('Пауза'))+tr(' · Пробел'));
 if(sound)ambience();needsDraw=true
}
function reset(){
 endPanorama();sealPool.dive=-90;auroraOn=false;skyBefore=null;Object.assign(team,{u:0,stride:0,pace:1,fast:false});
 setMode(endless?'ride':'auto');autoT=0;
 if(endless){newLine();if(!travelling){mountLine();animateObjects();board(0)}}
 Object.assign(cam,homeView());motion.leg=null;blend=0;transition=null;
 Object.assign(actions,{train:false,lanterns:false,boost:false,spread:false,sail:true,red:true,rise:0,wing:0,rig:1,rigRed:1,lastBell:-30});ripples.length=0;env.tide=0;env.low=false;actionTimes.fill(-5);refreshActions();
 if(japan){haru.breath=-50;haru.launches.length=0}
 if(greek){vent.stage=2;vent.rain=$('volcanicRain').checked=false}
 railT=-.026;clock=flight=drive.travel=0;clearEvents();retreat.tea=-240;drive.lakeV=drive.lake/3.6;lastWipe.fill(-100);seat.signal=-20;seat.ice=seat.light=seat.swipe=0;seat.swiping=false;
 setTimeMode(0);env.hour=defaultHour();hrsTarget=null;
 env.winter=$('keepSnow').checked=false;setWeather(0);env.snow=env.flakes=env.rain=env.cloud=env.mist=env.wet=0;
 if(baikal)env.snow=1;
 idleYaw=idlePitch=0;zoom=1;setSpeed(1);notify($('name').textContent);needsDraw=true
}
function setTimeMode(n){
 if(service.night){service.night=null;expressLabels()}
 modeTime=n;Array.from($('timeMode').children).forEach((b,i)=>selectButton(b,n===i));
 $('timeInfo').textContent=[tr('Освещение сохраняется во время полёта.'),tr('Сутки проходят за 24 минуты.'),tr('В свободном полёте двигайся к солнцу, чтобы замедлить закат. Лети быстрее, чтобы вернуться к дневному свету.')][n];
 needsDraw=true
}
function setWeather(n){
 if(service.night&&n){service.night=null;expressLabels()}
 if(baikal&&[3,4].includes(n))n=5;
 if(greek)n=min(5,n);
 env.weather=n;
 $('eruption').hidden=!(greek&&n===5);
 if(greek&&n===5)volcanoUI();
 if(n===4){env.front=cam.x*cos(env.bearing)+cam.z*sin(env.bearing);env.direction=1}
 $('frontTools').hidden=n!==4;Array.from($('weatherItems').children).forEach((b,i)=>selectButton(b,i===n));
 $('skyLabel').textContent=greek&&n===5?tr('Вулкан'):skies[n];changeIcon('sky',greek&&n===5?'volcano':skyIcons[n]);
 needsDraw=true;if(motion.paused)setPause(false)
}
function setSpeed(val,fromUser=false){
 motion.rate=clamp(Math.round(val*20)/20,.25,2.5);
 $('speed').value=motion.rate;$('speedValue').textContent=motion.rate+'×';
 if(fromUser&&motion.paused)setPause(false);
 // The free-flight rate controls all moving vehicles. A separate train
 // adjustment anchors the next scale change without compounding rounding.
 if(!endless&&!greek&&!baikal){
  if(fromUser)setRailSpeed(drive.base?max(1,drive.base*motion.rate):0,false,true);
  else drive.base=drive.lake/motion.rate
 }
}
let resizePending=false;
function resizeNextFrame(){resizePending=needsDraw=true}
function size(){
 resizePending=false;
 const pixels=hardware?[690000,1280000,2000000]:[320000,796000,1320000];
 const normal=(hardware?[24,60,60]:[18,30,36])[quality];
 cap=min($('limitFps').checked?30:60,ambient.on&&quality!==0?ambient.fps:normal);
 resizeBuffer(min(pixels[quality],ambient.on&&quality!==2?(hardware?1080000:640000):Infinity)*res);needsDraw=true;
}
function setQuality(q){
 quality=q;res=1;
 Array.from($('quality').children).forEach((b,i)=>selectButton(b,i===q));
 if(ready)resizeNextFrame()
}
function stamp(t){
 let m=floor((t*60+.0001)%1440);return String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
const ticks=[];
function status(){
 railReadout();
 if(endless)lineStatus();
 let v=stamp(env.hour);if($('timeValue').textContent!==v){
  $('digits').textContent=$('timeValue').textContent=v;$('timeRange').value=floor(env.hour*60);
  changeIcon('moment',env.hour<5.2||env.hour>20.2?'moon':env.hour<8?'dawn':env.hour<16?'sun':'sunset')
 }
 let heading=cam.yaw*180/PI;
 for(let i=0;i<ticks.length;i++){
  const t=ticks[i],d=floor(heading/5)-10+i;
  const x=105+(d*5-heading)*2.1;
  let major=(d%9===0),txt=major?[tr('С'),tr('СВ'),tr('В'),tr('ЮВ'),tr('Ю'),tr('ЮЗ'),tr('З'),tr('СЗ')][((d/9%8)+8)%8]:'';
  t.line.style.left=x+'px';t.line.className=major?'major':'';
  t.label.style.left=x+'px';if(t.label.textContent!==txt)t.label.textContent=txt;
 }
 if(env.weather===4){
  $('front').value=env.front;$('frontValue').textContent=Math.round(env.front)+tr(' м');$('windValue').textContent=Math.round(env.bearing*180/PI)+'°'
 }
 if($('settings').classList.contains('show')){
  $('stats').textContent=(hardware?'WebGL 2':tr('Программная графика'))+' · '+W+' × '+H+' · '+(motion.paused?tr('пауза'):frameRate+tr(' к/с'))
 }
}

function bind(){
 chooseSubjects();
 document.querySelectorAll('i[data-i]').forEach(n=>n.outerHTML=icon(n.dataset.i));
 document.querySelectorAll('[data-tip]').forEach(b=>b.setAttribute('aria-label',b.dataset.tip));
 document.querySelectorAll('.panel').forEach(p=>{
  const b=document.createElement('button');b.setAttribute('aria-label',tr('Закрыть'));b.className='close';b.innerHTML=icon('close');b.onclick=()=>panels();p.append(b)
 });
 document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>panels(b.dataset.panel));
 for(let j=0;j<21;j++){
  const line=document.createElement('span'),label=document.createElement('b');$('rose').append(line,label);ticks.push({line,label})
 }
 subjects.forEach((s,i)=>{
  const b=document.createElement('button');b.innerHTML=icon(s.icon)+s.name+'<span>'+(i+1)+'</span>';b.onclick=()=>setMode('follow',i);$('subjectItems').append(b)
 });
 skies.forEach((s,i)=>{
  const b=document.createElement('button');b.innerHTML=icon(skyIcons[i])+([,,,,tr('Дождевой фронт'),tr('Лёгкий снег'),tr('Сильный снегопад')][i]||s);b.onclick=()=>{setWeather(i);if(greek&&i===5&&motion.mode==='auto')watchVolcano(false)};$('weatherItems').append(b)
 });
 $('alps').onclick=()=>switchPlace(false);$('aegean').onclick=()=>switchPlace(true);
 $('line').onclick=()=>switchPlace('line');$('japan').onclick=()=>switchPlace('japan');
 bindArrivals();bindLiving();bindExpress();bindDiscoveries();
 $('duskHaru').onclick=()=>{panels();setMode('free');setTimeMode(0);setWeather(0);Object.assign(cam,homeView());hrsTarget=21.6;needsDraw=true};
 $('outside').onclick=()=>aboard()?setMode('follow',0):board(0);
 $('nextScene').onclick=skipLine;
 for(const id of railInputs)$(id).oninput=e=>adjustTrain(+e.target.value);
 for(let b of $('railPresets').children)b.onclick=()=>adjustTrain(+b.dataset.rail);
 $('shuffleTrack').onclick=changeLine;
 $('stops').onchange=e=>{route.stops=e.target.checked;needsDraw=true};
 $('watch').onclick=()=>watchVolcano(true);
 $('volcanicRain').onchange=e=>{vent.rain=e.target.checked;if(motion.paused)setPause(false);needsDraw=true};
 Array.from($('stages').children).forEach((el,i)=>el.onclick=()=>{
  vent.stage=i;volcanoUI();if(motion.paused)setPause(false);needsDraw=true
 });
 placeLabels();
 $('keepSnow').onchange=e=>{env.winter=e.target.checked;if(motion.paused)setPause(false);needsDraw=true};
 $('auto').onclick=()=>setMode(motion.mode==='auto'?'free':'auto');
 $('free').onclick=()=>setMode('free');
 $('spotTrain').onclick=watchTrain;
 $('photo').onclick=takePhoto;
 $('exchange').onclick=exchangeSeat;$('optics').onclick=useGlass;
 $('center').onclick=()=>{centerSeat();panels()};
 $('sway').onchange=e=>{seat.sway=e.target.checked;needsDraw=true};
 $('wiper').onchange=e=>{seat.wipers=e.target.checked;needsDraw=true};
 $('signal').onpointerdown=e=>{
  if(e.button!==0||ambient.on)return;
  e.currentTarget.setPointerCapture(e.pointerId);soundSignal(e.pointerId)
 };
 $('signal').onclick=e=>{if(e.detail===0)soundSignal()};
 $('signal').onlostpointercapture=e=>releaseSignal(e.pointerId);
 $('radio').onclick=radioSwitch;$('wipeOnce').onclick=wipeOnce;
 for(const ev of ['pointerup','pointercancel'])window.addEventListener(ev,e=>releaseSignal(e.pointerId),true);
 $('aboardAction').onclick=()=>performAction(motion.chosen);
 $('exitSeat').onclick=()=>setMode('follow',motion.chosen);
 $('pause').onclick=()=>setPause(!motion.paused);$('guide').onclick=()=>panels('help');
 $('sound').onclick=toggleVolume;$('home').onclick=()=>{if(arriving)depart();reset()};$('hide').onclick=hideUI;
 $('timeRange').oninput=e=>{hrsTarget=null;env.hour=+e.target.value/60;setTimeMode(0);status()};
 document.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>{setTimeMode(0);hrsTarget=+b.dataset.time;if(motion.paused){env.hour=hrsTarget;hrsTarget=null}});
 Array.from($('timeMode').children).forEach((b,i)=>b.onclick=()=>setTimeMode(i));
 Array.from($('quality').children).forEach((b,i)=>b.onclick=()=>setQuality(i));
 $('limitFps').onchange=()=>{resizeNextFrame();measured=0};
 $('speed').oninput=e=>setSpeed(+e.target.value,true);
 $('volume').oninput=e=>setVolume(+e.target.value);
 $('front').oninput=e=>{env.front=+e.target.value;env.drift=false;$('drift').checked=false;needsDraw=true};
 $('toFront').onclick=()=>{env.front=cam.x*cos(env.bearing)+cam.z*sin(env.bearing);needsDraw=true};
 $('wind').oninput=e=>{env.bearing=+e.target.value*PI/180;needsDraw=true};
 $('drift').onchange=e=>env.drift=e.target.checked;
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notify(tr('Для полного экрана нажми F11'))}};
 document.addEventListener('fullscreenchange',()=>{changeIcon('fullscreen',document.fullscreenElement?'shrink':'expand');tip('fullscreen',document.fullscreenElement?tr('Свернуть'):tr('На весь экран'))});
 scene.addEventListener('pointerdown',e=>{
  if(e.button!==0||ambient.on)return;
  if(arriving&&document.querySelector('.panel.show')){panels();return}
  if(arriving)depart(true);
  if(inCab()&&!isDome()&&!seat.other&&!document.querySelector('.panel.show')&&hit(e)===7){
   drag=null;scene.setPointerCapture(e.pointerId);soundSignal(e.pointerId);return
  }
  drag={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,moved:false,panel:!!document.querySelector('.panel.show')};scene.setPointerCapture(e.pointerId);
  panels();if(document.activeElement)document.activeElement.blur()
 });
 scene.addEventListener('pointermove',e=>{
  if(arriving||ambient.on)return;
  if(!drag){hover(e);return}
  if(!drag.moved&&hypot(e.clientX-drag.x,e.clientY-drag.y)<4)return;
  drag.moved=true;hideHover();lastMove=clock;
  let dx=(e.clientX-drag.lastX)/playWidth()*2.65,dy=(e.clientY-drag.lastY)/playHeight()*1.6;
  if(motion.mode==='auto'||trackFromHere)setMode('free');
  if(inside()){retreat.pan=angle(retreat.pan-dx/retreat.zoom);retreat.tilt=clamp(retreat.tilt+dy/retreat.zoom,-.76,.46);roomView(0)}
  else if(aboard()){seat.pan=angle(seat.pan-dx/seat.lens);seat.tilt=clamp(seat.tilt+dy/seat.lens,-.89,isDome()?1.14:.63)}
  else if(motion.mode==='free'){cam.yaw=angle(cam.yaw-dx);cam.pitch=flightPitch(cam.pitch+dy)}
  else{idleYaw=angle(idleYaw+dx);idlePitch=clamp(idlePitch-dy,-.25,.78)}
  drag.lastX=e.clientX;drag.lastY=e.clientY;needsDraw=true
 });
 scene.addEventListener('pointerup',e=>{
  if(!drag)return;
  let choose=!drag.moved&&!drag.panel;drag=null;
  if(choose){
   if(inside()){const action=roomPick(e);if(action)roomAction(action);return}
   const i=hit(e);
   if(i===7)soundSignal();
   else if(i===8)radioSwitch();
   else if(i===12)freshDrink();
   else if(i===9||i===11)performAction(0);
   else if(i===10)enterRoom();
   else if(i===-1)tapWater(e);
   else if(i===5||aboard()||motion.mode==='follow'&&motion.chosen===i)performAction(i);
   else setMode('follow',i)
  }
 });
 scene.addEventListener('pointercancel',()=>drag=null);
 scene.addEventListener('pointerleave',hideHover);
 scene.addEventListener('dblclick',()=>{if(ambient.on){stopAmbient();return}if($('ui').classList.contains('gone'))hideUI()});
 scene.addEventListener('wheel',e=>{
  e.preventDefault();let u=Math.sign(e.deltaY||e.deltaX);
  if(ambient.on||travelling||!u)return;
  if(!greek&&!baikal&&e.shiftKey){
   if(arriving&&endless)depart(true);
   adjustTrain(railLimit()-5*u,true);return
  }
  if(inside()){retreat.zoom=clamp(retreat.zoom*1.1**(-u),.94,1.72);needsDraw=true;return}
  if(aboard()){seat.zoom=clamp(seat.zoom*Math.pow(1.13,-u),seat.scope?1.4:.82,seat.scope?3.5:2.1);if(motion.paused)seat.lens=seat.zoom;needsDraw=true}
  else if(motion.mode==='follow'){zoom=clamp(zoom*Math.pow(1.13,u),.48,2.4);notify(tr('Дистанция · ')+Math.round(zoom*100)+'%')}
  else{
   setSpeed(motion.rate-u*.15,true);
   notify(tr('Темп · ')+$('speedValue').textContent+(greek||baikal?'':tr('  ·  Поезд ')+railLimit()+tr(' км/ч')))
  }
 },{passive:false});
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||travelling)return;
  let k=e.code;
  if(k==='Escape'&&$('passPanel').classList.contains('show')){panels();return}
  if(k==='KeyO'&&!inside()&&!ambient.on&&!e.repeat){if($('ui').classList.contains('gone'))hideUI();panels('lenses');return}
  if(k==='Digit9'&&!ambient.on&&!e.repeat){
   if($('ui').classList.contains('gone'))hideUI();panels('albumPanel');return
  }
  if(ambient.on){if(!e.repeat&&['Escape','KeyI','KeyH','Space','Home'].includes(k))stopAmbient();else if(k==='KeyM'&&!e.repeat)toggleVolume();return}
  if(document.activeElement?.matches('select')&&k!=='Escape')return;
  if(k==='KeyI'){if(!e.repeat){if($('ui').classList.contains('gone'))hideUI();panels('backgroundPanel')}return}
  if(k==='KeyU'){if(!e.repeat)enterRoom();return}
  if(pageKey(e,k))return;
  if(inside()&&!e.repeat&&['KeyO','KeyL','KeyC','KeyX'].includes(k)){roomAction(({KeyO:'pane',KeyL:'radio',KeyC:'look',KeyX:'lamp'})[k]);return}
  if(k==='Escape'){if($('ui').classList.contains('gone'))hideUI();else if(document.querySelector('.panel.show'))panels();else if(inside())leaveRoom();else if(aboard())setMode('follow',motion.chosen);return}
  if(k==='Tab')return;
  if(k==='Space'&&document.activeElement?.matches('button:focus-visible,input[type="checkbox"]:focus-visible'))return;
  if(k.startsWith('Arrow')&&document.activeElement?.matches('input'))return;
  if(inside()&&k.startsWith('Shift'))return;
  if(['KeyW','KeyS','KeyA','KeyD','KeyE','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(k)){
   e.preventDefault();keys.add(k);
   if(trackFromHere&&k.startsWith('Arrow'))setMode('free');
   if(!inside()&&motion.mode!=='free'&&!k.startsWith('Shift')&&!(aboard()&&k.startsWith('Arrow')))setMode('free');
   if(motion.paused)setPause(false);
   return
  }
  if(e.repeat&&!['Equal','Minus','NumpadAdd','NumpadSubtract'].includes(k))return;
  if(k==='Space'){e.preventDefault();setPause(!motion.paused)}
  if(k==='KeyR'){reset();if(location.hash==='#volcano')try{history.replaceState(null,'','#aegean')}catch{}}
  if(k==='BracketRight')skipLine();
  if(baikal&&['Equal','NumpadAdd','NumpadSubtract','Minus'].includes(k)){e.preventDefault();setSpeed(motion.rate+(['Equal','NumpadAdd'].includes(k)?.1:-.1),true);notify($('speedValue').textContent)}
  if(!baikal&&!greek&&['Equal','NumpadAdd','NumpadSubtract','Minus'].includes(k)){
   e.preventDefault();adjustTrain(railLimit()+(['Equal','NumpadAdd'].includes(k)?5:-5),true)
  }
  if(k==='KeyB'){if($('ui').classList.contains('gone'))hideUI();panels('boarding')}
  if(k==='KeyN')exchangeSeat();
  if(k==='KeyC'){if(aboard())centerSeat();else watchTrain()}
  if(k==='KeyV')soundSignal('key');
  if(k==='KeyL')radioSwitch();
  if(k==='KeyY')wipeOnce();
  if(k==='KeyZ'&&aboard())useGlass();
  if(k==='KeyJ')takePhoto();
  if(k==='Digit7'&&baikal)flyToIce();
  else if(/^Digit[6-8]$/.test(k))board(Number(k.slice(-1))-6);
  if(k==='KeyG'){if($('ui').classList.contains('gone'))hideUI();panels('places')}
  if(k==='KeyX'){
   if(aboard()||motion.mode==='follow')performAction(motion.chosen);
   else{if($('ui').classList.contains('gone'))hideUI();panels('actPanel')}
  }
  if(k==='KeyM')toggleVolume();
  if(k==='KeyH')hideUI();
  if(k==='KeyK'){if($('ui').classList.contains('gone'))hideUI();panels('help')}
  if(k==='KeyT'){setTimeMode(modeTime?0:1);notify(modeTime?tr('Время идёт'):tr('Время зафиксировано'))}
  if(k==='KeyP'){setWeather((env.weather+1)%(greek?6:skies.length));notify($('skyLabel').textContent);if(greek&&env.weather===5&&motion.mode==='auto')watchVolcano(true)}
  if(k==='KeyF'&&inside()){leaveRoom();return}
  if(k==='KeyF'&&endless){if(aboard())setMode('follow',0);else board(0);return}
  if(k==='KeyF')setMode(motion.mode==='auto'?'free':'auto');
  if(/^Digit[1-5]$/.test(k))setMode('follow',Number(k.slice(-1))-1)
 });
 document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyV')releaseSignal('key')});
 scene.addEventListener('lostpointercapture',e=>releaseSignal(e.pointerId));
 window.addEventListener('blur',()=>{releaseSignal();keys.clear();drag=null});
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){releaseSignal();keys.clear();drag=null}
  epoch=0;needsDraw=true;if(sound)ambience()
 });
 window.addEventListener('resize',()=>{if(ready)resizeNextFrame()});
 window.addEventListener('hashchange',()=>{
  if(!ready||travelling)return;
  if(ambient.on)stopAmbient();
  const h=location.hash;
  if(h==='#volcano'){
   if(greek)nightAtVolcano();else switchPlace(true,true)
  }else if(['#line','#aegean','#alps','#japan','#haru','#baikal'].includes(h)){
   let place=h==='#haru'?'japan':h.slice(1);
   if(place===tripKey())startPage();else switchPlace(tripValue(place))
  }
 });
 window.addEventListener('pointerdown',e=>{if(e.target.closest('#ui')&&!e.target.closest('.panel,[data-panel]'))panels()},true);
 document.addEventListener('click',e=>{if(e.detail!==0&&e.target.closest('button'))e.target.closest('button').blur()});
 setWeather(0);setTimeMode(0);setQuality(1);refreshMode()
}
function hit(e){
 let closest=1,best=-1;
 if(isDome()){
  const cup=windowPoint(-2.09,2.29,1.293);
  if(cup.d>.12&&hypot(sceneX(e)*W/playWidth()-cup.x,sceneY(e)*H/playHeight()-cup.y)<.178*F/cup.d)return 12;
  for(const s of [-1,1]){
   const p=windowPoint(-7.31,2.4,s*1.48);
   if(p.d>.12&&hypot(sceneX(e)*W/playWidth()-p.x,sceneY(e)*H/playHeight()-p.y)<.245*F/p.d)return 9
  }
 }
 if(baikal&&aboard(0)){
  const p=subjects[0].pos;
  for(let n of [3.33,5.58,7.83])for(let s of [-.63,.63])test(p.x+n*cos(p.a)-s*sin(p.a),.54,p.z+n*sin(p.a)+s*cos(p.a),11,.48);
  if(best===11)return 11
 }
 if(inCab()&&!isDome()&&seat.other){
  // Test in local train space so even the corners and knobs of the radio
  // remain clickable from an oblique angle and at different focal lengths.
  const a=subjects[0].pos,dx=cam.x-a.x,dz=cam.z-a.z;
  const x=dx*cos(a.a)+dz*sin(a.a),z=dz*cos(a.a)-dx*sin(a.a);
  const u=(sceneX(e)*W/playWidth()-mid)/F,v=(hz-sceneY(e)*H/playHeight())/F;
  const vx=cos(seat.pan)-u*sin(seat.pan),vz=-sin(seat.pan)-u*cos(seat.pan);
  let minD=.1,maxD=100;
  for(const [lo,hi,o,ray] of [[2.416,2.699,x,vx],[.719,1.244,z,vz],[2.299,2.728,cam.y-21.64,v]]){
   if(abs(ray)<1e-6){if(o<lo||o>hi)maxD=-1;continue}
   const d0=(lo-o)/ray,d1=(hi-o)/ray;
   minD=max(minD,min(d0,d1));maxD=min(maxD,max(d0,d1))
  }
  if(maxD>=minD)return 8
 }
 if(inCab()&&!isDome()&&!seat.other){
  const sw=windowPoint(7.507,2.53,-.44);
  if(sw.d>.12&&hypot(sceneX(e)*W/playWidth()-sw.x,sceneY(e)*H/playHeight()-sw.y)<.096*F/sw.d)return 9;
  const m=windowPoint(7.65,2.62,-.85);
  if(m.d>.12&&hypot(sceneX(e)*W/playWidth()-m.x,sceneY(e)*H/playHeight()-m.y)<.109*F/m.d)return 7
 }
 if(endless)return -1;
 function test(x,y,z,index,radius){
  if(aboard(index))return;const pt=project(x,y,z);if(pt.d<2)return;
  let dist=hypot(sceneX(e)-pt.x/W*playWidth(),sceneY(e)-pt.y/H*playHeight())/clamp(1.09*radius*F/pt.d*playWidth()/W,18,102);
  if(dist<closest){closest=dist;best=index}
 }
 if(!aboard()&&hitLodge(e))return 10;
 subjects.forEach((s,i)=>{if(s.pos)test(s.pos.x,s.pos.y,s.pos.z,i,s.size)});
 if(!greek&&!baikal)for(let j=1;j<=6;j++){let [x,z]=railPos(forwardTrain(railT,-16.32*j));test(x,24,z,0,9)}
 let b=subjects[3].pos;
 if(b)for(let j of [-7,-14,-21,-28])test(b.x+j*cos(b.a),b.y+3,b.z+j*sin(b.a),3,14);
 if(greek){
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   let x=i*27,z=j*34;
   test(temple.x+x*cos(temple.a)-z*sin(temple.a),12+env.tide*10,temple.z+x*sin(temple.a)+z*cos(temple.a),5,19)
  }
 }else if(japan){
  test(65,49,-170,5,29);test(-43,14,-172,5,21);test(28,11,-226,5,11)
 }else if(!baikal)test(132,ground(140,-279)+23,-282,5,15);
 return best
}
function hover(e){
 if(!ready||$('ui').classList.contains('gone')||document.querySelector('.panel.show'))return hideHover();
 if(inside())return roomHover(e);
 selected=hit(e);if(selected<0)return hideHover();
 scene.classList.add('linked');let n=$('hover');n.textContent=selected===12?words('Заказать ','Order ')+serviceName(!service.drink).toLowerCase():selected===11?actionLabel(0):selected===10?tr('Войти · ')+roomName()+' · U':selected===8?(seat.radio?tr('Выключить радио · L'):tr('Включить радио · L')):selected===9?tr('Свет · X'):selected===7?tr('Гудок · удерживай V'):aboard()||selected===5||motion.mode==='follow'&&selected===motion.chosen?actionLabel(selected):subjects[selected].name;
 n.style.left=clamp(e.clientX,116,innerWidth-116)+'px';n.style.top=max(8,e.clientY-43)+'px';n.style.opacity=1;
}
const down=c=>keys.has(c)?1:0;
const flightPitch=p=>clamp(p,-.83,.72);
function easeCamera(x,y,z,yaw,pitch,v){
 cam.x=mix(cam.x,x,v);cam.y=mix(cam.y,y,v);cam.z=mix(cam.z,z,v);
 cam.pitch=mix(cam.pitch,pitch,v);cam.yaw=angle(cam.yaw+angle(yaw-cam.yaw)*v)
}
let transition=null;
function travelTo(x,y,z,a,pitch,dt,automatic){
 if(blend===0){
  let length=hypot(x-cam.x,y-cam.y,z-cam.z),sweep=abs(angle(a-cam.yaw));
  transition={duration:automatic?clamp(4+length/78+sweep,5,20):clamp(2+length/109+sweep*.5,2.4,10),lift:min(length*.21,111),start:{...cam},yaw:cam.yaw+angle(a-cam.yaw)}
 }

 blend+=dt*clamp(motion.rate,.72,1.9);
 const t=transition;
 if(t&&blend<t.duration){
  const u=smooth(blend/t.duration),l=t.lift*4*u*(1-u),b=t.start;
  t.yaw+=angle(a-t.yaw);
  cam.x=mix(b.x,x,u);cam.z=mix(b.z,z,u);cam.y=mix(b.y,y,u)+l;
  cam.yaw=angle(mix(b.yaw,t.yaw,u));cam.pitch=mix(b.pitch,pitch,u)-l*.00195;
 }else{
  let r=1-exp(-dt*2.7*max(1,motion.rate*.79));easeCamera(x,y,z,a,pitch,r)
 }
}
function followCamera(id,dt,isAuto){
 if(baikal&&id===1){sealView();return}
 let p=subjects[id].pos;
 let range=[102,89,101,49,66][id]*zoom,dy=[36,23,9,10,19][id]*zoom;
 let a=p.a;
 let pan=sin(flight*.027+id);
 if(baikal&&id===0){range=(isAuto?14:7.8)*zoom;dy=3.48*zoom;a=PI*.5-a-.73+pan*.43}
 else if(id===0&&!greek)a=atan2(cos(railT)*regionX,regionZ*sin(railT)+.5*regionX*cos(railT))-.95+pan*.25;
 else if(id===2)a=flight*.025+.38;
 else a=PI*.5-a+.56+pan*.53;
 a+=idleYaw;
 let px=p.x,pz=p.z;
 if(!id&&!greek&&!baikal){let pos=railPos(forwardTrain(railT,-39));px=pos[0];pz=pos[1]}
 let x=px-range*sin(a),z=pz-range*cos(a),y=max(p.y+dy+range*idlePitch,ground(x,z)+27,13);
 if(!id&&baikal)y=max(2.5,p.y+dy+range*idlePitch);
 if(greek)y=max(y,volcanicFloor(x,z)+7);
 for(let i=1;i<=5;i++){
  const s=i/6;y=max(y,p.y+(max(ground(mix(px,x,s),mix(pz,z,s)),greek?volcanicFloor(mix(px,x,s),mix(pz,z,s)):0)+(!id&&baikal?.45:4)-p.y)/s);
 }
 let pitch=clamp((p.y-y)/range+(isAuto?.06:.025),-.80,.26);
 travelTo(x,y,z,a,pitch,dt,isAuto)
}
function updateCamera(dt){
 let u=dt*motion.rate;
 const oldX=cam.x,oldZ=cam.z;
 if(arriving){/* Fixed camera, live landscape. */}
 else if(inside())roomView(dt);
 else if(aboard())rideView(dt);
 else if(endless)railCamera();
 else if(motion.mode==='free'){
  cam.yaw=angle(cam.yaw+(down('ArrowRight')-down('ArrowLeft'))*dt*1.2);
  cam.pitch=flightPitch(cam.pitch+(down('ArrowUp')-down('ArrowDown'))*dt*.64);
  let sp=36*motion.rate*(down('ShiftLeft')||down('ShiftRight')?2:1),f=sp*(down('KeyW')-down('KeyS')),s=sp*(down('KeyD')-down('KeyA')),k=1-exp(-dt*5);
  vX=mix(vX,s*cos(cam.yaw)+f*sin(cam.yaw),k);vZ=mix(vZ,f*cos(cam.yaw)-s*sin(cam.yaw),k);
  vY=mix(vY,(down('KeyE')-down('KeyQ'))*sp*.68,k);
  cam.x+=vX*dt;cam.z+=vZ*dt;
  cam.y+=vY*dt*(vY>0?clamp((490-cam.y)/max(10,sp*.36)):1);
 }else if(motion.mode==='follow')followCamera(motion.chosen,dt,false);
 else{
  autoT+=u;const period=227;
  if(autoT>period)autoT-=period;
  if(autoT<26){
   let x=autoT;
   if(baikal)easeCamera(-26+sin(x*.06)*9,13+sin(x*.09)*6,-499+x*1.63,.016+.12*sin(x*.046),.009,1-exp(-dt*.72));
   else if(japan)easeCamera(4+sin(x*.063)*12,26+7*sin(x*.083),-352+x*.78,-.063*sin(x*.087),.009-.048*sin(x*.091),1-exp(-dt*.7));
   else if(greek)easeCamera(38*sin(x*.049),45-8*sin(x*.085),-620+x*1.52,-.092*sin(x*.09),-.115+.033*sin(x*.086),1-exp(-dt*.65));
   else easeCamera(x*.85,73-8*sin(x*.10),-620+x*1.91,.039*sin(x*.14),-.048-.014*sin(x*.141),1-exp(-dt*.6));
  }else if(autoT<204){
   const phase=floor((autoT-26)/35.6);
   if(motion.leg!==phase){motion.leg=phase;blend=0}
   followCamera((baikal?[0,2,3,0,2]:[0,1,3,2,4])[phase],dt,true)
  }else{
   if(motion.leg!==5){motion.leg=5;blend=0}
   const view=homeView();travelTo(view.x,view.y,view.z,0,view.pitch,dt,true);
  }
 }
 if(!arriving&&!aboard()&&!endless&&!inside()){
 const border=max(abs(cam.x)/860,abs(cam.z-55)/1120);
 if(border>1){cam.x/=border;cam.z=55+(cam.z-55)/border}
 let lower=ground(cam.x,cam.z)+4;
 if(baikal&&motion.mode==='follow'&&motion.chosen===1)lower=.51;
 if(baikal&&cam.z>-243&&cam.z<-162&&abs(cam.x+56+.34*(cam.z+202))<25)lower=max(lower,19*step(25,17,abs(cam.x+56+.34*(cam.z+202)))*step(-243,-231,cam.z)*step(-162,-175,cam.z));
 if(greek)lower=max(lower,volcanicFloor(cam.x,cam.z)+4,(38+env.tide*14)*step(98,57,hypot(cam.x-temple.x,cam.z-temple.z)));
 else if(!baikal&&cam.y>15)lower=max(lower,30*step(32,8,railDist(cam.x,cam.z)));
 for(let h of houses)if(abs(cam.x-h[0])<h[3]+22&&abs(cam.z-h[1])<h[3]+22)lower=max(lower,(h[2]+2)*step(h[3]+22,h[3],max(abs(cam.x-h[0]),abs(cam.z-h[1]))));
 cam.y=clamp(cam.y,lower,490);
 }
 if(trackFromHere){
  // Keep the eye on the shore. Only pan and tilt, even across the yaw seam.
  const p=subjects[0].pos,dx=p.x-cam.x,dz=p.z-cam.z;
  const reach=hypot(dx,dz),gain=1-exp(-dt*5);
  if(reach>1)cam.yaw=angle(cam.yaw+angle(atan2(dx,dz)-cam.yaw)*gain);
  cam.pitch=mix(cam.pitch,flightPitch((p.y-cam.y)/max(1,reach)),gain)
 }
 if(hrsTarget!==null){
  let d=wrap((hrsTarget-env.hour)/24+.5)*24-12;
  if(abs(d)<.023){env.hour=hrsTarget;hrsTarget=null}
  else env.hour+=d*(1-exp(-2.01*dt))
 }else if(modeTime){
  let towards=modeTime===2?((cam.x-oldX)*sin(sunAngle)+(cam.z-oldZ)*cos(sunAngle))/max(.001,dt):0;
  env.hour+=dt/60*(1-clamp(towards/17,-6,6))
 }
 env.hour=wrap(env.hour/24)*24;
}
function climate(dt){
 const k=1-exp(-dt*1.18),m=greek&&env.weather===5?(vent.rain?3:0):env.weather;
 if(m===4&&env.drift){
  env.front+=env.direction*dt*9;
  if(abs(env.front)>1050){env.front=clamp(env.front,-1050,1050);env.direction*=-1}
 }
 env.band=env.front-(cam.x*cos(env.bearing)+cam.z*sin(env.bearing));
 let rt=m===4?step(-59,58,env.band):m===3?1:0;
 env.rain=mix(env.rain,rt,k);
 env.wet=mix(env.wet,env.rain,env.rain>env.wet?k*.32:dt*.028);
 env.mist=mix(env.mist,m===2?1:m===6?.31:m===5?.06:0,k);
 env.cloud=mix(env.cloud,m===1?1:m===4?.38:m===6?.93:m===5?.46:0,k);
 env.flakes=mix(env.flakes,m===6?1:m===5?.28:0,k);
 let snow=baikal||!greek&&(m>=5||env.winter)?1:0;
 env.snow=mix(env.snow,snow,1-exp(-dt*(m===6?.64:.43)));
 if(abs(env.snow-snow)<.003)env.snow=snow;
 env.tide=mix(env.tide,+env.low,1-exp(-dt*.83));
 if(abs(env.tide-(+env.low))<.002)env.tide=+env.low;
}

let measured=0,countFrames=0,lastState=0,slow=0,frameCost=0,totalCost=0,first=true,nextFrame=0,healthyFrames=0;
function tick(now){
 if(blockedByPlatform()){setTimeout(()=>tick(performance.now()),200);return}
 if(document.hidden||motion.paused&&!needsDraw){setTimeout(()=>tick(performance.now()),document.hidden?600:90)}else if(!hardware&&ready){
  // Leave some idle time between software frames. Eco favours CPU headroom.
  const minTime=1000/(ambient.on?min(cap,ambient.fps):cap);
  const pace=ambient.on&&quality!==0&&nextFrame>=now-1.05?clamp(nextFrame+minTime-now,minTime*.5,minTime+1):minTime;
  setTimeout(()=>tick(performance.now()),min(185,max(pace,frameCost*(quality===0?1.87:ambient.on?1.13:1.24))));
 }else requestAnimationFrame(tick);
 if(!ready||travelling)return;
 if(ambient.on)checkSleep();
 if(!document.hidden)bookTick(now);
 if(document.hidden)return;
 if(now-lastState>135){lastState=now;if(!ambient.on)status();if(sound&&!motion.paused&&+$("volume").value)ambience()}
 if(motion.paused&&!needsDraw)return;
 const elapsed=epoch?now-epoch:0;
 const target=ambient.on?min(cap,ambient.fps):arriving?min(30,cap):cap;
 const period=1000/target;
 if(hardware||ambient.on&&quality!==0){
  if(epoch&&!needsDraw&&now<nextFrame-1.05)return;
  // Keep the cadence on 60, 120 and 144 Hz screens, even at 24 fps.
  nextFrame=epoch&&!needsDraw&&abs(nextFrame-now)<period*.94?nextFrame+period:now+period
 }else if(epoch&&!needsDraw&&elapsed<period-1.95)return;
 let dt=epoch?clamp(elapsed*.001,0,.16):0;
 epoch=now;
 const started=performance.now();
 if(resizePending)size();
 if(!motion.paused){
  clock+=dt;
  if(endless){if(!arriving)lineStep(dt);flight=route.metres/13;prepareAhead()}
  else{flight+=dt*motion.rate;if(baikal)runTeam(dt);else if(!greek)lakeStep(dt)}
  updateActions(dt);onboardTick(dt);slideStep(dt);animateObjects();
  updateCamera(dt);livingStep(dt);climate(dt)
 }else{
  if(endless||inside())animateObjects();
  if(aboard())rideView(0)
 }
 try{drawScene()}catch(e){
  if(hardware){switchToCPU();size();drawScene()}
  else throw e
 }
 atmosphere();drawLiving();if(photoQueued)savePhoto();if(aboard()&&seat.scope)drawGlass();needsDraw=false;
 if(first){
  first=false;$('loading').classList.add('fade');platformSDK?.features?.LoadingAPI?.ready();setTimeout(()=>$('loading').remove(),800);
  hideTimer=setTimeout(()=>{seenHint=true;if(motion.mode==='auto')$('hint').style.opacity=0},9300);
 }
 totalCost+=performance.now()-started;countFrames++;
 if(!measured){measured=now;countFrames=totalCost=healthyFrames=slow=0}
 if(now-measured>1600){
  frameRate=Math.round(countFrames*1000/(now-measured));frameCost=totalCost/countFrames;countFrames=totalCost=0;measured=now;
  const overloaded=frameCost>1000/target*.85||frameRate<target*.62;
  slow=overloaded?slow+1:0;
  if(slow>=2&&res>.36&&quality!==2&&W*H>277000){res=max(.36,res*max(.76,262000/(W*H)));slow=0;resizeNextFrame()}
  healthyFrames=!arriving&&!overloaded&&frameCost<period*.48&&frameRate>target*.88?healthyFrames+1:0;
  if(healthyFrames>=7&&res<1&&quality!==2){res=min(1,res*1.14);healthyFrames=0;resizeNextFrame()}
 }
}
function init(){
 try{
  arriving=!['#train','#ferry','#balloon','#volcano'].includes(location.hash);
  initPasses();bind();readPrefs();buildWorld();bindBook();expressLabels();
  try{hardware=makeRenderer()}catch{switchToCPU()}
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();switchToCPU();resizeNextFrame()});
  try{size()}catch{switchToCPU();size()}
  document.body.classList.toggle("cpu",!hardware);ready=true;
  const seatId=['#train','#ferry','#balloon'].indexOf(location.hash);
  if(arriving){
   startPage();restorePlace();
   if(location.hash==='#baikal'&&!baikal)requestFeature('baikal');
   if(new URLSearchParams(location.search||'').has('quiet')&&!inside())enterRoom()
  }
  else if(endless){animateObjects();board(0)}
  else if(location.hash==='#volcano')nightAtVolcano();
  else if(seatId!==-1){animateObjects();board(seatId)}
  status();requestAnimationFrame(tick)
 }catch(e){$('loadInfo').textContent=tr('Не удалось открыть пейзаж. Обнови страницу.');console.error(e)}
}
bootGame();

let travelling=false;
const actionTimes=new Float64Array(6).fill(-5);
function actionLabel(i){
 if(baikal&&i===1)return words('Наблюдать за нырком','Watch a seal dive');
 if(baikal&&i===0)return team.fast?words('Перейти на рысь','Slow to a trot'):words('Ускорить упряжку','Run faster');
 return [
  greek?(actions.red?tr('Спустить алые паруса'):tr('Поднять алые паруса')):(actions.train?tr('Погасить свет в поезде'):tr('Зажечь свет в поезде')),
  actions.lanterns?tr('Погасить огни парома'):tr('Зажечь огни парома'),
  actions.boost?tr('Опустить воздушный шар'):tr('Поднять воздушный шар'),
  actions.spread?tr('Собрать стаю'):tr('Развести стаю в стороны'),
  actions.sail?tr('Спустить белый парус'):tr('Поднять белый парус'),
  greek?(env.low?tr('Затопить ступени храма'):tr('Открыть ступени храма')):japan?tr('Ударить в храмовый колокол'):tr('Позвонить в колокола')
 ][i]
}
function refreshActions(){
 $('actItems').replaceChildren();
 for(let i of (baikal?[0,1,2,3]:[5,0,1,2,3,4])){
  const b=document.createElement('button');
  b.innerHTML=icon(i===5?(greek?'ruins':'bell'):subjects[i].icon)+actionLabel(i);
  b.onclick=()=>performAction(i,true);$('actItems').append(b)
 }
}
function performAction(i,fromMenu=false){
 if(clock-actionTimes[i]<.32||travelling)return;
 if(motion.paused)setPause(false);
 actionTimes[i]=clock;panels();hideHover();
 if(i===5&&japan&&!sound&&typeof AudioContext!=='undefined')listenOnBoard();
 if(i===5&&fromMenu&&!aboard()){
  setMode('free');Object.assign(cam,homeView());vX=vZ=vY=0
 }
 if(i!==5&&fromMenu&&!aboard())setMode('follow',i);
 if(baikal&&i===1){if(motion.mode!=='follow'||motion.chosen!==1)visitSeals();sealDive();return}
 if(baikal&&!i){
  team.fast=!team.fast;notify(team.fast?words('Упряжка · галоп','Dogs · gallop'):words('Упряжка · рысь','Dogs · trot'));
  if(sound&&+$('volume').value)sound.event(12,0,.4);
  refreshActions();refreshMode();needsDraw=true;return
 }
 const key=[greek?'red':'train','lanterns','boost','spread','sail'][i];
 if(i<5)actions[key]=!actions[key];
 else if(greek)env.low=!env.low;
 else{actions.lastBell=clock;if(japan)haru.breath=clock}
 let label=[
  greek?(actions.red?tr('Алые паруса подняты'):tr('Алые паруса спущены')):(actions.train?tr('В вагонах зажёгся свет'):tr('Свет в вагонах погас')),
  actions.lanterns?tr('На пароме зажглись огни'):tr('Огни парома погасли'),
  actions.boost?tr('Шар набирает высоту'):tr('Шар снижается'),
  actions.spread?tr('Птицы разлетаются'):tr('Птицы собираются в стаю'),
  actions.sail?tr('Белый парус поднят'):tr('Белый парус спущен'),
  greek?(env.low?tr('Отлив у храма'):tr('Прилив у храма')):japan?tr('Храмовый колокол · Хару'):tr('Колокола Лаго-Верде')
 ][i];
 notify(label+(!+$('volume').value&&i===5&&!greek?tr(' · Звук — M'):''));
 if(sound&&+$('volume').value)sound.event((i===0&&!greek||i===1)?8:i,0);
 refreshActions();refreshMode();needsDraw=true
}
function placeLabels(){
 const name=baikal?words('Байкал','Lake Baikal'):endless?tr('Дальняя линия'):japan?tr('Озеро Хару'):greek?tr('Бухта Эос'):tr('Лаго-Верде');
 $('region').textContent=baikal?words('Сибирь · Малое море','Siberia · Little Sea'):endless?tr('Бесконечный маршрут'):japan?tr('Япония · Весна'):greek?tr('Греция · Эгейское море'):tr('Итальянские Альпы');$('name').textContent=name;
 $('homeTitle').textContent=baikal?words('К ледяным торосам','Back to the ice ridges'):endless?tr('К началу пути'):japan?tr('К цветущим сакурам'):greek?tr('Вернуться к храму'):tr('Вернуться к виадуку');
 document.title='Elsewhere — '+name;
 scene.setAttribute('aria-label',(endless?tr('Поезд · '):tr('Полёт · '))+name+tr('. Справка по клавише K'));
 selectButton($('line'),endless);
 for(let id of ['auto','free','follow','act'])$(id).hidden=endless;
 $('ticket').hidden=$('routeBtn').hidden=!endless;
 $('trainSpeedBlock').hidden=greek||baikal;$('worldSpeed').hidden=endless;
 $('flightRail').hidden=greek||baikal||endless;
 $('worldSpeedTitle').textContent=tr('Темп полёта и транспорта');
 setRailSpeed(railLimit());
 $('exitSeat').innerHTML=icon(endless?'focus':'flight')+(endless?tr('Вид снаружи · Esc'):tr('Выйти · Esc'));
 const sky=$('weatherItems').children;
 sky[3].hidden=sky[4].hidden=baikal;sky[6].hidden=greek;sky[5].innerHTML=greek?icon('volcano')+tr('Извержение вулкана'):icon('winter')+tr('Лёгкий снег');
 $('keepSnow').parentElement.hidden=greek||baikal;
 selectButton($('japan'),japan);$('hanami').hidden=!japan;
 selectButton($('baikal'),baikal);selectButton($('alps'),!baikal&&!greek&&!endless&&!japan);selectButton($('aegean'),greek);
 chooseSubjects();
 $('rideItems').replaceChildren();
 for(const i of (endless?[0]:[0,1,2])){
  const b=document.createElement('button');b.innerHTML=icon(subjects[i].icon)+onboardName(i)+'<span>'+(i+6)+'</span>';b.hidden=baikal&&i===1;b.onclick=()=>board(i);$('rideItems').append(b)
 }
 Array.from($('subjectItems').children).forEach((b,i)=>{b.hidden=baikal&&i===4;b.innerHTML=icon(subjects[i].icon)+subjects[i].name+'<span>'+(i+1)+'</span>'});
 refreshActions()
}
function nightAtVolcano(){
 if(arriving)depart(true);
 setTimeMode(0);hrsTarget=null;env.hour=23;vent.stage=3;setWeather(5);watchVolcano(true);status()
}
function switchPlace(value,nightView=false){
 panels();if(tripValue(tripKey())===value||travelling)return;
 if(value==='baikal'&&!passValid('baikal')){requestFeature('baikal');return}
 if(auroraOn)endAurora();
 rememberJourney();endPanorama();releaseSignal();
 travelling=true;keys.clear();drag=null;hideHover();document.body.classList.add('travel');
 setTimeout(()=>{
  const previous={winter:env.winter,weather:env.weather,rate:motion.rate,hour:env.hour,time:modeTime,snow:env.snow,flakes:env.flakes,rain:env.rain,mist:env.mist,cloud:env.cloud};
  try{
   if(hardware)hardware.dispose();
   const wasGreek=greek,wasIce=baikal,normalHour=defaultHour();
   arriving=!nightView;
   document.body.classList.toggle('arriving',arriving);$('arrival').hidden=!arriving;
   baikal=value==='baikal';endless=value==='line';greek=value===true;japan=value==='japan';
   if(baikal||wasIce){previous.snow=+baikal;previous.winter=false;previous.weather=previous.flakes=previous.cloud=previous.mist=previous.rain=0}
   if(greek||wasGreek){
    previous.snow=previous.flakes=0;previous.winter=false;
    if(previous.weather>=5){previous.weather=previous.cloud=previous.mist=0}
   }
   placeLabels();reset();
   env.winter=$('keepSnow').checked=!!previous.winter;setWeather(previous.weather);setSpeed(previous.rate);setTimeMode(previous.time);
   for(let k of ['snow','flakes','rain','mist','cloud'])env[k]=previous[k];
   if(previous.time||abs(previous.hour-normalHour)>.001)env.hour=previous.hour;
   buildWorld();
   if(hardware)try{hardware=makeRenderer()}catch{switchToCPU()}
   size();animateObjects();if(arriving)startPage();else if(endless){travelling=false;board(0)}
   if(nightView)nightAtVolcano();status();clearEvents();
   if(sound)ambience();
   try{history.replaceState(null,'',nightView?'#volcano':'#'+tripKey())}catch{}
  }finally{
   document.body.classList.remove('travel');travelling=false;epoch=0;measured=0;needsDraw=true;
   if(pendingTrip===tripKey())enterCard();
   else if(activeCard?.map!==tripKey())activeCard=null;
   if(document.documentElement)syncGoal()
  }
 },260)
}
function tapWater(e){
 if(endless||baikal)return;
 let dy=sceneY(e)*H/playHeight()-hz;if(dy<1||motion.paused)return;
 let depth=F*cam.y/dy,dx=(sceneX(e)*W/playWidth()-mid)*depth/F;
 if(depth>1160)return;
 let x=cam.x+dx*cy+depth*sy,z=cam.z-dx*sy+depth*cy;
 if(terrain(x,z)>-.1)return;
 for(let f=.05;f<1;f+=.05)if(ground(mix(cam.x,x,f),mix(cam.z,z,f))>cam.y*(1-f))return;
 ripples.push({x,z,time:clock,scale:clamp(depth/135,.32,4)});
 if(ripples.length>5)ripples.shift();
 if(sound&&+$('volume').value)sound.event(6,sceneX(e)/playWidth()*2-1)
}

