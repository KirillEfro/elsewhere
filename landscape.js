'use strict';
// A small software landscape engine. Y is up, the valley lies along +Z.
const {sin,cos,floor,abs,sqrt,max,min,exp,atan2,PI,hypot}=Math, TAU=2*PI;
const clamp=(v,l=0,h=1)=>max(l,min(v,h)), mix=(a,b,t)=>a+(b-a)*t;
const smooth=t=>(t=clamp(t),t*t*(3-2*t)), step=(a,b,v)=>smooth((v-a)/(b-a));
const wrap=v=>v-floor(v), angle=v=>TAU*(wrap(v/TAU+.5)-.5);
let greek=typeof location!=='undefined'&&['#aegean','#volcano'].includes(location.hash);
let japan=typeof location!=='undefined'&&['#japan','#haru'].includes(location.hash);
let baikal=false;
const defaultHour=()=>baikal?16.42:japan?18.12:greek?16.9:18.3;
let endless=typeof location!=='undefined'&&location.hash==='#line';
const homeView=()=>baikal?{x:-26,y:13,z:-499,yaw:.016,pitch:.009}:japan?{x:4,y:26,z:-352,yaw:0,pitch:.009}:greek?{x:0,y:45,z:-620,yaw:0,pitch:-.115}:{x:0,y:73,z:-620,yaw:0,pitch:-.048};
let seed=5236;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const rand=(a,b)=>a+random()*(b-a);
const grid=Float32Array.from({length:65536},()=>random());
function noise(x,z){
 let i=floor(x),j=floor(z),u=smooth(x-i),v=smooth(z-j);
 let a=i&255,b=i+1&255,c=(j&255)<<8,d=(j+1&255)<<8;
 return mix(mix(grid[a+c],grid[b+c],u),mix(grid[a+d],grid[b+d],u),v)
}
function ridged(x,y){return 1-abs(noise(x,y)*2-1)}
const rgb=(r,g,b)=>0xff000000|min(255,max(0,r))|min(255,max(0,g))<<8|min(255,max(0,b))<<16;
const hex=h=>rgb(h>>16&255,h>>8&255,h&255);
function tint(a,t){return rgb((a&255)*t,(a>>8&255)*t,(a>>16&255)*t)}
function fade(a,b,t){return rgb(mix(a&255,b&255,t),mix(a>>8&255,b>>8&255,t),mix(a>>16&255,b>>16&255,t))}
// All inputs to this compositor are bounded. Blend red and blue in parallel.
function composite(a,b,t){
 const w=t*256|0,A=a&16711935,B=b&16711935;
 return 0xff000000|((A+((B-A)*w>>8))&16711935)|(((a&65280)+(((b&65280)-(a&65280))*w>>8))&65280)
}
function graded(a,r,g,b){return rgb((a&255)*r,(a>>8&255)*g,(a>>16&255)*b)}
const warmWhite=hex(0xffedb5);
let canvas=document.querySelector('#view'),ctx,hardware=null;
const fxCanvas=document.querySelector('#elements'),pen=fxCanvas.getContext('2d');
let W,H,F,hz,mid,buf,pixels,Z,fx,sy,cy,clock=0,flight=0;
const cam=homeView();
const env={snow:0,flakes:0,tide:0,low:false,hour:defaultHour(),live:false,weather:0,rain:0,mist:0,band:0,wind:0,wet:0,cloud:0};
let daylight=1,gold=1,dusk=0,rain=0,fogC=0,shroud=0,sunAngle=0,sunY=0,noon=0;
let R=1,G=1,B=1,hazePower=0;
const fogTable=new Float32Array(5000),skyRow=new Uint32Array(4000);
const lut=new Int32Array(1024), shadeCache=new Map();
const skyN=4096, skyH=520, skyStep=skyN/TAU;
const clouds=new Uint8Array(1024*256),backdrops=[];
let peaks,sparkle;
// Map a ray's elevation slope to a disk, horizon on its rim and zenith
// at its centre. No finite pitch can sample beyond the final row.
const cloudRow=h=>255-255/(1+1.4*h);
function cloudDensity(c1,c2,fx,h){
 const v=cloudRow(h),k=v|0;
 return mix(mix(clouds[c1+k],clouds[c2+k],fx),
            mix(clouds[c1+k+1],clouds[c2+k+1],fx),v-k)/255
}
let cloudReady=false;
let wetX=0,wetZ=0,wetMove=0;
function wetFactor(x,z){
 return env.weather===4?step(-52,50,env.front-x*wetX-z*wetZ):0;
}
let lightAz=0,lightEl=0,lightPower=0;
function celestial(){
 const moon=sunY<-.07,hour=env.hour<12?env.hour+24:env.hour;
 lightAz=moon?angle(-.24+(hour-22)*.13):sunAngle;
 lightEl=moon?.214+.095*cos((hour-24)*.47):sunY;
 // Fraction of the disc above the distant ridgeline. Cloud cover is
 // measured at the very same sky coordinates as the visible light.
 let vis=0;
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  const a=lightAz+i*.0108,e=lightEl+j*.0108;
  if(e<.001||e<.56&&peaks[(floor(a*skyStep)&4095)*skyH+floor(e*920)])continue;
  const u=a*skyStep*.25+clock*.52,c=(floor(u)&1023)<<8;
  const bank=cloudDensity(c,(c+256)&262143,wrap(u),e);
  const cover=env.cloud*.077+shroud*.116;
  vis+=1-.83*step(.525-cover,.679-cover,bank)*step(.02,.21,e)
 }
 lightPower=vis/25*(1-shroud)**2*(moon?step(.07,.22,-sunY)*.84:1);
}
let lastHaze=-1;
function weather(){
 wetX=cos(env.bearing);wetZ=sin(env.bearing);
 const hr=env.hour;
 sunAngle=angle(.159+(hr-18.3)*.255);
 sunY=.15+.78*cos((hr-12.65)*TAU/24);
 daylight=step(-.17,.085,sunY);
 gold=step(-.18,.11,sunY)*(1-step(.16,.57,sunY));
 noon=step(.12,.59,sunY);
 dusk=1-step(-.13,.14,sunY);
 rain=env.rain; shroud=clamp(env.mist*.85+rain*.69+env.cloud*.27);
 celestial();
 const fog=fade(fade(hex(0x243b59),hex(0xa2c3dd),daylight),hex(0xeac498),gold*.31);
 fogC=fade(fog,fade(hex(0x273b4d),hex(0xafc2c9),daylight),shroud);
 R=( .23+.77*daylight+.13*gold)*(1-.29*shroud);
 G=(.31+.69*daylight-.033*gold)*(1-.19*shroud);
 B=(.49+.51*daylight-.142*gold)*(1-.065*shroud);
 R*=1-env.wet*.095;G*=1-env.wet*.061;B*=1-env.wet*.021;
 hazePower=(endless?.00143:.00052)+env.mist*.0025+rain*.0011+env.cloud*.00018;
 if(!hardware&&abs(lastHaze-hazePower)>.0000003){
  for(let i=0;i<5000;i++)fogTable[i]=1-exp(-i*hazePower*(.62+min(1,i*.00067)*.56));
  lastHaze=hazePower
 }
}
function shade(color,d,light=0){
 const f=fogTable[clamp(d|0,0,4999)];
 if(light===17){
  const beam=route.dark*exp(-abs(d-14)*.046);
  return fade(rgb((color&255)+47*beam,(color>>8&255)+33*beam,(color>>16&255)+19*beam),fogC,f)
 }
 if(light===16)return fade(color,fogC,f);
 if(light>=8)light-=8;
 if(light>=5){
  const lamp=seat.light*(1-.38*daylight*(endless?1-route.dark:1))*(.66+(light-5)*.177);
  const k=(.74+.075*(light-5))*(endless?1-.54*route.dark:1);
  const base=graded(color,R*k+lamp*.96,G*k+lamp*.732,B*k+lamp*.464);
  return fade(base,hex(0xffcb78),lamp*.133)
 }
 if(light===2||light===3)color=fade(color,light===2?hex(0xeaf4ff):hex(0xb7ccdc),env.snow*.96);
 let c=graded(color,R,G,B);
 if(light>=2)light=0;
 if(light)c=fade(c,warmWhite,(.20+dusk*.78+gold*.2)*light);
 return fade(c,fogC,f)
}
// A panoramic far field, generated in cylindrical strips. Each ridge is
// cut from a row of fractal erosion profiles and shaded from its slope.
function makeBackdrop(){
 // Three immutable panoramas, with the railway sharing the Alpine ridge.
 // Restore the generator state so a revisit has identical trees and roofs.
 const key=japan?2:greek?1:0,cached=backdrops[key];
 if(cached){
  peaks=cached.peaks;sparkle=cached.sparkle;seed=cached.seed;
  return
 }
 peaks=new Uint8Array(skyN*skyH);sparkle=new Uint8Array(512*256);
 const prev=new Float32Array(skyN),cover=new Int16Array(skyN);
 for(let layer=0;layer<3;layer++){
  prev.fill(0);cover.fill(0);
  let profile=new Float32Array(skyN);
  for(let i=0;i<skyN;i++){
   let a=i/skyStep,x=sin(a),z=cos(a);
   let gap=.52+.48*step(.03,.51,abs(angle(a-.16)));
   let h=.41+.28*noise(x*5+layer*7,z*5)+.2*ridged(x*11,z*11+layer*17)+.18*ridged(x*25,z*25+layer*14);
   if(layer===0)h+=.36*max(0,1-abs(angle(a+.36))*6)+.25*max(0,1-abs(angle(a-.63))*6.4);
   if(japan){
    const t=abs(angle(a+.118));
    let cone=.065+.20*Math.pow(max(0,1.04-max(t,.023)/.433),1.44)+.004*noise(x*101,z*22);
    profile[i]=layer===0?max(cone,.087*h):[0,.104,.067][layer]*(h+.13)*(.65+.44*step(.06,.68,t));
    continue
   }
   profile[i]=[.35,.302,.232][layer]*h*gap*(greek?.31*(.24+.95*noise(x*5+4,z*5+9)):1);
  }
  for(let k=0;k<76;k++){
   let last=0;
   for(let i=0;i<skyN;i++){
    let a=i/skyStep,drift=k*(3.25*noise(13*sin(a)+7,16*cos(a)+layer*2)-1.5);
    let u=sin(a)*skyStep+21*layer+drift,v=cos(a)*skyStep+17*layer+k*.4;
    let xx=u*.017+k*.009,zz=v*.017+k*.032;
    let jag=.52*ridged(xx,zz)+.26*ridged(xx*2.3,zz*2.3)+.13*ridged(xx*4.2,zz*4.2)+.066*ridged(xx*11,zz*11)+.024*ridged(xx*16,zz*16);
    let s=profile[i]*(.729+.415*jag)-k*(.0057-layer*.0012);
    if(japan&&!layer){
     const u=angle(a+.118),r=abs(u),v=r+k*.0015;
     s=profile[i]-k*.00364+(.002+.027*step(0,23,k))*(jag-.65);
     if(r<.412){
      const rock=sin(194*u/(1+.012*k)+.47*sin(u*83))*sin(u*539/(1+.012*k));
      s+=.0032*rock*step(0,9,k);
     }
    }
    let n=clamp(s*920,0,skyH-1)|0,old=prev[i];
    let shadow=clamp(.47+(last-s)*88+(s-old)*17+rand(-.064,.064));
    let snow=layer===0&&s>.21+.041*noise(u/72,v/74)+.076*(1-jag)+.072*(.72-shadow)+rand(-.011,.011);
    if(japan&&layer===0){
     let w=angle(a+.118);
     let vein=sin(w*240/(1+k*.018)+.7*sin(w*118/(1+k*.018)));
     snow=s>.167+vein*.010+.067*(jag-.64)+.018*(.6-shadow)+.004*sin(w*490/(1+k*.02));
     shadow=clamp(.55-w*.76+.096*vein+.56*(shadow-.54))
    }
    let col=1+layer*44+(snow?22:0)+floor(shadow*20);
    if(k===0)cover[i]=n;
    if(k>0)for(let y=n;y<cover[i];y++)peaks[i*skyH+y]=col;
    cover[i]=max(n,0);prev[i]=s;last=s;
   }
  }
  for(let i=0;i<skyN;i++)for(let y=0;y<cover[i];y++)peaks[i*skyH+y]=layer*44+9;
 }
 if(!cloudReady){
  // Bake one continuous field for all maps. Neighbouring azimuths converge
  // at the pole, including the seam between the last and first columns.
  for(let x=0;x<1024;x++){
   const a=x/1024*TAU,dx=sin(a)*19/255,dz=cos(a)*19/255;
   for(let y=0;y<256;y++){
    const u=35.3+dx*(255-y),v=68.9+dz*(255-y);
    const m=.49*noise(u,v)+.26*noise(2.6*u,2.6*v)+.14*noise(5.3*u,5.3*v)+.075*noise(13.6*u,13.6*v)+.035*noise(29*u,29*v);
    clouds[(x<<8)+y]=m*255
   }
  }
  cloudReady=true
 }
 for(let j=0;j<256;j++)for(let i=0;i<512;i++)sparkle[j*512+i]=clamp(.6*noise(i/12,j/1.82)+.30*noise(i/4,j/1.05)+random()*.10)*255;
 backdrops[key]={peaks,sparkle,seed}
}
let skyTag='';
function skyPalette(){
 let tag=[+japan,env.hour,F,shroud,env.snow].join('|');
 if(skyTag===tag)return false;skyTag=tag;
 for(let layer=0;layer<3;layer++)for(let ice=0;ice<2;ice++){
  let a=hex(ice?0x9caecc:[0x6885af,0x405b82,0x223f57][layer]),b=hex(ice?0xfffcf8:[0xaaa4a1,0x71899a,0x51707c][layer]);
  for(let i=0;i<22;i++){
   let t=i/21,c=fade(a,b,t*t);
   if(japan&&!ice)c=fade(hex([0x42496d,0x354861,0x193d46][layer]),hex([0x9494a9,0x80999d,0x506f76][layer]),t);
   if(!ice&&env.snow>.005)c=fade(c,fade(hex(0x788fae),hex(0xf4f8ff),t),env.snow*(.49+.46*t));
   c=fade(c,hex(ice?0xffdeb3:0xffbd82),gold*(.05+t*t*.3));
   c=fade(graded(c,.21,.27,.39),c,daylight);
   lut[layer*44+ice*22+i+1]=fade(c,fogC,clamp([.26,.15,.11][layer]+.62*shroud));
  }
 }
 const zen=fade(fade(hex(0x172b52),hex(0x4288b8),daylight),hex(0x37749e),gold);
 const hor=fade(fade(hex(0x425478),hex(0xe4f6fd),daylight),hex(japan?0xff9f94:0xffad74),gold*.85);
 const low=fade(fade(hex(0x182439),hex(0xb7d4e5),daylight),hex(japan?0xffcdad:0xffdfbf),gold);
 for(let i=0;i<skyRow.length;i++){
  const t=i/F;
  let col=fade(fade(hor,low,step(0,.22,t)),zen,1-exp(-4.75*t*step(.012,.245,t)));
  skyRow[i]=fade(col,fade(fogC,hex(0x405672),min(.68,t*.89)),shroud)
 }
 return true
}
let skyPhase=0;
function drawSky(stagger=false){
 skyPalette();
 const roundH=floor(hz);
 let moon=sunY<-.07,ay=lightEl,ax=lightAz;
 let cover=env.cloud*.077+shroud*.116,cloudShift=clock*.52;
 let light=moon?hex(0xe1f6ff):hex(0xffffdf),bloom=moon?hex(0x92b5ec):hex(0xffefb4);
 let halo=moon?.36:.92,brt=clamp(1-shroud*.95);
 const view=visibleSpan();
 if(view.right<=view.left)return;
 const firstRow=max(0,view.top-roundH,roundH-view.bottom+1);
 const rows=max(abs(view.top-roundH),abs(view.bottom-1-roundH))+1;
 const tintC=fade(fade(hex(0x344968),hex(0xfaf8f1),daylight),hex(0xffecd0),gold);
 const bankColor=fade(hex(0x192a3d),hex(0x5d768f),daylight);
 const lightStrength=glowPower(),stride=stagger?(lightStrength>.01?4:12):1,sway=.035*sin(clock*.083);
 const cloudC=fade(tintC,hex(0x415673),shroud*.64);
 for(let x=view.left+(stagger?skyPhase++%stride:0);x<view.right;x+=stride){
  let v=(x-mid)/F,ang=cam.yaw+Math.atan(v),l=1/sqrt(1+v*v);
  let col=(floor(ang*skyStep)&4095)*skyH,dx=angle(ang-ax);
  let d=dx*dx,inc=l/F,shine=brt*halo*exp(-2.8*d);
  const coord=ang*skyStep*.25+cloudShift,c1=(floor(coord)&1023)<<8,c2=(c1+256)&262143,fx=coord-floor(coord);
  const cp=clamp(.22*gold*shine-shroud*.06);
  let edge,echo,rays;
  if(lightStrength>.001){
   const a=ang+sway,wave=sin(a*3+clock*.104);
   edge=.336+.103*wave+.046*sin(a*7-clock*.092)+.013*sin(a*17+wave*2);
   echo=.48-.085*sin(a*4-clock*.072)+.046*sin(a*10+clock*.084);
   rays=.65+.23*cos(3*a+clock*.083)+.12*sin(7*a-clock*.067)
  }
  const stormMask=env.weather===4?.49*step(-210,210,env.band-510*(sin(ang)*wetX+cos(ang)*wetZ)):0;
  for(let i=firstRow;i<rows;i++){
   let top=roundH-i,btm=roundH+i;
   const above=top*W+x,below=btm*W+x;
   const up=top>=0&&top<H&&Z[above]===0;
   const dn=btm>=0&&btm<H&&Z[below]===0;
   if(!up&&!dn)continue;
   const h=i*inc,id=h<.56?peaks[col+floor(h*920)]:0;
   let c,opacity=0;
   if(id){
    c=composite(lut[id],fogC,(1-step(.045,.209,h))*(.36+shroud*.52));
    if(cp>.006)c=composite(c,bloom,cp)
   }else{
    c=skyRow[i]||skyRow[3999];
    const y=h-ay,ds=d+y*y;
    if(shine>.002){
     let gl=brt*halo*min(1,.31/(1+ds*19)+.46/(1+ds*78)+.61/(1+ds*780));
     c=composite(c,bloom,gl);
     
    }
    if(rays&&h<1.6){
     const u=h-edge,w=h-echo;
     const a=(step(-.037,.005,u)*exp(-max(0,u)*10.7)+.42*step(-.10,.04,u)*exp(-max(0,u)*5.8))*rays*lightStrength;
     const b=step(-.083,.01,w)*exp(-max(0,w)*9.1)*(1-.7*rays)*lightStrength;
     c=rgb((c&255)+a*16+b*65,(c>>8&255)+a*94+b*28,(c>>16&255)+a*57+b*86)
    }
    const cl=cloudDensity(c1,c2,fx,h);
    opacity=step(.525-cover,.679-cover,cl);
    let amount=opacity*step(.02,.21,h);
    if(amount>0)c=composite(c,cloudC,amount*(.62+.19*shroud));
    if(dusk>.35&&cl<.52&&h>.1){
     let n=(col*51+(floor(h*820)*713))|0;n=Math.imul(n^(n>>>9),149739);
     if(((n^(n>>>10))&1023)<2)c=fade(c,light,dusk*.73*brt);
    }
   }
   if(stormMask>.002)c=fade(c,bankColor,stormMask);
   if(up){
    const ds=d+(h-ay)*(h-ay);
    pixels[above]=!id&&ds<.00076?fade(c,light,brt*(1-stormMask)*step(.00076,.00062,ds)*(1-.68*opacity)):c
   }
   if(dn)pixels[below]=c;
  }
 }
}
// Specular light follows the angular reflection vector. Varying wave
// slopes break the highlight into narrow streaks near the mirror point.
let mirrorBuffer;
function water(){
 const h0=max(-1,floor(hz)),eye=cam.y*F,view=visibleSpan();
 if(view.right<=view.left||view.bottom<=h0+1)return;
 if(!baikal&&(!mirrorBuffer||mirrorBuffer.length!==pixels.length))mirrorBuffer=new Uint32Array(pixels.length);
 const start=min(pixels.length,max(0,h0,view.top-20)*W);
 if(!baikal)mirrorBuffer.set(pixels.subarray(start,min(view.bottom+20,H)*W),start);
 const deep=graded(hex(greek?0x006a83:0x155367),R,G,B),green=graded(hex(greek?0x19aead:0x368990),R,G,B);
 const iceColor=baikal?graded(hex(0x2a708e),R,G,B):0,frostColor=baikal?graded(hex(0xc3eeff),R,G,B):0;
 const reefColor=graded(hex(0x54d3bc),R,G,B);
 const moon=sunY<-.07,ay=lightEl;
 const ray=angle(lightAz-cam.yaw),lc=cos(ray),sx=mid+Math.tan(ray)*F;
 const gleam=moon?hex(0xb1dcff):fade(hex(0xffffff),hex(0xffc06d),gold*.85),white=moon?hex(0xe6f6ff):hex(0xfffee4);
 const wave=clock*(5+rain*9),tm=floor(wave),alpha=wave-tm;
 const ventPower=volcanicHeat()*(.29+.71*dusk);
 const v1=lightPower*(abs(ray)<1.07?1:0);
 for(let y=max(view.top,h0+1);y<view.bottom;y++){
  const dy=y-hz,z=dy/eye,t=dy/F,k=clamp(.17+t*1.52+rain*.14+(greek?.08:0),0,.87);
  const base=fade(green,deep,clamp(t*1.75));
  const h=t*lc,dist=(h-ay)/(.095+.16*h+.045*rain);
  const power=v1/(1+dist*dist*(1+.34*dist*dist));
  const width=F*(.012+.053*h+.015*rain)/max(.4,lc*lc);
  const row=512*(y&255),row2=512*((y*7+65)&255);
  const amp=min(9,t*13+.46)*(1+rain*.65),r=sin(y*23.6+clock*1.1),w=cos(y*8.15-clock*1.36);
  const colStart=y*W;
  const depth=eye/dy,dx=depth/F*cy,dz=-depth/F*sy;
  const ax=cam.x+sy*depth-temple.x,az=cam.z+cy*depth-temple.z;
  for(let x=view.left;x<view.right;x++){
   const p=colStart+x;
   if(Z[p]>=z)continue;
   if(baikal){
    const u=ax+(x-mid)*dx,v=az+(x-mid)*dz;
    const row=((floor((v-u*.14)*3)&255)<<9)+(floor((u+v*.36)*3)&511);
    const fleck=iceTile[row]/255;
    const tint=clamp((fleck-.37)*1.44)*clamp(t*14);
    pixels[p]=composite(composite(pixels[p],iceColor,min(.84,.24+.73*t+.16*fleck)),frostColor,tint);continue
   }
   const a=mix(sparkle[row+((x+tm)&511)],sparkle[row+((x+tm+1)&511)],alpha);
   const b=mix(sparkle[row2+((x-tm)&511)],sparkle[row2+((x-tm-1)&511)],alpha);
   const n=(a+b-254)/218;
   const ofs=Math.round((.03+n+r*.23)*amp);
   const yy=clamp(y+ofs,h0+1,H-1),hit=yy*W+clamp(x+floor(n*3),0,W-1);
   let c=composite(mirrorBuffer[Z[hit]>(yy-hz)/eye?p:hit],base,k+n*.083);
   if(greek){
    const u=ax+(x-mid)*dx,v=az+(x-mid)*dz,shore=u*u+v*v;
    if(ventPower){
     let dx=u+temple.x-vent.x,dz=v+temple.z-vent.z;
     let light=ventPower*(.56+.44*n)*(1-step(8600,29200,dx*dx+dz*dz));
     c=fade(c,hex(0xff5d18),light*.61)
    }
    if(shore<9200)c=composite(c,reefColor,(1-step(800,8600,shore))*(.36+.14*n));
   }
   if(power>.003&&abs(x-sx)<width*5){
     const u=(x-sx)/width+(n+.45*r)*1.25,g=power/(1+u*u*(1+.24*u*u));
     const fleck=step(.02,.53,(a-b)/144+r*.25+w*.16);
     c=composite(c,gleam,min(.79,g*(.6+fleck)));
     c=composite(c,white,clamp(g*fleck*3.65));
   }
   pixels[p]=c
  }
 }
}
