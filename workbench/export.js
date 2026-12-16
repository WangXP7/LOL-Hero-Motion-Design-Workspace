const Delivery=(()=>{
function save(name,item){
 const link=document.createElement('a');link.download=name;link.href=URL.createObjectURL(item);document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
const asJSON=x=>JSON.stringify(x,null,2);
function manifest(s,clips,rev){return {format:'yiqi/ten-1',hero:s.id,name:Studio.hero(s.id).name,skill:Studio.slot(s).id,version:rev,groups:8,fps:30,reference:s.source,notes:s.notes,fx:s.fx,mirrored:s.flip,clips:clips.map(({clock,...c})=>({...c,category:c.index>=3&&c.index<=5?'普攻':c.category,playback:c.loop?'loop':'once',events:c.events.filter(e=>s.fx||!['killBeam','targetLight','judgementImpact'].includes(e.type))}))}}
function fileBase(s){return Studio.hero(s.id).name+'_'+Studio.slot(s).key+'_'+Studio.slot(s).name}
function offline(s,rev,index=0){
 const core=['catalog','core','tiwi','motion'].map(n=>document.getElementById(n).textContent).join('\n');
 const json=JSON.stringify({s,index}).replace(/</g,'\\u003c');
 return '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+fileBase(s)+' · '+rev+'</title><style>body{color:#233044;background:#f3f1eb;font:15px system-ui;text-align:center;margin:auto;max-width:1050px;padding:16px}canvas{display:block;max-height:66vh;max-width:100%;margin:auto}button,select{border:1px solid #dbd9cf;background:#fffdf8;padding:9px 13px;border-radius:7px;margin:4px;cursor:pointer}button.on{background:#273a37;color:white}input{width:66%;accent-color:#0b816e}p{color:#69727a}</style><h2>'+fileBase(s).replaceAll('_',' · ')+' &nbsp; '+rev+'</h2><nav></nav><canvas></canvas><input type="range" min="0" step="0.001"><span></span><div><button id="go">暂停</button><button id="prev">上帧</button><button id="next">下帧</button><select><option>0.25</option><option>0.5</option><option selected>1</option><option>2</option></select> ×</div><p></p><script>\n'+core+'\n;('+player.toString()+')('+json+');<\/script></html>'
}
async function player({s,index}){
 const q=t=>document.querySelector(t),e=Studio.scene(s),cv=q('canvas');cv.width=e.w;cv.height=e.h;await e.prepare();
 let time=0,last=performance.now(),running=true;const stop=(v)=>{running=!v;q('#go').textContent=v?'播放':'暂停'};
 function select(i){index=i;time=0;last=performance.now();stop(false);q('input').max=e.clips[i].seconds;[...q('nav').children].forEach((b,j)=>b.classList.toggle('on',i===j));q('p').textContent=e.clips[i].name+' · '+e.clips[i].frames+' 帧 · '+(i===9?'单次播放':'循环播放')}
 e.clips.forEach((a,i)=>{const b=document.createElement('button');b.textContent=a.category;b.onclick=()=>select(i);q('nav').append(b)});select(index);
 const seek=t=>{time=trim(t,0,e.clips[index].seconds);stop(true)};
 q('#go').onclick=()=>{if(time>=e.clips[index].seconds)time=0;stop(running)};q('#prev').onclick=()=>seek(time-1/30);q('#next').onclick=()=>seek(time+1/30);q('input').oninput=ev=>seek(+ev.target.value);
 let old='';async function tick(now){let d=e.clips[index].seconds;if(running){time+=Math.min(.1,(now-last)/1000)*+q('select').value;if(time>=d){if(index===9)seek(d);else time%=d}}last=now;const k=index+'/'+time;
 if(k!==old){old=k;q('input').value=time;q('span').textContent=time.toFixed(2)+' / '+d.toFixed(2)+' s';await e.frame(cv,index,time)}requestAnimationFrame(tick)}requestAnimationFrame(tick)
}
function chunk(tag,data){const body=combine(utf8(tag),data);let crc=0xffffffff;for(const b of body)crc=crcTable[(crc^b)&255]^(crc>>>8);return combine(ui(data.length),body,ui(~crc))}
// Full-frame, source replacement. Death plays once. A blank final frame stays blank.
async function animation(e,i,notify,signal,width=640){
 const clip=e.clips[i],cv=localCanvas(width,Math.round(width*e.h/e.w));const parts=[];let n=0;
 for(let j=0;j<clip.frames;j++){
  stopCheck(signal);await e.frame(cv,i,!clip.loop&&j===clip.frames-1?clip.seconds:j/clip.frames*clip.seconds);
  const buf=new Uint8Array(await (await imageBlob(cv)).arrayBuffer()),v=new DataView(buf.buffer);
  if(!j){parts.push(buf.slice(0,33),chunk('acTL',combine(ui(clip.frames),ui(clip.loop?0:1))))}
  parts.push(chunk('fcTL',combine(ui(n++),ui(cv.width),ui(cv.height),zero(8),us(1),us(30),u8(0,0))));
  for(let off=33;off+12<=buf.length;){const len=v.getUint32(off),type=v.getUint32(off+4);if(type===0x49444154){const data=buf.subarray(off+8,off+8+len);parts.push(j===0?chunk('IDAT',data):chunk('fdAT',combine(ui(n++),data)))}off+=12+len}
  if(j%4===0||j===clip.frames-1)notify(j+1,clip.frames)
 }
 parts.push(chunk('IEND',zero(0)));return new Blob(parts,{type:'image/apng'})
}
async function sheet(s,e,inspect=false){
 const cv=localCanvas(1250,438),g=cv.getContext('2d'),raw=localCanvas(e.w/2,e.h/2),metrics=[];
 const marks=[.27,.28,.19,.19,.19,.26,.37,.54,.26,.65];
 for(let i=0;i<10;i++){
  const x=(i%5)*250,y=Math.floor(i/5)*219,c=e.clips[i];let at=c.seconds*marks[i];
  const flag=c.events.find(t=>t.type==='killBeam')||c.events[0];
  if([2,3,4,6].includes(i)&&flag)at=flag.at+(i===6?.15:.022)/s.params.rate;
  if(i===7)at=Math.min(c.seconds*.95,(s.params.burst*s.params.ult+.08)/s.params.rate);
  if(i===5&&!e.stage)at=.94/s.params.rate;
  await e.frame(raw,i,at);const b=Studio.bounds(raw);metrics.push({id:c.id,name:c.name,at:Studio.rounded(at),visible:b.n,margin:b.pad});
  g.fillStyle=i%2?'#e9e5de':'#f5f3ed';g.fillRect(x,y,250,219);
  const k=Math.min(230/raw.width,173/raw.height);g.drawImage(raw,x+(250-k*raw.width)/2,y+(181-k*raw.height)/2,raw.width*k,raw.height*k);
  g.fillStyle='#202c36';g.font='bold 15px Microsoft YaHei, sans-serif';g.fillText(('0'+(i+1)).slice(-2)+'   '+c.category,x+15,y+197);g.font='13px Consolas';g.fillText(at.toFixed(2)+'s',x+185,y+197)
 }
 return {cv,metrics}
}
async function bundle(s,rev,mode,signal,notify){
 const pack=new Pack(),base=fileBase(s),e=Studio.scene(s);await e.prepare();
 const sheetData=await sheet(s,e);const meta=manifest(s,e.clips,rev);
 await pack.add('00_'+base+'_立绘.png',await imageBlob(await Studio.portrait(s,1536)));
 await pack.add(base+'_十段图鉴.html',offline(s,rev));await pack.add(base+'_动作总览.png',await imageBlob(sheetData.cv));
 await pack.add(base+'.yiqi3.json',asJSON({format:'yiqi-studio/1',design:s}));
 if(mode==='apng'){
  const total=e.clips.reduce((sum,c)=>sum+c.frames,0);let done=0;
  for(const [i,c]of e.clips.entries()){
   const name=String(i+1).padStart(2,'0')+'_'+c.category.replaceAll(' ','')+'_'+c.id+'.png';
   const movie=await animation(e,i,(j,n)=>notify((done+j)/total,c.category+'  '+j+' / '+n),signal);
   await pack.add(name,movie);meta.clips[i].file=name;done+=c.frames
  }
 }
 await pack.add('动作清单.json',asJSON(meta));stopCheck(signal);return pack.finish()
}
return {save,manifest,fileBase,animation,offline,sheet,bundle}
})();
