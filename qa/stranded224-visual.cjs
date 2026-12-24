// Fresh actual game render after the final camera/foliage clearance correction.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];
p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text());});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__storyQA&&document.body.dataset.renderState==='ready',null,{timeout:95000});
await p.evaluate(()=>__storyQA.inspectTownPoint(-25.8,100.75,0));await p.waitForFunction(()=>Math.abs(__storyQA.snapshot().z-100.75)<.1,null,{timeout:30000});await p.waitForTimeout(1800);await p.screenshot({path:process.env.SCREENSHOT_DIR+'/field-camera-clearance.png'});assert.deepEqual(errors,[]);console.log('PASS actual field scene with final ground, foliage clearance and shader',await p.evaluate(()=>__storyQA.openingArtState()));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
