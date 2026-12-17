'use strict';
const $=id=>document.getElementById(id),q=(sel,root=document)=>[...root.querySelectorAll(sel)],make=(tag,txt='',cls='')=>{const a=document.createElement(tag);a.textContent=txt;a.className=cls;return a};
const say=(id,v)=>$(id).textContent=v,show=(id,on)=>$(id).hidden=!on,copy=structuredClone;
const S=Studio,D=Delivery,seen=new Map(),selected=new Set(),videos=new Map(),cache=new Map();
let mode='local',step=1,filter='all',multi=false,item,model,choice=0,compare=-1,engine,other,active=7,play=true,auto=false,time=0,clock=0,token=0,drawn='',busy=false,cancel,settings={},toaster,db,writeChain=Promise.resolve(),visible=[],suggestions=[];
const publicSite=location.protocol==='https:'||location.protocol==='http:'&&location.hostname!=='127.0.0.1';
const cloud=location.protocol==='http:'&&location.hostname==='127.0.0.1';
const titles={toon:'拟真卡通 Q 版',hero:'金铲铲 / LOL 风格',duck:'鸭子',tiwi:'TiWi 定稿',custom:'自定立绘'};
const typeOf=s=>s.art?'custom':s.style;
function notify(msg,bad=false){clearTimeout(toaster);say('toast',msg);$('toast').classList.toggle('bad',bad);show('toast',true);toaster=setTimeout(()=>show('toast',false),bad?7800:3200)}
function fail(e){const text=e?.name==='AbortError'?'已取消，已完成的作品仍然保留。':e.message||String(e);if($('dlg').open&&$('err'))say('err',text);else notify(text,true)}
const safe=f=>(...a)=>Promise.resolve().then(()=>f(...a)).catch(fail);
function bind(id,f){$(id).onclick=safe(f)}
function dialog(title,html,large=false){$('dlg').classList.toggle('large',large);say('dlgTitle',title);$('body').innerHTML=html+'<p id="err" class="error"></p>';if(!$('dlg').open)$('dlg').showModal()}
function closeDlg(){$('dlg').close()}
$('close').onclick=closeDlg;$('dlg').onclose=()=>{if(!$('dlg').open)$('body').replaceChildren()};
async function task(label,work){if(busy)return;busy=true;cancel=new AbortController();const signal=cancel.signal;
 if($('dlg').open)closeDlg();const bar=$('working').querySelector('progress');const progress=(v,msg)=>{bar.value=trim(v,0,1);say('progress',msg)};
 say('task',label);progress(0,'准备中…');$('working').showModal();$('working').oncancel=ev=>{ev.preventDefault();cancel.abort()};$('cancel').onclick=()=>cancel.abort();
 try{return await work(signal,progress)}finally{$('working').close();busy=false;clock=0}
}
function openDB(){return new Promise((ok,no)=>{const r=indexedDB.open('yiqi.atelier.1',1);r.onupgradeneeded=()=>r.result.createObjectStore('projects',{keyPath:'id'});r.onsuccess=()=>{db=r.result;ok()};r.onerror=()=>no(r.error)})}
function persist(doc=item){
 const snap=copy(doc);seen.set(snap.id,doc);
 writeChain=writeChain.then(()=>new Promise((ok,no)=>{if(!db)return no(Error('离线存储未启用'));const tx=db.transaction('projects','readwrite');tx.objectStore('projects').put(snap);tx.oncomplete=ok;tx.onerror=tx.onabort=()=>no(tx.error||Error('本地存储不可用'))})).catch(()=>notify('本机保存失败，请导出工程，避免刷新丢失。',true));return writeChain
}
function newDoc(id){return {id,draft:S.input(id),art:null,versions:[],made:false,tracks:{},poses:{}}}
const trackKey=s=>S.slot(s).key+'-'+(s.style==='tiwi'?'tiwi':'rig');
function stash(doc){const d=doc.draft;(doc.tracks??={})[S.slot(d).key]={ref:d.ref,source:d.source};(doc.poses??={})[trackKey(d)]=copy(d.params)}
function switchDraft(doc,style,code,art=null){stash(doc);const old=doc.draft,d=S.input(doc.id,style,code);Object.assign(d,doc.tracks[code]||{},{art:art?copy(art):null,notes:old.notes,fx:old.fx,flip:old.flip});
 const carried=doc.poses[trackKey(d)];if(carried)d.params=copy(carried);else if((style==='tiwi')===(old.style==='tiwi'))d.params={...old.params,ult:d.params.ult,burst:d.params.burst};
 if(!carried&&d.ref&&/^(上传|在线) · /.test(d.source))useTiming(d.params,d.ref);doc.draft=d
}
const curr=()=>step===3?item.versions[choice].design:item.draft;
function pageMode(){document.body.dataset.step=step;q('#steps button').forEach(b=>b.classList.toggle('on',+b.dataset.step===step));show('styleSection',step===1);show('transport',step!==1);for(let j=0;j<3;j++)show(['one','two','three'][j],step===j+1);$('side').scrollTop=0;$('video').pause();if(step!==2){$('video').onerror=null;$('video').removeAttribute('src');$('video').load()}}
const pinned=['swain','nasus','malzahar','yasuo','ahri','ashe','gwen','lux','garen','akali','karthus','janna'];
function initList(){
 const pending=[];let rendering=false;
 const obs=new IntersectionObserver(entries=>{for(let a of entries)if(a.isIntersecting){obs.unobserve(a.target);pending.push(a.target)}if(!rendering)next()},{root:$('list'),rootMargin:'100px'});
 async function next(){rendering=true;while(pending.length){const canvas=pending.shift();if(!canvas.isConnected)continue;let id=canvas.dataset.face;
  try{if(!cache.has(id))cache.set(id,await S.portrait(S.input(id),108));const g=canvas.getContext('2d');g.drawImage(cache.get(id),0,0,96,96)}catch(e){console.error(id,e)}
  if(pending.length%4===0)await delayFrame()
 }rendering=false}
 return function list(){obs.disconnect();$('list').replaceChildren();const query=$('search').value.trim();visible=MotionSource.search(filter==='hot'?'hot':'all',query).filter(h=>filter!=='made'||seen.get(h.id)?.made);
  if(!query&&filter!=='hot'){const rank=h=>pinned.includes(h.id)?pinned.indexOf(h.id):99;visible.sort((a,b)=>rank(a)-rank(b))}
  for(const h of visible){const row=make('div','','person'+(item?.id===h.id?' current':''));row.dataset.hero=h.id;
   if(multi){const box=make('input');box.type='checkbox';box.checked=selected.has(h.id);box.setAttribute('aria-label','选择'+h.name);box.onchange=()=>{if(box.checked)selected.add(h.id);else selected.delete(h.id);batchInfo()};row.append(box)}
   const b=make('button'),cv=localCanvas(96,96);cv.className='avatar';cv.dataset.face=h.id;cv.style.backgroundColor=tint('#faf8f2',h.coat,.11);
   const text=make('span');text.append(make('b',h.name),make('small',h.title));b.append(cv,text);b.title=h.alias;b.onclick=safe(()=>select(h.id));row.append(b);$('list').append(row);obs.observe(cv)
  }
  if(!visible.length)$('list').append(make('p','没有匹配的英雄'));batchInfo()
 }
}
const list=initList();
function batchInfo(){show('selection',multi);show('batch',multi);say('batch','批量生成 · '+selected.size+' 人');$('batch').disabled=!selected.size;say('totals',visible.length+' 名英雄  ·  '+[...seen.values()].filter(x=>x.made).length+' 名已制作');say('multi',multi?'完成选择':'批量选择')}
$('search').oninput=()=>{list();$('list').scrollTop=0};$('search').onkeydown=safe(e=>{if(e.key==='Enter'&&visible.length)return select(visible[0].id)});
q('#filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.group;q('#filters button').forEach(x=>x.classList.toggle('on',b===x));list()});
bind('multi',()=>{multi=!multi;list()});bind('checkAll',()=>{visible.forEach(h=>selected.add(h.id));list()});bind('clear',()=>{selected.clear();list()});
async function select(id){item=seen.get(id)||newDoc(id);if(S.slot(item.draft).key!=='R')switchDraft(item,item.draft.style,'R',item.draft.art);choice=item.versions.length-1;compare=-1;active=7;auto=false;say('auto','连播');$('feedback').value='';q('.person').forEach(row=>row.classList.toggle('current',row.dataset.hero===id));await goto(1)}
async function goto(n){
 if(n===3&&!item.versions.length)return generate('初次生成');
 step=n;pageMode();const s=curr(),h=S.hero(item.id),info=S.bio(h.id),r=S.slot(s);model=s;const mark=++token;
 say('eyebrow',info.sid+'  /  '+String(+h.num).padStart(3,'0'));$('title').replaceChildren(document.createTextNode(h.name),make('small',h.title));$('stage').style.setProperty('--tint',s.art?.coat||h.coat);
 say('identity',h.alias.split(' ')[0].slice(0,10));say('role',info.reach<300?'近战':'远程');say('story',info.bio);$('swatches').replaceChildren();
 for(const color of [s.art?.coat||h.coat,s.art?.trim||h.fx,s.art?.hair||h.hair]){const b=make('i');b.title=color;b.style.background=color;$('swatches').append(b)}$('swatches').append(make('small','Data Dragon '+info.version));
 say('stageTag',step===1?'01    /    立绘预览':step===2?'02    /    动作预览':'03    /    版本对照');show('compareFig',false);say('versionA','');say('versionB','');say('plate','');
 if(n===1){engine=other=null;await showPortrait(s,mark);return}
 if(n===2){$('skill').replaceChildren();for(const a of h.skills)$('skill').add(new Option(a.key+'  ·  '+a.name+(a.file?'':'（可上传）'),a.key));setReference();$('notes').value=s.notes;controls()}
 if(n===3)historyView();await redraw(true);if(n===3&&step===3&&s===curr())localReview()
}
for(const b of q('#steps button'))b.onclick=safe(()=>goto(+b.dataset.step));
$('paper').onchange=()=>$('stage').dataset.paper=$('paper').value;
bind('source',()=>{const h=S.hero(item.id),b=S.bio(item.id);dialog('公开资料 · '+h.name,'<p id="publicBio"></p><div id="abilityList"></div><p id="attribution"></p><a target="_blank" rel="noreferrer" id="riotLink">查看 Riot 英雄数据 ↗</a><a target="_blank" rel="noreferrer" id="rito">官方英雄介绍 ↗</a>');say('publicBio',b.bio);for(const skill of h.skills)$('abilityList').append(make('p',skill.key+'　'+skill.name));say('attribution','Riot Games · Data Dragon '+b.version+' · '+b.tags.join(' / ')+' · 射程 '+b.reach);$('riotLink').href='https://ddragon.leagueoflegends.com/cdn/'+b.version+'/data/zh_CN/champion/'+b.sid+'.json';$('rito').href='https://www.leagueoflegends.com/zh-tw/champions/'+h.id+'/'});
async function showPortrait(s,mark){
 const type=typeOf(s),kinds=[...(S.native(s.id)?['tiwi']:[]),'toon','hero','duck',...(item.art?['custom']:[])];
 const width=1000,cv=$('mainView');cv.width=cv.height=width;say('plate','PNG   /   1536²');say('styleStatus',s.art?'取色与贴图 · 通用骨架':type==='tiwi'?CAST[S.native(s.id)].title+' · 分层矢量':'分层骨架 · 预设配色');
 const panel=$('styles');panel.replaceChildren();show('crop',!!s.art);if(s.art)await cropControls();if(mark!==token)return;
 for(const val of kinds){const b=make('button','',val===type?'on':''),small=localCanvas(220,220);b.dataset.style=val;b.append(small,make('span',titles[val]));panel.append(b);
  b.onclick=safe(async()=>{if(val===type)return;switchDraft(item,val==='custom'?'toon':val,S.slot(s).key,val==='custom'?item.art:null);persist();await goto(1)});
  const test={...s,style:val==='custom'?'toon':val,art:val==='custom'?item.art:null};const art=await S.portrait(test,val===type?width:220);if(mark!==token)return;
  small.getContext('2d').drawImage(art,0,0,220,220);if(type===val)cv.getContext('2d').drawImage(art,0,0)
 }
}
async function cropControls(){const art=item.draft.art,im=await artist({art:{...art,patch:true}});if(item.draft.art!==art)return;
 const render=()=>{const g=$('cropFace').getContext('2d'),k=130*art.zoom/Math.min(im.width,im.height);g.clearRect(0,0,130,130);g.drawImage(im,65-art.x*im.width*k,65-art.y*im.height*k,im.width*k,im.height*k);show('cropTools',art.patch);show('bodyTools',art.costume);const b=$('cropBody').getContext('2d'),z=117*art.bodyZoom/Math.min(im.width,im.height);b.clearRect(0,0,117,98);b.drawImage(im,58.5-art.bodyX*im.width*z,49-art.bodyY*im.height*z,im.width*z,im.height*z)};
 for(const k of ['patch','x','y','zoom','costume','bodyX','bodyY','bodyZoom']){const box=$(k),prop=box.type==='checkbox'?'checked':'value';box[prop]=art[k];box.oninput=()=>{art[k]=prop==='checked'?box.checked:+box.value;render()};box.onchange=()=>{item.art=copy(art);persist()}}
 render()
}
async function readArt(src){const im=new Image();im.src=src;await im.decode();if(!im.width||!im.height||im.width*im.height>48000000)throw Error('图片尺寸过大');const a=MotionSource.makeArt(im),test=localCanvas(160,160),g=test.getContext('2d');g.drawImage(im,0,0,160,160);const bounds=S.bounds(test,90);if(!bounds.n)throw Error('图片没有可见主体，请检查透明通道');
 const bodyHeight=Math.max(1,bounds.y1-bounds.y0+1),center=(bounds.x0+bounds.x1+1)/320,ratio=Math.min(im.width,im.height)/im.height;
 return {...a,patch:true,bodyX:center,bodyY:(bounds.y0+bodyHeight*.55)/160,bodyZoom:trim(4.4*ratio*160/bodyHeight,1,12),costume:true,x:center,y:(bounds.y0+bodyHeight*.234)/160,zoom:trim(2.76*ratio*160/bodyHeight,1,9)}}
function attach(doc,art){doc.art=art;doc.made=true;switchDraft(doc,'toon',S.slot(doc.draft).key,art)}
function loadFile(input,run){$(input).onchange=safe(async()=>{const file=$(input).files[0];$(input).value='';if(file)await run(file)})}
bind('upload',()=>$('imageFile').click());loadFile('imageFile',async f=>{if(!/image\/(png|webp|jpeg)/.test(f.type)||f.size>20000000)throw Error('请选择 20 MB 内的 PNG、WebP 或 JPEG');const doc=item,url=URL.createObjectURL(f);try{const a=await readArt(url);attach(doc,a);persist(doc);batchInfo();if(item===doc)await goto(1)}finally{URL.revokeObjectURL(url)}});
bind('toMotion',()=>{item.made=true;persist();batchInfo();return goto(2)});
for(const b of q('#makeMode button'))b.onclick=()=>{mode=b.dataset.mode;q('#makeMode button').forEach(x=>x.classList.toggle('on',x===b));show('localInfo',mode==='local');show('cloudInfo',mode==='cloud');say('paint',mode==='local'?'生成当前立绘':'用 ChatGPT 生成立绘')};
function control(k,p,host,changed){const [title,lo,hi,st,unit]=S.param[k],row=make('label','','param'),a=make('input'),b=make('input');row.append(make('span',title+unit),a,b);host.append(row);a.type='range';b.type='number';b.dataset.param=k;
 for(const el of [a,b]){el.min=lo;el.max=hi;el.step=st;el.value=p[k];el.setAttribute('aria-label',title)}
 const set=el=>{const v=el.valueAsNumber;p[k]=Number.isFinite(v)?S.rounded(trim(v,lo,hi)):p[k];b.value=a.value=p[k];changed()};a.oninput=()=>set(a);b.onchange=()=>set(b);b.onkeydown=e=>{if(e.key==='Enter')b.blur()}
}
function controls(){const host=$('params');host.replaceChildren();const d=item.draft;for(let k of Object.keys(S.param))control(k,d.params,host,safe(async()=>{persist();if(k==='beat'||k==='lean')active=2;if(k==='stride')active=1;if(['ult','burst'].includes(k))active=7;await redraw(false)}))}
function configure(e,cv){cv.width=e.w;cv.height=e.h}
async function redraw(rewind){
 const serial=++token,s=curr(),e=S.scene(s),b=step===3&&compare>=0?S.scene(item.versions[compare].design):null;
 engine=null;other=null;await e.prepare();if(b)await b.prepare();if(serial!==token)return;
 model=s;engine=e;other=b;configure(engine,$('mainView'));show('compareFig',!!b);if(b)configure(b,$('altView'));
 say('versionA',step===3?'V'+(choice+1):'');say('versionB',b?'V'+(compare+1):'');$('fx').checked=s.fx;$('flip').checked=s.flip;$('fx').disabled=$('flip').disabled=step===3;
 $('clips').replaceChildren();e.clips.forEach((c,i)=>{const btn=make('button',c.category);btn.dataset.clip=c.id;btn.title=c.name;btn.append(make('small',c.seconds.toFixed(2)+' s'));btn.onclick=()=>{auto=false;choose(i)};$('clips').append(btn)});choose(active,rewind)
}
const cueNames={release:'放出',impact:'命中',ready:'回到戒备',confirm:'击杀反馈',dashStart:'首段突进',recastStart:'二段突进',channelStart:'开始引导',channelEnd:'引导完成',spiritStart:'残响开始',recoil:'受击后退',stop:'结束',contact:'命中',recover:'回到戒备',killBeam:'击杀光束',castComplete:'施法完成',targetLight:'目标亮光',judgementImpact:'圣剑落地'};
function choose(i,rewind=true){
 active=i;const c=engine.clips[i];if(rewind){time=0;play=true}else time=Math.min(time,c.seconds);
 clock=0;drawn='';$('scrub').max=c.seconds;say('plate',c.name+'   /   '+c.frames+' F');q('#clips button').forEach((b,j)=>b.classList.toggle('on',j===i));$('markers').replaceChildren();
 for(const a of c.events){const m=make('i');m.title=a.type+' '+a.at+'s';m.style.left=a.at/c.seconds*100+'%';$('markers').append(m)}
 const cues=$('eventCues');cues.replaceChildren();
 const role=S.key(model.id,model.style);
 if(role==='garen'||CAST[role]?.svgStudio)for(const {type,at} of c.events){
  const name=cueNames[type];if(!name)continue;
  if(!model.fx&&['killBeam','targetLight','judgementImpact'].includes(type))continue;
  const button=make('button',name+' '+at.toFixed(3)+' s');
  button.onclick=()=>seek(at);cues.append(button)
 }
 cues.hidden=!cues.childElementCount;
 say('auto',auto?'停止连播':'连播');$('auto').classList.toggle('on',auto);updateTime()
}
function updateTime(){if(!engine)return;$('scrub').value=time;say('time',time.toFixed(2)+' / '+engine.clips[active].seconds.toFixed(2));say('start',play?'Ⅱ':'▶')}
function seek(t){if(!engine)return;time=trim(t,0,engine.clips[active].seconds);play=false;auto=false;updateTime();say('auto','连播');$('auto').classList.remove('on')}
bind('start',()=>{if(!engine)return;if(time>=engine.clips[active].seconds)time=0;play=!play;clock=0;updateTime()});bind('back',()=>seek(time-1/30));bind('forward',()=>seek(time+1/30));$('scrub').oninput=ev=>seek(+ev.target.value);
bind('auto',()=>{if(!engine)return;auto=!auto;if(auto)choose(0);else seek(time)});
for(let key of ['fx','flip'])$(key).onchange=safe(()=>{if(step!==2)return;item.draft[key]=$(key).checked;persist();return redraw(false)});
window.addEventListener('keydown',ev=>{if(!engine||$('dlg').open||busy||ev.target.matches('input,textarea,select,button'))return;const k={Space:'start',ArrowLeft:'back',ArrowRight:'forward'}[ev.code];if(k){ev.preventDefault();$(k).click()}});
async function tick(now){
 try{if(step!==1&&engine&&!busy){const e=engine,c=e.clips[active];
  if(play&&clock){time+=Math.min(.1,(now-clock)/1000)*+$('speed').value;
   if(time>=c.seconds){if(auto&&active<9)choose(active+1);else if(c.loop)time%=c.seconds;else seek(c.seconds)}}
  const stamp=[token,active,Math.floor(time*60)].join('/');if(drawn!==stamp){drawn=stamp;updateTime();const alt=other,i=active,t=time;
   await Promise.all([e.frame($('mainView'),i,t),alt?.frame($('altView'),i,alt.clips[i].seconds*t/e.clips[i].seconds)])}
 }}catch(err){play=false;fail(err)}clock=now;requestAnimationFrame(tick)
}
requestAnimationFrame(tick);
$('videoRate').onchange=()=>$('video').playbackRate=+$('videoRate').value;
function setReference(){const d=item.draft,v=$('video'),r=d.ref,skill=S.slot(d),rec=videos.get(skill.id),upload=rec?.ref===JSON.stringify([r?.duration,r?.start,r?.peak,r?.end,d.source])?rec:null;
 $('skill').value=skill.key;say('slotLabel',S.skillName(d));$('original').href=skill.source;show('original',!!skill.source);$('fitVideo').disabled=!r;
 const local=skill.file,online=skill.source;
 const url=upload?.url||(publicSite?online:local||online);
 v.onerror=null;
 v.onloadedmetadata=()=>$('videoRate').onchange();
 if(url){
  v.onerror=()=>{
   if(step!==2||item.draft!==d)return;
   if(!upload&&url===local&&online&&v.getAttribute('src')===local){
    v.src=online;say('refName','线上预置 · '+skill.name);return
   }
   say('refName','原片无法读取，可上传视频或查看线上原片')
  };
  v.src=url;
 }else{v.removeAttribute('src');v.load()}
 const customized=/^(上传|在线) · /.test(d.source);
 const title=upload||customized?d.source:url===online&&url?'线上预置 · '+skill.name:d.source;
 const resumed=!upload&&customized?(url?' · 已保留分析值，当前播放预置片':' · 已保留分析值，可重新上传原片'):'';
 show('video',!!url);show('videoRate',!!url);
 say('refName',title+resumed+(skill.key!=='R'&&d.style==='tiwi'?' · 复用定稿姿势，叠加技能特效':''));
 say('peak',r?'变化峰值 '+r.peak.toFixed(2)+' / '+r.duration.toFixed(2)+' s':'可上传视频或使用预设节奏')}
$('skill').onchange=safe(async()=>{switchDraft(item,item.draft.style,$('skill').value,item.draft.art);active=7;auto=false;setReference();controls();persist();await redraw(true)});
function useTiming(p,ref){if(!ref)return;const ratio=trim((ref.peak-ref.start)/Math.max(.1,ref.end-ref.start),.18,.78);p.ult=round2(trim(ref.end-ref.start+1.15,1,15));p.burst=round2(ratio)}
bind('fitVideo',async()=>{useTiming(item.draft.params,item.draft.ref);controls();persist();active=7;await redraw(true);notify('已按视频变化区间更新技能时长和发力点，可手动修正。')});
function release(id){const v=videos.get(id);if(v)URL.revokeObjectURL(v.url);videos.delete(id)}
async function analyze(get,name){await task('在本机分析参考视频',async(signal,progress)=>{const id=S.slot(item.draft).id,blob=await get(signal);if(blob.size>250000000)throw Error('请使用 250 MB 以内的参考视频');const url=URL.createObjectURL(blob);let keep=false;try{const ref=await MotionSource.inspectFile(url,v=>progress(v,'抽帧分析 '+Math.round(v*100)+'%'),signal);stopCheck(signal);release(id);videos.set(id,{url,ref:JSON.stringify([ref.duration,ref.start,ref.peak,ref.end,name])});keep=true;item.draft.ref=ref;item.draft.source=name;setReference();await $('fitVideo').onclick();persist()}finally{if(!keep)URL.revokeObjectURL(url)}})}
bind('fileVideo',()=>$('videoFile').click());loadFile('videoFile',f=>analyze(()=>f,'上传 · '+f.name));
bind('netVideo',()=>{dialog('在线技能视频','<p>输入允许跨域读取的 HTTPS 视频直链。仅在本机分析，网页播放器请先下载原片再导入。</p><input type="url" placeholder="https://…/skill.mp4" id="url"><button class="primary" id="fetchVideo">读取并应用节奏</button>');$('url').value=S.slot(item.draft).source;bind('fetchVideo',async()=>{const url=new URL($('url').value.trim());if(url.protocol!=='https:'||url.username||url.password)throw Error('请输入 HTTPS 直链');await analyze(async signal=>{try{const res=await fetch(url,{signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok||+res.headers.get('content-length')>250000000)throw Error();return await res.blob()}catch(e){stopCheck(signal);throw Error('网站不支持直接读取、片源超过 250 MB 或网络不可用，请改用本地视频。')}},'在线 · '+url.hostname)})});
bind('resetVideo',async()=>{const d=item.draft,skill=S.slot(d),base=S.input(d.id,d.style,skill.key);release(skill.id);d.ref=base.ref;d.source=base.source;const {ult,burst}=base.params;Object.assign(d.params,{ult,burst});setReference();controls();persist();await redraw(true)});
bind('reset',()=>{const d=item.draft;d.params=S.defaults(d.id,d.style,d.ref,S.slot(d).key);controls();persist();return redraw(true)});$('notes').oninput=()=>item.draft.notes=$('notes').value;$('notes').onchange=()=>persist();
bind('model3d',()=>{const d=item.draft,url='https://modelviewer.lol/embed?id='+(Number(S.hero(d.id).num)*1000)+'&group=lol&lang=zh-CN&dark=true';dialog('3D 参照 · '+S.hero(d.id).name,'<iframe title="Khada 3D 查看器" referrerpolicy="no-referrer" allowfullscreen></iframe><div class="row between"><p>在模型中查看侧面与攻击动作，记录 1 倍速出手时间和步幅。</p><a id="external3d" target="_blank" rel="noreferrer">独立打开 ↗</a></div><div id="observe"></div><textarea id="memo" maxlength="800" placeholder="例如抬肘时前倾、落脚收稳"></textarea><button class="primary" id="copy3d">应用观察值和笔记</button>',true);
 const p=copy(d.params);$('external3d').href=url;$('body').querySelector('iframe').src=url;$('memo').value=d.notes;for(const k of ['beat','stride','lean','ult','burst'])control(k,p,$('observe'),()=>{});bind('copy3d',()=>{d.params=p;d.notes=$('memo').value;$('notes').value=d.notes;closeDlg();persist();controls();active=2;return redraw(true)})});
function historyView(){
 for(const k of ['history','against']){const select=$(k);select.replaceChildren();if(k==='against')select.add(new Option('不对比',-1));for(let i=item.versions.length-1;i>=0;i--){const v=item.versions[i];if(k==='against'&&i===choice)continue;select.add(new Option('V'+(i+1)+'  ·  '+titles[typeOf(v.design)]+'  ·  '+S.slot(v.design).key+'  ·  '+v.date,i))}select.value=k==='history'?choice:compare}
 const rev=item.versions[choice];say('historyText',rev.comment);say('reviewResult','');suggestions=[];$('advice').replaceChildren();$('apply').disabled=true
}
$('history').onchange=safe(async()=>{choice=+$('history').value;compare=-1;await goto(3)});$('against').onchange=safe(()=>{compare=+$('against').value;return redraw(true)});
bind('newEdit',()=>{stash(item);item.draft=copy(curr());if(item.draft.art)item.art=copy(item.draft.art);persist();return goto(2)});
function saveRev(doc,s,comment,stats){stash(doc);doc.versions.push({design:copy(s),comment,stats,date:new Date().toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'})});doc.made=true;doc.draft=copy(s);return persist(doc)}
async function inspect(s){const e=S.scene(s);await e.prepare();const report=await D.sheet(s,e);if(report.metrics.some(m=>!m.visible))throw Error('关键帧出现空画面，请检查立绘与时间。');return report}
async function generate(comment,s=item.draft){const doc=item,prev=choice;const design=S.validate(s);
 await task('生成 8 类 · 10 段动作',async(signal,progress)=>{progress(.15,'计算骨架、关键帧与事件');const report=await inspect(design);stopCheck(signal);progress(.85,'核对动作清单和版本参数');await saveRev(doc,design,comment,report.metrics);choice=doc.versions.length-1;compare=prev;batchInfo();$('feedback').value='';await goto(3)});
}
bind('build',()=>generate(item.versions.length?'手工调整 · '+(item.draft.notes||'按当前参数重做'):'初次生成 · '+item.draft.source));
function showIdeas(list){
 const s=curr();$('feedback').dataset.reviewed=$('feedback').value;suggestions=[];$('advice').replaceChildren();const keys=new Set();
 for(const r of list){if(!r||!Object.hasOwn(S.param,r.key)||!Number.isFinite(r.value)||typeof r.why!=='string'||keys.has(r.key))continue;
  const k=r.key,[title,lo,hi,,unit]=S.param[k],value=S.rounded(r.value);if(value<lo||value>hi||Math.abs(value-s.params[k])<.0001)continue;
  const why=r.why.slice(0,260);keys.add(k);suggestions.push({key:k,value,why});const label=make('label','','proposal'),cb=make('input');cb.type='checkbox';cb.checked=r.checked??true;cb.dataset.idea=k;
  label.append(cb,make('b',title),make('em',s.params[k]+unit+' → '+value+unit),make('p',why));$('advice').append(label)
 }
 $('apply').disabled=!suggestions.length;if(!suggestions.length)$('advice').append(make('p','未收到有效改动，请补充具体目标或返回编排手调。'))
}
function localReview(){const s=curr(),p=s.params,v=item.versions[choice],metrics=v.stats,base=S.defaults(s.id,s.style,s.ref,S.slot(s).key),clip=metrics.find(a=>a.margin<=1),ideal={...base};useTiming(ideal,s.ref);const raw=$('feedback').value;
 const ideas=[],add=(key,value,why,checked=true)=>{const [,lo,hi]=S.param[key];ideas.push({key,value:S.rounded(trim(value,lo,hi)),why,checked})};
 if(raw.trim()){
  const rules=[['beat',/普攻|出手|攻击/],['stride',/步幅|步子/],['lean',/前倾/],['burst',/发力点/],['ult',/大招时长|技能时长|大招|持续/],['power',/强度|力度/],['rate',/速度|加速|减速/],['size',/取景|角色大小|缩放/]];
  for(const seg of raw.split(/[，。；,\n]/)){
   const k=rules.find(([k,re])=>re.test(seg))?.[0];if(!k)continue;const m=seg.match(/(-?\d+(?:\.\d+)?)\s*(%|％|毫秒|ms)?/);const value=m?+m[1]:k==='beat'?.03:k==='lean'?3:k==='ult'?.35:.1;
   const neg=/提前|减少|缩小|缩短|降低|减速|减慢|减弱|弱一点/.test(seg),absolute=/改为|设为|调到|改成|设置为/.test(seg),percent=['%','％'].includes(m?.[2]);
   const v=percent?value/100*(absolute?1:p[k]):['ms','毫秒'].includes(m?.[2])?value/1000:value;
   if(!m&&!neg&&!/加强|增加|加速|推迟|放大|增强/.test(seg))continue;
   add(k,absolute?v:p[k]+(neg?-v:v),'按你的意见调整「'+seg.trim()+'」。')
  }
 }
 if(clip)add('size',p.size-.08,clip.name+'在 '+clip.at+' 秒触边，建议缩小取景并复查。');
 if(Math.abs(p.beat-base.beat)>.02)add('beat',base.beat,'当前出手偏离'+(s.style==='tiwi'?'交接定稿':'近远程预设')+'，建议先恢复基准复查。',!raw.trim());
 if(s.ref&&Math.abs(ideal.burst-p.burst)>.07)add('burst',ideal.burst,'视频变化峰值在 '+s.ref.peak+' 秒，试将技能发力点对齐动作区间的 '+Math.round(ideal.burst*100)+'%。',!raw.trim()&&s.style!=='tiwi');
 add('rate',p.rate>=1.4?1:round2(p.rate+.05),'当前三段普攻的出手点为 '+(p.beat/p.rate).toFixed(3)+' 秒。可试快一档，对照收势是否更利落。',!raw.trim()&&!clip);
 add('stride',p.stride>1?1:round2(p.stride+.08),'增减步幅后观察脚掌接地，优先保留平稳的重心。',false);
 if(raw.trim()&&!ideas.some(x=>x.why.startsWith('按你的意见')))say('reviewResult','未识别具体数值。可写“普攻提前 0.04 秒”或使用 ChatGPT 审片。');else say('reviewResult','已检查 10 张关键帧 · '+(clip?'有触边风险':'主体可见')+' · 候选改动均可取消');showIdeas(ideas)
}
bind('localReview',localReview);bind('apply',async()=>{if($('feedback').value!==$('feedback').dataset.reviewed){localReview();$('feedback').dataset.reviewed=$('feedback').value;notify('已解析意见，请核对勾选项后再生成。');return}
 const chosen=suggestions.filter(r=>q('#advice input:checked').some(n=>n.dataset.idea===r.key));if(!chosen.length)throw Error('请勾选要应用的建议');const s=copy(curr());const changes=chosen.map(r=>S.param[r.key][0]+' '+s.params[r.key]+' → '+r.value);for(const a of chosen)s.params[a.key]=a.value;
 await generate('基于 V'+(choice+1)+' · '+changes.join('，')+'。'+$('feedback').value,s)});
async function sequence(s,i){const e=S.scene(s);await e.prepare();const c=e.clips[i],cv=localCanvas(1260,460),g=cv.getContext('2d'),tile=localCanvas(e.w/2,e.h/2),event=c.events.find(x=>x.type==='killBeam')||c.events[0];
 const focus=i===7?s.params.burst*c.seconds:event&&event.type!=='stop'?event.at:c.seconds*.45;
 const times=[0,.12,.32,.6,.83,.98].map(r=>c.seconds*r).concat([.78*focus,focus,Math.min(c.seconds,focus+.09/s.params.rate),Math.min(c.seconds,focus+.28/s.params.rate)]).sort((a,b)=>a-b);
 for(const [j,t]of times.entries()){await e.frame(tile,i,t);const x=(j%5)*252,y=Math.floor(j/5)*230;g.fillStyle=t===focus?'#cdece0':j%2?'#eeeae3':'#f9f6f0';g.fillRect(x,y,252,230);const k=Math.min(244/tile.width,182/tile.height);g.drawImage(tile,x+(252-k*tile.width)/2,y+(190-k*tile.height)/2,k*tile.width,k*tile.height);g.fillStyle='#19352b';g.font='bold 15px Microsoft YaHei';g.fillText(c.category+'   '+t.toFixed(3)+' s',x+16,y+210)}return cv}
bind('report',async()=>{const s=curr(),focus=active,result=await inspect(s),strip=await sequence(s,focus);dialog('动作关键帧 · V'+(choice+1),'<p>每段抽取一个观察时刻。动作画面与导出共用同一份事件时间表。</p><button id="saveSheet">保存总览 PNG</button>',true);$('body').prepend(result.cv,make('h3',S.timeline(s)[focus].category+' · 时序分解'),strip);bind('saveSheet',async()=>D.save(D.fileBase(s)+'_动作总览.png',await imageBlob(result.cv)))})
async function api(name,data={},signal){if(!cloud)throw Error('请双击「启动三步工作台.cmd」使用本机模型服务。');const res=await fetch('/api/'+name,{method:'POST',headers:{'Content-Type':'application/json','X-YiQi':'studio'},body:JSON.stringify(data),signal});const result=await res.json();if(!res.ok)throw Error(result.error||'本机服务未能响应');return result}
function markSettings(v){settings=v;$('dot').classList.toggle('ok',!!v.ready);$('settings').title=v.ready?'已加密保存 · '+v.base:'尚未配置'}
function showSettings(){
 if(publicSite){
  dialog('启用 ChatGPT','<p>从 GitHub 下载工作台，双击「启动三步工作台.cmd」，在本机网页中填写 BaseURL 和 Key。</p><p>公开站可制作立绘、编排动作、调整版本和导出。可通过工程文件与本机工作台交换草稿。</p><a href="https://github.com/WangXP7/LOL-Hero-Motion-Design-Workspace" target="_blank" rel="noreferrer">获取 Windows 工作台 ↗</a>');return
 }
 if(!cloud){dialog('启用 ChatGPT','<p>双击工作台目录中的「启动三步工作台.cmd」，打开后再点模型设置，手工填写 BaseURL 和 Key。离线版仍可完成立绘、编排、调整和导出。</p><p>两个入口的草稿独立，可通过导出和导入工程交换。</p><a id="localService" href="http://127.0.0.1:18643/" target="_blank" rel="noreferrer">已启动，打开本机工作台 ↗</a>');return}
 dialog('模型设置','<p>仅连接你指定的 API。地址和密钥由 Windows 当前账户加密保存在本机。保存不发送请求。</p><label>BaseURL<input id="base" autocomplete="off" placeholder="https://api.openai.com/v1"></label><label>API Key<input id="secret" type="password" autocomplete="new-password" placeholder="手工输入"></label><label>图像模型<input id="imageModel"></label><label>审片模型<input id="textModel"></label><label>审片接口<select id="protocol"><option value="responses">Responses</option><option value="chat">Chat Completions</option></select></label><p id="state"></p><div class="row"><button id="saveSettings" class="primary">加密保存</button><button id="probe">测试已存配置</button><button id="forget" class="plain">清除</button></div>');
 $('base').value=settings.base||'';$('imageModel').value=settings.image||'gpt-image-1.5';$('textModel').value=settings.text||'gpt-4.1';$('protocol').value=settings.mode||'responses';$('secret').placeholder=settings.ready?'已保存 · 同一地址留空沿用':'请输入 Key';say('state',settings.ready?'配置已保存 · 不回显 Key':'尚未配置');
 bind('saveSettings',async()=>{const v=await api('save',{base:$('base').value,key:$('secret').value,image:$('imageModel').value,text:$('textModel').value,mode:$('protocol').value});markSettings(v);showSettings()});
 bind('probe',async()=>{say('err','');say('state','正在请求已保存地址的模型列表…');const a=await api('test');say('state','返回 '+a.count+' 个模型。'+(a.found.includes('image')?'已列出图像模型。':'未列出图像模型。')+(a.found.includes('text')?'已列出审片模型。':'未列出审片模型。'))});
 bind('forget',async()=>{if(confirm('清除本机已保存的模型地址和 Key？')){markSettings(await api('forget'));showSettings()}})
}
bind('settings',showSettings);
async function consent(msg){if(!cloud){showSettings();return false}markSettings(await api('status'));if(!settings.ready){showSettings();return false}return confirm(msg+'\n目标地址 '+settings.base+'\n该操作可能产生 API 费用，取消任务无法撤回已提交的请求。')}
async function paintOnline(id,signal){const h=S.hero(id),b=S.bio(id),prompt=['绘制一张独立的奇幻 Q 版全身角色立绘。以英雄联盟公开文字资料为灵感，设计原创的同职业幻想造型。',h.title,h.name,b.bio,b.tags.join(' '),'角色配色 '+[h.coat,h.fx,h.hair].join('、')+'，2.6 头身，右向四分之三侧面，双手和双脚均可见，头身轮廓清楚，完整站立，透明底，四周保留 8% 边距，清晰的硬边与材质层次，单人，无文字与水印。',$('brief').value].join('\n');const r=await api('paint',{prompt},signal);return readArt(r.image)}
bind('paint',async()=>{const online=mode==='cloud';if(online&&!await consent('将发送当前英雄的公开资料及画面补充，发起 1 次图像生成。'))return;
 await task('生成 Q 版立绘',async(signal,progress)=>{progress(.2,online?'等待图像模型…':'本机绘制中…');if(online){const art=await paintOnline(item.id,signal);stopCheck(signal);attach(item,art)}else await S.portrait(item.draft,1536);item.made=true;await persist();batchInfo();await goto(1);notify('立绘已保存在当前英雄，可选用或导出。')})});
bind('aiReview',async()=>{if(!await consent('发送立绘缩略图、10 段关键帧、当前动作时序分解、参数、笔记、视频分析值与审片意见。不发送原视频。'))return;
 await task('ChatGPT 审片',async(signal,progress)=>{const s=curr();progress(.1,'抽取动作关键帧');const {cv,metrics}=await inspect(s),strip=await sequence(s,active),pic=await S.portrait(s,512);const ctx=pic.getContext('2d');ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#f5f3ed';ctx.fillRect(0,0,512,512);
 const prompt=['你是动画导演。图一为选中的立绘，图二为十个动作的关键时刻，图三为当前动作的十帧时序分解。只根据可见现象、动作时间与用户意见提出 2 到 4 个可执行调整。禁止臆测视频内容。用中文写明动作编号、时刻、原因和预期影响。只返回 JSON 对象，格式 {"suggestions":[{"key":"beat","value":0.25,"why":"说明"}]}。value 为调整后的绝对数值。',JSON.stringify({hero:S.hero(s.id).name,skill:S.slot(s).key+' · '+S.slot(s).name,style:s.style,params:s.params,ranges:S.param,reference:s.ref,markers:metrics,clips:S.timeline(s).map(c=>[c.id,c.seconds,c.events]),notes:s.notes,feedback:$('feedback').value})].join('\n');
 progress(.57,'等待审片建议');const r=await api('review',{prompt,images:[pic.toDataURL('image/jpeg',.88),cv.toDataURL('image/jpeg',.90),strip.toDataURL('image/jpeg',.88)]},signal);stopCheck(signal);showIdeas(r.suggestions);$('feedback').dataset.reviewed=$('feedback').value;say('reviewResult','ChatGPT 建议 · 勾选后应用，旧版本保留。')})});
bind('batch',()=>{dialog('批量制作 · '+selected.size+' 名英雄','<label>制作内容<select id="batchType"><option value="png">本地立绘 · 平铺 PNG</option><option value="api">ChatGPT 立绘 · 平铺 PNG</option><option value="set">本地十段动画 · 图鉴与工程</option></select></label><label id="stylesLabel">本地造型<select id="batchStyle"><option value="current">各自选中立绘 / 未选时用默认</option><option value="toon">Q 版卡通</option><option value="duck">鸭子</option><option value="hero">幻想英雄</option></select></label><p id="summary"></p><p>本地生成不调用模型。批量生图沿用画面补充并按英雄逐次调用。已生成版本保留，失败项可单独重试。</p><button class="primary" id="runBatch">开始制作</button>');say('summary',[...selected].map(id=>S.hero(id).name).join('、'));$('batchType').onchange=()=>show('stylesLabel',$('batchType').value!=='api');
 bind('runBatch',async()=>{const type=$('batchType').value,style=$('batchStyle').value,ids=[...selected],online=type==='api';if(online&&!await consent('将发送所选英雄的公开资料与画面补充。预计 '+ids.length+' 次图像生成。'))return;
  const failed=[];let count=0;
  await task('批量制作',async(signal,progress)=>{const zip=new Pack();try{for(const [j,id]of ids.entries()){
   if(signal.aborted)break;const doc=seen.get(id)||newDoc(id),h=S.hero(id);progress(j/ids.length,(j+1)+' / '+ids.length+'  '+h.name);
   try{
    if(online){const a=await paintOnline(id,signal);stopCheck(signal);attach(doc,a)}
    const s=S.validate(style==='current'||online?doc.draft:S.input(id,style)),base=h.name+'_'+S.slot(s).key+'_'+S.slot(s).name+'_';
    const pic=await S.portrait(s,1536),png=await imageBlob(pic),entry=new Pack();stopCheck(signal);await entry.add(base+'立绘.png',png);
    if(type==='set'){
     const report=await inspect(s),rev='V'+(doc.versions.length+1);await entry.add(base+'十段图鉴.html',D.offline(s,rev));await entry.add(base+'动作清单.json',JSON.stringify(D.manifest(s,S.timeline(s),rev)));await entry.add(base+'工程.yiqi3.json',JSON.stringify({format:'yiqi-studio/1',design:s}));stopCheck(signal);await saveRev(doc,s,'批量制作',report.metrics)
    }else{doc.draft=s;doc.made=true;await persist(doc)}
    await zip.merge(entry);count++;selected.delete(id);await delayFrame()
   }catch(e){if(signal.aborted)break;failed.push(h.name+' · '+e.message);if(/2 GB/.test(e.message)||online&&/401|403|429/.test(e.message))break}
  }}finally{if(count)D.save('YiQi_'+count+'人_'+(type==='set'?'十段图鉴':'立绘')+'.zip',zip.finish())}
  });list();await select(item.id);
  if(failed.length){dialog('已完成 '+count+' 人','<p id="failures"></p><p>保留未完成项的勾选，处理后可重试。</p>');say('failures',failed.join('，'))}else notify('已完成 '+count+' 人，尚有 '+selected.size+' 人待处理。')
 })});
bind('deliver',()=>{const s=copy(curr()),rev=step===3?'V'+(choice+1):'当前编辑',i=active,base=D.fileBase(s)+'_'+rev;
 dialog('导出作品 · '+S.hero(s.id).name,'<p id="formatText"></p><button id="exportPack" class="primary">十段透明动画包 · ZIP<small style="color:inherit">10 个 APNG、立绘、关键帧、图鉴、时间表和工程</small></button><button id="exportLite">轻量交付包 · ZIP<small>包含十段可播放图鉴和工程，省略 APNG</small></button><button id="exportPlayer">独立动作图鉴 · HTML</button><button id="exportClip">当前动画 · 透明 APNG</button><button id="exportPic">选中立绘 · 1536² PNG</button><button id="exportConfig">可编辑工程 · JSON</button>');
 say('formatText',rev+' · 8 类动作，共 10 段。透明动图为 30 fps，死亡单次播放。');say('exportClip','当前动画 · '+(i===7?S.skillName(s):S.kinds[i])+' · 透明 APNG');
 for(const [id,type] of [['exportPack','apng'],['exportLite','lite']])bind(id,()=>task('导出十段动作',async(signal,progress)=>{const pack=await D.bundle(s,rev,type,signal,progress);D.save(base+(type==='apng'?'_透明动画包':'_轻量包')+'.zip',pack)}));
 bind('exportPlayer',()=>{D.save(base+'.html',new Blob([D.offline(s,rev,i)],{type:'text/html'}));closeDlg()});
 bind('exportClip',()=>task('写入透明动画',async(signal,progress)=>{const e=S.scene(s);await e.prepare();const blob=await D.animation(e,i,(j,n)=>progress(j/n,j+' / '+n),signal);stopCheck(signal);D.save(base+'_'+e.clips[i].id+'.png',blob)}));
 bind('exportPic',async()=>{D.save(S.hero(s.id).name+'_立绘.png',await imageBlob(await S.portrait(s,1536)));closeDlg()});
 bind('exportConfig',()=>{D.save(base+'.yiqi3.json',new Blob([JSON.stringify({format:'yiqi-studio/1',design:s},null,2)],{type:'application/json'}));closeDlg()})});
bind('load',()=>$('projectFile').click());loadFile('projectFile',async f=>{if(f.size>26000000)throw Error('工程超过 26 MB');let payload;try{payload=JSON.parse(await f.text())}catch{throw Error('文件无法解析，请检查工程是否完整。')}if(payload?.format!=='yiqi-studio/1')throw Error('请选择三步版导出的 .yiqi3.json 工程。');const s=S.validate(payload.design),test=await inspect(s);const doc=seen.get(s.id)||newDoc(s.id);if(s.art){await S.portrait(s,160);doc.art=copy(s.art)}await saveRev(doc,s,'从工程导入',test.metrics);release(S.slot(s).id);item=doc;choice=doc.versions.length-1;compare=-1;active=7;auto=false;$('feedback').value='';list();await goto(3)});
(async()=>{try{await openDB();const items=await new Promise((ok,no)=>{const r=db.transaction('projects').objectStore('projects').getAll();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});for(const doc of items)if(S.hero(doc.id))seen.set(doc.id,doc)}catch{notify('未能打开草稿库，请及时导出工程。',true)}
 if(cloud)api('status').then(markSettings).catch(fail);list();await select('swain');document.body.dataset.ready='1'
})().catch(fail);
