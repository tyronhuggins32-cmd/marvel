const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:750,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad221=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad221?[window.pad221]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad221={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
 const capture=async(label,angle)=>{const im=await p.evaluate(a=>__chapterOneQA.gaitCapture(a),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,label+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 const shot=async label=>{await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,label+'.png')})};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.sprintReferenceState215);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));console.log('integrated game loaded');
 const wall=await p.evaluate(()=>__chapterOneQA.scenicWallFixture222(false));assert(wall);console.log('Ben wall',wall);
 await set([0,-1,0,0]);await wait(()=>__chapterOneQA.scenicContactState222().count>0);await capture('Ben-bump',-Math.PI/2);
 const ben=await p.evaluate(()=>__chapterOneQA.scenicContactState222());console.log('Ben collision',ben);assert.equal(ben.duration,.48);
 await set([0,0,0,0]);await wait(()=>__chapterOneQA.scenicContactState222().remaining===0);await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await set([0,-1,0,0]);await wait(()=>__chapterOneQA.parkedState218().speed>1.5);await capture('Ben-shorts-front',0);await capture('Ben-shorts-side',Math.PI/2);await set([0,0,0,0]);
 const fw=await p.evaluate(()=>__chapterOneQA.scenicWallFixture222(true));assert(fw);console.log('Torch wall',fw);
 await set([0,-1,0,0]);await wait(()=>__chapterOneQA.scenicContactState222().count>1);
 const johnny=await p.evaluate(()=>__chapterOneQA.scenicContactState222());console.log('Torch collision',johnny);assert.equal(johnny.duration,1);assert(johnny.flying);assert(johnny.speed<.01);
 await capture('Torch-stagger',-Math.PI/2);await set([0,0,0,0]);await wait(()=>__chapterOneQA.scenicContactState222().remaining===0);
 await set([0,1,0,0]);await wait(()=>__chapterOneQA.scenicContactState222().speed>3);await capture('Torch-recovered',.85);
 await set([0,0,0,0]);await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,120,7,0)});
 await wait(()=>__chapterOneQA.torchFallState222().flying&&!__chapterOneQA.torchFallState222().grounded);
 await p.evaluate(()=>{const pad=b=>({id:'QA standard',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:i===0&&b,touched:i===0&&b,value:i===0&&b?1:0}))});
 window.pad221=pad(true);requestAnimationFrame(()=>{window.pad221=pad(false);requestAnimationFrame(()=>{window.pad221=pad(true);requestAnimationFrame(()=>{window.pad221=pad(false);});});});});
 await wait(()=>__chapterOneQA.torchFallState222().gliding);await set([0,-.6,0,0]);await wait(()=>__chapterOneQA.torchFallState222().poseName==='Skydiving glide');await capture('Torch-skydiving',Math.PI/2);const gl=await p.evaluate(()=>__chapterOneQA.torchFallState222());console.log('gliding',gl);assert(!gl.flying&&gl.dropCount>0);
 await wait(()=>__chapterOneQA.torchFallState222().position[2]<118);await set([0,0,0,0]);await wait(()=>__chapterOneQA.torchFallState222().grounded&&__chapterOneQA.torchFallState222().landCount>0);await wait(()=>{const f=__chapterOneQA.torchFallState222();return f.landing>.40&&f.landing<.70});await capture('Torch-hero-landing',Math.PI/2);
 assert.deepEqual(errors,[]);console.log('PASS ordinary walking collision, aerial stagger/recovery, rendered cloth, double-tap glide and landing');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
