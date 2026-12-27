'use strict';
// Each entry asks for a real state of the landscape. No timer or streak.
const cardSites=['alps','aegean','japan','line'];
const placeTitle=k=>k==='baikal'?words('Байкал','Baikal'):tr(['Альпы','Греция','Япония','Дальняя линия'][cardSites.indexOf(k)]);
const nightShot=()=>env.hour>20||env.hour<4.8;
const sunsetShot=()=>env.hour>=17&&env.hour<19.7;
const morningShot=()=>env.hour>5&&env.hour<8;
const flightShot=()=>!inside()&&!aboard();
const rainyShot=()=>env.weather===3&&env.rain>.14;
const snowShot=()=>env.weather>=5&&env.snow>.18;
const teaShot=()=>inside()&&clock-retreat.tea<95;
const missions=[
 ['Вечер в горах','Alpine glow','Сними закат с общего вида или в полёте.','Photograph the sunset from the scenic view or in flight.',()=>flightShot()&&sunsetShot()],
 ['Над долиной','Above the valley','Встреть рассвет в корзине шара (8).','Catch the sunrise from the balloon basket (8).',()=>aboard(2)&&morningShot()],
 ['Первый снег','First snow','В шале (U) приготовь шоколад и включи снег.','Make hot chocolate in the chalet (U) and choose snow.',()=>teaShot()&&snowShot()],
 ['Линия моря','Sea crossing','Сними море с палубы парома (7).','Photograph the sea from the ferry deck (7).',()=>aboard(1)],
 ['Красный шёлк','Red silk','На закате подними алые паруса и следуй за яхтой (1).','Follow the yacht (1) at sunset with the scarlet sails up.',()=>motion.mode==='follow'&&motion.chosen===0&&actions.red&&sunsetShot()],
 ['Огненный берег','Fire coast','Ночью выбери вулкан и стадию «Лава» или «Пик». Сними снаружи.','At night, choose Volcano and Lava or Peak. Shoot from outside.',()=>nightShot()&&eruption()>=2&&flightShot()],
 ['Под сакурой','Cherry blossom','Сними озеро из японского дома (U).','Photograph the lake from the sakura house (U).',()=>inside()],
 ['Чай и дождь','Rain and tea','В дождь взбей матча в доме (U).','Whisk matcha in the sakura house (U) while it rains.',()=>teaShot()&&rainyShot()],
 ['Река огней','River of lights','Ночью пусти свой фонарик через меню действий или из дома.','At night, float a lantern from Actions or the house.',()=>nightShot()&&haru.launches.length>0],
 ['В путь','All aboard','Сними дорогу из кабины движущегося поезда (6).','Take a photo from the moving train’s cab (6).',()=>inCab()&&!isDome()&&!seat.other&&route.v>1],
 ['У окна','Window seat','В поезде пересядь к окну (N) и выбери дождь.','Take the window seat (N) and choose rain.',()=>inCab()&&seat.other&&rainyShot()],
 ['Полустанок','Station lights','Сними вечернюю или ночную остановку на станции. Клавиша ] меняет участок.','Photograph a station stop at sunset or at night. Press ] to skip a stretch.',()=>route.wait>0&&(nightShot()||sunsetShot())]
].map(([ru,en,brief,hint,match],i)=>({id:String(i),map:cardSites[Math.floor(i/3)],title:()=>words(ru,en),hint:()=>words(brief,hint),match}));
const albumKeyName='elsewhere.postcards.1';
const book={shots:{},stamps:0,last:-1,daily:null,recent:[],until:0,frame:0};
let lastPaper=null,selectedCard=null,activeCard=null,pendingTrip=null,albumTab=0,localOnly=false,auroraOn=false,albumDay=-1,bookCheck=0;
const dayMs=86400000;
function calendarNow(){return platformSDK?.serverTime?.()||Date.now()}
function todayNumber(){return Math.floor(calendarNow()/dayMs)}
function dailyCard(){
 const d=todayNumber(),map=cardSites[d%4],i=Math.floor(d/4),train=map==='line';
 const cond=[['Рассвет','Dawn',morningShot],['Закат','Sunset',sunsetShot],['Дождь','Rain',rainyShot],['Ночь','Night',nightShot],['Туман','Fog',()=>env.weather===2],['День','Day',()=>env.hour>=10&&env.hour<16]][(i+3*(d%4))%6];
 const pos=(Math.floor(i/6)+i+d%4)%3;
 const who=(train?[
  ['Из кабины (6)','From the cab (6)',()=>inCab()&&!isDome()&&!seat.other],['У окна (6, N)','Window seat (6, N)',()=>inCab()&&seat.other],['В купе (U)','Sleeper cabin (U)',inside]
 ]:[
  ['Из дома (U)','From the house (U)',inside],['С парома (7)','From the ferry (7)',()=>aboard(1)],['С шара (8)','From the balloon (8)',()=>aboard(2)]
 ])[pos];
 return {id:'today',map,day:d,title:()=>placeTitle(map)+' · '+words(cond[0],cond[1]),hint:()=>words(who[0],who[1])+' · '+words(cond[0],cond[1]),match:()=>cond[2]()&&who[2]()};
}
function loadBook(){
 try{
  const v=JSON.parse(localStorage.getItem(albumKeyName)||'null');
  const valid=s=>s&&typeof s.pic==='string'&&s.pic.startsWith('data:image/jpeg;base64,')&&(cardSites.includes(s.map)||s.map==='baikal')&&Number.isFinite(s.date);
  if(!v){saveBook();return}
  for(const key of ['stamps','last','until'])if(Number.isSafeInteger(v[key]))book[key]=v[key];
  if(valid(v.daily))book.daily=v.daily;
  if(Number.isInteger(v.frame)&&v.frame>=0&&v.frame<4)book.frame=v.frame;
  if(Array.isArray(v.recent))book.recent=v.recent.filter(valid).slice(0,5);
  for(const m of missions)if(valid(v.shots?.[m.id]))book.shots[m.id]=v.shots[m.id]
 }catch{localOnly=true}
}
function saveBook(){
 try{localStorage.setItem(albumKeyName,JSON.stringify(book));localOnly=false}
 catch{localOnly=true}
}
const cardCount=()=>Object.keys(book.shots).length;
const framesAlbum=[
 ['Слоновая кость','Ivory','#f9f4e7','#1f383a'],
 ['Киноварь','Vermilion','#933c30','#fff0d3'],
 ['Индиго','Indigo','#243b61','#ffedc7'],
 ['Шалфей','Sage','#d3e2d4','#1d423c']
];
function renderFrames(){
 const select=$('frameSelect');select.replaceChildren();
 $('frameTitle').textContent=words('Бумага открытки','Postcard paper');
 framesAlbum.forEach(([ru,en,paper,ink],i)=>{
  const o=document.createElement('option');
  o.value=String(i);o.disabled=book.stamps<i&&cardCount()<4*i;
  const n=words(ru,en);
  o.textContent=n+(o.disabled?words(' · марки ',' · stamps ')+i+words(' или фото ',' or photos ')+4*i:'');
  o.style.background=paper;o.style.color=ink;select.append(o)
 });
 select.value=String(book.frame);
 const palettes=framesAlbum[book.frame];select.style.background=palettes[2];select.style.color=palettes[3]
}
const lifetimeSky=()=>!isPortal||book.stamps>=3||cardCount()===12;
const canGlow=()=>lifetimeSky()||book.until>calendarNow();
const glowPower=()=>auroraOn?dusk*clamp(1-shroud*1.14):0;
let skyBefore=null;
function endAurora(){
 const old=skyBefore;skyBefore=null;auroraOn=false;
 if(old&&env.weather===0&&abs(env.hour-23)<.00001&&!modeTime&&hrsTarget===null){
  const paused=motion.paused;env.hour=old.hour;setTimeMode(old.mode);setWeather(old.sky);if(paused)setPause(true);hrsTarget=old.target;status()
 }
 cachedTag=null;needsDraw=true
}
function beginAurora(){
 if(!canGlow())return;
 endNightRun();
 if(arriving)depart(true);
 if(!auroraOn||env.weather!==0||abs(env.hour-23)>.00001)skyBefore={hour:env.hour,mode:modeTime,sky:env.weather,target:hrsTarget};
 panels();setTimeMode(0);setWeather(0);hrsTarget=null;env.hour=23;
 if(isDome()){openDome(3)}else if(aboard()){seat.tilt=.216;seat.scope=false;seat.zoom=seat.lens=1}
 auroraOn=true;needsDraw=true;cachedTag=null;
 if(!endless&&!inside()&&!aboard()){setMode('free');Object.assign(cam,homeView(),{pitch:.135});transition=null}
 status();notify(words('Северное сияние · посмотри на небо','Northern lights · look up'))
}
function startCard(m){
 if(travelling)return;
 panels();activeCard=m;selectedCard=null;
 if(tripKey()!==m.map){pendingTrip=m.map;switchPlace(tripValue(m.map));return}
 enterCard()
}
function enterCard(){
 pendingTrip=null;
 if(arriving)depart(!endless);
 if(endless&&!aboard())board(0);
 if(!endless&&!flightShot()){setMode('free');Object.assign(cam,homeView())}
 if(endless&&drive.line===0)setRailSpeed(60);
 if(activeCard?.id==='11')route.stops=$('stops').checked=true;
 if(motion.paused)setPause(false);
 if($('ui').classList.contains('gone'))hideUI();
 syncGoal()
}
function syncGoal(){
 const b=$('photoGoal'),m=activeCard;
 b.hidden=!m||arriving||tripKey()!==m.map;
 if(b.hidden)return;
 const ok=m.match(),msg=(ok?words('Снимай · J','Take photo · J'):m.hint()+' · J');
 if(b.textContent!==msg)b.textContent=msg;
 b.classList.toggle('ready',ok);
}
function bookTick(now){
 if(!document.documentElement)return;
 if(now>bookCheck){
  bookCheck=now+1200;checkPasses();
  if(book.until&&book.until<=calendarNow()){book.until=0;if(auroraOn&&!lifetimeSky())endAurora();needsDraw=true;cachedTag=null;saveBook();renderAlbum()}
  if(albumDay!==todayNumber()){
   if(activeCard?.id==='today')activeCard=null;
   selectedCard=null;renderAlbum()
  }
 }
 if(activeCard||!$('photoGoal').hidden)syncGoal()
}
function collectPhoto(paper){
 const c=document.createElement('canvas'),s=Math.min(1,540/paper.width,360/paper.height);
 c.width=Math.round(paper.width*s);c.height=Math.round(paper.height*s);
 c.getContext('2d').drawImage(paper,0,0,c.width,c.height);
 const shot={map:tripKey(),date:calendarNow(),pic:c.toDataURL('image/jpeg',.77)};
 if(!isPortal)lastPaper={id:shot.date,canvas:paper};
 book.recent.unshift(shot);book.recent.length=Math.min(5,book.recent.length);
 let result='';
 if(!arriving){
  const matches=m=>m.map===shot.map&&!book.shots[m.id]&&m.match();
  const found=activeCard&&activeCard.id!=='today'&&matches(activeCard)?activeCard:missions.find(matches);
  if(found){book.shots[found.id]=shot;result=found.title()+' · '+cardCount()+'/12'}
  const daily=dailyCard();
  if(book.last!==daily.day&&daily.map===shot.map&&daily.match()){
   book.last=daily.day;book.stamps++;book.daily=shot;
   result=words('Кадр дня · марка получена','Daily photo · stamp earned')+(book.stamps===3?words(' · Сияние открыто',' · Northern lights unlocked'):'')
  }
  if(activeCard?.map===shot.map&&activeCard.match())activeCard=null;
  else if(activeCard?.map===shot.map&&!result)result=words('Снимок в альбоме · проверь условия кадра','Photo saved · check your photo brief')
 }
 selectedCard=null;saveBook();renderAlbum();
 return localOnly?words('Фото только в этой вкладке','Photo kept in this tab only'):result||words('Снимок в альбоме','Photo saved to album')
}
function bookButton(parent,label,fn,cls=''){
 const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=fn;parent.append(b);return b
}
function bookImage(parent,shot,alt){
 const img=document.createElement('img');img.src=shot.pic;img.alt=alt;parent.prepend(img)
}
function renderAlbum(){
 if(!document.documentElement)return;
 const daily=dailyCard(),done=book.last===daily.day,stamp=words('Марки','Stamps');
 albumDay=daily.day;
 tip('albumKey',words('Альбом · 9','Album · 9'));
 $('albumCaption').textContent=words('Альбом','Album')+'  '+cardCount()+'/12';
 renderFrames();
 $('bookName').textContent=words('Открытки','Postcards');
 const featured=$('daily'),grid=$('albumGrid'),detail=$('albumDetail'),tabs=$('editions'),bar=$('auroraBar');
 for(const el of [featured,grid,detail,tabs,bar])el.replaceChildren();
 const badge=document.createElement('small');badge.textContent=words('Кадр дня','Daily photo')+'   /   '+new Date(daily.day*dayMs).toLocaleDateString(english()?'en-GB':'ru-RU',{timeZone:'UTC',day:'numeric',month:'long'});
 const caption=document.createElement('strong');caption.textContent=daily.title();
 const brief=document.createElement('span');brief.textContent=daily.hint();
 featured.append(badge,caption,brief);
 bookButton(featured,done?words('Марка получена','Stamp earned'):words('Начать','Set out'),()=>{
  if(done&&book.daily){selectedCard={shot:book.daily,label:daily.title()};renderAlbum()}
  else startCard(daily)
 },'cream');
 $('collected').textContent=words('Коллекция','Collection')+'  '+cardCount()+'/12';
 $('stamps').textContent=stamp+'  '+book.stamps;
 const tabLabels=[...cardSites.map(k=>placeTitle(k)),words('Последние','Recent')];
 tabLabels.forEach((v,i)=>selectButton(bookButton(tabs,v,()=>{albumTab=i;selectedCard=null;renderAlbum()}),i===albumTab));
 const recent=albumTab===4;
 const entries=recent?book.recent.map(shot=>({shot,label:placeTitle(shot.map)})):missions.filter(m=>m.map===cardSites[albumTab]).map(m=>({m,shot:book.shots[m.id],label:m.title()}));
 for(const item of entries){
  const {m,shot,label}=item;
  const b=bookButton(grid,label,()=>{selectedCard=item;renderAlbum()},shot?'print':'blank');
  if(shot)bookImage(b,shot,label);
  else b.insertAdjacentHTML('afterbegin',icon('photo'));
  if(m&&activeCard===m)b.classList.add('on')
 }
 if(!entries.length)grid.textContent=words('Нажми J в пути. Здесь останутся пять последних снимков.','Press J on a journey. Your five latest shots will appear here.');
 if(!selectedCard&&!recent){
  const item=entries.find(x=>activeCard===x.m)||entries.find(x=>!x.shot);
  if(item)selectedCard=item
 }
 detail.hidden=!selectedCard;
 if(selectedCard){
  const {m,shot,label}=selectedCard;
  const info=document.createElement('div'),heading=document.createElement('b');
  heading.textContent=label;info.append(heading);
  const hint=document.createElement('p');
  hint.textContent=shot?placeTitle(shot.map)+' · '+new Date(shot.date).toLocaleDateString(english()?'en-GB':'ru-RU'):m.hint();
  info.append(hint);detail.append(info);
  if(shot){
   bookImage(detail,shot,label);
   if(!isPortal)bookButton(detail,words('Скачать фото','Download photo'),()=>{
    const link=document.createElement('a'),png=lastPaper?.id===shot.date;link.download='Elsewhere-'+shot.date+(png?'.png':'.jpg');link.href=png?lastPaper.canvas.toDataURL('image/png'):shot.pic;link.click()
   },'outline')
  }
  else bookButton(detail,activeCard===m?words('Отменить','Cancel'):words('Выбрать','Choose'),()=>{
   if(activeCard===m){activeCard=null;renderAlbum();return}
   startCard(m)
  },'outline')
 }
 if(activeCard&&selectedCard?.m!==activeCard)bookButton(detail,words('Снять цель','Clear goal'),()=>{activeCard=null;selectedCard=null;renderAlbum()},'clearGoal');
 if(activeCard)detail.hidden=false;
 const s=document.createElement('span');
 const full=lifetimeSky();
 s.textContent=words('Северное сияние','Northern lights');
 const sub=document.createElement('small');
 sub.textContent=full?words('Ясная ночь в любой локации','A clear night on any map'):canGlow()?words('До ','Until ')+new Date(book.until).toLocaleString(english()?'en-GB':'ru-RU',{hour:'2-digit',minute:'2-digit',day:'numeric',month:'short'}):words('Навсегда за 3 марки или 12 открыток','Keep forever with 3 stamps or 12 postcards');
 s.append(sub);bar.append(s);
 if(canGlow())bookButton(bar,auroraOn&&nightShot()&&env.weather===0?words('Выключить','Turn off'):words('Посмотреть','View'),()=>{
  if(auroraOn&&nightShot()&&env.weather===0){endAurora();renderAlbum()}
  else beginAurora()
 },'outline');
 else if(platformSDK?.adv?.showRewardedVideo&&!localOnly)bookButton(bar,words('Смотреть рекламу · сияние на 24 ч','Watch ad · lights for 24h'),playSkyAd,'outline').disabled=adPlaying;
 $('albumNote').textContent=localOnly?words('Хранилище недоступно. Снимки останутся в этой вкладке.','Storage unavailable. Photos stay in this tab only.'):words('Нажми J или значок камеры, когда кадр готов. Каждый день в 00:00 UTC появляется новое задание. Марки не сгорают.','Press J or use the camera when ready. A new brief arrives daily at 00:00 UTC. Stamps never expire.');
 syncGoal()
}
function bindBook(){
 if(!document.documentElement)return;
 loadBook();albumTab=baikal?4:cardSites.indexOf(tripKey());
 $('frameSelect').onchange=e=>{book.frame=+e.target.value;saveBook();renderFrames()};
 $('language').onchange=e=>changeLanguage(e.target.value);
 $('localeButton').onclick=()=>changeLanguage(words('en','ru'));
 renderAlbum()
}
