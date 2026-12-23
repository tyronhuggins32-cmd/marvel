const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>localStorage.setItem('ff17.graphics.quality','performance'));
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:50000}),snap=async name=>p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.countyStreamState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(144,-12,0,Math.PI));await wait(()=>__chapterOneQA.countyStreamState().landmarksVisited===1);
 await snap('final-mobile-exterior');
 const intersect=await p.evaluate(()=>{const a=document.querySelector('#teamVitals213').getBoundingClientRect(),b=document.querySelector('#mission').getBoundingClientRect();return a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;});assert(!intersect,'portrait objective and vitals overlap');
 await p.keyboard.press('Escape');await wait(()=>document.body.classList.contains('menuOpen'));await p.locator('#countyJournalButton').click();await wait(()=>document.querySelector('#countyJournalPanel').innerText.includes('pavilion'));await snap('journal');
 await p.keyboard.press('Escape');await wait(()=>!document.body.classList.contains('menuOpen'));
 const h=await p.evaluate(async()=>{const m=await import('./county-stream213.js?v=213');return m.countyChunkPlan().flatMap(c=>c.homes).find(h=>h.x>90&&h.z<0&&h.style!==3)});
 await p.evaluate(h=>__chapterOneQA.goToObjective(h.x,h.z+.15,0,Math.PI*.55),h);await wait(()=>__chapterOneQA.countyStreamState().currentHome);await p.waitForTimeout(500);await snap('final-mobile-room');
 console.log('PASS portrait HUD, persistent landmark journal, exterior and interior render',await p.evaluate(()=>__chapterOneQA.countyStreamState()));
 await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA?.snapshot().state==='ready');assert.equal(await p.locator('#healthNumber').innerText(),'100');await p.evaluate(()=>window.__storyQA.enterTown());await wait(()=>document.body.dataset.part==='2');await p.waitForTimeout(500);await snap('story-town');
 assert.deepEqual(errors,[]);console.log('PASS Sharon opening, health HUD, shared town entry');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
