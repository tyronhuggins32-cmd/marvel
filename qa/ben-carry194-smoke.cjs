const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error')console.error('console',m.text())});await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPad?[window.__testPad]:[]})});for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));const state=()=>p.evaluate(()=>__chapterOneQA.carryRenderState()),wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:45000});await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.carryRenderState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));for(const kind of ['barrel','crate','car']){
 await p.evaluate(k=>__chapterOneQA.carryPreviewFixture(k),kind);
 await wait(()=>__chapterOneQA.benArcadeState().grounded);
 await p.keyboard.press('g');await wait(()=>__chapterOneQA.carryRenderState().held);
 await wait(()=>{const s=__chapterOneQA.carryRenderState();return s.progress>=1&&s.finiteRig&&s.bodyVisible});
 const held=await state();assert(held.bodyRotation.every(Number.isFinite));assert(held.heldPosition.every(Number.isFinite));console.log('VISIBLE',kind,held.bodyPosition,held.bodyRotation,held.heldPosition);if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,kind+'.png')});
 await p.keyboard.press('g');await wait(()=>{const s=__chapterOneQA.carryRenderState();return !s.held&&s.finiteRig&&s.bodyVisible});
 console.log('RELEASE',kind,(await state()).bodyRotation);
 }
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,-55,0,0));
 const pad=buttons=>p.evaluate(buttons=>{window.__testPad={id:'QA visual controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0,touched:buttons.includes(i)}))}},buttons);
 for(const [button,label] of [[4,'Left Granite Sweep'],[5,'Right Granite Sweep']]){
 await pad([button]);await wait(label=>__chapterOneQA.benArcadeState().pose===label,label);await pad([]);
 await wait(label=>{const a=__chapterOneQA.benArcadeState();return a.pose===label&&a.phase==='comic-panel'&&__chapterOneQA.carryRenderState().finiteRig},label);
 if(process.env.SCREENSHOT_DIR){const image=await p.evaluate(()=>__chapterOneQA.thingModelCapture(.7,false));require('fs').writeFileSync(path.join(process.env.SCREENSHOT_DIR,label+'.png'),Buffer.from(image.split(',')[1],'base64'));}
 await wait(()=>__chapterOneQA.benArcadeState().phase==='locomotion');
 console.log('VISIBLE COMIC POSE',label);
 }
 assert.deepEqual(errors,[]);console.log('PASS carry and release render integrity, both comic bumper gestures');}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
