// Real rendered non-damaging superhero gesture previews and ordinary input.
// This exercise observes the character visual rig, not hits or target outcomes.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPad?[window.__testPad]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000}),state=()=>p.evaluate(()=>__chapterOneQA.johnnyCastState());
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.johnnyCastState);
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,-55,18,0);});
 await wait(()=>__chapterOneQA.aerialPoseState().flight&&__chapterOneQA.aerialPoseState().flameArt.level>.9);
 await p.keyboard.press('e');
 const h=await wait(()=>{const shots=__chapterOneQA.johnnyCometArtState();return shots.find(x=>x.visible&&x.age<.2&&x.offset.every(Number.isFinite))||false;});
 const snap=await h.jsonValue();await h.dispose();console.log('ACTUAL COMET ART',snap);
 await wait(()=>{const shots=__chapterOneQA.johnnyCometArtState();return shots.some(x=>x.age>.2&&Math.hypot(...x.offset)<.005)});
 assert.deepEqual(errors,[]);console.log('PASS visual comet releases from the live wrist and blends to its display root.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
