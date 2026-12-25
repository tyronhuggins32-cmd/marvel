// Static art previews in the real renderer, without activating gameplay actions.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:560,height:420},deviceScaleFactor:1}),errors=[];p.setDefaultTimeout(120000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(fn,arg=null)=>p.waitForFunction(fn,arg,{timeout:120000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>!!window.__chapterOneQA?.previewClobberPanel247);
 await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await wait(()=>__chapterOneQA.snapshot().speed<.3);
 for(let i=0;i<12;i++){let r=await p.evaluate(i=>__chapterOneQA.previewClobberPanel247(i,.49,.35),i);assert(r.finite&&r.image.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,i+'-'+r.name.replaceAll(' ','-')+'.png'),Buffer.from(r.image.split(',')[1],'base64'));console.log('sampled art:',r.name);}
 assert.deepEqual(errors,[]);console.log('PASS 12 actual WebGL poses; no simulated action');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
