/* Real Part 4 introduction and interactions. QA positioning only between actual
   map objectives. Actual flight input and dialogue actions advance the story. */
const {chromium}=require('playwright');const assert=require('node:assert/strict');const path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:640,height:360},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(String(e.stack||e));console.error(e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
const deps={'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
if(process.env.CDN_VENDOR)for(const [u,f] of Object.entries(deps))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const state=()=>p.evaluate(()=>__chapterOneQA.manhattanState());const wait=(phase)=>p.waitForFunction(ph=>__chapterOneQA.manhattanState()?.phase===ph,phase,{timeout:60000});
const at=a=>p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z,a.y,0),a);const tap=()=>p.keyboard.press('g');
await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await p.waitForFunction(()=>window.__chapterOneQA?.beginManhattanPart4,{}, {timeout:90000});const init=await p.evaluate(checkpoint=>checkpoint?__chapterOneQA.beginManhattanBaxterCheckpoint():__chapterOneQA.beginManhattanPart4(),!!process.env.BAXTER_CHECKPOINT);assert.equal(init.zone,'manhattan');console.log('CITY START',init);
const audit=()=>p.evaluate(()=>__chapterOneQA.zoneAudit());assert.equal((await audit()).townRootsAttached,0);
const {anchors}=init;
if(!process.env.BAXTER_CHECKPOINT){
await p.keyboard.down('w');await p.waitForTimeout(1800);await p.keyboard.up('w');let moved=await state();assert.ok(Math.hypot(moved.player[0]-init.player[0],moved.player[2]-init.player[2])>.15);console.log('ACTUAL FLIGHT MOVED',moved.player);
if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'part4-179-flight.png')});
for(let i=0;i<anchors.sky.length;i++){await at(anchors.sky[i]);await p.waitForFunction(n=>__chapterOneQA.manhattanState().visits>=n,i+1,{timeout:40000})}
console.log('DISCOVERIES', (await state()).visits);
await at(anchors.julie);await p.waitForFunction(()=>/press INTERACT/.test(__chapterOneQA.manhattanState().mission),{},{timeout:40000});await tap();await wait('julieTalk');console.log('JULIE',await state());if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'part4-179-julie.png')});
for(let i=0;i<25&&(await state()).phase==='julieTalk';i++){await p.waitForTimeout(350);await tap()}await wait('baxter');console.log('JULIE JOINS',await state());
await p.keyboard.down('Space');await p.waitForTimeout(2000);await p.keyboard.up('Space');console.log('TAKEOFF',await state());assert.ok((await state()).torchFlying);
}
await at(anchors.baxter);await p.waitForFunction(()=>/hear the call/.test(__chapterOneQA.manhattanState().mission),{},{timeout:40000});for(let i=0;i<30&&(await state()).phase==='baxter';i++){await p.waitForTimeout(300);await tap()}await wait('briefed');console.log('BAXTER',await state());
if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'part4-179-baxter.png')});
for(let i=0;i<25&&(await state())?.phase==='briefed';i++){await p.waitForTimeout(400);await tap()}
await p.waitForFunction(()=>__chapterOneQA.manhattanState()?.phase==='trace',{},{timeout:40000});
for(let i=0;i<3;i++){await p.waitForFunction(n=>__chapterOneQA.manhattanState()?.traceIndex===n,i,{timeout:40000});await p.waitForTimeout(500);const q=await state();console.log('TRACE',i,q.traceTarget);await at(q.traceTarget);for(let k=0;k<25&&(await state())?.traceIndex===i;k++){await p.waitForTimeout(350);await tap();}}
await p.waitForFunction(()=>__chapterOneQA.campaignState().zone==='town'&&!__chapterOneQA.manhattanState(),{},{timeout:40000});
const town=await p.evaluate(()=>({state:__chapterOneQA.campaignState(),audit:__chapterOneQA.zoneAudit()}));assert.equal(town.state.part4Approach,true);assert.ok(town.audit.townRootsAttached>100);assert.equal(town.audit.activeObstacles,town.audit.registeredColliders);console.log('RETURN TO SAME TOWN',town.audit);
assert.deepEqual(errors,[]);console.log('PASS actual Part4 start, flight, discoveries and Julie/Baxter interactions, restored King County.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
