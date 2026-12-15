const flightView=(()=>{
function legs(hips,heel,turn,q){
 let a='';
 for(const far of [true,false]){
  const s=far?1:-1, x=mix(s*48,far?2:-6,q.curl)+(far?25*q.knee:0),y=(far?-10:0)-(far?75*q.knee:0),rot=(far?19:31)*q.curl+(far?24*q.knee:heel);
  const heelAt=point([x+39,y],-39,rot); heelAt[1]+=q.curl*(far?0:17);
  const knee=point(heelAt,67,-90+rot);knee[0]+=far?-5+17*q.knee+q.sink*.54:3-q.sink*.31-23*q.curl;
  const leg=seg([hips[0]+19*s,hips[1]-8],knee,P('M-12 -31Q8 -38 34 -25L61 -24L72 -18L83 -21L110 -11L110 15L96 22L78 20L75 25L56 22L-12 30Z',onyx,4)+
    P('M0 -15L61 -10L86 -17L72 -4L91 3L57 1L40 11L9 5Z','#48324e')+
    L('M68 -10L76 6L59 3M88 -11L97 16',ink,3.6),100)+
    G(...heelAt,rot,boot,(far?1:.94)-q.curl*.13,1);
  a+=leg+(far?G(...heelAt,rot,P('M-19 -74L-10 -83L20 -67L15 -25L38 -5H-15Z','#29162c',0,ink,.27)):'');
 }
 return a;
}
function mantle(t,hip,chest,trail,lash,fall,turn){
 const [x,y]=hip,[u,v]=chest, shift=x+trail, left=shift-143-66*fall,right=shift+106+72*fall, bottom=-28-abs(trail)*.44-51*fall;
 const edge='M'+xy([u-69,v-7])+' Q'+xy([u-69,v+107])+' '+xy([left-8,bottom-27])+' Q'+xy([left+49,bottom+23])+' '+xy([shift+6,bottom-11])+' Q'+xy([right+6,bottom+2])+' '+xy([right+23,bottom-57])+' Q'+xy([u+78,v+82])+' '+xy([u+57,v-12])+'Z';
 const inner=P(edge,'url(#sash)',5)+
 P('M'+xy([u-25,v])+' Q'+xy([shift-84,-115])+' '+xy([left+42,bottom-6])+' L'+xy([shift-2,bottom-53])+' '+xy([right-14,bottom-18])+' L'+xy([u+42,v+11])+'Z','#4f112b')+
 P('M'+xy([left,bottom-27])+' L'+xy([left+40,bottom-50])+' '+xy([left+16,bottom-36])+' '+xy([left+54,bottom-16])+'Z','#ff4b32');
 function panel(side){
  const m=side>0?0.8:1;
  const wind=trail*side+84*fall;
  const a=43+wind+side*(x-u)-turn*9*side,b=247-abs(trail)*.5-49*fall+(v+289)*-.68;
  return G(u+side*56,v,0,
   P('M-26 3Q-5 45 -13 91Q-9 149 '+(a-50)+' '+(b-21)+'Q'+(a-32)+' '+b+' '+(a+24)+' '+b+'L'+(a+16)+' '+(b-13)+'L'+(a+54)+' '+(b-22)+' Q'+(46+wind*.2)+' 123 28 6Z',onyx,4.8)+
   P('M9 40Q-9 127 '+(a-41)+' '+(b-17)+'L'+(a+21)+' '+(b-2)+'Q'+(18+wind*.35)+' 156 9 40Z',scarlet)+
   P('M17 6 Q19 143 '+(a+24)+' '+(b-14)+'L'+(a+51)+' '+(b-22)+'Q'+(40+wind*.18)+' 133 26 8Z',violet)+
   P('M-11 69Q-6 140 '+(a-50)+' '+(b-20)+'L'+(a-43)+' '+(b-18)+'Q-4 146 -11 69Z',gold)+
   L('M'+(a-39)+' '+(b-18)+' Q'+(a-22)+' '+(b-8)+' '+(a+16)+' '+(b-5)+' M'+(a+15)+' '+(b-18)+' L'+(a+43)+' '+(b-25),gold,4),side*m,1);
 }
 return [inner+panel(1),panel(-1)];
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
 const fore=P('M-16 -6L-6 -19L39 -17L55 -13L53 15L18 22L-7 17Z',onyx,4)+
 P('M-6 -13L27 -15L13 -10L38 -4L5 -5Z','#644364')+
 P('M28 -17L39 -19L49 -12L48 14L33 17L38 -3Z',gold,2.6);
function coat(chest,tilt){
 const back=0;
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
// Elevation, depth of knee bend, hip and chest offsets, spine pitch, neck, gaze, supporting heel.
const flight=[
 [0, 0,0, 0,0,0,0,0,-6,0,0],
 [.16,0,0,0,0,0,0,0,-6,0,0],
 [.32,0,9,-7,-4,3,4,4,1,.15,0],
 [.54,0,42,-14,8,12,12,19,18,.32,2],
 [.61,0,44,-13,6,9,10,21,18,.38,4],
 [.70,19,13,-7,-2,-6,-2,9,7,.55,11],
 [.86,109,0,3,-7,-5,-6,-3,-13,.83,6],
 [1.04,155,0,7,-11,-10,-5,-7,-16,1,0],
 [1.20,160,0,6,-6,-9,-2,-6,-12,1,0],
 [1.55,118,0,0,0,-2,0,0,2,.92,0],
 [1.88,135,0,-2,3,-4,1,1,-2,.90,0],
 [2.36,107,0,2,2,1,0,1,4,.88,0],
 [2.85,139,0,6,-4,-4,-2,-2,-3,.93,0],
 [3.04,130,0,4,-3,0,-1,-1,-1,.95,0],
 [3.29,91,9,-2,9,7,7,9,10,.91,0],
 [3.44,82,16,0,13,14,11,14,16,.86,0],
 [3.50,96,7,2,4,2,6,4,4,.94,0],
 [3.63,161,0,3,-6,-11,-5,-7,-19,1,0],
 [3.76,166,0,0,-3,-8,-2,-5,-13,1,0],
 [4.12,111,0,-6,0,1,1,2,5,.90,0],
 [4.45,124,0,-2,2,-2,0,1,0,.84,0],
 [4.79,109,0,6,2,-1,-1,0,-4,.75,0],
 [4.92,102,0,4,-3,-6,-2,-3,-10,.69,0],
 [5.09,54,0,-1,-4,-3,-1,0,-3,.55,1],
 [5.23,3,4,-5,0,4,3,6,4,.44,7],
 [5.29,0,43,-10,9,11,10,16,17,.30,2],
 [5.36,0,34,-9,11,10,10,17,16,.19,0],
 [5.56,0,3,1,1,-1,0,3,1,.08,0],
 [5.70,0,-2,0,-1,-1,0,0,-8,0,0],
 [5.89,0,0,0,0,0,0,0,-6,0,0],[6,0,0,0,0,0,0,0,-6,0,0]
];
// The lift of the trailing knee, foot extension, transformation, air in the cloak, hair and feather lag.
const fabric=[
 [0,0,0,0,0,0,0],[.18,0,0,0,0,0,0],[.46,0,0,.05,.09,6,6],
 [.61,0,0,.06,.48,13,15],[.72,.45,.1,.16,.37,1,13],[.86,1,.48,.54,.09,-14,-5],
 [1.04,.72,.92,1,.38,-18,-22],[1.27,.09,1,.94,1.09,13,-6],[1.63,0,1,.80,.54,8,12],
 [2,0,1,.86,.74,-3,4],[2.34,0,1,.93,.50,9,-4],[2.79,0,1,.87,.85,-6,6],
 [3.07,.04,1,.94,.57,4,-2],[3.33,.41,.95,.64,.41,9,13],[3.45,.55,.86,.15,.24,17,18],
 [3.57,.46,.95,1,.75,-19,-19],[3.78,.09,1,1,1.22,-12,-17],[4.14,0,1,.88,.52,12,11],
 [4.48,0,1,.84,.8,3,1],[4.8,.07,1,.7,.5,-1,-1],[4.98,.22,.9,.52,.79,7,-17],
 [5.13,.3,.65,.14,.99,16,-10],[5.24,.05,.05,.06,.92,24,-9],
 [5.35,0,0,0,.55,-8,10],[5.6,0,0,0,.04,-3,2],[5.86,0,0,0,0,0,0],[6,0,0,0,0,0,0]
];
const arms=[
 // Humerus, radius, palm, extension, foreshortening, shoulder rise
 [0,61,142,147,0,.89,0],[.19,61,142,147,0,.89,0],[.31,53,110,91,.53,1,-3],
 [.41,57,130,137,.64,.96,0],[.56,84,196,210,.24,.94,9],[.64,89,207,224,.18,.86,11],
 [.78,68,141,178,.31,.69,4],[.91,47,86,117,.62,.94,0],[1.04,10,7,38,1,1,10],
 [1.15,3,-15,-21,1,1,15],[1.33,26,6,-16,.91,.99,4],[1.55,50,21,-4,.82,.96,-4],
 [1.84,41,18,1,.89,.98,0],[2.35,54,34,14,.78,.98,-5],[2.78,38,14,-5,.91,1,1],
 [3.04,42,28,9,.8,1,-3],[3.19,61,96,57,.64,.97,1],[3.34,73,179,194,.48,.91,7],
 [3.445,84,206,242,.09,.9,14],[3.49,78,183,220,.28,.77,10],
 [3.55,37,71,109,.85,.94,8],[3.63,0,-14,-11,1,1,15],[3.72,-4,-19,-32,1,1,17],
 [3.92,29,11,-13,.94,1,6],[4.14,51,29,8,.79,.94,-3],[4.48,42,18,0,.85,1,-1],
 [4.81,55,38,14,.79,.98,-6],[4.98,48,29,4,.82,.96,-3],[5.17,34,26,-12,.86,1,5],
 [5.31,56,81,58,.59,.88,1],[5.45,68,103,96,.39,.84,-2],[5.72,62,139,134,.07,.91,0],[5.89,61,142,147,0,.89,0]
];
function pose(t){
 const [lift,sink,x,dx,dy,tilt,peek,chin,front,heel]=sample(flight,t);
 const [knee,curl,heat,fall,flow,flap]=sample(fabric,t);
 const air=cut(lift/90),hips=[x,-163+sink],chest=[dx,-282+sink+dy];
 const head=[chest[0]+1+peek,chest[1]-102+max(chin,0)*.86];
 const trail=fall*(-13+13*sin(6*t+.9)),flare=fall*(.78+.14*sin(10*t));
 const blink=max(eased((t-.36)/.14)*(1-eased((t-.73)/.11)),eased((t-3.23)/.18)*(1-eased((t-3.45)/.1)),eased((t-5.17)/.11)*(1-eased((t-5.37)/.12)));
 return {t,air,lift,sink,hips,chest,head,tilt,chin,yaw:-front,heel,knee,curl,heat:heat*(1-blink),blink,fall,flow,flap,trail,flare,cx:480+.746*dx,cy:576+.746*(chest[1]-lift)};
}
function fingers(open,claw,heat){
 let fingers='',material=claw?'#601c34':'#694763',tint=claw?'#ff5535':'#eeaf77';
 const palm=claw?voidFist:P('M-7 -12Q7 -19 24 -9L30 6L22 13L-6 11Z',onyx,3.5)+L('M-4 -9L14 -9L10 -4L24 -1',gold,2.3);
 for(let i=0;i<4;i++){
  const basis=(i-1.5)*12*open-(1-open)*(51-i*4),hook=-11-(1-open)*90+i*1.5;
  const distal=P(claw?'M-4 -4L13 -3L23 -6L17 1L9 4L-2 3Z':'M-4 -4L11 -4Q17 -2 13 2L-3 4Z',material,2.4)+L('M0 -2L11 -2',tint,1.8);
  fingers=G(21,i*5-7,basis,P('M-5 -5L11 -5L18 -3L18 3L8 4L-4 4Z',material,2.6)+G(15,0,hook,distal)+L('M1 -3L14 -2',tint,1.9),[.91,1,.87,.72][i],1)+fingers;
 }
 const thumb=G(6,-5,-87+open*38,P('M-4 -4L9 -6L19 -3L29 -6L24 0L14 5L1 6Z',material,2.7)+L('M7 -3L15 -2L21 -3',tint,1.9));
 return palm+fingers+thumb+(claw?E(10,1,38,27,'url(#ember)',heat*.64):'');
}
function arm(q,side){
 const {t,chest,heat}=q, claw=side===1;
 // The unarmoured hand lags the claw, especially during the second opening.
 const [h,r,p,spread,short,raise]=swingOf(q,side);
 const a=[0,0],b=point(a,67,h),c=point(b,(claw?72:64)*short,r);
 const cuff=claw?gauntlet+P('M-9 19L10 6L18 -9L36 -15L23 -5L17 7L60 7L32 11L18 10Z','#ffbd67',0,ink,heat):fore;
 const focus=point(point(c,33,p),15,p-90);
 q[claw?'rightPalm':'leftPalm']=[q.cx+side*.746*(52+focus[0]),q.cy+.746*(5-raise+focus[1])];
 const rim=claw?'#ff6330':'#ffbd77',o=.24+.74*heat;
 const art=seg(a,b,sleeve+L('M21 23L43 22L59 19',rim,3.4,o),68)+
   seg(b,c,cuff+L(claw?'M4 18L28 20L51 15L69 10M17 -26L30 -22L49 -18':'M0 17L18 21L51 15M4 -17L36 -17',rim,3.2,o),claw?70:54)+
   G(...c,p,fingers(spread,claw,heat)+L('M-4 10L17 14L25 12',rim,2.9,o),claw?1.03:.95);
 return G(chest[0]+side*52,chest[1]+5-raise,0,art,side,1);
}
function body(s){
 const {t,hips,chest,head,heel,tilt,trail,flap,flow,fall,flare,yaw,chin,heat,blink}=s;
 const [cloak,near]=mantle(t,hips,chest,trail,flow,fall,yaw),[skirt,armor,belt]=tunic(hips,chest,yaw,tilt,flare,flow);
 const reveal=eased((t-.2)/.135)*(1-eased((t-5.45)/.27));
 const edge=168-reveal*265;
 const both=[arm(s,-1),arm(s,1)];
 const hands=reveal===0?'':reveal===1?both.join(''):
   [-1,1].map(i=>'<clipPath id="hem'+i+'"><path d="M'+N(chest[0]+edge*i)+' -440h'+(i*440)+'v530h'+(-415*i)+'Z"/></clipPath><g clip-path="url(#hem'+i+')">'+both[(i+1)/2]+'</g>').join('');
 const left=G(chest[0]-48,chest[1]-10,0,ruff(-1,5+tilt*.44,flap,1.02));
 const right=G(chest[0]+44,chest[1]-9,0,ruff(1,3+tilt*.38,flap,.82-.13*yaw));
 const torso=cloak+legs(hips,heel,yaw,s)+skirt+near+armor+belt+coat(chest,tilt);
 return torso+hands+left+right+portrait(s);
}
