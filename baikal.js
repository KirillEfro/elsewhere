'use strict';
// The Little Sea. The sled follows a spline through the leads between the capes.
const iceRoute=[[-65,-459],[-35,-293],[-86,-116],[-163,173],[-32,418],[184,476],[307,175],[265,-131],[386,-364],[127,-601],[-195,-621],[-245,-344],[-368,150],[-275,560],[135,640],[350,426],[389,-83],[291,-487],[-78,-554]];
const team={u:0,stride:0,pace:1,fast:false};
function trailAt(u){
 const i=floor(u),t=u-i,m=iceRoute.length;
 const at=(d,k)=>iceRoute[(i+d+m)%m][k];
 function coord(k){
  const a=at(-1,k),b=at(0,k),c=at(1,k),d=at(2,k);
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
 }
 return [coord(0),coord(1)]
}
function runTeam(dt){
 const a=trailAt(team.u),b=trailAt(team.u+.002);
 team.pace=mix(team.pace,team.fast?1.69:1,1-exp(-dt*1.6));
 const metres=dt*motion.rate*team.pace*4.9;
 team.u=(team.u+.002*metres/max(.01,hypot(a[0]-b[0],a[1]-b[1])))%iceRoute.length;
 team.stride=(team.stride+metres*2.52)%TAU
}
function iceShore(x,z){
 const n=noise(x*.006,z*.005),u=noise(x*.013,z*.012);
 const dist=hypot((x+44*sin(z*.006))/533,z/832);
 const coast=(dist-1)*279+56*(n-.47)+21*(u-.5);
 const hill=coast*(.45+n*.95)+step(12,190,coast)*(125*ridged(x/200,z/327)+28*u);
 const island=1-hypot((x-77+z*.095)/99,(z+41)/143);
 const bluff=1-hypot((x+404)/79,(z+397)/97);
 return max(min(hill,420),island*(28+21*u),bluff*(22+14*n))
}
// A tile of branching cracks and wind-scoured snow, shared by both render paths.
let iceTile;
function bakeIce(){
 if(iceTile)return;
 const before=seed;seed=5745;
 iceTile=new Uint8Array(512*256);
 for(let y=0;y<256;y++)for(let x=0;x<512;x++){
  const u=x+y*.32,v=y-x*.06;
  iceTile[y*512+x]=28+noise(u*.029,v*.08)*41+random()*11+step(.465,.91,noise(u*.014,v*.059))*47
 }
 function split(x,y,a,l,s){
  for(let i=0;i<l;i++){
   const h=a+.09*sin(i*.36)+rand(-.18,.18);
   x+=cos(h);y+=sin(h);
   const p=((floor(y)&255)<<9)+(floor(x)&511);
   iceTile[p]=max(iceTile[p],min(255,83+160*s*rand(.56,1)));
   if(s>.66&&random()<.024)split(x,y,h+rand(.49,1.48),rand(11,54),.5)
  }
 }
 for(let i=0;i<23;i++)split(rand(0,512),rand(0,256),rand(0,TAU),rand(39,180),rand(.52,1.14));
 seed=before
}
function buildBaikal(){
 bakeIce();
 frozenArch();
 // Faceted granite stacks. Shared rings keep the silhouette jagged without gaps.
 function spire(x,z,w,d,h,tilt,stone){
  group(x,z,w+abs(tilt)+9);origin(x,z);
  const cuts=11,scales=Array.from({length:cuts},()=>rand(.81,1.19));
  let prev;
  for(const [b,r] of [[-.06,1],[.22,.91],[.67,.66],[.9,.46],[1,.22],[1.025,0]]){
   const ring=scales.map((f,i)=>{
    const a=TAU*i/cuts,s=r*f*rand(.89,1.1);
    return [w*s*sin(a)+tilt*b,(b+(r?rand(-.049,.045):0))*h,d*s*cos(a)]
   });
   if(prev)for(let i=0;i<cuts;i++){
    const j=(i+1)%cuts,light=.8+.23*sin(i*TAU/cuts-.98);
    const c=b>=1?hex(0xe2eff5):hex(stone);
    const k=b>=1?.94:light*rand(.92,1.16);
    face(prev[i],prev[j],ring[i],tint(c,k));face(prev[j],ring[j],ring[i],tint(c,k*rand(.84,1.16)))
   }
   prev=ring
  }
  origin()
 }
 for(let [x,z,r,h,lean] of [[85,-103,59,105,-19],[37,-102,28,63,-7],[54,-108,32,89,-8],[127,-75,38,78,-16],[142,-67,24,46,8],[111,-15,49,62,20],[57,174,38,57,9],[-225,343,37,48,14],[-191,-105,24,40,-9],[213,-286,35,34,10]]){
  spire(x,z,r,r*.75,h,lean,0x897d78);
  for(let i=0;i<9;i++){
   const a=rand(0,TAU),s=rand(.16,.42);
   spire(x+sin(a)*r*.78,z+cos(a)*r*.62,r*s,r*s*.8,h*rand(.22,.74),lean*.58,i%2?0xa38f81:0x817d76)
  }
  houses.push([x,z,h,r])
 }
 for(let i=0;i<11400;i++){
  const x=rand(-1280,1280),z=rand(-1470,1470),h=terrain(x,z);
  if(h<2||h>236||noise(x*.012,z*.014)<.31||hypot(x+408,z+396)<25)continue;
  tree(x,max(0,h-2),z,rand(9,24),random()>.91?2:0)
 }
 // Wind piles fractured sheets of blue ice into pressure ridges.
 for(const [x,z,d,r] of [[85,-103,92,115],[72,177,49,65],[-225,343,48,58],[-191,-105,32,43],[213,-286,39,49],[-408,-397,101,95],[448,180,358,16],[-452,203,309,15]]){
  group(x,z,max(r,d)+18);origin(x,z);
  for(let j=0;j<125;j++){
   let a=rand(0,TAU),u=r*sin(a)+rand(-13,13),v=d*cos(a)+rand(-13,13),w=rand(.72,4),h=w*rand(.38,1.7);
   const p=[u-w,0,v],q=[u+w,0,v-w*.52],b=[u-w*.32,0,v+w],e=[u+w*.26,h,v+w*.31],f=[u+w,h*.7,v-w*.08];
   face(p,q,e,hex(0x76b7d1));face(q,e,f,hex(0x9cd9e7));face(b,p,e,hex(0x448097));
   face(q,b,f,hex(0x476c84));face(e,b,f,hex(0x8bc4d8));
   face(e,f,[u+w*.37,h*.88,v+w*.2],hex(0xe4fdff))
  }origin()
 }
 // Ochre hitching posts with three strips of cloth above the ice.
 for(const [x,z] of [[-80,-216],[172,-485],[-278,132],[230,343]]){
  group(x,z,12);origin(x,z);
  for(let k=-1;k<=1;k++){
   let h=2.4-.43*abs(k);rod(k,0,0,.15,h,.15,0x8b4e29);
   for(let j=0;j<3;j++){
    const y=h-.3-j*.17,c=[0xde533e,0x2479bb,0xffcb74][j];
    rod(k,y,0,.18,.13,.18,c);face([k,y,0],[k,y+.13,0],[k+.56,y-.17,.13],hex(c))
   }
  }origin()
 }
}
function dogTeam(){
 const [x,z]=trailAt(team.u),[x2,z2]=trailAt(team.u+.001),a=atan2(z2-z,x2-x);
 subjects[0].pos={x,y:1,z,a};
 const range=hypot(cam.x-x,cam.z-z),close=range<48||aboard(0);
 if(!close&&range>580)return;
 group(x,z,13,600).vehicle=true;origin(x,z,a);
 const walnut=0x66371e,oak=0xd59658,cord=0x3c3936;
 for(let s of [-1,1]){
  const d=.461*s;
  rod(-.1,.022,d,2.95,.072,.089,walnut);
  beam([1.37,.055,d],[1.73,.34,d],.037,oak);
  beam([-1.01,1.01,d],[.96,.565,d],.028,oak);
  beam([-1.15,1.22,d],[-.84,.07,d],.039,walnut);
  for(let j=-1;j<2;j++)rod(j*.804,.083,d,.064,.589-j*.14,.072,oak);
  beam([1.74,.34,d],[2.28,.32,0],.014,cord)
 }
 rod(-1.14,1.18,0,.089,.092,1.01,0x512d23);
 rod(0,.248,0,1.94,.085,1.01,oak);rod(-.28,.334,0,1.11,.12,.87,0x99392a);
 rod(.585,.335,0,.592,.19,.869,0xad4531);
 for(let i of [.37,.44,.69,.76])rod(i,.526,0,.035,.01,.867,0xf6c281);

 const coats=[0x3a424e,0x985434,0x666d77,0x242e3a,0xb08e71,0x4a505b];
 function fur(x,y,z,l,h,w,c){
  const A=[x-l,y,z],B=[x+l,y,z];
  const ring=[[x,y+h,z],[x,y+h*.57,z+w*.85],[x,y-h*.51,z+w],[x,y-h,z],[x,y-h*.51,z-w],[x,y+h*.57,z-w*.85]];
  let col=hex(c);
  for(let i=0;i<6;i++){
   let j=(i+1)%6,t=tint(col,[1.11,.88,.67,.72,.83,1][i]);
   face(A,ring[i],ring[j],t);face(B,ring[i],ring[j],t)
  }
 }
 beam([2.28,.32,0],[7.94,.33,0],.012,cord);
 for(let j=0;j<6;j++){
  const s=j%2?1:-1,k=floor(j/2),f=team.stride+j*2.26,u=3.33+k*2.25+.064*sin(f),d=.63*s+.036*sin(f),y=.515+.048*cos(2*f),c=coats[j],iv=0xfff4e4;
  const harness=j%2?0xca3925:0x0b8191;
  if(!close){
   fur(u,y,d,.66,.29,.26,c);fur(u+.41,y+.21,d,.28,.234,.186,c);
   if(range<130){
    beam([u-.3,y,d],[u-.56,y+.276,d],.07,iv);
    for(let b of [-1,1])beam([u+b*.26,y,d],[u+b*.28+.15*sin(f+b),.03,d],.071,iv)
   }
   continue
  }
  quad([u-.67,.008,d-.16],[u+.31,.008,d-.21],[u+.53,.008,d+.17],[u-.44,.008,d+.21],hex(0x44647a));
  beam([u-1,.33,0],[u-.32,y+.056,d],.015,0x6a3626);
  for(const b of [-1,1])for(const side of [-1,1]){
   const ph=f+(side===1?PI:0)+(b===1?2.36:0),r=d+.098*side;
   const hip=[u+.26*b,y,r],knee=[u+.26*b+.13*sin(ph)-.063*b,.26+.068*cos(ph),r];
   const toe=[u+.27*b+.247*sin(ph),.042+.145*max(0,cos(ph)),r];
   beam(hip,knee,.061,c);beam(knee,toe,.037,iv);fur(toe[0]+.038,toe[1],r,.098,.047,.049,iv)
  }
  fur(u,y,d,.566,.22,.186,c);fur(u+.222,y-.052,d,.339,.222,.168,iv);
  fur(u+.335,y+.104,d,.27,.25,.191,c);fur(u+.475,y+.266,d,.246,.208,.18,c);
  fur(u+.616,y+.23,d,.22,.116,.135,iv);fur(u+.793,y+.246,d,.076,.064,.085,0x292831);
  for(const side of [-1,1]){
   const r=d+.098*side,top=[u+.39,y+.585,r+side*.037];
   const A=[u+.316,y+.356,r],B=[u+.527,y+.372,r+.093*side],C=[u+.506,y+.38,r-.081*side];
   face(A,B,top,hex(c));face(A,top,C,hex(c));face(B,C,top,hex(0x96594b));
   fur(u+.584,y+.308,d+.127*side,.036,.034,.027,0x24262b);
   beam([u-.36,y+.1,d],[u+.211,y+.205,d+.119*side],.022,harness);
   beam([u+.211,y+.205,d+.119*side],[u+.35,y-.092,d+.183*side],.026,harness)
  }
  const tail=[u-.614,y+.235+.084*sin(f),d+.132*sin(f*.99)];
  const tuft=[u-.518,y+.393+.094*sin(f),d+.174*sin(f)];
  beam([u-.32,y,d],tail,.064,c);beam(tail,tuft,.057,iv);fur(...tuft,.087,.081,.072,iv)
 }
 origin()
}
