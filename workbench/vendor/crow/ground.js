function shadowPair(){
 return softShadow()+E(-31,0,56,7,'url(#contact)')+E(55,-7,46,6,'url(#contact)');
}
function groundFrame(s,x,art,baseY=574){
 return {art,cx:x+s.chest[0]+9,cy:baseY+s.chest[1]-108};
}
function restFrame(t,on){
 const s=rig(0),a=2*PI*t/3.2,rise=sin(a-.7)+.24*sin(2*a+.22),delay=sin(a-1);
 s.chest=[.9*delay,-282-5.7*rise];
 s.hips=[-1.6*delay,-163-1.2*rise];
 s.head=[1+2.1*sin(a-1.6),s.chest[1]-102];
 s.chin=-5-3.9*sin(a-1.32)+1.2*sin(2*a);
 s.neckLift=-1.4*sin(a-.8);
 s.facing=.979+.021*cos(a+.17);
 s.shoulder=[41+1.6*delay,s.chest[1]+7-1.7*delay];
 s.blink=1-eased(abs(t-2.19)/.094);
 s.tilt=1.2*cos(a+.39);s.back=.03+.063*sin(a+.57);
 s.flow=4.5*sin(a-1.7)+2.25*sin(3*a);
 s.trail=7.8*sin(a-1.95)+3.5*sin(2*a-1);
 s.flare=.039*(1+sin(a-.86));s.flap=3.9*sin(a-1.11);
 s.fall=.11+.108*sin(a-.84);
 s.reveal=0;
 let air='';
 if(on){
  for(let i=0;i<3;i++){
   const z=cut((t-1.34-i*.144)/.91);
   if(z<=0||z>=1)continue;
   const breeze=sin(PI*z);
   const line='M-3 1 Q18 -15 34 -3 C54 9 68 -17 55 -27Q74 -12 56 0Q44 9 32 3Q13 -2 -3 1Z';
   air+=G(46+72*z, -346-38*z+7*i,-5-14*z,P(line,'#ddc4b6'),.45+1.1*z,.38+.74*z,.44*breeze);
  }
 }
 return groundFrame(s,480,G(480,574,0,shadowPair()+hero(0,s)+air));
}
function trackFrame(t,on){
 const s=walker(t);
 const art=G(...world.walk,0,(on?road(t):'')+softShadow()+s.near.shadow+s.far.shadow+(on?dust(s):'')+strideArt(s));
 return groundFrame(s,485,art);
}
function battleFrame(id,t,on){
 const s=groundRig(id,t);
 const [back,front]=!on?['','']:id==='attack'?fx(t,s):['',castFX(id,t,z=>groundRig(id,z).tip)];
 return groundFrame(s,397,G(397,574,0,shadowPair()+back+hero(t,s)+front));
}
// A non-playable timing target. The pillar of light belongs to its position,
// not to the casting hand, and persists after the little sentinel vanishes.
const dummyArt=
 P('M-42 1L-49 -38L-75 -95L-87 -147L-65 -212L-15 -231L35 -214L70 -155L60 -76L32 -3Z','#39354f',5)+
 P('M-68 -119L-56 -72L-17 -27L-16 -103ZM6 -105L1 -31L40 -67L54 -132Z','#635579')+
 P('M-80 -150L-36 -179L-2 -165L24 -192L64 -154L32 -91L-12 -73L-50 -86Z','#4b4563',5)+
 P('M-70 -142L-37 -154L-11 -128L25 -159L52 -146L-13 -98Z','#a1a5b7')+
 P('M-53 -122L-12 -106L39 -135L4 -96L-16 -85Z','#c9b599')+
 G(-13,-116,45,P('M-13 -13H13V13H-13Z','#87e4f0',4))+
 P('M-44 -210L-73 -266L-37 -249L-6 -274L28 -251L64 -273L44 -216L28 -177L-16 -155L-44 -172Z','#46415c',5)+
 P('M-43 -226L-15 -207L39 -226L17 -182L-15 -169L-39 -183Z','#19182e',4)+
 P('M-61 -250L-44 -206L-20 -188L-18 -207L-38 -222Z','#93879e')+
 P('M-41 -210L-20 -199L-18 -190L-36 -196ZM28 -211L-9 -198L-10 -189L12 -196Z','#80e4e8')+
 P('M-9 -258L26 -244L-13 -214L-34 -236Z','#726582')+
 L('M-58 -244L-41 -228M-24 -243L-13 -256L15 -241M46 -248L29 -230','#d3bea9',4)+
 P('M-54 -166L-98 -150L-107 -110L-83 -96L-48 -124ZM33 -167L73 -149L87 -109L56 -99L20 -134Z','#574a6b',4)+
 L('M-96 -135L-70 -146M49 -145L68 -134','#b5a495',4);
function killFrame(t,on,quick=false){
 const pose=z=>quick?swiftPose('thrust',z):groundRig('thrust',min(z,2));
 const k=.813, x=227,y=570,g=pose(t),at=quick?releaseBeat:casts.thrust.at;
 const from=pose(at).tip,dx=x+k*from[0],dy=449;
 const targetX=748,stamp=at+(targetX-dx)/(1220*k);
 const age=t-stamp,expand=eased(age/.18),gone=eased((age-.04)/.343);
 const actor=G(x,y,0,shadowPair()+hero(quick?swiftClock('thrust',t):t,g),k);
 const beamPath=on?G(x,y,0,castFX('thrust',t,z=>pose(z).tip,(targetX-x)/k,(dy-y)/k,quick),k):'';
 const shrink=1-gone;
 let victim=E(targetX,566,115,14,'url(#contact)',shrink);
 if(shrink>0)victim+=G(targetX+11+expand*19,561,11*expand,dummyArt,.95,.95-.28*gone,shrink);
 let light='';
 if(age>0&&age<1.34){
  const life=1-eased((age-.12)/.52),r=eased(age/.11),axis=targetX+4;
  if(on&&life>0){
   const beam=P('M-6 116L-27 -322L-3 -434L27 -322L6 116Z','url(#garnet)')+
    P('M-4 116L-15 -312L0 -412L15 -312L4 116Z','#ff6941')+
    P('M-1 114L-8 -312L0 -402L8 -312L1 114Z','#fff4b0')+
    L('M-18 37L-39 -291M22 11L37 -337','#ff6241',2);
   light+=G(axis,dy,0,E(0,-49,106,304,'url(#ember)',.86)+beam,life,r,life);
   light+=G(axis,dy,12,flareDisc(150,1)+G(0,0,0,sparkFlare,2.8),life);
   for(let i=0;i<2;i++){
    const u=cut((age-.052*i)/.53);
    light+=G(axis,564,0,laser(34+144*eased(u),'#bc1134',7*(1-u))+laser(30+144*eased(u),'#ff934c',3),1,.18,1-u);
   }
  }
  for(let j=0;j<19;j++){
    const u=cut((age-.019*(j%6))/(.48+.034*(j%10)));
    if(!u||u>=1)continue;
    const a=sin(51*j),l=sin(PI*u),size=l*(.49+.08*(j%7));
    const piece=P('M-6 -1L-14 -19L3 -9L-1 -15L12 -6L9 8L-2 17Z',j%3?'#513858':'#e53139')+P('M-9 -13L7 -4L2 11Z',j%3?'#907782':'#ffba53');
    light+=G(axis+135*a*Math.sqrt(u),dy+sin(j*3.4)*62-186*l+58*u,169*j+239*u,piece,size);
  }
 }
 return {art:actor+victim+beamPath+light,cx:x+k*g.chest[0],cy:y+k*(g.chest[1]-108)};
}
