/* Actual rendered opening route and real controls. Reposition only at segmented story checkpoints. */
const assert=require('node:assert/strict'),{chromium}=require('playwright'),path=require('node:path');
const {solveSharonInvestigation}=require('./solve-sharon-investigation.cjs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});let errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text());});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null,t=95000)=>p.waitForFunction(f,a,{timeout:t}),snap=()=>p.evaluate(()=>__storyQA.snapshot()),art=()=>p.evaluate(()=>__storyQA.strandedSurveyState224());
 const cap=async(n)=>{if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png')});};
 await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA&&document.body.dataset.renderState==='ready');await cap('01-sunlit-roadster');
 for(const [name,title] of [['Inspect engine','LOOK UNDER THE HOOD'],['Check road map','FIND KING’S CROSSING'],['Flag down truck',null],['Collect satchel',null],['Climb farm fence',null]]){
  await wait(n=>__storyQA.openingTarget()===n,name);
  await p.evaluate(()=>__storyQA.moveToOpeningTarget());await p.waitForTimeout(420);
  if(name==='Flag down truck'){await wait(()=>__storyQA.openingTarget()===null);await p.keyboard.down('KeyE');await p.waitForTimeout(1000);await p.keyboard.up('KeyE');}
  else{await wait(()=>__storyQA.inputReady224());await p.locator('#interact').click({force:true});if(title)await solveSharonInvestigation(p,{expected:title});}
  await wait(n=>__storyQA.openingTarget()!==n,name);console.log('beat',name,(await snap()).openingIndex);
  if(name==='Climb farm fence')await wait(()=>__storyQA.snapshot().stage===4);
 }
 for(const stage of [5,6]){
  await wait(n=>__storyQA.snapshot().openingIndex===n,stage);const targets=(await art()).targets;
  for(let i=0;i<targets.length;i++){
   const q=targets[i];if(stage===5&&i===1){
    // Real locomotion from first standing position to adjacent clue (southwest
    // in the QA fixture's zero-yaw view), then release to observe.
    await p.keyboard.down('KeyW');await p.keyboard.down('KeyA');
    await wait(v=>{const z=__storyQA.snapshot();return Math.hypot(z.x-v.x,z.z-(v.z+145))<1.0},q);
    await p.keyboard.up('KeyW');await p.keyboard.up('KeyA');
   }else await p.evaluate(id=>__storyQA.moveToSurvey224(id),q.id);
   await wait(v=>__storyQA.snapshot().openingIndex!==v.stage||__storyQA.strandedSurveyState224().found.includes(v.id),{stage,id:q.id});
   console.log('field observation',q.id,await art());
   if(i===0)await cap(stage===5?'02-crop-row':'03-irrigation');
  }
 }
 await wait(()=>__storyQA.openingTarget()==='Speak with farmer');await p.evaluate(()=>__storyQA.moveToOpeningTarget());await p.waitForTimeout(420);await wait(()=>__storyQA.inputReady224());await p.locator('#interact').click({force:true});await solveSharonInvestigation(p,{expected:'THE FARMER'});await wait(()=>__storyQA.snapshot().part===2);await cap('04-kings-crossing');const end=await snap();assert.equal(end.openingIndex,8);assert.equal(end.clues,8);assert.deepEqual(errors,[]);console.log('PASS rendered Stranded engine/map, passing truck, packing, fence climb, six continuous observations, farmer dialogue and Part2 transition',end);
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
