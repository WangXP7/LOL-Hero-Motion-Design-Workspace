const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const specimens=[
 {id:'akali',frames:580,cast:[.42,2.34],beats:[.22,.25,.30],ult:3.15},
 {id:'karthus',frames:637,cast:[3.18],beats:[.30,.34,.40],ult:4.25}
];
const expectedIds=['idle','walk','attack','attack2','attack3','hit','kill','ult','victory','death'];
const [site,output]=process.argv.slice(2);
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
  for(const spec of specimens){
   const page=await browser.newPage({offline:!site,acceptDownloads:true,viewport:{width:1440,height:950}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(site||pathToFileURL(path.resolve('YiQi英雄动效设计工作台_三步版.html')).href);
   await page.waitForSelector('body[data-ready]');
   await page.locator('[data-hero="'+spec.id+'"] button').click();
   await page.locator('#toMotion').click();
   await page.waitForFunction(id=>engine&&Studio.key(model.id,model.style)===id,spec.id);
   const diagnostics=await page.evaluate(async()=>{
    const original=model, e=engine, cv=localCanvas(480,340);
    const stamps=[];
    for(const [i,c] of e.clips.entries()){
     const at=c.id==='kill'?c.events.find(e=>e.type==='confirm').at+.10:c.seconds*.23;
     await e.frame(cv,i,at);
     if(!Studio.bounds(cv).n)throw Error('Blank preview '+c.id);
     stamps.push(cv.toDataURL());
    }
    await e.frame(cv,9,e.clips[9].seconds);
    const terminal=Studio.bounds(cv).n;
    const compare=async (index,t,delta)=>{
     await e.frame(cv,index,t);const normal=cv.toDataURL();
     const modified=Studio.scene({...original,params:{...original.params,...delta}});
     await modified.frame(cv,index,t);
     return normal!==cv.toDataURL();
    };
    return {ids:e.clips.map(c=>c.id),count:e.clips.reduce((n,c)=>n+c.frames,0),ult:e.clips[7].seconds,
     cast:e.clips[7].events.filter(x=>x.type==='impact').map(x=>x.at),
     beats:e.clips.slice(2,5).map(c=>c.events[0].at),distinct:new Set(stamps).size,terminal,
     stride:await compare(1,.22,{stride:1.2}),lean:await compare(2,.20,{lean:10}),power:await compare(7,e.clips[7].seconds*.33,{power:.65})};
   });
   assert.deepEqual(diagnostics.ids,expectedIds);
   assert.deepEqual(diagnostics.cast,spec.cast);
   assert.deepEqual(diagnostics.beats,spec.beats);
   assert.equal(diagnostics.count,spec.frames);
   assert.equal(diagnostics.ult,spec.ult);
   assert.equal(diagnostics.terminal,0);
   assert.equal(diagnostics.distinct,10);
   assert.ok(diagnostics.stride&&diagnostics.lean&&diagnostics.power);
   for(const id of expectedIds){
    await page.locator('[data-clip="'+id+'"]').click();
    await page.waitForFunction(id=>engine?.clips[active].id===id&&document.querySelector('#plate').textContent.includes(engine.clips[active].name),id);
   }
   for(const key of ['P','Q','W','E']){
    await page.locator('#skill').selectOption(key);
    await page.waitForFunction(key=>engine?.clips[7].id==='skill_'+key,key);
    assert.ok(await page.evaluate(async()=>{
     const cv=localCanvas(320,227);
     await engine.frame(cv,7,engine.clips[7].seconds*.4);
     return Studio.bounds(cv).n>0;
    }));
   }
   await page.locator('#skill').selectOption('R');
   await page.waitForFunction(duration=>engine?.clips[7].seconds===duration,spec.ult);
   await page.locator('[data-clip="ult"]').click();
   const cue=page.locator('#eventCues').getByRole('button',{name:'命中 '+spec.cast[0].toFixed(3)+' s',exact:true});
   await cue.click();
   assert.equal(Number(await page.locator('#scrub').inputValue()),spec.cast[0]);
   const duration=page.locator('#params input[type=number][data-param=ult]');
   await duration.fill('5');await duration.press('Enter');
   await page.waitForFunction(()=>engine?.clips[7].seconds===5);
   const retimed=await page.evaluate(()=>engine.clips[7].events.find(e=>e.type==='impact').at);
   assert.equal(retimed,Math.round(spec.cast[0]/spec.ult*5*10000)/10000);
   await page.locator('#reset').click();
   await page.waitForFunction(duration=>engine?.clips[7].seconds===duration,spec.ult);
   if(output){
    fs.mkdirSync(output,{recursive:true});
    await page.locator('#deliver').click();
    const [download]=await Promise.all([page.waitForEvent('download',{timeout:240000}),page.locator('#exportPack').click()]);
    const file=path.join(output,spec.id+'.zip');
    await download.saveAs(file);
    console.log(spec.id,'downloaded',fs.statSync(file).size,'bytes');
   }
   assert.deepEqual(errors,[]);
   console.log(spec.id,'verified',spec.frames,'frames, ten previews, parameter edits, cue and alternate skill slots');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
