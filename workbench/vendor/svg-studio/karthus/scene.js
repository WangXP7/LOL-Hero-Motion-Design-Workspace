const design={"title": "潮汐钟使", "reference": "卡尔萨斯", "ink": "#102e45", "cloth": "#255970", "light": "#4db8bd", "edge": "#c5f6e7", "skin": "#a9d4cb", "metal": "#e1a75c"};
const {T,R,S,group,vec,length,step,track,ik,bone,smooth,clamp,mix}=Motion;
const bell=design.reference==='卡尔萨斯';
const ready=bell?[.72,.79,.88]:[.61,.66,.74];
const release=bell?[.30,.34,.40]:[.22,.25,.30];
const hit=bell?[.49,.53,.65]:release;
const attackNames=bell?['拨钟','推潮','扬铃']:['反手切','跨步横斩','旋身上挑'];
const make=(id,name,duration,group,marks=[])=>({id,name,duration,group,events:marks.map(([type,time])=>({type,time}))});
const attacks=['attack','attack2','attack3'].map((id,i)=>make(id,attackNames[i],1.25,'普攻',[
 ...(bell?[['release',release[i]]]:[]),['impact',hit[i]],['ready',ready[i]]
]));
const ult=bell?make('ult','潮钟共鸣',4.25,'技能',[['channelStart',.18],['channelEnd',3.18],['impact',3.18],['ready',4.02]])
 :make('ult','双闪折返',3.15,'技能',[['dashStart',.24],['impact',.42],['recastStart',2.15],['impact',2.34],['ready',2.9]]);
const moves=[make('idle','待机呼吸',2.8,'基础'),make('walk','移动',2.4,'基础'),...attacks,
 make('hit','受击',.9,'反馈',[['recoil',.12]]),
 make('kill','击杀反馈',1.25,'反馈',[['impact',hit[0]],['confirm',hit[0]+.1]]),
 ult,make('victory',bell?'收铃谢幕':'扬刃归鞘',2.8,'收场'),
 make('death',bell?'残响消散':'折膝退场',bell?3:2.2,'收场',bell?[['spiritStart',.75],['stop',3]]:[['stop',2.2]])];
moves[9].loop=false;
const anchor={actor:[352,525],target:[700,522],ground:535};
const [fx,fy]=anchor.actor;
const timing={reference:design.reference,assumptions:'所有时长为原创预览编排。事件仅作表现标记。',anchor,attackRelease:release,attackImpact:hit,attackReady:ready};
const rest=[0,0,0, 5,79,-24, -37,63, 0,0];
const key=(a,d)=>track([[0,...rest],...a,[d,...rest]]);
// Fields: root x/y, shoulder tilt, near wrist x/y and weapon angle, far wrist x/y, cloak yaw and head yaw.
const wind=[
 [-41,49,-151,-37,76,-17,-8],
 [-19,31,145,-67,56,-24,12],
 [34,87,77,-48,80,-22,17],
];
const strike=[
 [86,17,-16,-31,61,18,12],
 [90,42,5,-60,49,25,-12],
 [51,-35,-57,-45,70,20,-15],
];
const attackTracks=attacks.map((_,i)=>{
 const [x,y,r,a,b,c,h]=wind[i], [u,v,w,q,k,z,j]=strike[i];
 const target=bell?[[53,24,-42],[87,55,28],[40,-57,33]][i]:[u,v,w];
 return key([[release[i]*.62,-14,8,-10,x,y,r,a,b,c,h],
  [release[i],bell?5:29,bell?-7:4,bell?-4:19,...target,q,k,z,j],
  [release[i]+.09,bell?9:40,bell?-6:8,bell?4:22,...target,q,k,z,j],
  [ready[i],...rest]],1.25);
});
const hitTrack=key([[.12,-28,12,-19,22,62,-58,-53,45,-18,9],[.38,-15,16,-7,11,72,-31,-40,72,8,2]],.9);
const victory=key([[.35,-7,12,-8,38,73,27,-37,46,14,8],[.73,0,-28,6,29,-58,-53,-34,28,-13,-5],
 [1.25,5,-6,0,21,-40,-29,-30,49,8,-3],[2.13,0,2,-2,-1,60,-21,-16,43,0,5]],2.8);
const ultimate=bell?key([
 [.18,0,4,-6,32,43,12,-49,50,-3,4],[.61,0,-12,0,42,-31,-18,-63,12,14,-7],
 [2.94,0,-17,0,56,-46,-18,-71,-1,-12,-8],[3.18,0,7,8,44,54,12,-47,54,22,12],
 [3.54,0,10,4,32,66,-7,-42,61,8,3],[4.02,...rest]],4.25):key([
 [.16,-45,30,-23,-20,69,-124,-49,75,-21,14],[.24,-38,24,-19,-24,48,-101,-30,55,-29,12],
 [.42,256,-18,26,81,15,3,-50,35,35,5],[.59,279,20,29,54,70,46,-51,66,38,12],
 [1.17,246,9,-11,19,66,153,-50,65,-8,-13],[2.08,264,29,24,67,45,125,-26,62,18,-8],
 [2.34,-27,-7,-17,63,-19,-58,-55,45,-32,-12],[2.53,-42,22,-18,35,58,-34,-54,66,-28,8],[2.9,...rest]],3.15);
const death=track([[0,...rest],[.32,-27,18,-16,17,66,-69,-45,57,-24,9],
 [.78,-46,71,-22,37,61,-20,-42,59,-4,26],[1.3,-51,85,-31,46,52,22,-44,71,4,44],[moves[9].duration,-51,85,-31,46,52,22,-44,71,4,44]]);
const poses={hit:hitTrack,ult:ultimate,victory,death};
const componentSlots={cape:[210,115],leg:[400,120],shin:[560,120],boot:[730,125],arm:[110,280],lower:[280,280],torso:[460,300],head:[670,320],hand:[820,290],weapon:[630,525]};
const pieces=Object.fromEntries(Object.entries(componentSlots).map(([id,[x,y]])=>[id,group(part(id),T([-x,-y]))]));
const a=(d,clr=design.edge,w=4)=>'<path d="'+d+'" fill="none" stroke="'+clr+'" stroke-width="'+w+'" stroke-linecap="round"/>';
const circle=(x,y,r,fill,stroke='none',width=0)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>';
const ellipse=(x,y,rx,ry,fill,stroke='none',w=0)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
function limb(upper,lower,root,goal,L1,L2,side){
 const j=ik(root,goal,L1,L2,side);
 return {art:bone(pieces[upper],[0,0],[63,0],root,j.joint)+bone(pieces[lower],[0,0],[63,0],j.joint,j.end),end:j.end};
}
function actor(id,t,options={}){
 const action=moves.find(m=>m.id===id);
 if(!action)throw Error('未知动作 '+id);
 t=Math.max(0,Math.min(action.duration,t));
 const phase=t/action.duration*Math.PI*2;
 const ai=id==='kill'?0:attacks.findIndex(c=>c.id===id);
 const [dx,dy,baseTilt,wx,wy,blade,ax,ay,sw,nod]=(ai>=0?attackTracks[ai](t):poses[id]?.(t))??rest;
 const tilt=baseTilt+(ai>=0?(options.lean??0)*pulse(t,0,ready[ai]):0);
 const walking=id==='walk', breathing=id==='idle'?4*Math.sin(phase):0;
 const shift=[fx+dx,fy], root=[0,(options.concept?-215:-174)+dy+breathing], fit=1;
 const feet=0;
 const limbSide=(near)=>{
  const d=near?1:-1,p=walking?step(t,1.2,near,72*(options.stride??1),bell?17:32):{x:0,lift:0,roll:0,arm:0};
  const hip=[d*27,(options.concept?-145:-108)+dy+breathing];
  const goal=[d*42+p.x-dx*.12,-10-p.lift-feet+dy*.31];
  const leg=limb('leg','shin',hip,goal,options.concept?77:65,options.concept?72:63,d);
  const shoulder=[d*48,-17];
  const wrist=near?[wx+p.arm*26,wy]:[ax+p.arm*26,ay];
  const arm=limb('arm','lower',shoulder,wrist,59,55,near?-1:1);
  const hand=near?group(pieces.weapon,T(arm.end)+R(blade)): '';
  return {leg:leg.art+group(pieces.boot,T(leg.end)+R(p.roll)),arm:arm.art+hand+group(pieces.hand,T(arm.end)+R(near?blade*.16:0)),grip:arm.end};
 };
 const n=limbSide(true),f=limbSide(false);
 let opacity=id==='death'?1-smooth((t-(bell?1.3:.78))/(bell?1.5:1.23)):1;
 const cape=group(pieces.cape,T(root)+R(sw+(id==='idle'?3*Math.sin(phase-.7):0)),.98);
 const chest=group(f.arm+pieces.torso+group(pieces.head,T([0,-54])+R(nod))+n.arm,T(root)+R(tilt));
 const shadow=options.portrait?'':group(ellipse(shift[0],535,112,14,'#273452'),' ',.17*opacity);
 const weaponTip=bell?vec(n.grip,blade-90,130):vec(n.grip,blade,141);
 const θ=tilt*Math.PI/180;
 const tip=[shift[0]+Math.cos(θ)*weaponTip[0]-Math.sin(θ)*weaponTip[1],shift[1]+root[1]+Math.sin(θ)*weaponTip[0]+Math.cos(θ)*weaponTip[1]];
 return {art:shadow+group(cape+group(f.leg,'',.74)+n.leg+chest,T(shift)+S(1,fit),opacity),tip};
}
function pulse(t,start,end){return t<=start||t>=end?0:Math.sin(Math.PI*(t-start)/(end-start));}
function fxLayers(id,t,m,scene,options){
 let back='',front='';
 const [x,y]=options.target??anchor.target;
 const i=id==='kill'?0:attacks.findIndex(c=>c.id===id);
 if(i>=0){
  const dt=t-release[i];
  if(bell&&dt>=0&&t<hit[i]){
   const u=clamp(dt/(hit[i]-release[i])),ox=m.tip[0],oy=m.tip[1];
   const px=mix(ox,x,u),py=mix(oy,y-82,u)-37*Math.sin(u*Math.PI);
   front+=circle(px,py,14,design.light)+circle(px,py,7,design.edge)+group(a('M'+(px-65)+' '+(py+9)+' Q'+(px-18)+' '+(py+29)+' '+px+' '+py,design.light,9),'',.45);
  }else if(!bell&&dt>0&&dt<.18){
   const points=Array.from({length:6},(_,j)=>actor(id,Math.max(release[i]-.104,t-j*.026)).tip).reverse();
   const d='M'+points.map(p=>p.join(' ')).join('L');
   front+=group(a(d,design.light,16)+a(d,design.edge,4),'',1-dt/.18);
  }
  const burst=pulse(t,hit[i]-.001,hit[i]+.18);
  if(burst)front+=flare(bell?x:m.tip[0],bell?y-80:m.tip[1],burst,1);
 }
 if(id==='kill'){
  const v=pulse(t,hit[0]+.10,1.19);
  if(v)front+=group(a('M'+x+' '+y+' l-7 -163 13 0 Z',design.edge,6)+ellipse(x,y,48,10,'none',design.light,3),'',v);
 }
 if(id==='ult'){
  if(bell){
   const w=smooth((t-.18)/.5)*(1-smooth((t-3.18)/.42));
   for(const x1 of [x-124,x,x+128]){
    back+=group(ellipse(x1,y,32+17*Math.sin(t*10+x1),8,'none',design.light,2)+a('M'+x1+' '+(y-110)+'v82',design.edge,3),'',.65*w);
    const z=pulse(t,3.17,3.8);
    if(z){back+=group(a('M'+x1+' '+(y-270)+'v263',design.light,24)+a('M'+x1+' '+(y-270)+'v263',design.edge,5),'',z);front+=flare(x1,y-22,z,1.6);}
   }
   for(let j=0;j<3;j++)back+=group(ellipse(fx,532,65+((t*65+j*47)%160),15+j*8,'none',design.light,3),'',w*.47);
  }else{
   for(const [start,impact,a0,b0] of [[.24,.42,fx-40,x+78],[2.15,2.34,x+58,fx-41]]){
    const z=pulse(t,start,impact+.27);
    if(z){const d='M'+a0+' 420 Q'+(x-77)+' 350 '+b0+' 417';back+=group(a(d,design.light,30)+a(d,design.edge,5),'',z);front+=flare(x-4,407,pulse(t,impact-.003,impact+.19),1.6);}
   }
  }
 }
 if(id==='victory')front+=flare(...m.tip,pulse(t,.72,2.02),1);
 if(id==='death'&&bell)for(let j=0;j<9;j++)front+=group(circle(fx+Math.sin(j*6.3+t*2)*35+j*7,fy-92-((j*13+t*40)%139),2+j%3,design.edge),'',.58*pulse(t,.7,2.85));
 return [back,front];
}
function flare(x,y,z,size){
 if(z<=0)return '';
 const bits=Array.from({length:8},(_,i)=>{
  const b=vec([x,y],i*45+9,(19+i%3*8)*size*z),c=vec([x,y],i*45+9,(40+i%3*9)*size*z);
  return a('M'+b.join(' ')+' L'+c.join(' '),design.edge,3)
 }).join('');
 return group(bits+circle(x,y,10*size*z,design.edge),'',z);
}
function frame(id,t,fxOn=true,options={}){
 const scene=moves.find(m=>m.id===id);
 if(!scene)throw Error('未知动作 '+id);
 const m=actor(id,t,options),[back,front]=fxOn?fxLayers(id,t,m,scene,options):['',''];
 const intensity=options.power??1;
 return art.defs+group(back,'',Math.min(1,intensity))+m.art+group(front,'',Math.min(1,intensity));
}
window.HeroSVG={title:design.title,width:960,height:680,moves,timing,frame};
