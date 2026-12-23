const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:560,height:320},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
await p.addInitScript(baxter=>{localStorage.setItem("ff17.graphics.quality","performance");localStorage.setItem("ff17.art.style","clean");if(baxter)localStorage.setItem('ff.legacy.connected.v1',JSON.stringify({version:1,checkpoint:'baxter',annual17:true,annual18:false}));},!!process.env.BAXTER_CHECK);
const vendor=process.env.CDN_VENDOR||'/tmp/browser186/vendor';
for(const [url,name] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:path.join(vendor,name),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null,t=90000)=>p.waitForFunction(f,a,{timeout:t}).catch(async e=>{console.log('QA WAIT FAILURE',await p.evaluate(()=>({lab:__chapterOneQA?.reedLabState(),gait:__chapterOneQA?.gaitState(),pose:__chapterOneQA?.reedLabPose(),mission:document.querySelector('#mission')?.textContent,rs:document.querySelector('#heroChallengeHint')?.textContent})));throw e}),state=()=>p.evaluate(()=>__chapterOneQA.reedLabState());
async function choose(k){for(let i=0;i<4;i++){if((await state()).channel===k)return;await p.locator('#reedLabControls button').last().click();await p.waitForTimeout(120);}throw Error('Could not tune');}
async function holdUntil(predicate,arg=null){
 await p.keyboard.down('g');try{await wait(predicate,arg)}finally{await p.keyboard.up('g');}
 // Wait for actual physics to retract enough to avoid a carried confirmation.
 await wait(()=>__chapterOneQA.reedLabState()?.extension<.18);
}
try{
 await p.goto((process.env.BASE||'http://127.0.0.1:8892')+'/index.html?qa=1'+(process.env.BAXTER_CHECK?'':'&part=99'),{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA);
 if(process.env.BAXTER_CHECK){await p.locator('#menuStory').click();await wait(()=>__chapterOneQA.gaitState().role==='reed'&&__chapterOneQA.campaignState().chapter===21);}else{await wait(()=>__chapterOneQA.gaitState().role==='ben');await p.keyboard.press('Digit2');await wait(()=>__chapterOneQA.gaitState().role==='reed');}
 await wait(()=>document.getElementById('reedLabLaunch')&&!document.getElementById('reedLabLaunch').hidden);
 await p.keyboard.press('Escape');await p.waitForSelector('#mainMenu:not([hidden])');assert.match(await p.locator('#menuChallenge').textContent(),/REED: FIELD LAB/);
 await p.locator('#menuChallenge').click();await wait(()=>__chapterOneQA.reedLabState()?.nodes.length===3);
 const nodes=(await state()).nodes;console.log('LAB SITE',nodes.map(q=>q.pad));
 for(const node of nodes){
  // QA positions in the close approach lane only; real movement enters observation pad.
  const offset=node.pad.z+2.1;await p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z+2.1,0,0),node.pad);
  await wait(()=>!__chapterOneQA.reedLabState().reachable);console.log('APPROACH START',await p.evaluate(()=>__chapterOneQA.gaitState().position));
  await p.keyboard.down('w');try{await wait(()=>__chapterOneQA.reedLabState().reachable)}finally{await p.keyboard.up('w')}
  await p.waitForTimeout(200);assert((await state()).reachable);console.log('PAD REACHED',await p.evaluate(()=>__chapterOneQA.gaitState().position));
  await p.keyboard.down('g');try{
   await wait(()=>__chapterOneQA.reedLabState().stage==='tune');
   const scan=await state();assert(scan.extension>.84);const pose=await p.evaluate(()=>__chapterOneQA.reedLabPose());if(pose.continuous){assert(pose.maxReach>2,'actual glove mesh reaches outward');const target=scan.nodes[scan.index].terminal;assert(Math.hypot(pose.hand[0]-target.x,pose.hand[1]-target.y,pose.hand[2]-target.z)<.55,JSON.stringify({pose,target}));}else assert.equal(pose.armVisible,false);
   if(process.env.SCREENSHOT_DIR&&node.index===0){
    const url=await p.evaluate(()=>__chapterOneQA.gaitCapture());fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'reed-lab-extended.png'),Buffer.from(url.split(',')[1],'base64'));
   }
   // Holding alone cannot complete the first sample, even if the glyph is correct.
   assert.equal((await state()).step,0);
  }finally{await p.keyboard.up('g')}
  await wait(()=>__chapterOneQA.reedLabState().extension<.012);const release=await p.evaluate(()=>__chapterOneQA.reedLabPose());assert.equal(release.stretch,1);assert.ok(release.morph<.01,'ordinary arm geometry restored');assert.ok(Math.hypot(...release.elbow.map((v,i)=>v-release.shoulder[i]))<.44,'ordinary arm bones restored');assert.equal(release.armVisible,true);
  const pattern=(await state()).nodes[node.index].signature;assert(pattern.length>=2);console.log('SCANNED',node.index,pattern);
  if(node.index===0){await choose((pattern[0]+1)%4);await holdUntil(()=>__chapterOneQA.reedLabState().errors===1);assert.equal((await state()).step,0)}
  for(const [j,channel] of pattern.entries()){
   await choose(channel);await holdUntil(({i,j})=>{const s=__chapterOneQA.reedLabState();return s.index>i||s.step>j;},{i:node.index,j});
  }
  const s=await state();assert.equal(s.index,node.index+1);assert(s.nodes[node.index].done);console.log('CALIBRATED',node.index,s.elapsed);if(process.env.FIRST_ONLY){console.log('PASS first actual experiment and continuous arm/retraction');assert.deepEqual(errors,[]);return;}
 }
 const s=await state();assert(s.complete);assert.equal(s.errors,1);assert.equal(s.nodes.filter(q=>q.done).length,3);
 console.log('RESEARCH COMPLETE',s.elapsed,'mismatches',s.errors);
 assert.equal(await p.locator('#lift').textContent(),'LIFT');
 // Replay then leave the lab through real menu controls.
 await p.keyboard.press('Escape');await p.waitForSelector('#mainMenu:not([hidden])');await p.locator('#menuChallenge').click();await wait(()=>__chapterOneQA.reedLabState()?.complete===false);await p.keyboard.press('Escape');await p.waitForSelector('#mainMenu:not([hidden])');await p.locator('#menuChallenge').click();await wait(()=>__chapterOneQA.reedLabState()===null);
 if(process.env.BAXTER_CHECK){assert.equal(await p.evaluate(()=>__chapterOneQA.campaignState().chapter),21);await p.locator('#reedLabLaunch').click();await wait(()=>!!__chapterOneQA.reedLabState());await p.keyboard.down('t');await wait(()=>__chapterOneQA.gaitState().role!=='reed');await p.keyboard.up('t');await wait(()=>__chapterOneQA.reedLabState()===null);assert.equal(await p.evaluate(()=>__chapterOneQA.campaignState().chapter),21);console.log('BAXTER RESUME & SWITCH CANCEL PASS');}
 assert.equal(await p.locator('#reedLabControls').count(),0);assert.deepEqual(errors,[]);console.log('PASS actual WebGL Reed scientific extension, real movement, wrong/matching wavelength inputs, all three experiments and replay/cancel.');
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
