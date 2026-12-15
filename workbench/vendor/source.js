// Local catalog, per-skill edits and reference analysis. No user file is sent over the network.
const MotionSource=(()=>{
 'use strict';
 const heroes=new Map(YIQI_CATALOG.map(h=>[h.id,h]));
 const common=YIQI_FAVORITES.map(id=>heroes.get(id)), ranked=(window.YIQI_S_TIER||[]).map(id=>heroes.get(id)).filter(Boolean);
 const bySkill=(h,key='R')=>h.skills.find(s=>s.key===key);
 const standardKey='R';
 const unusual=new Set(['udyr','jayce','nidalee','elise','karma']);
 const names={P:'被动',Q:'一技能',W:'二技能',E:'三技能',R:'大招'};
 const roleName=(h,k)=>k==='R'&&unusual.has(h.id)?'R 技能':names[k];
 const norm=str=>str.normalize('NFKC').toLowerCase().replace(/[\s_.·’'／/\\-]/g,'').replaceAll('马尔扎哈','玛尔扎哈');
 const index=new Map(YIQI_CATALOG.map(h=>[h.id,norm([h.name,h.title,h.alias,h.id,...h.skills.map(s=>s.name)].join('|'))]));
 function search(filter='all',q=''){
  const words=q.normalize('NFKC').trim().split(/[\s_·]+/).filter(w=>!(/^[pqwer]$/i.test(w))).map(norm);
  const list=filter==='hot'?common:filter==='s'?ranked:filter==='missing'?YIQI_CATALOG.filter(h=>h.skills.some(s=>!s.file)):YIQI_CATALOG;
  let result=list.filter(h=>words.every(w=>index.get(h.id).includes(w)));
  if(q.trim())result.sort((a,b)=>tier(a)-tier(b));
  function tier(h){
   const n=norm(q);
   return [h.id,h.name,h.alias,h.title].some(s=>norm(s)===n)?0:[h.id,h.name,h.alias,h.title].some(s=>norm(s).startsWith(n))?1:2
  }
  return result
 }
 const color=s=>typeof s==='string'&&/^#[a-f\d]{6}$/i.test(s);
 function refData(raw){
  if(!raw)return null;
  const {start,peak,end,duration,confidence,pulses,motion}=raw;
  if(![start,peak,end,duration,confidence].every(Number.isFinite)||!(0<=start&&start<=peak&&peak<=end&&end<=duration&&duration>0&&duration<=86400)||!color(raw.color))throw Error('工程里的视频分析数据有误');
  return {duration,start,peak,end,color:raw.color,confidence:trim(confidence,0,1),
   pulses:Array.isArray(pulses)?pulses.filter(v=>Number.isFinite(v)&&v>=0&&v<=duration).slice(0,20):[],
   motion:Array.isArray(motion)?motion.slice(0,200).map(v=>Number.isFinite(v)?trim(v,0,100):0):[]}
 }
 const clean=c=>{let {plan,...m}=c;return m};
 function composition(raw){
  const h=heroes.get(raw?.hero?.id),s=h&&raw?.skill?.key&&bySkill(h,raw.skill.key);
  if(!s||s.id!==raw.skill.id||!Object.hasOwn(Styles,raw.style)||!Object.hasOwn(Moves,raw.kind))throw Error('无法识别该工程的英雄、风格或技能');
  const model=makeConfig(h,s,raw.style,refData(raw.ref),{kind:raw.kind});
  if(!color(raw.color)||![raw.length,raw.cast,raw.hit,raw.finish,raw.count,raw.force].every(Number.isFinite)||
   !(raw.cast>0&&raw.cast<=raw.hit&&raw.hit<raw.finish&&raw.finish<raw.length&&raw.length>=1&&raw.length<=20)||
   !Number.isInteger(raw.count)||raw.count<1||raw.count>32||raw.force<.1||raw.force>3)throw Error('工程参数或关键帧超出范围');
  for(const k of ['color','cast','hit','finish','length','count','force'])model[k]=raw[k];
  model.travel=true; // Legacy projects omitted the flag and moved forward by default.
  for(const k of ['fx','sound','hud','flip','travel','customRef','fromRef'])if(typeof raw[k]==='boolean')model[k]=raw[k];
  if(['none','auto','dummy'].includes(raw.target))model.target=raw.target;
  if(Object.hasOwn(Scenes,raw.scene))model.scene=raw.scene;
  if(Object.hasOwn(Frames,raw.action)||raw.action==='portrait')model.action=raw.action;
  if(raw.art){
   const {src,coat,trim:edge,hair,patch,x,y,zoom}=raw.art;
   if(typeof src!=='string'||src.length>18000000||!/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(src)||![coat,edge,hair].every(color)||![x,y,zoom].every(Number.isFinite))throw Error('内嵌立绘格式无效');
   model.art={src,coat,trim:edge,hair,patch:!!patch,x:trim(x,0,1),y:trim(y,0,1),zoom:trim(zoom,1,9)}
  }
  return model
 }
 // Photos and settings are local to a hero. Key choice intentionally never carries across heroes.
 class Book{
  constructor(){
   this.edits=new Map();this.arts=new Map();this.videos=new Map();
   this.view={style:'duck',target:'auto',scene:'snow',fx:true,hud:true,sound:true,flip:false,travel:true};
  }
  remember(c){
   this.edits.set(c.skill.id,clean(c));this.arts.set(c.hero.id,c.art);
   for(const k in this.view)if(c[k]!==undefined)this.view[k]=c[k];
  }
  get(h,key=standardKey,action='skill'){
   const s=bySkill(h,key);
   if(!s)throw Error('此英雄没有该技能位');
   const base=this.edits.get(s.id)||makeConfig(h,s,this.view.style);
   return withPlan({...base,...this.view,art:this.arts.get(h.id)||null,action})
  }
  pair(c){
   const active=withPlan(clean(c));
   const h=heroes.get(c.hero.id);
   const ultimate=withPlan({...clean(c.skill.key===standardKey?c:this.get(h)),...this.view,art:c.art,style:c.style,action:'skill'});
   return {active,ultimate}
  }
  reset(c,kind=null,apply=false,ref=c.ref){
   const h=heroes.get(c.hero.id),s=bySkill(h,c.skill.key);
   const m=makeConfig(h,s,c.style,ref,{kind:kind||s.kind,fromRef:apply});
   return withPlan({...m,...this.view,art:c.art,ref:ref||null,customRef:!!c.customRef,fromRef:apply,action:'skill'})
  }
  src(s){const c=this.edits.get(s.id),f=this.videos.get(s.id);return c?.customRef?(f&&f.ref===c.ref?f.url:''):(s.file||'')}
  setFile(s,entry){
   const prev=this.videos.get(s.id);
   if(prev)URL.revokeObjectURL(prev.url);
   if(entry)this.videos.set(s.id,entry);else this.videos.delete(s.id)
  }
 }
 function makeArt(img){
  const w=img.naturalWidth,h=img.naturalHeight;
  const q=Math.min(1,1440/Math.max(w,h));
  const copy=localCanvas(Math.max(1,Math.round(w*q)),Math.max(1,Math.round(h*q)));
  copy.getContext('2d').drawImage(img,0,0,copy.width,copy.height);
  const source=copy.toDataURL('image/webp',.94);
  const pal=localCanvas(96,96),ctx=pal.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(copy,0,0,96,96);
  const rgba=ctx.getImageData(0,0,96,96).data,groups=new Map();
  for(let i=0;i<rgba.length;i+=4){
   const r=rgba[i],g=rgba[i+1],b=rgba[i+2],hi=Math.max(r,g,b),sat=hi-Math.min(r,g,b);
   if(rgba[i+3]<132||hi<26||(hi>235&&sat<17))continue;
   const key=(r>>5)*64+(g>>5)*8+(b>>5);
   const pixel=i/4,y=Math.floor(pixel/96),x=pixel%96;
   const amt=(1-Math.abs(x-48)/62)*(1+sat/100);
   let obj=groups.get(key);
   if(!obj){obj={count:0,r:0,g:0,b:0,body:0,detail:0,top:0};groups.set(key,obj)}
   obj.count++;obj.r+=r;obj.g+=g;obj.b+=b;
   obj.body+=(y>34&&y<79?1:.25)*amt;obj.detail+=amt*(hi/255)**2*(sat/200+.1);
   obj.top+=amt*(y<33?1:.07)
  }
  const palette=[...groups.values()].map(g=>({...g,rgb:[g.r,g.g,g.b].map(v=>Math.round(v/g.count))}));
  const taken=[];
  function best(k,fallback){
   if(!palette.length)return fallback;
   const score=v=>v[k]*Math.min(1,...taken.map(z=>Math.hypot(...v.rgb.map((el,i)=>el-z[i]))/120));
   const v=palette.sort((a,b)=>score(b)-score(a))[0];
   if(score(v)<.02)return fallback;
   taken.push(v.rgb);return '#'+v.rgb.map(n=>n.toString(16).padStart(2,'0')).join('')
  }
  const coat=best('body','#465474'),edge=best('detail',tint(coat,'#ffc87d',.76)),hair=best('top',tint(coat,'#fff8ef',.79));
  return {src:source,coat,trim:edge,hair,x:.5,y:.28,zoom:2.45,patch:false}
 }
 function awaitEvent(el,type,signal){
  return new Promise((resolve,reject)=>{
   const done=err=>{clearTimeout(timeout);el.removeEventListener(type,good);el.removeEventListener('error',bad);signal?.removeEventListener('abort',abort);err?reject(err):resolve()};
   const good=()=>done(),bad=()=>done(Error('视频无法解码，请尝试 MP4 或 WebM 文件')),abort=()=>done(new DOMException('已取消','AbortError'));
   const timeout=setTimeout(()=>done(Error('读取视频超时，请换用可定位的视频')),15000);
   el.addEventListener(type,good);el.addEventListener('error',bad);signal?.addEventListener('abort',abort,{once:true});if(signal?.aborted)abort()
  })
 }
 // Adaptive seek sampling bounds RAM for long captures. Detect changes instead of assuming every video begins at frame 0.
 async function inspectFile(url,progress,signal){
  const v=document.createElement('video');
  v.muted=true;v.preload='auto';v.playsInline=true;
  const cv=localCanvas(96,60),ctx=cv.getContext('2d',{willReadFrequently:true});
  const diffs=[],buckets=new Float64Array(36);
  let prev,first;
  try{
   const init=awaitEvent(v,'loadeddata',signal);v.src=url;await init;
   if(v.duration===Infinity){const p=awaitEvent(v,'durationchange',signal);v.currentTime=1e9;await p}
   const dur=v.duration;
   if(!Number.isFinite(dur)||dur<.1||dur>86400)throw Error('无法取得有效的视频时长');
   const n=trim(Math.ceil(dur*9),8,180);
   for(let f=0;f<n;f++){
    stopCheck(signal);
    const t=dur*(f+.12)/n;
    if(Math.abs(v.currentTime-t)>.0001||v.seeking){const loaded=awaitEvent(v,'seeked',signal);v.currentTime=t;await loaded}
    ctx.drawImage(v,0,0,96,60);const pixels=ctx.getImageData(4,4,88,52).data;
    if(!prev)prev=first=pixels;
    let energy=0;
    for(let i=0;i<pixels.length;i+=4){
     const r=pixels[i],g=pixels[i+1],b=pixels[i+2],high=Math.max(r,g,b),sat=high-Math.min(r,g,b);
     const delta=Math.max(Math.abs(prev[i]-r),Math.abs(prev[i+1]-g),Math.abs(prev[i+2]-b));
     const dist=Math.max(Math.abs(first[i]-r),Math.abs(first[i+1]-g),Math.abs(first[i+2]-b));
     energy+=Math.max(0,delta-22)*(1+Number(high>179)*.7+Number(sat>94)*.3)+Math.min(100,Math.max(0,dist-60))*.09;
     if(sat>32&&high>105&&dist>48&&delta>14){
      const hue=(high===r?(g-b)/sat:high===g?2+(b-r)/sat:4+(r-g)/sat)+6;
      buckets[Math.round(hue*6)%36]+=(sat-27)*(high-105)*Math.sqrt(delta-14)*(dist-48)
     }
    }
    diffs.push(energy);prev=pixels;progress((f+1)/n)
   }
   const wave=diffs.map((v,i)=>(v+(diffs[i-1]||0)+(diffs[i+1]||0))/3);
   wave[0]=wave[n-1]=0;const max=Math.max(1,...wave);
   if(max<5)throw Error('没有测到动作变化，请选择有动作的视频');
   const peaks=wave.map((e,i)=>e>=max*.32&&Math.max(...wave.slice(Math.max(i-4,0),i+5))===e?i:-1).filter(i=>i>=0);
   const top=peaks[0]??wave.indexOf(max);
   let l=Math.max(0,top-2),r=Math.min(n-1,top+3);
   while(l>0&&top-l<14&&wave[l]>max*.16)l--;
   while(r<n-1&&r-top<30&&wave[r]>max*.16)r++;
   const hist=Array.from(buckets,(a,i)=>a+.55*(buckets[(i+35)%36]+buckets[(i+1)%36]));
   const biggest=Math.max(...hist),hh=hist.indexOf(biggest)/6;
   const col='#'+[5,3,1].map(o=>{const s=(o+hh)%6;return Math.round(255*(1-.77*trim(Math.min(s,4-s),0,1))).toString(16).padStart(2,'0')}).join('');
   const at=f=>round2(f*dur/n);
   return {duration:round2(dur),start:at(l),peak:at(top),end:at(r+1),pulses:peaks.slice(0,12).map(at),color:col,confidence:biggest/Math.max(1,hist.reduce((a,b)=>a+b,0)),motion:wave.map(x=>Math.round(100*x/max))}
  }finally{v.removeAttribute('src');v.load()}
 }
 return {heroes,common,ranked,bySkill,standardKey,roleName,search,Book,composition,makeArt,inspectFile}
})();
