const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});
p.on('console',m=>{if(m.type()==='error'&&/WebGL|Shader/.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:65000}),state=()=>p.evaluate(()=>__chapterOneQA.challengeState()),shot=async name=>{if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')})};
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.startChallengeForQA);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
assert.equal(await p.evaluate(()=>__chapterOneQA.startChallengeForQA('thing')),true);
const initial=await state();assert.equal(initial.mode,'county-service');assert.equal(initial.nodes.length,3);
const s=initial.nodes[0];console.log('SERVICE',s.crate,s.pad,s.rest);
await p.evaluate(q=>__chapterOneQA.goToObjective(q.crate.x,q.crate.z+.85,0,0),s);await wait(()=>__chapterOneQA.benArcadeState().grounded);await shot('service-pickup');
await p.locator('#lift').click({force:true});await wait(()=>__chapterOneQA.challengeState().holding);await wait(()=>__chapterOneQA.challengeState().liftProgress>=1);
let q=await state();assert(q.crates[0].position[1]>s.crate.y+.4);console.log('ACTUAL LIFT',q.crates[0].position);
await p.keyboard.down('w');await wait(()=>__chapterOneQA.challengeState().nodes[0].distance>.7);await p.keyboard.up('w');
q=await state();console.log('ACTUAL CARRY DISTANCE',q.nodes[0].distance);await shot('service-carry');
if(s.rest){await p.evaluate(r=>__chapterOneQA.goToObjective(r.x,r.z,0,0),s.rest);await wait(()=>__chapterOneQA.challengeState().nodes[0].bonus);}
await p.evaluate(q=>__chapterOneQA.goToObjective(q.pad.x,q.pad.z+.8,0,0),s);await wait(q=>{const z=__chapterOneQA.challengeState();return z.nodes[0].settled>=q.hold},s);
await shot('service-ready');await p.locator('#lift').click({force:true});await wait(()=>__chapterOneQA.challengeState().delivered===1);
const result=await state();console.log('DELIVERED',result.score,result.nodes[0]);assert(!result.holding);assert.equal(result.nodes[0].delivered,true);assert(result.score>=140);await shot('service-result');
assert.deepEqual(errors,[]);console.log('PASS rendered actual LIFT, carried movement by keyboard, optional rest, required steadiness and service placement. QA reposition between distant locations.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
