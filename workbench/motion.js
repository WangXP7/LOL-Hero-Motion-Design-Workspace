// A revision stores its own art, reference measurements and timing. No dependency on the active tab.
const Studio=(()=>{
const hero=id=>MotionSource.heroes.get(id),bio=id=>BIO[+hero(id).num],R=id=>MotionSource.bySkill(hero(id));
const slot=s=>MotionSource.bySkill(hero(s.id),s.slot||'R');
const skillName=s=>slot(s).key==='R'?'大招 R':slot(s).key==='P'?'被动 P':'技能 '+slot(s).key;
const native=id=>id==='swain'?'crow':id==='nasus'?'dog':id==='garen'?'garen':CAST[id]?.svgStudio?id:'';
const kinds=['呼吸','移动','普攻 Ⅰ','普攻 Ⅱ','普攻 Ⅲ','受伤','击杀','大招 R','胜利','死亡'];
const ids=['idle','walk','attack','thrust','lift','hit','kill','ult','victory','death'];
const rounded=x=>Math.round(x*10000)/10000;
const param={rate:['整体速度',.6,1.6,.05,'×'],beat:['普攻出手',.14,.65,.001,'s'],stride:['移动步幅',.65,1.25,.05,'×'],lean:['出手前倾',-12,15,1,'°'],ult:['技能时长',1,15,.01,'s'],burst:['技能发力点',.12,.85,.01,''],power:['表现强度',.6,1.45,.05,'×'],size:['角色取景',.65,1.15,.01,'×']};
const key=(id,style)=>native(id)&&style==='tiwi'?native(id):'';
function defaults(id,style='toon',ref=R(id).analysis,code='R'){
 const h=hero(id),nativeRole=key(id,style),role=code==='R'&&nativeRole,cfg=makeConfig(h,slot({id,slot:code}),'toon',ref);
 const range=bio(id).reach>=300;
 const svg=CAST[nativeRole]?.svgStudio&&CAST[nativeRole];
 if(svg){
  const ult=svg.moves[7],impact=ult.events.find(e=>e.type==='impact').time;
  return {rate:1,beat:svg.timing.attackRelease[0],stride:1,lean:0,ult:role?ult.duration:cfg.length,burst:role?rounded(impact/ult.duration):trim(round2(cfg.hit/cfg.length),.12,.85),power:1,size:1};
 }
 if(nativeRole==='garen'){
  const {hit,ground}=CAST.garen.timing,ult=CAST.garen.moves[7].duration;
  return {rate:1,beat:hit,stride:1,lean:0,ult:role?ult:cfg.length,burst:role?rounded(ground/ult):trim(round2(cfg.hit/cfg.length),.12,.85),power:1,size:1};
 }
 return {rate:1,beat:nativeRole==='crow'?.224:nativeRole==='dog'?.316:range?.25:.31,stride:1,lean:0,ult:role?6:cfg.length,burst:role?.5:trim(round2(cfg.hit/cfg.length),.12,.85),power:1,size:1};
}
function checked(params){const out={};for(const [k,[label,lo,hi]] of Object.entries(param)){
 const v=params?.[k];if(!Number.isFinite(v)||v<lo||v>hi)throw Error(label+'超出范围');out[k]=rounded(v)
}return out}
function input(id,style=native(id)?'tiwi':'toon',code='R'){
 const skill=slot({id,slot:code});if(!skill)throw Error('未知技能位');
 return {id,style,slot:code,art:null,ref:skill.analysis,source:(skill.analysis?'本地 · ':'无预置片 · ')+skill.name,notes:'',params:defaults(id,style,skill.analysis,code),fx:true,flip:false};
}
function compose(s,act='skill'){
 const h=hero(s.id),cfg=makeConfig(h,slot(s),s.style==='tiwi'?'toon':s.style,s.ref);
 cfg.hero={...cfg.hero};
 if(s.style==='toon'&&!s.art){
  const tags=bio(s.id).tags;
  if(tags.includes('Tank'))cfg.hero.coat=tint(cfg.hero.coat,'#303747',.13);
  if(tags.includes('Mage'))cfg.hero.fx=tint(cfg.hero.fx,'#fff1c1',.09);
 }
 return withPlan({...cfg,scene:'none',hud:false,fx:s.fx,travel:false,art:s.art,flip:false,target:'none',action:act,force:s.params.power,close:bio(s.id).reach<300,stride:s.params.stride})
}
function tiwi(role,opt){
 // The isolated SVG stages build trusted strings without attaching IDs to the workbench DOM.
 const defs={innerHTML:'',insertAdjacentHTML(k,v){this.innerHTML+=v}},layer={innerHTML:''};
 const ctx={clearSky:true,lean:opt.lean,stride:opt.stride},doc={getElementById:()=>({querySelector:q=>q==='defs'?defs:layer})};
 if(CAST[role].svgStudio){
  TiWi[role](ctx);
  const {frame,width,height}=ctx.HeroSVG;
  return {ctx,svg:(id,t,on)=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'" viewBox="0 0 '+width+' '+height+'">'+frame(id,t,on,opt)+'</svg>'};
 }
 if(role==='garen'){
  TiWi.garen(ctx);
  return {ctx,svg:(id,t,on)=>'<svg xmlns="http://www.w3.org/2000/svg" width="960" height="680" viewBox="0 0 960 680">'+ctx.garenFrame(id,t,on)+'</svg>'};
 }
 TiWi[role](ctx,doc);
 function svg(id,t,on){ctx.paintCrow(t,on,id);return '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="680" viewBox="0 0 960 680" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs.innerHTML+'</defs>'+layer.innerHTML+'</svg>'}
 return {ctx,svg}
}
function timeline(s,stage){
 const role=key(s.id,s.style),p=s.params,config=compose(s),near=config.close;
 const ref=role?CAST[role].moves:null,base=config.plan,skill=slot(s),svg=CAST[role]?.svgStudio&&CAST[role];
 const raw=[6.4,3.2,1.6,1.6,1.6,2.4,1.6,base.len,3.2,2.2];
 const label=['待机呼吸','循环移动',near?'侧身横挥':'横挥发射',near?'踏步前刺':'前探推掌',near?'蓄力上挑':'抬手上挑','后仰受击','击杀光束',skill.name,'跃起庆祝','跪倒消散'];
 return ids.map((v,i)=>{
  const id=i===7&&skill.key!=='R'?'skill_'+skill.key:(role==='garen'||svg)?ref[i].id:role==='dog'&&i===3?'sweep':v,m=ref?.find(a=>a.id===id),attack=[2,3,4,6].includes(i),ult=i===7;
  const duration=m?.duration||raw[i],len=(ult?p.ult:duration)/p.rate;
  const garen=role==='garen'?CAST.garen.timing:null;
  const release=svg&&attack?svg.timing.attackRelease[i===6?0:i-2]:null;
  const impact=svg&&ult&&m?m.events.find(e=>e.type==='impact').time:null;
  const authored=release??impact??(attack?(garen?.hit??m?.event?.at??.56):ult?(garen&&m?garen.ground:role&&m?3:base.hit):duration/2);
  const nativeBurst=impact??(garen&&m?garen.ground:null);
  const burst=nativeBurst!==null&&p.burst===rounded(nativeBurst/duration)?nativeBurst/duration:p.burst;
  const attackTime=release===null?p.beat:trim(release+p.beat-svg.timing.attackRelease[0],.04,duration-.06);
  const keyTime=(attack?attackTime:ult?burst*p.ult:duration/2)/p.rate;
  const scale=(time,mark,total,to,end)=>time<=mark?time*to/mark:to+(end-to)*(time-mark)/(total-mark);
  const remap=t=>scale(t,authored,duration,keyTime,len),clock=t=>scale(trim(t,0,len),keyTime,len,authored,duration);
  const events=[];function put(type,t){if(t>=0&&t<=duration)events.push({type,at:rounded(remap(t))})}
  if(svg&&m){for(const event of m.events)put(event.type,event.time)}
  else if(attack){
   const ranged=role?role==='crow':!near;
   put(ranged?'projectileRelease':'contact',authored);
   if(garen&&i!==6)put('recover',garen.attackReady[i-2]);
   if(i===6){
    if(garen)put('killBeam',.31);
    else if(role==='crow'){const a=stage||tiwi(role,p);a.ctx.paintCrow(.5,true,'kill');put('killBeam',a.ctx.stamp)}
    else put('killBeam',authored+(ranged?.38:.04));
   }else if(!role&&ranged)put('impact',authored+.38);
  }else if(ult){if(garen&&m){
   put('castComplete',garen.cast);put('targetLight',garen.light);put('judgementImpact',garen.ground);put('recover',garen.ultReady)
  }else if(role&&m){put('morph',0);put('sustain',1.6);put('recast',3);put('land',4.6)}else{
   put('cast',base.cast);for(const [k,type] of [['shots','projectileRelease'],['hits','impact'],['heal','heal'],['control','control']])for(const t of base[k])put(type,t);put('recover',base.finish)
  }}else if(i===5)put('hit',role?.28:.85);else if(i===9)put('stop',duration);
  events.sort((a,b)=>a.at-b.at);
  return {index:i+1,id,name:m?.name||label[i],category:i===7?skillName(s):kinds[i],seconds:len,frames:Math.round(len*30),loop:i!==9,events,clock}
 })
}
// Arm, elbow and shoulder targets are solved separately for each take before IK.
const smooth01=x=>{x=trim(x,0,1);return x*x*(3-2*x)};
function direction(s,i){
 const o=s.params,blend=(a,b,w)=>a.map((v,j)=>v+(b[j]-v)*w);
 return (p,t)=>{
  const w=(a,b)=>smooth01((t-a)/(b-a));
  if([2,3,4,6].includes(i)){
   const take=i===6?0:i-2,pre=w(0,.26)*(1-w(.32,.56)),stroke=w(.31,.56)*(1-w(.64,1.03)),flex=pre+stroke;
   const A=[[-82,0,-145],[21,77,35],[60,120,52]][take],B=[[140,26,13],[152,-3,0],[104,-97,-51]][take];
   p.near=blend(blend(p.near,A,pre),B,stroke);p.far=blend(p.far,[[-40,52,90],[14,95,45],[63,12,20]][take],stroke);
   p.head+=pre*6-stroke*(take===2?15:5);p.bend+=o.lean*stroke+[-4,7,-10][take]*stroke;
   p.lower+=pre*(take===2?18:4)-stroke*(take===2?14:0);p.flow-=12*flex;p.drive+=stroke*.2;
   if(s.fx&&take===2)p.flying=stroke*.05;
  }else if(i===8){
   const gather=w(.05,.41)*(1-w(.4,.57)),air=w(.42,.67)*(1-w(.72,1.09)),hold=w(.42,.76)*(1-w(2.34,3.15));
   p.lower+=24*gather+17*w(.96,1.1)*(1-w(1.1,1.37));p.y-=air*69*o.power;p.flying=air;p.head-=12*hold;p.bend-=11*hold;p.flow-=23*air;
   p.near=blend(p.near,[89,-112,-66],hold);p.far=blend(p.far,[-102,-62,-132],hold);p.shout+=.6*hold;
  }else if(i===9){
   const kneel=w(.19,.83),fall=w(.67,1.41);p.blink=kneel;p.lower+=kneel*50;p.head+=19*kneel;p.bend+=33*fall;p.rot+=13*fall;p.x-=67*fall;p.y+=3*fall;
   p.near=blend(p.near,[84,68,-7-p.rot-p.bend],kneel);p.far=blend(p.far,[65,82,-9-p.rot-p.bend],kneel);p.flow+=16*fall;p.alphaBody*=1-w(1.26,2.05);
  }
 }
}
function extra(c,s,i,t){
 if(!s.fx)return;const r=s.params.power,h=hero(s.id);c.save();c.scale(c.canvas.width/1280,c.canvas.width/1280);c.globalCompositeOperation='lighter';
 if(i===6){const age=t-(bio(s.id).reach<300?.6:.94);if(age>0&&age<.68){
  const z=Math.sin(Math.PI*age/.68);c.globalAlpha=z;c.translate(972,545);c.scale(r*(.46+.54*z),smooth01(age/.14));
  const g=c.createLinearGradient(-84,0,84,0);for(const [pos,clr]of [[0,h.fx+'00'],[.4,h.fx+'a0'],[.5,'#fffbe2'],[.6,h.fx+'a0'],[1,h.fx+'00']])g.addColorStop(pos,clr);
  c.fillStyle=g;c.fillRect(-84,-499,168,503);c.fillStyle='#fff7c5';c.beginPath();c.moveTo(-3,0);c.lineTo(-13,-295);c.lineTo(0,-521);c.lineTo(13,-287);c.lineTo(3,0);c.fill()
 }}
 if(i===8||i===9){let death=i===9;const u=(t-(death?1.08:.55))/(death?1.1:2.43);if(u>0&&u<1){
  for(let j=0;j<(death?150:47);j++){const age=(u-(j%9)*.024)/.79;if(age<0||age>=1)continue;
   const a=j*2.399,z=Math.sin(age*Math.PI);c.globalAlpha=z;c.fillStyle=j%2?h.fx:'#ffd779';
   const x=640+Math.sin(a)*((death?67:184)+age*136)*r+age*(death?-116:0),y=death?526-(j%31)*5-age*210:327-167*z+Math.cos(a)*137;
   c.save();c.translate(x,y);c.rotate(a+age*5);const d=(2+j%4)*z;c.fillRect(-d,-d,d*2,d*2);c.restore()
  }
 }}c.restore()
}
function scene(s){
 const role=key(s.id,s.style),stage=role?tiwi(role,s.params):null,clips=timeline(s,stage);
 const w=role?960:1280,h=role?680:720,view=localCanvas(w,h),g=view.getContext('2d');
 const engines=new Map();let patch;
 const overlay=stage&&slot(s).key!=='R'?localCanvas(1280,720):null;
 const edgeMask=localCanvas(w,h),mask=edgeMask.getContext('2d');
 for(const [x,y] of [[w,0],[0,h]]){const alpha=mask.createLinearGradient(0,0,x,y);for(const k of [0,.012,.055,.945,.988,1])alpha.addColorStop(k,k>=.055&&k<=.945?'#000':'#0000');mask.fillStyle=alpha;mask.fillRect(0,0,w,h);mask.globalCompositeOperation='destination-in'}
 const prepare=async()=>{if(s.art&&(s.art.patch||s.art.costume))patch=await artist({art:{...s.art,patch:true}})};
 function rig(i){if(!engines.has(i)){
  const act=['idle','walk','attack','attack','attack','hurt','attack','skill','idle','idle'][i],cfg=compose(s,act);
  if(act==='attack'){
   const at=.56,hit=at+(cfg.close?0:.38);
   cfg.plan={...cfg.plan,len:1.6,cast:at,hit,finish:hit+.25,shots:[at],hits:[hit],damage:[100]};cfg.take=i===6?0:i-2
  }
  cfg.direct=direction(s,i);cfg.camera=i===7&&cfg.kind==='跃'?.78:1;
  engines.set(i,yiqiEngine(overlay||view,cfg,patch))
 }return engines.get(i)}
 async function frame(canvas,i,time){
  const clip=clips[i],t=clip.clock(time),ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  let picture=view;
  if(stage){
   const hybrid=i===7&&overlay;
   let take=clip.id,at=t;
   if(hybrid){const skill=slot(s),hit=rig(i).plan.cast;take=({Q:'attack',W:role==='garen'||CAST[role].svgStudio?'attack2':role==='crow'?'thrust':'sweep',E:role==='garen'||CAST[role].svgStudio?'attack3':'lift',P:'idle'})[skill.key];const source=CAST[role].moves.find(m=>m.id===take);at=take==='idle'?t%source.duration:mapPhase(t,[hit,rig(i).plan.len],[source.event?.at??source.events?.find(e=>e.type==='release'||e.type==='impact')?.time??CAST[role].timing.hit,source.duration]);}
   const svg=stage.svg(take,at,s.fx&&!hybrid);if(/NaN|Infinity/.test(svg))throw Error('矢量关节位置无效');
   const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await img.decode();picture=img;
   if(hybrid&&s.fx){rig(i).render(t,{layer:'effects'});g.clearRect(0,0,w,h);g.drawImage(img,0,0);g.drawImage(overlay,0,52,w,h-52);picture=view}
  }else{rig(i).render(t,{layer:'combined'});extra(g,s,i,t)}
  if(s.fx&&i===7){if(picture!==view){g.clearRect(0,0,w,h);g.drawImage(picture,0,0);picture=view}g.save();g.globalCompositeOperation='destination-in';g.drawImage(edgeMask,0,0);g.restore()}
  ctx.save();const k=Math.min(canvas.width/w,canvas.height/h)*s.params.size;
  ctx.translate(canvas.width/2,canvas.height*.78);ctx.scale(s.flip?-k:k,k);
  if(stage&&s.params.power!==1)ctx.filter='saturate('+s.params.power+')';
  ctx.drawImage(picture,-w/2,-h*.78,w,h);ctx.restore();return canvas
 }
 return {frame,clips,w,h,prepare,stage}
}
function bounds(cv,threshold=17){
 const w=cv.width,h=cv.height,rgba=cv.getContext('2d').getImageData(0,0,w,h).data;
 let x0=w,x1=-1,y0=h,y1=-1,n=0;for(let i=3;i<rgba.length;i+=4){if(rgba[i]<threshold)continue;
  const j=i>>2,x=j%w,y=Math.floor(j/w);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);n++}
 return {x0,x1,y0,y1,n,coverage:n/(w*h),pad:Math.min(x0,y0,w-x1-1,h-y1-1)}
}
async function portrait(s,w=1024){
 const cv=localCanvas(w,w),ctx=cv.getContext('2d');
 if(s.art){const pic=new Image();pic.src=s.art.src;await pic.decode();const k=Math.min(w/pic.width,w/pic.height);ctx.drawImage(pic,(w-k*pic.width)/2,(w-k*pic.height)/2,pic.width*k,pic.height*k);return cv}
 if(key(s.id,s.style)){
  const e=scene({...s,params:defaults(s.id,s.style),flip:false,fx:false}),raw=localCanvas(960,680);await e.frame(raw,0,.28);const b=bounds(raw),rw=b.x1-b.x0+1,rh=b.y1-b.y0+1,k=w*.9/Math.max(rw,rh);
  ctx.drawImage(raw,b.x0,b.y0,rw,rh,(w-rw*k)/2,(w-rh*k)/2,rw*k,rh*k)
 }else{const cfg=compose({...s,flip:false},'idle');yiqiEngine(cv,cfg).portrait()}
 return cv
}
function validate(v){
 if(!hero(v?.id)||!['toon','duck','hero','tiwi'].includes(v.style)||v.style==='tiwi'&&!native(v.id))throw Error('工程的英雄或造型无效');
 if(!slot(v)||v.slot!=null&&!['P','Q','W','E','R'].includes(v.slot))throw Error('工程技能位无效');
 const params=checked(v.params);let art=null;
 if(v.art){if(v.style==='tiwi')throw Error('自定义立绘需要通用骨架');const c=compose({...v,params});art=MotionSource.composition(c).art;
  const value=(k,base,lo,hi)=>Number.isFinite(v.art[k])?trim(v.art[k],lo,hi):base;
  Object.assign(art,{costume:!!v.art.costume,bodyX:value('bodyX',.5,0,1),bodyY:value('bodyY',.55,0,1),bodyZoom:value('bodyZoom',4.5,1,12)})}
 const r=v.ref;
 if(!(r===null&&!slot(v).analysis)&&(!r||![r.peak,r.start,r.end,r.duration,r.confidence].every(Number.isFinite)||r.start<0||r.start>r.peak||r.peak>r.end||r.end>r.duration||r.duration>86400||r.duration<=0||!/^#[0-9a-f]{6}$/i.test(r.color)))throw Error('视频分析数据无效');
 const ref=r?{}:null;if(r)for(const k of ['start','peak','end','duration','confidence','color'])ref[k]=r[k];
 return {id:v.id,slot:slot(v).key,style:v.style,art,ref,source:String(v.source||'本地').slice(0,130),notes:String(v.notes||'').slice(0,800),params,fx:v.fx!==false,flip:!!v.flip}
}
return {input,slot,skillName,defaults,hero,bio,R,native,key,scene,timeline,portrait,kinds,checked,param,bounds,validate,rounded}
})();
