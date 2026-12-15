const {chromium}=require('playwright'),{pathToFileURL}=require('url'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
const root=path.resolve(process.argv[2]||'.'),url=pathToFileURL(path.join(root,'YiQi英雄动效设计工作台_三步版.html')).href;
fs.mkdirSync('out',{recursive:true});
(async()=>{const b=await chromium.launch({channel:'msedge',headless:true}),p=await b.newPage({offline:true,viewport:{width:1440,height:900}});const errors=[];p.on('pageerror',err=>{errors.push(err.message);console.error(err.stack)});p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,230))});p.setDefaultTimeout(7000);
try{await p.goto(url);await p.waitForSelector('body[data-ready]');await p.waitForTimeout(320);await p.screenshot({path:'out/first.png'});console.log(await p.evaluate(()=>[S.bio('swain').sid,$('toast').textContent,visible.length]));
 const list=await p.evaluate(async()=>{const res=[];for(const id of ['swain','nasus','malzahar','yasuo','ahri']){try{const s=S.validate(S.input(id)),e=S.scene(s);await e.prepare();const r=await D.sheet(s,e);res.push([id,r.cv.toDataURL(),r.metrics.map(m=>m.margin),e.clips[6].events])}catch(err){res.push([id,0,err.stack])}}return res});
 for(const [id,data,coord,n] of list){if(data)fs.writeFileSync('out/'+id+'.png',Buffer.from(data.split(',')[1],'base64'));console.log(id,coord,n)}
 if(process.argv.includes('--scan')){
  const results=await p.evaluate(async()=>{let n=0,failed=[],border=[],twins=[];for(const h of YIQI_CATALOG){try{const s=S.validate(S.input(h.id)),e=S.scene(s);await e.prepare();const f=localCanvas(e.w/4,e.h/4),test=[];
    for(const [i,c]of e.clips.entries()){
     for(const t of [.11,.45,.75]){await e.frame(f,i,t*c.seconds);const m=S.bounds(f);if(!m.n&&i!==9)throw Error('empty '+i+' '+t);if(m.coverage>.98)throw Error('full');if(m.pad<=0&&t===.45)border.push([h.id,i])}
     if([2,3,4].includes(i)){await e.frame(f,i,c.events[0].at);test.push(f.toDataURL())}
     if(c.events.some(a=>a.at<0||a.at>c.seconds+.001||!Number.isFinite(a.at)))throw Error('event');n++
    }if(new Set(test).size!==3)twins.push(h.id);
    if(!S.bounds(await S.portrait(s,160)).n)throw Error('portrait');
   }catch(e){failed.push([h.id,e.stack])}if(n%100===0)await delayFrame()}return {n,failed,border,twins}});fs.writeFileSync('out/scan.json',JSON.stringify(results));console.log(results.n,results.failed.slice(0,3),results.twins,results.border.length);assert.equal(results.n,1730);assert.equal(results.twins.length,0)
 }
 assert.deepEqual(errors,[])
} catch(err){console.log(await p.textContent('#toast'));throw err}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
