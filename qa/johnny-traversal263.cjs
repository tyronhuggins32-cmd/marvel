const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:2,isMobile:true,hasTouch:true});p.setDefaultTimeout(180000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad263=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad263?[window.pad263]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:180000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const control=async(x,z,pressed=[])=>p.evaluate(({x,z,pressed})=>{window.pad263={id:'QA standard PS5',mapping:'standard',connected:true,axes:[x,z,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:pressed.includes(i),value:Number(pressed.includes(i))}))}},{x,z,pressed});
 const state=()=>p.evaluate(()=>({a:__chapterOneQA.aerialPoseState(),s:__chapterOneQA.snapshot()}));
 const shot=async name=>{const q=await p.evaluate(()=>{const image=__chapterOneQA.gameplayFrame230();return {image,stats:__chapterOneQA.performance262(),a:__chapterOneQA.aerialPoseState(),s:__chapterOneQA.snapshot()}});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(name,q.a.label,q.a.family,q.s.speed,q.stats.draws);assert(q.stats.draws.calls>0&&q.stats.draws.pixels>0);return q;};
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded',timeout:180000});console.log('DOM');await wait(()=>!!__chapterOneQA?.aerialPoseState);console.log('READY');
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,60,30,Math.PI)});await wait(()=>__chapterOneQA.aerialPoseState().flight);assert.equal((await state()).a.count,80);
 // Render the actual game with representative authoring families. The pure
 // module suite verifies all 80; this preview checks 8 live skeleton states.
 for(const i of (process.env.QUICK?[]:[0,13,36,43,51,57,61,68,73,79])){
  await p.evaluate(i=>__chapterOneQA.previewAerialPose(i),i);await wait(i=>__chapterOneQA.aerialPoseState().selected===i,i);await p.waitForTimeout(450);
  const a=(await state()).a;assert.equal(a.selected,i);assert(a.pose.hip.every(Number.isFinite)&&a.pose.shoulder.every(Number.isFinite));const r=await p.evaluate(i=>__chapterOneQA.aerialClipCapture263(i,.65,1.0),i);fs.writeFileSync(path.join(out,'clip-'+i+'.png'),Buffer.from(r.image.split(',')[1],'base64'));console.log('RIG',i,r.state.label,r.state.pose.bodyPitch);
 }
 await p.evaluate(()=>{__chapterOneQA.previewAerialPose(null);__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,60,30,Math.PI)});
 await control(0,-1);await wait(()=>__chapterOneQA.snapshot().speed>10);await shot('cruise');
 await control(1,0);await wait(()=>Math.abs(__chapterOneQA.aerialPoseState().traversal.roll)>.05);await shot('bank');
 await control(1,0,[4]);await wait(()=>__chapterOneQA.aerialPoseState().family==='trick');await shot('stunt');
 await control(0,0,[11]);await wait(()=>__chapterOneQA.aerialPoseState().traversal.brake&&__chapterOneQA.snapshot().speed<3);await shot('brake');
 await control(0,0);await p.evaluate(()=>__chapterOneQA.goToObjective(0,60,30,Math.PI));
 await control(0,-1,[1]);await wait(()=>!__chapterOneQA.aerialPoseState().traversal.dive);
 await control(0,-1);await p.waitForTimeout(50);await control(0,-1,[1]);await wait(()=>__chapterOneQA.aerialPoseState().traversal.dive);await wait(()=>__chapterOneQA.aerialPoseState().traversal.carry>2);await shot('dive');const frame=await p.evaluate(()=>__chapterOneQA.flightFrame263());console.log('DIVE FRAMING',frame);assert(Math.abs(frame.screen[1][0])<.85&&Math.abs(frame.screen[1][1])<.85,'chest stays in frame');await control(0,-1);await wait(()=>!__chapterOneQA.aerialPoseState().traversal.dive);const carried=await state();assert(carried.a.traversal.carry>0);await shot('exit-dive');await control(0,0);
 await p.evaluate(()=>{__chapterOneQA.startFlight(4);__chapterOneQA.goToObjective(0,-70,37,Math.PI)});
 await control(0,-1);await wait(()=>__chapterOneQA.snapshot().speed>55&&__chapterOneQA.aerialPoseState().nova.samples>20);const nova=await shot('nova');assert(nova.a.nova.triangles>0);await control(0,0,[11]);await wait(()=>__chapterOneQA.snapshot().speed<3);await control(0,0);console.log('SKY FLOW',nova.a.skyFlow);
 const city=await p.evaluate(()=>__chapterOneQA.beginManhattanPart4());assert(city.anchors.sky.length===11);await wait(()=>__chapterOneQA.aerialPoseState().flight);await control(0,-1);await wait(()=>__chapterOneQA.snapshot().speed>9);await shot('manhattan-flight');await control(0,0);
 assert.deepEqual(errors,[]);console.log('PASS actual representative 10 clip rig render, analog cruise, camera bank, L1 trick, R3 brake, double Circle dive, momentum exit. Sample render, not device FPS.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
