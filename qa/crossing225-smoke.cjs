const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:360},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),st=()=>p.evaluate(()=>__storyQA.crossingState225()),snap=()=>p.evaluate(()=>__storyQA.snapshot());
 const shot=async(name)=>p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});
 await p.goto(process.env.BASE+'/story.html?qa=1&part=2',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA?.snapshot().state==='ready'&&__storyQA.snapshot().part===2);
 const modes=new Set(),ids=[];let walkConfirmed=false;
 for(let i=0;i<(process.env.QUICK225?2:5);i++){
  await wait(()=>!__storyQA.snapshot().talking&&__storyQA.inputReady224());await p.evaluate(()=>__storyQA.moveToTarget());await p.waitForTimeout(230);
  await p.locator('#interact').click({force:true});await wait(()=>document.querySelector('#townDialogue:not([hidden])'));if(i===0||i===1||i===2||i===3)await shot('dialog-'+i);
  const choices=await p.locator('#townDialogue button').count();if(i<4)assert(choices>=3);await p.locator('#townDialogue button').nth(i===0?2:0).click({force:true});
  if(i<4){
   await wait(()=>__storyQA.crossingState225()?.active);
   for(let k=0;k<4;k++){
    const q=await st();if(!q.active)break;const a=q.point;ids.push(a.id);modes.add(a.mode);
    if(a.id==='room-key'){
     const prev=await snap();assert(Math.abs(prev.x-a.x)<.9);const dz=a.z-prev.z;
     // Set the test camera only (no relocation) then travel to the neighboring key with real WASD.
     await p.evaluate(({x,z})=>__storyQA.inspectTownPoint(x,z,0),{x:prev.x,z:prev.z});
     const key=dz<0?'w':'s';await p.keyboard.down(key);
     try{await wait(({x,z})=>Math.hypot(__storyQA.snapshot().x-x,__storyQA.snapshot().z-z)<.65,a)}finally{await p.keyboard.up(key);}
     const after=await snap();assert(Math.hypot(after.x-prev.x,after.z-prev.z)>.4);walkConfirmed=true;
    }else{
     const angle=Math.atan2(a.x-a.object[0],a.z-a.object[2]);
     await p.evaluate(([x,z,angle])=>__storyQA.inspectTownPoint(x,z,angle),[a.x,a.z,angle]);
    }
    await wait(()=>__storyQA.inputReady224());
    if(a.mode!=='observe'){
     await wait(()=>__storyQA.crossingState225().dwell>.10);if(a.id==='guestbook'||a.id==='meal')await shot(a.id);
     await p.locator('#interact').click({force:true});
    }
    await wait(id=>__storyQA.crossingState225().completed.includes(id),a.id);
    if(a.id==='police-slip'||a.id==='roadster'||a.id==='counter-menu')await shot(a.id);
    console.log('SITE',a.id,(await st()).completed.length);
   }
  }
  await wait(b=>__storyQA.snapshot().beat===b+1,i);console.log('BEAT',i+1,await st());
  if(i===1){
   const before=await st();await p.evaluate(()=>__storyQA.inspectTownPoint(7.3,10.5,0));await wait(()=>__storyQA.crossingState225().morph>=.75);await shot('shapeshift-transition');await wait(()=>__storyQA.crossingState225().morph>=1.65);await shot('shapeshift-aftermath');console.log('MORPH',before.morph,(await st()).morph);
  }
 }
 if(process.env.QUICK225){assert(walkConfirmed);assert.equal(ids.length,3);assert.deepEqual(errors,[]);console.log('PASS indoor camera, hotel register and actual key walk');return;}
 await wait(()=>__storyQA.snapshot().part===3&&__storyQA.snapshot().mood==='night');await shot('part-three-transition');
 assert.equal(ids.length,7);assert(walkConfirmed);assert(modes.has('observe')&&modes.has('sign')&&modes.has('collect'));assert.equal((await st()).art.keyVisible,false);assert.equal((await st()).art.mealVisible,false);assert.equal((await snap()).health,100);assert.deepEqual(errors,[]);
 console.log('PASS all five Part Two beats, seven in-world actions, real adjacent movement, shapeshift and Part Three continuity');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
