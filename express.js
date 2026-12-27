'use strict';
// A single trip survives switching camera, stopping at stations and taking a break.
const glassTail={ticket:false,chosen:false,index:0,pose:null,mesh:null};
const isDome=()=>endless&&glassTail.chosen&&aboard(0);
const domeSeats=[[-4.82,0,PI,.058],[-4.07,.82,-1.78,.036],[-4.07,-.82,1.78,.036],[-2.8,0,PI,.52],[-2.15,-.024,-1.59,-.283]];
const domeName=i=>[words('Заднее окно','Rear window'),words('Слева','Left'),words('Справа','Right'),words('Под куполом','Glass roof'),words('Столик у окна','Café window')][i];
const domeTitle=()=>words('Панорамный вагон','Panoramic coach');
const endPanorama=()=>{endNightRun();glassTail.chosen=glassTail.ticket=false;glassTail.index=0};
function openDome(i=0){
 if(!endless||travelling||isPortal&&!glassTail.ticket)return;
 if(arriving)depart(true);
 if(i===teaSeat&&glassTail.index!==teaSeat)service.poured=clock;
 glassTail.chosen=true;glassTail.index=i;seat.other=false;seat.scope=false;
 setMode('ride',0);lineStep(0);animateObjects();centerSeat();refreshMode();
 notify(domeTitle()+' · '+domeName(i))
}
function domeExterior(){
 const trim=0x16505c;
 rod(0,.1,0,15.48,1.61,3.69,trim);rod(0,1.7,0,15.53,.21,3.78,0xffcb74);
 box(0,1.91,0,15.45,2.25,3.66,hex(actions.train?0xffbe6e:0x375667),+actions.train);
 rod(0,4.16,0,15.41,.63,2.94,0x597884);
 for(let s of [-1,1]){
  rod(s*4.86,.02,0,3.45,.84,3.73,0x212327);
  box(-7.77,1.08,s*1.38,.1,.36,.33,hex(0xe44c2d),1);
  for(let x=-7.65;x<7.7;x+=2.55)rod(x,1.8,s*1.83,.102,2.46,.103,trim)
 }
 origin()
}
// Construct the interior once, then transform a reusable vertex buffer together with car 7.
function domeShell(){
 const dst=current;dst.indoor=true;
 if(!glassTail.mesh){
  const world=[ox,oz,atan2(rotZ,rotX),oy];
  origin();current={indoor:true,vert:[],tint:[],lamp:[]};
  const green=0x194446,velvet=0x2d6865,gold=0xd6a356,wood=0x9a5c36,ivory=0xf4deb1;
  rod(0,.59,0,15.5,.51,3.8,wood);rod(0,1.106,0,15.2,.018,1.13,0x793c33);
  for(let s of [-1,1]){
   rod(0,1.11,s*.516,15.3,.018,.02,gold);
   rod(0,1.11,s*1.862,15.45,.85,.105,green);
   rod(0,1.97,s*1.818,15.45,.082,.226,wood);
   rod(0,1.93,s*1.731,15.45,.039,.045,gold);
   rod(0,3.926,s*1.839,15.45,.047,.061,green);
   rod(0,4.794,s*.719,15.45,.058,.06,green);
   for(let j=0;j<=6;j++){
    const x=-7.644+j*2.548;
    const points=[[x,1.99,s*1.84],[x,3.91,s*1.84],[x,4.42,s*1.64],[x,4.799,s*.719],[x,4.91,0]];
    for(let i=1;i<points.length;i++)beam(points[i-1],points[i],j===0||j===6?.056:.032,green);
    rod(x,2.01,s*1.788,.044,.27,.078,gold);
    beam([x,3.98,s*1.789],[x,4.417,s*1.593],.013,gold)
   }
   for(let j=0;j<4;j++){
    let x=-3.45+2.55*j,z=s*1.193;
    rod(x,1.16,z,.57,.27,.59,green);
    rod(x,1.41,z,.93,.205,.96,velvet);
    rod(x+.34,1.6,z,.233,.896,.949,green);
    rod(x+.195,1.68,z,.068,.691,.843,velvet);
    rod(x+.207,2.212,z,.105,.292,.643,ivory);
    for(let k of [-1,1])rod(x-.053,1.595,z+k*.46,.873,.204,.077,wood)
   }
   // The viewing rail and twin brass reading lamps frame the end window.
   rod(-7.376,1.944,s*1.333,.575,.106,.97,wood);
   frustum(-7.31,2.055,s*1.48,.127,.053,.066,hex(gold),10);
   rod(-7.31,2.118,s*1.48,.036,.281,.036,gold);
   frustum(-7.31,2.37,s*1.48,.173,.108,.223,hex(ivory),12)
  }
  rod(-7.68,1.11,0,.129,.728,3.72,green);
  rod(-7.582,1.841,0,.287,.072,3.76,wood);
  rod(-7.561,1.913,0,.152,.022,3.756,gold);
  rod(7.61,1.1,0,.121,2.81,3.78,wood);rod(7.51,1.115,0,.083,2.62,1.086,green);
  rod(7.45,2.26,0,.027,1.286,.832,0x384551);
  coffeeTable();
  glassTail.mesh={v:new Float32Array(current.vert),p:new Float32Array(current.vert.length),colors:new Uint32Array(current.tint),light:new Uint8Array(current.lamp)};
  current=dst;origin(...world)
 }
 const {v,p,colors,light}=glassTail.mesh;
 for(let i=0;i<v.length;i+=3){
  p[i]=ox+rotX*v[i]-rotZ*v[i+2];p[i+1]=oy+v[i+1];p[i+2]=oz+rotZ*v[i]+rotX*v[i+2]
 }
 dst.vert=p;dst.tint=colors;dst.lamp=light;
 if(actions.train){
  group(dst.x,dst.z,11);current.indoor=true;
  for(let s of [-1,1])box(-7.31,2.372,1.48*s,.16,.212,.16,hex(0xffdf98),1)
 }
}

// The public and offline editions do not load an ad SDK.
const passes={baikal:0,looks:0};
const passKey='elsewhere.passes.091';
const looks=[
 ['Оригинал','Original','none'],
 ['Янтарь','Amber','sepia(.38) saturate(1.42) contrast(1.06) brightness(1.04)'],
 ['Север','Nordic','saturate(.87) hue-rotate(16deg) contrast(1.18) brightness(1.06)'],
 ['Плёнка','Film','contrast(.82) brightness(1.09) sepia(.24) saturate(1.77) hue-rotate(-18deg)'],
 ['Серебро','Silver','grayscale(1) contrast(1.23) brightness(1.08)'],
 ['Сумерки','Twilight','hue-rotate(39deg) saturate(1.37) brightness(.92) contrast(1.06)']
];
let lensId=0,askingFor='';
const passValid=k=>!isPortal||(k==='dome'?glassTail.ticket:passes[k]>calendarNow());
const availableAds=()=>!!platformSDK?.adv?.showRewardedVideo;
function initPasses(){
 try{
  const p=JSON.parse(localStorage.getItem(passKey)||'{}');
  for(const k in passes)if(Number.isSafeInteger(p[k])&&p[k]>calendarNow())passes[k]=p[k]
 }catch{}
 if(location.hash==='#baikal'&&passValid('baikal')){
  baikal=true;env.hour=defaultHour();env.snow=1;Object.assign(cam,homeView())
 }
}
function checkPasses(){
 if(!isPortal)return;
 for(const k in passes)if(passes[k]&&passes[k]<=calendarNow()){
  passes[k]=0;if(k==='looks')setLook(0);expressLabels()
 }
}
function grantPass(k){
 if(k==='dome'){glassTail.ticket=true;return}
 passes[k]=calendarNow()+dayMs;
 try{localStorage.setItem(passKey,JSON.stringify(passes))}catch{localOnly=true}
}
function setLook(i){
 if(!looks[i]||i&&!passValid('looks'))return;
 lensId=i;scene.style.filter=looks[i][2];needsDraw=true;
 selectButton($('lensButton'),!!i);
 Array.from($('lookGrid').children).forEach((el,j)=>selectButton(el,j===i))
}
function requestFeature(k){
 if(travelling||adPlaying)return;
 if(passValid(k)){
  if(k==='dome')openDome(glassTail.index);
  if(k==='baikal')switchPlace('baikal');
  return
 }
 askingFor=k;
 const train=k==='dome',ad=availableAds()&&(train||!localOnly);
 $('passTitle').textContent=train?domeTitle():words('Озеро Байкал','Lake Baikal');
 $('passImage').src=train?thumbnails.dome:thumbnails.sled;
 $('passInfo').textContent=ad?(train?
  words('Пять мест, столик с кофе и звёздный рейс под куполом. Билет действует до возврата на главный экран, смены карты, перезапуска или нового маршрута.','Five seats, a café table and a starlight run under glass. Your ticket lasts until you return to the start screen, switch maps, restart or begin a new route.'):
  words('Прокатись на упряжке по ледяному гроту и понаблюдай за нерпами. Возвращайся на карту сколько угодно в течение 24 часов.','Ride a dog sled through the ice grotto and watch the seals. Revisit as often as you like for 24 hours.')):
  words('Сейчас просмотр недоступен. Попробуй позже.','Video unavailable right now. Try again later.');
 $('passWatch').hidden=!ad;
 $('passWatch').textContent=train?words('Смотреть рекламу · 1 поездка','Watch ad · 1 trip'):words('Смотреть рекламу · Байкал на 24 ч','Watch ad · Baikal for 24h');
 $('passCancel').textContent=words('Не сейчас','Maybe later');
 panels();panels('passPanel')
}
function bindExpress(){
 $('baikal').onclick=()=>switchPlace('baikal');
 $('passCancel').onclick=()=>panels();
 $('passWatch').onclick=()=>{
  const k=askingFor;
  if(!k||passValid(k)||k==='dome'&&!endless)return;
  showReward(()=>grantPass(k),()=>{panels();requestFeature(k)})
 };
 $('unlockLooks').onclick=()=>{
  if(!passValid('looks')&&!localOnly)showReward(()=>grantPass('looks'),()=>{setLook(1);notify(words('Все фильтры открыты на 24 часа','All filters unlocked for 24 hours'))})
 };
 $('domeBtn').onclick=$('vistaDome').onclick=()=>requestFeature('dome');
}
function expressLabels(){
 if(!document.documentElement)return;
 discoveryLabels();
 const ad=words('Реклама','Ad'),open=passValid('looks'),ice=passValid('baikal');
 const badge=words('Байкал','Baikal');
 $('baikal').innerHTML=icon('winter')+badge+'<span>'+(ice?words('Сибирь','Siberia'):ad+' · 24 '+words('ч','h'))+'</span>';
 document.querySelectorAll('[data-trip="baikal"]').forEach(el=>{
  el.classList.toggle('hasAd',!ice);el.dataset.badge=ad
 });
 $('waterTip').hidden=baikal;
 $('glassControls').hidden=$('vistaDome').hidden=!endless;
 if(endless){
  const caption=icon('dome')+domeTitle()+(passValid('dome')?'':' · '+ad);
  $('domeBtn').innerHTML=$('vistaDome').innerHTML=caption;
  $('domePlaces').replaceChildren();$('domePlaces').hidden=!passValid('dome');
  if(passValid('dome'))for(let i=0;i<domeSeats.length;i++){
   const btn=bookButton($('domePlaces'),domeName(i),()=>openDome(i));
   selectButton(btn,isDome()&&glassTail.index===i)
  }
 }
 const title=words('Фильтры','Filters');
 $('lensText').textContent=title;tip('lensButton',title+(inside()?'':' · O'));
 $('lensHeading').textContent=words('Цвет пейзажа','Landscape filters');
 $('lensOffer').hidden=open;
 $('lensDetails').textContent=words('Один просмотр открывает все пять фильтров на 24 часа для всех карт и открыток.','One video unlocks all five filters for every map and postcard for 24 hours.');
 const allow=availableAds()&&!localOnly;
 $('unlockLooks').hidden=!allow;
 $('unlockLooks').textContent=words('Смотреть рекламу · 5 фильтров на 24 ч','Watch ad · 5 filters for 24h');
 $('lensStatus').textContent=!open&&!allow?words('Видео сейчас недоступно.','Video unavailable right now.'):open&&isPortal?
  words('Доступ до ','Available until ')+new Date(passes.looks).toLocaleString(english()?'en-GB':'ru-RU',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'}):
  words('Фильтр попадёт на открытку. Снимок — J.','The filter appears on your postcard. Press J to capture.');
 const grid=$('lookGrid'),pic=thumbnails[tripKey()];
 if(grid.dataset.looks!==[tripKey(),language,open].join()){
  grid.dataset.looks=[tripKey(),language,open].join();grid.replaceChildren();
  looks.forEach(([ru,en,f],i)=>{
   const b=bookButton(grid,'',()=>setLook(i)),img=document.createElement('img'),label=document.createElement('span');
   img.alt='';img.src=pic;img.style.filter=f;label.textContent=words(ru,en);b.append(img,label);
   b.disabled=!open&&i!==0;selectButton(b,lensId===i)
  })
 }
}
