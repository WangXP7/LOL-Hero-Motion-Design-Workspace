// All timings are seconds. A motion plan is data, not the picture seen in the video.
const Moves={
 弹:'蓄力飞弹',矢:'拉弓穿射',贯:'蓄力贯穿',扇:'扇形齐射',连:'连续发射',回:'回旋往返',
 落:'高空坠击',流:'陨星连落',线:'聚能光束',引:'持续引导',锁:'牵引束缚',环:'震地扩散',域:'持续领域',爆:'定点爆发',
 涌:'横向浪潮',墙:'升起屏障',旋:'回旋连斩',斩:'横扫挥击',刺:'踏步突刺',劈:'重击下劈',突:'冲刺突击',
 跃:'跃起落击',移:'闪烁移位',护:'护盾防御',疗:'治愈回流',能:'强化蓄能',隐:'潜行隐匿',变:'形态解放',召:'召唤灵体',
 阵:'禁锢法阵',汲:'能量汲取',印:'触发印记',影:'分身穿袭',翼:'展翼 · 二次爆发',握:'压制 · 四次脉冲'
};
const Styles={duck:'鸭子',hero:'金铲铲 / LOL',toon:'拟真卡通'};
const Frames={skill:'技能',idle:'呼吸',walk:'移动',attack:'普攻',hurt:'受击'};
// Each S-tier shot is timed in an authored clock. Editing boundaries retimes the whole choreography.
const Signatures={
 yasuo:['腾空 · 风刃连斩','#66daff',[.68,1.07,2.64,3.86],[1.07,1.34,1.62,1.92,2.43],[],[],1.63,'yone'],
 belveth:['吞噬 · 虚空展翼','#d454ff',[.82,1.78,3.44,4.55],[1.78],[],[1.46],2.14,'fiora'],
 fiora:['四处破绽 · 治疗领域','#ff71b8',[.63,1.15,3.94,5.05],[1.15,1.83,2.53,3.25],[],[3.45,3.94,4.43],1.23,'ambessa'],
 kayle:['圣光护体 · 剑雨','#ffc335',[.66,2.06,3.01,4.02],[2.06],[],[],1.95,'ryze'],
 xinzhao:['新月横扫 · 护卫圈','#ffbb4b',[.76,1.04,3.12,4.15],[1.04],[],[],1.14,'yasuo'],
 yone:['双轨蓄力 · 穿袭聚拢','#ff3358',[1.08,1.39,2.31,3.57],[1.39],[],[],1.43,'yasuo'],
 sona:['金色音浪 · 定身舞步','#ffd047',[.89,1.55,2.91,3.93],[1.55],[.89],[],1.29,'fiora'],
 zaahen:['升空 · 环形震地','#ff4c41',[.88,1.71,2.65,3.88],[1.71],[],[2.06],1.79,'viego'],
 ambessa:['突袭 · 擒抱重摔','#ff853b',[.78,1.97,2.75,3.92],[1.97],[.78],[],1.56,'ryze'],
 ivern:['小菊 · 召唤与三连击','#b4ed56',[.83,2.29,4.49,5.73],[2.29,3.01,3.88],[],[],3.95,'viego'],
 gwen:['引针 · 一三五连射','#46e7ff',[.72,1.22,3.87,4.93],[1.22,2.43,3.66],[.72,1.93,3.16],[],3.49,'zaahen'],
 janna:['击退 · 季风治疗','#47ffda',[.76,.97,3.69,4.76],[],[],[1.05,1.77,2.49,3.21],1.46,'masteryi'],
 twistedfate:['命运之眼 · 卡牌传送','#ffb14d',[.79,2.09,2.94,4.05],[],[],[],1.34,'sona'],
 ryze:['双重法阵 · 空间折跃','#4b8bff',[.74,2.42,3.16,4.28],[],[],[],1.86,''],
 volibear:['天雷 · 跃地强化','#70cfff',[.81,1.64,3.3,4.51],[1.64],[],[],1.78,'ambessa'],
 yuumi:['书页翻飞 · 五轮音波','#ffe376',[.55,1.19,4.33,5.36],[1.19,1.9,2.61,3.32,4.03],[.55,1.26,1.97,2.68,3.39],[],2.42,'belveth'],
 masteryi:['加速 · 强化追击','#ffdc51',[.74,1.66,3.47,4.53],[1.66,2.14,2.61,3.12],[],[],1.68,'yone'],
 viego:['蓄势 · 瞬移坠斩','#2affb0',[.89,1.42,2.55,3.68],[1.42],[],[],1.49,'volibear']
};
function signatureFor(c){return c.skill.key==='R'&&c.kind===c.skill.kind&&Signatures[c.hero.id]||null}
function heroSummary(id){const {skills,kinds,...meta}=YIQI_CATALOG.find(h=>h.id===id);return meta}
function mapPhase(t,from,to){
 let a=0,b=0;
 for(let i=0;i<from.length;i++){if(t<=from[i])return b+(t-a)/Math.max(.0001,from[i]-a)*(to[i]-b);a=from[i];b=to[i]}
 return to.at(-1)
}
const Scenes={snow:'雪桥',void:'星穹',grid:'网格',none:'透明'};
const trim=(v,a,b)=>Math.max(a,Math.min(b,v)),round2=v=>Math.round(v*100)/100;
function tint(a,b,k){
 const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);
 return '#'+[16,8,0].map(s=>Math.round(((A>>s)&255)*(1-k)+((B>>s)&255)*k).toString(16).padStart(2,'0')).join('');
}
function hash(n){let z=13;for(const ch of n)z=(Math.imul(31,z)+ch.charCodeAt(0))>>>0;return z}
const changes={
 'swain-Q':{count:5},'swain-W':{delay:.82},'lucian-R':{count:16,hold:2.27},'missfortune-R':{count:7,hold:1.7},
 'lux-R':{charge:1.08,hold:.44,delay:0},'ashe-R':{delay:.67,charge:.76},'ashe-W':{count:9},
 'malzahar-W':{count:3},'kaisa-Q':{count:6},'ezreal-R':{delay:.61,charge:1.14},
 'jhin-R':{count:4,hold:2.45},'xerath-R':{count:5,hold:2.4},'syndra-R':{count:7},
 'aatrox-Q':{count:3,hold:1.36},'riven-Q':{count:3,hold:1.12},'garen-R':{charge:.88,delay:.46},'garen-E':{count:7,hold:2.1},
 'gwen-R':{count:3,hold:1.23},'ahri-Q':{delay:.48,hold:.58},'ahri-E':{delay:.57},'nautilus-R':{delay:.72},
 'yasuo-R':{count:5,hold:1.1},'zed-R':{count:3,hold:1.02},'aurelionsol-R':{charge:1.1,delay:.94},
 'varus-Q':{charge:1.18},'xinzhao-Q':{count:3,hold:.76},'katarina-R':{count:9,hold:2.16},
 'tristana-W':{delay:.63},'jinx-R':{charge:.82,delay:.56},'kennen-R':{hold:2.05,count:6},'galio-R':{delay:.95}
};
function makeConfig(h,s,style='duck',ref=s.analysis,opts={}){
 const {skills,kinds,...hero}=h;
 const id=s.id, seed=hash(id), k=opts.kind||s.kind, ultimate=s.key==='R';
 const multi='连引域旋汲流影'.includes(k), repeat=k==='回', self='护疗能隐变移'.includes(k);
 const snap='线引汲能护隐疗印变环旋斩劈刺爆'.includes(k);
 const slow='变隐域阵召墙'.includes(k);
 const spacing=ref?trim((ref.peak-ref.start-.4)*.42,-.115,.27):0;
 let charge=(ultimate?.79:.62)+spacing+(seed%7-3)*.026;
 let delay=snap?0:('落墙流跃'.includes(k)?.56:'突影移'.includes(k)?.32:.43)+(seed%7-3)*.015;
 let hold=multi?(ultimate?1.8:1.13):slow?1.41:repeat?.55:k==='线'?.42:k==='护'||k==='疗'||k==='能'?1.25:.35;
 let count=multi?(ultimate?5:3):repeat?2:k==='扇'?5:1;
 if(s.kind===k&&changes[id])({charge=charge,delay=delay,hold=hold,count=count}=changes[id]);
 const refTime=ref?trim(1+(ref.end-ref.start-1.25)*.075+(ref.peak-ref.start-.46)*.12,.86,1.17):1;
 let baseLength=round2(charge+delay+hold+1.13),cast=charge+.22,hit=cast+delay;
 let finish=hit+hold;
 if(k==='翼'){baseLength=5.6;cast=1.14;hit=1.31;finish=4.89;count=4}
 if(k==='握'){baseLength=4;cast=.86;hit=.86;finish=2.86;count=4}
 const exact=['swain-R','malzahar-R'].includes(id)&&['翼','握'].includes(k);
 let length=round2(baseLength*(exact&&!opts.fromRef?1:refTime));
 let color=ref&&ref.confidence>.145?tint(h.fx,ref.color,.53):h.fx;
 if(exact&&!opts.fromRef)color=k==='翼'?'#ff2347':'#d16aff';
 const c={version:1,hero,skill:{id,key:s.key,name:s.name,kind:s.kind},style,seed,kind:k,ref:ref?{...ref}:null,
  length,cast:round2(cast/baseLength*length),hit:round2(hit/baseLength*length),finish:round2(finish/baseLength*length),count,
  color,force:1,fx:true,hud:true,sound:true,flip:false,scene:'snow',target:'auto',action:'skill',art:null,mode:'auto'};
 const spec=signatureFor(c);
 if(spec){
   [c.cast,c.hit,c.finish,c.length]=spec[2];c.color=spec[1];c.count=spec[3].length||1;c.mode='signature';
   if(opts.fromRef&&ref){setLength(c,round2(c.length*refTime));c.color=color}
 }
 return c;
}
function planFor(c){
 const k=c.kind, a=c.action, T=c.length, src=c.hero.id;
 let cast=c.cast,hit=c.hit,finish=c.finish,len=T,hits=[],shots=[],at=.22,heal=[],self='护疗能隐变移'.includes(k);
 const special=c.style==='duck'&&!c.art&&((k==='翼'&&src==='swain')||(k==='握'&&src==='malzahar'));
 const span=Math.max(.01,finish-hit),n=c.count,spec=a==='skill'&&signatureFor(c);
 let signature=null,control=[];
 const pair=Signatures[src]?.[7]||(['swain','malzahar'].includes(src)?'':src==='yasuo'?'yone':'yasuo');
 const spread=(l,r,n)=>Array.from({length:n},(_,i)=>l+(r-l)*(n<2?0:i/(n-1)));
 if(a==='idle'||a==='walk'){len=a==='idle'?6.4:3.2;cast=len*.25;hit=len*.5;finish=len*.75;at=0;self=true}
 else if(a==='hurt'){len=2.4;cast=.4;hit=.85;finish=1.36;hits=[hit];self=true}
 else if(a==='attack'){
  const near=('刃拳甲'.includes(c.hero.role)||src==='belveth')&&!['swain','malzahar'].includes(src);
  len=src==='malzahar'?4.3:6.1;at=.25;cast=.82;shots=src==='malzahar'?[cast,2.7]:[cast,2.65,4.5];hits=shots.map(t=>t+(near?0:.445));hit=hits[0];finish=hits.at(-1)+.35;self=false
 }else if(spec){
   let remap=t=>Math.round(mapPhase(t,spec[2],[cast,hit,finish,len])*1e5)/1e5;
   signature={title:spec[0],clock:spec[2],preview:remap(spec[6])};
   hits=spec[3].map(remap);shots=spec[4].map(remap);heal=spec[5].map(remap);self=src==='ryze';
   if(src==='janna')control=[hit];
   if(src==='ambessa')control=[remap(1.09)];
   if(src==='yasuo')control=[remap(.71)];
 }else if(k==='翼'){
  hits=[.8,1.56,2.32,3.36].map(v=>hit+(v-.8)*span/3.58);
  heal=hits.slice(1).map(v=>v+.16*span/3.58);
  if(special){shots=[hit+.96*span/3.58];hits.splice(2,0,shots[0]+.37*span/3.58)}
 }else if(k==='握'){hits=spread(hit,hit+span*.9375,4)}
 else if(!self){
  if(k==='扇'&&['missfortune-R','gwen-R'].includes(c.skill.id))hits=spread(hit,finish,n);
  else if(k==='回')hits=[hit,finish];
  else if('连引域旋汲流影斩劈刺环'.includes(k))hits=spread(hit,finish,n);
  else hits=[hit];
  if('弹贯矢连扇回涌锁'.includes(k))shots=(k==='回'?[cast]:hits.map(t=>t+cast-hit));
 }else if(k==='疗')heal=[hit];
 const damage=Array.from(hits,(_,i)=>Math.round((a==='attack'?103:(c.skill.key==='R'?430:265)/Math.pow(hits.length,.74))*(.93+((c.seed+i*13)%17)/100)*(i===hits.length-1?1.18:1)));
 const rival=!self&&pair&&!special?heroSummary(pair):null;
 return {len,cast,hit,finish,hits,shots,heal,at,self,special,damage,signature,control,rival};
}
function withPlan(c){return {...c,plan:planFor(c)}}
function setLength(c,len){
 const f=len/c.length;c.cast=round2(c.cast*f);c.hit=round2(c.hit*f);c.finish=round2(c.finish*f);c.length=len;return c;
}
function labelFor(c){return c.hero.name+'_'+c.skill.key+'_'+c.skill.name+'_'+Styles[c.style]+(c.action==='skill'?'':'_'+Frames[c.action])}
function fileLabel(c){return labelFor(c).replace(/[\\/:*?"<>|]/g,'／').replace(/\s+/g,'')}

