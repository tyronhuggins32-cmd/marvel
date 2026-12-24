const {solveCrossingSites225}=require('./solve-crossing-sites225.cjs');
const {solveSharonInvestigation}=require('./solve-sharon-investigation.cjs');
// Start local server: python -m http.server 8765. Run: node qa/kings-crossing-smoke.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1024,height:700}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto('http://127.0.0.1:8765/story.html?qa=1');
  await page.waitForFunction(()=>window.__storyQA?.snapshot().state==='ready',null,{timeout:60000});
  const initial=await page.evaluate(()=>window.__storyQA.snapshot());
  assert.ok(initial.rigY>.95&&initial.rigY<1.61,JSON.stringify(initial));
  assert.ok(initial.rigRotation.every(Number.isFinite));
  await page.keyboard.down('w');await page.waitForTimeout(750);await page.keyboard.up('w');
  const moved=await page.evaluate(()=>window.__storyQA.snapshot());
  assert.ok(moved.z<initial.z,JSON.stringify({initial,moved}));
  await page.evaluate(()=>window.__storyQA.enterTown());
  await page.waitForFunction(()=>document.body.dataset.chapter==='1'&&document.body.dataset.part==='2');
  await page.screenshot({path:'/tmp/kings-crossing-street.png'});
  for(let i=0;i<14;i++){
   await page.waitForFunction(()=>!window.__storyQA.snapshot().talking);
   await page.evaluate(()=>window.__storyQA.moveToTarget());
   await page.waitForTimeout(200);
   await page.keyboard.press('e',{delay:100});
   await page.waitForFunction(()=>window.__storyQA.snapshot().talking);
   if(i===0)await page.screenshot({path:'/tmp/kings-crossing-police.png'});
   await page.locator('#townDialogue button').first().click();if(i<4)await solveCrossingSites225(page);else if([5,6,8,9,10,12,13].includes(i))await solveSharonInvestigation(page);
   await page.waitForFunction(i=>window.__storyQA.snapshot().beat===i+1,i);
  }
  assert.equal((await page.evaluate(()=>window.__storyQA.snapshot())).finished,true);
  assert.equal(await page.locator('#objective').innerText(),'Chapter One · Part 3 complete. The Fantastic Four have received Sharon’s message.');
  assert.deepEqual(errors,[]);
  console.log('PASS: initial scene, native movement, Chapter One Parts 2 and 3, fourteen interactive encounters and completion',await page.evaluate(()=>window.__storyQA.snapshot()));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
