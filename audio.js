'use strict';
// Separate crossfaded field loops for the two locations and precipitation.
// Audio resources are only allocated after the first explicit unmute.
const onBoardFiles={horn:'rail.wav',radio:'station.mp3'};
function soundscape(){
 const ac=new (window.AudioContext||window.webkitAudioContext)();
 const master=ac.createGain(),safety=ac.createDynamicsCompressor(),airFilter=ac.createBiquadFilter();
 master.gain.value=0;
 safety.threshold.value=-12;safety.knee.value=12;safety.ratio.value=3.5;safety.attack.value=.008;safety.release.value=.38;
 airFilter.frequency.value=14200;airFilter.Q.value=-3;
 airFilter.connect(safety);safety.connect(master);master.connect(ac.destination);
 const data=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),ch=data.getChannelData(0);
 for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1;
 function panNode(value=0){
  if(!ac.createStereoPanner)return ac.createGain();
  const p=ac.createStereoPanner();p.pan.value=value;return p
 }
 function track(key,rate){
  const bus=ac.createGain(),panner=panNode();bus.gain.value=0;bus.connect(panner);panner.connect(airFilter);
  const bytes=Uint8Array.from(atob(fieldTracks[key]),v=>v.charCodeAt(0));
  ac.decodeAudioData(bytes.buffer).then(audio=>{
   const player=ac.createBufferSource();player.buffer=audio;player.loop=true;player.playbackRate.value=rate;
   player.connect(bus);player.start(0,Math.random()*audio.duration*.42)
  }).catch(()=>notify(tr('Браузер не смог открыть один из фоновых звуков')));
  return {gain:bus.gain,pan:panner.pan}
 }
 function texture(freq,mode){
  const player=ac.createBufferSource(),filter=ac.createBiquadFilter(),bus=ac.createGain(),stereo=panNode();
  player.buffer=data;player.loop=true;filter.type=mode;filter.frequency.value=freq;filter.Q.value=1.2;
  bus.gain.value=0;player.connect(filter);filter.connect(bus);bus.connect(stereo);stereo.connect(airFilter);
  player.start(0,Math.random()*2);
  return {gain:bus.gain,pan:stereo.pan,freq:filter.frequency}
 }
 const echo=ac.createDelay(1),tail=ac.createGain(),damp=ac.createBiquadFilter();
 echo.delayTime.value=.315;tail.gain.value=.18;damp.frequency.value=1800;
 echo.connect(damp);damp.connect(tail);tail.connect(airFilter);tail.connect(echo);
 const distance=p=>p?hypot(p.x-cam.x,p.z-cam.z,p.y-cam.y):2500;
 const pan=p=>p?clamp(((p.x-cam.x)*cy-(p.z-cam.z)*sy)/(distance(p)+30),-.92,.92):0;
 let lastSplash=-1;
 // Load the two onboard samples independently, only on request.
 const library={};
 function sample(id){
  if(!library[id])library[id]=(async()=>{
   let bytes,url=onBoardFiles[id];
   if(url.startsWith('data:'))bytes=Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),v=>v.charCodeAt(0)).buffer;
   else{
    const response=await fetch(url);
    if(!response.ok)throw Error('audio');
    bytes=await response.arrayBuffer()
   }
   return ac.decodeAudioData(bytes)
  })().catch(()=>{delete library[id];return null});
  return library[id]
 }
 let liveHorn=null,music=null,stationSerial=0;
 function releaseHorn(immediate=false){
  const voice=liveHorn;
  if(!voice)return;
  liveHorn=null;voice.released=true;
  if(!voice.players){voice.cancel=immediate;return}
  const when=immediate?ac.currentTime:Math.max(ac.currentTime,voice.start+.14);
  voice.gain.gain.setTargetAtTime(0,when,.034);
  for(const src of voice.players)src.stop(when+.25)
 }
 async function startHorn(){
  if(liveHorn)return;
  const voice=liveHorn={};
  const buf=await sample('horn');
  if(voice.cancel||!inCab()||motion.paused||document.hidden||!+$('volume').value||voice.released&&liveHorn)return;
  if(!buf){if(liveHorn===voice)liveHorn=null;notify(tr('Не удалось загрузить гудок'));return}
  const bus=voice.gain=ac.createGain(),t=voice.start=ac.currentTime;
  bus.connect(airFilter);bus.connect(echo);
  bus.gain.setValueAtTime(0,t);bus.gain.linearRampToValueAtTime(.76*mixLevels.carsMix,t+.031);
  voice.players=[];
  for(const [rate,amp,delay] of [[1,.79,0],[.852,.53,.035]]){
   const src=ac.createBufferSource(),g=ac.createGain();
   src.buffer=buf;src.loop=true;src.loopStart=.72;src.loopEnd=buf.duration;
   src.playbackRate.value=rate;g.gain.value=amp;
   src.connect(g);g.connect(bus);src.start(t+delay);voice.players.push(src)
  }
  if(voice.released){liveHorn=voice;releaseHorn()}
 }
 async function tune(on){
  const serial=++stationSerial;
  const t=ac.currentTime;
  if(music){
   music.level.gain.setTargetAtTime(0,t,.10);music.src.stop(t+.8);music=null
  }
  if(!on)return;
  const buf=await sample('radio');
  if(serial!==stationSerial)return;
  if(!buf){seat.radio=false;refreshMode();notify(tr('Не удалось загрузить мелодию'));return}
  const src=ac.createBufferSource(),lp=ac.createBiquadFilter(),level=ac.createGain(),stereo=panNode();
  lp.type='lowpass';lp.frequency.value=5600;
  src.buffer=buf;src.loop=true;
  src.connect(lp);lp.connect(level);level.connect(stereo);stereo.connect(safety);
  level.gain.value=0;src.start();
  music={src,level,stereo,lp};positionMusic()
 }
 function positionMusic(){
  if(!music)return;
  const t=ac.currentTime;
  music.level.gain.setTargetAtTime((inside()?.77:seat.other?.84:.28)*mixLevels.musicMix,t,.23);
  music.lp.frequency.setTargetAtTime(inside()?6700:seat.other?5600:1900,t,.23);
  music.stereo.pan?.setTargetAtTime(inside()?(musicOnly()?0:.86*sin(-retreat.pan-.526)):.43*sin(-seat.pan-(seat.other?.56:2.86)),t,.09)
 }
 function event(i,side,level=1){
  let t=ac.currentTime;
  const scale=level*([9,14].includes(i)?mixLevels.rainMix:[0,1,7].includes(i)?mixLevels.carsMix:i===8?1:mixLevels.forestMix);
  if(scale<.001)return;
  if(i===6){if(t-lastSplash<.16)return;lastSplash=t}
  let pos=i===5?{x:japan?65:greek?49:132,y:40,z:japan?-170:greek?-402:-282}:subjects[i]?.pos;
  let stereo=panNode(side??pan(pos));
  stereo.connect(airFilter);stereo.connect(echo);
  function partial(f,amp,delay,attack,decay,end=f){
   let tone=ac.createOscillator(),bus=ac.createGain(),start=t+delay;
   tone.frequency.value=f;tone.frequency.setValueAtTime(f,start);tone.frequency.exponentialRampToValueAtTime(end,start+attack+decay*.38);
   bus.gain.setValueAtTime(0,start);
   bus.gain.linearRampToValueAtTime(amp*scale,start+attack);bus.gain.exponentialRampToValueAtTime(.00002,start+attack+decay);
   tone.connect(bus);bus.connect(stereo);tone.start(start);tone.stop(start+attack+decay+.03)
  }
  function noiseBurst(freq,peak,attack,tail,delay=0){
   let player=ac.createBufferSource(),b=ac.createBiquadFilter(),vol=ac.createGain(),start=t+delay;
   b.type='bandpass';b.frequency.value=freq;b.Q.value=.78;
   vol.gain.setValueAtTime(0,start);vol.gain.linearRampToValueAtTime(peak*scale,start+attack);
   vol.gain.exponentialRampToValueAtTime(.00005,start+attack+tail);
   player.buffer=data;player.loop=true;player.connect(b);b.connect(vol);vol.connect(stereo);
   player.start(start,.4);player.stop(start+attack+tail+.03)
  }
  if(i===9){
   noiseBurst(84,.81,.21,5.25);noiseBurst(173,.32,.17,3.8,.33);noiseBurst(72,.71,.24,3.7,1.06)
  }else if(i===10){
   if(japan&&inside()){
    for(let n=0;n<11;n++)noiseBurst(n%2?1740:2350,.043,.034,.082,n*.099);
    partial(1060,.03,1.18,.002,.25)
   }else{
    noiseBurst(greek?840:1080,.114,.081,1.63);for(let k=0;k<8;k++)partial(412+k*39,.023,k*.103,.015,.083,616+k*34)
   }
  }else if(i===11){
   noiseBurst(430,.096,.047,.55);noiseBurst(184,.167,.006,.136,.284)
  }else if(i===12){
   partial(1783,.037,0,.005,2.4);partial(3464,.013,.002,.006,.61);partial(1823,.009,.032,.01,1.6)
  }else if(i===13){
   noiseBurst(402+Math.random()*1803,.04+Math.random()*.092,.001,.04+Math.random()*.11)
  }else if(i===14){
   noiseBurst(mix(1015,2153,retreat.aperture),.037,.002,.082);
   partial(669+Math.random()*235,.009,0,.003,.065,421)
  }else if(i===8){noiseBurst(880,.091,.004,.065);noiseBurst(1200,.041,.002,.07,.07)}
  else if(i===7){
   noiseBurst(255,.18,.009,.19);noiseBurst(315,.12,.008,.15,.127/motion.rate)
  }else if(i===5&&japan){
   noiseBurst(210,.095,.006,.56);
   for(let [f,a,r] of [[109,.145,8.6],[110.2,.056,7],[231,.075,6.4],[308,.028,5.6],[388.6,.02,3.98],[638,.009,2.1]])partial(f,a,0,.025,r)
  }else if(i===5&&!greek){
   for(let strike of [0,1.52])for(let [f,a,r] of [[211,.071,4.2],[422,.108,5.1],[505,.032,3.8],[631,.021,2.1],[862,.036,2.52],[1145,.012,1.16],[1734,.007,.76]]){
    partial(f,a*(strike?.65:1),strike,.011,r);
    partial(f*1.003,a*.46,strike+.012,.018,r*.94)
   }
  }else if(i===6){
   noiseBurst(980,.23,.012,.51);
   partial(358,.11,0,.009,.29,166);partial(560,.05,.082,.009,.21,860)
  }else if(i===3){
   for(let n=0;n<4;n++)partial(greek?1190:1820,.028,n*.19,.027,.29,greek?710:2410)
  }else if(i===0&&!greek||i===1){
   const f=i?123:339;
   for(let h of [1,1.51,2,3,4])partial(f*h,.083/h,0,.11,i?1.82:1.55,f*h*.982);
   noiseBurst(920,.054,.15,1.15)
  }else if(i===2)noiseBurst(310,.62,.34,2.62);
  else if(i===5){noiseBurst(520,.39,.61,3.9);noiseBurst(1750,.164,1.35,2.96)}
  else{noiseBurst(1420,.19,.04,.69);noiseBurst(980,.13,.06,.74,.27)}
 }
 return {ac,startHorn,releaseHorn,positionMusic,tune,master:master.gain,filter:airFilter.frequency,air:texture(255,'lowpass'),rail:texture(164,'bandpass'),motor:texture(95,'bandpass'),rumble:texture(89,'lowpass'),lake:track('lake',.96),sea:track('sea',1),rain:track('rain',.98),fire:texture(285,'lowpass'),roof:texture(621,'bandpass'),distance,pan,event}
}
function setVolume(n){
 if(!n)releaseSignal();
 if(n&&!sound)try{sound=soundscape()}catch{notify(tr('Звук недоступен в этом браузере'));return}
 if(n){storedVolume=n;if(!blockedByPlatform()&&sound.ac.state==='suspended')sound.ac.resume().catch(()=>{})}
 $('volume').value=n;$('volumeValue').textContent=n?n+'%':tr('Выкл.');
 tip('sound',(n?tr('Выключить'):tr('Включить'))+tr(' звук · M'));changeIcon('sound',n?'volume':'mute');selectButton($('sound'),n>0);
 ambience()
}
function ambience(){
 if(!sound)return;
 let ac=sound.ac,t=ac.currentTime,n=(motion.paused||blockedByPlatform()||document.hidden&&!ambient.on)?0:+$('volume').value*.01*ambient.gain;
 if(n>0&&ac.state==='suspended')ac.resume().catch(()=>{});
 const aim=(p,value,s=.4)=>p?.setTargetAtTime(value,t,s);
 aim(sound.master,n,.077);
 if(n===0&&!sound.suspending&&ac.state==='running'){
  sound.suspending=true;setTimeout(()=>{sound.suspending=false;if(!+$('volume').value||motion.paused||blockedByPlatform()||document.hidden&&!ambient.on)ac.suspend().catch(()=>{})},460)
 }
 if(!n)return;
 sound.positionMusic();
 const exposure=inside()?mix(.36,.93,retreat.aperture):1,view=inside()?retreat.pan:cam.yaw;
 const {forestMix,carsMix,rainMix}=mixLevels;
 let intensity=volcanicHeat()*sqrt(forestMix);
 aim(sound.rumble.gain,intensity*intensity*(.77+.22*sin(clock*1.6)+.06*cos(clock*7.7))*exp(-sound.distance(vent)/460),.52);
 aim(sound.rumble.pan,sound.pan(vent),.3);
 let water=(endless?(landmark(route.index)===1?.37:0):1)*(inCab()?.18:1)*(.31+.8*exp(-cam.y/153))*(1-env.flakes*.45)*(1-env.rain*.49);
 const surf=water*forestMix*exposure,showers=env.rain*(endless?1-route.dark:1)*rainMix;
 aim(sound.lake.gain,greek||baikal?0:surf,.64);aim(sound.sea.gain,greek?surf*1.16:0,.64);aim(sound.rain.gain,1.13*showers*exposure,.47);
 const side=inside()?-.67*sin(view):sound.pan({x:0,z:0,y:0})*.61;
 aim(sound.lake.pan,side,.16);aim(sound.sea.pan,side,.16);aim(sound.rain.pan,inside()?-.6*sin(view):.28*sin(env.bearing-cam.yaw),.15);
 aim(sound.roof.gain,inside()||inCab()?.151*showers:0,.38);aim(sound.roof.freq,greek?691:endless?565:japan?389:277);
 aim(sound.fire.gain,inside()&&alpine()&&retreat.hearth?.161*forestMix:0,.34);aim(sound.fire.pan,.89*sin(-.864-view),.11);
 aim(sound.filter,max(1450,(inside()?mix(3260,14400,retreat.aperture):inCab()?6100:14400)*(1-.82*env.snow-.08*env.mist)),.47);
 aim(sound.air.gain,forestMix*exposure*(.093+.04*sin(clock*.45)+cam.y*.00061+env.flakes*.15+.034*env.cloud),.62);
 aim(sound.air.pan,.47*sin(env.bearing-cam.yaw),.32);
 const engine=subjects[0].pos,boat=subjects[1].pos,pan=sound.pan;
 aim(sound.rail.gain,greek||baikal?0:carsMix*(endless?(landmark(route.index)===1?1.32:1):exposure)*min(1.23,sqrt(trainVelocity()*.069))*(endless?1+.66*route.dark:1)*(.41+.064*sin((endless?route.metres:drive.travel)*.54))*exp(-sound.distance(engine)/113),.11);
 aim(sound.rail.pan,pan(engine),.19);aim(sound.rail.freq,105+trainVelocity()*4.1+11*cos(clock*1.2));
 if(baikal){
  aim(sound.motor.gain,exposure*carsMix*(.018+.016*team.pace)*(1+.23*sin(team.stride*2))*exp(-sound.distance(engine)/32),.15);
  aim(sound.motor.freq,1320);aim(sound.motor.pan,pan(engine),.18);return
 }
 aim(sound.motor.freq,95);
 if(endless){aim(sound.motor.gain,0);return}
 aim(sound.motor.gain,carsMix*exposure*.32*exp(-sound.distance(boat)/106),.15);aim(sound.motor.pan,pan(boat),.18)
}
function toggleVolume(){setVolume(+$('volume').value?0:storedVolume)}

