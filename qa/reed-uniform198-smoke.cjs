const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:680,height:390},deviceScaleFactor:1});const errs=[];
 p.on('pageerror',e=>{errs.push(e.message);console.log('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text())){errs.push(m.text());console.log(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');localStorage.setItem('ff.legacy.connected.v1',JSON.stringify({version:1,checkpoint:'baxter',annual17:true,annual18:false}));});
 for(const [url,name] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR||'/tmp/browser198/vendor',name),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000});const capture=async n=>{const png=await p.evaluate(()=>__chapterOneQA.gaitCapture());if(process.env.SCREENSHOT_DIR)fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,n+'.png'),Buffer.from(png.split(',')[1],'base64'));};
 try{
 await p.goto((process.env.BASE||'http://127.0.0.1:8896')+'/index.html?qa=1',{waitUntil:'domcontentloaded'});
 await wait(()=>window.__chapterOneQA);await p.locator('#menuStory').click();await wait(()=>__chapterOneQA.gaitState().role==='reed'&&__chapterOneQA.campaignState().chapter===21);
 console.log('Reed playable in Baxter');await capture('reed198-game-idle');
 await p.evaluate(()=>__chapterOneQA.goToObjective(27.3,34.4,0,0));let start=await p.evaluate(()=>__chapterOneQA.gaitState().position);await p.keyboard.down('w');
 try{await wait(o=>{const s=__chapterOneQA.gaitState(),m=__chapterOneQA.secondaryState().Reed;return Math.hypot(s.position[0]-o[0],s.position[2]-o[2])>.25&&m.some(x=>x.kind==='cloth'&&x.peak>.0001)},start);await capture('reed198-game-walk');}finally{await p.keyboard.up('w')}
 const raw=await p.evaluate(()=>__chapterOneQA.secondaryState().Reed);assert(raw.some(x=>x.kind==='cloth'));assert(raw.every(q=>q.peak<=q.max+.00001&&q.minDot>=-.000001));
 await p.keyboard.press('Escape');await wait(()=>!document.getElementById('mainMenu').hidden);await p.locator('#menuChallenge').click();await wait(()=>__chapterOneQA.reedLabState()?.nodes.length===3);
 const pad=await p.evaluate(()=>__chapterOneQA.reedLabState().nodes[0].pad);await p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z,0,0),pad);await wait(()=>__chapterOneQA.reedLabState().reachable);
 await p.keyboard.down('g');try{await wait(()=>__chapterOneQA.reedLabState().stage==='tune');await capture('reed198-game-probe');const pose=await p.evaluate(()=>__chapterOneQA.reedLabPose());assert(pose.continuous&&pose.maxReach>2);}finally{await p.keyboard.up('g')}
 await wait(()=>__chapterOneQA.reedLabState().extension<.04);assert.deepEqual(errs,[]);console.log('PASS Reed actual WebGL game cloth bounds, walk, retained probe/retraction, no page/shader errors');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
