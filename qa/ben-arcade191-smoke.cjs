/* Actual WebGL game. Position fixtures only; exercise real keyboard, touch and
   emulated controller inputs. No target or damage tests: presentation and
   the virtual scenery-state distinction only. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:600,height:345},deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');window.__benPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__benPad?[window.__benPad]:[]})});
 for(const [url,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null,t=85000)=>p.waitForFunction(f,a,{timeout:t}),state=()=>p.evaluate(()=>__chapterOneQA.benArcadeState()),home=i=>p.evaluate(i=>__chapterOneQA.residenceState(i),i),shot=async n=>{if(process.env.SCREENSHOT_DIR)try{await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png'),timeout:90000})}catch(e){console.warn('Optional capture unavailable',e.message)}};
 await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});await wait(()=>window.__chapterOneQA?.benArcadeState);
 await p.evaluate(()=>__chapterOneQA.previewBenResidence(0));await wait(()=>__chapterOneQA.benArcadeState().active);
 const initial=await home(0),start=await state();assert.equal(initial.collapsed,false);const sculpture=await p.evaluate(()=>__chapterOneQA.thingSculptState?.());if(sculpture){assert.ok(sculpture.independent&&sculpture.bodyVertices>10000);console.log("CONNECTED SCULPT",sculpture)}
 await p.keyboard.down('ShiftLeft');await p.keyboard.down('w');
 await wait(n=>__chapterOneQA.benArcadeState().scuffs>n,start.scuffs);
 await p.keyboard.up('w');await p.keyboard.up('ShiftLeft');
 const scuffed=await home(0);assert.equal(scuffed.collapsed,false);assert.equal(scuffed.remaining,initial.remaining);assert.equal(scuffed.colliders,initial.colliders);assert.equal((await state()).uses,start.uses);
 console.log('ORDINARY SPRINT: cosmetic scuff; residence intact',scuffed,await state());await shot('sprint-scuff');
 await p.evaluate(()=>__chapterOneQA.previewBenResidence(0));await p.keyboard.down('w');await p.keyboard.down('b');await wait(n=>__chapterOneQA.benArcadeState().uses>n,start.uses);await p.keyboard.up('b');await wait(()=>__chapterOneQA.residenceState(0).collapsed);await p.keyboard.up('w');
 const broken=await home(0);assert.equal(broken.remaining,0);assert.equal(broken.visibleRoots,0);assert.equal(broken.colliders,0);assert(broken.rubbleVisible);console.log('DEDICATED KEY: existing virtual prop cleanup',broken,await state());await shot('dedicated');
 if(process.env.SHORT==='1'){assert.deepEqual(errors,[]);console.log('PASS short keyboard/scenery separation.');return;}
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,0,0,0));await wait(()=>__chapterOneQA.benArcadeState().smashTime===0);
 const labels=new Set(),observed=[];for(let i=0;i<3;i++){
  const before=await state();await p.keyboard.down('e');await wait(n=>__chapterOneQA.benArcadeState().punchIndex>n&&__chapterOneQA.benArcadeState().pose!=='idle',before.punchIndex);await p.keyboard.up('e');
  const s=await state();labels.add(s.pose);
  await wait(n=>{const a=__chapterOneQA.benArcadeState();return a.punchIndex===n&&a.accent&&a.poseWeight>.20&&a.joints.every(Number.isFinite)},s.punchIndex);
  const panel=await state();observed.push(panel.joints);assert(panel.face.every(Number.isFinite));console.log('COMIC POSE',panel.pose,panel.punchIndex,panel.phase,panel.joints,panel.face);
  if(i===1)await shot('comic-action');
  await wait(()=>{const a=__chapterOneQA.benArcadeState();return a.punchTime===0&&a.phase==='locomotion'&&a.poseWeight===0});

 }
 assert.equal(labels.size,3);assert(observed.some((a,i)=>i>0&&a.some((v,j)=>Math.abs(v-observed[0][j])>.1)));await wait(()=>__chapterOneQA.benArcadeState().cooldown===0);
 await p.evaluate(()=>__chapterOneQA.previewBenResidence(8));const pre=await state();
 const setPad=buttons=>p.evaluate(buttons=>{window.__benPad={id:'QA standard controller',mapping:'standard',connected:true,axes:[0,-1,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:buttons.includes(i),value:buttons.includes(i)?1:0,touched:buttons.includes(i)}))}},buttons);
 // L3 alone remains ordinary sprint; adding R1 is the separate effect.
 await setPad([10]);await wait(()=>document.body.classList.contains('gamepad'));assert.equal((await state()).uses,pre.uses);
 await setPad([5,10]);await wait(n=>__chapterOneQA.benArcadeState().uses>n,pre.uses);await wait(()=>__chapterOneQA.residenceState(8).collapsed);await setPad([]);await p.evaluate(()=>window.__benPad=null);
 const c=await home(8);assert.equal(c.visibleRoots,0);assert.equal(c.remaining,0);assert(c.rubbleVisible);console.log('CONTROLLER R1+L3: dedicated virtual scenery ability',c,await state());await shot('controller');
 assert.deepEqual(errors,[]);console.log('PASS actual WebGL: sprint scuff, separate keyboard/controller bulldoze, three distinct comic animation performances; no shader or page errors.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
