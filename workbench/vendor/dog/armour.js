// Coordinates use the soles as the origin, as in the crow rig.
function hinge(a,b,l,r,side){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=max(.1,Math.hypot(dx,dy));
 const m=min(l,max(0,(d*d+l*l-r*r)/(2*d))),h=sqrt(max(0,l*l-m*m));
 const planar=add(a,(m*dx-h*dy*side)/d,(m*dy+h*dx*side)/d);
 // Foreshortening as the ankle or wrist passes near the projected joint.
 // The knee leads toward the opponent and the elbow folds back toward the ribs.
 const folded=side<0?add(a,dx*.32+41,dy*.33-3):add(a,dx*.34-37,dy*.36+29);
 return lerp(folded,planar,at(d,side<0?33:35,side<0?84:114));
}
function limb(a,b,len,art){
 const dx=b[0]-a[0],dy=b[1]-a[1];
 return G(...a,atan2(dy,dx)/D,art,Math.hypot(dx,dy)/len,1);
}
const lapis='url(#lapis)',nightSilk='url(#midnight)',silver='url(#ivory)',jewel='url(#sea)';
const stellate=P('M0 -24L6 -6L17 0L6 5L0 25L-6 5L-17 0L-6 -6Z',brass,2.6)+P('M0 -21L0 1L-14 0L-4 -4ZM0 1L13 0L4 4L0 19Z',glint);
const clasp=stellate+P('M0 -10L7 0L0 10L-7 0Z',jewel,1.9)+P('M0 -7L1 -1L-5 0Z','#fffcd9');
const blade=P('M-16 -14L3 -19L22 -8L15 5L0 21L-18 10Z',darkbrass,3.4)+
 P('M-16 -14L3 -19L22 -8L3 12L-17 6Z',brass,2.4)+P('M-12 -11L4 -15L16 -8L3 7L-12 3Z',lapis,2)+
 P('M-6 -12L4 -15L13 -9L4 -9Z','#c8caff');
const boot=P('M-19 -10L6 -13L15 -5Q36 -4 40 11L41 18L24 22L2 21L-4 18L-6 23L-22 22L-23 11Z',nightSilk,4.2)+
 P('M-22 13L-4 16L3 14L32 13L40 11L41 19L24 21L2 20L-5 17L-6 21L-22 21Z',darkbrass,2.6)+
 P('M-20 -9L3 -14L21 -3L15 5L1 0L-16 7Z',lapis,2.5)+
 P('M-19 -7L0 -14L16 -6L-3 -7L-19 1Z',brass,1.6)+
 P('M14 5L19 -3Q34 -2 39 11L27 10Z',brass,2.3)+P('M17 3L21 -2L30 1Z',glint);
const gaiter=P('M-4 -20L38 -21L69 -15L81 -10L77 18L55 16L24 21L-6 14Z',lacquer,4)+
 P('M8 -22L28 -23L64 -13L40 -6L11 0Z',lapis,2.8)+P('M10 -20L27 -21L48 -15L22 -17Z','#b4bcf2')+
 P('M31 -24L40 -21L29 -4L42 18L31 20L21 -3Z',brass,2.4)+P('M56 -20L68 -20L63 -3L70 17L59 20L53 -1Z',darkbrass,2.1)+
 L('M58 -16L55 -4L57 4',glint,2.1);
const trousers=P('M-12 -22L25 -27L37 -22L40 -26L72 -19L84 -5L76 19L43 21L36 27L2 23L-11 14Z',lacquer,4.2)+
 P('M9 -6L42 -9L31 -2L75 -7L48 9L52 5L11 10Z',deep)+L('M24 -20L47 -14L61 -16','#706f9c',3);
function leg(s,near){
 const [x,y,angle]=near?s.back:s.front;
 const ankle=[x,y-22],hip=add(s.hip,near?-32:29,0);
 const knee=hinge(hip,ankle,73,73,-1);
 return limb(hip,knee,77,trousers)+limb(knee,ankle,74,gaiter)+G(...knee,angle*.24,blade,near?1:.95)+G(...ankle,angle,boot,near?1:.95);
}
// A lined travelling cloak. The inner folds follow the pelvis, while the
// outer corners respond to hip rotation, steps and the shoulder's acceleration.
function mantle(s){
 const {chest,hip,drag:d,wave:t,tilt}=s,u=6*sin(t-.33),v=7*sin(t-1.39);
 const a=(x,y)=>pt(add(chest,x,y)),p=(x,y)=>pt(add(hip,x,y));
 const k=at(hip[1],-160,-110),fx=-173-1.2*d,fy=110+u-.74*d-70*k;
 const rx=115-.28*d,ry=115+v-.28*d-61*k;
 const tip=(x=0,y=0)=>p(fx+x,fy+y),other=(x=0,y=0)=>p(rx+x,ry+y);
 const contour='M'+a(-48,-35)+'Q'+a(-124,10)+' '+p(-122-d*.22,-1)+'Q'+p(-134-d*.5,58-k*40)+' '+tip()+'L'+tip(25,2)+'L'+tip(13,16)+'Q'+p(-86,154-56*k)+' '+p(-14,126-64*k)+'Q'+p(15,116-45*k)+' '+other(-36,15)+'L'+other(-28,6)+'L'+other()+'Q'+p(68,42-k*19)+' '+a(55,4)+'L'+a(32,-35)+'Z';
 const front='M'+a(-42,-13)+' Q'+p(-38,-5)+' '+p(-77,99-k*50)+'Q'+tip(58,28)+' '+tip(12,15)+'L'+tip(26,2)+'L'+tip()+'Q'+p(-134-d*.5,58-k*40)+' '+p(-122-d*.22,-1)+'Q'+a(-124,10)+' '+a(-48,-35)+'Z';
 const line='M'+tip(8,-5)+'Q'+tip(37,-4)+' '+p(-91,82-k*47);
 const fold='M'+a(-65,12)+'Q'+p(-95,-17)+' '+tip(43,-6)+'Q'+tip(65,-18)+' '+p(-92,62-35*k)+'L'+p(-108,85-37*k)+'Q'+p(-83,48-37*k)+' '+a(-65,12)+'Z';
 const seam='M'+a(52,-7)+'Q'+p(74,54-k*36)+' '+other(-9,-4)+'L'+other(-23,-3)+'L'+other(-17,4)+'L'+p(25,100-k*51)+'L'+a(4,-3)+'Z';
 const sash='M'+p(-43,7)+'Q'+p(-88,60-38*k)+' '+tip(-33,-4)+'L'+tip(-4,-15)+'L'+tip(-9,-24)+'Q'+p(-101,35-36*k)+' '+p(-55,-18)+'Z';
 return P(contour,nightSilk,4.8)+P(seam,silk,2.5)+L('M'+other(-58,-9)+'L'+other(-13,-4),brass,3.6)+
 P(front,lapis,3.7)+P(fold,'#27204d')+L(line,brass,4.2)+
 P(sash,silk,3.5)+L('M'+tip(-20,-6)+'Q'+p(-101,53-36*k)+' '+p(-70,13-17*k),brass,3.6);
}
const tailcoat=P('M-20 -7L21 -9L34 38L29 51L36 95L-3 118L-32 89L-21 45Z',nightSilk,4)+
 P('M-12 -4L20 -9L29 43L23 51L29 89L-1 104L-23 84L-12 42Z',lapis,1.8)+P('M-7 5L5 41L-4 65L18 89L0 99L-15 82L-6 41Z',deep)+
 P('M-29 78L-1 94L32 78L35 93L-2 115L-31 88Z',brass,2.4)+P('M-17 93L-1 101L23 90L-2 110Z',darkbrass)+
 G(-1,74,4,clasp,.57);
const tabard=P('M-16 0L13 -10L38 61L32 56L45 99L5 121L-18 96L-6 45Z',silk,3.7)+
 P('M-11 16L6 3L14 54L32 93L6 107L-5 95L4 42Z','#392162')+L('M-16 91L6 114L42 96M13 3L35 58',brass,5.5)+
 G(11,74,-7,stellate,.51);
const belt=P('M-57 -16Q-7 -5 56 -20L56 5L31 13L-32 12L-57 6Z',nightSilk,4)+
 P('M-50 -13L14 -10L53 -16L51 -8L-5 2L-54 2Z','#8058b6')+
 L('M-49 6Q6 16 54 0',brass,3)+G(17,0,3,clasp,1.01);
function torso(s){
 const {hip,chest,tilt,twist}=s;
 const fold=at(hip[1],-154,-113);
 const belly=limb(chest,hip,118,
  P('M-34 -48L8 -69L67 -49L127 -46L127 51L67 54L5 75L-29 48Z',lacquer,4.8)+
  P('M40 -51L78 -47L97 -11L77 51L45 55L60 -13Z',nightSilk,3)+
  P('M62 -47L69 -47L88 -13L67 53L56 53L76 -11Z',brass,2)+P('M82 44L101 -12L88 -42L111 -35L118 37Z',deep));
 const plate=P('M-64 -18L-47 -43L56 -39L69 -10L57 33L14 78L-47 41Z',lapis,4.5)+
 P('M-54 -14L40 -20L57 -6L42 27L16 57L-39 29Z',lacquer,3)+
 P('M-57 8L14 44L60 1L52 25L16 65L-48 29Z',brass,3)+
 P('M-43 20L14 48L54 10L16 55Z',glint)+P('M-35 25L13 50L16 59Z',darkbrass);
 return belly+
 G(...add(hip,-32,1),19+s.tail*.62+32*fold+.14*s.drag,tailcoat,.84,.79-.32*fold)+
 G(...add(hip,32,3),-9+s.tilt*.09-23*fold+.16*s.drag,tabard,.89,.74-.23*fold)+
 G(...add(chest,twist*10,1),tilt*.75,plate)+G(...hip,tilt*.23,belt);
}
function collar(s){
 const collar=P('M-64 -19L-53 -53L-29 -49L-4 -31L42 -41L62 -35L55 -3L16 33L-28 16Z',nightSilk,4)+
 P('M-59 -36L-25 -18L12 6L50 -25L61 -33L53 -7L13 31L-32 5Z',silver,3.5)+
 P('M-56 -29L13 17L53 -12L51 -3L14 36L-46 2Z',brass,2.6)+L('M-44 -18L12 23L48 -5',glint,2.5);
 return G(...add(s.chest,2,-11),s.tilt*.66,collar+G(14+s.twist*12,29,s.tag*.45,clasp,1.13));
}
const pauldron=P('M-69 6L-47 -19L-22 -33L14 -30L43 -9L37 16L16 35L-19 34L-51 28L-33 14Z',lacquer,4.1)+
 P('M-59 1L-44 -21L-20 -36L11 -30L37 -10L33 9L-2 23L-28 9Z',brass,3.4)+
 P('M-49 -3L-23 -30L9 -26L29 -11L24 4L-3 15L-19 2Z',lapis,2.6)+
 P('M-42 -7L-21 -28L11 -21L-15 -20Z','#d2c8ff')+
 P('M-65 0L-74 -25L-52 -16L-24 -12L-1 7L-33 0L-39 6Z',silver,3.1)+
 P('M-63 -14L-27 -10L-7 3L-41 -3Z','#7e80b9')+
 P('M-46 17L-8 28L30 16L16 32L-10 36L-52 28Z',darkbrass,2.4)+L('M-41 20L-8 30L22 21',brass,3.6)+G(1,-6,5,clasp,.72);
const sleeve=P('M-12 -21L19 -27L48 -23L64 -28L79 -17L85 8L73 21L56 25L47 22L29 24L-12 16Z',lacquer,3.7)+
 P('M17 -18L45 -14L36 -9L68 -7L36 -3Z','#565880')+P('M46 -23L58 -26L51 -1L61 24L51 23L41 -1Z',brass,2.3);
const brace=P('M-16 -12Q-9 -25 14 -23L51 -22L76 -16L77 17L39 24L9 20L-9 16Z',nightSilk,3.6)+
 P('M1 -19L33 -24L60 -17L55 16L4 19L-10 8Z',silk,2.6);
const vambrace=P('M-1 -20L20 -25L48 -21L67 -15L70 14L51 19L23 24L3 16Z',brass,3.4)+
 P('M8 -16L21 -22L48 -18L62 -12L52 14L24 18L10 11Z',lapis,2.6)+
 P('M9 -15L21 -21L51 -16L44 -10L17 -8Z','#7b7cc9')+
 P('M-3 -20L9 -23L16 -12L11 0L17 20L6 22L-2 12L4 -1Z',brass,2.4)+
 G(35,-2,91,stellate,.72)+P('M52 -20L62 -19L69 -13L67 17L55 19L48 14L56 1Z',brass,2.6)+L('M54 -17L64 -14',glint,2.5);
function armsFor(s,near){
 const a=add(s.chest,near?-55+s.twist*43:54-s.twist*20,(near?-1:1)*s.tilt*.57);
 const point=near?s.left:s.right;
 let elbow=hinge(a,point,71,86,1);
 // The far elbow folds towards the viewer in a low guard.
 if(!near){
   const f=at(point[0]-a[0],-29,12)*(1-at(Math.hypot(point[0]-a[0],point[1]-a[1]),82,141));
   elbow=lerp(elbow,add(a,16+.1*(point[0]-a[0]),77+.12*(point[1]-a[1])),f);
 }
 const wrist=lerp(elbow,point,.88);
 const upper=limb(a,elbow,78,sleeve),lower=limb(elbow,wrist,70,brace+vambrace);
 const hand=E(...point,21,19,lacquer);
 const edge=G(...a,s.tilt*.63+10*s.twist,pauldron,near?1.02:-.9,near?.96:.9);
 return {arm:upper+lower+hand,edge,upper,lower:lower+hand};
}
function warrior(s){
 const near=armsFor(s,true),far=armsFor(s,false);
 const h=G(...s.head,s.look,canine(s),1);
 const first=mantle(s)+leg(s,false)+leg(s,true)+far.arm+far.edge+torso(s)+near.upper+near.edge+collar(s);
 const fingers=grip(s.left,s.rod.ang)+(s.open>.035?sigilHand(s.right,s.handTurn,s.open):grip(s.right,s.rod.ang));
 const held=near.lower+staffArt(s)+fingers;
 return first+(s.behind?held+h:h+held);
}
