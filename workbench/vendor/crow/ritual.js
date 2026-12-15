// All coordinates in stage space. No previous-frame state, so scrubbing and export agree.
function ritual(t,s){
  if(t<.16||t>=5.92)return ['',''];
  const east='#ff4730', wine='#ae1639', ravenInk='#271426', sun='#ffdc86', hot='#fff5c5', glow='url(#ember)';
  const rise=(a,d)=>eased((t-a)/d), beat=(a,b,c,d)=>rise(a,b-a)*(1-rise(c,d-c));
  const up=beat(.17,.57,5.06,5.51), open=beat(.72,1.20,4.81,5.28);
  const draw=(1-(s.ignoreLinks||0))* (beat(1.21,1.61,3.19,3.49)+beat(3.84,4.16,4.64,5.04));
  const charge=beat(.30,.63,.70,1.03)+beat(3.01,3.45,3.50,3.64);
  const recoil=beat(.95,1.10,1.12,1.57)+beat(3.46,3.58,3.62,4.14);
  const {cx,cy}=s; const waveTime=s.fxPhase,rotating=waveTime!==undefined;
  const defs='<defs><radialGradient id="bloodMoonFloor">'+
    '<stop stop-color="#ef3619" stop-opacity=".52"/><stop offset=".37" stop-color="#a50d32" stop-opacity=".3"/>'+
    '<stop offset=".80" stop-color="#912040" stop-opacity=".13"/><stop offset=".97" stop-color="#d62537" stop-opacity=".32"/>'+
    '<stop offset="1" stop-color="#fc3919" stop-opacity="0"/></radialGradient></defs>';
  let back=defs, front='';
  const frac=x=>x-Math.floor(x);
  const ring=(r,c,w,o=1)=>'<circle r="'+N(r)+'" stroke="'+c+'" stroke-width="'+N(w)+'" opacity="'+N(o)+'" fill="none"/>';
  const plume=P('M-18 1Q-9 -11 7 -4L2 -1L12 -3L21 1L8 3L2 2L6 5Q-10 6 -18 1Z',ravenInk)+
       P('M-18 1Q-5 -4 19 1Q1 -1 -18 1Z','#b64850');
  const flare=P('M-19 0Q-3 -1 -2 -3L0 -20L2 -3Q3 -1 19 0Q3 1 2 3L0 19L-2 3Q-3 1 -19 0Z',hot);
  // The outer rim stays on the floor. Eight counter-rotating quills and small inward pulses.
  if(up>.002){
    const width=up*(.34+.66*open+.04*recoil-.085*charge),depth=.205*width;
    let sigil=E(0,0,342,342,'url(#bloodMoonFloor)')+E(0,0,260,260,glow,.45+charge*.46)+
      ring(329,wine,3.5,.88)+ring(321,east,4,.83)+ring(317,sun,1.7)+ring(286,wine,2,.72);
    let marks='';
    for(let i=0;i<8;i++){
      marks+=G(0,0,45*i,P('M286 -101Q313 -64 306 -19L302 -30L298 -14Q307 -68 286 -101Z',wine)+
        P('M281 -91Q301 -64 291 -31L280 -46L287 -38Z',ravenInk)+
        P('M273 0L300 -8L343 0L300 8Z','#d62332')+P('M287 0L304 -4L323 0L304 4Z',hot));
    }
    sigil+=G(0,0,rotating?-105.4-waveTime/TAU*45:-t*19-75*rise(.58,.72)-67*rise(3.4,.65),marks);
    for(let j=0;j<3;j++){
      const u=frac((rotating?1.216+2*waveTime/TAU:t*.76)+.333*j-.54);
      sigil+=ring(278-242*u, j===1?hot:east,2+4*u,sin(PI*u)*.73);
    }
    back+=G(480,576,0,sigil,width,depth,up);
    back+=E(480,571,205*width,36*width,glow,.61+.36*charge);
  }
  // Keep the glow local to each palm throughout flight.
  const strength=charge+.87*draw;
  if(open>.1 && strength>=.005)for(const dir of [-1,1]){
    const [hx,hy]=(dir===1?s.rightPalm:s.leftPalm);
    const n=.89+.11*cos((rotating?33.6+waveTime*8:t*21)+dir);
    front+=G(hx,hy,dir*23,E(0,0,51,48,glow,.89)+E(0,0,8,6,sun)+G(0,0,0,flare,1.42,.86),
      n*strength*open,n*strength*open);
  }
  // Rings rush along the ground as the character takes off and on the return beat.
  for(const [at,dur,radius,force] of [[.63,.64,292,.68],[1.04,.58,423,.83],[3.51,.76,462,1],[5.23,.58,244,.55]]){
    const u=(t-at)/dur;if(u<=0||u>=1)continue;
    const q=1-(1-u)**3,r=35+q*radius,k=(1-u)*force;
    const pulse=ring(r,east,27*k,.59)+ring(r+8*k,wine,5.6*k)+ring(r,hot,10*k)+ring(r*.83,sun,4*k);
    back+=G(480,574,0,pulse,1,.196,k);
    if(at===5.23||at===.63)continue;
    const f=at>3,flash=1-eased(u/.7);
    back+=E(cx,cy+18,416*force,294*force,glow,flash);
    for(let i=0;i<18;i++){
      const a=i*20+u*12, reach=320+88*sin(i*278);
      const m=(f?1:.78)*reach, len=m*.66*k;
      const ray=P('M'+N(-len)+' 0L-19 -4L8 0L-29 5Z',i%3?east:wine)+L('M'+N(-len*.9)+' 0H2',hot,1.8);
      const p=point([0,0],(q*.82+.18)*m,a);
      back+=G(cx+p[0],cy+40+p[1]*.57,a,ray,1,k,k);
    }
    if(f){
      const r=60+q*487;
      back+=G(cx,cy+48,-5,ring(r,wine,11*k)+ring(r-2,east,7*k)+ring(r-7,hot,4*k)+ring(r*.88,east,2*k),1,.46,k);
      front+=G(cx,cy+32,-4,E(0,0,126,44,glow,.8)+flare,flash*1.4,flash*.9);
    }
  }
  // Before the second pulse the chest lights up. On release the flock carries
  // a pair of sweeping crescents away from the sternum, over the flight feathers.
  if(t>3.18&&t<4.13){
    const z=cut((t-3.515)/.595),focus=beat(3.19,3.46,3.52,3.72);
    const ox=cx,oy=cy+37;
    let wave='';
    if(focus>0){
      const disc=E(0,0,59,55,glow,.9)+ring(22,east,2,.8)+ring(19,sun,1.6,.7)+
        P('M-16 0L-4 -4L0 -21L4 -4L16 0L4 4L0 19L-4 4Z',hot);
      wave+=G(0,0,t*110,disc,focus);
    }
    const flier=P('M-89 -8L-28 -13L-49 -26L-13 -16Q1 -17 15 -7Q29 -5 31 1L43 5L23 9L4 14L-30 10L-23 6L-81 14L-54 2Z',wine)+
      P('M-62 -7L5 -7L17 -4L29 -3L34 1L44 4L27 6Q4 19 -17 7L-57 11L-44 5L-62 0L-20 2Z',ravenInk)+
      P('M-32 1L-82 -26L-47 -22L-69 -47Q-34 -37 -12 -25L-25 -44Q7 -26 16 -4L0 6Z',ravenInk)+
      P('M-61 -42L-9 -20L-17 -34L4 -10L-34 -25L-22 -25Z','#b71b38')+
      P('M-49 -33L-5 -17L-31 -24Z',east)+P('M-21 7L-45 30L-11 17L-22 33L9 13L16 5Z',ravenInk)+
      P('M16 0L27 1L24 4Z',sun)+E(24,2,9,8,glow);
    for(const side of [-1,1]){
      const f=sin(PI*pow(z,.54)),phase=1-pow(1-z,3);
      const w=39+398*phase;
      const hoop=P('M-8 0Q87 89 200 4L161 43L183 29Q64 102 -8 0Z',wine)+
        P('M4 9Q91 84 196 0Q137 67 72 51L85 55Q40 47 4 9Z',east)+
        P('M8 9Q98 79 193 4Q137 57 75 47L65 43Q34 32 8 9Z',sun)+
        P('M43 32Q111 71 179 15Q119 66 43 32Z',hot);
      wave+=G(0,0,side*(8-16*phase),hoop,side*w/200,f*1.54,.94*f);
      for(let i=0;i<3;i++){
        const v=cut((t-3.522-i*.037)/(.46+i*.043)),fade=sin(PI*pow(v,.68));
        if(fade<.001)continue;
        const way=1-pow(1-v,2.3);
        const r=(60+(359-23*i)*way),dy=64*sin(way*PI)+(i-1)*(101+side*12)*way;
        const k=fade*(i===0?.81:.58);
        wave+=G(side*r,dy,side*(48-83*way+18*(i-1)),E(-34,0,126,29,glow,.56)+
          P('M-243 -11L-18 -3L-43 13Z',east,0,ink,.83)+P('M-182 4L-34 -6L-24 4Z',sun)+flier,side*k,k);
      }
      for(let i=0;i<13;i++){
        const v=cut((t-3.527-(i%5)*.017)/(.37+.13*frac(i*.39))),q=1-pow(1-v,2);
        const scale=sin(PI*v);
        if(scale<.002)continue;
        const a=sin(8*i+side)*.82,x=q*(290+128*frac(.46*i));
        wave+=G(side*x*cos(a),q*244*sin(a)+15,side*a/D,P('M-44 0L-1 -3L9 0L-2 4Z',i%3?east:sun),side*scale,scale);
      }
    }
    front+=G(ox,oy,0,wave);
  }
  // Banked corvids are separated by depth. Each wing has a shoulder and a lagging wingtip.
  function blackbird(a,beat){
    function wing(turn){
      const stroke=sin(beat+turn*.28), wrist=sin(beat+turn*.28-.68), reach=turn===1?1:.72;
      const outer=P('M-5 4Q-13 -18 -37 -26L-29 -17L-41 -21L-28 -11L-36 -13Q-25 -4 -11 1Z',ravenInk)+
        P('M-7 -4L-31 -22L-15 -14Z','#7e3447');
      const tilt=stroke*27;
      const p=point([0,0],19,-115+tilt);
      return G(0,0,0,G(0,0,tilt,P('M-7 2L-17 -13L-13 -21Q-3 -19 7 -1Z',ravenInk))+
        G(...p,wrist*33,outer),turn*reach,.54+.42*cos(beat+.18*turn));
    }
    const shape=wing(-1)+P('M-30 -4L-9 -2Q0 -10 8 -4Q16 -13 21 -5L28 -1L20 -1Q14 1 9 4Q-1 9 -10 4L-26 10L-23 5L-31 5Z',ravenInk)+
      E(17,-4,1.9,1.2,east)+wing(1);
    return shape;
  }
  if(open>.001){
    const orbit=beat(.87,1.43,4.8,5.25);
    for(let i=0;i<3;i++){
      const a=(s.orbit??(t*2.36+rise(3.43,.68)*1.38))+2*PI*i/3, z=sin(a);
      const d=(313+i*22)*(.51+.49*orbit-.19*charge+.12*recoil);
      const x=480+d*cos(a),y=411+102*z+sin((rotating?6.4+2*waveTime:4*t)+i*2)*26;
      const k=(.79+.25*z)*orbit, bird=blackbird(a,(rotating?27.2+6*waveTime:t*17)+i);
      const art=G(x,y,-18*cos(a)+7*sin((rotating?8+waveTime*2:t*5)+i),bird,(z>0?-1:1)*k*(.46+.65*abs(z)),k,orbit);
      if(z>.13)front+=art;else back+=art;
    }
  }
  // Cinders spiral upward as loose feathers drift down under gravity.
  for(let i=0;i<20;i++){
    const q=frac((rotating?.912+waveTime/TAU:.57*t)+i*.617),a=i*2.4+q*.92,z=sin(a);
    const x=480+cos(a)*(116+222*open)*(1-.47*q),y=575+z*49-q*(100+216*open);
    const size=up*sin(PI*q)*(.65+.45*cos(i));
    if(size<.01)continue;
    back+=G(x,y,10*cos(a),P('M0 -14Q6 0 1 4Q-6 2 0 -14Z',i%3?east:wine)+E(0,0,1.7,3,sun),size);
  }
  for(let i=0;i<18;i++){
    if(rotating)break;const late=i>=8,age=t-(late?3.51:1.04)-.045*(i%4);
    if(age<0)continue;
    const u=age/(1.55+.54*frac(.57*i));if(u>=1)continue;
    const dir=i%2?1:-1,x=480+dir*(103+(180+126*frac(i*.383))*(1-(1-u)**3)+17*sin(i+u*14));
    const y=cy*.18+159+111*frac(i*.645)-82*sin(PI*u)+288*u*u;
    const k=sin(PI*pow(u,.7))*(.4+.41*frac(.71*i));
    back+=G(x,y,dir*(17+63*sin(u*10+i)+145*u),plume,k,k*(.28+.72*abs(cos(10*u+i))));
  }
  return [back,front];
}
