// Actual free-roam portrait WebGL. Capture gameplay animation frames, not
// detached model turntables. Input and visuals only; no attack/damage tests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPad?[window.__testPad]:[]})});
 for(const [url,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null,t=90000)=>p.waitForFunction(f,a,{timeout:t}),state=()=>p.evaluate(()=>({...__chapterOneQA.benArcadeState(),gait:__chapterOneQA.gaitState().pose})),
 place=(x,z,h=0)=>p.evaluate(([x,z,h])=>__chapterOneQA.goToObjective(x,z,0,h),[x,z,h]);
 const capture=async(name,angle=.72)=>{if(process.env.SCREENSHOT_DIR){const u=await p.evaluate(a=>__chapterOneQA.thingModelCapture(a,false),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(u.split(',')[1],'base64'));}};
 await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await wait(()=>window.__chapterOneQA?.benArcadeState);await p.locator('#menuPlay').click();await wait(()=>__chapterOneQA.benArcadeState().active&&document.body.classList.contains('benFreeRoam'));
 await place(0,-10);await wait(()=>{const s=__chapterOneQA.benArcadeState();return s.bodyScale[0]>1.06&&s.grounded&&Math.abs(s.groundContact)<.05});
 const model=await p.evaluate(()=>__chapterOneQA.thingSculptState());assert(model.model.includes('1.93 refined classic')&&model.independent);console.log('REFINED CLASSIC',model,await state());await capture('model-front',0);await capture('model-side',Math.PI/2);
 const walkFrames=[],runFrames=[];
 for(const [isRun,frames] of [[false,walkFrames],[true,runFrames]]){
  await place(0,-30);if(isRun)await p.keyboard.down('ShiftLeft');await p.keyboard.down('w');
  await wait(r=>{const s=__chapterOneQA.gaitState(),a=__chapterOneQA.benArcadeState();return s.grounded&&s.pose.motion>.78&&(r?s.pose.run>.75:s.pose.run<.22)&&Math.abs(a.groundContact)<.06},isRun);
  // Four samples from different parts of the same continuous cycle.
  for(const [i,lo,hi] of [[0,.00,.24],[1,.25,.49],[2,.50,.74],[3,.75,.999]]){
   const frame=await p.waitForFunction(([lo,hi,r,save])=>{const s=__chapterOneQA.gaitState(),a=__chapterOneQA.benArcadeState(),q=s.pose.phase;if(!(q>=lo&&q<=hi&&s.pose.motion>.65&&(r?s.pose.run>.7:s.pose.run<.3)&&Math.abs(a.groundContact)<.08))return false;return {a:{...a,gait:s.pose},image:save?__chapterOneQA.thingModelCapture(Math.PI/2,false):null};},[lo,hi,isRun,!!process.env.SCREENSHOT_DIR],{timeout:90000});const {a,image}=await frame.jsonValue();await frame.dispose();frames.push(a.joints);console.log(isRun?'RUN FRAME':'WALK FRAME',i,a.gait.phase,a.speed,a.groundContact,a.gaitMode,a.joints);if(image)fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,(isRun?'run':'walk')+i+'.png'),Buffer.from(image.split(',')[1],'base64'));
  }
  await p.keyboard.up('w');if(isRun)await p.keyboard.up('ShiftLeft');await wait(()=>{const a=__chapterOneQA.benArcadeState();return a.speed<.12&&a.gaitMode==='idle'&&Math.abs(a.groundContact)<.06});
  assert(frames.some((j,i)=>i>0&&j.some((v,k)=>Math.abs(v-frames[0][k])>.14)));
 }
 assert(walkFrames.some((j,i)=>j.some((v,k)=>Math.abs(v-runFrames[i][k])>.1)));
 await place(0,-34);await p.keyboard.down('q');await wait(()=>__chapterOneQA.benArcadeState().bracePhase==='gather');console.log('BRACE GATHER',await state());await wait(()=>{const s=__chapterOneQA.benArcadeState();return s.bracePhase==='stone brace'&&s.braceWeight>.9&&s.grounded&&Math.abs(s.groundContact)<.08});const brace=await state();console.log('BRACE HOLD',brace);await capture('brace-front',0);await capture('brace-side',Math.PI/2);await p.keyboard.up('q');
 await wait(()=>{const a=__chapterOneQA.benArcadeState();return a.bracePhase==='idle'&&a.braceWeight===0&&Math.abs(a.groundContact)<.08});console.log('BRACE RELEASE',await state());
 const gesture=buttons=>p.evaluate(buttons=>{window.__testPad={id:'QA standard controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0,touched:buttons.includes(i)}))}},buttons);
 await gesture([6]);await wait(()=>{const a=__chapterOneQA.benArcadeState();return document.body.classList.contains('gamepad')&&a.bracePhase==='stone brace'&&a.braceWeight>.9});console.log('EMULATED CONTROLLER BRACE',await state());
 await gesture([]);await p.evaluate(()=>window.__testPad=null);await wait(()=>__chapterOneQA.benArcadeState().braceWeight===0);
 assert.deepEqual(errors,[]);console.log('PASS live portrait: modest classic anatomy scale, distinct walking/running joint cycles and planted contact, block gather/hold/release, controller animation; no page or shader errors.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
