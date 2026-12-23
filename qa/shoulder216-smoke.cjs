const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const mobile=process.env.MOBILE==='1',b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:mobile?{width:844,height:390}:{width:850,height:640},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad215=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad215?[window.pad215]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:65000}),state=()=>p.evaluate(()=>__chapterOneQA.sprintReferenceState215()),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad215={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
 const capture=async(role,n,angle)=>{const im=await p.evaluate(a=>__chapterOneQA.gaitCapture(a),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,role+'-'+n+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.sprintReferenceState215);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
 await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));
 for(const role of ['Johnny']){
  if((await state()).active!==role){await set([0,0,0,0],[9]);await wait(role=>__chapterOneQA.sprintReferenceState215().active===role,role);await set([0,0,0,0]);}
  await p.evaluate(()=>__chapterOneQA.goToObjective(0,110,0,0));await wait(()=>__chapterOneQA.gaitState().grounded);
  await set([0,-1,0,0]);await wait(()=>__chapterOneQA.sprintReferenceState215().speed>1.5);
  const walk=await state();await set([0,0,0,0]);await wait(()=>__chapterOneQA.sprintReferenceState215().speed<.4);
  await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await set([0,-1,0,0],[10]);
  await wait(role=>{const q=__chapterOneQA.sprintReferenceState215(),r=q[role.toLowerCase()];return q.active===role&&q.speed>3.8&&r?.reference>.58&&r?.run>.75},role);
  let first=await p.evaluate(()=>__chapterOneQA.gaitState());assert(first.visible&&first.grounded&&first.joints.every(Number.isFinite));
  console.log('ACTIVE',role,'ordinary walk',walk.speed,'RUN',await state());
  // Record actual rendered-frame joint samples without extra render calls.
  const snapshots=await p.evaluate(role=>new Promise(resolve=>{const shots=[],start=performance.now();function sample(){const q=__chapterOneQA.sprintReferenceState215(),r=q[role.toLowerCase()],g=__chapterOneQA.gaitState();if(g.grounded&&q.speed>3.4&&r?.reference>.48)shots.push({phase:r.phase,pose:r,joints:g.joints});if(shots.length>=12||performance.now()-start>9500){resolve(shots);return;}requestAnimationFrame(sample)}requestAnimationFrame(sample)}),role);
  assert(snapshots.length>=2,role+" actual stride samples "+JSON.stringify(snapshots));assert(snapshots.every(q=>q.joints.every(Number.isFinite)));
  assert(snapshots.some(q=>q.joints.some((v,i)=>Math.abs(v-snapshots[0].joints[i])>.10)),role+" moving limbs");
  const before=await p.evaluate(()=>__chapterOneQA.gaitState());await capture(role,'run-side',Math.PI/2);await capture(role,'run-front',0);await capture(role,'run-rear',Math.PI);
  await wait(({role,before})=>{const q=__chapterOneQA.sprintReferenceState215(),r=q[role.toLowerCase()],g=__chapterOneQA.gaitState();return q.speed>3&&r?.reference>.48&&g.joints.some((v,i)=>Math.abs(v-before.joints[i])>.13)}, {role,before});await capture(role,'run-three-quarter',.85);
  await set([0,0,0,0]);await wait(()=>__chapterOneQA.sprintReferenceState215().speed<.35);await capture(role,'settle',.85);
 }
 // Sharon's existing story movement, using the original R2 run mapping.
 await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA?.snapshot().state==='ready');
 await set([.85,0,0,0],[7]);await wait(()=>__storyQA.snapshot().speed>3.9&&Number(document.body.dataset.sharonSprintReference)>.55);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'Sharon-run.png')});for(const [angle,name] of [[0,'rear'],[Math.PI/2,'side'],[Math.PI,'front'],[2.4,'three-quarter']]){const im=await p.evaluate(a=>__storyQA.armCapture216(a),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'Sharon-'+name+'.png'),Buffer.from(im.split(',')[1],'base64'));}console.log('SHARON BONES',await p.evaluate(()=>__storyQA.armState216()));console.log('SHARON',await p.evaluate(()=>({ref:document.body.dataset.sharonSprintReference,clip:document.body.dataset.sharonRun,position:__storyQA.snapshot()})));
 await set([0,0,0,0]);await wait(()=>__storyQA.snapshot().speed<.35);
 assert.deepEqual(errors,[]);console.log('PASS Johnny and Sharon running from simulated standard-controller input; rendered multiple phases and stopping.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
