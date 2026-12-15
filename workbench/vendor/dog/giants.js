// One pose connects every powered clip. The left and right hands are derived
// from a single projected axis, including the foreshortened sweep across camera.
function giantBase(){
 return Object.assign(rig('attack',0),{power:1,back:[-61,0,0],front:[73,-9,-1],drag:33});
}
const giantPose=(()=>{
 const rest=[...core,...hold];
 const keys={
  giant1:[
   [0,...rest],[.16,-14,28,-2,-.04,5,.06,.3,16,-161,-13,.96],
   [.318,-33,61,-5,-.29,13,.12,.76,-19,-165,-23,.84],
   [.462,-50,9,-14,-.52,-5,.19,.98,-34,-264,-88,.68],
   [.594,-65,2,-17,-.55,-7,.26,1,-108,-309,-155,.94],
   [.705,-65,3,-17,-.44,-5,.37,1,-113,-317,-156,.94],
   [.758,-36,5,-11,-.14,-2,.51,1,-70,-308,-135,.81],
   [.798,4,12,-1,.37,6,.67,1,-18,-290,-97,.74],
   [.835,70,36,14,.83,14,.78,1,81,-232,-45,.95],
   [.881,133,103,29,1,21,.8,1,167,-131,18,.995],
   [.925,138,111,31,1,21,.75,1,168,-132,18.3,1],
   [1.026,131,104,28,.99,16,.49,.94,165,-137,17.7,1],
   [1.242,121,98,26,.95,13,.34,.9,158,-130,17.7,.98],
   [1.519,82,61,15,.78,8,.16,.63,135,-146,14,.96],
   [1.785,23,18,7,.3,3,.04,.28,77,-166,-5,.96],
   [2.062,-7,-3,-3,-.13,-4,0,.08,24,-212,-31,.99],[2.4,...rest]],
  giant2:[
   [0,...rest],[.14,8,7,2,.03,3,.05,.21,54,-178,-14,.89],
   [.3,-9,23,-2,-.3,4,.07,.66,-3,-169,-87,.43],
   [.456,-54,39,-12,-.51,5,.18,.93,-98,-194,-166,.91],
   [.539,-59,41,-13,-.46,4,.19,1,-122,-193,-168,.97],
   [.62,-8,48,3,.14,3,.22,1,-57,-166,-159,.73],
   [.683,51,53,12,.57,6,.34,1,59,-141,-87,.34],
   [.737,102,39,18,.94,4,.55,1,148,-145,-24,.83],
   [.799,129,31,23,1,2,.54,1,180,-174,-1,.97],
   [.858,120,29,20,.98,-1,.45,1,167,-197,-1,.9],
   [1.03,74,35,12,.9,2,.19,.82,128,-206,-12,.71],
   [1.254,45,37,7,.48,6,.1,.55,85,-172,-7,.89],
   [1.593,-8,9,-1,-.04,0,0,.21,19,-187,-16,.97],
   [1.782,-3,-3,-2,0,-4,0,0,17,-208,-26,1],[2,...rest]],
  giant3:[
   [0,...rest],[.133,9,7,2,.02,0,.07,.16,57,-222,-31,1],
   [.279,23,31,8,.09,2,.14,.46,63,-171,-7,.9],
   [.475,-23,83,4,-.41,13,.11,.86,-37,-116,14,.83],
   [.581,-42,99,2,-.51,17,.18,1,-55,-112,15,.9],
   [.674,31,85,12,.45,11,.33,1,97,-113,11,.98],
   [.741,93,33,16,.85,1,.54,1,168,-163,-4,.988],
   [.799,64,1,4,.86,-9,.65,1,158,-232,-46,.98],
   [.867,31,-3,-5,.63,-13,.71,1,117,-250,-67,.977],
   [.993,18,0,-8,.33,-15,.55,.94,102,-254,-73,.95],
   [1.18,12,9,-1,.19,-9,.19,.74,103,-249,-58,.96],
   [1.39,27,40,9,.36,6,.09,.49,82,-164,-15,.91],
   [1.62,-5,6,-2,-.07,0,0,.15,28,-180,-21,.94],
   [1.811,-3,-4,-1,-.01,-4,0,0,20,-211,-26,1],[2,...rest]],
  recast:[
   [0,...rest],[.162,5,11,1,.08,3,.03,.3,57,-207,-39,.94],
   [.32,14,44,6,.11,10,.05,.66,73,-213,-49,.92],
   [.51,-10,72,9,-.3,20,.02,.97,20,-206,-34,.9],
   [.591,-17,71,8,-.41,19,.12,1,6,-209,-33,.9],
   [.682,39,41,9,.42,3,.65,1,-35,-159,-7,.94],
   [.752,68,28,12,.74,-7,.93,1,-68,-141,7,1],
   [.823,59,27,11,.72,-6,.86,.97,-78,-149,6,1],
   [1.042,35,23,7,.54,-3,.52,.83,-61,-159,2,.97],
   [1.32,6,10,1,.09,1,.09,.36,-3,-178,-11,.94],
   [1.494,-3,-2,-1,-.04,-3,0,.04,24,-206,-26,.99],[1.6,...rest]],
  land:[
   [0,...rest],[.235,-12,0,-8,-.12,-11,.13,.11,-17,-199,-18,1],
   [.396,-17,5,-9,-.19,-10,.05,.31,-33,-187,-7,.93],
   [.642,30,64,15,.43,17,.06,.7,80,-116,9,.95],
   [.73,28,58,14,.42,15,.05,.57,79,-121,8,.97],
   [.897,23,38,8,.26,9,0,.33,70,-149,-3,.97],
   [1.214,-4,-4,-1,-.05,-4,0,.07,22,-209,-28,1],[1.4,...rest]]
 };
 function body(id,t,track){
  const T=timing[id],phase=TAU*t/T;
  const s=giantBase();
  const data=sample(track,t),pri=sample(track,t-.075);
  const [x,y,tilt,twist,look,jaw,grit,gx,gy,r,proj]=data;
  const run=wave(t,0,.18,T-.24,T);
  const past=(j,f,limit)=>max(-limit,min(limit,(data[j]-pri[j])*f))*run;
  const pow=id==='land'?1-at(t,.224,.82):1;
  const rod=staffPose([gx,gy],r,proj);
  let foot=0,step=0,heel=0,offL=-66,offR=65,open=0,blink=0;
  if(id==='giant1'){
   foot=wave(t,.331,.561,.699,.836)*81+wave(t,1.366,1.605,1.688,1.931)*18;
   step=wave(t,.56,.862,1.403,1.904)*86;
   heel=wave(t,.657,.88,1.38,1.991);
   const choke=wave(t,.3,.54,.816,1.136);
   offL+=21*choke;offR-=18*choke;
  }else if(id==='giant2'){
   step=wave(t,.48,.785,1.066,1.621)*86;
   foot=wave(t,.27,.5,.58,.75)*41+wave(t,1.15,1.312,1.405,1.57)*14;
   heel=wave(t,.51,.767,1.04,1.63);
   offR+=19*wave(t,.25,.578,.683,.795);
   offL-=19*wave(t,.25,.545,.683,.794);
  }else if(id==='giant3'){
   foot=wave(t,.62,.869,.991,1.346)*73;
   step=wave(t,.498,.833,1.477,1.828)*46;
   heel=.62*wave(t,.644,.855,1.116,1.439);
   offL+=15*wave(t,.56,.8,1.137,1.54);
   offR-=26*wave(t,.59,.963,1.133,1.571);
  }else if(id==='recast'){
   open=wave(t,.41,.723,1.02,1.466);
   offL+=56*open;
   blink=wave(t,.312,.471,.58,.672);step=wave(t,.46,.72,1.06,1.453)*42;
   foot=wave(t,.389,.539,.551,.705)*21;
  }else if(id==='land'){
   blink=wave(t,.368,.556,.762,.98);
   foot=wave(t,.331,.497,.53,.65)*15;
  }
  const left=polar(rod.o,offL*proj,r),gripR=polar(rod.o,offR*proj,r);
  const right=lerp(gripR,[x+176,-246+y*.62],open);
  const chest=[x,-282+y],head=[x+9+tilt*1.25+2*twist,-386+y+look*.43];
  const hip=[x*.45,-163+y*.557];
  const back=[-49-12*pow+10*heel,-16*heel,27*heel];
  const front=[59+14*pow+step,-9-foot,-1-foot*.24];
  const behind=(id==='giant1'&&t>.36&&t<.842)||(id==='giant2'&&t<.415)||(id==='giant3'&&t>.78&&t<1.247);
  return Object.assign(s,{id,mode:id,t,phase,hip,front,back,chest,head,blink,jaw,grit,look,twist,tilt,
   drag:7+26*pow+6*sin(phase)+past(0,.71,63)+past(1,.19,13),wind:.21*tilt,
   tail:4*sin(phase)+past(0,.32,25),wave:phase,tag:5*sin(phase-.75)+past(0,.47,27),
   ear:2.2*sin(phase-.7)-5*grit-past(0,.29,10),furLag:4*sin(phase-.7)+8*grit,
   power:pow,charge:grit,rod,left,right,open,handTurn:-13-8*open,
   tassel:7*sin(phase-1)-past(9,1.22,110)+past(7,.47,37),behind});
 }
 function guard(t){
  const s=giantBase(),a=t/timing.guard*TAU,b=sin(a),h=1-cos(a),c=sin(2*a);
  const rod=staffPose([30-31*h+9*b,-201+19*h-9*b],-24+10*h+4*b,1);
  const x=5*b-4*h,y=5*c-4*h,tilt=-3*b-1.5*h,look=-1-5*h+2*b;
  return Object.assign(s,{id:'guard',mode:'guard',t,phase:a,rod,tilt,look,
    left:polar(rod.o,-66+22*h,rod.ang),right:polar(rod.o,65,rod.ang),
    chest:[x,-282+y],hip:[x*.45,-163+1.8*c],head:[x+9+tilt*1.25,-386+y+look*.43],
    ear:s.ear+6*b,tag:s.tag+10*b,furLag:s.furLag+6*c,tail:9*sin(a),tassel:s.tassel+18*c,
    drag:33+14*b+6*c,jaw:h*.095,grit:h*.25,wave:a});
 }
 function morph(t){
  // Preserve the original wind-up and the right-facing roar, then re-grip.
  const a=rig('rise',t),b=giantBase(),w=at(t,1.033,1.6);
  if(w===1)return b;
  if(w){
   for(const key in b){
    if(Array.isArray(b[key]))a[key]=lerp(a[key],b[key],w);
    else if(typeof b[key]==='number')a[key]=blend(a[key],b[key],w);
   }
   const ang=blend(a.rod.ang,b.rod.ang,w),proj=blend(a.rod.proj,1,w);
   a.rod=staffPose(lerp(a.rod.o,b.rod.o,w),ang,proj);
   a.left=polar(a.rod.o,(-66+47*wave(t,.57,.795,1.295,1.907)*(1-w))*proj,ang);
   a.right=lerp(polar(a.rod.o,65*proj,ang),[196,-242-60*a.burst],a.open);
  }
  return a;
 }
 return function(id,t){
  if(id==='ult'){
    if(t<1.6)return giantPose('morph',t);
    if(t<3)return giantPose('guard',(t-1.6)*2.4/1.4);
    if(t<4.6)return giantPose('recast',t-3);
    return giantPose('land',t-4.6);
  }
  let s;
  if(id==='morph')s=morph(t);
  else if(id==='guard')s=guard(t);
  else if(t<=0||t>=timing[id])s=id==='land'&&t>0?rig('attack',0):giantBase();
  else s=body(id,t,keys[id]);
  return Object.assign(s,{id,mode:id,t});
 };
})();
