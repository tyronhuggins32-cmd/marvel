/* Browser smoke checks. Run: npm i -D playwright && npx playwright install chromium && node qa/chapter-one-smoke.cjs */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const errors=[];
 const browser=await chromium.launch({headless:true,args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  page.on('pageerror',e=>errors.push(String(e.stack||e)));
  await page.addInitScript(()=>{const pad={id:'QA PS5-standard gamepad',connected:true,mapping:'standard',index:0,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};window.__qaPad=pad;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]})});
  await page.goto('http://127.0.0.1:8765/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:45000});
  await page.waitForFunction('Boolean(window.__chapterOneQA)',null,{timeout:60000});
  const audit=await page.evaluate(()=>window.__chapterOneQA.audit);
  assert.equal(audit.passed,true,JSON.stringify(audit.issues));
  assert.match(await page.locator('#mainMenu').innerText(),/BUILD 1\.57 · CHAPTER ONE/,'build label');
  const chapterMarkup=await (await fetch('http://127.0.0.1:8765/story.html')).text();
  assert.equal((chapterMarkup.match(/id:'A17-P/g)||[]).length,21,'Annual #17 pages 02-06 map to 21 panel director entries');
  assert.match(chapterMarkup,/A17-P02-01/,'first adapted panel');
  assert.match(chapterMarkup,/A17-P06-04/,'last adapted panel');
  assert.match(chapterMarkup,/startKingsCrossing/,'Part One transitions into Part Two');
  assert.match(chapterMarkup,/CHAPTER ONE · PART 3/,'Part Three belongs to Chapter One');
  assert.match(chapterMarkup,/FF17_PART3_MESSAGE/,'Sharon phone call hands off to hero campaign');
  assert.match(chapterMarkup,/mobileGPU/,'mobile GPU profile exists');
  assert.match(chapterMarkup,/ff17Chapter1RenderReady/,'first-frame health signal exists');
  assert.match(chapterMarkup,/webglcontextlost/,'WebGL context loss recovery exists');
  assert.match(chapterMarkup,/mobileGPU\?1:1\.5/,'mobile pixel ratio is capped at 1x');
  assert.match(await page.content(),/armChapterBootWatchdog/,'parent campaign recovers a stalled Chapter 1 boot');
  assert.match(await page.content(),/let storyLoaded=false/,'story scene persists when chapter is paused');
  assert.equal(audit.houseCount,24,'all town homes loaded');
  await page.screenshot({path:"chapter-one-smoke.png",fullPage:true});
  const homes=await page.evaluate(()=>window.__chapterOneQA.homes());
  assert.equal(homes.length,24);
  await page.evaluate(()=>window.__chapterOneQA.start());
  await page.evaluate(()=>window.__chapterOneQA.setTorchForm(true));
  await page.waitForFunction(()=>{const q=window.__chapterOneQA.torchHeadState();return q.jBurningHeadVisible&&q.humanVisible===0});
  assert.ok((await page.evaluate(()=>window.__chapterOneQA.torchHeadState())).headMeshes>0,'burning head contains geometry');
  await page.evaluate(()=>window.__chapterOneQA.setTorchForm(false));
  await page.waitForFunction(()=>{const q=window.__chapterOneQA.torchHeadState();return !q.jBurningHeadVisible&&q.humanVisible>0});
  await page.waitForTimeout(600);
  for(const home of homes){
   for(const part of ['entrance','inside','roof']){
    const scene=await page.evaluate(([i,p])=>window.__chapterOneQA.inspectHouse(i,p),[home.i,part]);
    assert.equal(scene.walls,5,'house wall segments');
    assert.equal(scene.hasPartition,true,'interior partition');
    assert.ok(scene.roofParts>=2,'roof mesh');
    await page.waitForTimeout(65);
   }
  }
  for(let tier=0;tier<5;tier++){
   await page.evaluate(i=>{window.__chapterOneQA.startFlight(i);window.__qaPad.axes[1]=-1},tier);
   await page.waitForTimeout(750);
   const state=await page.evaluate(()=>window.__chapterOneQA.snapshot());
   console.log("FLIGHT TIER",tier,JSON.stringify(state));
   assert.equal(state.flightTier,tier,'flight tier '+tier);
   assert.equal(state.torchFlying,true,'flight enabled');
   assert.ok(state.speed>0&&Number.isFinite(state.speed),'momentum and speed finite');
   assert.ok(Number.isFinite(state.fov)&&state.fov>=42&&state.fov<=87,'camera FOV sane');
  }
  await page.evaluate(()=>{window.__qaPad.axes[1]=0;window.__chapterOneQA.startFlight(1);window.__qaPad.buttons[15].pressed=true});
  await page.waitForFunction(()=>window.__chapterOneQA.snapshot().flightTier===2,null,{timeout:5000});
  await page.evaluate(()=>{window.__qaPad.buttons[15].pressed=false});
  await page.waitForTimeout(200);
  assert.equal((await page.evaluate(()=>window.__chapterOneQA.snapshot())).flightTier,2,'PS5 D-pad right increases flight speed');
  await page.evaluate(()=>{window.__qaPad.buttons[9].pressed=true});
  await page.waitForTimeout(130);
  await page.evaluate(()=>{window.__qaPad.buttons[9].pressed=false});
  await page.waitForTimeout(130);
  assert.equal((await page.evaluate(()=>window.__chapterOneQA.snapshot())).ps5Mode,true,'gamepad UI and mapping active');
  const state=await page.evaluate(()=>window.__chapterOneQA.snapshot());
  assert.equal(state.errors,'','on-screen application error');
  assert.deepEqual(errors,[],'no browser JS exceptions');
  await page.screenshot({path:'chapter-one-smoke.png',fullPage:true});
  console.log('CHAPTER ONE QA PASSED',JSON.stringify({houses:homes.length,flightTiers:5,roads:audit.roadCount,errors,finalState:state}));
 }finally{await browser.close()}
})().catch(e=>{console.error('CHAPTER ONE QA FAILED',e);process.exitCode=1});
