// Same in-game camera, inputs and phase samples before/after. No scripted
// movement beyond placing Johnny on an open, flat town street.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:620},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});
 const save=async(name,fn,args)=>{const im=await p.evaluate(fn,args);assert(im.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 const normal=async name=>save(name,()=>__chapterOneQA.johnnyNormalCapture233());
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.johnnyFaceCapture);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.keyboard.press('3');await wait(()=>__chapterOneQA.snapshot().torchActive);if(await p.evaluate(()=>__chapterOneQA.torchHeadState().flameEnabled)){await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');}await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().humanVisible>0);console.log('initialized real hero switch');
 await normal('idle-normal');await save('neck-rear',a=>__chapterOneQA.johnnyFaceCapture(a),Math.PI);await save('neck-profile',a=>__chapterOneQA.johnnyFaceCapture(a),Math.PI/2);
 const metrics=[];
 const phaseFrame=async(kind,i,target)=>{await wait(([kind,target])=>{const s=__chapterOneQA.sprintReferenceState215();return s.active==='Johnny'&&s.speed>1.1&&s.johnny.motion>.65&&(kind==='run'?s.johnny.run>.80:s.johnny.run<.35)&&Math.abs(s.johnny.phase-target)<.10},[kind,target]);
  const q=await p.evaluate(()=>({motion:__chapterOneQA.sprintReferenceState215(),gait:__chapterOneQA.gaitState()}));metrics.push({kind,i,...q});fs.writeFileSync(path.join(out,'motion-metrics.json'),JSON.stringify(metrics,null,2));await save(kind+'-phase'+i,a=>__chapterOneQA.gaitCapture(a),Math.PI/2);};
 await p.keyboard.down('w');await wait(()=>__chapterOneQA.snapshot().speed>1.1);await normal('walk-normal');
 for(const [i,t] of [.12,.37,.62,.87].entries())await phaseFrame('walk',i,t);
 await save('walk-neck',a=>__chapterOneQA.johnnyFaceCapture(a),Math.PI);await p.keyboard.down('Shift');await wait(()=>__chapterOneQA.sprintReferenceState215().johnny.run>.80);await normal('run-normal');
 for(const [i,t] of [.12,.37,.62,.87].entries())await phaseFrame('run',i,t);
 await save('run-neck',a=>__chapterOneQA.johnnyFaceCapture(a),Math.PI);await p.keyboard.down('d');await wait(()=>Math.abs(__chapterOneQA.sprintReferenceState215().johnny.lateral)>.1||__chapterOneQA.snapshot().speed>2);await normal('turn-normal');await p.keyboard.up('d');await p.keyboard.up('Shift');await p.keyboard.up('w');await wait(()=>__chapterOneQA.snapshot().speed<.25);await normal('stop-normal');
 if(!process.env.SKIP_FLAME){await p.evaluate(()=>__chapterOneQA.setTorchForm(true));await wait(()=>__chapterOneQA.torchHeadState().jBurningHeadVisible&&__chapterOneQA.torchTakeoffState().aura.level>.9);assert(await p.evaluate(()=>__chapterOneQA.torchTakeoffState().aura.burningFace));await save('flame',a=>__chapterOneQA.torchPortrait(a),.65);await p.evaluate(()=>__chapterOneQA.setTorchForm(false));await wait(()=>!__chapterOneQA.torchHeadState().jBurningHeadVisible);await normal('restored-normal');}
 fs.writeFileSync(path.join(out,'motion-metrics.json'),JSON.stringify(metrics,null,2));assert.deepEqual(errors,[]);console.log('PASS actual game normal camera, matched neck and gait phase frames, walk/run/stop/turn and flame restore',metrics.length);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
