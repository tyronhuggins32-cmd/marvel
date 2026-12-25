const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});try{
 const p=await b.newPage({viewport:{width:620,height:450},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{console.error(e.stack);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:240000}),st=()=>p.evaluate(()=>__storyQA.crossingState225()),snap=()=>p.evaluate(()=>__storyQA.snapshot());
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});const shot=async name=>{await p.evaluate(()=>__storyQA.capturePursuit255());await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png'),timeout:60000});};
 await p.goto(process.env.BASE+'/story.html?qa=1&part=3&sampleRender=1',{waitUntil:'commit'});console.log('HTML');await wait(()=>window.__storyQA?.snapshot().state==='ready'&&__storyQA.snapshot().part===3);console.log('STORY READY');
 let realWalk=false;const ids=[],trials=[];
 async function solveTrial(key){await wait(k=>__storyQA.part3Flow258()?.trial?.key===k,key);await shot('trial-'+key);const sequence={'night-mirror':[1],'second-mirror':[2,0,1],'baxter-receiver':[1,2,4]}[key];
  // A wrong choice is non-punitive and does not advance.
  await p.evaluate(i=>document.querySelectorAll('#horrorTrial258 button')[i].click(),(sequence[0]+1)%((await p.evaluate(()=>__storyQA.part3Flow258().trial.choices))));assert.equal((await p.evaluate(()=>__storyQA.part3Flow258())).trial.step,0);
  for(const i of sequence)await p.evaluate(i=>document.querySelectorAll('#horrorTrial258 button')[i].click(),i);
  await wait(k=>__storyQA.part3Flow258().completed.includes(k),key);trials.push(key);console.log('TRIAL',key);
 }
 for(let i=5;i<14;i++){
  await wait(()=>!__storyQA.snapshot().talking&&__storyQA.inputReady224());await p.evaluate(()=>__storyQA.moveToTarget());await p.waitForTimeout(500);
  await p.evaluate(()=>document.querySelector('#interact').click());
  await wait(()=>!document.querySelector('#townDialogue').hidden||__storyQA.crossingState225()?.active);
  if(await p.evaluate(()=>!document.querySelector('#townDialogue').hidden))await p.evaluate(()=>document.querySelector('#townDialogue button').click());
  if([5,6,7,8,9,10,12,13].includes(i)){
   await wait(()=>__storyQA.crossingState225()?.active);
   for(let k=0;k<5;k++){
    const q=await st();if(!q.active)break;const a=q.point;ids.push(a.id);
    if(a.id==='night-mirror'){
     const prev=await snap();const dx=a.x-prev.x,dz=a.z-prev.z,heading=Math.atan2(-dx,-dz);await p.evaluate(({x,z,h})=>__storyQA.inspectTownPoint(x,z,h),{x:prev.x,z:prev.z,h:heading});await p.keyboard.down('w');
     try{await wait(({x,z})=>Math.hypot(__storyQA.snapshot().x-x,__storyQA.snapshot().z-z)<1.15,a)}finally{await p.keyboard.up('w');}
     const after=await snap();realWalk=Math.hypot(after.x-prev.x,after.z-prev.z)>.6;
    }else{const angle=Math.atan2(a.x-a.object[0],a.z-a.object[2]);await p.evaluate(([x,z,angle])=>__storyQA.inspectTownPoint(x,z,angle),[a.x,a.z,angle]);}
    await wait(()=>__storyQA.inputReady224());
    if(a.mode!=='observe'){await wait(()=>__storyQA.crossingState225().dwell>.1);await p.evaluate(()=>document.querySelector('#interact').click());}
    await wait(id=>__storyQA.crossingState225().completed.includes(id),a.id);
    if(['night-mirror','second-mirror','baxter-receiver'].includes(a.id))await solveTrial(a.id);
    if(['night-lamp','night-mirror','second-mirror'].includes(a.id))await shot(a.id);
    console.log('SITE',a.id,(await snap()).mood);
   }
  }
  await wait(b=>__storyQA.snapshot().beat===b+1,i);console.log('BEAT',i+1,(await snap()).mood);
  if(i===10){await wait(()=>__storyQA.snapshot().chase);const f=await p.evaluate(()=>__storyQA.part3Flow258());assert(f.grace>0);await shot('night-street');}
  if(i===13){await wait(()=>__storyQA.crossingState225().horror.growth);await p.waitForTimeout(1700);await shot('call-finale');}
 }
 await wait(()=>__storyQA.snapshot().finished);assert.equal(ids.length,11);assert(realWalk);assert.deepEqual(trials,['night-mirror','second-mirror','baxter-receiver']);assert.deepEqual(errors,[]);assert.equal(await p.evaluate(()=>localStorage.getItem('ff17.chapter1.part3')),'complete');console.log('PASS 9 beats, 11 in-world actions, 3 activities, actual nightmare walk, call finale and persisted completion');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
