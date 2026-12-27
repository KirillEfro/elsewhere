'use strict';
// The portal build includes /sdk.js. The standalone game never calls an ad network.
let platformSDK=null,adPlaying=false,apiFreeze=false,lostFocus=false;
const blockedByPlatform=()=>isPortal&&(apiFreeze||adPlaying||lostFocus||document.hidden);
const playWidth=()=>isPortal?Math.min(innerWidth,2*innerHeight):innerWidth;
const playHeight=()=>isPortal?Math.min(innerHeight,2*innerWidth):innerHeight;
const sceneX=e=>e.clientX-(innerWidth-playWidth())/2;
const sceneY=e=>e.clientY-(innerHeight-playHeight())/2;
function syncSuspension(){
 if(!isPortal)return;
 if(blockedByPlatform()){
  keys.clear();drag=null;releaseSignal();
  if(sound){
   const t=sound.ac.currentTime;sound.master.cancelScheduledValues(t);sound.master.setValueAtTime(0,t);
   sound.ac.suspend().catch(()=>{})
  }
 }else if(sound)ambience();
 epoch=measured=0;needsDraw=true
}
async function bootGame(){
 let locale;
 if(isPortal){
  try{
   platformSDK=await YaGames.init();
   locale=platformSDK.environment.i18n.lang;
   platformSDK.on('game_api_pause',()=>{apiFreeze=true;syncSuspension()});
   platformSDK.on('game_api_resume',()=>{apiFreeze=false;syncSuspension()})
  }catch{platformSDK=null}
  window.addEventListener('blur',()=>{lostFocus=true;syncSuspension()});
  window.addEventListener('focus',()=>{lostFocus=false;syncSuspension()});
  document.addEventListener('visibilitychange',syncSuspension);
  for(const name of ['contextmenu','dragstart','selectstart'])document.addEventListener(name,e=>e.preventDefault());
  for(const name of ['keydown','pointerdown','wheel','click'])document.addEventListener(name,e=>{
   if(adPlaying||apiFreeze){e.preventDefault();e.stopImmediatePropagation()}
  },{capture:true,passive:false});
 }
 discoverLocale(locale||window.navigator?.language);localizePage();resetWordLists();
 subjects[2].name=tr('Воздушный шар');subjects[4].name=tr('Парусник');
 requestAnimationFrame(()=>requestAnimationFrame(init));
}
function playSkyAd(){
 if(canGlow()||localOnly)return;
 showReward(()=>{book.until=calendarNow()+dayMs;saveBook()},()=>{
  beginAurora();notify(localOnly?words('Сияние доступно в этой вкладке','Lights available in this tab'):words('Сияние открыто на 24 часа','Northern lights unlocked for 24 hours'))
 })
}
function showReward(grant,enter){
 if(!isPortal||!platformSDK?.adv?.showRewardedVideo||adPlaying||travelling)return;
 adPlaying=true;syncSuspension();
 let paid=false,closed=false;
 const finish=(failed=false)=>{
  if(closed)return;
  closed=true;adPlaying=false;syncSuspension();renderAlbum();
  expressLabels();if(paid)enter();
  else notify(failed?words('Реклама недоступна. Попробуй позже.','Ad unavailable. Try again later.'):words('Просмотр не завершён','Video not completed'))
 };
 const callbacks={
  onOpen:()=>{if(!closed)syncSuspension()},
  onRewarded:()=>{
   if(closed||paid)return;
   paid=true;grant()
  },
  onClose:()=>finish(),onError:()=>finish(true)
 };
 try{platformSDK.adv.showRewardedVideo({callbacks})?.catch?.(()=>finish(true))}catch{finish(true)}
}
