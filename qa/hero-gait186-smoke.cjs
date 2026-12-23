const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:820,height:500},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.stack)});await p.addInitScript(()=>{localStorage.setItem("ff17.graphics.quality","performance");localStorage.setItem("ff17.art.style","clean")});
const deps={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
if(process.env.CDN_VENDOR)for(const [url,path] of Object.entries(deps))await p.route(url,r=>r.fulfill({path:require('node:path').join(process.env.CDN_VENDOR,path),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null,t=70000)=>p.waitForFunction(f,a,{timeout:t});const state=()=>p.evaluate(()=>__chapterOneQA.gaitState());
try{await p.goto((process.env.BASE||'http://127.0.0.1:8856')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await wait(()=>window.__chapterOneQA);
await p.locator('#menuStory').click();await wait(()=>__chapterOneQA.royalState()?.phase==='crisis');
for(const [hero,text] of [['ben','BEN'],['reed','REED'],['torch','JOHNNY'],['sue','SUE']]){
 await p.locator('#royalPanel button').filter({hasText:text}).click();await wait(id=>__chapterOneQA.gaitState().role===id,hero);console.log('ACTIVE',hero,await state());
 for(const running of [false,true]){
  await p.evaluate(()=>__chapterOneQA.goToObjective(4.8,21,0,0));
  const before=await state();if(running)await p.keyboard.down('ShiftLeft');
  await p.keyboard.down('w');
  await wait(({running,before})=>{const s=__chapterOneQA.gaitState();return s.visible&&s.grounded&&s.pose&&s.pose.motion>.78&&(running?s.pose.run>.78:s.pose.run<.18)&&Math.hypot(s.position[0]-before.position[0],s.position[2]-before.position[2])>.5;},{running,before});
  const mid=await state();await wait(old=>{const s=__chapterOneQA.gaitState();return s.joints.some((v,i)=>Math.abs(v-old[i])>.12)},mid.joints);
  const after=await state();assert.ok(after.joints.every(Number.isFinite));assert.notDeepEqual(after.joints,mid.joints);
  console.log('PASS',hero,running?'RUN':'WALK',after.pose,after.position,after.joints);
  if(process.env.SCREENSHOT_DIR){const img=await p.evaluate(()=>__chapterOneQA.gaitCapture());fs.writeFileSync(process.env.SCREENSHOT_DIR+'/hero186-'+hero+'-'+(running?'run':'walk')+'.png',Buffer.from(img.split(',')[1],'base64'));}
  await p.keyboard.up('w');if(running)await p.keyboard.up('ShiftLeft');
  await wait(()=>__chapterOneQA.gaitState().pose.motion<.45);
 }
}
assert.deepEqual(errors,[]);console.log('ALL HEROES independently rendered walk and run with live movement.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
