const {solveMilkEvidence249}=require('./solve-milk-evidence249.cjs');
const {solveCrossingSites225}=require('./solve-crossing-sites225.cjs');
const {solveSharonInvestigation,solveOpeningSurvey224}=require('./solve-sharon-investigation.cjs');
/* Run local server at 8765; only QA hooks are position/inspection, all objectives use actual UI.
   npm i -D playwright && npx playwright install chromium
   CHROMIUM=/path/to/chromium BASE=http://127.0.0.1:8765 node qa/annual17-campaign-playthrough.cjs
   Optional CDN_VENDOR=/directory containing three160.mjs, three170.mjs, rapier.mjs for offline CDN fixtures.
*/
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const path=require('node:path');
const BASE=process.env.BASE||'http://127.0.0.1:8765';
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(String(e.stack||e))); page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader'))errors.push(m.text())});
 await page.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
 if(process.env.CDN_VENDOR){
  const deps={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
  for(const [u,f] of Object.entries(deps))await page.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 }
 const opening=['Inspect engine','Check road map','Flag down truck','Collect satchel','Climb farm fence','Examine strange plants','Inspect irrigation','Speak with farmer'];
 const snap=()=>page.evaluate(()=>window.__storyQA.snapshot());
 const state=()=>page.evaluate(()=>window.__chapterOneQA.campaignState());
 const at=(x,z,y=0,heading)=>page.evaluate(([x,z,y,heading])=>window.__chapterOneQA.goToObjective(x,z,y,heading),[x,z,y,heading]);
 const until=(predicate,arg=null,timeout=60000)=>page.waitForFunction(predicate,arg,{timeout});
 async function reachHero(id){
  for(let i=0;i<5;i++){
   const s=await state(),cur=s.torchActive?'johnny':s.reedActive?'reed':'ben';if(cur===id)return;
   const [x,y,z]=s.party[id];await at(x,z,Math.max(0,y));await page.keyboard.down('t');
   try{await until(id=>{const s=window.__chapterOneQA.campaignState();return (s.torchActive?'johnny':s.reedActive?'reed':'ben')===id},id,12000)}catch{}finally{await page.keyboard.up('t')}
  }
  const s=await state();assert.equal(s.torchActive?'johnny':s.reedActive?'reed':'ben',id);
 }
 async function readTrial(name){await until(()=>!!window.__chapterOneQA.campaignState().trial,null,40000);await page.getByRole('button',{name,exact:true}).click();}
 async function strengthStage(id,next){
  await reachHero('ben');
  for(let i=0;i<10;i++){
   const s=await state();if(s.chapter!==id)break;const t=s.tasks.find(t=>!t.done);assert.ok(t);
   await at(t.x,t.z,0);await page.locator('#lift').click();await page.waitForTimeout(900);
  }
  assert.equal((await state()).chapter,next);
  // A successful mission interaction must not pick up an unrelated prop.
  assert.equal((await state()).holding,false,'strength objective consumed the LIFT action');
 }
 try{
  await page.goto(BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await until(()=>window.__storyQA?.snapshot().state==='ready');
  for(const name of opening){await until(n=>__storyQA.openingTarget()===n,name);await page.evaluate(()=>__storyQA.moveToOpeningTarget());await page.waitForTimeout(350);await page.locator('#interact').click();if(['Examine strange plants','Inspect irrigation'].includes(name))await solveOpeningSurvey224(page);else if(!['Flag down truck','Collect satchel','Climb farm fence'].includes(name))await solveSharonInvestigation(page);await until(n=>__storyQA.openingTarget()!==n,name);if(name==='Climb farm fence')await until(()=>__storyQA.snapshot().stage===4);console.log('OPENING',name,await snap());}
  await until(()=>__storyQA.snapshot().part===2);
  for(let i=0;i<14;i++){
   await until(()=>!__storyQA.snapshot().talking);const name=await page.evaluate(()=>__storyQA.getTarget());await page.evaluate(()=>__storyQA.moveToTarget());await page.waitForTimeout(400);await page.locator('#interact').click();await until(()=>__storyQA.snapshot().talking);await page.locator('#townDialogue button').first().click();if(i<4||[5,6,7,8,9,10,12,13].includes(i))await solveCrossingSites225(page);await until(i=>__storyQA.snapshot().beat===i+1,i);console.log('TOWN',i+1,name);
  }
  await until(()=>__storyQA.snapshot().finished);assert.equal((await snap()).deaths,0);assert.ok((await snap()).health>0);assert.equal(await page.evaluate(()=>localStorage.getItem('ff17.chapter1.part3')),'complete');console.log('SHARON COMPLETE',await snap());
  await page.goto(BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await until(()=>!!window.__chapterOneQA);assert.match(await page.locator('#menuStory').innerText(),/CONTINUE.*(CHAPTER ONE|Annual 17.*Flame On)/i);await page.locator('#menuStory').click();await until(()=>__chapterOneQA.continuity().part4Approach);
  let s=await state();await at(s.x,s.z,0);await page.keyboard.down('c');try{await until(()=>!__chapterOneQA.continuity().part4Approach)}finally{await page.keyboard.up('c')}
  await readTrial('Milk deliveries');await until(()=>__chapterOneQA.campaignState().chapter===18);
  for(let i=0;i<20;i++){s=await state();if(s.chapter!==18)break;await at(s.x,s.z,0);await page.waitForTimeout(650)}
  assert.equal((await state()).chapter,29);console.log('RESIDENTS COMPLETE');
  await strengthStage(29,1);
  for(let i=0;i<3;i++){s=await state();if(s.chapter!==1)break;await at(s.x,s.z);await page.waitForTimeout(650);await page.locator('#lift').click();const evidence=await page.evaluate(()=>__chapterOneQA.milkEvidenceState249().puzzle.index);await solveMilkEvidence249(page,evidence)}
  assert.equal((await state()).chapter,24);console.log('MILK SAMPLES COMPLETE');
  await strengthStage(24,23);await reachHero('johnny');
  for(let i=0;i<20;i++){
   s=await state();if(s.chapter!==23)break;let t=s.heat.find(t=>t.relay&&!t.done);assert.ok(t);
   await at(t.x,t.z,t.y-1.25);await page.keyboard.down('e');try{await until(t=>__chapterOneQA.campaignState().heat.find(x=>x.relay&&x.x===t.x)?.done,t,3000)}catch{}finally{await page.keyboard.up('e')}
  }
  assert.equal((await state()).chapter,2);console.log('RELAYS COMPLETE',await state());
  await reachHero('ben'); await at(0,-25.6,0,0); await page.keyboard.down('w'); await page.locator('#smash').click(); await page.waitForTimeout(500); await page.keyboard.up('w');
  await until(()=>!__chapterOneQA.campaignState().objectiveSolids.length,null,40000);await at(0,-30,0);await until(()=>__chapterOneQA.campaignState().chapter===3);console.log('GATE COMPLETE');
  await at(0,-35,0);await until(()=>__chapterOneQA.campaignState().trial?.id===3,null,40000);
  for(let i=0;i<300;i++){const q=await page.evaluate(()=>({trial:__chapterOneQA.campaignState().trial,left:parseFloat(document.querySelector('#trialNeedle')?.style.left||'0')}));if(!q.trial)break;if(q.left<46)await page.getByRole('button',{name:'ADJUST',exact:true}).click();await page.waitForTimeout(250)}
  assert.equal((await state()).trial,null);console.log('INHIBITOR SYNTHESIS COMPLETE');
  assert.deepEqual(errors,[]);console.log('PASS: actual WebGL Sharon full parts 1–3, earned handoff, hero investigation, relay section, courtyard gate and inhibitor synthesis. This script does not claim campaign finale.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
