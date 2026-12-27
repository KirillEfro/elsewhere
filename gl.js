'use strict';
// On accelerated machines the entire static valley stays in GPU buffers.
// Only moving objects and weather parameters are uploaded each frame.
const uniforms=`
precision highp float;
uniform vec3 eye,grade,fog;
uniform vec4 view,weather,sun,storm,season;
uniform vec2 source;
uniform vec2 dir;
uniform float time,cabin,heat,tunnel;
`;
const geomVS=`#version 300 es
`+uniforms+`
layout(location=0) in vec3 position;
layout(location=1) in vec4 color;
layout(location=2) in vec4 sprite;
out vec3 rgb;
out vec2 uv;
out float isTree;
out vec2 groundUV;
out float emerged;
void main(){
 vec3 p=position-eye;
 isTree=sprite.z< -1.5?sprite.z:step(0.,sprite.z);
 groundUV=position.xz/2048.+.5;
 float s=gl_InstanceID==0?1.:-1.;
 float x=dot(p.xz,vec2(dir.y,-dir.x))+sprite.x;
 float z=dot(p.xz,dir);
 float flag=mod(color.a,8.);
 float height=position.y+sprite.y;
 if(isTree>.5&&z<142.){
  float wind=sin(time*1.14+position.x*.74)+.38*sin(time*2.7+position.z);
  x+=sprite.y*wind*(.004+season.w*.007)*(1.-smoothstep(54.,142.,z));
 }
 if(flag==4.)height+=(season.x-1.)*4.8;
 if(color.a>=8.&&color.a<16.)height+=season.z*14.;
 emerged=color.a>=8.&&color.a<16.?height:1.;
 float y=s*height-eye.y;
 gl_Position=vec4((view.z/view.x)*2.*x,(1.-2.*view.w/view.y)*z+2.*y*view.z/view.y,z-.24,z);
 if(flag==4.&&season.x<.08)gl_Position=vec4(0.,0.,-2.,1.);
 float wet=storm.w*smoothstep(-52.,50.,storm.z-dot(storm.xy,position.xz));
 vec3 material=color.rgb;
 if(flag==2.||flag==3.)material=mix(material,flag==2.?vec3(.918,.958,1.):vec3(.718,.80,.863),season.x*.96);
 vec3 tinted=mix(material*grade,vec3(.195,.34,.44),wet*.29);
 if(flag>=5.){
  float k=(.74+.075*(flag-5.))*(1.-tunnel*.54),lamp=cabin*(.66+(flag-5.)*.177);
  tinted=mix(material*(grade*k+vec3(.96,.732,.464)*lamp),vec3(1.,.796,.471),lamp*.133);
 }
 rgb=mix(tinted,vec3(1.,.928,.71),float(flag==1.)*min(1.,.20+sun.w*.78+sun.z*.20));
 if(flag==1.&&z>32.&&sun.w>.16){
  float seed=fract(sin(dot(floor(position.xz/34.),vec2(71.3,36.1)))*103.21);
  float night=.5+.5*cos(time*.052+seed*54.);
  rgb=mix(rgb,tinted,sun.w*smoothstep(.71,.95,night)*.68);
 }
 if(color.a==16.)rgb=color.rgb;
 if(color.a==17.){
  float beam=tunnel*exp(-abs(z-14.)*.046);
  rgb=color.rgb+beam*vec3(.215,.154,.088)*clamp(1.0-(position.y-22.)*.09,.24,1.);
 }
 uv=sprite.zw;
}`;
const geomFS=`#version 300 es
`+uniforms+`
in vec3 rgb;
in vec2 uv;
in float isTree;
in vec2 groundUV;
in float emerged;
uniform highp sampler2D trees,shadeField,soil;
out vec4 col;
void main(){
 if(emerged<0.)discard;
 vec3 base=rgb;
 if(isTree< -1.5&&isTree> -2.5){
   vec2 shift=vec2(sin(sun.x),cos(sun.x))*(2.1+2.7*sun.z)/1024.;
   float direct=(1.-weather.z)*(1.-sun.w);
   float shadow=texture(shadeField,groundUV).r*.31+direct*(texture(shadeField,groundUV+shift).r*.27+texture(shadeField,groundUV+.48*shift).r*.14);
   shadow*=1.-smoothstep(.42,.50,max(abs(groundUV.x-.5),abs(groundUV.y-.5)));
   base*=1.-vec3(.75,.61,.365)*shadow;
   // The Z periods divide one streamed sector, so the grain never slides.
   vec2 world=(groundUV-.5)*2048.;
   float grain=texture(soil,world*vec2(.0078125,.003125)).r-.5;
   float mottling=texture(soil,world*vec2(.0016,.003125)).r-.5;
   float farFade=smoothstep(.0022,.010,gl_FragCoord.w);
   base*=1.+(.108*mottling+.218*grain*farFade)*(1.-.73*season.x)*smoothstep(.0008,.002,gl_FragCoord.w);
 }
 if(isTree>.5){
   vec2 ink=texture(trees,uv).rg;
   if(ink.g<.40)discard;
   float val=ink.r/ink.g*(255./32.);
   base=val<1.5?grade*vec3(.27,.21,.15):mix(base*(.20+val*.202),grade*vec3(.895,.94,1.)*(.46+val*.082),season.x*smoothstep(1.7,5.,val));
 }
 float z=1./gl_FragCoord.w;
 float f=1.-exp(-z*weather.w*(.62+min(1.,.00067*z)*.56));
 col=vec4(mix(base,fog,f),isTree< -2.5&&z>105.?.35:1.);
}`;
const skyVS=`#version 300 es
void main(){
 vec2 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const skyFS=`#version 300 es
`+uniforms+`
uniform highp sampler2D picture,heights,palette,banks,skyColors,zMap,noiseTex;
uniform float bearing,aurora,frozen;
out vec4 col;
float wrapAngle(float a){return mod(a+3.14159265,6.2831853)-3.14159265;}
vec3 back(vec2 p,float dx,float ang,float ln){
  float i=abs(p.y-view.w),h=i*ln/view.z;
  float gx=fract(ang/6.2831853);
  float id=h<.56?texture(heights,vec2(h*920./520.,gx)).r*255.:0.;
  float fogg=weather.z,brt=1.-fogg*.95;
  bool moon=sun.y<-.07;
  float ay=source.x;
  vec3 glow=moon?vec3(.57,.71,.925):vec3(1.,.937,.706);
  vec3 disc=moon?vec3(.88,.965,1.):vec3(1.,1.,.8745);
  float halo=moon?.36:.92,shine=brt*halo*exp(-2.8*dx*dx);
  float wall=storm.w*.49*smoothstep(-210.,210.,storm.z-dot(storm.xy,eye.xz+510.*vec2(sin(ang),cos(ang))));
  vec3 bank=mix(vec3(.10,.165,.24),vec3(.365,.463,.56),grade.r);
  if(id>.5)return mix(mix(mix(texture(palette,vec2((id+.5)/128.,.5)).rgb,fog,(1.-smoothstep(.045,.209,h))*(.36+fogg*.52)),glow,max(0.,.22*sun.z*shine-fogg*.06)),bank,wall);
  vec3 c=texture(skyColors,vec2((i+.5)/4000.,.5)).rgb;
  float d=dx*dx+(h-ay)*(h-ay);
  c=mix(c,glow,brt*halo*min(1.,.31/(1.+d*19.)+.46/(1.+d*78.)+.61/(1.+d*780.)));
  if(p.y<view.w)c=mix(c,disc,brt*(1.-smoothstep(.00062,.00076,d)));
  // The sky and its reflection share a slow, folded curtain behind the clouds.
  if(aurora>.001 && h<1.6){
    float a=ang+.035*sin(time*.083);
    float wave=sin(a*3.+time*.104);
    float hem=.336+.103*wave+.046*sin(a*7.-time*.092)+.013*sin(a*17.+wave*2.);
    float r=h-hem;
    float rim=smoothstep(-.037,.005,r)*exp(-max(0.,r)*10.7);
    float veil=smoothstep(-.10,.04,r)*exp(-max(0.,r)*5.8);
    float b=a+.07*r+.012*sin(8.*a-time*.12);
    float rays=.87+.085*sin(b*51.+wave*3.)+.045*sin(b*119.-wave);
    float arc=.65+.23*cos(3.*a+time*.083)+.12*sin(7.*a-time*.067);
    float r2=h-(.48-.085*sin(a*4.-time*.072)+.046*sin(a*10.+time*.084));
    float echo=smoothstep(-.083,.01,r2)*exp(-max(0.,r2)*9.1);
    vec3 glowBand=arc*(rays*(rim*vec3(.076,.47,.282)+veil*vec3(.025,.226,.237)))
      +echo*(1.-arc*.7)*vec3(.299,.157,.49);
    c+=(1.-c)*aurora*glowBand*(.97-.67*smoothstep(.64,1.3,h));
  }
  // Same radial coordinates and texel centres as cloudDensity on the CPU.
  float radius=255./(1.+1.4*h);
  float cc=texture(banks,vec2((255.5-radius)/256.,gx+(time*.52+.5)/1024.)).r;
  float amount=smoothstep(.525-weather.y,.679-weather.y,cc)*smoothstep(.02,.21,h);
  vec3 cl=mix(mix(vec3(.204,.286,.41),vec3(.98,.973,.945),grade.r),vec3(1.,.925,.816),sun.z);
  cl=mix(cl,vec3(.25,.34,.45),fogg*.66);
  c=mix(c,cl,amount*(.62+.19*fogg));
  if(sun.w>.35&&cc<.52&&h>.1){
   vec2 sn=floor(vec2(gx*3630.,h*700.));
   float star=fract(52.982*fract(dot(sn,vec2(.06711056,.00583715))));
   if(star>.998)c=mix(c,disc,sun.w*.78*brt);
  }
  return mix(c,bank,wall);
}
void main(){
 vec2 p=vec2(gl_FragCoord.x,view.y-gl_FragCoord.y);
 vec2 uv=gl_FragCoord.xy/view.xy;
 float depth=(1.-texture(zMap,uv).r)/.12;
 float t=(p.y-view.w)/view.z;
 bool isLake=t>eye.y*depth+.00001;
 if(!isLake&&depth>0.){
  vec4 obj=texture(picture,uv);
  if(obj.a<.75){
   vec2 h=vec2(.78,0.)/view.xy,v=vec2(0.,.74)/view.xy;
   vec3 other=(texture(picture,uv-h).rgb+texture(picture,uv+h).rgb+texture(picture,uv-v).rgb+texture(picture,uv+v).rgb)*.25;
   obj.rgb=mix(obj.rgb,other,.39);
  }
  col=vec4(obj.rgb,1.);return;
 }
 float v=(p.x-.5*view.x)/view.z;
 float ang=bearing+atan(v),dx=wrapAngle(ang-sun.x);
 float ln=inversesqrt(1.+v*v);
 float n=0.,r=0.,microslope=0.;
 if(isLake&&frozen>.5){
   // Static ice in world coordinates, with frost, deep fissures and a grazing reflection.
   vec2 world=eye.xz+(dir+vec2(dir.y,-dir.x)*v)*eye.y/max(t,.0001);
   float haze=smoothstep(.002,.027,t);
   vec2 q=vec2(world.x+.36*world.y,world.y-.14*world.x)*vec2(.005859375,.01171875);
   float dust=texture(noiseTex,q).r;
   float cloud=texture(noiseTex,q.yx*.37).r;
   float fissure=texture(noiseTex,(q.xy+vec2(-.18*q.y,.4*q.x))*2.36).r;
   float frost=smoothstep(.22,.69,dust*.76+cloud*.26);
   float vein=smoothstep(.57,.91,fissure);
   vec3 ice=mix(vec3(.051,.203,.326),vec3(.236,.548,.668),.3+cloud*.41+dust*.27);
   ice=mix(ice,vec3(.82,.942,.99),haze*min(.92,vein*.42+frost*.84));
   vec3 reflected=depth>0.?texture(picture,uv).rgb:back(p,dx,ang,ln);
   float k=.22+.48*smoothstep(0.,.51,t)+haze*(.22*frost+.35*vein);
   col=vec4(mix(reflected,grade*ice,min(.96,k)),1.);return;
 }
 if(isLake){
  // Two travelling ripples in world space with a finer surface texture.
  // Limit sampling distance to avoid flicker at grazing angles.
  vec2 hit=eye.xz+(dir+vec2(dir.y,-dir.x)*v)*eye.y/max(t,.045);
  vec2 f=p.xy/vec2(512.,256.);
  float speed=time*(1.+season.w*.7);
  float large=texture(noiseTex,hit*vec2(.004,.003)+speed*vec2(.004,.008)).r;
  float fine=texture(noiseTex,f+vec2(speed*.013,speed*.009)).r;
  float mid=texture(noiseTex,f*vec2(.83,1.37)-vec2(speed*.01,speed*.014)).r;
  n=(.96*fine+.7*mid+.48*large-1.07)*1.13;
  r=sin(floor(p.y)*23.6+time*1.1);
  microslope=(fine-mid)*1.9+r*.25+cos(floor(p.y)*8.15-time*1.36)*.16;
  vec2 offset=vec2(3.*n,min(9.,t*13.+.46)*(n+.24*r+.07))*(1.+season.w*.65);
  vec2 q=clamp(p+offset,vec2(.5,clamp(view.w+.5,.5,view.y-.5)),view.xy-.5);
  vec2 nuv=vec2(q.x/view.x,1.-q.y/view.y);
  float nd=(1.-texture(zMap,nuv).r)/.12;
  if((q.y-view.w)/view.z>eye.y*nd){p=q;uv=nuv;depth=nd;}
 }
 vec3 c=depth>0.?texture(picture,uv).rgb:back(p,dx,ang,ln);
 if(isLake){
  vec3 shallow=mix(vec3(.212,.537,.565),vec3(.098,.682,.678),season.y);
  vec3 deep=mix(vec3(.082,.325,.404),vec3(.0,.416,.514),season.y);
  vec3 base=mix(shallow,deep,min(1.,t*1.75))*grade;
  c=mix(c,base,clamp(.17+t*1.52+.095*n+.14*season.w+.08*season.y,.08,.92));
  if(season.y>.5){
   vec2 reef=eye.xz+(dir+vec2(dir.y,-dir.x)*v)*eye.y/t-vec2(49.,-402.);
   float d=dot(reef,reef);
   vec2 lava=reef+vec2(19.,-474.);
   float hot=heat*(.29+.71*sun.w)*(.56+.44*n)*(1.-smoothstep(8600.,29200.,dot(lava,lava)));
   c=mix(c,vec3(1.,.365,.094),.61*hot);
   c=mix(c,grade*vec3(.33,.827,.737),(1.-smoothstep(800.,8600.,d))*(.36+.14*n));
  }
  bool moon=sun.y<-.07;
  float h=t*ln,dist=(h-source.x)/(.095+.16*h+.045*season.w);
  float u=dx/(.012+.053*h+.015*season.w)+(n+.45*r)*1.25;
  float g=source.y/((1.+dist*dist*(1.+.34*dist*dist))*(1.+u*u*(1.+.24*u*u)));
  vec3 gleam=moon?vec3(.69,.86,1.):mix(vec3(1.),vec3(1.,.75,.43),sun.z*.85);
  float fleck=smoothstep(.02,.53,microslope);
  c=mix(c,gleam,min(.79,g*(.6+fleck)));
  c=mix(c,moon?vec3(.90,.965,1.):vec3(1.,.995,.895),min(1.,g*fleck*3.65));
 }
 if(!isLake){
   float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   c+=grain*.0053;
 }
 col=vec4(c,1.);
}`;
const fallVS=`#version 300 es
precision highp float;
layout(location=0) in vec4 particle;
layout(location=1) in vec4 streak;
uniform vec4 view;
out vec2 delta;
flat out vec4 shape;
flat out vec4 style;
void main(){
 vec2 uv=vec2(float(gl_VertexID&1),float((gl_VertexID>>1)&1));
 vec2 extent=vec2(particle.w+.65);
 bool plume=streak.w==2.;
 delta=plume?(uv*2.-1.)*extent:mix(min(streak.xy,vec2(0.))-extent,max(streak.xy,vec2(0.))+extent,uv);
 vec2 p=(particle.xy+delta)/view.xy;
 gl_Position=vec4(p.x*2.-1.,1.-2.*p.y,0.,1.);
 shape=vec4(streak.xy,particle.zw);
 if(plume){
  shape.w=-shape.w;
  style=vec4(vec3(streak.x,floor(streak.y/256.),mod(streak.y,256.))/255.,streak.z);
 }else if(streak.w==3.)style=vec4(1.,.736,.845,streak.z);
 else style=vec4(mix(vec3(.815,.902,.956),vec3(.957,.98,1.),streak.w),streak.z);
}`;
const fallFS=`#version 300 es
precision highp float;
uniform highp sampler2D zMap;
uniform vec4 view;
uniform vec3 eye;
in vec2 delta;
flat in vec4 shape;
flat in vec4 style;
out vec4 col;
void main(){
 float q=(1.-texelFetch(zMap,ivec2(gl_FragCoord.xy),0).r)/.12;
 if(q>shape.z)discard;
 if(shape.w<0.){
  if(view.y-gl_FragCoord.y>view.w+eye.y*view.z*shape.z)discard;
  float w=max(0.,1.-dot(delta,delta)/(shape.w*shape.w));
  col=vec4(style.rgb,style.a*w*w*w);return;
 }
 float t=clamp(dot(delta,shape.xy)/max(.0001,dot(shape.xy,shape.xy)),0.,1.);
 float a=clamp(shape.w+.5-length(delta-t*shape.xy),0.,1.);
 col=vec4(style.rgb,style.a*a*(1.-.38*t));
}`;
function makeRenderer(){
 let gl=canvas.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'low-power',preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:true});
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error('software');
 function program(vs,fs){
  let p=gl.createProgram();
  for(let [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   let sh=gl.createShader(type);
   gl.shaderSource(sh,src);gl.compileShader(sh);
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
   gl.attachShader(p,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  let loc={};
  for(let n of ['eye','view','storm','dir','grade','fog','weather','sun','time','bearing','source','season','cabin','heat','tunnel','aurora','frozen'])loc[n]=gl.getUniformLocation(p,n);
  return {p,loc}
 }
 const resources=[];
 function track(type,obj){resources.push([type,obj]);return obj}
 let solid=program(geomVS,geomFS),screen=program(skyVS,skyFS);
 const fall=program(fallVS,fallFS);
 const fallVAO=track('VertexArray',gl.createVertexArray()),particles=track('Buffer',gl.createBuffer());
 gl.bindVertexArray(fallVAO);gl.bindBuffer(gl.ARRAY_BUFFER,particles);
 gl.bufferData(gl.ARRAY_BUFFER,drops.byteLength,gl.DYNAMIC_DRAW);
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(i,1)
 }
 gl.bindVertexArray(null);gl.useProgram(fall.p);gl.uniform1i(gl.getUniformLocation(fall.p,'zMap'),2);
 const framebuffer=gl.createFramebuffer();
 function tex(id,pr,name,w,h,data,rgba=false,smooth=false,repeat=false){
  let t=track('Texture',gl.createTexture());gl.activeTexture(gl.TEXTURE0+id);gl.bindTexture(gl.TEXTURE_2D,t);
  const F=rgba?gl.RGBA:gl.RED;
  if(w)gl.texImage2D(gl.TEXTURE_2D,0,rgba?gl.RGBA8:gl.R8,w,h,0,F,gl.UNSIGNED_BYTE,data);
  for(let n of [gl.TEXTURE_MAG_FILTER,gl.TEXTURE_MIN_FILTER])gl.texParameteri(gl.TEXTURE_2D,n,smooth?gl.LINEAR:gl.NEAREST);
  for(let n of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,n,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.useProgram(pr.p);gl.uniform1i(gl.getUniformLocation(pr.p,name),id);return t
 }
 const atlas=tex(0,solid,'trees',0,0,null,false,true);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RG8,atlasW,atlasH,0,gl.RG,gl.UNSIGNED_BYTE,atlasPixels());
 gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 let picture=tex(1,screen,'picture',0,0,null,true,true),zMap=tex(2,screen,'zMap',0,0,null);
 tex(3,screen,'heights',skyH,skyN,peaks);
 tex(4,screen,'banks',256,1024,clouds,false,true);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
 tex(5,screen,'noiseTex',512,256,baikal?iceTile:sparkle,false,true,true);
 gl.useProgram(solid.p);gl.uniform1i(gl.getUniformLocation(solid.p,'soil'),5);
 tex(6,screen,'palette',128,1,null,true);
 tex(7,screen,'skyColors',4000,1,null,true,true);
 const shadeMap=tex(8,solid,'shadeField',1024,1024,shadowField,false,true);
 // Reuse static colour and depth while the viewpoint and lighting are fixed.
 let still=null,stamp=null,storageW=0,storageH=0,colorStore,depthStore;
 function retain(){
  if(!still){
   still=track('Framebuffer',gl.createFramebuffer());
   colorStore=track('Renderbuffer',gl.createRenderbuffer());depthStore=track('Renderbuffer',gl.createRenderbuffer())
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,still);
  if(storageW!==W||storageH!==H){
   for(let [store,format,pin] of [[colorStore,gl.RGBA8,gl.COLOR_ATTACHMENT0],[depthStore,gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]]){
    gl.bindRenderbuffer(gl.RENDERBUFFER,store);gl.renderbufferStorage(gl.RENDERBUFFER,format,W,H);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,pin,gl.RENDERBUFFER,store)
   }
   gl.bindRenderbuffer(gl.RENDERBUFFER,null);
   storageW=W;storageH=H
  }
 }
 function resize(){
  stamp=null;
  gl.viewport(0,0,W,H);gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
  gl.activeTexture(gl.TEXTURE1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,W,H,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,picture,0);
  gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,W,H,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zMap,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('framebuffer');
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
 }
 function makeBatch(num){
  const vao=track("VertexArray",gl.createVertexArray());gl.bindVertexArray(vao);
  const buffer=track("Buffer",gl.createBuffer());gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  let data=new Float32Array(num*11);
  for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===0?3:4,gl.FLOAT,false,44,[0,12,28][i])}
  let idx=0,tiles=null;
  function vertex(x,y,z,c,l,o=0,b=0,s=-1,t=0){
   data[idx++]=x;data[idx++]=y;data[idx++]=z;data[idx++]=(c&255)/255;data[idx++]=(c>>8&255)/255;
   data[idx++]=(c>>16&255)/255;data[idx++]=l;data[idx++]=o;data[idx++]=b;data[idx++]=s;data[idx++]=t
  }
  function fill(start,end,staticBatch){
   idx=0;
   let needed=staticBatch?trees.length:0;
   for(let j=start;j<end;j++)needed+=meshes[j].vert.length/3;
   if(needed*11>data.length)data=new Float32Array(Math.ceil(needed*1.14)*11);
   function emitGeometry(g){
    let v=g.vert,kind=g.ground?-2:g.vehicle?-3:-1;
    for(let i=0;i<v.length;i+=3)vertex(v[i],v[i+1],v[i+2],g.tint[i/9|0],g.lamp[i/9|0],0,0,kind)
   }
   if(!staticBatch){
    const edge=mid/F,k=sqrt(1+edge*edge);
    for(let j=start;j<end;j++){
     const g=meshes[j];
     if(g.vehicle){
      const x=g.x-cam.x,z=g.z-cam.z,d=x*sy+z*cy;
      if(d+g.r<.12||abs(x*cy-z*sy)>d*edge+g.r*k)continue
     }
     emitGeometry(g)
    }
   }
   else{
    // Spatially coherent runs can be submitted without per-object draw calls.
    // The clipping bounds include full tree width and the mirrored pass.
    const bins=new Map(),scale=1/147;
    function bin(x,z,r,drift=false){
     const key=(drift?1000000:0)+floor(x*scale)*256+floor(z*scale);
     let b=bins.get(key);
     if(!b){b={key,drift,x0:x,x1:x,z0:z,z1:z,mesh:[],wood:[]};bins.set(key,b)}
     b.x0=min(b.x0,x-r);b.x1=max(b.x1,x+r);
     b.z0=min(b.z0,z-r);b.z1=max(b.z1,z+r);return b
    }
    for(let j=start;j<end;j++){
     let g=meshes[j];if(g.vert.length)bin(g.x,g.z,g.r,g.drift).mesh.push(g)
    }
    for(let i=0;i<trees.length;i+=6)bin(trees[i],trees[i+2],trees[i+3]).wood.push(i);
    const uv=[[0,0],[1,1],[0,1],[0,0],[1,0],[1,1]];
    tiles=Array.from(bins.values()).sort((a,b)=>a.key-b.key);
    for(const b of tiles){
     b.from=idx/11;b.x=(b.x0+b.x1)*.5;b.z=(b.z0+b.z1)*.5;
     b.r=hypot(b.x1-b.x0,b.z1-b.z0)*.5;
     for(const m of b.mesh)emitGeometry(m);
     for(const i of b.wood){
      const type=trees[i+4],sp=sprites[type],h=trees[i+3],c=tint(sp.col,trees[i+5]);
      for(let [u,v] of uv)
       vertex(trees[i],trees[i+1],trees[i+2],c,0,(u-.5)*h*sp.shape,h*(1-v),((type%4)*tw+.5+u*(tw-1))/atlasW,((type>>2)*th+.5+v*(th-1))/atlasH)
     }
     b.mesh=null;b.wood=null;b.to=idx/11
    }
   }
   if(idx>data.length)throw Error('batch');
   gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
   gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,idx),staticBatch?gl.STATIC_DRAW:gl.DYNAMIC_DRAW)
  }
  return {fill,draw(){
   const passes=hz>=H?1:2;
   gl.bindVertexArray(vao);
   if(!tiles){gl.drawArraysInstanced(gl.TRIANGLES,0,idx/11,passes);return}
   const edge=mid/F,k=sqrt(1+edge*edge);
   let from=-1,to=0;
   for(const b of tiles){
    if(b.drift&&env.snow<.08)continue;
    let dx=b.x-cam.x,dz=b.z-cam.z,d=dx*sy+dz*cy;
    if(d+b.r<.12||abs(dx*cy-dz*sy)>d*edge+b.r*k)continue;
    if(from>=0&&b.from-to>999){
     gl.drawArraysInstanced(gl.TRIANGLES,from,to-from,passes);from=-1
    }
    if(from<0)from=b.from;to=b.to
   }
   if(from>=0)gl.drawArraysInstanced(gl.TRIANGLES,from,to-from,passes)
  }}
 }
 const base=makeBatch(meshes.reduce((s,a)=>s+a.vert.length/3,0)+trees.length);base.fill(0,meshes.length,true);
 const moving=makeBatch(30000),furniture=makeBatch(0);
 let furnitureKey='';
 function set(p){
  const u=p.loc;gl.useProgram(p.p);
  gl.uniform3f(u.eye,cam.x,cam.y,cam.z);gl.uniform2f(u.dir,sy,cy);gl.uniform4f(u.view,W,H,F,hz);
  gl.uniform3f(u.grade,R,G,B);gl.uniform3f(u.fog,(fogC&255)/255,(fogC>>8&255)/255,(fogC>>16&255)/255);
  gl.uniform4f(u.storm,wetX,wetZ,env.front,env.weather===4?1:0);
  gl.uniform4f(u.weather,env.hour,env.cloud*.077+shroud*.116,shroud,hazePower);
  gl.uniform4f(u.sun,lightAz,sunY,gold,dusk);
  gl.uniform2f(u.source,lightEl,lightPower);
  gl.uniform4f(u.season,env.snow,greek?1:0,env.tide,rain);
  gl.uniform1f(u.aurora,glowPower());gl.uniform1f(u.frozen,+baikal);gl.uniform1f(u.tunnel,endless?route.dark:0);gl.uniform1f(u.heat,volcanicHeat());gl.uniform1f(u.bearing,cam.yaw);gl.uniform1f(u.time,clock);gl.uniform1f(u.cabin,seat.light*(1-.38*daylight*(endless?1-route.dark:1)))
 }
 let firstPalette=true;
 const palette=new Uint8Array(lut.buffer,0,512),rowData=new Uint8Array(skyRow.buffer);
 let inspect=true;
 function paint(tag=null){
  if(skyPalette()||firstPalette){
  firstPalette=false;gl.activeTexture(gl.TEXTURE6);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,128,1,gl.RGBA,gl.UNSIGNED_BYTE,palette);
  gl.activeTexture(gl.TEXTURE7);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4000,1,gl.RGBA,gl.UNSIGNED_BYTE,rowData);
  }
  // For a shore house the furniture is stationary. Only update its GPU buffer
  // on a change of state or lighting, and include it in the stationary depth pass.
  const room=!endless&&meshes.at(-1)===retreat.mesh&&!!retreat.mesh;
  if(room){
   const key=roomSerial+':'+retreat.mesh.light;
   if(key!==furnitureKey){furniture.fill(meshes.length-1,meshes.length,false);furnitureKey=key}
   if(tag)tag+=','+key
  }
  moving.fill(fixedMeshes,meshes.length-(room?1:0),false);
  gl.enable(gl.DEPTH_TEST);set(solid);
  if(tag){
   if(stamp!==tag){
    retain();gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    if(room)furniture.draw();base.draw();stamp=tag;inspect=true
   }
   gl.bindFramebuffer(gl.READ_FRAMEBUFFER,still);
   gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,framebuffer);
   gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
   gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer)
  }else{
   stamp=null;gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);
   gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);if(room)furniture.draw();base.draw()
  }
  moving.draw();gl.bindVertexArray(null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);set(screen);
  gl.drawArrays(gl.TRIANGLES,0,3);
  if(nDrops){
   gl.useProgram(fall.p);gl.uniform3f(fall.loc.eye,cam.x,cam.y,cam.z);gl.uniform4f(fall.loc.view,W,H,F,hz);
   gl.bindVertexArray(fallVAO);gl.bindBuffer(gl.ARRAY_BUFFER,particles);
   gl.bufferSubData(gl.ARRAY_BUFFER,0,drops.subarray(0,nDrops));
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,nDrops/8);
   gl.disable(gl.BLEND);gl.bindVertexArray(null)
  }
  if(inspect&&gl.getError()!==gl.NO_ERROR)throw Error('gpu');inspect=false
 }
 return {resize,paint,rebuild(){stamp=null;inspect=true;base.fill(0,fixedMeshes,true);gl.activeTexture(gl.TEXTURE8);gl.bindTexture(gl.TEXTURE_2D,shadeMap);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,1024,1024,gl.RED,gl.UNSIGNED_BYTE,shadowField)},dispose(){
  gl.useProgram(null);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.deleteFramebuffer(framebuffer);gl.deleteProgram(solid.p);gl.deleteProgram(screen.p);gl.deleteProgram(fall.p);
  for(const [type,obj] of resources)gl['delete'+type](obj)
 }}
}
function switchToCPU(){
 hardware=null;document.body.classList.add('cpu');
 const other=canvas.cloneNode(true);canvas.replaceWith(other);canvas=other;
 ctx=canvas.getContext('2d',{alpha:false})
}

