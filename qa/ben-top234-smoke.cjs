// Real top-speed sprint in free roam, sample distinct gait bins within the
// render callback so high cadence cannot alias the phase capture.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:680,height:540},deviceScaleFactor:1});p.setDefaultTimeout(120000);const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>!!window.__chapterOneQA?.parkedState218,null,{timeout:120000});await p.evaluate(()=>document.getElementById('menuPlay').click());await p.waitForFunction(()=>document.body.classList.contains('benFreeRoam'),null,{timeout:120000});await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));
 await p.keyboard.down('w');await p.keyboard.down('Shift');await p.waitForFunction(()=>__chapterOneQA.parkedState218().speed>13.2,null,{timeout:120000});
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 for(const [i,target] of [.12,.62].entries()){
 const h=await p.waitForFunction(target=>{const r=__chapterOneQA.parkedState218(),p=r.pose.phase;return r.speed>13.2&&Math.abs(p-target)<.095?{image:__chapterOneQA.gaitCapture(Math.PI/2),speed:r.speed,phase:p,mode:r.pose.mode,cadence:r.pose.cadence}:false},target,{timeout:120000});
 const v=await h.jsonValue();assert(v.speed<=13.39);assert(v.image.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,'sprint-phase'+i+'.png'),Buffer.from(v.image.split(',')[1],'base64'));delete v.image;console.log(JSON.stringify(v));await h.dispose();
 }
 await p.keyboard.up('Shift');await p.keyboard.up('w');await p.waitForFunction(()=>__chapterOneQA.snapshot().speed<.2,null,{timeout:120000});assert.deepEqual(errors,[]);console.log('PASS actual top-speed sprint, separate gait phases and controlled stop');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
