// New head turn. Coordinates are in skull space. The eyes, ears, hairline and
// chin sit at different depths and the neck pivots independently of the camera.
stage.querySelector('defs').insertAdjacentHTML('beforeend',[
 lin('complexion','d48e7d f5c2ac ffdfc2 fbd0b1',.14),
 lin('sidePlane','a95450 c77c6b eda78f',.5),
 lin('wave','613c50 412338 241329 190e20',.44),
 lin('browShade','2b172b 170d1b'),
 lin('crest','734051 543144 2e172c 201021',.4),
 lin('ash','fffff7 f1e8eb d7d2e0 9693ad',.23),
 lin('redIris','79162b b40e23 fe4030',.2),
 lin('eyelight','ffc4ac fffcec ffffff',-.03),
 '<radialGradient id="bloodLight"><stop stop-color="#ff392e" stop-opacity=".86"/><stop offset=".55" stop-color="#ff2823" stop-opacity=".34"/><stop offset="1" stop-color="#ff1630" stop-opacity="0"/></radialGradient>'
].join(''));
const hairDark='url(#wave)',hairTop='url(#crest)',flesh='url(#complexion)',shadowSkin='url(#sidePlane)',browBlack='url(#browShade)',snow='url(#ash)';
function ear(side,h,nod){
 const near=side<0;
 const x=near?-84+40*h:82+14*h,y=43+(near?15:2)*h-7*nod;
 const art=P('M2 -6C-18 -33 -40 -18 -36 5Q-30 33 2 29L13 24','#df9681',4.4)+
  P('M-4 -9Q-22 -25 -32 -8Q-19 -16 -10 4L-5 17Q-26 15 -31 4Q-25 29 0 27L10 23Z','#f1ae94')+
  P('M-29 -1Q-21 -17 -8 2L2 14L-10 8Q-18 14 -11 19Q-24 15 -17 3Q-22 -4 -29 -1Z','#713846');
 return G(x,y,near?7*h:-5,art+(near?P('M0 -3L13 0L12 21L3 25Q8 12 0 -3Z','#e19a82')+L('M-1 28Q5 28 9 26',ink,3.3):''),near?1+.19*h:-(1-.34*h),1);
}
function gaze(side,h,nod,blink,power,force){
 const near=side<0, align=near?1:-1;
 // The far eye turns away around the curvature of the face. The lids close
 // from above while the lower edge and eyebrow remain independently mobile.
 const inner=mix(10*side,near?68:87,h);
 const rise=nod*(near?18:17);
 const yy=40+(near?-9:-5)*h+rise;
 const wide=near?1+.23*h:1-.49*h;
 const tall=1-(near?.03:.19)*h-.065*abs(nod);
 const roll=near?2*h+nod:6*h-nod;
 const lid=1-blink, glare=power;
 const brow=P('M-68 -26L-51 -43Q-27 -27 -4 -12L-8 -25Q4 -7 -3 -2Q-10 -2 -23 -9L-50 -26Z',browBlack,1.8)+
    P('M-63 -28L-51 -41L-30 -29L-49 -37Z','#593048',0,ink,.62)+
    P('M-4 -15Q-6 -22 -10 -29Q-4 -24 -1 -13Z','#ad6557',0,ink,.65);
 const browLine=G(0,-2*nod+force-1,-.25-force,brow);
 const socket=P('M-68 -23L-51 -31L-9 -9L4 -2L0 6L-21 16Q-46 18 -59 -1Z','#cf7568',0,ink,.49);
 const lower='M-59 -12C-47 13 -32 17 -5 10L-1 7';
 const upper='Q-27 '+N(18-27*lid)+' -59 -12Z';
 const field=lower+upper;
 const iris=-31+(near?1:-1)*(6*h+5*(1-h));
 const id=near?'leftSclera':'rightSclera';
 const eyePupil=G(iris,1,0,E(0,0,13.3,16,ink)+E(.4,0,11.3,14,'url(#redIris)')+
   E(1,-1,3.5,9,ink)+E(5,-5,2.3,2.1,'#ffe0b3')+E(-5,7,1.8,1.4,'#ffbb75'),1,1,1-glare);
 const fire=E(-31,4,58,34,'url(#bloodLight)',glare*.70);
 const sclera=P(field,'#fff2df',4.1,ink)+
    '<clipPath id="'+id+'"><path d="'+field+'"/></clipPath><g clip-path="url(#'+id+')">'+eyePupil+
    P('M-71 -21L-4 -6L3 9Q-31 -4 -63 0Z','#36172b',0,ink,.43*(1-glare))+'</g>'+
    P(field,'url(#eyelight)',4.2,'#ff2924',glare)+P(field,'#fffcf4',0,ink,glare*.6);
 const lineLid=P('M-65 -17Q-37 '+N(16-32*lid)+' -4 '+N(8-7*lid)+'L0 7L-8 6Q-31 '+N(17-28*lid)+' -55 -9L-47 3Z',ink);
 const closed=L('M-60 -9Q-42 13 -5 8L1 5',ink,4,blink);
 return G(inner,yy,roll,socket+fire+(lid>.033?G(0,0,0,sclera,1,1,cut(lid*3)):'')+lineLid+closed+browLine,align*wide,tall);
}
function features(q,v){
 const {h,nod,force}=v;
 const p=(x,y,r,b,z=0)=>xy([mix(x,r,h),mix(y,b,h)+z*nod]);
 const frame='M'+p(-83,3,-59,-6,1)+' C'+p(-89,-51,-46,-66)+' '+p(-58,-102,19,-96)+' '+p(-1,-97,72,-77)
   +' Q'+p(74,-93,116,-68)+' '+p(85,-4,125,-6,5)
   +' Q'+p(90,21,129,21,4)+' '+p(78,55,124,54,8)
   +' Q'+p(75,76,125,76,7)+' '+p(58,91,109,95,6)
   +' Q'+p(38,111,101,109,6)+' '+p(10,116,91,115,7)
   +' Q'+p(1,117,74,118,7)+' '+p(-11,116,48,115,7)
   +' Q'+p(-40,110,-2,110,4)+' '+p(-58,91,-33,86,3)
   +' Q'+p(-78,73,-57,66,3)+' '+p(-83,3,-59,-6,1)+'Z';
 let skinart=P(frame,flesh,5,ink);
 const plane='M'+p(-86,-13,-54,0)+' L'+p(-55,-31,-5,-36,10)+' '+p(-21,-26,27,-44,13)+
   ' '+p(-65,1,-13,-3,11)+' '+p(-75,35,-19,34,9)+' '+p(-62,76,-12,78,6)+
   ' '+p(-25,108,27,110,5)+' Q'+p(-72,85,-37,102)+' '+p(-76,54,-49,62)+'Z';
 const plane2='M'+p(84,-12,119,-12)+' L'+p(54,-26,100,-41,10)+' '+p(74,19,118,17,12)+' '+p(70,64,119,61,8)+
   ' '+p(44,97,106,93,5)+' Q'+p(75,79,125,73,6)+' '+p(79,44,123,42,9)+'Z';
 skinart+=P(plane,shadowSkin,0,ink,.82)+P(plane2,'#bf6a5d',0,ink,.47);
 const widow='M'+p(-79,13,-42,19,7)+' L'+p(-79,-49,5,-57,7)+' '+p(-35,-56,45,-74,9)+' '+p(32,-51,90,-63,10)+' '+p(85,-14,123,-23,7)+
   ' '+p(75,14,119,12,13)+' '+p(53,-30,101,-34,19)+' '+p(14,-21,81,-27,16)+' '+p(5,-16,76,-23,16)+' '+p(-34,-35,22,-44,17)+'Z';
 skinart+=P(widow,'#aa514d',0,ink,.16);
 const mark=P('M-1 0L11 5L18 1L42 15L21 13L29 25L9 19Z','#9e132a')+
  P('M2 2L13 7L19 4L35 13L19 10L21 15L9 12Z','#e8322c');
 skinart+=G(-78+52*h,51-14*h+10*nod,-7*h,mark,.67+.41*h,.8+.3*h)+
  G(80+45*h,48-11*h+11*nod,2,mark,-.66+.42*h,.85-.22*h,1-.18*h);
 const power=q.power||0;
 skinart+=gaze(-1,h,nod,q.blink,power,force)+gaze(1,h,nod,q.blink,power,force);
 const nose='M'+p(-6,69,85,54,20)+' L'+p(1,68,98,46,22)+' '+p(6,69,103,48,22)+' '+p(1,74,96,60,21)+'Z';
 skinart+=P(nose,'#ba6a5a')+L('M'+p(6,69,103,48,22)+' L'+p(1,74,96,60,21),'#73323b',1.7)+
   P('M'+p(6,58,99,31,20)+' L'+p(6,68,103,48,22)+' '+p(3,69,100,46,20)+'Z','#9f554c',0,ink,.22+.65*h);
 const lips=P('M-17 1Q-2 -6 15 0L18 3Q3 -1 -7 1L-18 4Z','#341729',.95)+L('M-5 8Q1 7 7 8','#d3947d',1.75,.76);
 skinart+=G(78*h,85-10*h+16*nod,3.2*h,lips,.96+.09*h,.75);
 return ear(1,h,nod)+skinart+ear(-1,h,nod);
}
function locks(q,v){
 const {h,nod,wind,force}=v;
 // Back mass frames the skull. The lower locks pivot a little later than the crest.
 const nape=P('M-128 3Q-101 -119 -14 -115Q101 -116 129 -39Q160 18 127 59Q116 105 77 107L50 96Q8 75 -74 106Q-136 107 -128 3Z',hairDark,6);
 const curls=P('M-65 -76Q-100 -21 -54 33Q-83 33 -85 19Q-85 50 -51 62Q-67 68 -55 99Q-101 94 -96 57Q-121 83 -148 55Q-120 58 -117 25Q-136 38 -145 14Q-114 24 -115 -17Q-113 -66 -65 -76Z',hairDark,5)+
  P('M-93 -17Q-115 16 -93 41L-99 31Q-107 53 -126 54Q-113 45 -113 9Q-107 -15 -93 -17Z','#51293e');
 const napeL=G(-4-7*h,10+7*h,-wind*.38,curls,1+.11*h,1.08);
 const napeR=G(7+14*h,9+5*h,wind*.29,curls,-.98,1.03);
 const plumeL=P('M-92 40Q-154 14 -161 57Q-179 12 -141 -14Q-181 -34 -139 -84Q-147 -51 -96 -69Q-135 -92 -90 -127Q-96 -93 -36 -114Q34 -134 70 -78L-31 -12Z',hairDark,5.8)+
  P('M-144 -65Q-126 -35 -69 -72Q-98 -88 -77 -104Q-33 -94 -6 -115Q-38 -81 -10 -71Q-68 -77 -94 -35Q-155 2 -144 -65Z','#48243c')+
  P('M-161 37Q-160 5 -137 -9L-84 -28Q-143 3 -161 37Z','#61384d')+
  P('M-111 -92Q-105 -111 -97 -113Q-107 -90 -53 -102Q-84 -85 -111 -92Z','#714153')+
  P('M-139 -43Q-118 -38 -82 -63L-97 -42Q-118 -34 -139 -43Z','#66334a');
 const west=G(-1-h*5,1+3*h,wind*.25,plumeL,.986+.13*h,1.052);
 const east=G(1+h*23,1-10*h,wind*.15,P('M64 -63Q132 -47 152 -7Q145 19 114 24L75 22Z',hairDark)+
  P('M55 -81Q111 -64 85 -126Q143 -98 119 -59Q174 -43 164 3Q132 -25 116 -16Q135 10 159 4Q143 52 101 34L69 -8Z',hairDark,5.2)+
  P('M107 -103Q124 -83 106 -67L80 -53Q113 -76 107 -103Z','#734558')+
  P('M77 -45Q126 -76 157 -14Q125 -46 77 -38Z','#5e3449')+
  P('M92 -20Q112 14 151 10Q128 27 103 11Z','#422037'),.95,.93);
 const backing=G(0,1,0,
  P('M-158 19Q-116 -104 -32 -104Q58 -111 98 -72L146 -17Q163 23 113 45L-78 62L-145 60Z',hairDark),1+.14*h,1);
 const base=backing+west+nape+napeL+napeR+east;
 const rootY=-23-7*h+nod*10;
 const rootX=4+65*h;
 const v1=G(rootX,rootY,-wind*.19,
  P('M-9 -37Q44 -73 95 -19Q111 3 135 1Q120 32 83 27Q65 25 52 3L40 -12Q11 -11 0 0L-11 1Z',hairDark,4.8)+
  P('M6 -9C23 -38 66 -42 93 -10Q59 -35 36 -22L44 -22Q20 -24 6 -9Z','#704256')+
  P('M52 -14C83 -22 90 14 123 8Q97 27 74 6Z','#472138'),1-.27*h,1);
 const crest=G(rootX,rootY+1,wind*.13,
  P('M-31 -90Q-68 -140 -116 -97C-86 -174 -8 -134 16 -102Q48 -64 7 -3L0 -2Z',hairDark,5.8)+
  P('M-106 -108Q-74 -135 -33 -95L-15 -80L-32 -92Q-67 -125 -106 -108Z','#281124')+
  P('M-106 -112Q-87 -143 -48 -130C-23 -124 5 -104 15 -84Q25 -66 13 -38Q5 -90 -43 -106L-29 -106Q-67 -126 -106 -112Z','#6b3c51')+
  P('M-71 -130Q-40 -129 -24 -110L-43 -119L-34 -110Q-50 -124 -71 -130Z','#96596a'),.94+.12*h,1-.07*h+.01*nod);
 const fringe=G(rootX,rootY,wind*.11,
  P('M0 0Q-18 -14 -43 -17L-35 -10L-59 -17L-51 -29Q-94 -2 -138 -18Q-100 -19 -88 -52Q-64 -121 -8 -95Q30 -69 0 0Z',hairDark,5.3)+
  P('M0 0Q-12 -34 -33 -47Q-43 -48 -58 -17L-53 -38Q-41 -66 -26 -62Q-4 -48 0 0Z','#170d1f')+
  P('M-118 -20C-82 -31 -87 -103 -25 -93Q-7 -93 1 -75Q-22 -93 -46 -67L-64 -42L-60 -57Q-86 -23 -118 -20Z','#623749')+
  P('M-65 -66Q-55 -89 -18 -90Q-38 -88 -50 -76L-44 -85Z','#8a4a5f')+
  P('M-2 -4Q-6 -39 -27 -53Q-10 -50 -5 -38Q1 -27 -2 -4Z','#442337'),.97+.21*h,1);
 const side=G(-80+h*53,-24+12*nod-7*h,wind*.33,
  P('M16 -33Q7 -2 -10 8Q-1 8 6 4Q-8 23 -5 49L-2 69L-12 57L-31 25L-49 14Q-90 51 -82 88Q-106 43 -78 13Q-57 -15 -39 -14Z',hairDark,4.6)+
  P('M-91 56Q-86 14 -45 4L-16 -25Q-43 -21 -66 5Q-88 21 -91 56Z','#623549')+
  P('M13 -35Q6 -10 -14 -1Q-25 11 -53 -1Q-39 5 -20 -4Z','#402335'),
   1+.2*h,1+.1*h);
 const white=G(-79+53*h,-17+nod*11-5*h,wind*.34,
   P('M8 -37Q-2 -11 -33 -7Q-58 -3 -79 -16Q-79 9 -54 15Q-92 31 -83 77Q-70 47 -32 39L-8 25Q-17 46 2 69L-4 32L3 9L-11 11Q0 2 8 -37Z',snow,4.2)+
   P('M-79 -14Q-57 15 -8 -9Q-20 4 -42 12Q-64 16 -79 -14Z','#c3b8c7')+
   P('M-82 72Q-75 38 -41 27L-48 34Q-20 22 -10 18Q-18 33 -50 44Q-72 53 -82 72Z','#a699ab')+
   P('M-53 0Q-23 2 3 -29Q-12 -4 -31 1Z','#fffcef')+
   P('M-10 24L-3 15L-6 32L-3 54Q-14 43 -10 24Z','#94879c'),1+.2*h,1+.22*h);
 return [base,v1+crest+fringe+side+white];
}
// The eyes stay on the target while the shoulders turn.
// Strong pitch changes the brow, chin, ears and parting by different distances.
function portrait(q){
 const {chest,t,chin,tilt,flow}=q;
 const h=q.facing;
 const nod=chin/19,force=1-h;
 const wind=flow*.85;
 const roll=tilt*.14+chin*h*.30;
 const view={h,nod,force,wind};
 const [back,top]=locks(q,view);
 const centreX=chest[0]+3+(q.head[0]-chest[0]-1)*.48-4*h;
 const centreY=chest[1]-109+7*nod+3*h+(q.neckLift||0);
 const neck=G(chest[0]+5,chest[1],tilt*.47,
   P('M-31 -54L23 -54L15 -14L2 -4L-26 -28Z','#803f45',3.4)+
   P('M-16 -25L15 -31L5 -11Z','#c78370')+
   P('M-57 -35L-36 -42L-25 -40L-18 -18L1 2L21 -17L31 -41L51 -42L57 -35L40 -27L27 -5L2 23L-37 -9Z',onyx,3.7)+
   P('M-57 -35L-39 -41L-25 -40L-20 -22L-31 -33Z',gold)+P('M21 -17L31 -41L51 -42L36 -35Z',gold)+
   L('M-36 -20L-28 -7L2 23L29 -6L32 -17',gold,5));
 const cranium=art=>G(centreX,centreY,roll,art,.728);
 return cranium(back)+neck+cranium(features(q,view)+top);
}
