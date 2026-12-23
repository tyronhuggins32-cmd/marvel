const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:840,height:650},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.benNeckState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
await p.evaluate(()=>__chapterOneQA.goToObjective(0,-55,0,0));await wait(()=>__chapterOneQA.benArcadeState().grounded);
const state=()=>p.evaluate(()=>__chapterOneQA.benNeckState());
const capture=async(name,angle)=>{const im=await p.evaluate(a=>__chapterOneQA.benFaceCapture(a),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));};
const start=await state();assert(start.finite&&start.skull[1]>.15&&start.pivot[1]>1.8);
for(const [name,angle] of [['front',0],['threequarter',.6],['side',1.57],['back',3.14]])await capture(name,angle);
await p.keyboard.down('w');await wait(()=>{const a=__chapterOneQA.benArcadeState(),s=__chapterOneQA.benNeckState();return a.speed>.4&&Math.abs(s.angles[0])>.01;});const walking=await state();assert(walking.finite);await capture('walking',1.05);await p.keyboard.up('w');
assert.notDeepEqual(start.angles,walking.angles);assert.deepEqual(errors,[]);console.log('PASS neck pivot and raised skull, rendered front, side, rear and actual moving view',start,walking);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
