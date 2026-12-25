const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:470}}),errors=[];p.setDefaultTimeout(240000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:240000}),s=()=>p.evaluate(()=>__chapterOneQA.scenery260());fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});
 async function shot(name){const b64=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(b64.split(',')[1],'base64'));console.log(name,await s());}
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'commit'});console.log('HTML');await wait(()=>!!window.__chapterOneQA?.scenery260);console.log('READY');
 await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>__chapterOneQA.scenery260().effects.theme==='county'&&__chapterOneQA.scenery260().effects.quads>10);await shot('county-atmosphere');
 assert((await s()).effects.drawCalls<=2);
 await p.evaluate(()=>__chapterOneQA.inspectLaterZone('baxter',30,32));await wait(()=>__chapterOneQA.scenery260().effects.theme==='indoors');await shot('baxter-motes');assert.equal((await s()).effects.steam,0);
 await p.evaluate(()=>__chapterOneQA.beginManhattanPart4());await wait(()=>__chapterOneQA.scenery260().effects.theme==='manhattan');await shot('manhattan-air');assert((await s()).effects.quads>0);
 assert.deepEqual(errors,[]);console.log('PASS live game County, Baxter, Manhattan effect themes and bounded GPU draws');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
