const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:470},deviceScaleFactor:1}),errors=[];p.setDefaultTimeout(240000);p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/LUNAR-CHARACTERS259.md',{waitUntil:'commit'});
 await p.evaluate(async()=>{
  document.body.innerHTML='<button id="lift">LIFT</button>';document.body.style.cssText='margin:0;background:#101b2a';
  const T=await import('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js'),{createLunarPrologue}=await import('/annual18-prologue.js?v=259');
  let ended=false;const q=createLunarPrologue(T,{mobile:true,onComplete(){ended=true;}}),renderer=new T.WebGLRenderer({antialias:false});renderer.setSize(720,470);document.body.append(renderer.domElement);
  const step=(n=1,keys={},interact=false)=>{for(let i=0;i<n;i++)q.update(.033,{keys,interact:i===0&&interact,aspect:720/470});};
  window.lunarFixture259={step,place:(x,z)=>q.placeForQA(x,z),draw:()=>{renderer.render(q.scene,q.camera);return {calls:renderer.info.render.calls,tris:renderer.info.render.triangles};},state:()=>({phase:q.state.phase,seen:[...q.state.seen],sequence:[...q.state.sequence],position:q.position(),activity:q.activityState(),metrics:q.metrics(),ended})};step(20);
 });console.log('LUNAR SCENE READY');
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});const shot=async name=>{const m=await p.evaluate(()=>lunarFixture259.draw());await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png'),timeout:90000});console.log('RENDER',name,m);};
 const state=()=>p.evaluate(()=>lunarFixture259.state()),step=(...args)=>p.evaluate(a=>lunarFixture259.step(...a),args);
 const z=(await state()).position[2];await step(30,{KeyW:true});assert((await state()).position[2]<z-.5);await shot('walk');
 for(const [id,x,z] of [['skrull',7,0],['kree',-7,5],['watcher',0,-8]]){
  await p.evaluate(([x,z])=>lunarFixture259.place(x,z),[x,z]);await step(15);await step(1,{},true);let s=await state();assert.equal(s.activity.id,id);await shot(id+'-archive');
  for(let i=0;i<3;i++){let q=(await state()).activity;assert.equal(q.step,i);const buttons=(choice)=>p.evaluate(choice=>{const b=[...document.querySelectorAll('#lunarActivity259 button')];if(typeof choice==='number')b[choice].click();else b.find(x=>x.textContent===choice).click();},choice);
   if(q.kind==='match'){await buttons((q.target+1)%6);assert.equal((await state()).activity.step,i);await buttons(q.target);}
   else{if(q.selected===q.target)await buttons('Turn ↷');await buttons('Confirm');assert.equal((await state()).activity.step,i);let fuse=0;while((q=(await state()).activity).selected!==q.target&&fuse++<9)await buttons('Turn ↷');assert.equal(q.selected,q.target);await buttons('Confirm');}
  }
  assert((await state()).seen.includes(id));await step(4);console.log('RESTORED',id);
 }
 assert.equal((await state()).phase,'accord');await p.evaluate(()=>[...document.querySelectorAll('#lunarPanel button')].find(b=>b.textContent.includes('WATCHER')).click());assert.equal((await state()).sequence.length,0);
 for(const id of ['KREE','SKRULL','WATCHER'])await p.evaluate(id=>[...document.querySelectorAll('#lunarPanel button')].find(b=>b.textContent.includes(id)).click(),id);
 assert.equal((await state()).phase,'resolved');await shot('accord');await p.evaluate(()=>document.querySelector('#lunarPanel button[data-final]').click());assert((await state()).ended);assert.deepEqual(errors,[]);console.log('PASS actual rendered lunar scene with physics walk, three 3-step archive activities, retry, four character models, accord and completion callback');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
