// Same route and default gameplay camera for the player's Ben/Johnny comparison.
// A QA positioning fixture sets both actors on a clear road; character switch,
// movement, sprint, stop and turns use the actual keyboard/controller bindings.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:680,height:540},deviceScaleFactor:1});const errors=[];p.setDefaultTimeout(120000);
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=fn=>p.waitForFunction(fn,null,{timeout:120000});const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const snap=async(name,fun,arg)=>{const u=await p.evaluate(fun,arg);assert(u.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(u.split(',')[1],'base64'));console.log('capture '+name);};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>!!window.__chapterOneQA?.gaitCapture);assert.match(await p.locator('#menuQuality').textContent(),/BALANCED/);assert.match(await p.locator('#menuStyle').textContent(),/ILLUSTRATED/);
 await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 for(const id of ['Ben','Johnny']){
   if(id==='Johnny'){await p.keyboard.press('3');await wait(()=>__chapterOneQA.sprintReferenceState215().active==='Johnny');}
   await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));
   if(id==='Johnny'&&await p.evaluate(()=>__chapterOneQA.torchHeadState().flameEnabled)){await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');}
   if(id==='Johnny')await wait(()=>!__chapterOneQA.snapshot().torchFlying);
   // clear-road stationary pose, then play the normal walk/run controls.
   await wait(()=>__chapterOneQA.snapshot().speed<.3);
   await snap(id+'-idle',()=>__chapterOneQA.gameplayFrame230());
   await p.keyboard.down('w');await wait(()=>__chapterOneQA.snapshot().speed>1.0);
   await snap(id+'-walk',()=>__chapterOneQA.gameplayFrame230());await snap(id+'-walk-side',a=>__chapterOneQA.gaitCapture(a),Math.PI/2);
   const walk=await p.evaluate(()=>__chapterOneQA.sprintReferenceState215());
   await p.keyboard.down('Shift');if(id==='Ben'){await wait(()=>__chapterOneQA.sprintReferenceState215().ben.sprint>.70&&__chapterOneQA.snapshot().speed>5)}else{await wait(()=>__chapterOneQA.sprintReferenceState215().johnny.run>.70&&__chapterOneQA.snapshot().speed>3)}
   await snap(id+'-sprint',()=>__chapterOneQA.gameplayFrame230());await snap(id+'-sprint-side',a=>__chapterOneQA.gaitCapture(a),Math.PI/2);
   const sprint=await p.evaluate(()=>__chapterOneQA.sprintReferenceState215());
   await p.keyboard.up('Shift');await p.keyboard.up('w');await wait(()=>__chapterOneQA.snapshot().speed<.2);
   await p.keyboard.down('a');await wait(()=>__chapterOneQA.snapshot().speed>1.0);await snap(id+'-turn',()=>__chapterOneQA.gameplayFrame230());await p.keyboard.up('a');await wait(()=>__chapterOneQA.snapshot().speed<.2);
   console.log(id,JSON.stringify({walkSpeed:walk.speed,sprintSpeed:sprint.speed,stop:await p.evaluate(()=>__chapterOneQA.snapshot().speed)}));
 }
 assert.deepEqual(errors,[]);console.log('PASS actual normal-camera Ben and Johnny locomotion');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
