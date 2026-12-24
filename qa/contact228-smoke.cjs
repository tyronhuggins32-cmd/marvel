// Actual WebGL, using a harmless presentation fixture beside the hero.
// No simulated opponent damage or action logic is changed by the fixture.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errs=[];p.on('pageerror',e=>{errs.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errs.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');localStorage.setItem('ff.heroFlow.fx','full')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),st=()=>p.evaluate(()=>__chapterOneQA.contactArtState228()),snap=n=>p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png')});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.contactArtState228);
 await p.locator('#menuPlay').click({force:true});await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,4,0,0));await p.waitForTimeout(600);
 const before=await p.evaluate(()=>__chapterOneQA.campaignState());const initial=await st();assert.equal(initial.events,0);
 await p.evaluate(()=>{const p=__chapterOneQA.campaignState().player;__chapterOneQA.previewContactArt228(p[0]+.65,p[1]+1.05,p[2]-1.3,'ben')});
 await wait(()=>__chapterOneQA.contactArtState228().active>0&&__chapterOneQA.contactArtState228().view>.08);
 // Capture rendered presentation on the next real animation frame, not a fabricated image.
 const data=await p.evaluate(()=>{const p=__chapterOneQA.campaignState().player;return __chapterOneQA.captureContactArt228(p[0]+1.40,p[1]+1.15,p[2]-.65,'ben')});fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'world-accent.png'),Buffer.from(data.split(',')[1],'base64'));await snap('game-accent');
 const after=await p.evaluate(()=>__chapterOneQA.campaignState());assert.equal(after.health,before.health);assert.equal(after.hostiles,before.hostiles);assert.equal((await st()).events,2);
 await wait(()=>__chapterOneQA.contactArtState228().active===0&&__chapterOneQA.contactArtState228().view<.015);
 await p.keyboard.press('Escape');await wait(()=>document.body.classList.contains('menuOpen'));await p.locator('#menuFlowFx').click();assert.equal((await st()).mode,'low');await p.locator('#menuFlowFx').click();assert.equal((await st()).mode,'off');await p.evaluate(()=>__chapterOneQA.previewContactArt228(0,1.05,3,'ben'));assert.equal((await st()).events,2);assert.equal((await st()).active,0);
 assert.deepEqual(errs,[]);console.log('PASS actual WebGL world-anchored accent, lens pulse/recovery, off setting, no health or actor-count changes.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
