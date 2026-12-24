const assert=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:680,height:420},deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
  await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
  for(const [url,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});
  await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>window.__chapterOneQA?.missionArtState248);
  await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
  const milk=await p.evaluate(()=>__chapterOneQA.missionArtState248());assert.equal(milk.milk.length,3);assert(milk.milk.every(m=>m.children>=3&&m.bounds.every(v=>v>.15&&v<1.1)));console.log('SAMPLE anchors and labelled carton/bottle groups',milk.milk);
  if(!process.env.HOIST_ONLY)for(let i=0;i<3;i++){const u=await p.evaluate(i=>__chapterOneQA.missionArtCapture248(i),i);assert(u);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'milk-'+i+'.png'),Buffer.from(u.split(',')[1],'base64'))}
  await p.evaluate(()=>__chapterOneQA.carryPreviewFixture('car'));await wait(()=>__chapterOneQA.benArcadeState().grounded);
  await p.keyboard.press('g');await wait(()=>__chapterOneQA.carryRenderState().held);
  await wait(()=>__chapterOneQA.missionArtState248().shot==='vehicle-hoist'&&__chapterOneQA.carryRenderState().progress>.40);const u=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'vehicle-hoist-side.png'),Buffer.from(u.split(',')[1],'base64'));
  await wait(()=>__chapterOneQA.carryRenderState().progress>=1);await wait(()=>__chapterOneQA.missionArtState248().shot!=='vehicle-hoist');
  assert.deepEqual(errors,[]);console.log('PASS actual rendered sample props and bounded cinematic pickup/recovery.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
