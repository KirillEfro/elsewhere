'use strict';
// A fictional inlet in the Cyclades. Short headlands around an open
// strait leave the ancient sanctuary standing on its own reef.
const temple={x:49,z:-402,a:.29};
function coastHeight(x,z){
 let crag=(noise(x*.017,z*.017)-.5)*12+(noise(x*.052,z*.052)-.5)*5;
 let island=(u,v,w,d,h)=>h*(1-hypot((x-u)/w,(z-v)/d))+crag;
 let shore=max(island(-264,-195,158,150,82),island(-369,-230,145,249,110),
  island(-410,313,173,375,107),island(-655,148,229,596,142),
  island(429,-443,218,285,96),island(310,-321,104,112,44),
  island(380,290,152,246,79),island(677,41,302,534,168),
  island(-51,814,284,142,58),island(-741,-728,278,318,80),
  island(157,-1030,390,154,65),island(-186,-890,93,119,38));
 return shore+(noise(z*.006,x*.012)-.5)*min(26,max(0,shore*.67))
}
function chalkHouse(x,z,scale,church=false){
 const h=ground(x,z),w=rand(8,12)*scale,d=w*rand(.76,1.14),y=(church?9:rand(4,8))*scale;
 const walls=hex(church?0xfff9ed:[0xfffcf6,0xfffcf4,0xf5eddf,0xfff6e1,0xa9d2dd][floor(rand(0,5))]);
 const blue=hex(0x16568a);
 houses.push([x,z,h+y+(church?16:2),w]);
 origin(x,z,rand(.05,.46),h);group(x,z,w+6);current.capSnow=true;
 const drop=min(h,12);box(0,-drop,0,w,drop+y,d,walls);
 box(0,y-.36,0,w+.45,.5,d+.45,hex(0xfffaf0));
 if(church){
  let r=w*.38;
  frustum(0,y,0,r,r,4,walls,16);
  for(let i=0;i<6;i++)frustum(0,y+4+r*sin(i*PI/12),0,r*cos(i*PI/12),r*cos((i+1)*PI/12),r*(sin((i+1)*PI/12)-sin(i*PI/12)),hex(0x2a80c1),16);
  rod(0,y+4+r,0,.28,2.4,.28,0xfff9ec);rod(0,y+5.4+r,0,1.6,.24,.24,0xfff9ec);
  for(let j=0;j<8;j++)rod(sin(j*.7854)*r,y+.5,cos(j*.7854)*r,.78,2.66,.78,0x214679)
 }else if(random()<.62)box(w*.24,y,1,w*.36,2.64,d*.5,walls);
 group(x,z,w+6,1630);
 // Four façades share the same local coordinates. Shutters face outward
 // on each wall and the light comes from the panes, never the frames.
 for(const i of [-1,1]){
  const lit=random()>.37?1:0;
  for(let side=0;side<4;side++){
   const sign=side%2?1:-1,length=side<2?w:d,depth=side<2?d:w;
   const pane=(u,v,q,r,out,c,l=0)=>{
    function pt(a,b){return side<2?[a,b,sign*(depth*.5+out)]:[sign*(depth*.5+out),b,a]}
    quad(pt(u-q/2,v),pt(u+q/2,v),pt(u+q/2,v+r),pt(u-q/2,v+r),c,l)
   };
   const x0=i*length*.266,h0=y>6.3*scale?y*.535:y*.39;
   const rows=y>6.3*scale&&!church?2:1;
   for(let j=0;j<rows;j++){
    const v=j?.75*scale:h0,A=min(1.37*scale,length*.149),B=1.54*scale;
    pane(x0,v,A*1.17,B*1.07,.049,blue);
    pane(x0,v+B*.07,A*.94,B*.93,.091,hex(0x143955),j?(1-lit):lit);
    pane(x0,v-.06,A*1.44,.126,.133,hex(0xfaf1d9));
    if((side+j+(i+1)/2)%3!==1){
     for(const edge of [-1,1])pane(x0+edge*A*.79,v,A*.30,B*1.02,.105,hex(0x256fa2))
    }else pane(x0,v,A*.076,B,.115,hex(0xf6f2de))
   }
  }
 }
 box(0,-1,-d*.5,1.6*scale,3.8*scale,.24,blue);
 if(random()<.46){
  box(0,y*.46,-d*.5-.85,w*.86,.31,1.9,walls);
  rod(0,y*.46+1,-d*.5-1.6,w*.83,.14,.12,0x226587);
  for(let j=-4;j<=4;j++)rod(w*.10*j,y*.46,-d*.5-1.6,.088,1,.088,0x226587)
 }
 origin()
}
function sanctuary(){
 const {x,z,a}=temple;
 const stone=hex(0xe5ceaa),sunlit=hex(0xffe6bc),dark=hex(0x9d8162);
 let m=group(x,z,87);m.tidal=m.capSnow=true;
 origin(x,z,a,-10.65);
 // The lower drums, fallen architraves and all three steps are only
 // fully exposed in the low-water view.
 for(let i=0;i<4;i++)box(0,-4+i,0,82-i*3,1,100-i*3,tint(stone,.82+.042*i));
 function column(x,z,height){
  const n=24,tone=rand(.91,1.03);
  let broken=height<28,tilt=rand(0,6);
  box(x,0,z,6.6,.74,6.6,tint(stone,.93));
  frustum(x,.74,z,3.21,2.76,.66,sunlit,16);
  let levels=[1.4,6.6,11.7,16.9,22.2,27.5].filter(h=>h<height-.4);
  levels.push(height);
  function point(i,y,last){
   let a=i*TAU/n,r=(2.76-y*.021)*(i%2?.963:1);
   return [x+r*sin(a),y+(last&&broken?sin(a+tilt)*1.25+sin(3*a)*.31:0),z+r*cos(a)]
  }
  for(let j=1;j<levels.length;j++){
   let c=rand(.94,1.03)*tone,top=j===levels.length-1;
   for(let i=0;i<n;i++){
    let light=.79+.16*sin((i+.5)*TAU/n)-.13*cos((i+.5)*TAU/n)+(i%2?.07:-.048);
    let u=point(i,levels[j],top),v=point(i+1,levels[j],top);
    quad(point(i,levels[j-1],false),point(i+1,levels[j-1],false),v,u,tint(stone,light*c));
    if(top&&broken)face(u,v,[x,height+.11,z],tint(sunlit,.91+.08*sin(i)),2)
   }
  }
  if(!broken){
   frustum(x,27.4,z,2.27,2.49,.6,dark,16);
   frustum(x,28,z,2.46,3.22,1.12,sunlit,16);
   box(x,29.12,z,6.79,.88,6.79,sunlit)
  }
 }
 for(let i=0;i<6;i++){
  column((i-2.5)*12.4,-42,[28,28,28,28,28,16][i]);
  column((i-2.5)*12.4,42,[28,10,5,21,28,28][i])
 }
 for(let j=1;j<7;j++){
  column(-31,j*12-42,[0,28,28,18,6,22,28][j]);
  column(31,j*12-42,[0,20,8,14,28,28,28][j])
 }
 function arch(x,z,width,depth){
  box(x,30,z,width,2.03,depth,stone);box(x,32,z,width+.31,.48,depth+.31,sunlit);
  box(x,32.48,z,width,2.05,depth,tint(stone,.81));
  box(x,34.53,z,width+.84,.81,depth+.84,sunlit)
 }
 arch(-6.2,-42,56.5,5.86);arch(-31,-27.1,5.43,24.2);
 arch(31,24.1,5.92,41.8);arch(23.8,42,19.5,5.42);
 for(let j=-8;j<6;j++){
  let u=j*4;
  box(u,32.5,-45.05,1.86,2.06,.43,stone);
  for(let i=-1;i<=1;i++)box(u+i*.49,32.67,-45.3,.16,1.74,.11,dark)
 }
 // A fractured gable with an exposed tympanum and border stones.
 for(let w of [-44.74,-39.27]){
  face([-34,35.32,w],[0,44.22,w],[0,35.32,w],tint(stone,.84));
  quad([0,44.22,w],[12.63,40.93,w],[16.4,35.32,w],[0,35.32,w],tint(stone,.88));
  face([12.63,40.93,w],[11.3,36.64,w],[16.4,35.32,w],tint(stone,.71))
 }
 for(let [u,v,y,k] of [[-35,0,35.48,44.69],[0,12.95,44.69,41.2]]){
  quad([u,y,-45.5],[v,k,-45.5],[v,k,-38.5],[u,y,-38.5],sunlit,2);
  for(let w of [-45.5,-38.5])quad([u,y-1.02,w],[v,k-1.02,w],[v,k,w],[u,y,w],sunlit)
 }
 quad([12.63,40.93,-44.74],[12.63,40.93,-39.27],[16.4,35.32,-39.27],[16.4,35.32,-44.74],stone);
 for(let j=0;j<56;j++){
  const u=rand(-23,23),v=rand(-33,33);
  box(u,0,v,rand(1,7),rand(1,5),rand(2,7),tint(stone,rand(.63,.98)))
 }
 origin();
 for(let j=0;j<39;j++){
  let a=rand(0,TAU),rx=x+sin(a)*rand(54,73),rz=z+cos(a)*rand(55,68);
  let r=rand(1.7,8),h=rand(.6,6);
  group(rx,rz,r*2);origin(rx,rz,rand(0,3));
  frustum(0,0,0,r,r*.49,h,hex(0xa9947a),6);frustum(0,h,0,r*.49,0,r*.16,hex(0xedcfa2),6)
 }
 origin()
}
function buildCoast(){
 sanctuary();
 chalkHouse(-195,-241,1.72,true);
 chalkHouse(324,-360,1.46,true);
 for(let [x,z,r,d] of [[-245,-236,118,123],[355,-351,112,130],[-388,259,95,142],[384,242,87,122]]){
  for(let i=0;i<245;i++){
   let a=x+rand(-r,r),b=z+rand(-d,d),h=ground(a,b);
   if(h<4||h>83||houses.some(q=>hypot(a-q[0],b-q[1])<q[3]*.58+7))continue;
   chalkHouse(a,b,rand(.87,1.38))
  }
 }
 for(let j=0;j<13800;j++){
  let x=rand(-990,990),z=rand(-1060,1050),h=ground(x,z);
  if(h<2.4||h>98||noise(x/51,z/48)<.36||houses.some(q=>abs(q[0]-x)<q[3]*.62+1&&abs(q[1]-z)<q[3]*.62+1))continue;
  const cypress=random()<.46;
  tree(x,max(0,h-1.9),z,cypress?rand(13,25):rand(7,15),cypress?1:2)
 }
}
