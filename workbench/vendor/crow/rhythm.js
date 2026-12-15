// Seconds on the review clock, seconds on the original pose curves.
// Each setup leads into an accelerating flick; the follow-through runs
// through the wrist before the shoulders and coat settle.
const releaseBeat=.224, reviewPeriod=window.moves.find(m=>m.id==="attack").duration;
const attackRhythm={
 attack:[[0,0],[.005,.13],[.044,.244],[.084,.378],[.139,.525],[.163,.569],[.192,.635],[.224,.73],[.251,.806],[.302,.939],[.385,1.138],[.461,1.366],[.551,1.596],[.64,1.814],[.78,2.12],[1.6,2.4]],
 thrust:[[0,0],[.005,.085],[.043,.2],[.086,.332],[.122,.451],[.161,.527],[.19,.582],[.224,.69],[.249,.765],[.30,.908],[.388,1.128],[.46,1.343],[.547,1.56],[.68,1.816],[1.6,2]],
 lift:[[0,0],[.005,.10],[.046,.225],[.097,.414],[.138,.546],[.164,.604],[.192,.671],[.224,.77],[.265,.893],[.291,.968],[.356,1.128],[.464,1.39],[.558,1.616],[.68,1.82],[1.6,2]]
};
// Eliminate the decorative second wrist swing in the long take. Keep
// release keys untouched so the existing trajectories and hit locations hold.
const swiftArms={
 attack:armKeys.filter(([t])=>![.31,.46,.968,1.06,1.19,1.34].includes(t)).concat([
  [.34,53,4,33,93,125,.81,.70,.34,.66,.21],
  [1.06,49,6,68,82,97,.88,.81,.58,.04,.66],
  [1.30,45,5,87,118,139,.92,.76,.26,.13,.21]
 ]).sort((a,b)=>a[0]-b[0]),
 thrust:casts.thrust.arm.map(row=>row[0]===.3?[.30,52,2,50,68,80,.87,.78,.36,.32,.21]:row[0]===.425?[.425,39,-2,78,1,-23,.81,.57,.48,.55,.22]:row),
 lift:casts.lift.arm
};
const swiftClock=(id,t)=>sample(attackRhythm[id],t)[0];
function swiftPose(id,t){
 const k=swiftClock(id,t),s=groundRig(id,k);
 // Let the cloth settle on its own clock. Resume the breathing curve as
 // fingers disappear under the mantle; avoid replaying a frozen final pose.
 if(id!=='lift'&&t>0&&t<.58){
   const [x,y,u,r,p,l,h,spread]=sample(swiftArms[id],k);
   s.shoulder=[s.chest[0]+x,s.chest[1]+y+5];
   s.elbow=point(s.shoulder,69*l,u);s.wrist=point(s.elbow,70*h,r);
   s.tip=point(s.wrist,id==='attack'?57:53,p);s.p=p;s.spread=spread;
 }
 if(t<=.41)return s;
 const a=eased((t-.41)/.315),b=eased((t-.54)/.39)*(1-eased((t-1.034)/.566));
 const v=sin(2*PI*(t-.61)/1.04),start=groundRig(id,0);
 const tr=s.trail,flow=s.flow,fall=s.fall,lag=s.lag,flap=s.flap;
 for(const key of ['chest','head','hips','shoulder','elbow','wrist','tip'])s[key]=between(s[key],start[key],a);
 for(const key of ['chin','tilt','back','facing','neckLift','yaw','flare','spread','heat','heel'])s[key]=mix(s[key],start[key],a);
 const coat=eased((t-.58)/.26);
 Object.assign(s,{trail:mix(tr,start.trail,coat)-8*b+5*b*v,flow:mix(flow,start.flow,coat)+4*b*v,
    fall:mix(fall,start.fall,coat)+.12*b,flap:mix(flap,start.flap,coat)-3*b,lag:mix(lag,start.lag,coat)+4*b*v,
    blink:1-eased(abs(t-1.115)/.082)});
 const drift=-1.8*b,breath=-6.4*b;
 for(const key of ['chest','head','shoulder'])s[key]=[s[key][0]+drift,s[key][1]+breath];
 s.hips[1]+=breath*.19;s.chin-=3.45*b;s.facing-=.017*b;s.tilt-=1.28*b;
 return s;
}
function briskGround(id,t,on){
 const k=swiftClock(id,t),s=swiftPose(id,t);
 const [back,front]=!on?['','']:id==='attack'?fx(k,s,t-releaseBeat):['',castFX(id,t,z=>swiftPose(id,z).tip,Infinity,0,true)];
 return groundFrame(s,397,G(397,574,0,shadowPair()+back+hero(k,s)+front));
}
