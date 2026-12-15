// Curves in seconds. Ground anchors are never translated with the chest.
// Hip x, hip sink, chest advance, rib lift, twist, head advance, chin, yaw, heel roll.
const coreKeys=[
 [0,0,0,0,0,0,0,-6,0,0],
 [.155,0,0,0,0,0,0,-6,0,0],
 [.29,-4,4,-5,3,1,4,2,.15,0],
 [.46,-15,15,-23,16,9,3,11,.56,0],
 [.53,-14,17,-27,13,11,7,10,.63,0],
 [.605,-8,10,-14,1,4,5,5,.77,1],
 [.68,7,2,14,-7,-8,-5,1,1,6],
 [.735,12,-2,20,-8,-8,0,0,1,9],
 [.79,14,-1,23,-7,-9,-1,0,1,10],
 [.91,17,6,27,5,-4,2,5,.69,7],
 [1.045,13,10,16,10,3,6,7,.34,2],
 [1.18,8,5,7,6,2,4,4,.23,0],
 [1.41,-4,-3,-6,-4,-3,-2,-7,.06,0],
 [1.62,0,0,0,0,0,0,-6,0,0],
 [2.4,0,0,0,0,0,0,-6,0,0]
];
// Left shoulder offset from the rib cage, humerus, elbow-to-wrist, palm pitch,
// projected lengths, finger extension, opposing shoulder and open cape.
const armKeys=[
 [0,41,2,121,173,180,.88,.84,.05,0,0],
 [.13,41,2,121,173,180,.88,.84,.05,0,0],
 [.219,54,1,61,91,127,.88,.52,.19,.05,0],
 [.31,61,2,40,47,66,.89,.83,.42,.52,.16],
 [.46,50,6,8,105,133,.81,.72,.5,.91,.31],
 [.515,37,3,6,84,116,.75,.75,.51,1,.32],
 [.571,44,-2,-8,13,40,.56,.71,.72,.84,.27],
 [.625,48,-11,-23,-49,-54,.82,.86,.9,.49,.21],
 [.667,55,-15,-14,-36,-52,.93,1,1,-.1,.14],
 [.728,58,-13,4,11,10,1,1,1,-.45,.53],
 [.768,57,-11,8,20,14,1,1,1,-.48,.68],
 [.81,60,-10,15,28,24,.98,.94,.98,-.52,.68],
 [.89,58,3,42,52,63,.76,.75,.91,-.36,.95],
 [.968,56,6,85,115,112,.68,.67,.65,-.16,1],
 [1.06,48,9,119,160,145,.8,.82,.43,.21,.83],
 [1.19,49,5,93,151,153,.86,.76,.35,.34,.49],
 [1.34,56,0,67,58,90,.90,.8,.15,.19,.19],
 [1.48,48,0,100,145,155,.88,.69,.08,-.04,.01],
 [1.58,41,2,121,173,180,.88,.84,.05,0,0],
 [2.4,41,2,121,173,180,.88,.84,.05,0,0]
];
const tails=[
 [0,0,0,0,0,0],[.17,0,0,0,0,0],[.48,14,3,0,-4,-4],
 [.61,25,7,0,-10,-8],[.73,-29,-7,.36,8,1],[.87,-73,-15,.97,21,12],
 [1.02,-41,-7,.8,4,17],[1.16,6,1,.58,-5,2],[1.32,21,7,.24,-7,-8],
 [1.59,-12,-4,.07,2,3],[1.86,3,2,0,-1,1],[2.12,0,0,0,0,0],[2.4,0,0,0,0,0]];
const headKeys=[[0,1,0],[.18,1,0],[.46,.875,-1],[.55,.859,.2],[.63,.94,3],[.72,1,-2],[.78,.999,-1],[.95,.938,-2],[1.22,.98,2],[1.48,1,-.4],[1.65,1,0],[2.4,1,0]];
function rig(t){
 const [px,py,tx,ty,tilt,nx,chin,yaw,heel]=sample(coreKeys,t),
 [sx,sy,h,f,p,k,j,spread,back,flare]=sample(armKeys,t),[trail,flap,fall,flow,lag]=sample(tails,t);
 const w=t*PI/1.2,breathe=(1-.85*spread)*sin(w)*2.4;
 const hips=[px,py-163],chest=[tx,ty-282-breathe],head=[tx+nx+1+3*yaw,-384+ty*.81-breathe*1.13],
 shoulder=[tx+sx,chest[1]+sy+5],elbow=point(shoulder,69*k,h),wrist=point(elbow,70*j,f),
 tip=point(wrist,57,p),heat=eased((t-.27)/.42)*(1-eased((t-.77)/.43)),
 blink=1-eased(abs(t-1.96)/.086);
 return {t,facing:sample(headKeys,t)[0],neckLift:sample(headKeys,t)[1],hips,chest,head,shoulder,elbow,wrist,tip,p,tilt,spread,yaw,heel,chin:chin*.86-.9*sin(w-.5),heat,flow:flow+2*sin(w-.67),trail:trail+4*sin(w-.3),back,flap,flare,fall,lag,blink};
}
const sleeve=P('M-13 -20Q13 -32 49 -19L62 -23L72 -10L66 19L33 22L18 25L-13 22Z',onyx,4.4)+
 P('M-3 -16Q27 -25 55 -14L27 -10L45 -1L19 -5Z','#674560')+
 P('M11 7L58 1L45 8L64 9L62 21L26 16Z','#1b1225')+
 L('M36 -20L52 -10L45 2L60 -2M47 19L61 10',ink,3.2);
const gauntlet=P('M-9 -10L-22 -24L8 -21L2 -33L31 -22L47 -20L71 -10L74 10L53 15L32 21L-17 22L-5 13Q-19 6 -9 -10Z','url(#claw)',4.4)+
 P('M-16 -20L13 -14L8 -26L38 -17L65 -11L21 -10L27 -5L0 -7Z','#934151')+
 P('M-7 19L22 8L19 15L67 4L39 17Z','#230e24')+
 P('M-16 22L13 4L17 -9L37 -16L21 -5L19 6L48 3L62 9L36 7L16 10Z','#ec1a2d')+
 P('M51 -17L44 -6L63 -2L69 -4L47 -8Z','#fc493b');
const voidFist=P('M-3 -13L17 -14L29 -9L32 7L19 14L-3 11L-12 2Z','url(#claw)',3.5)+
 P('M-5 -12L12 -13L26 -7L24 1L15 -5L-6 -6Z','#8c3844')+
 L('M-1 -10L15 -3L8 4L17 10',red,2.7);
function hand(s){
 let f='';
 for(let i=0;i<4;i++){
  let v=s.spread, turn=(1-v)*(33+i*9)+(i-1.5)*6, bend=(1-v)*57+4*i;
  f=G(22,8-i*5,turn,P('M-6 -4L10 -5L19 -3L18 3L4 4L-6 2Z','#4f1b32',2.3)+
    G(15,0,bend,P('M-3 -4L11 -3L19 0L14 3L-3 3Z','#492037',2.3)+L('M0 -2L14 0','#ff4434',1.8))+
    L('M0 -2L13 -2',red,1.8),[.65,.84,1,.94][i],1)+f
 }
 return G(...s.wrist,s.p,voidFist+f+
  G(9,5,34-12*s.spread,P('M-2 -3L14 -5L24 -2L29 1L18 5L6 6L1 4Z','#532035',2.6)+L('M7 2L18 3',red,1.8)));
}
function leading(s){
 return seg(s.shoulder,s.elbow,sleeve,68)+
 seg(s.elbow,s.wrist,gauntlet+P('M-9 19L10 6L18 -9L36 -15L23 -5L17 7L60 7L32 11L18 10Z','#ffab58',0,ink,s.heat),70)+hand(s);
}
function counter(s){
 const a=[s.chest[0]-48+s.back*2,s.chest[1]+2-s.back*10],b=[a[0]-37-22*s.back,a[1]+54-21*s.back],
 e=[b[0]+46-81*s.back,b[1]+32+24*s.back];
 const fore=P('M-16 -6L-6 -19L39 -17L55 -13L53 15L18 22L-7 17Z',onyx,4)+
 P('M-6 -13L27 -15L13 -10L38 -4L5 -5Z','#644364')+
 P('M28 -17L39 -19L49 -12L48 14L33 17L38 -3Z',gold,2.6);
 const fist=P('M-6 -12L14 -15L27 -7L28 6L14 15L0 12L-6 5Z',onyx,3.6)+L('M25 -4L13 -8L2 -3M13 -7L8 6M20 -5L15 6',ink,2.6);
 return seg(a,b,sleeve,68)+seg(b,e,fore,54)+G(...e,Math.atan2(e[1]-b[1],e[0]-b[0])/D,fist);
}
function hero(t,s) {
 const {hips,chest,head,heel,tilt,trail,flap,flow,fall,flare,lag,back,spread,yaw,chin,heat,blink}=s;
 const [cloak,near]=mantle(t,hips,chest,trail,lag,fall,yaw),[skirt,armor,belt]=tunic(hips,chest,yaw,tilt,flare,lag);
 const reach=s.reveal??eased((t-.136)/.116)*(1-eased((t-1.40)/.126));
 const edge=s.shoulder[0]+80-124*reach;
 // Split the two arms about the mantle seam to let the wrist emerge from behind the coat.
 const claw=reach===0?'':reach===1?leading(s):
   '<clipPath id="seam"><path d="M'+edge+' -420h350v440h-360q30 -210 10 -440Z"/></clipPath><g clip-path="url(#seam)">'+leading(s)+'</g>';
 const left=G(chest[0]-48+12*back,chest[1]-10-back*12,0,ruff(-1,5+tilt*.44,flap,1.02+.06*back));
 const right=G(s.shoulder[0]-3-5*spread,s.shoulder[1]-9-6*spread,0,ruff(1,3+tilt*.38,flap-8*spread,.75+.14*spread));
 return cloak+legs(hips,heel,yaw)+skirt+near+counter(s)+armor+belt+upper(chest,tilt,back)+claw+left+right+portrait(s);
}

function upper(chest,tilt,back){
 const direction=tilt/11;
 const chestPlate=G(chest[0]+6+direction*13,chest[1]+8,tilt*.81,
 P('M-49 -16L-38 23L-12 53L10 64L40 36L51 -14L12 -22Z',onyx,3.3)+
 P('M-44 -11L-33 17L-20 23L-7 43L10 58L25 39L-23 9Z','#b17762')+
 P('M-36 8L-18 11L18 41L30 14L10 23L-20 0Z',gold)+
 P('M45 -5L32 32L10 54L12 42L18 32Z','#763f42')+
 L('M-26 2L10 38L32 19M-28 18L8 51L32 33M-10 46L-6 38M-29 32L-22 18',ink,3)+
 L('M-34 13L-29 27L-2 50M18 47L31 33','#ecad62',2),1-.15*back,.97);
 const neck=G(chest[0]+2,chest[1],tilt*.55,
   P('M-52 -54L-38 -67L23 -60L54 -40L28 2L-12 13L-41 -6Z',onyx,4)+
   P('M-34 -50L32 -51L25 -25L8 -13L-22 -32Z','#9e5458')+
   P('M-49 -39L-23 -31L12 -8L33 -26L33 -14L11 11L-38 -1Z','#40223d')+
   L('M-46 -38L-21 -25L9 -13L28 -19',gold,2.4));
 const high=G(chest[0]+6+direction*10,chest[1]+5,tilt,P('M-42 -38L-12 -18L2 -35L26 -44L33 -23L-1 31L-32 3Z',onyx,3)+
 L('M-40 -22L-18 6L0 32L29 -17',gold,6)+P('M-30 -35L-11 -5L6 4L18 -25Z','#512136'));
 return chestPlate+neck+high;
}
// Arc drawn through samples of the joint chain. Impact FX travel along a separate trajectory.
const origin=rig(.73).tip;
function ribbon(points,r){
 const l=[],u=[];
 points.forEach((p,i)=>{
  const a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)];
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])/D;
  const amt=r*pow(sin(PI*i/(points.length-1)),.85);
  l.push(xy(point(p,amt,angle+90)));u.unshift(xy(point(p,amt,angle-90)));
 });
 return 'M'+l.join('L')+'L'+u.join('L')+'Z'
}
function fx(t,s,travelAge=t-.73){
 if(t<.245||travelAge>.77)return ['',''];
 const heat=s.heat;
 let behind='',front='';
 const shine=eased((t-.54)/.15)*(1-eased((t-.74)/.15));
 const charge=between(s.tip,s.wrist,.28);
 behind+=E(...charge,36+34*shine,34+37*shine,'url(#ember)',heat*.96);
 const veil=eased((t-.559)/.09)*(1-eased((t-.76)/.23));
 if(veil>0) {
  const pts=Array.from({length:32},(_,i)=>rig(mix(max(.555,t-.105),t,i/31)).tip);
  for(let pass=0;pass<4;pass++){
    for(let i=1;i<pts.length-1;i++)pts[i]=between(pts[i],between(pts[i-1],pts[i+1],.5),.72);
  }
  behind+=P(ribbon(pts,11*veil),'#ca1231',0,ink,.86*veil)+P(ribbon(pts,7*veil),'#ff3f2e',0,ink,veil)+P(ribbon(pts,2.8*veil),'#ffe27d',0,ink,veil);
  behind+=P(ribbon(pts.map(([x,y])=>[x+24*veil,y-10*veil]),2.5*veil),'#dd1638',0,ink,veil);
 }
 for(let i=0;i<13;i++){
  const z=((t*2.8+i*.31)%1), q=23+76*pow(1-z,1.8), a=i*137.508+z*66;
  const pos=point(charge,q,a);
  behind+=G(...pos,a+38,P('M-16 0Q-4 -6 7 0Q-6 6 -16 0Z',i%3?'#db0737':'#ff722e'),sin(z*PI)*heat*.74);
 }
 front+=E(...charge,32,28,'url(#ember)',.32*heat)+E(...s.tip,17,13,'url(#ember)',.68*shine);
 let age=t-.73,burst=1-eased(abs(age)/(age<0?.052:.093));
 if(burst>0)front+=G(...(age<0?s.tip:origin),11,E(0,0,76,59,'url(#ember)',.84)+P('M-37 -1L-5 -6L-7 -60L6 -7L49 0L7 8L3 39L-3 7Z','#fff2b0'),burst,burst);
 age=travelAge;
 if(age>0){
  const pos=(dt)=>[origin[0]+dt*1180,origin[1]-13*sin(dt*11)+dt*22];
  const now=pos(age);
  const len=min(age*1180,159);
  front+=G(...now,-4*cos(11*age),E(0,0,76,49,'url(#ember)')+
   P('M-159 -7Q-65 -1 -28 -17L-39 -9L-2 -20L18 -6L36 1L5 14L-2 10L-48 17L-36 10L-133 11L-78 2Z','#ac052c')+
   P('M-137 1L-24 -9L-11 -5L10 -9L30 1L3 9L-59 9L-46 5Z','#ff3923')+
   P('M-121 1Q-33 1 -2 -7L30 1L-5 5L-15 1Z','#fff7ae')+
   L('M-89 -19L-24 -23M-97 16L-42 21','#f8402b',2.4),len/159,eased(age/.054));
  for(let i=0;i<14;i++){
    const z=age*3.5-i*.04;
    if(z<0||z>1)continue;
    const dir=(i%2?1:-1);
    front+=G(origin[0]+i*12+z*(42+11*(i%6)),origin[1]+dir*(10+43*z)*(.45+i%4*.31),dir*(z*100+i*9),
    P('M-15 1Q-3 -6 13 0L5 2L8 4L-3 3L-2 5Z',i%3?'#cd1730':'#391832'),sin(z*PI)*.86);
  }
 }
 return [behind,front];
}
