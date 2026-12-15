// Body tracks give the hips space to move independently of the chest. Staff
// coordinates stay in foot space so a planted ferrule does not slide on a bow.
const closingMotion=(()=>{
 const stance=[0,-163,0,-282,0,0,-1,0,0],gripStart=[30,-201,-24,1];
 // hip, shoulder, body lean, body turn, head pitch, mouth, tension
 const bows=[
   [0,...stance],[.22,3,-157,12,-270,4,.1,5,0,.23],
   [.49,-3,-165,-6,-286,-2,-.11,-4,.03,.29],
   [.68,-5,-168,-11,-291,-4,-.12,-8,.08,.35],
   [.82,2,-148,9,-255,8,.23,14,.02,.77],
   [1.04,0,-158,1,-275,2,.12,4,0,.38],
   [1.29,-6,-166,-9,-287,-3,-.1,-10,.04,.05],
   [1.65,-8,-168,-13,-290,-6,-.17,-14,.06,0],
   [1.99,-6,-164,-9,-285,-4,-.13,-9,.015,.02],
   [2.23,-4,-163,-7,-284,-2,-.1,-7,0,0],
   [2.51,5,-155,19,-267,8,.23,14,0,.1],
   [2.68,4,-154,23,-264,9,.24,16,0,.1],
   [2.96,-1,-165,0,-284,0,.01,-3,0,.05],[3.2,...stance]
 ];
 const salute=[
   [0,...gripStart],[.21,52,-192,-29,.97],[.49,116,-242,-56,.95],
   [.666,153,-268,-76,.98],[.739,151,-254,-75,1],
   [.817,153,-229.9,-75,1],[1.04,153,-229.9,-75,1],[1.64,153,-229.9,-75,1],
   [2.3,153,-229.9,-75,1],[2.58,153,-229.9,-75,1],
   [2.77,127,-244,-68,.99],[2.99,54,-216,-42,.97],[3.2,...gripStart]
 ];
 const kneel=[
   [0,...stance],[.079,-5,-162,-18,-277,-7,-.03,-8,.13,.42],
   [.172,-31,-158,-66,-270,-19,-.17,-26,.57,1],[.305,-33,-159,-60,-273,-14,-.13,-18,.22,.89],
   [.525,-11,-120,2,-231,6,.03,11,.09,.75],[.691,-6,-88,31,-182,20,.23,23,0,.68],
   [.761,-4,-91,18,-197,15,.15,17,.1,.46],[.94,-1,-88,28,-183,18,.24,21,.04,.43],
   [1.095,2,-88,51,-164,31,.42,39,0,.21],[1.19,1,-89,43,-171,28,.33,33,0,.09],
   [1.43,2,-88,50,-164,32,.42,37,0,0],[1.92,2,-88,54,-161,34,.45,40,0,0],[2.2,2,-88,54,-161,34,.45,40,0,0]
 ];
 const slip=[
   [0,...gripStart],[.133,-9,-216,-34,.94],[.245,-29,-201,-40,.95],
   [.452,5,-156,-18,.98],[.684,45,-77,1,.92],[.762,52,-86,-1,.94],
   [.981,71,-43,-7.6,.95],[1.056,73,-55,-5,.95],[1.153,75,-43,-7.6,.95],
   [1.45,78,-43,-7.6,.95],[2.2,78,-43,-7.6,.95]
 ];
 const unravel=[
   [0,...stance],[.101,4,-147,20,-259,9,.11,6,.16,.68],
   [.246,-10,-159,-23,-274,-8,-.12,-12,.56,.92],
   [.411,-21,-162,-49,-274,-17,-.26,-21,.88,1],
   [.58,-22,-152,-45,-263,-13,-.2,-17,.76,1],
   [.73,-13,-125,-10,-235,1,.06,0,.4,.86],
   [.962,4,-104,36,-203,16,.38,16,.15,.44],
   [1.235,11,-88,64,-167,30,.52,29,.01,.13],
   [1.432,8,-84,52,-171,27,.43,30,0,.02],[1.721,8,-86,51,-171,24,.4,29,0,0],[2.2,8,-86,51,-171,24,.4,29,0,0]
 ];
 const release=[
  [0,...gripStart],[.105,52,-188,-30,.95],[.256,-32,-190,-14,.91],
  [.445,-119,-197,7,.93],[.605,-137,-176,14,.97],
  [.828,-76,-120,8,.96],[1.12,-9,-80,2,.93],
  [1.28,18,-44,-7.5,.92],[1.58,30,-43,-7.8,.94],[2.2,32,-43,-7.8,.94]
 ];
 function pose(id,t){
   const giant=id==='fall',win=id==='victory',s=giant?giantBase():rig('attack',0);
   s.id=s.mode=id;s.t=t;s.alpha=1;
   if(!t||win&&t>=3.2)return s;
   const k=win?bows:giant?unravel:kneel;
   const stave=win?salute:giant?release:slip;
   const [hx,hy,cx,cy,tilt,twist,look,jaw,grit]=sample(k,t);
   const [a,b,r,p]=sample(stave,t);
   const [,,prevX,prevY]=sample(k,t-.085),dx=cx-prevX,dy=cy-prevY,prevR=sample(stave,t-.063)[2];
   const phase=TAU*t/timing[id],q=win?1:1-at(t,1.18,1.93),f=win?wave(t,0,.16,2.96,3.2):at(t,0,.12);
   const limp=win?0:at(t,.27,.99),lifted=win?wave(t,.19,.52,2.63,3.01):0;
   s.phase=phase;s.wave=phase*q;
   s.hip=[hx,hy];s.chest=[cx,cy];s.tilt=tilt;s.twist=twist;
   s.look=look;s.grit=grit;s.jaw=jaw;
   s.head=[cx+9+1.17*tilt,cy-104+.43*look+.49*max(0,look-8)];
   s.ear+=f*(-9.7*grit-14*limp+4*sin(phase*3)*q);
   s.furLag+=f*(.09*dy+5*grit+3*sin(phase*3)*q);
   s.drag+=max(-14,min(46,.56*dx-.23*dy))+f*(6*sin(phase*2)*q-9*limp);
   s.tassel+=f*(9*sin(phase*3)*q+prevR-r-20*limp);
   s.tag+=f*(-.94*tilt+6*sin(phase*3)*q);s.tail+=f*(5*sin(phase*2)*q+16*limp);
   s.rod=staffPose([a,b],r,p);
   s.left=polar([a,b],(-66+(giant?58*wave(t,.18,.42,.75,1.24):0))*p,r);
   s.right=polar([a,b],(65-29*lifted)*p,r);
   if(win){
     // Right hand bears the staff while the other hand beats the heartplate.
     const fist=sample([[.23,9,-216],[.501,-65,-175],[.675,-72,-183],[.804,2,-229],[.948,-11,-226],
       [1.31,2,-259],[1.64,-2,-261],[2.23,-2,-255],[2.55,36,-229],[2.73,26,-212],[2.949,-14,-181]],t);
     s.left=lerp(s.left,fist,wave(t,.265,.5,2.685,2.998));
     s.blink=max(wave(t,.731,.785,.903,1.032),wave(t,2.38,2.54,2.691,2.86));
     s.charge=wave(t,.61,.852,1.89,2.69);
     s.drag+=13*wave(t,.72,1.31,1.85,2.51);
     s.back=[-49-12*wave(t,.31,.56,2.69,2.96),-12*(wave(t,.31,.421,.463,.56)+wave(t,2.69,2.78,2.834,2.96)),0];
   }else if(giant){
     s.power=1-at(t,.52,1.188);s.burst=wave(t,.125,.41,.51,.94);
     s.charge=wave(t,.18,.39,.71,1.15);
     s.alpha=1-.955*at(t,.68,1.47);
     const wide=wave(t,.167,.438,.66,1.255);
     s.open=at(t,.169,.419)*(1-.58*at(t,.71,1.319));
     s.right=lerp(s.right,sample([[.174,48,-226],[.434,142,-302],[.579,143,-286],[.823,149,-169],[1.18,144,-74],[1.424,139,-47]],t),at(t,.171,.417));
     s.handTurn=-38-23*wide+59*at(t,.65,1.29);
     s.drag+=39*wide-26*(1-s.power);s.tail+=wide*14;
     s.front=[73+35*limp,-9-21*wave(t,.179,.329,.358,.635),-1-19*wide];
     s.back=[-61-28*limp,-13*limp,36*limp];
     s.blink=max(.55*wave(t,.008,.09,.122,.224),at(t,.49,.722));
   }else{
     const knee=at(t,.334,.688);
     s.back=[-49-60*knee,-24*knee,62*knee];
     s.front=[59+32*at(t,.143,.43),-9-26*wave(t,.078,.216,.263,.426),-1-17*wave(t,.078,.216,.263,.426)];
     s.blink=max(wave(t,.03,.14,.256,.459),at(t,.572,.714));
     s.open=.59*at(t,.886,1.154);s.handTurn=14;
     s.right=lerp(s.right,[171,-54],at(t,.885,1.23));
     s.alpha=1-.69*at(t,1.66,2.2);
   }
   return s;
 }
 // The four-point stars on the astrolabe become the connecting points of
 // a golden crown. On a loss, the same stars fade one by one.
 const glimmer=E(0,0,34,34,'url(#light)',.54)+G(0,0,0,stellate,.74)+G(0,0,0,spark,.5);
 function laurels(s){
   const {t}=s,v=wave(t,.798,1.235,2.224,2.678);
   if(!v)return ['',''];
   let back='',front='';
   const [x,y]=s.rod.head;
   const p=at(t,.797,1.356);
   const gem=(i)=>polar([3,-269],239+11*sin(i*PI/2),-181+i*16.2);
   for(let i=0;i<=6;i++){
     const c=gem(i),f=at(p,i*.098,i*.098+.29);
     if(i<6)back+=L('M'+pt(c)+'L'+pt(lerp(c,gem(i+1),f)),brass,2.8,v*.93);
     const f1=.84+.21*sin(t*5+i);
     back+=G(...c,t*23+i*12,glimmer,f*f1,f*f1,v);
   }
   for(let i=0;i<20;i++){
     const f=(t-.81-i*.031)/1.22;
     if(f<=0||f>=1)continue;
     const p=sin(PI*f),a=i*61.6,b=cos(i*13);
     const q=polar([3,-201-94*f],(173+54*b)*(.85+.26*f),a+42*f);
     back+=G(...q,i*54+43*f,glimmer,(.25+.34*abs(b))*p,(.23+.38*abs(b))*p,v*.87);
   }
   const throat=polar(s.rod.o,-238*s.rod.proj,s.rod.ang);
   back+=flecks((t-.812)/.47,throat[0],-3,10,67,34);
   back+=G(...throat,0,flash(0,-2,t-.814,.4),1,.42);
   front+=G(x,y,16*sin(t*3),E(0,0,71,71,'url(#light)',.36)+G(0,0,0,spark,1.17),1,1,v);
   return [back,front];
 }
 function loss(s){
   const {id,t}=s,giant=id==='fall';
   let back='',front='';
   if(giant){
     const f=at(t,.392,1.084),lit=wave(t,.363,.507,.592,1.119);
     if(lit){
       const pulse=E(0,0,164,121,'url(#mint)',.9)+G(0,0,0,spark,2.02,5.5);
       back+=G(-10,-206,0,pulse,1.65,1.63,lit);
       front+=G(-10,-214,9,pulse,.84,1.23,lit*.75);
       for(let i=0;i<13;i++){
         const r=i*360/13;
         const d=60+138*f;const len=34+44*abs(cos(i*5.2));
         back+=G(-8,-213,r,P('M'+n(d)+' -4l'+n(len)+' 5L'+n(d)+' 4Z',i%2?'#fff1c7':'#d8aeff'),1,.74,lit);
       }
     }
     for(let i=0;i<34;i++){
       const u=(t-.409-.013*i)/(1+.2*abs(sin(11*i)));
       if(u<0||u>=1)continue;
       const x=(i%2?1:-1)*(92+239*abs(sin(i*4.317+.48)))*(1-Math.pow(1-u,2));
       const y=-208-4*(34+166*abs(cos(i*1.83)))*u*(1-u)+209*u*u;
       const shard=i%5?P('M-8 -5L3 -19L9 3L0 22Z',i%2?jewel:brass,1.3,'#fff2cf')+P('M-6 -5L3 -15L0 7Z','#fff3db'):glimmer;
       const q=(.35+.71*abs(cos(i*2.55)))*sin(PI*sqrt(u));
       const bit=G(x,y,321*u+i*63,shard,q*.78,q);
       if(i%4===0)front+=bit;else back+=bit;
     }
     const rest=at(t,.838,1.513),veil=wave(t,.398,.686,1.891,2.33);
     if(veil){
       const x=-9+35*rest,y=-209+190*rest-38*wave(t,.91,1.054,1.11,1.41);
       const a=1.92-.98*rest;
       front+=G(x,y,-173*(1-rest),E(0,0,62,53,'url(#mint)',.6)+clasp,a,a,veil);
       back+=E(25,1,119,13,'url(#shadow)',veil);
     }
   }else{
     back+=flecks((t-.684)/.48,-32,-4,12,109,42);
     front+=flecks((t-.969)/.52,297,-3,10,78,27);
     const loss=wave(t,.957,1.06,1.16,1.78);
     if(loss){
       front+=G(...s.rod.head,0,E(0,0,59,51,'url(#mint)',.66)+spark,loss,loss,loss);
       for(let i=0;i<7;i++){
         const u=(t-.943-i*.057)/.778;
         if(u<=0||u>=1)continue;
         const size=sin(u*PI)*(.3+.2*abs(cos(i)));
         front+=G(...add(s.rod.head,58*sin(i*75)*u,-141*u),u*127,glimmer,size,size,loss);
       }
     }
   }
   return [back,front];
 }
 return {pose,fx:s=>s.id==='victory'?laurels(s):loss(s)};
})();
function endingPose(id,t){return closingMotion.pose(id,t)}
function endingEffects(s){return closingMotion.fx(s)}
