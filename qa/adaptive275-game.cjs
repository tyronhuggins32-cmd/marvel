const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:440,height:748},deviceScaleFactor:3,isMobile:true,hasTouch:true});p.setDefaultTimeout(180000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID|VALIDATE_STATUS/i.test(m.text())){errors.push(m.text());console.error(m.text().slice(0,3000))}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.graphics.clarity272','1');window.pad={id:'QA standard',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.__chapterOneQA?.perf271);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await p.waitForFunction(()=>document.body.classList.contains('benFreeRoam'));
 const all=[];
 for(let i=0;i<4;i++){
  if(i)await p.evaluate(()=>document.querySelector('#menuQuality').click());
  await p.evaluate(()=>__chapterOneQA.goToObjective(0,5,0,0));await p.waitForTimeout(1900);
  const q=await p.evaluate(()=>__chapterOneQA.perf271());all.push(q);console.log('MODE',q.adaptive.mode,JSON.stringify({draws:q.draws,ratio:q.ratio,scale:q.sceneScale,lighting:q.lighting,adaptive:q.adaptive,lod:q.screenLod,rigid:q.rigid}));assert(q.draws.calls>0);assert(q.adaptive.tier>=1);assert(q.lighting.materials>0);assert(q.screenLod.baked>0);
  const image=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,q.adaptive.mode+'.png'),Buffer.from(image.split(',')[1],'base64'));
 }
 assert.equal(new Set(all.map(q=>q.adaptive.mode)).size,4);assert.deepEqual(errors,[]);
 const secondary=await p.evaluate(()=>__chapterOneQA.secondaryState());assert(Object.values(secondary).flat().some(s=>s.backend==='gpu'));console.log('GPU SECONDARY',Object.values(secondary).flat().filter(s=>s.backend==='gpu').length);
 await p.evaluate(()=>pad.axes=[0,-1,.7,0]);await p.waitForFunction(()=>__chapterOneQA.snapshot().speed>1.5);await p.evaluate(()=>pad.axes=[0,0,0,0]);await p.evaluate(()=>__chapterOneQA.startFlight(3));await p.waitForFunction(()=>__chapterOneQA.snapshot().torchFlying);
 const shot=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'flight.png'),Buffer.from(shot.split(',')[1],'base64'));assert.deepEqual(errors,[]);
 console.log('PASS all four actual WebGL presets, GPU secondary deformation, walking and flight');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
