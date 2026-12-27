const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(150000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');localStorage.setItem('ff.heroFlow.fx','full')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:150000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 async function shot(name,fun=null){const data=await p.evaluate(fun||(()=>__chapterOneQA.gameplayFrame230()));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));console.log(name,await p.evaluate(()=>__chapterOneQA.civicState266()));}
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded',timeout:150000});await wait(()=>!!window.__chapterOneQA?.civicState266);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,5,0,0));
 await shot('ink-panel',()=>__chapterOneQA.captureContactArt228(.9,1.2,1.2,'ben'));
 // Actual game time advances ordinarily. Only camera/location staging uses the QA fixture.
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,4,0,0));
 await wait(()=>__chapterOneQA.civicState266().dispatch.phase==='reported');
 const ev=await p.evaluate(()=>__chapterOneQA.civicState266().dispatch);const site=ev.site;assert(site);assert(ev.witness);assert.equal(ev.reported,1);
 await p.evaluate(q=>__chapterOneQA.goToObjective(q.x+(q.x<0?2.2:-2.2),q.z+2,0,Math.atan2(q.x<0?2.2:-2.2,2)),site);
 await p.waitForTimeout(500);await shot('reported',()=>__chapterOneQA.civicCapture266('dispatch'));
 assert.equal((await p.evaluate(()=>__chapterOneQA.civicState266())).dispatch.subjectModel,12);
 await wait(()=>!!__chapterOneQA.civicState266().dispatch.relay);const relay=await p.evaluate(()=>__chapterOneQA.civicState266().dispatch.relay);assert.deepEqual(relay.recipients,['Reed','Sue','Johnny','Ben']);await shot('team-relay');await p.keyboard.press('t');await p.waitForTimeout(450);assert.deepEqual((await p.evaluate(()=>__chapterOneQA.civicState266().dispatch.relay)),relay);await shot('relay-after-switch');
 await wait(()=>__chapterOneQA.civicState266().dispatch.completed>=1);
 await p.evaluate(()=>__chapterOneQA.goToObjective(-10.25,8.5,0,Math.PI/3));
 await p.waitForTimeout(500);await shot('precinct-custody',()=>__chapterOneQA.civicCapture266('holding'));
 const done=await p.evaluate(()=>__chapterOneQA.civicState266());assert(done.dispatch.holding);assert.equal(done.dispatch.holdingModel,12);assert.equal(done.dispatch.completed,1);assert.equal(done.dispatch.relay,null);
 // A safely glowing Human Torch gives nearby citizens an expressive overlay.
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(5.35,0,3.8,0)});
 await wait(()=>__chapterOneQA.civicState266().gestures.count>0);
 await p.waitForTimeout(500);await shot('aura-onlookers');
 assert.deepEqual(errors,[]);console.log('PASS actual rendered dispatch, peaceful officer response, precinct holding tableau and Torch civilian gestures. No player/NPC damage logic modified.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
