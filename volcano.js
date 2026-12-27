'use strict';
// A single folded basalt surface shared by the glowing vent, close-up
// terrain and the mirror pass. Streams follow its ridges down to the sea.
const vent={x:30,y:105,z:72,stage:2,rock:null,rain:false};
const eruption=()=>greek&&env.weather===5?vent.stage:0;
const volcanicHeat=()=>[0,.34,.73,1][eruption()]*(.95+.034*sin(3.2*clock)+.016*sin(clock*7.7));
function volcanoUI(){
 Array.from($('stages').children).forEach((el,i)=>selectButton(el,i===vent.stage));
 $('stageNote').textContent=[tr('Остров спит. Над кратером поднимается тонкая струйка пара.'),tr('Кратер тлеет. В сумерках над островом видно зарево.'),tr('Лава стекает по склонам. У воды клубится пар.'),tr('Над кратером взлетают раскалённые камни и поднимается столб пепла.')][vent.stage]
}
function volcanoView(){
 return {x:-78,y:70,z:-264,yaw:atan2(108,336),pitch:.011}
}
function watchVolcano(close){
 if(!greek)return;
 setMode('free');Object.assign(cam,volcanoView());keys.clear();transition=null;
 if(!close)panels('weatherPanel');
 needsDraw=true
}
const cones=96,stepsDown=21;
function basalt(j,t){
 const a=TAU*j/cones;
 const b=a+.069*sin(10*t+a*3)+.038*sin(19*t+.89*a*2)*sin(a*.5)**2;
 const fold=sin(9*a+.7)+.63*cos(13*a)+.46*sin(21*a-.1);
 const r=15.4+92*Math.pow(t,1.27)+(2.1+3.45*t)*fold+8*sin(a*3+1)*t;
 let x=vent.x+r*sin(b),z=vent.z+r*cos(b);
 let y=(104+sin(a*5)*3.2+sin(a*11)*2+3.4*cos(a*3.0)+1.55*sin(a*23))*(1-t);
 y+=sin(t*PI)*((noise(x*.11,z*.073)-.5)*6+fold*2.7);
 return [x,y,z]
}
function volcanicFloor(x,z){
 let d=hypot(x-vent.x,z-vent.z);
 if(d>=134)return 0;
 let n=atan2(x-vent.x,z-vent.z)*cones/TAU;
 let lo=0,hi=1;
 for(let j=0;j<7;j++){
  const t=(lo+hi)*.5,p=basalt(n,t);
  if(hypot(p[0]-vent.x,p[2]-vent.z)<d)lo=t;else hi=t
 }
 return max(0,basalt(n,lo)[1]+7*step(136,102,d))
}
function lavaAxis(k,i){
 return [3,20,36,47,56,70,83][k]+sin(.67*i+3*k)*.82+.58*sin(i*.36+k)+.29*sin(i*1.47+2*k)
}
function shapeVolcano(){
 let grid=[],rock=[];
 for(let i=0;i<=stepsDown;i++){
  grid.push(Array.from({length:cones},(_,j)=>basalt(j,i/stepsDown)))
 }
 for(let i=0;i<stepsDown;i++)for(let j=0;j<cones;j++){
  const a=grid[i][j],b=grid[i][(j+1)%cones],c=grid[i+1][(j+1)%cones],d=grid[i+1][j];
  const t=(i+.5)/stepsDown;
  let stone=fade(hex(0x483e40),hex(0x867263),t);
  if(t>.54)stone=fade(stone,hex(0x655e43),.48*noise(a[0]*.05,a[2]*.075));
  let p=TAU*j/cones;
  const light=clamp(.83+.25*sin(p)-.1*cos(2*p)+.19*sin(9*p)+.16*cos(13*p)+.18*(dice(j,i)-.5),.44,1.36);
  let proximity=0,flow=0;
  for(let k=0;k<7;k++){
   let edge=abs(j+.5-lavaAxis(k,i+.5));
   if(edge<4&&1/(1+edge*edge)>proximity){proximity=1/(1+edge*edge);flow=k}
  }
  rock.push({a,b,c,d,base:tint(stone,light),edge:proximity,flow,t})
 }
 vent.rock=rock;vent.grid=grid;
 const positions=new Float32Array(rock.length*18);
 let n=0;
 for(let q of rock)for(let pt of [q.a,q.b,q.c,q.a,q.c,q.d])for(let f of pt)positions[n++]=f;
 vent.skin={x:vent.x,z:vent.z,r:138,range:2600,vert:positions,tint:new Uint32Array(rock.length*2),lamp:new Uint8Array(rock.length*2)}
}
function channel(i,f,h){
 // Interpolate on the same triangle as the underlying rock.
 const n=floor(f),row=min(stepsDown-1,floor(i)),index=(n+cones)%cones;
 const q=vent.rock[row*cones+index],u=f-n,v=i-row;
 const p=u>v?q.b:q.d,s=min(u,v),r=abs(u-v);
 const a=q.a,c=q.c;
 return [a[0]+(c[0]-a[0])*s+(p[0]-a[0])*r,a[1]+(c[1]-a[1])*s+(p[1]-a[1])*r+h,a[2]+(c[2]-a[2])*s+(p[2]-a[2])*r]
}
function magma(){
 if(!vent.rock)shapeVolcano();
 const stage=eruption(),heat=volcanicHeat(),peak=stage===3;
 const dark=1-step(-.13,.14,.15+.78*cos((env.hour-12.65)*TAU/24))*(1-.33*env.rain);
 const day=1-dark;
 let flows=[0,0,0,0,0,0,0];
 if(stage>=2)for(let k=0;k<7;k++)
  flows[k]=peak?1:([1,.83,1,1,.65,1,.91][k]+.06*sin(.61*clock+k));
 const fire=hex(0xff4311),core=hex(0xffdb55),basin=hex(0xff8114);
 origin();meshes.push(vent.skin);
 if(!stage&&vent.cold){meshes.push(vent.cold);return}
 if(stage)vent.cold=null;
 const cols=vent.skin.tint;vent.skin.lamp.fill(stage?16:0);
 let n=0;
 for(let q of vent.rock){
  let light=heat*(.37+dark*.63)*(exp(-q.t*10)*1.13+(flows[q.flow]>q.t?q.edge*.94:0));
  let c=q.base;
  if(stage){
   c=graded(c,.24+.76*day,.32+.68*day,.46+.54*day);
   c=fade(c,fire,clamp(light*.72))
  }
  cols[n++]=c;cols[n++]=tint(c,.87+.11*sin(q.a[0]))
 }
 group(vent.x,vent.z,139);
 const bowl=[vent.x,94,vent.z];
 for(let j=0;j<cones;j++){
  const a=vent.grid[0][j],b=vent.grid[0][(j+1)%cones];
  const rim=p=>[mix(p[0],vent.x,.22),stage===0?87:min(p[1]-.44,95+stage),mix(p[2],vent.z,.22)];
  let c=rim(a),d=rim(b);
  quad(a,b,d,c,stage?fade(hex(0x762619),basin,heat):hex(0x302831),stage?16:0);
  face(c,d,bowl,stage?fade(basin,core,.47+.41*sin(4*clock+j)):hex(0x27232b),stage?16:0)
 }
 if(!stage){vent.cold=current;return}
 for(let k=0;k<7;k++){
  const stream=flows[k],length=stage===1?1:Math.round(min(1,stream)*stepsDown);
  for(let m=0;m<length*3;m++){
   const j=m/3,end=(m+1)/3,a=lavaAxis(k,j),b=lavaAxis(k,end);
   const rate=sin(j*1.6-clock*3.14+k)*.5+.5;
   const width=i=>(peak?1:.73)*(.95-.63*i/stepsDown)*(.83+.17*sin(i*1.13-clock*1.26+k));
   for(let layer=0;layer<3;layer++){
    const w=[1.35,.86,.41][layer],h=.44+.26*layer,l=w*width(j),r=w*width(end);
    const c=layer===0?hex(0xb82e0c):layer===1?fade(fire,basin,rate):fade(basin,core,.36+rate*.64);
    quad(channel(j,a-l,h),channel(j,a+l,h),channel(end,b+r,h),channel(end,b-r,h),c,16)
   }
  }
 }
 if(!peak)return;
 // Independent bursts, with hot trails shortening as the fragments cool.
 for(let j=0;j<116;j++){
  let a=dice(j,811)*TAU,v=3.1+10*dice(j,812),up=19+25*dice(j,813);
  const dur=up*.205+2.25,t=wrap(clock/dur+dice(j,814))*dur,y=101+t*(up-4.9*t);
  if(y<1)continue;
  const radius=(.32+1.05*dice(j,815))*(1-.41*t/dur),x=vent.x+sin(a)*v*t,z=vent.z+cos(a)*v*t;
  const h=t/dur,c=fade(core,fire,clamp(h*1.28));
  let A=[x-radius,y,z],B=[x+radius,y,z],C=[x,y+radius,z+radius],D=[x,y-radius,z-radius];
  let E=[x,y+radius*.59,z-radius];
  face(A,C,B,c,16);face(B,C,D,basin,16);face(A,D,C,c,16);face(A,B,E,fire,16);face(A,E,D,c,16);face(B,E,D,c,16);
  let tail=.19+.18*dice(j,816),p=[x-tail*sin(a)*v,101+(t-tail)*(up-4.9*(t-tail)),z-tail*cos(a)*v];
  face(A,B,p,fire,16);face(C,D,p,basin,16)
 }
}
// The same depth-tested particle pass handles spray, ash and rain.
// Encode the two low colour bytes in a float to retain the 8-float layout.
function volcanicAir(){
 const stage=eruption(),heat=volcanicHeat(),peak=stage===3;
 if(!vent.grid||hypot(cam.x-vent.x,cam.z-vent.z)>2100)return;
 const dark=1-daylight*(1-.36*env.rain);
 const billows=[];
 function puff(x,y,z,r,c,opacity){
  let p=project(x,y,z);
  if(p.d<2||p.y< -F*r/p.d||p.y>H+F*r/p.d||p.x<-F*r/p.d||p.x>W+F*r/p.d)return;
  let a=opacity*exp(-hazePower*p.d*.76)*step(2,r*1.16+4,p.d);
  if(a<.003)return;
  billows.push([p.x,p.y,1/p.d,F*r/p.d,c>>16,c&65535,a,2])
 }
 const count=[14,27,42,76][stage];
 for(let i=0;i<count;i++){
  const t=wrap(clock*(peak?.079:.058)+dice(i,744)),a=i*2.399+sin(t*7+i);
  const h=t*[36,59,88,166][stage],s=(peak?7:3)+t*(peak?35:13);
  let col=stage>=2?(dark>.5?0x302d38:0x544e50):0xd4d5d7;
  if(stage&&t<.26)col=dark>.5?0xd35423:0xaf8066;
  puff(vent.x+sin(a)*s+h*t*.67,105+h,vent.z+cos(a)*s,s*1.44+4,col,(stage>=2?.29:.16)*step(1,.54,t)*step(0,.14,t))
 }
 if(heat){
  puff(vent.x,109,vent.z,peak?80:60,0xfa4319,heat*(.16+.30*dark));
  puff(vent.x,108,vent.z,31,0xff7814,heat*(.26+.41*dark))
 }
 if(stage>=2){
  for(let k=0;k<7;k++){
   if(!peak&&k!==0&&k!==2&&k!==3&&k!==5)continue;
   const b=channel(stepsDown,lavaAxis(k,stepsDown),0);
   for(let i=0;i<7;i++){
    let t=wrap(clock*.23+i/7+k*.212);
    puff(b[0]+t*7+sin(i*3),1.25+t*16,b[2]+cos(i)*2.8,2.4+5.6*t,dark>.5?0xc2a49e:0xf0e7ce,.28*(1-t))
   }
  }
 }
 billows.sort((a,b)=>a[2]-b[2]);
 for(let p of billows){drops.set(p,nDrops);nDrops+=8}
}
