const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:760,height:530},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');localStorage.setItem('ff.legacy.connected.v1',JSON.stringify({version:1,checkpoint:'baxter',annual17:true,annual18:false}));window.mockPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.mockPad?[window.mockPad]:[]});});
for(const [url,name] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR||'/tmp/browser195/vendor',name),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=f=>p.waitForFunction(f,null,{timeout:90000});
const click=role=>p.locator('#characterMastery [data-role="'+role+'"]').click();
const press=key=>p.keyboard.press(key);
try{
 await p.goto((process.env.BASE||'http://127.0.0.1:8895')+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA);await p.locator('#menuMastery').click();
 assert.match(await p.locator('#characterMastery').textContent(),/4 \/ 4 dossiers/);
 await click('hero-reed');await click('cover');assert.match(await p.locator('[data-role=cover]').textContent(),/Laboratory cyan/);
 await click('tab-controls');await click('key-forward');await press('s');assert.match(await p.locator('#characterMastery [role=status]').textContent(),/Already assigned/);await press('m');
 await click('key-interact');await press('p');
 await click('pad-interact');assert.match(await p.locator('[data-role=pad-interact]').textContent(),/Square/);await click('pad-jump');assert.match(await p.locator('[data-role=pad-jump]').textContent(),/L3/);
 await click('back');await p.locator('#menuStory').click();await wait(()=>__chapterOneQA.gaitState().role==='reed'&&__chapterOneQA.campaignState().chapter===21);
 await wait(()=>document.querySelector('#heroName').dataset.masteryCover==='earned');
 // Actual movement from reassigned keyboard input and no movement from the former binding.
 const snap=()=>p.evaluate(()=>__chapterOneQA.gaitState().position);
 await p.evaluate(()=>__chapterOneQA.goToObjective(27.3,34.4,0,0)); const before=await snap();await p.keyboard.down('w');await p.waitForTimeout(800);await p.keyboard.up('w');const old=await snap();assert(Math.hypot(old[0]-before[0],old[2]-before[2])<.15);
 await p.keyboard.down('m');await p.waitForFunction(o=>{const a=__chapterOneQA.gaitState().position;return Math.hypot(a[0]-o[0],a[2]-o[2])>.35},old,{timeout:30000});await p.keyboard.up('m');const after=await snap();assert(Math.hypot(after[0]-old[0],after[2]-old[2])>.3,JSON.stringify({before,old,after}));
 await press('Escape');await wait(()=>!document.getElementById('mainMenu').hidden);await p.locator('#menuMastery').click();await click('hero-reed');await click('practice');await wait(()=>__chapterOneQA.reedLabState()?.nodes.length===3);
 const pad=(await p.evaluate(()=>__chapterOneQA.reedLabState())).nodes[0].pad;
 await p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z,0,0),pad);await wait(()=>__chapterOneQA.reedLabState().reachable);
 await p.keyboard.down('p');await wait(()=>__chapterOneQA.reedLabState().stage==='tune');await p.keyboard.up('p');await wait(()=>__chapterOneQA.reedLabState().extension<.05);
 // Replay, then exercise the remapped gamepad button in real WebGL simulation.
 await press('Escape');await wait(()=>!document.getElementById('mainMenu').hidden);await p.locator('#menuChallenge').click();await press('Escape');await wait(()=>!document.getElementById('mainMenu').hidden);await p.locator('#menuMastery').click();await click('hero-reed');await click('practice');await wait(()=>__chapterOneQA.reedLabState()?.stage==='scan');
 const node=(await p.evaluate(()=>__chapterOneQA.reedLabState())).nodes[0].pad;await p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z,0,0),node);await wait(()=>__chapterOneQA.reedLabState().reachable);
 await p.evaluate(()=>{window.mockPad={connected:true,index:0,id:'QA standard gamepad',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===2,touched:i===2,value:i===2?1:0}))}});
 await wait(()=>__chapterOneQA.reedLabState().stage==='tune');await p.evaluate(()=>{window.mockPad=null});console.log('PASS actual remapped controller interact input (simulated standard gamepad)');
 console.log('PASS actual remapped movement and Reed interaction + mastery practice launch');
 await press('Escape');await wait(()=>!document.getElementById('mainMenu').hidden);await p.locator('#menuMastery').click();await click('tab-controls');assert.match(await p.locator('[data-role=key-forward]').textContent(),/M/);await click('profile-ben');assert.match(await p.locator('[data-role=key-forward]').textContent(),/W/);await click('profile-reed');assert.match(await p.locator('[data-role=key-forward]').textContent(),/M/);await click('reset');assert.match(await p.locator('[data-role=key-forward]').textContent(),/W/);assert.match(await p.locator('[data-role=pad-jump]').textContent(),/Cross/);assert.deepEqual(errors,[]);
 console.log('PASS mastery persisted cover, conflict checks, controller swap, and reset');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
