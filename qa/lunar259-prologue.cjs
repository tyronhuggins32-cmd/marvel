const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:470},deviceScaleFactor:1}),errors=[];p.setDefaultTimeout(240000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:240000}),state=()=>p.evaluate(()=>__chapterOneQA.lunarState());
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});const shot=async name=>{await p.evaluate(()=>__chapterOneQA.lunarCapture259());await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png'),timeout:90000});};
 await p.goto(process.env.BASE+'/index.html?qa=1&part=181&sampleRender=1',{waitUntil:'commit'});console.log('HTML');await wait(()=>window.__chapterOneQA?.lunarState()?.phase==='explore');console.log('LUNAR READY');
 const init=await state();await p.keyboard.down('w');try{await wait(z=>__chapterOneQA.lunarState().position[2]<z-.40,init.position[2]);}finally{await p.keyboard.up('w');}await shot('lunar-walk');
 for(const [id,x,z] of [['skrull',7,0],['kree',-7,5],['watcher',0,-8]]){
  await p.evaluate(([x,z])=>__chapterOneQA.lunarPlace(x,z),[x,z]);await wait(()=>document.querySelector('#lunarHint259')?.textContent.includes('EXAMINE'));
  await p.keyboard.down('g');await p.waitForTimeout(120);await p.keyboard.up('g');await wait(id=>__chapterOneQA.lunarState()?.activity?.id===id,id);await shot(id+'-activity');
  for(let i=0;i<3;i++){let q=(await state()).activity;assert.equal(q.step,i);
   if(q.kind==='match'){await p.evaluate(i=>[...document.querySelectorAll('#lunarActivity259 button')].filter(x=>x.textContent!=='Return to exploration')[i].click(),(q.target+1)%6);q=(await state()).activity;assert.equal(q.step,i);await p.evaluate(i=>{const b=[...document.querySelectorAll('#lunarActivity259 button')].filter(x=>x.textContent!=='Return to exploration');b[i].click()},q.target);}
   else{if(q.selected===q.target)await p.evaluate(()=>[...document.querySelectorAll('#lunarActivity259 button')].find(b=>b.textContent==='Turn ↷').click());await p.evaluate(()=>[...document.querySelectorAll('#lunarActivity259 button')].find(b=>b.textContent==='Confirm').click());assert.equal((await state()).activity.step,i);
    let fuse=0;while((q=(await state()).activity).selected!==q.target&&fuse++<9)await p.evaluate(()=>[...document.querySelectorAll('#lunarActivity259 button')].find(b=>b.textContent==='Turn ↷').click());assert.equal(q.selected,q.target);await p.evaluate(()=>[...document.querySelectorAll('#lunarActivity259 button')].find(b=>b.textContent==='Confirm').click());}
  }
  await wait(id=>__chapterOneQA.lunarState().seen.includes(id),id);console.log('RESTORED',id);
 }
 await wait(()=>__chapterOneQA.lunarState()?.phase==='accord');const m=await state();assert.equal(m.metrics.restored,3);assert.equal(m.metrics.cast.length,4);
 await p.evaluate(()=>[...document.querySelectorAll('#lunarPanel button')].find(b=>b.textContent.includes('WATCHER')).click());assert.equal((await state()).sequence.length,0);
 for(const id of ['KREE','SKRULL','WATCHER'])await p.evaluate(id=>[...document.querySelectorAll('#lunarPanel button')].find(b=>b.textContent.includes(id)).click(),id);
 await wait(()=>__chapterOneQA.lunarState()?.phase==='resolved');await shot('accord-complete');await p.evaluate(()=>document.querySelector('#lunarPanel button[data-final]').click());await wait(()=>__chapterOneQA.connectedCampaignState().zone==='baxter');
 assert.deepEqual(errors,[]);console.log('PASS actual live game lunar walk, three archive activities with retries, 4 character models, accord and Baxter handoff');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
