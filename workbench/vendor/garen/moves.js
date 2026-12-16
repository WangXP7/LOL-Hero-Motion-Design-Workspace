// Seconds. Recovery and VFX tails are visual, not attack / R cooldowns.
const timing=window.garenTiming={baseAS:.625,windupFraction:.18,interval:1.6,hit:.288,cast:.435,light:.56,ground:.755,ultRise:.97,ultReady:1.35,attackReady:[.62,.57,.64],cooldowns:[120,100,80]}
const moves=window.moves=[
 ['idle','待机呼吸','基础',2.8],['walk','行走','基础',2.4],
 ['attack','普攻 · 斜劈','战斗',timing.interval],['attack2','普攻 · 横扫','战斗',timing.interval],
 ['attack3','普攻 · 上挑','战斗',timing.interval],['hit','受击','反馈',1.2],['kill','击杀','反馈',timing.interval],
 ['ult','大招 · 德玛西亚正义','战斗',1.6],['victory','胜利','收场',3.2],['death','阵亡','收场',2.2]
].map(([id,name,group,duration])=>({id,name,group,duration}))
const attacks=['attack','attack2','attack3']
const basic=id=>attacks.includes(id)
// Independent unmodified timing benchmarks. The illustration starts with R ready.
window.garenCycle=(seconds,rank=1)=>{
 const duration=timing.cooldowns[rank-1]||120,ms=duration*1000
 const raw=Math.round(seconds*1e6)/1000
 const t=(raw%ms+ms)%ms,period=1600
 const atkEnd=ms-ms%period
 const id=t<period?'ult':(t<atkEnd?attacks[(Math.floor(t/period)-1)%3]:'idle')
 const local=(t>=atkEnd?t-atkEnd:t%period)/1000
 return {duration,id,local,remaining:duration-t/1000}
}
const PI=Math.PI,TAU=2*PI,R=PI/180,{sin,cos,abs,min,max,sqrt,pow}=Math
const cl=(x,a=0,b=1)=>max(a,min(b,x)),sm=x=>(x=cl(x),x*x*(3-2*x)),mix=(a,b,u)=>a+(b-a)*u
const ease=(x,a,b)=>sm((x-a)/(b-a)),bump=(x,a,b,c,d)=>ease(x,a,b)*(1-ease(x,c,d)),pulse=(x,p,width)=>sm(1-abs(x-p)/width)
const fmt=x=>Math.round(x*100)/100
function curve(t,keys) {
 let k=1;while(k<keys.length-1&&keys[k][0]<t)k++
 const a=keys[k-1],b=keys[k],u=cl((t-a[0])/(b[0]-a[0])),pre=keys[max(0,k-2)],next=keys[min(k+1,keys.length-1)]
 return a.slice(1).map((v,j)=>{let i=j+1,edge=(p,q)=>p*q>0?2*p*q/(p+q):0
 let m=edge(v-pre[i],b[i]-v),n=edge(b[i]-v,next[i]-b[i]);return mix(v,b[i],sm(u))+u*(1-u)*((1-u)*m-u*n)})
}
// time, hips X/Y, trunk, chin, upper/lower near arm, blade orientation,
// upper/lower far arm, torso turn, feet apart, cape lift, shout, jump height
const rest=[0,0,0,0,116,101,21,79,67,0,0,0,0,0]
const K=(t,...a)=>[t,...rest.map((v,i)=>a[i]??v)]
// After each recovery, the 1.6 s clock continues in guard.
const guard=(at)=>[K(at),K(.88,-2,-7,-.9,-2,118,103,18,80,65,-.03,0,.13),K(1.27,3,6,1,1,114,99,22.5,77,69,.02,0,.05),K(1.6)]
const tracks={
 attack:[
  K(0),K(.063,-27,23,-10,2,110,25,-19,96,115,-.15,14,.14),
  K(.155,-80,62,-16,8,53,-101,-151,129,178,.12,45,.25),
  K(.202,-64,38,-11,1,7,-121,-134,120,181,.28,68,.44,.4),
  K(.288,105,87,25,10,38,4,23,112,80,.96,86,1.08,1),
  K(.318,110,119,27,14,52,16,27,104,95,.98,88,1.17,1),
  K(.38,88,99,21,11,65,22,25,83,64,.8,73,1,.72),
  K(.5,17,25,6,5,88,54,20,89,64,.21,26,.6,.1),
  ...guard(.62)
 ],
 attack2:[
  K(0),K(.095,-52,30,-5,4,146,104,9,42,14,-.48,27,.1),
  K(.182,-82,90,-11,8,171,141,1,28,-4,-.81,62,.44,.18),
  K(.209,-66,95,-9,9,191,164,-5,25,1,-.81,79,.58,.34),
  K(.288,118,80,19,5,19,-9,-3,100,80,1,92,1.1,1),
  K(.337,127,88,23,7,6,-17,-10,98,68,1,98,1.22,.96),
  K(.398,78,67,14,7,27,9,-7,90,60,.91,75,.98,.52),
  K(.5,11,12,0,1,100,68,17,83,60,.21,21,.47),
  ...guard(.57)
 ],
 attack3:[
  K(0),K(.093,-28,63,5,5,126,105,14,54,16,-.33,21,.22),
  K(.17,-76,137,14,6,149,96,14,25,8,-.62,64,.49,.18),
  K(.211,-65,156,17,2,147,76,13,22,14,-.44,87,.54,.33),
  K(.254,36,88,12,-1,68,31,15,84,98,.54,90,.71,.87),
  K(.288,99,26,3,-11,31,-19,-13,108,122,.98,77,1.13,1,25),
  K(.349,66,-18,-11,-20,6,-62,-67,116,124,.77,54,1.18,.93,64),
  K(.398,56,26,-7,-12,32,-50,-54,106,115,.6,42,1.08,.69,18),
  K(.455,43,68,7,-2,71,-13,-15,98,88,.41,36,.89,.23),
  K(.542,12,26,5,3,106,64,17,83,58,.12,14,.52),
  ...guard(.64)
 ],
 ult:[
  K(0),K(.026,-23,46,-5,7,95,39,28,74,92,.29,21,.23),
  K(.083,-30,7,-11,-9,-25,-63,73,60,48,1,14,.4,.5,144),
  K(.164,-42,-8,-13,-3,-40,-64,83,49,55,1,8,.81,1,163),
  K(.214,-24,-9,-6,1,-36,-59,85,49,76,1,21,1,1,142),
  K(.273,33,34,12,9,17,-41,86,66,104,1,62,1.12,1,53),
  K(.323,88,129,27,15,46,-21,86,88,110,1,87,1.26,1),
  K(.372,82,115,23,14,45,-17,86,83,104,1,82,1.13,.84),
  K(.435,80,110,22,13,47,-12,86,84,104,1,81,1.05,.84),
  K(.684,73,99,21,10,46,-10,86,90,104,1,78,.77,.4),
  K(.82,69,106,22,11,47,-12,86,86,105,.98,75,.91,.36),
  K(.97,62,98,19,9,45,-12,86,83,95,.95,71,.64,.17),
  K(1.085,27,39,9,1,47,-26,76,71,58,.58,44,.38),
  K(1.19,-10,-7,-4,-5,52,-46,27,76,55,.14,17,.24),
  K(1.35,0,4,1,1,111,92,17,80,66,0,0,.15),K(1.47,-2,-3,-1,-2,118,102,22,78,65,0,0,.09),K(1.57),K(1.60)
 ],
 hit:[K(0),K(.09,-96,32,-18,-19,136,76,26,45,23,-.34,24,.48,.55),K(.17,-103,55,-21,-9,141,69,20,39,29,-.48,28,.69,.47),K(.37,-35,67,6,15,133,99,14,85,82,.19,22,.4),K(.72),K(.96,2,-4,1,-1),K(1.2)],
}
function pose(id,t){
 const d=moves.find(m=>m.id===id).duration
 // Compress the first frames after contact, then accelerate into the follow-through.
 if(basic(id)&&t>timing.hit&&t<.397){
   const dt=t-timing.hit, pause=id==='attack3'?.013:.021
   t=timing.hit+(dt<pause?dt*.08:dt-.92*pause*(1-ease(dt,pause,.397-timing.hit)))
 }
 const wave=TAU*t/d
 let stride=0,phase=0,blink=0,air=0,fade=1
 const v=tracks[id]?curve(t,tracks[id]):rest.slice()
 if(id==='idle'){
  const f=sin(wave),b=sin(wave-.58)
  v.splice(0,14,3*b,4*f,1.2*b,2.5*sin(wave-.95),116+2*b,101-2*f,21+2.6*sin(wave-.67),79-2*f,67+2*b,0,0,.13+.10*sin(wave-.79),0,0)
  blink=pulse(t,1.84,.089);air=12*f
 }
 if(id==='walk'){
  phase=wave*2;stride=.94
  const sw=-cos(phase-.055),f=cos(2*phase-.25)
  v.splice(0,14,-10*sw,23+37*f,5-3*sw,2.7*sin(2*phase-.4),109+sw*30,86+sw*29,14-4*f-6*sw,78-46*sw,48-46*sw,-.34*sw,0,.47+.17*sin(phase*2-1.7),0,0)
  blink=pulse(t,d*.76,.071);air=4*f
 }
 if(id==='hit'){blink=bump(t,.02,.085,.15,.30);v[6]-=10*bump(t,0,.1,.28,.57)}
 if(basic(id))air=8*sin(wave*1.63)*bump(t,.38,.65,1.31,1.6)
 if(id==='attack2'&&t>.209&&t<timing.hit){
   const f=sm((t-.209)/(timing.hit-.209))
   // Project the crossing swing toward the camera, skimming the waist.
   v[4]=mix(191,19,f);v[5]=mix(164,-9,f)
 }
 const [x,y,tilt,nod,a,b,blade,c,e,tw,wide,wind,yell,jump]=v
 const u=id==='ult'
 const plunge=u?bump(t,.223,.318,1.015,1.22):0
 const grasp=u?bump(t,.014,.086,1.009,1.16):id==='attack'?bump(t,.054,.14,.368,.502):0
 const s={id,t,plunge,x,y,tilt,nod,a,b,blade,c,e,tw,wide,wind,yell,jump,air,fade,stride,phase,blink,wave,lift:u?bump(t,.022,.09,.212,.317):0,grasp}
 if(id==='victory'||id==='death')return finalePose(id,t,s)
 return s
}
