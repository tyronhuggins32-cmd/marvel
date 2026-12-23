/* Serve the repository at localhost:8765 and install Playwright Chromium. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
  await p.addInitScript(()=>localStorage.setItem('ff17.graphics.quality','performance'));
  await p.goto('http://127.0.0.1:8765/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.__chapterOneQA,null,{timeout:90000});
  assert.equal(await p.evaluate(()=>__chapterOneQA.audit.passed),true);
  const seen=new Set();
  for(const mutant of [true,false])for(let kind=0;kind<(mutant?4:3);kind++){
   const q=await p.evaluate(([m,k])=>__chapterOneQA.previewEnemy(m,k),[mutant,kind]);assert.equal(q.mutant,mutant);assert.equal(q.kind,kind);
   await p.waitForFunction(()=>__chapterOneQA.enemyStates().some(e=>e.clip&&e.visualRig&&e.attack>0),null,{timeout:60000});
   const state=(await p.evaluate(()=>__chapterOneQA.enemyStates()))[0];seen.add(state.clip);assert.equal(state.kind,kind);assert.equal(state.mutant,mutant);assert.ok(state.visualRig);console.log(q,state.clip);
  }
  assert.equal(seen.size,7,'Each variant selects its own named performance');
  assert.deepEqual(errors,[]);console.log('PASS: all seven actual game models and live clip selection');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
