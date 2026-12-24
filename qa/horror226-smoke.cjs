const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),st=()=>p.evaluate(()=>__storyQA.crossingState225()),snap=()=>p.evaluate(()=>__storyQA.snapshot());
 const shot=async(name)=>p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});
 await p.goto(process.env.BASE+'/story.html?qa=1&part=3',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA?.snapshot().state==='ready'&&__storyQA.snapshot().part===3);
 let realWalk=false;const ids=[];
 for(let i=5;i<14;i++){
  await wait(()=>!__storyQA.snapshot().talking&&__storyQA.inputReady224());await p.evaluate(()=>__storyQA.moveToTarget());await p.waitForTimeout(280);await p.locator('#interact').click({force:true});await wait(()=>document.querySelector('#townDialogue:not([hidden])'));
  await p.locator('#townDialogue button').first().click({force:true});
  if([5,6,7,8,9,10,12,13].includes(i)){
   await wait(()=>__storyQA.crossingState225()?.active);
   for(let k=0;k<5;k++){
    const q=await st();if(!q.active)break;const a=q.point;ids.push(a.id);
    if(a.id==='night-mirror'){
     const prev=await snap();const dx=a.x-prev.x,dz=a.z-prev.z,heading=Math.atan2(-dx,-dz);await p.evaluate(({x,z,h})=>__storyQA.inspectTownPoint(x,z,h),{x:prev.x,z:prev.z,h:heading});await p.keyboard.down('w');
     try{await wait(({x,z})=>Math.hypot(__storyQA.snapshot().x-x,__storyQA.snapshot().z-z)<.73,a)}finally{await p.keyboard.up('w');}
     const after=await snap();assert(Math.hypot(after.x-prev.x,after.z-prev.z)>.6);realWalk=true;
    }else{
     const angle=Math.atan2(a.x-a.object[0],a.z-a.object[2]);await p.evaluate(([x,z,angle])=>__storyQA.inspectTownPoint(x,z,angle),[a.x,a.z,angle]);
    }
    await wait(()=>__storyQA.inputReady224());
    if(a.mode!=='observe'){await wait(()=>__storyQA.crossingState225().dwell>.1);await shot(a.id);await p.locator('#interact').click({force:true});}
    else if(a.id==='night-lamp'||a.id==='night-mirror'||a.id==='second-mirror'){await shot(a.id);}
    await wait(id=>__storyQA.crossingState225().completed.includes(id),a.id);console.log('SITE',a.id,(await snap()).mood);
   }
  }
  await wait(b=>__storyQA.snapshot().beat===b+1,i);console.log('BEAT',i+1,(await snap()).mood);
  if(i===10){await wait(()=>__storyQA.snapshot().chase);await shot('night-street');}
  if(i===13){await wait(()=>__storyQA.crossingState225().horror.growth);await p.waitForTimeout(3200);await shot('call-finale');}
 }
 await wait(()=>__storyQA.snapshot().finished);assert.equal(ids.length,11);assert(realWalk);assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>localStorage.getItem('ff17.chapter1.part3')),'complete');await shot('handoff');console.log('PASS 9 beats, 11 in-world actions, real nightmare walk, call finale and persisted Part Three completion',await snap());
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA);
 assert.match(await p.locator('#menuStory').innerText(),/CONTINUE.*(CHAPTER ONE|Annual 17.*Flame On)/i);await p.locator('#menuStory').click({force:true});
 await wait(()=>__chapterOneQA.continuity().part4Approach);await shot('johnny-handoff');
 console.log('PASS live story checkpoint resumes Part Four as Johnny',await p.evaluate(()=>__chapterOneQA.continuity()));assert.deepEqual(errors,[]);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
