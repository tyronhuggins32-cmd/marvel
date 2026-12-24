// Test the actual game event-to-art boundary with the built-in fictional
// scene fixture, without editing contact rules, changing damage or scoring.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:{width:720,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');localStorage.setItem('ff.heroFlow.fx','full')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null,t=95000)=>p.waitForFunction(f,a,{timeout:t});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.contactArtState228);
 await p.locator('#menuPlay').click({force:true});await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>{__chapterOneQA.previewEnemy(true,1);__chapterOneQA.goToObjective(0,1,0,-Math.PI/2);});
 await wait(()=>__chapterOneQA.flowState().hud);
 const initial=await p.evaluate(()=>__chapterOneQA.contactArtState228().events);assert.equal(initial,0);
 await p.evaluate(()=>{window.contact228Capture=null;let last=0;function frame(){if(window.contact228Capture)return;const a=__chapterOneQA.contactArtState228();if(a.events>last&&a.active>0){window.contact228Capture=document.querySelector('canvas').toDataURL('image/png');return;}last=a.events;requestAnimationFrame(frame);}requestAnimationFrame(frame)});
 for(let i=0;i<6;i++){if(await p.evaluate(()=>__chapterOneQA.contactArtState228().events>0))break;await p.keyboard.press('e');await p.waitForTimeout(950);}
 await wait(()=>__chapterOneQA.contactArtState228().events>0,null,25000);
 const obs=await p.evaluate(()=>({art:__chapterOneQA.contactArtState228(),image:window.contact228Capture}));assert(obs.art.lastPosition.every(Number.isFinite));assert(obs.art.events>initial);assert.deepEqual(errors,[]);
 if(obs.image)fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'confirmed-existing-event.png'),Buffer.from(obs.image.split(',')[1],'base64'));
 // A separate switch exercises the existing orientation bridge in the same game.
 await p.keyboard.press('Digit3');await wait(()=>!__chapterOneQA.benArcadeState().active);
 assert((await p.evaluate(()=>__chapterOneQA.actionStageState())).bridge.reed.finite);
 console.log('PASS existing fictional game event emitted a world-space accent; rendered hero transition finite; no page/shader errors.');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
