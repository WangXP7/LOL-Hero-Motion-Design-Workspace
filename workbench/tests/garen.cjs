const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const fs=require('node:fs');
const assert=require('node:assert/strict');

(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try {
  const page=await browser.newPage({offline:!process.argv[2],acceptDownloads:true});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(process.argv[2]||pathToFileURL(path.resolve('YiQi英雄动效设计工作台_三步版.html')).href);
  await page.waitForSelector('body[data-ready]');
  await page.locator('[data-hero="garen"] button').click();
  await page.locator('#toMotion').click();
  await page.waitForFunction(()=>engine?.clips[7].id==='ult');
  const checks=await page.evaluate(async()=>{
   const s=Studio.validate(Studio.input('garen'));
   const scene=Studio.scene(s);
   const cv=localCanvas(480,340);
   const fingerprints=[];
   for(const index of [2,3,4]){
    await scene.frame(cv,index,.315);
    fingerprints.push(cv.toDataURL());
   }
   const canvas=localCanvas(960,680);
   await scene.frame(canvas,9,2.2);
   const terminal=Studio.bounds(canvas).n;
   await scene.frame(canvas,7,.755);
   const fxOn=canvas.toDataURL();
   await Studio.scene({...s,fx:false}).frame(canvas,7,.755);
   const fxOff=canvas.toDataURL();
   const portrait=Studio.bounds(await Studio.portrait(s,320)).n;
   const manifest=Delivery.manifest(s,scene.clips,'test');
   const sped=Studio.timeline({...s,params:{...s.params,rate:1.25,beat:.35,ult:2,burst:.6}});
   for(const key of ['P','Q','W','E']){
    const hybrid=Studio.scene(Studio.input('garen','tiwi',key));
    await hybrid.frame(cv,7,hybrid.clips[7].seconds*.5);
    if(!Studio.bounds(cv).n||hybrid.clips[7].id!=='skill_'+key)throw Error('Missing '+key);
   }
   for(const id of ['swain','nasus']){
    const existing=Studio.scene(Studio.input(id));
    await existing.frame(cv,7,3);
    if(!Studio.bounds(cv).n)throw Error('Missing '+id);
   }
   return {clips:manifest.clips,portrait,terminal,distinct:new Set(fingerprints).size,
    fxDiff:fxOn!==fxOff,adjusted:[sped[2].events[0].at,sped[7].events.find(e=>e.type==='judgementImpact').at]};
  });
  assert.deepEqual(checks.clips.map(c=>c.id),['idle','walk','attack','attack2','attack3','hit','kill','ult','victory','death']);
  assert.equal(checks.clips.reduce((n,c)=>n+c.frames,0),594);
  assert.deepEqual(checks.clips.slice(2,5).map(c=>c.events[0].at),[.288,.288,.288]);
  assert.deepEqual(checks.clips[7].events.map(e=>[e.type,e.at]),[['castComplete',.435],['targetLight',.56],['judgementImpact',.755],['recover',1.35]]);
  assert.equal(checks.terminal,0);
  assert.equal(checks.clips[9].playback,'once');
  assert.equal(checks.distinct,3);
  assert.ok(checks.fxDiff&&checks.portrait);
  assert.deepEqual(checks.adjusted,[.28,.96]);
  await page.locator('#skill').selectOption('Q');
  await page.waitForFunction(()=>engine?.clips[7].id==='skill_Q');
  await page.locator('#skill').selectOption('R');
  await page.waitForFunction(()=>engine?.clips[7].seconds===1.6);
  await page.getByRole('button',{name:'圣剑落地 0.755 s'}).click();
  assert.equal(await page.locator('#scrub').inputValue(),'0.755');
  for(const clip of checks.clips){
   await page.locator('[data-clip="'+clip.id+'"]').click();
   await page.waitForFunction(id=>engine.clips[active].id===id&&Studio.bounds($('mainView')).n>0,clip.id);
  }
  if(process.argv[3]){
   await page.locator('#deliver').click();
   const [download]=await Promise.all([
    page.waitForEvent('download',{timeout:240000}),
    page.locator('#exportPack').click()
   ]);
   await download.saveAs(process.argv[3]);
   assert.ok(fs.statSync(process.argv[3]).size>0);
   console.log('Export downloaded:',download.suggestedFilename());
  }
  assert.deepEqual(errors,[]);
  console.log('Garen: 10 clips, 594 frames, timings, portrait, FX, death, four alternate slots, and existing TiWi heroes passed');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
