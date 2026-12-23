const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:580,height:320},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem("ff17.graphics.quality","performance");localStorage.setItem("ff17.art.style","clean")});const vendor=process.env.CDN_VENDOR||'/tmp/browser186/vendor';
for(const [url,path] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:require('path').join(vendor,path),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null,t=90000)=>p.waitForFunction(f,a,{timeout:t});
try{await p.goto((process.env.BASE||'http://127.0.0.1:8888')+'/index.html?qa=1&part=18',{waitUntil:'domcontentloaded'});await wait(()=>__chapterOneQA?.royalState()?.phase==='crisis');
for(const [hero,name,btn] of [['ben','Ben','BEN'],['reed','Reed','REED'],['torch','Johnny','JOHNNY'],['sue','Sue','SUE']]){
 await p.locator('#royalPanel button').filter({hasText:btn}).click();await wait(h=>__chapterOneQA.gaitState().role===h,hero);
 const starts={ben:[4.8,21],reed:[-4.8,16],torch:[4.8,11],sue:[-4.8,24]};await p.evaluate(([x,z])=>__chapterOneQA.goToObjective(x,z,0,0),starts[hero]);const start=await p.evaluate(()=>__chapterOneQA.gaitState().position);console.log('ROLE START',hero,start);
 await p.keyboard.down('ShiftLeft');await p.keyboard.down('w');await wait(({name,start})=>{const q=__chapterOneQA.secondaryState()[name],g=__chapterOneQA.gaitState();return q.some(m=>m.kind==='cloth'&&m.peak>.001)&&(!['Johnny','Reed','Sue'].includes(name)||q.some(m=>m.kind==='hair'&&m.peak>.0004))&&Math.hypot(g.position[0]-start[0],g.position[2]-start[2])>.35;},{name,start}).catch(async e=>{console.log('MOVEMENT FAILURE',await p.evaluate(name=>({gait:__chapterOneQA.gaitState(),contacts:__chapterOneQA.friendlyContactState(),secondary:__chapterOneQA.secondaryState()[name]}),name));throw e;});
 const state=await p.evaluate(name=>__chapterOneQA.secondaryState()[name],name);for(const q of state){assert(q.peak<=q.max+.000001);assert(q.minDot>=-.000001);assert(Number.isFinite(q.peak))}
 console.log(name,'RUN',Object.fromEntries(['hair','cloth'].map(k=>[k,Math.max(0,...state.filter(q=>q.kind===k).map(q=>q.peak))])));
 if(process.env.SCREENSHOT_DIR){const url=await p.evaluate(()=>__chapterOneQA.gaitCapture());fs.writeFileSync(process.env.SCREENSHOT_DIR+'/secondary-'+hero+'.png',Buffer.from(url.split(',')[1],'base64'));}
 await p.keyboard.up('w');await p.keyboard.up('ShiftLeft');await wait(()=>__chapterOneQA.gaitState().pose.motion<.45);
}
// Clear-space overlap fixture only: the actual non-combat solver must separate
// an intersecting companion while leaving the controlled player anchored.
const before=await p.evaluate(()=>__chapterOneQA.friendlyContactState());assert.equal(before.enabled,true);
const ben=before.bodies.find(q=>q.id==='ben');await p.evaluate(q=>__chapterOneQA.goToObjective(q.x,q.z,q.y,0),ben);
await wait(()=>{const q=__chapterOneQA.friendlyContactState().bodies,b=q.find(o=>o.id==='ben'),a=q.find(o=>o.controlled);return Math.hypot(b.x-a.x,b.z-a.z)>.90;});
const after=await p.evaluate(()=>__chapterOneQA.friendlyContactState());const active=after.bodies.find(q=>q.controlled);
assert.ok(Math.hypot(active.x-ben.x,active.z-ben.z)<.12,'contact moves companion, not player');
console.log('FRIENDLY CONTACT PASS',after.contacts,after.bodies.map(q=>[q.id,q.x,q.z]));
assert.deepEqual(errors,[]);console.log('PASS four active heroes, realistic spring constraints and actual movement/render.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
