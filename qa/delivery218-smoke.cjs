/* Rendered browser test for the reworked noncombat dispatch yard. */
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});
p.on('console',m=>{if(m.type()==='error'&&/WebGL|Shader/.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:65000}),state=()=>p.evaluate(()=>__chapterOneQA.challengeState()),screenshot=async name=>{if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')})};
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.startChallengeForQA);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
assert.equal(await p.evaluate(()=>__chapterOneQA.startChallengeForQA('thing')),true);
const nodes=(await state()).nodes;assert.equal(nodes.length,4);
await p.evaluate(q=>__chapterOneQA.goToObjective(q.crate.x+1.0,q.crate.z,0,Math.PI/2),nodes[2]);await wait(()=>__chapterOneQA.benArcadeState().grounded);
await screenshot('dispatch-start');
let delivered=0;
for(const i of [2,0,3,1]){
 const s=nodes[i];
 await p.evaluate(q=>__chapterOneQA.goToObjective(q.crate.x+1.0,q.crate.z,0,Math.PI/2),s);await wait(()=>__chapterOneQA.benArcadeState().grounded);
 await p.locator('#lift').click({force:true});await wait(()=>__chapterOneQA.challengeState().holding);await wait(()=>__chapterOneQA.challengeState().liftProgress>=1);
 const carried=await state();console.log('LIFT',i,carried.crates[i].position);
 assert.equal(carried.crates[i].done,false);
 assert.ok(carried.crates[i].position[1]>s.crate.y+.15);
 if(i===2){await screenshot('dispatch-carry');
  // The wrong bay cannot award credit. The same cargo remains retrievable.
  const wrong=nodes[1];await p.evaluate(q=>__chapterOneQA.goToObjective(q.pad.x,q.pad.z+.65,0,0),wrong);await wait(q=>{const r=__chapterOneQA.challengeState().crates[2].position;return Math.hypot(r[0]-q.pad.x,r[2]-q.pad.z)<.55},wrong);
  await p.locator('#lift').click({force:true});await wait(()=>!__chapterOneQA.challengeState().holding);assert.equal((await state()).delivered,0);
  const dropped=(await state()).crates[i].position;
  await p.evaluate(q=>__chapterOneQA.goToObjective(q[0]-.8,q[2],0,Math.PI/2),dropped);await wait(()=>__chapterOneQA.benArcadeState().grounded);
  await p.locator('#lift').click({force:true});await wait(()=>__chapterOneQA.challengeState().holding);await wait(()=>__chapterOneQA.challengeState().liftProgress>=1);
 }
 await p.evaluate(q=>__chapterOneQA.goToObjective(q.pad.x,q.pad.z+.68,0,0),s);
 await wait(q=>{const r=__chapterOneQA.challengeState().crates[q.index].position;return Math.hypot(r[0]-q.pad.x,r[2]-q.pad.z)<.40},s);
 await p.locator('#lift').click({force:true});await wait(n=>__chapterOneQA.challengeState().delivered===n,++delivered);
 console.log('DELIVERY',i,(await state()).score);if(i===2)await screenshot('dispatch-first');
}
const final=await state();assert.equal(final.complete,true);assert.equal(final.perfect,4);assert.equal(final.score,560);assert.equal(final.clean,4);assert.deepEqual(errors,[]);await screenshot('dispatch-complete');
console.log('PASS four actual virtual LIFT pickups and placements, incorrect-bay recovery, any-order delivery and GOLD score; QA reposition between stations.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
