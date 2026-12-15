// Three attacks share the avatar and ground contacts. Each has an independent
// preparation, wrist path and recovery. All clocks are local to the clip.
const casts={
 attack:{at:.73,duration:2.4},
 thrust:{at:.69,duration:2,
 core:[
 [0,0,0,0,0,0,0,-6,0,0],[.10,0,0,0,0,0,0,-6,0,0],
 [.25,-4,5,-10,6,-4,1,-2,.14,0],[.415,-17,15,-26,21,-10,2,5,.22,0],
 [.54,-21,19,-32,24,-8,7,8,.32,0],[.615,-12,14,-13,14,2,7,6,.74,3],
 [.69,16,2,34,-3,9,-5,-2,.94,17],[.75,18,4,38,0,11,-8,-1,.97,20],
 [.86,14,9,28,9,8,1,5,.88,12],[1.08,2,10,4,6,2,8,7,.34,1],
 [1.31,-5,-2,-8,-5,-3,2,-7,.03,0],[1.57,0,0,0,0,0,0,-6,0,0],[2,0,0,0,0,0,0,-6,0,0]],
 arm:[
 [0,41,2,121,173,180,.88,.84,.05,0,0],[.085,41,2,121,173,180,.88,.84,.05,0,0],
 [.19,54,4,52,108,131,.98,.74,.18,.14,.08],[.30,55,2,45,19,6,.94,.86,.43,.32,.21],
 [.425,42,-2,73,-44,-61,.94,.73,.61,.55,.22],[.52,30,1,92,-28,-82,.94,.54,.34,.65,.24],
 [.588,47,3,85,-29,-68,.88,.72,.59,.73,.31],[.643,63,-3,52,-27,-49,.92,.93,.8,.94,.34],
 [.69,73,-7,9,-1,-56,1,1,1,1,.59],[.74,76,-6,7,0,-49,1.02,1,1,1,.94],
 [.862,72,3,21,8,-28,.99,.95,.94,.64,1],[.997,63,4,47,12,9,.94,.87,.61,.38,.81],
 [1.16,49,0,66,56,44,.93,.88,.29,.22,.32],[1.35,45,1,79,103,113,.95,.77,.13,.13,.1],
 [1.54,41,2,121,173,180,.88,.84,.05,0,0],[2,41,2,121,173,180,.88,.84,.05,0,0]],
 cloth:[[0,0,0,0,0,0],[.19,0,-2,0,0,0],[.43,24,5,.06,-6,-4],[.59,29,-4,.1,-10,-8],
 [.69,-22,-15,.39,4,-6],[.82,-91,-7,.94,18,15],[1.02,-45,15,.83,6,11],[1.26,26,7,.27,-9,-6],[1.56,-13,-1,.04,5,3],[1.88,0,0,0,0,0],[2,0,0,0,0,0]]},
 lift:{at:.77,duration:2,
 core:[
 [0,0,0,0,0,0,0,-6,0,0],[.12,0,0,0,0,0,0,-6,0,0],
 [.29,-2,8,-7,10,2,4,1,.15,0],[.48,-8,32,-5,42,10,10,11,.5,0],[.58,-12,38,-3,45,11,7,12,.63,1],
 [.68,2,27,13,25,7,4,7,.81,6],[.77,10,-3,16,-7,-4,4,-4,.96,12],
 [.86,13,-7,7,-13,-9,3,-11,1,14],[.98,8,-3,-5,-6,-7,2,-8,.8,10],
 [1.22,-1,8,-2,10,2,4,2,.33,0],[1.48,0,-2,1,-3,0,1,-7,.01,0],[1.7,0,0,0,0,0,0,-6,0,0],[2,0,0,0,0,0,0,-6,0,0]],
 arm:[
 [0,41,2,121,173,180,.88,.84,.05,0,0],[.1,41,2,121,173,180,.88,.84,.05,0,0],
 [.23,52,6,54,99,108,.84,.83,.48,.27,.17],[.364,43,7,70,113,112,.97,.94,.65,.62,.3],
 [.51,38,9,89,143,168,.94,.78,.34,.94,.55],[.605,41,7,76,120,139,1,.78,.37,1,.56],
 [.688,57,1,54,46,71,1,.96,.94,.78,.58],[.77,62,-5,27,-17,-31,1,1,1,.1,.72],
 [.86,64,-11,4,-33,-58,.96,1,1,-.26,.83],[.93,56,-10,0,-37,-66,.92,.88,.76,-.32,.63],
 [1.037,51,-3,24,-37,-53,.96,.86,.43,-.02,.42],[1.19,47,2,68,2,19,.89,.79,.34,.25,.22],
 [1.36,47,6,72,75,85,.95,.81,.21,.17,.14],[1.59,41,2,121,173,180,.88,.84,.05,0,0],[2,41,2,121,173,180,.88,.84,.05,0,0]],
 cloth:[[0,0,0,0,0,0],[.23,2,-3,.12,1,3],[.49,-27,13,.39,10,14],[.61,-18,14,.28,12,7],[.76,-48,-1,.17,-16,-9],
 [.9,-69,-21,.86,-8,-12],[1.07,-21,-3,1,13,11],[1.31,15,11,.46,6,5],[1.55,-12,1,.08,-2,-3],[1.87,0,0,0,0,0],[2,0,0,0,0,0]]}
};
const mixList=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
function groundRig(id,t){
 if(id==='attack')return rig(t);
 const move=casts[id], [px,py,tx,ty,tilt,nx,chin,yaw,heel]=sample(move.core,t);
 const [sx,sy,h,f,p,k,j,spread,back,flare]=sample(move.arm,t);
 const [trail,flap,fall,flow,lag]=sample(move.cloth,t);
 const w=t*PI,breathe=(1-.88*spread)*sin(w)*2.1;
 const hips=[px,py-163], chest=[tx,ty-282-breathe],head=[tx+nx+1+3*yaw,-384+ty*.81-breathe];
 const shoulder=[tx+sx,chest[1]+sy+5],elbow=point(shoulder,69*k,h),wrist=point(elbow,70*j,f);
 const tip=point(wrist,53,p),heat=eased((t-.24)/.38)*(1-eased((t-move.at-.03)/.35));
 const blink=1-eased(abs(t-1.69)/.09);
 const facing=1-(id==='lift'?.12:.095)*eased((t-.12)/.34)*(1-eased((t-.53)/.19));
 const reveal=eased((t-.104)/.129)*(1-eased((t-1.34)/.185));
 return {t,facing,neckLift:yaw*1.3,hips,chest,head,shoulder,elbow,wrist,tip,p,tilt,spread,yaw,heel,chin,heat,flow,trail,back,flap,flare,fall,lag,blink,reveal};
}
const sparkFlare=P('M-39 0L-6 -5L-1 -36L6 -5L37 0L6 5L0 36L-6 6Z','#fffad2');
const laser=(r,color,w,o=1)=>'<circle r="'+N(r)+'" stroke="'+color+'" stroke-width="'+N(w)+'" opacity="'+N(o)+'" fill="none"/>';
const flareDisc=(r,o)=>E(0,0,r,r,'url(#ember)',o);
// The light is attached to the wrist and fingertips until release. After the
// keyframe the projectile lives in world space, independent of the hand.
function castFX(id,t,tipAt,shortRange=Infinity,hitY=0,quick=false){
 const at=quick?releaseBeat:casts[id].at;
 let age=quick?swiftClock(id,t)-casts[id].at:t-at;
 const up=id==='lift',straight=id==='thrust';
 if(age<-.52||t-at>.82)return '';
 const shine=eased((age+.49)/.405)*(1-eased((age-.026)/.20));
 const focal=tipAt(min(at,t)),size=straight?1.14:1;
 let art='';
 if(shine>.001){
  const aura=flareDisc(52,.84)+E(0,0,7.5,7.5,'#ffefb6');
  let crown='';
  for(let i=0;i<(straight?6:3);i++){
   const a=i*(straight?60:120)+age*(straight?294:-234),r=12-45*age+2.7*sin(a*D*3);
   crown+=G(0,0,a,G(r,0,0,P('M0 -20Q15 -10 1 17L2 4L-3 9Q3 -1 0 -20Z','#db2437')+P('M2 -10Q10 -3 1 10L5 -2Z','#ffe589')));
  }
  art+=G(...focal,0,crown+aura,shine*size*(straight?.87:1));
 }
 const tail=eased((age+.194)/.096)*(1-eased((age-.02)/.22));
 if(tail>.001){
  const rate=quick?.365:1,end=min(t,at+.033*rate),start=max(at-.23*rate,t-rate*(straight?.098:.18));
  const linePts=Array.from({length:33},(_,i)=>tipAt(mix(start,end,i/32)));
  for(const [w,c] of [[15,'#a10b36'],[10,'#ff3a28'],[3.8,'#ffdf81']]){
   art+=P(ribbon(linePts,w*tail*(straight?.46:.79)),c,0,ink,tail*.96);
  }
  if(!straight)art+=P(ribbon(linePts.map(([x,y],j)=>[x+(up?-1:1)*16*sin(j*PI/32),y+21]),4.3*tail),'#ff3922',0,ink,tail*.81);
 }
 const burst=1-eased(abs(age)/(age<0?.086:.15));
 if(burst>0)art+=G(...focal,11,flareDisc(78,.93)+sparkFlare,burst*1.45);
 age=t-at;
 if(age<0)return art;
 const origin=tipAt(at),v=straight?1220:1090;
 const p=[origin[0]+v*age,origin[1]+(up?-32:straight?0:11)*sin(min(1,age/.27)*PI/2)];
 const length=min(145,age*v),travel=eased(age/.057);
 const targeted=Number.isFinite(shortRange);
 if(targeted)p[1]=mix(origin[1],hitY,age*v/(shortRange-origin[0]));
 const echo=eased(age/.056)*(1-eased(age/.316));
 if(echo>.005){
  art+=G(...origin,-3,laser(26+90*(1-echo),'#ed2630',7*echo,.84)+laser(23+83*(1-echo),'#ffedac',3*echo,.95),straight?.32:.6,1,echo);
  for(let i=0;i<11;i++){
   const a=i*137.5,l=(38+i*6)*eased(age/.34);
   art+=G(...point(origin,l,a),a,P('M-12 0L-3 -3L9 0L-3 3Z',i%3?'#f82336':'#ffbc47'),echo);
  }
 }
 if(p[0]>shortRange)return art;
 const shot=E(-12,0,85,55,'url(#ember)')+
   P('M-158 -3L-93 -6L-117 -12L-48 -11L-24 -20L7 -15L32 0L0 17L-47 13L-115 18L-81 9Z','#9f0d33',2.1,'#68112d')+
   P('M-132 0L-69 -5L-14 -11L12 -8L28 0L-12 11L-111 9L-79 4Z','#ff3728')+
   P('M-112 0L-24 -4L4 -7L23 0L-5 5L-40 2L-53 4Z','#fff2ae')+
   (up?P('M-18 -6Q-3 -21 -48 -37Q-16 -41 9 -17L14 -18L31 0L5 18Q-23 48 -66 41Q-12 31 -18 7L0 0Z','#ff3436',2,'#841335')+P('M-16 -26Q10 -19 27 0Q3 23 -34 31Q0 22 5 0Z','#ffa034'):'');
 art+=G(...p,targeted?Math.atan2(hitY-origin[1],shortRange-origin[0])/D:up?-8:0,shot,length/145,travel);
 return art;
}
