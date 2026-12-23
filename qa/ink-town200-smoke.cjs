const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:960,height:600},deviceScaleFactor:1});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__chapterOneQA?.townArtCapture,null,{timeout:120000});await p.locator('#menuPlay').click();await p.waitForFunction(()=>document.body.classList.contains('benFreeRoam'),null,{timeout:90000});
assert.equal(await p.evaluate(()=>__chapterOneQA.homes().length),24);assert.ok(await p.evaluate(()=>__chapterOneQA.comicState().active));
for(const name of ['plant','hall','street','west','cafe','home','roof','shop']){const raw=await p.evaluate(n=>__chapterOneQA.townArtCapture(n),name);assert.ok(raw.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(raw.split(',')[1],'base64'));console.log('Rendered',name)}
assert.deepEqual(errors,[]);console.log('PASS actual illustrated town render, all eight camera compositions.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
