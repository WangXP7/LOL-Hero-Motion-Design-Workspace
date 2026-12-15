// Time, chest shift, vertical deflection, lean, rotation, gaze, jaw and brow.
// The orbit of the staff has a track of its own, driving both wrist targets.
const core=[0,0,0,0,-1,0,0],hold=[30,-201,-24,1];
const poses={
 attack:[
 [0,...core],[.135,-3,10,1,-.06,1,.01,.08],[.245,-14,26,4,-.15,6,.02,.38],
 [.39,-35,2,-6,-.35,-1,.03,.72],[.50,-43,-9,-12,-.39,-5,.13,.89],
 [.584,-40,-11,-11,-.3,-4,.13,.95],[.652,-12,-6,-4,.09,-1,.16,1],
 [.704,27,12,5,.54,3,.23,1],[.763,82,45,15,.92,9,.35,1],
 [.813,113,82,24,1,14,.42,1],[.89,116,91,26,1,16,.24,.9],
 [1.054,107,81,22,.92,10,.12,.75],[1.26,89,64,19,.75,5,0,.57],
 [1.512,52,37,10,.41,1,0,.25],[1.847,-6,-6,-2,-.04,-4,0,.06],[2.2,...core]],
 rise:[
 [0,...core],[.163,6,9,2,-.04,2,0,.16],[.42,22,46,7,.17,13,0,.74],
 [.548,24,50,8,.21,15,.02,1],[.675,-4,4,-5,-.04,-9,.73,1],
 [.812,-14,-7,-8,-.17,-19,1,1],[1.048,-10,-5,-5,-.1,-16,.95,1],
 [1.41,-4,0,-2,-.07,-10,.56,.74],[1.78,5,9,3,.08,2,.08,.55],
 [2.18,2,0,1,.01,-2,0,.53],[2.65,1,-4,0,0,-4,.03,.53],
 [3.045,0,1,0,0,-1,.02,.4],[3.39,9,23,5,.04,7,0,.29],[3.746,-2,-5,-1,0,-4,0,.05],[4,...core]],
};
// x, y, azimuth in degrees, projected length.
const rods={
 attack:[[0,...hold],[.147,42,-174,-13,.97],[.25,65,-210,-36,.96],[.34,54,-259,-70,.85],
 [.437,-26,-303,-125,.82],[.526,-86,-317,-156,.936],[.59,-83,-320,-157,.95],
 [.642,-50,-317,-136,.84],[.679,-7,-293,-101,.744],[.716,51,-261,-65,.82],
 [.762,118,-213,-20,.94],[.813,162,-134,19,1],[.873,165,-133,19,1],
 [1.043,158,-135,17,1],[1.284,146,-143,15,1],[1.56,88,-163,3,.94],
 [1.814,22,-210,-30,.97],[2.2,...hold]],
 rise:[[0,...hold],[.18,38,-196,-27,.94],[.421,71,-220,-45,.9],[.57,78,-217,-48,.92],
 [.671,-29,-197,-29,.83],[.829,-92,-173,-6,1],[1.085,-105,-170,1,1],
 [1.352,-79,-166,0,.96],[1.676,-21,-154,-9,.94],[2.091,31,-192,-19,.99],
 [2.49,31,-205,-26,1],[2.91,...hold],[3.38,40,-169,-16,.98],[3.705,24,-207,-26,1],[4,...hold]],
};
// Local keyframe clocks stay independent of the display time for each clip.
const lengths=Object.fromEntries(window.moves.map(m=>[m.id,m.duration]));
const timing={...lengths,rise:4,attack:2.2,sweep:2,lift:2,kill:2.4,giant1:2.4,giant2:2,giant3:2};
function staffPose(o,ang,proj){ return {o,ang,proj,head:polar(o,218*proj,ang)}; }
function rig(mode,t){
 const phase=TAU*t/timing[mode],walking=mode==='walk',r=walking?phase*2:phase;
 const charge=mode==='attack'?wave(t,.24,.581,.832,1.123):0;
 const power=mode==='rise'?wave(t,.55,.89,3.06,3.67):0;
 const burst=mode==='rise'?wave(t,.57,.8,.94,1.54):0;
 let [x,y,tilt,twist,look,jaw,grit]=poses[mode]?sample(poses[mode],t):core;
 let [gx,gy,a,proj]=rods[mode]?sample(rods[mode],t):hold;
 let back=[-49,0,0],front=[59,-9,-1],hip=[x*.45,-163+y*.54];
 let ear=2.2*sin(r-.7),tag=5*sin(r-.75),blink=0,drag=7+6*sin(r),wind=0,tail=4*sin(r);
 let offL=-66,offR=65,tassel=7*sin(r-1);
 if(mode==='idle'){
  const breath=sin(phase-.63)+.145*sin(2*phase+.38);
  x=1.9*sin(phase-1.2);y=-5.65*breath;
  hip=[x*.46,-163-1.2*breath];
  tilt=1.16*sin(r+.38);look=-1.5-2.3*sin(r-.98);
  jaw=.018+.018*sin(r-1.28);
  blink=wave(t,1.724,1.799,1.84,1.937);
  ear-=8*wave(t,.34,.451,.499,.68);
  gx+=2.9*sin(r-.9);gy-=4.9*sin(r-.95);a+=1.4*cos(r-.24);
  tassel=4*sin(r-.83)+3*sin(2*r);
 }else if(walking){
  function step(near){
   let u=(r/TAU+.04+(near?0:.5))%1;
   if(u>.999999)u=0;
   const k=sat((u-.563)/.437),x0=78+(near?-10:13);
   const heel=wave(u,.462,.598,.653,.881);
   const x=u<=.563?x0-156*u/.563:x0-156+156*smooth(k)-17*sin(2*PI*k);
   const theta=heel*31-14*wave(u,.75,.883,.942,1);
   return [x,(near?0:-9)-sin(PI*k)*36-heel*15,theta];
  }
  back=step(true);front=step(false);
  const swing=sin(r-1.09),bob=8.4*sin(2*r+.26);
  x=15+6*swing;y=3+bob;twist=.18*swing;tilt=5+2.4*swing;
  hip=[6*swing,-163+bob*.89];
  look=1.5+1.82*sin(2*r-.37);jaw=.031+.027*cos(r*2);
  gx=37+24*swing;gy=-184+8.1*sin(2*r-.47)-9.9*swing;
  a=-17+6*sin(r-.3)+1.7*sin(2*r+.76);
  proj=.94+.04*sin(r-.5);ear=5*sin(r*2-1.05);
  tag=17*cos(r-.18);drag=46+13*sin(r*2-1.5);tassel=27+16*sin(2*r-.37);
  blink=wave(t,1.017,1.085,1.113,1.19);
 }else{
  const [prevX,prevY]=sample(poses[mode],t-.087),settle=1-at(t,timing[mode]-.22,timing[mode]),dx=(x-prevX)*settle,dy=(y-prevY)*settle;
  const prevA=sample(rods[mode],t-.09)[2];
  tassel+=max(-102,min(111,-(a-prevA)*.96*settle+dx*.44));
  drag+=min(65,max(-22,dx*.83+dy*.16))+power*26;
  wind=tilt*.22;
  tag+=max(-25,min(35,dx*.66-tilt*1.1));
  ear-=min(12,max(-7,dx*.32-dy*.11))+4*grit;
  if(mode==='attack'){
   const rush=wave(t,.527,.802,1.285,1.823);
   const foot=wave(t,.24,.531,.59,.782),land=wave(t,1.221,1.477,1.532,1.833);
   front=[59+84*rush,-9-51*foot-18*land,-1-18*foot+10*land];
   back=[-49+8*rush,-13*rush,24*rush];
   offL+=14*wave(t,.21,.39,.738,.934);
   offR-=21*wave(t,.24,.39,.75,.92);
   blink=.17*wave(t,.37,.47,.55,.62);
  }else{
   back[0]-=12*power;front[0]+=14*power;
   blink=max(wave(t,.27,.45,.545,.68),wave(t,3.18,3.31,3.36,3.53));
   ear-=7*burst;tag+=13*sin(6*r)*burst;
   offL+=49*wave(t,.57,.795,1.295,1.907);
  }
 }
 const rod=staffPose([gx,gy],a,proj);
 const left=polar(rod.o,offL*proj,a);
 const gripR=polar(rod.o,offR*proj,a);
 const extend=mode==='rise'?wave(t,.56,.827,1.311,1.906):0;
 const right=lerp(gripR,[196,-242-60*burst],extend);
 const chest=[x,-282+y],head=[x+9+tilt*1.24+2*twist,-386+y+look*.43];
 const behind=mode==='attack'&&t>.287&&t<.752;
 return {mode,id:mode,t,phase,hip,front,back,chest,head,blink,jaw,grit,tag,tail,look,twist,tilt,furLag:4*sin(r-.7)+7*grit,ear,drag,wind,wave:r,power,burst,charge,rod,left,right,open:extend,handTurn:-30-16*burst+9*extend,tassel,behind};
}
