// Standalone reactions. Keys use the standing rig's own joint conventions.
function reaction(mode,t,on=true){
 const end=mode==='death', won=mode==='victory';
 const rest=rig(0), at=(a,b)=>eased((t-a)/(b-a)),active=(a,b,c,d)=>at(a,b)*(1-at(c,d));
 // Pelvis translation, ribcage translation, spine rotation, neck reach, pitch,
 // facing, shoulder turn, rear elbow and heel roll.
 const idle=[0,0,0,0,0,0,rest.chin,1,0,0,0];
 const recoil=[
   [0,...idle],[.083,...idle],
   [.125,-5,2,-27,-1,-10,18,5,.91,-.28,.30,0],
   [.205,-24,11,-63,0,-21,-12,-19,.72,-.58,.87,0],
   [.278,-32,16,-54,10,-13,-18,-14,.69,-.49,.76,0],
   [.39,-19,25,-13,31,5,11,8,.81,-.23,.39,0]];
 const rise=[
   [.48,-11,16,3,23,8,13,12,.86,.13,.16,1],
   [.69,2,-2,7,1,4,5,-2,.96,.06,-.07,0],
   [.82,1,-3,1,-3,0,0,-7,.995,0,-.01,0],[1.1,...idle]];
 const defeat=[
   [.52,-14,32,9,38,12,20,9,.90,.18,.28,12],
   [.66,-19,48,6,50,15,20,7,.97,.21,.65,24],
   [.83,-22,79,28,104,25,32,18,.97,.34,.68,44],
   [.92,-22,79,32,103,26,36,19,.98,.38,.50,44],
   [1.025,-22,78,16,85,20,28,9,.96,.31,.35,44],
   [1.25,-24,79,29,106,27,39,19,.96,.39,.27,44],
   [1.46,-24,79,31,108,28,41,19,.96,.40,.22,44],
   [1.9,-24,79,32,110,29,42,19,.96,.41,.15,44]];
 const salute=[
   [0,...idle],[.14,0,2,1,1,0,0,-10,.99,0,0,0],
   [.31,-3,8,1,9,3,6,-6,.92,.09,.14,0],
   [.51,0,-3,7,-7,3,0,-15,.98,.14,.16,0],
   [.82,1,0,0,-4,0,3,-12,1,.14,.06,0],
   [1.05,2,1,5,3,2,4,1,1,.20,.06,0],
   [1.2,5,6,9,8,3,6,6,1,.22,.12,0],
   [1.55,6,3,13,4,5,10,3,1,.26,.18,0],
   [1.76,6,6,12,7,4,7,8,.99,.24,.11,0],
   [1.94,6,12,14,12,4,6,6,1,.22,.13,3],
   [2.12,4,-3,4,-10,0,-8,-12,.99,.20,.03,4],
   [2.33,-1,-2,-7,-7,-4,-11,-18,.78,.04,-.12,1],
   [2.52,-2,2,-8,0,-3,-6,-11,.66,-.09,-.12,0],
   [2.84,0,5,-1,4,1,1,-2,.97,.01,0,0],[3.15,...idle]];
 const [x,y,u,v,tilt,peek,chin,facing,yaw,back,heel]=sample(won?salute:recoil.concat(end?defeat:rise),t);
 // The wrist and fingers follow the shoulder. Keep the landing position on
 // the moving hand until the raven's own feet leave it.
 const folded=[41,7,121,173,180,.88,.84,.05];
 const brace=[
   [0,...folded],[.085,...folded],
   [.145,53,6,52,97,132,.96,.76,.40],
   [.228,60,-7,18,39,65,1,1,.99],
   [.325,55,-6,34,9,-8,1,1,.90],
   [.41,49,2,53,-7,-12,.94,.89,.63]];
 const relax=[
   [.55,44,7,70,36,12,.95,.94,.4],
   [.78,44,7,86,109,138,.96,.84,.12],
   [1.05,...folded]];
 const drop=[
   [.56,54,8,58,33,47,.96,1,.84],
   [.73,50,13,49,56,72,.96,.96,.83],
   [.83,42,20,51,62,28,.97,.92,.91],
   [1,47,17,54,68,39,.98,.94,.88],
   [1.25,44,20,61,65,15,1,.92,.74],
   [1.94,44,19,63,66,10,1,.92,.65]];
 const call=[
   [0,...folded],[.12,...folded],
   [.27,43,7,73,82,133,.93,.89,.27],
   [.44,55,-2,40,-9,12,.99,1,.87],
   [.62,55,-7,20,-48,-10,1,1,1],
   [.90,55,-5,23,-43,-7,1,1,1],
   [1.06,55,-2,24,-43,-7,1,1,1],
   [1.16,54,0,29,-39,-6,1,1,.91],
   [1.34,55,-3,23,-46,-6,1,1,.94],
   [1.66,53,-3,22,-49,-6,1,1,.95],
   [1.92,57,2,37,-40,-4,1,1,.92],
   [2.13,57,-12,3,-52,-28,1,1,1],
   [2.31,55,-8,10,-45,-34,1,1,1],
   [2.55,53,4,53,-6,-18,.99,.97,.67],
   [2.78,51,6,60,79,101,.97,.92,.43],
   [2.96,45,7,89,118,134,.93,.83,.19],[3.12,...folded]];
 const [sx,sy,h,f,p,k,j,spread]=sample(won?call:brace.concat(end?drop:relax),t);
 const shoulder=[u+sx,v-282+sy],elbow=point(shoulder,69*k,h),wrist=point(elbow,70*j,f);
 const still=[rest.trail,0,0,0,rest.flow,0];
 const shock=[[0,...still],[.09,...still],[.20,27,12,.22,.52,-15,5],[.33,43,-13,.63,.89,18,9],[.48,-37,-17,.48,.91,10,-9]];
 const train=won?[[0,...still],[.25,8,7,.08,.11,-4,1],[.64,-42,-10,.31,.62,9,9],[1,-15,6,.21,.27,-6,-5],[1.35,7,1,.14,.12,4,0],[1.77,-6,2,.11,.25,-4,3],[1.98,14,7,.21,.63,-8,7],[2.22,-60,-15,.66,1,17,17],[2.46,-43,-8,.55,.7,11,6],[2.69,9,3,.15,.29,-6,-4],[2.91,6,3,.04,.08,4,1],[3.14,...still]]:
   shock.concat(end?[[.73,-48,-8,.67,.93,10,-7],[.84,-77,-21,.94,1.17,19,-15],[1.05,-23,8,.79,.31,-9,0],[1.29,-27,13,.7,.1,-2,6],[1.8,-55,-7,.9,.46,17,-6]]:[[.63,-28,2,.16,.7,-10,-4],[.87,7,7,.13,.11,4,4],[1.12,...still]]);
 const [trail,flap,flare,fall,flow,lag]=sample(train,t);
 const blink=won?Math.max(active(1.56,1.63,1.65,1.72),active(2.58,2.64,2.65,2.73)):
   Math.max(active(.113,.169,.254,.368),end?at(.70,.92):0);
 const s={...rest,t,hips:[x,y-163],chest:[u,v-282],head:[u+1+peek,v-384],shoulder,elbow,wrist,p,tilt,spread,yaw,heel,chin,heat:won?.19*active(.35,.68,2.21,2.48):0,flow,trail,back,flap,flare,fall,lag,blink,facing,neckLift:end?6*at(.72,1.22):0};
 const kneel=end?at(.42,.83):0;
 const show=won?active(.13,.27,2.88,3.05):active(.09,.17,end?4:.77,end?5:.98);
 // The back foot pivots into a kneel. Keep ankle and patella separate so the
 // cuff can rotate to the bridge without dragging the shin through the floor.
 function kneelingLegs(){
   if(kneel===0)return legs(s.hips,heel,yaw);
   const backHeel=point([-9-59*kneel,0],-39,heel),ankle=point(backHeel,16,heel-90);
   const backKnee=[mix(-45,-9,kneel),-67+41*kneel];
   const frontHeel=[48+57*kneel,-10-14*sin(PI*kneel)];
   const frontKnee=[frontHeel[0]-5+12*kneel,frontHeel[1]-67-9*kneel];
   return seg([x+19,y-171],frontKnee,thighArt,100)+G(...frontHeel,0,boot)+
     seg([x-19,y-171],backKnee,thighArt,101)+
     seg(ankle,backKnee,G(-16,0,90,shinArt),56,.95)+G(...backHeel,heel,shoeArt,.94,1);
 }
 function settle(t,hip,chest,trail,lash,fall,turn){
 const [x,y]=hip,[u,v]=chest, shift=x+trail, left=shift-143-16*fall,right=shift+106+33*fall, bottom=-28-abs(trail)*.44+18*kneel;
 const edge='M'+xy([u-69,v-7])+' Q'+xy([u-69,v+107])+' '+xy([left-8,bottom-27])+' Q'+xy([left+49,bottom+23])+' '+xy([shift+6,bottom-11])+' Q'+xy([right+6,bottom+2])+' '+xy([right+23,bottom-57])+' Q'+xy([u+78,v+82])+' '+xy([u+57,v-12])+'Z';
 const inner=P(edge,'url(#sash)',5)+
 P('M'+xy([u-25,v])+' Q'+xy([shift-84,-115+58*kneel])+' '+xy([left+42,bottom-6])+' L'+xy([shift-2,bottom-53])+' '+xy([right-14,bottom-18])+' L'+xy([u+42,v+11])+'Z','#4f112b')+
 P('M'+xy([left,bottom-27])+' L'+xy([left+40,bottom-66+32*kneel])+' '+xy([left+16,bottom-36])+' '+xy([left+54,bottom-16])+'Z','#ff4b32',0,ink,1-kneel);
 function panel(side){
  const m=side>0?0.8:1;
  const wind=trail*side+(side<0?10:17)*kneel;
  const a=43+wind+side*(x-u)-turn*9*side,b=247-abs(trail)*.5-12*fall+(v+289)*-.68+24*kneel;
  return G(u+side*56,v,0,
   P('M-26 3Q-5 45 -13 91Q-9 149 '+(a-50)+' '+(b-21)+'Q'+(a-32)+' '+b+' '+(a+24)+' '+b+'L'+(a+16)+' '+(b-13)+'L'+(a+54)+' '+(b-22)+' Q'+(46+wind*.2+27*kneel)+' 123 28 6Z',onyx,4.8)+
   P('M9 40Q-9 127 '+(a-41)+' '+(b-17)+'L'+(a+21)+' '+(b-2)+'Q'+(18+wind*.35+28*kneel)+' '+(156-56*kneel)+' 9 40Z',scarlet)+
   P('M17 6 Q19 143 '+(a+24)+' '+(b-14)+'L'+(a+51)+' '+(b-22)+'Q'+(40+wind*.18+21*kneel)+' 133 26 8Z',violet)+
   P('M-11 69Q-6 140 '+(a-50)+' '+(b-20)+'L'+(a-43)+' '+(b-18)+'Q-4 146 -11 69Z',gold)+
   L('M'+(a-39)+' '+(b-18)+' Q'+(a-22)+' '+(b-8)+' '+(a+16)+' '+(b-5)+' M'+(a+15)+' '+(b-18)+' L'+(a+43)+' '+(b-25),gold,4),side*m,1);
 }
 return [inner+panel(1),panel(-1)];
}

 function drawRig(){
   const [cloak,near]=(kneel?settle:mantle)(t,s.hips,s.chest,trail,lag,fall,yaw);
   const [skirt,armor,belt]=tunic(s.hips,s.chest,yaw,tilt,flare,lag);
   const edge=shoulder[0]+80-124*show;
   const claw=show===0?'':show===1?leading(s):
      '<clipPath id="rSleeve"><path d="M'+edge+' -420h350v440h-360q30 -210 10 -440Z"/></clipPath><g clip-path="url(#rSleeve)">'+leading(s)+'</g>';
   const left=G(u-48+12*back,v-292-back*12,0,ruff(-1,5+tilt*.44,flap,1.02+.06*back));
   const right=G(shoulder[0]-3-5*spread,shoulder[1]-9-6*spread,0,ruff(1,3+tilt*.38,flap-8*spread,.75+.14*spread));
   const hem=kneel?G(x,y-163,0,G(-x,163-y,0,skirt),1,1-.36*kneel):skirt;
   return cloak+kneelingLegs()+hem+near+counter(s)+armor+belt+upper(s.chest,tilt,back)+claw+left+right+portrait(s);
 }
 function victoryBird(){
   if(t<.23||t>2.79)return '';
   const perch=point(point(wrist,31,p),9,p-90);
   const flapRate=19*t+2*sin(t*4);
   const incoming=1-at(.23,1.06),away=at(1.995,2.66),air=1-active(.96,1.19,1.82,2.13);
   const crouch=active(1,1.07,1.11,1.26)+active(1.84,1.96,2.02,2.11);
   const level=at(.9,1.06)*(1-at(1.99,2.11));
   const px=mix(perch[0],402,incoming)-252*away;
   const py=mix(perch[1],-454,incoming)-212*away+sin(PI*incoming)*29+air*9*sin(flapRate);
   const bob=3*crouch;
   const plumage=P('M3 -13Q24 -24 68 -9L55 -7L72 0L53 -2L61 7Q32 7 6 -1Z',hairDark,3)+P('M13 -12Q37 -20 60 -10L38 -9L42 -13Z','#694374')+L('M15 -9Q35 -8 58 2','#a73550',2);
   const tail=G(10,-18,27-21*air+14*crouch,plumage,.80);
   const belly=P('M-31 -41Q-16 -59 7 -39L37 -24L23 -16L24 -10L16 -13Q-6 -4 -15 -14L-13 -9Q-31 -20 -31 -41Z',hairDark,3.5)+
     P('M-29 -39L-8 -27L-16 -26L-6 -16L-17 -22L-13 -13Q-24 -21 -29 -39Z','#724561');
   const face=P('M-22 -4Q-16 -24 3 -18L15 -23L10 -16Q19 -12 22 1L15 -3L15 11L-11 16L-20 8Z',hairDark,3.1)+
     P('M-18 -9Q-4 -22 10 -13L3 -11L14 -6L-2 -10L-9 -6Z','#794960')+
     P('M-19 -5Q-35 -3 -38 10Q-31 5 -21 8L-13 4Z','#271628',2.7)+
     P('M-34 4Q-26 -4 -19 -2L-16 1Z','#c79566')+P('M-14 -5L0 -9L-6 -2L-11 -1Z','#ff372e')+
     E(-9,-4,2,1.9,'#ffefac');
   const nod=sample([[.23,-6],[1.12,-13],[1.43,13],[1.59,23],[1.70,-5],[1.78,16],[1.96,5],[2.22,33]],t)[0];
   const jaw=G(-17,-42+4*crouch,nod,face);
   function wing(offset){
      const phase=flapRate+offset;
      const shoulder=-27-37*cos(phase),bend=-18-46*cos(phase-.8);
      const wristPoint=point([0,0],28,shoulder);
      const elbow=P('M-8 7Q-8 -16 28 -19L35 -1L32 16L27 10Q13 19 -8 7Z',hairDark,3.5)+
        P('M-5 1Q2 -14 26 -15L15 -10L23 -9L13 -3L14 1Z','#71405b');
      const outer=P('M-10 -15Q19 -22 54 -11L26 -7L52 1L22 1L42 12L13 7L22 18Q2 15 -10 8Z',hairDark,3.2)+
       P('M-6 -12L43 -12L10 -8L27 -4L4 -1L13 4L-4 2Z','#764572')+
       L('M3 10L18 15M20 5L36 10','#e34851',1.9);
      const extent=.87+.13*sin(phase-.6);
      const whole=G(0,0,shoulder,elbow)+G(...wristPoint,bend,outer);
      return G(-7,-27,17*(1-air),whole,(.69+.31*air)*extent,.43+.57*air);
   }
   const legs=G(0,-8,0,L('M-9 -14L-10 4L-17 6M5 -16L8 4L0 7','#442332',3.2)+L('M-15 6L-6 5M0 7L12 4',gold,2.4),1,level);
   const flapSide=G(-7,-27,23,plumage,.72,.86);
   const wings=G(0,0,0,wing(0),1,1,air)+G(0,0,0,flapSide,1,1,1-air);
   const bird=legs+G(0,bob-5*(1-level),0,G(-3,-5,-16,wing(.64),.82,.90,air)+tail+belly+jaw+wings);
   const k=(1-.26*incoming)*(1-.45*away);
   return G(px,py,-8*incoming+18*away,bird,k,k,active(.23,.45,2.46,2.69));
 }
 const feather=P('M-24 4Q-6 -14 12 -9L5 -6Q15 -9 29 -2L12 -1L17 2L1 2L7 6Q-9 9 -24 4Z',raven,1.8)+
    P('M-21 3Q-2 -10 22 -4L8 -5L11 -3L-4 -1L-3 -4Z','#ab5575')+L('M-29 8Q-14 1 10 -1','#351629',1.7);
 let behind='',front='',art=drawRig();
 const impact=active(.06,.115,.13,.30);
 if(!won&&on){
   const z=at(.09,.42),c=point([u,v-282],64,26);
   const bolts=P('M-91 -46L-22 -18L-35 -59L-4 -23L29 -107L18 -23L102 -46L28 2L73 49L18 23L10 79L-9 28L-55 87L-25 11L-105 16L-29 0Z','#f2442e')+
     P('M-54 -23L-9 -8L19 -67L7 -8L42 -16L12 1L25 20L1 10L-22 46L-10 6L-62 9L-18 -1Z','#fff0a6');
   if(impact>0)front+=G(...c,9,E(0,0,142,115,'url(#ember)')+bolts,.82*impact);
   for(let i=0;i<13;i++){
     const a=i*137.5-4;
     const pos=point(c,(65+19*(i%7))*z,a);
     const size=sin(PI*z)*(.48+.11*(i%5));
     if(size>0)front+=G(...pos,a,P('M-24 0L8 -3L31 0L5 3Z',i%3?'#ef4727':'#d91e36')+P('M-8 0L19 -1L10 1Z','#fff4b8'),size);
   }
   for(let i=0;i<5;i++){
     const w=cut((t-.135-i*.031)/(.65+.053*i));
     if(!w||w>=1)continue;
     const xx=-60-(102+31*i)*(1-pow(1-w,3));
     const yy=-296-27*(i%3)-80*sin(PI*w)+173*w*w;
     behind+=G(xx,yy,216*w+75*i,feather,.6+.1*i,.75+sin(9*w+i)*.26,sin(PI*pow(w,.75)));
   }
 }
 if(won){
    const bird=victoryBird();
    if(t>2.255)behind+=bird;else front+=bird;
    if(on)for(let i=0;i<9;i++){
       const flying=i>3;
       const w=cut((t-(flying?2.04:.62)-.07*(i%4))/.96);
       if(w===0||w>=1)continue;
       const xx=(flying?135-152*w:290-56*w)+42*cos(i*6.6+w*6), yy=(flying?-390:-310)+33*sin(i*5.7+w*3)+224*w*w;
       behind+=G(xx,yy,165*w+81*i,feather,.43+.05*(i%4),.52*cos(8*w+i),sin(PI*w));
    }
 }
 if(end){
   const rise=at(1.27,2.05);
   if(on){
     const ground=at(.797,1.19);
     if(ground>0&&ground<1){
       behind+=G(0,-1,0,L('M-180 0a180 22 0 1 0 360 0a180 22 0 1 0 -360 0Z','#9b5656',4),ground,ground,1-ground);
     }
     // A ragged dissolve edge follows the loose plume particles upward.
     const y=40-520*rise;
     const rim=Array.from({length:35},(_,i)=>xy([-288+17*i,y+sin(i*4.2+10*t)*11+sin(i+3*t)*18]));
     art='<clipPath id="fadeWing"><path d="M-288 -600L'+rim.join(' L')+'L290 -600Z"/></clipPath><g clip-path="url(#fadeWing)">'+art+'</g>';
     for(let i=0;i<38;i++){
       const start=1.305+.58*(i/38);
       const phase=cut((t-start)/(.29+.18*(i%5)/4));
       if(!phase||phase>=1)continue;
       const originY=10-376*eased(i/38);
       const xx=111*sin(4.719*i)+16*sin(phase*10+i)-phase*161;
       const yy=originY-114*phase+12*cos(5*phase+i);
       const wing=G(xx,yy,i*255+phase*146,i%4?feather:P('M-11 1L6 -5L14 -1L1 3Z','#d72d37'),.54+(i%5)*.14,.68+.25*cos(phase*15+i),sin(PI*phase)*(1-at(2.02,2.2)));
       if(i%2)front+=wing;else behind+=wing;
     }
   }
   art=G(0,0,0,art,1,1,1-at(on?1.63:1.28,2.035));
 }
 const shade=E(4,0,211+42*kneel,20,'url(#contact)')+E(5,-3,143+33*kneel,10,'#492535',.13)+E(-31-39*kneel,0,56,7,'url(#contact)')+E(55+57*kneel,-7,46,6,'url(#contact)');
 const ground=G(0,0,0,shade,1,1,end?1-at(1.28,1.83):1);
 return {art:G(480,574,0,ground+behind+art+front),cx:480+u+3+peek*.48-4*facing,cy:574+v-282-109+7*chin/19+3*facing+s.neckLift};
}
