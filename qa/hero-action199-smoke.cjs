// Actual gameplay animation/HUD verification with no targets or damage tests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPad?[window.__testPad]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000}),state=()=>p.evaluate(()=>__chapterOneQA.actionStageState()),shot=async n=>{if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png')})};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.actionStageState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,-55,0,0));
 const pad=buttons=>p.evaluate(buttons=>{window.__testPad={id:'QA standard controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0,touched:buttons.includes(i)}))}},buttons);
 await pad([6]);await wait(()=>{const s=__chapterOneQA.actionStageState();return s.state==='guard'&&s.visible&&s.bridge.ben.finite});let s=await state();console.log('GUARD ACTION PANEL',s.label,s.phase,s.bridge.ben);await shot('guard');
 await pad([]);await wait(()=>__chapterOneQA.actionStageState().state==='ready');
 // Empty-space comic presentation only. There are no enemy contact tests.
 await pad([2]);await wait(()=>{const s=__chapterOneQA.actionStageState();return s.state==='action'&&s.visible});await pad([]);console.log('COMIC MONTAGE',await state());await shot('comic-panel');
 await wait(()=>__chapterOneQA.actionStageState().state==='ready');
 await p.evaluate(()=>window.__testPad=null);
 await p.keyboard.press('3');await wait(()=>__chapterOneQA.actionStageState().role==='torch');await p.evaluate(()=>__chapterOneQA.goToObjective(0,-39,0,0));
 if(await p.evaluate(()=>__chapterOneQA.torchHeadState().flameEnabled)){await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');}
 await wait(()=>__chapterOneQA.actionStageState().state==='ready');
 await p.keyboard.press('e');await wait(()=>{const s=__chapterOneQA.actionStageState();return s.state==='cast'&&s.label==='Ember fist'&&s.bridge.torch.finite});
 console.log('HUMAN EMBER PANEL',await state());await shot('ember');
 await wait(()=>__chapterOneQA.actionStageState().state==='ready');
 await p.keyboard.press('Escape');await wait(()=>document.body.classList.contains('menuOpen'));
 assert.equal(await p.locator('#actionStage199').isVisible(),false);
 assert.deepEqual(errors,[]);console.log('PASS observed gamepad guard, empty-space comic gesture, hero switch, ember animation, and menu HUD cleanup.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
