// Reproducible in-game before/after captures under the same camera, art style and
// graphics preset. No gameplay updates are made by the preview camera.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:900,height:720},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','clean')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000});
 const save=async(name,f,a)=>{const uri=await p.evaluate(f,a);assert(uri.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(uri.split(',')[1],'base64'));};
 await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>__storyQA?.snapshot().state==='ready');
 await p.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));await p.waitForTimeout(500);
 for(const [name,a] of [['front',Math.PI],['profile',Math.PI/2]]){await save('sharon-face-'+name,a=>__storyQA.sharonFaceCapture229(a),a);await save('sharon-body-'+name,a=>__storyQA.armCapture216(a),a);}
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>window.__chapterOneQA?.johnnyFaceCapture);
 await p.locator('#menuPlay').click({force:true});await wait(()=>document.body.classList.contains('benFreeRoam'));await p.evaluate(()=>{__chapterOneQA.setTorchForm(false);__chapterOneQA.goToObjective(0,-55,0,0)});await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().humanVisible>0);
 for(const [name,a] of [['front',0],['profile',Math.PI/2]])await save('johnny-face-'+name,a=>__chapterOneQA.johnnyFaceCapture(a),a);
 for(const [name,a] of [['front',Math.PI],['profile',Math.PI/2]])await save('johnny-body-'+name,a=>__chapterOneQA.torchPortrait(a),a);
 await p.evaluate(()=>__chapterOneQA.setTorchForm(true));await wait(()=>__chapterOneQA.torchHeadState().jBurningHeadVisible);await save('johnny-flame',a=>__chapterOneQA.johnnyFaceCapture(a),.55);
 assert.deepEqual(errors,[]);console.log('PASS matched in-game face/body cameras for Sharon and Johnny, both Johnny forms, no WebGL exceptions.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
