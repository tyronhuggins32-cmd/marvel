/* WebGL smoke: actual rendered game with real keyboard walking/turning,
   per-surface numerical constraints and game/editor assets unchanged. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errors=[];
 const page=await b.newPage({viewport:{width:710,height:390},deviceScaleFactor:1,hasTouch:true,isMobile:true});
 page.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});page.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
 await page.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
 const vendor=process.env.CDN_VENDOR||'/tmp/browser186/vendor';
 for(const [url,name] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await page.route(url,r=>r.fulfill({path:require('path').join(vendor,name),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const base=process.env.BASE||'http://127.0.0.1:8887';
 const wait=(fn,arg=null,timeout=90000)=>page.waitForFunction(fn,arg,{timeout});
 const verify=list=>{assert(list.length);for(const q of list){assert(Number.isFinite(q.peak));assert(q.peak<=q.max+.000001);assert(q.minDot>=-0.000001);}};
 try{
  if(!process.env.SHARON_ONLY){
  await page.goto(base+'/index.html?qa=1&part=99',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA&&__chapterOneQA.secondaryState().Ben.length>0);
  const hero=()=>page.evaluate(()=>__chapterOneQA.secondaryState());
  let state=await hero();
  for(const name of ['Ben','BenCompanion','Johnny','Reed','Sue']){assert(state[name].length>0,name+' must have secondary surfaces');verify(state[name]);}
  for(const name of ['Johnny','Reed','Sue'])assert(state[name].some(q=>q.kind==='hair')&&state[name].some(q=>q.kind==='cloth'));
  console.log('HERO SURFACES',Object.fromEntries(Object.entries(state).map(([name,list])=>[name,list.map(q=>q.kind+':'+q.name)])));
  // Move Ben in the real world. Johnny/Reed/Sue companion poses respond to their own actual movement.
  await page.keyboard.down('w');await wait(()=>__chapterOneQA.secondaryState().Ben.some(q=>q.peak>.0007));
  await page.keyboard.down('Shift');await wait(()=>__chapterOneQA.secondaryState().Ben.some(q=>q.peak>.001));await page.keyboard.up('Shift');await page.keyboard.up('w');
  state=await hero();for(const list of Object.values(state))verify(list);console.log('BEN MOVE',state.Ben);
  // Actual keyboard hero switching plus walking. Test all surfaces as their
  // inherited game physics and AI animate, regardless of selectable roles.
  await page.keyboard.down('t');await wait(()=>document.querySelector('#heroName').textContent!=='THE THING');await page.keyboard.up('t');
  await page.keyboard.down('w');await wait(()=>{const q=__chapterOneQA.secondaryState();return [...q.Johnny,...q.Reed].some(s=>s.peak>.0005)});
  await page.keyboard.up('w');state=await hero();for(const list of Object.values(state))verify(list);
  console.log('HERO MOTION',Object.fromEntries(Object.entries(state).map(([name,list])=>[name,{hair:Math.max(0,...list.filter(q=>q.kind==='hair').map(q=>q.peak)),cloth:Math.max(0,...list.filter(q=>q.kind==='cloth').map(q=>q.peak))}])));
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/hero-secondary.png',timeout:25000}).catch(e=>console.log('screenshot timeout',e.message));
  }
  if(!process.env.HERO_ONLY){
  await page.goto(base+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA&&document.body.dataset.renderState==='ready');
  const sharon=()=>page.evaluate(()=>__storyQA.secondaryState());let qs=await sharon();verify(qs);assert(qs.some(q=>q.kind==='hair')&&qs.some(q=>q.kind==='cloth'));
  await page.keyboard.down('w');await wait(()=>__storyQA.snapshot().speed>.6&&__storyQA.secondaryState().some(q=>q.kind==='hair'&&q.peak>.001));
  await page.keyboard.down('Shift');await wait(()=>__storyQA.secondaryState().some(q=>q.kind==='cloth'&&q.peak>.001));await page.keyboard.up('Shift');await page.keyboard.up('w');
  qs=await sharon();verify(qs);assert(qs.filter(q=>q.kind==='accessory').length===2);assert(qs.some(q=>q.kind==='accessory'&&q.peak>.001));console.log('SHARON MOVE',qs);
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/sharon-secondary.png',timeout:25000}).catch(e=>console.log('screenshot timeout',e.message));
  await wait(()=>__storyQA.snapshot().speed<.03);console.log('SHARON RELEASE',await sharon());}
  assert.deepEqual(errors,[]);console.log('PASS rendered gameplay, no shader or page errors.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
