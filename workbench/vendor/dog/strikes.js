// Ground action tracks share the original guard. Columns are time, torso x/y,
// lean, shoulder turn, gaze, jaw, brow, then the four projected staff tracks.
const groundPose = (()=>{
 const rest=[...core,...hold];
 const tracks={
  sweep:[
   [0,...rest],[.18,-13,11,-3,-.21,1,.03,.38,-16,-180,-20,.94],
   [.385,-55,29,-9,-.54,4,.08,.78,-110,-208,-18,.75],
   [.494,-51,32,-6,-.45,5,.08,1,-106,-195,-13,.59],
   [.572,0,30,3,.13,5,.22,1,-26,-159,-3,.45],
   [.64,67,27,13,.58,4,.35,1,111,-145,6,.84],
   [.69,98,23,18,.91,3,.39,1,163,-156,2,1],
   [.753,104,24,18,1,2,.33,1,183,-199,-3,1],
   [.859,93,29,15,.94,3,.15,.76,156,-222,3,.89],
   [1.078,70,30,12,.75,3,.06,.56,119,-226,6,.81],
   [1.31,38,22,7,.39,2,0,.43,81,-180,2,.89],
   [1.54,9,6,1,.1,-2,0,.14,44,-181,-13,.96],
   [1.76,-3,-4,-2,-.08,-3,0,.02,20,-206,-28,1],[2,...rest]
  ],
  lift:[
   [0,...rest],[.19,14,7,4,.07,2,0,.22,55,-182,-14,1],
   [.39,-28,49,2,-.28,10,.07,.62,9,-131,12,.85],
   [.505,-35,73,6,-.43,14,.09,.9,-13,-120,14,.87],
   [.592,-13,74,9,-.2,12,.16,1,23,-117,15,.92],
   [.666,50,49,12,.27,8,.34,1,114,-144,10,.98],
   [.72,83,17,9,.75,-1,.49,1,166,-181,-10,1],
   [.777,72,-9,3,.88,-11,.45,1,164,-248,-37,.99],
   [.849,41,-14,-6,.70,-16,.3,1,134,-290,-53,.96],
   [.981,24,-10,-7,.45,-12,.17,.85,107,-283,-55,.93],
   [1.157,21,5,1,.31,-4,.04,.63,88,-250,-46,.97],
   [1.412,23,24,6,.22,3,0,.36,65,-194,-16,1],
   [1.68,-4,-4,-2,-.05,-2,0,.05,25,-191,-18,1],[2,...rest]
  ],
  hit:[
   [0,...rest],[.078,-4,3,-1,-.05,1,.01,.22,30,-198,-23,1],
   [.127,-51,-2,-12,-.32,-14,.39,1,2,-215,-17,.97],
   [.181,-81,4,-22,-.6,-25,.68,1,-35,-219,-10,.91],
   [.246,-87,19,-20,-.67,-20,.55,.91,-50,-198,-6,.91],
   [.357,-69,44,-7,-.43,7,.24,.81,-38,-146,7,.99],
   [.495,-37,48,6,-.15,17,.08,.83,5,-140,11,1],
   [.642,-18,28,4,.04,8,.04,.57,37,-166,-4,.97],
   [.84,6,2,1,.09,-2,0,.26,40,-208,-30,.99],
   [1.042,1,-3,0,0,-2,0,.04,28,-203,-26,1],[1.2,...rest]
  ]
 };
 return (id,t)=>{
  // A kill is a normal heavy strike. Only the target reacts differently.
  if(id==='kill')return Object.assign(rig('attack',min(t,timing.attack)),{id,t});
  const a=tracks[id],T=timing[id];
  const s=rig('attack',0);
  s.id=s.mode=id;s.t=t;
  if(t<=0||t>=T)return s;
  const [x,y,tilt,twist,look,jaw,grit,gx,gy,r,proj]=sample(a,t);
  const earlier=sample(a,t-.085),damp=1-at(t,T-.22,T);
  const dx=(x-earlier[0])*damp,dy=(y-earlier[1])*damp;
  const vel=(gx-earlier[7])*damp,turn=(r-earlier[9])*damp;
  const phase=TAU*t/T;
  const limit=(v,m)=>max(-m,min(m,v));
  let hip=[.46*x,-163+y*.53],front=s.front,back=s.back;
  let charge=0,blink=0,shiftL=0,shiftR=0;
  if(id==='sweep'){
   const surge=wave(t,.399,.699,1.177,1.66),step=wave(t,.26,.48,.53,.682);
   const settle=wave(t,1.11,1.336,1.421,1.677);
   front=[59+73*surge,-9-30*step-15*settle,-1-17*step+10*settle];
   back=[-49+16*surge,-12*surge,23*surge];
   hip=[x*.54+11*wave(t,.41,.574,.603,.75),hip[1]];
   charge=wave(t,.35,.59,.739,.99);
   shiftR=-26*wave(t,.49,.697,.85,1.22);
   shiftL=-13*wave(t,.361,.71,.84,1.16);
  }else if(id==='lift'){
   const step=wave(t,.31,.6,1.216,1.68),toe=wave(t,.6,.76,.964,1.241);
   const reach=wave(t,.19,.418,.451,.597),returning=wave(t,1.223,1.408,1.491,1.708);
   front=[59+51*step,-9-27*reach-12*returning,-1-9*reach+8*returning];
   back=[-49+19*toe,-14*toe,25*toe];
   hip=[.51*x,-163+.64*y+7*step];
   charge=wave(t,.41,.616,.83,1.098);
   shiftL=13*wave(t,.21,.4,.58,.74);
   shiftR=-22*wave(t,.651,.776,1.04,1.351);
  }else if(id==='hit'){
   const flinch=wave(t,.108,.266,.42,.72),slide=wave(t,.14,.336,.651,.972);
   front=[59-33*slide,-9-18*flinch,-1-26*flinch];
   back=[-49-40*slide,-6*wave(t,.634,.76,.802,.972),0];
   hip=[x*.54,-163+.65*y+8*flinch];
   blink=max(wave(t,.091,.141,.347,.509),.43*wave(t,.625,.66,.70,.773));
  }
  const rod=staffPose([gx,gy],r,proj);
  const left=polar(rod.o,(-66+shiftL)*proj,r);
  const right=polar(rod.o,(65+shiftR)*proj,r);
  return Object.assign(s,{
    phase,hip,front,back,chest:[x,-282+y],head:[x+9+1.24*tilt+2*twist,-386+y+.43*look],
    blink,jaw,grit,look,twist,tilt,rod,left,right,charge,
    ear:2.2*sin(phase-.7)-limit(.32*dx-.12*dy,12)-4*grit,
    tag:5*sin(phase-.75)+limit(.6*dx-tilt,23),
    tail:4*sin(phase)-limit(.25*dx,12),furLag:4*sin(phase-.7)+7*grit,
    drag:7+6*sin(phase)+max(-20,min(68,.82*dx+.12*dy))+16*charge,
    wind:.22*tilt,wave:phase,tassel:7*sin(phase-1)+limit(.61*vel-.91*turn,78)
  });
 };
})();

// Trace the world-space position of the moving star, including foreshortening.
const groundEffects=(()=>{
 const rose='#edac67',amber='#ffc864',pale='#fff9d4',lilac='#ba8cff',purple='#7040c7';
 const ring=(r,c,w,a=1)=>'<circle r="'+n(r)+'" fill="none" stroke="'+c+'" stroke-width="'+n(w)+'"'+op(a)+'/>';
 const target=P('M0 -85L38 -32L47 0L0 68L-47 0L-38 -32Z',nightSilk,4)+
  P('M0 -76L32 -29L34 -6L0 53L-34 -6L-32 -29Z',lapis,2)+
  P('M0 -66L-6 -13L-29 -18Z','#a29fe7')+
  P('M-67 -19L-37 -2L-18 26L-4 31L0 71L-26 48L-54 32ZM67 -19L37 -2L18 26L4 31L0 71L26 48L54 32Z',lacquer,3.3)+
  L('M-60 -10L-32 23L-5 39M60 -10L32 23L5 39',brass,4)+
  P('M-27 -17L0 -27L27 -17L0 20Z',ink,2)+
  P('M-19 -13L0 -19L19 -13L0 8Z','#72edfa')+P('M-9 -13L0 -16L-1 2Z','#fafff9')+
  G(0,-64,0,clasp,.72);
 function trailed(s,period,thickness,f){
  const pts=[],out=[];
  for(let i=0;i<=22;i++)pts.push(groundPose(s.id,s.t-period*(1-i/22)).rod.head);
  const normals=pts.map((p,i)=>{
   const a=pts[max(i-1,0)],b=pts[min(i+1,22)];
   return atan2(b[1]-a[1],b[0]-a[0])/D+90;
  });
  for(const [os,w,c,k] of [[0,1,purple,.53],[0,.77,lilac,.94],[-.04,.38,pale,1],[1.29,.055,rose,.97],[-1.25,.055,purple,.8]]){
    const edge=sign=>pts.map((p,i)=>pt(polar(p,thickness*(os+sign*w*sin(PI*i/24)*at(i,0,8)),normals[i])));
    out.push(P('M'+edge(1).concat(edge(-1).reverse()).join('L')+'Z',c,0,ink,k*f));
  }
  return out.join('');
 }
 function debris(x,y,u,tilt,wide){
  let a='';
  for(let i=0;i<12;i++){
   const z=sat((u-i%4*.047)/(.7+.09*(i%3)));
   if(!z||z>=1)continue;
   const dir=tilt+sin(i*61.12)*wide,d=(13+z*(32+54*abs(sin(8.9*i))));
   const p=polar([x,y],d,dir);
   const size=sin(PI*sqrt(z))*(.46+.14*(i%4));
   a+=G(p[0],p[1]+z*z*33,dir+45*z,i%4?P('M-15 0L1 -3L11 0L2 3Z',i%2?amber:lilac,1,i%2?rose:purple):spark,size);
  }
  return a;
 }
 // The marker stays at the point of contact while the staff recovers.
 const [impactX]=rig('attack',smashImpact).rod.head;
 function killArt(s){
  const t=s.t,x=impactX,age=s.sinceImpact??(t-smashImpact);
  const [swing,hit]=impactFX({...s,id:'attack'});
  const visible=wave(t,.036,.18,smashImpact-.01,smashImpact+.056);
  let back='',front='';
  if(visible){
   const squash=at(age,-.037,.005);
   const y=-87+4*sin(6*t)+53*squash;
   back+=E(x,-2,79,12,'url(#shadow)',visible)+
    G(x,y,3*sin(5*t)-12*squash,target,.92+.18*squash,.92-.57*squash,visible);
  }
  if(age>=0&&age<.91){
   // The target breaks first. The vertical marker trails the impact flash.
   const rise=at(age,.04,.18),strength=1-at(age,.235,.675);
   if(rise&&strength){
    back+=G(x,-5,0,E(0,-224,67,275,'url(#mint)',.88)+
     P('M-9 0L-17 -369L0 -511L17 -369L9 0Z',purple)+
     P('M-6 0L-11 -363L0 -494L11 -363L6 0Z',amber)+
     P('M-3 0L-6 -355L0 -478L6 -355L3 0Z',pale)+
     L('M-19 -39L-28 -284M21 -114L26 -368',rose,2.3),
     strength,rise,strength);
   }
   for(let i=0;i<18;i++){
    const u=sat((age-.013*(i%5))/(.43+.065*(i%6)));
    if(!u||u>=1)continue;
    const d=sin(PI*u),piece=i%5===2?spark:P('M-9 -16L7 -6L11 8L-3 15L-11 -5Z',i%4?lapis:brass,1.4)+P('M-9 -16L7 -6L-3 7Z',i%4?'#98a6e6':glint);
    const dx=sin(38.4*i)*(35+81*sqrt(u)),dy=-43-22*sin(4*i)-(81+92*abs(cos(i)))*d+30*u*u;
    const shard=G(x+dx,dy,37*i+236*u,piece,d*(.51+.13*(i%4)));
    if(i%3)back+=shard;else front+=shard;
   }
  }
  return [swing+back,hit+front];
 }
 return s=>{
  const {id,t}=s;
  let back='',front='';
  if(id==='kill')return killArt(s);
  if(id==='hit'){
   const age=t-.089;
   if(age>=0&&age<.45){
    const x=59,y=-256;
    front+=flash(x,y,age,.91)+debris(x,y,age/.44,-46,90);
    const z=at(age,0,.15);
    front+=G(x,y,-28,ring(33+53*z,amber,4)+ring(21+52*z,pale,2),.32,1,1-at(age,.11,.324));
   }
   back+=flecks((t-.124)/.51,-80,0,10,60,37);
   return [back,front];
  }
  const low=id==='sweep',hit=low?.686:.72,age=s.sinceImpact===undefined?t-hit:s.sinceImpact*1.31,trail=low?wave(t,.501,.653,.756,.838):wave(t,.548,.689,.826,.929);
  if(trail>0){
   const art=trailed(s,low?.195:.173,low?30:35,trail);
   back+=art;
  }
  if(age>=0&&age<.43){
   const [x,y]=groundPose(id,hit).rod.head;
   front+=flash(x+24,y,age,.69)+debris(x+14,y,age/.43,low?-22:-72,low?64:54);
  }
  back+=flecks((s.sinceImpact===undefined?t-(low?.544:.588):1.38*s.sinceImpact+.08)/.53,-22,0,7,74,low?35:55);
  return [back,front];
 };
})();
