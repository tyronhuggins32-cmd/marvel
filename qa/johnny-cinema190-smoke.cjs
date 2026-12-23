const {chromium}=require('playwright'), assert=require('node:assert/strict'), path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:850,height:520},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/.test(m.text())){errors.push(m.text());console.error(m.text())}});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null,t=85000)=>p.waitForFunction(f,a,{timeout:t}),state=()=>p.evaluate(()=>__chapterOneQA.cinemaState()),shot=async n=>{if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png')})};
try{
 await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await wait(()=>window.__chapterOneQA?.cinemaState);
 await p.evaluate(()=>__chapterOneQA.setTorchForm(false));await wait(()=>!__chapterOneQA.cinemaState().flame&&__chapterOneQA.torchHeadState().humanVisible>0);
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,0,0,0));
 await shot('human');
 await p.keyboard.down('h');await wait(()=>__chapterOneQA.cinemaState().clip);await p.keyboard.up('h');
 console.log('ANTICIPATION',await state());await wait(()=>{const s=__chapterOneQA.cinemaState();return s.flame&&s.shot==='ignition'&&s.frameOpacity>.45&&s.age>.53});
 console.log('REVEAL',await state(),await p.evaluate(()=>__chapterOneQA.torchHeadState()));await shot('reveal');
 await wait(()=>{const s=__chapterOneQA.cinemaState();return !s.clip&&s.flame&&s.frameOpacity<.08&&__chapterOneQA.aerialPoseState().flameArt.level>.95});console.log('SCARLET FORM',await state());await shot('ground');
 const from=await state();await p.keyboard.down('w');await wait(from=>{const s=__chapterOneQA.cinemaState();return Math.hypot(s.player[0]-from.player[0],s.player[2]-from.player[2])>.8},from);await p.keyboard.up('w');console.log('MOVEMENT',await state());await shot('walk');
 await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&!__chapterOneQA.torchHeadState().jBurningHeadVisible);await p.keyboard.up('h');await wait(()=>!__chapterOneQA.aerialPoseState().flameArt.visible);console.log('OFF RESTORED',await state());await shot('off');
 await p.evaluate(()=>__chapterOneQA.startFlight(1));await wait(()=>__chapterOneQA.aerialPoseState().flight&&__chapterOneQA.aerialPoseState().flameArt.visible);await p.keyboard.down('w');await wait(()=>__chapterOneQA.cinemaState().viewSpeed>3);await p.keyboard.up('w');await shot('flight');console.log('FLIGHT',await state(),await p.evaluate(()=>__chapterOneQA.aerialPoseState().flameArt));
 assert.deepEqual(errors,[]); console.log('PASS real renderer: Flame On, held cinematic portrait, walk, Flame Off, flight; no shader or page errors.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
