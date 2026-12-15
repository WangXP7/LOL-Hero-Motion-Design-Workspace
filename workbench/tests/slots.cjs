const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.'),media=path.resolve(process.argv[3]||root);fs.mkdirSync('out',{recursive:true});
(async()=>{const b=await chromium.launch({channel:'msedge'});try{const p=await b.newPage({offline:true});await p.goto(pathToFileURL(path.join(root,'YiQi英雄动效设计工作台_三步版.html')).href);await p.waitForSelector('body[data-ready]');
 const r=await p.evaluate(async()=>{let errors=[],seen=0,files=[],missing=[],border=[],lost=[];for(const h of YIQI_CATALOG){for(const a of h.skills){try{
   if(a.file)files.push([a.file,a.size]);else missing.push(a.id);
   const s=S.validate(S.input(h.id,undefined,a.key)),e=S.scene(s),c=e.clips[7];await e.prepare();const cv=localCanvas(e.w/4,e.h/4);
   if(D.manifest(s,e.clips,'test').skill!==a.id||!D.fileBase(s).includes('_'+a.key+'_')||!c.category.includes(a.key))throw Error('skill selection mismatch');
   for(const ratio of [.21,s.params.burst,.63]){await e.frame(cv,7,c.seconds*ratio);const m=S.bounds(cv);if(!m.n||m.coverage>.88)throw Error('empty or full layer');if(!m.pad)border.push([a.id,ratio])}
   if(c.events.some(x=>!Number.isFinite(x.at)||x.at<0||x.at>c.seconds+.001))throw Error('event time');
   if(a.key==='R'){const tmp=S.validate({...s,params:{...s.params,burst:s.params.burst>.45?.29:.64,ult:6.4}});const v=S.timeline(tmp)[7];if(Math.abs(v.seconds-6.4)>.001||Math.abs(c.clock(c.seconds*s.params.burst)-v.clock(v.seconds*tmp.params.burst))>.001)lost.push(a.id)}
   seen++
  }catch(err){errors.push([a.id,err.stack])}}}return {seen,errors,files,missing,border,lost}});
 let missingFiles=fs.existsSync(path.join(media,'参考视频'))?r.files.filter(([name,size])=>!fs.existsSync(path.join(media,name))||fs.statSync(path.join(media,name)).size!==size):null;
 const result={...r,files:r.files.length,missingFiles};fs.writeFileSync('out/slots.json',JSON.stringify(result));console.log(result.seen,result.errors.slice(0,3),result.missing,result.border.slice(0,3),result.lost.slice(0,3),missingFiles?.slice(0,3));assert.equal(result.seen,865);assert.equal(result.files,856);assert.deepEqual(result.lost,[]);if(missingFiles)assert.equal(missingFiles.length,0)
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
