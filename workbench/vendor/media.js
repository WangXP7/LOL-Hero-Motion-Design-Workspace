// Local-only exporters. No request to a server. All byte positions are calculated after encoding.
const utf8=s=>new TextEncoder().encode(s);
const combine=(...xs)=>{
 let a=new Uint8Array(xs.reduce((n,x)=>n+x.length,0)),at=0;
 for(let x of xs){a.set(x,at);at+=x.length}
 return a
};
const u8=(...x)=>new Uint8Array(x),us=n=>u8(n>>>8,n),ui=n=>u8(n>>>24,n>>>16,n>>>8,n),zero=n=>new Uint8Array(n);
function movie(avc,asc,vs,as,width,height,fps,audioRate=48000){
 const box=(k,...xs)=>combine(ui(8+xs.reduce((n,x)=>n+x.length,0)),utf8(k),...xs);
 const whole=(k,flags,...xs)=>box(k,ui(flags),...xs);
 const matrix=combine(ui(65536),zero(12),ui(65536),zero(12),ui(0x40000000));
 const ftyp=box('ftyp',utf8('isom'),ui(512),utf8('isomiso2avc1mp41'));
 const val=(n,type)=>type===1?ui(n):us(n);
 const scale=60000,duration=Math.round(vs.length*scale/fps);
 const mvhd=whole('mvhd',0,zero(8),ui(scale),ui(duration),ui(65536),us(256),zero(10),matrix,zero(24),ui(as.length?3:2));
 const dref=box('dinf',whole('dref',0,ui(1),whole('url ',1)));
 function track(video,samples,id,off){
  const ts=video?scale:audioRate,delta=video?Math.round(scale/fps):1024;
  const tkhd=whole('tkhd',7,zero(8),ui(id),zero(4),ui(duration),zero(12),us(video?0:256),us(0),matrix,ui(video?width*65536:0),ui(video?height*65536:0));
  const mdhd=whole('mdhd',0,zero(8),ui(ts),ui(samples.length*delta),us(21956),us(0));
  const hdlr=whole('hdlr',0,ui(0),utf8(video?'vide':'soun'),zero(12),utf8(video?'YiQi Video':'YiQi Audio'),u8(0));
  let entry;
  if(video){
   const avc1=combine(zero(6),us(1),zero(16),us(width),us(height),ui(72*65536),ui(72*65536),ui(0),us(1),u8(4),utf8('YiQi'),zero(27),us(24),us(65535));
   entry=box('avc1',avc1,box('avcC',avc));
  }else{
   const desc=(t,...vals)=>{const f=combine(...vals);return combine(u8(t,f.length),f)};
   const conf=desc(4,u8(64,21,0,24,0),ui(144000),ui(128000),desc(5,asc));
   entry=box('mp4a',zero(6),us(1),zero(8),us(1),us(16),zero(4),ui(audioRate*65536),whole('esds',0,desc(3,us(2),u8(0),conf,desc(6,u8(2)))));
  }
  const keys=video?samples.map((s,i)=>s.key?i+1:0).filter(Boolean):[];
  let stbl=box('stbl',whole('stsd',0,ui(1),entry),whole('stts',0,ui(1),ui(samples.length),ui(delta)),
   ...(video?[whole('stss',0,ui(keys.length),...keys.map(ui))]:[]),
   whole('stsc',0,ui(1),ui(1),ui(samples.length),ui(1)),
   whole('stsz',0,ui(0),ui(samples.length),...samples.map(s=>ui(s.data.length))),
   whole('stco',0,ui(1),ui(off)));
  let minf=box('minf',video?whole('vmhd',1,zero(8)):whole('smhd',0,zero(4)),dref,stbl);
  return box('trak',tkhd,box('mdia',mdhd,hdlr,minf))
 }
 const n=vs.reduce((z,v)=>z+v.data.length,0),m=as.reduce((z,v)=>z+v.data.length,0);
 function header(first){return box('moov',mvhd,track(true,vs,1,first),...(as.length?[track(false,as,2,first+n)]:[]))}
 const h=header(ftyp.length+header(0).length+8);
 return new Blob([ftyp,h,ui(n+m+8),utf8('mdat'),...vs.map(z=>z.data),...as.map(z=>z.data)],{type:'video/mp4'})
}
const delayFrame=()=>new Promise(resolve=>setTimeout(resolve,0));
function localCanvas(w,h){return Object.assign(document.createElement('canvas'),{width:w,height:h})}
const imageBlob=(v,type='image/png',quality=.96)=>new Promise((ok,fail)=>v.toBlob(b=>b?ok(b):fail(new Error('当前画布无法写入图片')),type,quality));
async function artist(c){
 const src=c.art?.src;if(!src||!c.art.patch)return null;
 const im=new Image();im.src=src;await im.decode();return im;
}
const stopCheck=signal=>{if(signal?.aborted)throw new DOMException('已停止导出','AbortError')};
async function encodeFilm(c,opts={},progress=()=>{},signal){
 if(!window.VideoEncoder||!window.VideoFrame)throw Error('MP4 导出需要当前版本的 Edge 或 Chrome，请改用独立 HTML 动画。');
 const width=opts.width||1280,height=width*9/16,fps=opts.fps||30;
 if(![24,30,60].includes(fps))throw Error('请选择 24、30 或 60 帧');
 const video={codec:width===1920?'avc1.64002a':'avc1.640020',width,height,framerate:fps,bitrate:Math.round(width*height*(fps>30?9.4:6.6)),avc:{format:'avc'},latencyMode:'realtime'};
 if(!(await VideoEncoder.isConfigSupported(video)).supported){video.codec=width===1920?'avc1.42002a':'avc1.420020'}
 if(!(await VideoEncoder.isConfigSupported(video)).supported)throw Error('浏览器未提供 H.264 编码器，建议在 Edge 里导出或选择 HTML。');
 const canvas=localCanvas(width,height), eng=yiqiEngine(canvas,c,await artist(c)),n=Math.round(c.plan.len*fps);
 const vs=[],as=[];let avc=null,asc=u8(17,136),failure;
 const receive=(dest,isVideo)=>(chunk,meta)=>{
  const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);dest.push({data,key:chunk.type==='key',time:chunk.timestamp});
  const info=meta?.decoderConfig?.description;
  if(info){if(isVideo)avc=new Uint8Array(info);else asc=new Uint8Array(info)}
 };
 const ve=new VideoEncoder({output:receive(vs,true),error:e=>failure=e});
 try{
  ve.configure(video);
  for(let i=0;i<n;i++){
   if(failure)throw failure;stopCheck(signal);
   eng.render(i/fps);
   const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps),alpha:'discard'});
   try{ve.encode(frame,{keyFrame:i%(fps*2)===0})}finally{frame.close()}
   if(i%6===0||ve.encodeQueueSize>10){progress((i+1)/n*.93);await delayFrame()}
   while(ve.encodeQueueSize>12){stopCheck(signal);await delayFrame()}
  }
  await ve.flush();if(failure)throw failure;
 }finally{if(ve.state!=='closed')ve.close()}
 if(!avc||vs.length!==n||vs.some((v,i)=>i>0&&v.time<vs[i-1].time))throw Error('视频帧不完整，未写入损坏文件');
 if(c.sound){
  const acfg={codec:'mp4a.40.2',sampleRate:48000,numberOfChannels:1,bitrate:128000};
  if(!window.AudioEncoder||!(await AudioEncoder.isConfigSupported(acfg)).supported)throw Error('此浏览器无法写入 AAC 音频。请关闭音效后再导出，或使用 Edge。');
  const audio=yiqiSound(c),ae=new AudioEncoder({output:receive(as,false),error:e=>failure=e});
  try{
   ae.configure(acfg);
   for(let i=0;i<audio.length;i+=1024){
    stopCheck(signal);
    const bin=new Float32Array(1024);bin.set(audio.subarray(i,i+1024));
    const unit=new AudioData({format:'f32',sampleRate:48000,numberOfChannels:1,numberOfFrames:1024,timestamp:Math.round(i*1e6/48000),data:bin});
    try{ae.encode(unit)}finally{unit.close()}
    if(ae.encodeQueueSize>32)await delayFrame();
   }
   await ae.flush();if(failure)throw failure;
  }finally{if(ae.state!=='closed')ae.close()}
  if(!as.length)throw Error('未能写入音效，请检查设备上的 AAC 支持。')
 }
 stopCheck(signal);progress(1);
 return movie(avc,asc,vs,as,width,height,fps)
}
// Store mode avoids recompressing PNG, MP4 and WebP. UTF-8 file names remain portable.
const crcTable=Array.from({length:256},(_,i)=>{let t=i;for(let k=0;k<8;k++)t=t&1?(t>>>1)^0xedb88320:t>>>1;return t});
function little(n){return u8(n,n>>>8,n>>>16,n>>>24)}
function shortLE(n){return u8(n,n>>>8)}
class Pack{
 constructor(){this.files=[];this.dir=[];this.size=0;this.names=new Set()}
 async add(name,data){
  if(this.names.has(name))throw Error('文件名重复 '+name);
  this.names.add(name);
  const bin=data instanceof Blob?new Uint8Array(await data.arrayBuffer()):typeof data==='string'?utf8(data):data;
  if(bin.length+this.size>2000000000)throw Error('单包大于 2 GB，请拆分导出。');
  let s=0xffffffff;
  for(let i=0;i<bin.length;i++)s=crcTable[(s^bin[i])&255]^(s>>>8);
  const key=utf8(name),date=new Date(),tm=(date.getHours()<<11)+(date.getMinutes()<<5)+(date.getSeconds()>>1),dt=((date.getFullYear()-1980)<<9)+((date.getMonth()+1)<<5)+date.getDate();
  const table=combine(shortLE(20),shortLE(2048),shortLE(0),shortLE(tm),shortLE(dt),little(~s),little(bin.length),little(bin.length),shortLE(key.length),shortLE(0));
  const head=combine(little(0x04034b50),table,key);
  this.dir.push(combine(little(0x02014b50),shortLE(20),table,zero(10),little(this.size),key));
  this.files.push(head,data instanceof Blob?data:bin);this.size+=head.length+bin.length
 }
 finish(){
  const total=this.dir.reduce((sum,n)=>sum+n.length,0),n=this.dir.length;
  const end=combine(little(0x06054b50),zero(4),shortLE(n),shortLE(n),little(total),little(this.size),shortLE(0));
  return new Blob([...this.files,...this.dir,end],{type:'application/zip'})
 }
}
function canonicalJSON(c){
 const {plan,...model}=c;
 return JSON.stringify({format:'yiqi-motion/1',project:model,events:plan||planFor(model)},null,2)
}
async function exportPortrait(c,width=1536){
 const canvas=localCanvas(width,width);
 yiqiEngine(canvas,c,await artist(c)).portrait();
 return imageBlob(canvas)
}
async function framesPack(c,opts,progress,signal){
 const w=opts.frameWidth||640,h=w*9/16,fps=opts.frameRate||24,layer=opts.layer||'combined';
 const seq=localCanvas(w,h),e=yiqiEngine(seq,c,await artist(c));
 const n=Math.round(c.plan.len*fps),pack=new Pack(),meta=[];
 for(let i=0;i<n;i++){
  stopCheck(signal);
  let at=i/fps,frame=e.render(at,{layer}),hero=frame.hero;
  const point=arr=>arr?.map(z=>round2(z*w/1280))||null;
  const adapt=arr=>arr?point([640+(arr[0]-640)*frame.scale*(c.flip?-1:1),578+(arr[1]-578)*frame.scale]):null;
  meta.push({frame:i,seconds:at,root:adapt([hero.x,hero.y]),grip:adapt(hero.tip),chest:adapt(hero.core),target:adapt(frame.enemy?.hit)});
  await pack.add('frames/'+String(i).padStart(4,'0')+'.png',await imageBlob(seq));
  progress((i+1)/n)
 }
 await pack.add('animation.json',JSON.stringify({id:c.skill.id,role:c.hero.name,action:c.action,layer,width:w,height:h,fps,events:c.plan,coordinates:'px, top-left, y down',frames:meta},null,2));
 await pack.add('project.yiqi.json',canonicalJSON(c));
 return pack.finish()
}
