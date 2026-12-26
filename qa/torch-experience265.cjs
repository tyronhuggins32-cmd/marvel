const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(180000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 // A seeded rank-2 save exercises cosmetics without artificially boosting
 // XP during actual play. Subsequent XP comes from real simulated inputs.
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');localStorage.setItem('ff17.torch.mastery.v1',JSON.stringify({xp:1000}));window.pad265=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad265?[window.pad265]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(fn,a=null)=>p.waitForFunction(fn,a,{timeout:180000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const pad=async(x,z,pressed=[])=>p.evaluate(({x,z,pressed})=>{window.pad265={id:'QA standard PS5',mapping:'standard',connected:true,axes:[x,z,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:pressed.includes(i),value:Number(pressed.includes(i))}))}},{x,z,pressed});
 const state=()=>p.evaluate(()=>({x:__chapterOneQA.torchExperience265(),s:__chapterOneQA.snapshot(),a:__chapterOneQA.aerialPoseState()}));
 const shot=async name=>{const q=await p.evaluate(()=>({image:__chapterOneQA.gameplayFrame230(),x:__chapterOneQA.torchExperience265(),s:__chapterOneQA.snapshot(),a:__chapterOneQA.aerialPoseState(),stats:__chapterOneQA.performance262()}));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(name,q.x.camera,q.x.audio,q.x.mastery.xp,q.stats.draws);return q;};
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded',timeout:180000});console.log('DOM');
 await wait(()=>!!__chapterOneQA?.torchExperience265);console.log('READY');
 await p.locator('#menuTorchSettings265').click({force:true});await wait(()=>__chapterOneQA.torchExperience265().modal);
 await p.locator('[data-torch-option="bank"]').click();await p.locator('[data-torch-option="shake"]').click();await p.locator('[data-torch-option="shake"]').click();await p.locator('[data-torch-option="blur"]').click();await p.locator('[data-torch-option="blur"]').click();await p.locator('[data-torch-option="distance"]').click();await p.locator('[data-torch-option="sound"]').click();
 assert.deepEqual((await state()).x.settings,{bank:'off',shake:'off',blur:'full',distance:'far',sound:'full'});
 await p.locator('[data-torch-option="mastery"]').click();await p.locator('[data-torch-option="flourish"]').click();await p.locator('[data-torch-option="trail"]').click();
 let settings=(await state()).x;assert.equal(settings.mastery.flourish,1);assert.equal(settings.mastery.trail,1);await p.screenshot({path:path.join(out,'mastery-ui.png')});
 // Controller navigation in the open dialog. Circle should return to menu.
 await pad(0,0);await p.waitForTimeout(120);await pad(0,0,[12]);await p.waitForTimeout(180);await pad(0,0);await p.waitForTimeout(100);await pad(0,0,[1]);await wait(()=>!__chapterOneQA.torchExperience265().modal);await pad(0,0);
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,65,30,Math.PI)});
 await pad(0,-1);await wait(()=>__chapterOneQA.snapshot().speed>12);await pad(0,-1,[10]);await wait(()=>__chapterOneQA.snapshot().speed>27&&__chapterOneQA.torchExperience265().camera.blur>.035);
 let boostView=await shot('boost-with-settings');assert(boostView.x.camera.distance>1.15&&Math.abs(boostView.x.camera.roll)<.02);assert(boostView.x.camera.renderBlur>0);assert(boostView.x.audio.pooled===2&&boostView.x.audio.wind>0);
 await pad(1,0,[4]);await wait(()=>__chapterOneQA.aerialPoseState().family==='trick');
 await wait(()=>__chapterOneQA.aerialPoseState().label==='Comet arc');await shot('unlocked-flourish');
 await pad(0,-1);await wait(()=>__chapterOneQA.torchExperience265().mastery.tricks>=1);assert((await state()).x.mastery.xp>1000);
 await pad(0,0,[11]);await wait(()=>__chapterOneQA.snapshot().speed<3);await pad(0,0);
 await p.keyboard.press('Escape');await wait(()=>document.body.classList.contains('menuOpen'));const paused=await state();assert.equal(paused.x.audio.wind,0);assert.equal(paused.x.camera.renderBlur,0);
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('ff17.torch.mastery.v1')));assert(saved.xp>1000);assert.equal(saved.flourish,1);
 await p.evaluate(()=>{__chapterOneQA.setComicStyle('clean');__chapterOneQA.startFlight(2);__chapterOneQA.goToObjective(0,65,30,Math.PI)});await pad(0,-1);await wait(()=>__chapterOneQA.snapshot().speed>28&&__chapterOneQA.torchExperience265().camera.renderBlur>.02);await shot('clean-speed-blur');
 assert.deepEqual(errors,[]);console.log('PASS actual mobile-sized flight settings/menu/controller, selected mastery cosmetic, earned XP saved, WebAudio runtime, illustrated and clean speed blur. Sample render, not FPS benchmark.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
