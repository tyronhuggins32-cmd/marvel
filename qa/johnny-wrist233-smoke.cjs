// Same in-game camera, inputs and phase samples before/after. No scripted
// movement beyond placing Johnny on an open, flat town street.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:620},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});
 const save=async(name,fn,args)=>{const im=await p.evaluate(fn,args);assert(im.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 const normal=async name=>save(name,()=>__chapterOneQA.johnnyNormalCapture233());
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.johnnyFaceCapture);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.keyboard.press('3');await wait(()=>__chapterOneQA.snapshot().torchActive);if(await p.evaluate(()=>__chapterOneQA.torchHeadState().flameEnabled)){await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');}await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().humanVisible>0);console.log('initialized real hero switch');

 await p.keyboard.down('w');await p.keyboard.down('Shift');
 const captureRun=async(i,target)=>{const h=await wait(([target])=>{const s=__chapterOneQA.sprintReferenceState215();if(!(s.active==='Johnny'&&s.speed>6&&s.johnny.run>.90&&s.johnny.source233?.weight>.8&&Math.abs(s.johnny.phase-target)<.12))return false;return {state:s,im:__chapterOneQA.gaitCapture(Math.PI/2)};},[target]);const {im,state}=await h.jsonValue();await h.dispose();fs.writeFileSync(path.join(out,'sprint-side-'+i+'.png'),Buffer.from(im.split(',')[1],'base64'));console.log('SPRINT',state.speed,state.johnny.phase,state.johnny.source233);};
 await captureRun(0,.15);await captureRun(1,.42);await p.keyboard.up('Shift');await p.keyboard.up('w');
 assert.deepEqual(errors,[]);console.log('PASS source-run hand correction actual sprint side, no runtime errors');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
