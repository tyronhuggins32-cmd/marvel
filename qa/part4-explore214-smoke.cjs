const fs=require('fs');const screenshotDir=process.env.SCREENSHOT_DIR||'/tmp/frontier214-qa';fs.mkdirSync(screenshotDir,{recursive:true});
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{const mobile=process.env.MOBILE==='1',b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:900,height:620},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.gamePad214=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.gamePad214?[window.gamePad214]:[]})});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:60000}),state=()=>p.evaluate(()=>__chapterOneQA.baxterInteriorState214()),city=()=>p.evaluate(()=>__chapterOneQA.manhattanState()),snap=name=>p.screenshot({path:path.join(screenshotDir,name+'.png')});
const at=a=>p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z,a.y??0,0),a);
const land=a=>p.evaluate(a=>__chapterOneQA.landManhattan214(a),a);
const interact=async()=>{await p.waitForTimeout(520);await p.locator('#lift').click({timeout:30000})};
const floor=id=>wait(id=>__chapterOneQA.baxterInteriorState214()?.floor?.id===id,id);
const choose=async label=>p.locator('#baxterInteraction214 .bx214-option').filter({hasText:label}).first().click();
await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.baxterInteriorState214);
const init=await p.evaluate(()=>__chapterOneQA.beginManhattanPart4());assert.equal(init.zone,'manhattan');await snap('manhattan');
await land(init.anchors.julie);await wait(()=>__chapterOneQA.manhattanState().mission.includes('INTERACT to enter'));await interact();await floor('julie');await p.waitForTimeout(1450);await snap('julie-apartment');
const jf=(await state()).floor;const phone=jf.discoveries.find(d=>d.id==='julie-phone');await at(phone);await wait(()=>__chapterOneQA.baxterInteriorState214().notes.includes('julie:julie-phone'));
await at(jf.julieSpot);await interact();await wait(()=>__chapterOneQA.baxterInteriorState214()?.modal==='choice');await choose('Ask about Sharon');await wait(()=>__chapterOneQA.baxterInteriorState214().julieTalked);await at(jf.elevator);await interact();await wait(()=>__chapterOneQA.manhattanState()?.phase==='baxter');await snap('julie-flight');
await land(init.anchors.baxter);await wait(()=>__chapterOneQA.manhattanState().mission.includes('INTERACT to enter'));await snap('baxter-exterior');await interact();await floor('lobby');
console.log('PASS Julie apartment, conversation, rooftop transition, Baxter lobby');
await p.waitForTimeout(850);await snap('lobby');
const initial=(await state()).position;
await p.evaluate(()=>window.gamePad214={id:'QA controller',connected:true,mapping:'standard',axes:[0,-1,0,0],buttons:Array.from({length:18},()=>({pressed:false,touched:false,value:0}))});
await wait(initial=>{const q=__chapterOneQA.baxterInteriorState214().position;return Math.hypot(q[0]-initial[0],q[2]-initial[2])>.45},initial);
await p.evaluate(()=>window.gamePad214=null);
for(const [id,label] of [['residence','Family residence'],['workshop','Engineering'],['command','Communications']]){
 await at((await state()).floor.elevator);await interact();await wait(()=>__chapterOneQA.baxterInteriorState214().modal==='choice');await choose(label);await floor(id);await p.waitForTimeout(1450);await snap(id);
 const d=(await state()).floor.discoveries.at(-1);await at(d);await wait(d=>__chapterOneQA.baxterInteriorState214().notes.includes(d),id+':'+d.id);
}
let f=(await state()).floor;await at(f.recording);await interact();await wait(()=>__chapterOneQA.baxterInteriorState214().modal==='recorder');await snap('recorder');
await p.locator('.bx214-submit').click();assert((await p.locator('.bx214-status').innerText()).includes('still overlaps'));
const tracks=p.locator('.bx214-current');for(let i=0;i<3;i++){for(let n=0;n<4&&await tracks.nth(i).getAttribute('data-match')!=='true';n++)await tracks.nth(i).click();assert.equal(await tracks.nth(i).getAttribute('data-match'),'true');const shift=p.locator('.bx249-slide').nth(i);for(let n=0;n<9&&await shift.getAttribute('data-aligned')!=='true';n++)await shift.click();assert.equal(await shift.getAttribute('data-aligned'),'true');}
await p.locator('.bx214-submit').click();await wait(()=>__chapterOneQA.baxterInteriorState214().traceSolved);
await at(f.map);await interact();await wait(()=>__chapterOneQA.baxterInteriorState214().modal==='map');await choose('Glen Hollow');assert((await p.locator('.bx214-status').innerText()).includes('does not match'));await choose('King’s Crossing');await wait(()=>__chapterOneQA.baxterInteriorState214().mapSolved);
await at(f.departure);await interact();await wait(()=>__chapterOneQA.baxterInteriorState214().modal==='choice');await choose('Depart for King’s Crossing');await wait(()=>__chapterOneQA.campaignState().zone==='town'&&!__chapterOneQA.manhattanState());
const q=await p.evaluate(()=>({state:__chapterOneQA.campaignState(),audit:__chapterOneQA.zoneAudit()}));assert(q.state.part4Approach);assert(q.audit.townRootsAttached>100);assert.equal(q.audit.activeObstacles,q.audit.registeredColliders);
assert.deepEqual(errors,[]);console.log('PASS all four Baxter levels, actual walking, interactive waveform reconstruction and map selection, return to original town.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
