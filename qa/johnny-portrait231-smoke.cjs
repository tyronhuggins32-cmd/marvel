// Actual game portrait review under default Illustrated/Balanced rendering.
// Fixture sets a reproducible position and hero for camera comparison; motion,
// transform and takeoff use ordinary keyboard input.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:830,height:650},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(fn)=>p.waitForFunction(fn,null,{timeout:120000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const capture=async(name,func,arg)=>{const u=await p.evaluate(func,arg);assert(u.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(u.split(',')[1],'base64'));console.log('capture',name);};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>window.__chapterOneQA?.johnnyFaceCapture);
 assert.match(await p.locator('#menuStyle').textContent(),/ILLUSTRATED/);assert.match(await p.locator('#menuQuality').textContent(),/BALANCED/);
 await p.locator('#menuPlay').click({force:true});await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>{__chapterOneQA.setTorchForm(false);__chapterOneQA.goToObjective(0,-55,0,0)});await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().humanVisible>0);
 for(const [name,a] of [['front',0],['side',Math.PI/2],['quarter',.65],['rear',Math.PI]])await capture(name,a=>__chapterOneQA.johnnyFaceCapture(a),a);
 await capture('normal-idle',()=>__chapterOneQA.gameplayFrame230());
 await p.keyboard.down('w');await wait(()=>{const q=__chapterOneQA.sprintReferenceState215();return q.active==='Johnny'&&q.speed>.6&&q.johnny.motion>.4});await capture('actual-walking',()=>__chapterOneQA.gameplayFrame230());
 await p.keyboard.down('Shift');await wait(()=>{const q=__chapterOneQA.sprintReferenceState215();return q.johnny.run>.70&&q.johnny.motion>.70});await capture('actual-sprint',()=>__chapterOneQA.gameplayFrame230());
 await p.keyboard.up('Shift');await p.keyboard.up('w');await wait(()=>__chapterOneQA.snapshot().speed<.2);
 await p.keyboard.down('h');await wait(()=>__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');
 await wait(()=>__chapterOneQA.torchHeadState().jBurningHeadVisible&&__chapterOneQA.torchTakeoffState().aura.level>.9);assert(await p.evaluate(()=>__chapterOneQA.torchTakeoffState().aura.burningFace));await capture('actual-flame',a=>__chapterOneQA.torchPortrait(a),.65);
 await p.keyboard.down('Space');await wait(()=>__chapterOneQA.torchTakeoffState().flying);await p.keyboard.up('Space');await capture('actual-takeoff',()=>__chapterOneQA.gameplayFrame230());
 await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');await wait(()=>!__chapterOneQA.torchHeadState().jBurningHeadVisible);await capture('restored-human',a=>__chapterOneQA.johnnyFaceCapture(a),.65);
 assert.deepEqual(errors,[]);console.log('PASS actual game: four portrait angles, normal gameplay distance, walk/sprint, input-triggered flame and takeoff, human restoration.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
