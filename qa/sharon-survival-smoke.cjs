const {solveSharonInvestigation,solveOpeningSurvey224}=require('./solve-sharon-investigation.cjs');
/* Serve repository at localhost:8765, install Playwright Chromium, then run. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const errors=[];
 async function start(){const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});await p.addInitScript(()=>localStorage.setItem('ff17.graphics.quality','performance'));p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});await p.goto('http://127.0.0.1:8765/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.__storyQA&&document.body.dataset.renderState==='ready',null,{timeout:90000});return p;}
 const actions=['Inspect engine','Check road map','Flag down truck','Collect satchel','Climb farm fence','Examine strange plants','Inspect irrigation','Speak with farmer'];
 async function act(p,name){await p.waitForFunction(n=>__storyQA.openingTarget()===n,name,{timeout:90000});await p.evaluate(()=>__storyQA.moveToOpeningTarget());await p.waitForTimeout(400);await p.locator('#interact').click();if(['Examine strange plants','Inspect irrigation'].includes(name))await solveOpeningSurvey224(p);else if(!['Flag down truck','Collect satchel','Climb farm fence'].includes(name))await solveSharonInvestigation(p);await p.waitForFunction(n=>__storyQA.openingTarget()!==n,name,{timeout:40000});if(name==='Climb farm fence')await p.waitForFunction(()=>__storyQA.snapshot().stage===4,null,{timeout:40000});}
 async function hotel(p){await p.waitForFunction(()=>__storyQA.snapshot().deaths===1,null,{timeout:90000});await p.waitForFunction(()=>{const s=__storyQA.snapshot();return s.phase==='alive'&&s.health===100&&s.part===2;},null,{timeout:60000});const s=await p.evaluate(()=>__storyQA.snapshot());assert.ok(s.x>14&&s.x<20&&s.z>4&&s.z<12);assert.equal(s.beat,0);assert.equal(s.worldId,'kings-crossing-free-roam-167');}
 try{
  const p=await start(),init=await p.evaluate(()=>__storyQA.snapshot());assert.equal(init.health,100);assert.ok(init.z>100);assert.equal(init.worldId,'kings-crossing-free-roam-167');
  for(const name of actions)await act(p,name);
  await p.waitForFunction(()=>__storyQA.snapshot().part===2,null,{timeout:60000});const continued=await p.evaluate(()=>__storyQA.snapshot());assert.ok(continued.z>90);assert.equal(continued.worldId,init.worldId);
  await p.evaluate(()=>__storyQA.moveToTarget());await p.waitForTimeout(400);await p.locator('#interact').click();await p.waitForFunction(()=>__storyQA.snapshot().talking,null,{timeout:30000});await p.close();
  const mist=await start();for(const name of actions.slice(0,6))await act(mist,name);await mist.evaluate(()=>__storyQA.moveToHazard('mist'));await mist.waitForFunction(()=>__storyQA.snapshot().health<90,null,{timeout:60000});await hotel(mist);await mist.close();
  const truck=await start();for(const n of actions.slice(0,3))await act(truck,n);await truck.evaluate(()=>__storyQA.moveToHazard('truck'));await hotel(truck);await truck.close();assert.deepEqual(errors,[]);
  console.log('PASS: contiguous normal route, health, both early failure paths, hotel recovery, dialogue');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
