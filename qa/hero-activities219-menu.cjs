const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad219=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad219?[window.pad219]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000}),set=(btn=[])=>p.evaluate(btn=>window.pad219={id:'QA standard',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},btn);
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.challengeState);console.log('GAME LOADED');
 await p.evaluate(()=>document.getElementById('menuPlay').click());console.log('ENTERED FREE ROAM');await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.locator('#activityQuick219').waitFor({state:'visible'});assert.match(await p.locator('#activityQuick219').innerText(),/COUNTY SERVICE RUN/);
 console.log('BEN QUICK ENTRY VISIBLE');
 await p.evaluate(()=>document.getElementById('activityQuick219').click());await wait(()=>__chapterOneQA.challengeState()?.kind==='thing');
 assert.equal(await p.locator('#activityQuick219').isVisible(),false);
 await set([]);await wait(()=>document.body.classList.contains('gamepad'));await set([8]);await wait(()=>document.body.classList.contains('menuOpen'));await set([]);
 assert.match(await p.locator('#menuChallenge').innerText(),/CANCEL COUNTY SERVICE RUN/);
 await p.evaluate(()=>document.getElementById('menuChallenge').click());await wait(()=>!__chapterOneQA.challengeState());
 await set([9]);await wait(()=>__chapterOneQA.sprintReferenceState215().active==='Johnny');await set([]);
 await p.locator('#activityQuick219').waitFor({state:'visible'});assert.match(await p.locator('#activityQuick219').innerText(),/SKY STUDIO/);
 console.log('JOHNNY QUICK ENTRY VISIBLE');
 await p.evaluate(()=>document.getElementById('activityQuick219').click());await wait(()=>__chapterOneQA.challengeState()?.kind==='torch');
 assert.equal(await p.locator('#activityQuick219').isVisible(),false);
 await set([8]);await wait(()=>document.body.classList.contains('menuOpen'));await set([]);assert.match(await p.locator('#menuChallenge').innerText(),/CANCEL SKY STUDIO/);
 await p.evaluate(()=>document.getElementById('menuChallenge').click());await wait(()=>!__chapterOneQA.challengeState());assert.deepEqual(errors,[]);
 console.log('PASS mobile-size free roam quick launch, actual activity creation, controller pause/cancel and hero switch in both heroes.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
