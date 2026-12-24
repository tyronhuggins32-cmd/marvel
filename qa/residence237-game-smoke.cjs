const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:700,height:420},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});
const snap=async(v,name)=>{const im=await p.evaluate(v=>__chapterOneQA.townArtCapture(v),v);assert(im?.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));};
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.inspectHouse);
await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
const homes=await p.evaluate(()=>__chapterOneQA.homes());assert.equal(homes.length,24);assert(homes.every(h=>h.wallCount===5&&h.roofParts>1));
await p.evaluate(()=>__chapterOneQA.inspectTownPoint(24,13,Math.PI/2));await snap('home','game-home');await snap('roof','game-roof');
const h=homes[0];const entry=await p.evaluate(h=>__chapterOneQA.inspectTownPoint(h.x+h.side*4.15,h.z,h.side>0?Math.PI/2:-Math.PI/2),h);assert(entry);await p.waitForTimeout(600);
await p.keyboard.down('w');await wait(h=>Math.abs(__chapterOneQA.snapshot().position[0]-h.x)<2.9,h);await p.keyboard.up('w');await wait(()=>__chapterOneQA.snapshot().speed<.4);
const pos=await p.evaluate(()=>__chapterOneQA.snapshot().position);assert(Math.abs(pos[0]-h.x)<3.05);const im=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'game-entered.png'),Buffer.from(im.split(',')[1],'base64'));
console.log('ACTUAL Johnny entered existing doorway',pos);
const before=await p.evaluate(()=>__chapterOneQA.residenceState(0));assert(before.remaining===before.records&&!before.collapsed);
await p.evaluate(()=>__chapterOneQA.previewBenResidence(0));await wait(()=>__chapterOneQA.benArcadeState().cooldown===0);await p.keyboard.down('w');await p.keyboard.down('b');await wait(()=>__chapterOneQA.residenceState(0).collapsed);await p.keyboard.up('b');await p.keyboard.up('w');const end=await p.evaluate(()=>__chapterOneQA.residenceState(0));assert(end.remaining===0&&end.visibleRoots===0&&end.rubbleVisible);
assert.deepEqual(errors,[]);console.log('PASS actual game residence doorway / visible interiors / completely owned facade removal',end);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
