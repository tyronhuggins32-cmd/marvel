// Actual phone-shaped browser viewport, the same free-roam route as the
// recording. Position fixtures only; use genuine input for locomotion and
// animation. All action checks concern render state, not damage or targeting.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__benPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__benPad?[window.__benPad]:[]})});
 for(const [url,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null,t=90000)=>p.waitForFunction(f,a,{timeout:t}),state=()=>p.evaluate(()=>__chapterOneQA.benArcadeState()),place=(x,z,y=0,heading=0)=>p.evaluate(([x,z,y,heading])=>__chapterOneQA.goToObjective(x,z,y,heading),[x,z,y,heading]),capture=async (name,angle=.8,close=false)=>{if(process.env.SCREENSHOT_DIR){const u=await p.evaluate(([a,c])=>__chapterOneQA.thingModelCapture(a,c),[angle,close]);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(u.split(',')[1],'base64'));}};
 await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await wait(()=>window.__chapterOneQA?.benArcadeState);
 await p.locator('#menuPlay').click();await wait(()=>__chapterOneQA.benArcadeState().active&&document.body.classList.contains('benFreeRoam'));
 await place(0,0);await wait(()=>{const s=__chapterOneQA.benArcadeState();return s.grounded&&Math.abs(s.groundContact)<.06&&s.joints.every(Number.isFinite)});const sculpt=await p.evaluate(()=>__chapterOneQA.thingSculptState());assert(sculpt.model.includes('classic')&&sculpt.independent);
 console.log('RESTORED CLASSIC MODEL, actual portrait',sculpt,await state());await capture('classic-standing',0,false);
 let start=await state();await p.keyboard.down('w');await wait(q=>{const s=__chapterOneQA.benArcadeState(),g=__chapterOneQA.gaitState();return g.pose?.motion>.7&&g.pose.run<.2&&Math.hypot(s.position[0]-q[0],s.position[2]-q[2])>.6&&Math.abs(s.groundContact)<.06},start.position);
 const walk=await state();console.log('WALK CONTACT',walk.groundContact,walk.speed,walk.joints);await capture('walk');
 await p.keyboard.down('ShiftLeft');await wait(q=>{const s=__chapterOneQA.benArcadeState(),g=__chapterOneQA.gaitState();return g.pose?.run>.7&&Math.hypot(q[0]-s.position[0],q[2]-s.position[2])>.6&&Math.abs(s.groundContact)<.07},walk.position);console.log('RUN CONTACT',await state());await capture('run');await p.keyboard.up('w');await p.keyboard.up('ShiftLeft');await wait(()=>__chapterOneQA.benArcadeState().speed<.15);
 await place(0,0);await p.keyboard.down('Space');await wait(()=>__chapterOneQA.benArcadeState().jumpCharge>.64);await p.keyboard.up('Space');
 await wait(()=>__chapterOneQA.benArcadeState().airPhase==='launch'&&!__chapterOneQA.benArcadeState().grounded);console.log('CHARGED TAKEOFF',await state());
 await wait(()=>__chapterOneQA.benArcadeState().airPhase==='apex');console.log('APEX',await state());await capture('leap-apex');
 await wait(()=>__chapterOneQA.benArcadeState().airPhase==='descent');console.log('DESCENT',await state());
 await wait(()=>{const a=__chapterOneQA.benArcadeState();return a.grounded&&Math.abs(a.groundContact)<.07});console.log('LAND CONTACT',await state());
 const poses=new Set(),actualJoints=[];
 for(let i=0;i<3;i++){const prev=await state();await p.keyboard.down('e');await wait(n=>__chapterOneQA.benArcadeState().punchIndex>n,prev.punchIndex);await p.keyboard.up('e');await wait(()=>{const a=__chapterOneQA.benArcadeState();return a.phase==='comic-panel'&&a.poseWeight>.2&&a.accent});
  const a=await state();poses.add(a.pose);actualJoints.push(a.joints);console.log('ACTION',a.pose,a.phase,a.joints);if(i===1)await capture('action');
  await wait(()=>{const a=__chapterOneQA.benArcadeState();return a.punchTime===0&&a.poseWeight===0&&a.phase==='locomotion'});
 }
 assert(poses.size>=2);assert(actualJoints.some((j,i)=>i>0&&j.some((v,k)=>Math.abs(v-actualJoints[0][k])>.1)));
 const fol=await p.evaluate(()=>__chapterOneQA.foliageViewFixture());assert(fol.trees>0);await wait(()=>__chapterOneQA.benArcadeState().foliageHidden>0);console.log('TREE CAMERA CLEARANCE',await state());await place(0,0);await wait(()=>__chapterOneQA.benArcadeState().foliageHidden===0);console.log('FOLIAGE RESTORED');
 await p.evaluate(()=>__chapterOneQA.previewBenResidence(0));const initial=await p.evaluate(()=>__chapterOneQA.residenceState(0)),before=await state();await p.keyboard.down('ShiftLeft');await p.keyboard.down('w');await wait(n=>__chapterOneQA.benArcadeState().scuffs>n,before.scuffs);await p.keyboard.up('ShiftLeft');await p.keyboard.up('w');const intact=await p.evaluate(()=>__chapterOneQA.residenceState(0));assert.equal(intact.colliders,initial.colliders);assert(!intact.collapsed);console.log('SPRINT SCUFF ONLY',intact);
 await p.evaluate(()=>__chapterOneQA.previewBenResidence(0));const uses=(await state()).uses;
 const pad=buttons=>p.evaluate(buttons=>{window.__benPad={id:'QA standard controller',mapping:'standard',connected:true,axes:[0,-1,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0,touched:buttons.includes(i)}))}},buttons);
 await pad([10]);await wait(()=>document.body.classList.contains('gamepad'));assert.equal((await state()).uses,uses);
 await pad([5,10]);await wait(n=>__chapterOneQA.benArcadeState().uses>n,uses);await wait(()=>__chapterOneQA.residenceState(0).collapsed);await pad([]);await p.evaluate(()=>window.__benPad=null);
 const after=await p.evaluate(()=>__chapterOneQA.residenceState(0));assert(after.rubbleVisible&&after.remaining===0&&after.visibleRoots===0&&after.colliders===0);console.log('DEDICATED CONTROLLER INPUT PRESERVED',after);
 assert.deepEqual(errors,[]);console.log('PASS portrait WebGL: classic model, grounded gait, airborne phases, responsive animation and recovery, camera clearance, and distinct scenery input.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
