/* Serve repository at localhost:8765, install Playwright Chromium, then run. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:760,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
  await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
  await p.goto('http://127.0.0.1:8765/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.__chapterOneQA,null,{timeout:90000});
  assert.equal(await p.evaluate(()=>__chapterOneQA.audit.passed),true);
  for(const i of [0,8,16]){
   const pre=await p.evaluate(i=>__chapterOneQA.previewBenResidence(i),i);assert.ok(!pre.collapsed&&pre.remaining>=6&&pre.visibleRoots>3);
   await p.waitForFunction(()=>__chapterOneQA.benArcadeState().cooldown===0,null,{timeout:85000});await p.keyboard.down('KeyW');await p.keyboard.down('KeyB');
   try{await p.waitForFunction(i=>__chapterOneQA.residenceState(i).collapsed,i,{timeout:60000});}finally{await p.keyboard.up('KeyW');await p.keyboard.up('KeyB');}
   const post=await p.evaluate(i=>__chapterOneQA.residenceState(i),i);assert.equal(post.remaining,0);assert.equal(post.colliders,0);assert.equal(post.visibleRoots,0);assert.equal(post.nearbySolid,false);
  }
  assert.equal(await p.evaluate(()=>__chapterOneQA.startChallengeForQA('thing')),true);
  const stations=await p.evaluate(()=>__chapterOneQA.challengeState().nodes);
  for(const station of stations){await p.evaluate(q=>__chapterOneQA.goToObjective(q.crate.x,q.crate.z,0),station);await p.waitForTimeout(350);await p.keyboard.press('KeyG');await p.waitForFunction(()=>__chapterOneQA.challengeState()?.holding,null,{timeout:30000});await p.waitForFunction(()=>__chapterOneQA.challengeState()?.liftProgress>=1,null,{timeout:60000});await p.evaluate(q=>__chapterOneQA.goToObjective(q.pad.x,q.pad.z,0),station);await p.waitForTimeout(350);await p.keyboard.press('KeyG');await p.waitForFunction(i=>__chapterOneQA.challengeState()?.delivered===i+1,station.index,{timeout:30000});}
  assert.equal(await p.evaluate(()=>__chapterOneQA.challengeState().complete),true);
  assert.equal(await p.evaluate(()=>__chapterOneQA.startChallengeForQA('torch')),true);await p.evaluate(()=>__chapterOneQA.startFlight(1));const gates=await p.evaluate(()=>__chapterOneQA.challengeState().nodes);
  for(const q of gates){await p.evaluate(q=>__chapterOneQA.goToObjective(q.x,q.z,q.y),q);await p.waitForFunction(i=>__chapterOneQA.challengeState()?.index===i+1,q.index,{timeout:30000});}
  assert.equal(await p.evaluate(()=>__chapterOneQA.challengeState().complete),true);assert.deepEqual(errors,[]);
  console.log('PASS dedicated virtual breakaway input and removal, deliveries, flight gate triggers; QA positioning used between objectives.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
