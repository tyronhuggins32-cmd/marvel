const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.benFaceState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>{__chapterOneQA.goToObjective(0,-55,0,0)});
 const capture=async(name,func)=>{const h=await wait(func),{im,state}=await h.jsonValue();await h.dispose();assert(im.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));console.log(name,state);return state};
 const smile=await capture('smile',()=>{const s=__chapterOneQA.benFaceState();return s.weights.smile>.25&&s.blink<.05?{state:s,im:__chapterOneQA.benFaceCapture(.15)}:null});
 const blink=await capture('blink',()=>{const s=__chapterOneQA.benFaceState();return s.blink>.72?{state:s,im:__chapterOneQA.benFaceCapture(.15)}:null});
 assert.equal(smile.originalEyeMeshes,8);assert.equal(blink.originalEyeMeshes,8);assert.notDeepEqual(smile.weights,blink.weights);assert(blink.blink>.72&&blink.weights.blink>.72);
 const speaking=await capture('speaking',()=>{const s=__chapterOneQA.benFaceState();return s.weights.speak>.22&&s.blink<.05?{state:s,im:__chapterOneQA.benFaceCapture(.1)}:null});
 const curious=await capture('curious',()=>{const s=__chapterOneQA.benFaceState();return s.weights.browLift>.28&&s.blink<.05?{state:s,im:__chapterOneQA.benFaceCapture(.31)}:null});
 assert(speaking.mouthOpening>.22);assert(curious.weights.browLift>.28);
 assert.deepEqual(errors,[]);console.log('PASS restored original face eyes, blink, smile, brow and subtle facial acting');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
