// All seven flying actions meet at the same floating posture. It is the
// shoulders and the wing wrist that turn first. The primaries trail them.
const launchFor={wing1:'attack',wing2:'thrust',wing3:'lift'};
const TAU=2*PI;
const pulse=(x,a,b,c,d)=>eased((x-a)/(b-a))*(1-eased((x-c)/(d-c)));
const brokenWings=[
 [0,1,.95,.62,12,.93,.56],[.12,1,1.02,.81,-3,1,.97],[.24,1,1.04,.89,-6,1.02,1],
 [.41,1,.88,.47,20,.95,.75],[.65,.98,.78,.12,36,.77,.42],
 [.85,.93,.74,.05,47,.65,.32],[1.1,.55,.53,.29,45,.41,.13],[1.42,0,.24,.43,18,.13,0]];
function strokeOf(q,side,t){
 const base=sample(quillKeys,t);
 if(!q.loop)return base;
 const a=q.cycle+(t-q.t)*q.phaseRate;
 if(q.broken){
  const data=sample(brokenWings,q.clock+t-q.t+(side===1?-.048:.025));
  data[2]+=side*.17*q.broken;data[3]+=side*8*q.broken;
  return mixList(base,data,q.loop);
 }
 const beat=sin(a+.27);
 const flap=cos(a-.24);
 const bend=q.strain||0,hit=q.release||0;
 const target=[1,.93+.065*beat-.06*bend+.036*hit,
  .69+.23*beat-.18*bend+.085*hit+.09*side*bend,
  6+16*cos(a+.71)+20*bend-8*hit+side*(7*bend-5*hit),
  .935+.059*flap-.057*bend,.60+.128*beat+.18*hit];
 return mixList(base,target,q.loop);
}
function swingOf(q,side){
 const claw=side===1;
 const base=sample(arms,claw?q.t:q.t-.033);
 if(!q.loop)return base;
 const wave=sin(q.cycle-.53+(claw?0:-.28));
 let gesture=[47-7*wave,24-9*wave,7-9*wave,.825+.066*wave,.968,4*wave-1];
 if(q.cast){
  if(claw){
   const coord=sample(swiftArms[q.cast],q.clock);
   const [x,y,u,r,p,k,j,spread]=coord;
   gesture=mixList(gesture,[u,r,p,spread,j,-y],q.acting);
  }else gesture=mixList(gesture,[25+8*q.release,10-16*q.strain,4-27*q.strain,.97,1,10*q.strain-3*q.release],q.acting);
 }
 if(q.broken){
  const limit=q.clock-(claw?0:.06);
  const droop=sample([[0,47,24,7,.84,.97,0],[.23,4,10,36,1,1,9],
    [.51,45,66,96,.51,.98,-3],[.89,77,94,108,.24,.99,-9],
    [1.39,83,100,119,.08,1,-14]],limit);
  gesture=mixList(gesture,droop,eased(limit/.14));
 }
 return mixList(base,gesture,q.loop);
}
function suspend(id,time){
 const cast=launchFor[id],broken=id==='fall',full=id==='ult';
 let source=full?time:id==='morph'?time:id==='recast'?time+3.0:id==='land'?time+4.6:2.13;
 const quick=!!cast;
 const cycleLength=quick?reviewPeriod:(cast&&cast!=='attack')?1:1.2;
 const phaseRate=TAU/cycleLength;
 const clock=id==='morph'||id==='recast'&&time>.82?time-1.6:time;
 const cycle=phaseRate*clock+TAU*2;
 const loop=full?0:id==='morph'?eased((time-1.24)/.36):
  id==='recast'?1-pulse(time,0,.225,1.05,1.6):id==='land'?1-eased(time/.32):1;
 const q=pose(source);
 q.loop=loop;q.clock=time;q.cycle=cycle;q.phaseRate=phaseRate;
 q.power=eased((source-.725)/.245)*(1-eased((source-4.92)/.28))*(1-q.blink);
 if(loop){
  const a=cycle, wave=sin(a-.53),down=cos(a-.3);
  const f=(key,target)=>{q[key]=mix(q[key],target,loop)};
  const buoy=123-16.5*down;
  f('lift',buoy);f('air',1);f('chin',1+3*down);
  f('knee',.038*(1+wave));f('yaw',-.948+.04*down);f('curl',1);
  f('flow',-1-8*wave+1.7*sin(2*a+.2));f('heat',.87+.06*wave);
  f('flap',-2-9*down);f('fall',.7+.182*wave);f('flare',.52+.16*wave);
  f('trail',-14-13*sin(a-.9));f('tilt',-1.5*wave);
  q.chest=mixList(q.chest,[2.4*wave,-284-3*wave],loop);
  q.hips=mixList(q.hips,[3.25*sin(a-.8),-162],loop);
  q.head=mixList(q.head,[q.chest[0]+1+.96*wave,q.chest[1]-102],loop);
  q.ripple=mix(10*q.t,20+2*sin(a),loop);

 }
 if(cast||id==='hover'||broken){
  q.fxPhase=TAU*time/(cycleLength*(quick?1:2));q.orbit=3.776+q.fxPhase;
 }else if(id==='land')q.orbit=3.776+time*2.36;
 else if(id==='recast')q.orbit=3.776+time*TAU/1.60-.47*sin(TAU*time/1.6);
 if(cast){
  if(quick)q.clock=time=swiftClock(cast,time);
  const at=casts[cast].at,g=groundRig(cast,time);
  const acting=pulse(time,.12,.45,at+.10,1.48);
  q.cast=cast;q.acting=acting;q.ignoreLinks=pulse(time,.05,.34,1.35,1.74);
  q.strain=pulse(time,.22,at-.25,at-.18,at);
  q.release=pulse(time,at-.09,at+.016,at+.056,at+.39);
  const follow=pulse(time,.18,.52,at+.19,1.30);
  q.chest[0]+=g.chest[0]*.62*acting;
  q.chest[1]+=(g.chest[1]+282)*.51*acting;
  q.head[0]=q.chest[0]+1+acting*(g.head[0]-g.chest[0]+7);
  q.tilt=mix(q.tilt,g.tilt*.78,acting);
  q.strikeFacing=g.facing;
  q.chin=mix(q.chin,g.chin,acting);
  q.yaw=mix(q.yaw,-.1,acting);
  q.lift+=12*q.release-13*q.strain;
  q.trail+=g.trail*.47*acting;
  q.flow+=g.flow*.45*acting;
  q.heat=quick?mix(q.heat,.79+.21*follow,acting):.79+.21*follow;
 }
 let gazePitch=q.chin;
 if(broken){
  const shock=eased(time/.234),fold=eased((time-.25)/.63);
  q.broken=shock;
  const [l,tilt,chin,drift,knee]=sample([[0,q.lift,0,2,0,.05],[.1,118,-6,-8,-7,.07],[.23,153,-14,-17,-31,.34],
   [.39,146,-6,-9,-38,.62],[.55,129,6,9,-31,.52],[.86,75,15,17,-8,.28],[1.1,40,21,18,7,.4],[1.35,2,18,20,12,.65]],time);
  gazePitch=mix(gazePitch,chin,shock);
  q.lift=l;q.tilt=tilt;q.chin=chin;q.knee=knee;
  q.chest[0]+=drift;q.head[0]+=drift+fold*17;q.hips[0]+=drift*.48;
  q.blink=eased((time-.16)/.12);
  q.flow+=14*fold-12*shock;q.heat=1-fold;
  q.yaw=-.98+.49*fold;
  q.power*=1-q.blink;q.ignoreLinks=eased(time/.14);
  q.fall+=.5*fold;
 }
 // Keep looking toward the opponent while the shoulders open for the wings.
 // Use the narrow idle/walk range on a nod, and the ground strike on a cast.
 const gaze=1-.042*eased((gazePitch+6)/24);
 q.facing=cast?mix(gaze,q.strikeFacing,q.acting):gaze;
 q.cx=480+.746*q.chest[0];q.cy=576+.746*(q.chest[1]-q.lift);
 return q;
}
function skyProjectile(id,time){
 const q=suspend(id,time);
 const [u,r,p,spread,len,rise]=swingOf(q,1);
 const b=point([52,5-rise],67,u),c=point(b,72*len,r);
 const end=point(c,55,p);
 return [q.cx+.746*end[0],q.cy+.746*end[1]];
}
function scatter(q,t){
 const kick=eased((t-.05)/.18)*(1-eased((t-.23)/.39));
 let art=G(q.cx+12,q.cy+18,13,flareDisc(119,.85)+G(0,0,0,sparkFlare,1.77),kick);
 for(let i=0;i<46;i++){
  const d=i%2?1:-1,seed=sin(i*24.681),z=cut((t-.38-.012*i)/(.77+.14*cos(i*2.35)+.24*(i/46)));
  if(z<=0||z>=1)continue;
  const lift=sin(PI*z);
  const start=35+abs(seed)*(i<30?226:77),x=461+d*start*(1+z*.37)+25*sin(i+z*6.7);
  const y=272+seed*64+(i>=30?42:3)+z*z*262-84*lift;
  const feather=P('M-21 0Q-14 -12 0 -8L-4 -4L7 -6L23 1L9 4L14 6Q-2 13 -21 0Z','#2d1738',1.5)+
   P('M-17 0Q-9 -6 3 -4L19 1L-2 0L5 2Z',i%3?'#ad4567':'#ff6841');
  const size=(.62+.44*abs(seed))*lift;
  art+=G(x,y,d*(i*27+193*z),feather,size,size*(.2+.8*abs(sin(i+8*z))));
 }
 return art;
}
function renderAir(id,t,on){
 const q=suspend(id,t);
 const shade=id==='fall'?1-eased((t-.43)/1.03):1;
 const density=eased((q.t-.24)/.78)*(1-eased((q.t-4.77)/.81))*shade;
 const sky=on&&density?'<rect width="960" height="680" fill="url(#night)" opacity="'+N(density*.69)+'"/>':'';
 let live=body(q);
 const [back,front]=on?ritual(q.t,q):['',''];
 const a=q.air;
 const shadow=G(0,0,0,E(480,576,156+65*a,15+7*a,'url(#contact)',1-.3*a)+E(482,575,104+17*a,8+1*a,'#492535',.155-.105*a)+E(454,576,43,6,'url(#contact)',1-a)+E(517,569,35,5,'url(#contact)',1-a),1,1,shade);
 const dissolve=id==='fall'?1-eased((t-.64)/.60):1;
 const w=id==='fall'?G(0,0,0,wings(q),1,1,1-eased((t-.46)/.56)):wings(q);
 const actor=G(480,576-.746*q.lift,0,w+live,.746,.746,dissolve);
 const flyFx=q.cast&&on?castFX(q.cast,t,z=>skyProjectile(id,z),Infinity,0,true):'';
 const ending=id==='fall'&&on?scatter(q,t):'';
 const scene=sky+shadow+G(0,0,0,back,1,1,shade)+actor+G(0,0,0,front,1,1,shade)+flyFx+ending;
 let zoom=1;
 if(id==='land'||id==='morph'||id==='ult'){
  zoom=1+.34*(1-eased((q.t-.17)/.79)+eased((q.t-4.99)/.72));
 }
 const art=zoom===1?scene:G(480,576,0,G(-480,-576,0,scene),zoom);
 return {art,cx:480+zoom*(q.cx-480),cy:576+zoom*(q.cy-576-.746*108)};
}

return renderAir;})();
