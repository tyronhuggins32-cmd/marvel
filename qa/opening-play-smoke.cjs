const {solveSharonInvestigation,solveOpeningSurvey224}=require('./solve-sharon-investigation.cjs');
/* Serve repository root on port 8765, install Playwright Chromium, then run this file. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error'&&m.text().includes('Shader Error'))errors.push(m.text());});
  await page.addInitScript(()=>localStorage.setItem('ff17.graphics.quality','performance'));
  await page.goto('http://127.0.0.1:8765/story.html?qa=1');
  await page.waitForFunction(()=>window.__storyQA&&document.body.dataset.renderState==='ready',null,{timeout:60000});
  assert.equal(await page.locator('body').getAttribute('data-sharon-asset'),'annual17-continuous');
  await page.locator('#shove').click();await page.waitForFunction(()=>__storyQA.snapshot().shove);
  await page.waitForFunction(()=>!__storyQA.snapshot().shove,null,{timeout:30000});
  for(const name of ['Inspect engine','Check road map','Flag down truck','Collect satchel','Climb farm fence','Examine strange plants','Inspect irrigation','Speak with farmer']){
   await page.waitForFunction(n=>__storyQA.openingTarget()===n,name,{timeout:90000});
   await page.evaluate(()=>__storyQA.moveToOpeningTarget());await page.waitForTimeout(400);
   await page.locator('#interact').click();if(['Examine strange plants','Inspect irrigation'].includes(name))await solveOpeningSurvey224(page);else if(!['Flag down truck','Collect satchel','Climb farm fence'].includes(name))await solveSharonInvestigation(page);
   await page.waitForFunction(n=>__storyQA.openingTarget()!==n,name,{timeout:40000});
   if(name==='Climb farm fence')await page.waitForFunction(()=>__storyQA.snapshot().stage===4,null,{timeout:40000});
  }
  assert.equal(await page.evaluate(()=>__storyQA.snapshot().clues),8);
  await page.waitForFunction(()=>__storyQA.snapshot().part===2,null,{timeout:90000});
  await page.evaluate(()=>__storyQA.moveToTarget());await page.waitForTimeout(350);await page.locator('#interact').click();
  await page.waitForFunction(()=>__storyQA.snapshot().talking);
  assert.deepEqual(errors,[]);
  console.log('PASS: opening interactions, connected model, shove, town transition and dialogue');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
