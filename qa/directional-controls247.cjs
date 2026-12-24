/* Actual browser inputs: Sharon's inspection lens and Fantasticar travel. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const urls={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
 let errors=[];
 const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');window.pad247=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad247?[window.pad247]:[]})});
 for(const [url,file] of Object.entries(urls))await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,file),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000});
 const set=(axes)=>p.evaluate(axes=>window.pad247={id:'QA standard',mapping:'standard',connected:true,axes,buttons:Array.from({length:18},()=>({pressed:false,touched:false,value:0}))},axes);
 try{
  if(process.env.MODE!=='travel'){
  await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});
  await wait(()=>window.__storyQA&&document.body.dataset.renderState==='ready');
  await p.evaluate(()=>__storyQA.moveToOpeningTarget());await p.locator('#interact').click({force:true});
  await wait(()=>__storyQA.investigationState()?.phase==='scan');
  const pan=()=>p.evaluate(()=>__storyQA.investigationState().desiredPan);
  for(const [axis,dim,sign] of [[[0,0,.8,0],0,1],[[0,0,-.8,0],0,-1],[[0,0,0,-.8],1,1],[[0,0,0,.8],1,-1]]){
   const a=(await pan())[dim];await set(axis);await wait(([a,dim,sign])=>(__storyQA.investigationState().desiredPan[dim]-a)*sign>.06,[a,dim,sign]);await set([0,0,0,0]);console.log('inspection stick',axis,await pan());
  }
  for(const [key,dim,sign] of [['ArrowRight',0,1],['ArrowLeft',0,-1],['ArrowUp',1,1],['ArrowDown',1,-1]]){
   const a=(await pan())[dim];await p.keyboard.down(key);await wait(([a,dim,sign])=>(__storyQA.investigationState().desiredPan[dim]-a)*sign>.05,[a,dim,sign]);await p.keyboard.up(key);console.log('inspection keyboard',key,await pan());
  }
  await p.evaluate(()=>window.pad247=null);
  const initial=await pan();
  const canvas=await p.locator('canvas').first().boundingBox(),px=canvas.x+canvas.width*.74,py=canvas.y+canvas.height*.46;
  await p.mouse.move(px,py);await p.mouse.down();await p.mouse.move(px+32,py-32,{steps:3});await p.mouse.up();
  const drag=await pan();assert.ok(drag[0]>initial[0]&&drag[1]>initial[1]);console.log('inspection pointer',drag);
  }
  if(process.env.MODE!=='inspect'){
  await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});
  await wait(()=>window.__chapterOneQA?.beginTravelSteering247);
  await p.evaluate(()=>__chapterOneQA.beginTravelSteering247());
  await wait(()=>__chapterOneQA.travelSteering247().time>.10);
  for(const [axes,dim,sign] of [[[.8,0,0,0],'screenRight',1],[[-.8,0,0,0],'screenRight',-1],[[0,-.8,0,0],'screenUp',1],[[0,.8,0,0],'screenUp',-1]]){
   await set(axes);await wait(([dim,sign])=>__chapterOneQA.travelSteering247()[dim]*sign>1,[dim,sign]);await set([0,0,0,0]);console.log('Fantasticar stick',axes,await p.evaluate(()=>__chapterOneQA.travelSteering247()));
  }
  await p.evaluate(()=>window.pad247=null);
  for(const [key,dim,sign] of [['KeyD','screenRight',1],['KeyA','screenRight',-1],['KeyW','screenUp',1],['KeyS','screenUp',-1]]){
   await p.keyboard.down(key);await wait(([dim,sign])=>__chapterOneQA.travelSteering247()[dim]*sign>1,[dim,sign]);await p.keyboard.up(key);console.log('Fantasticar keyboard',key,await p.evaluate(()=>__chapterOneQA.travelSteering247()));
  }
  }
  assert.deepEqual(errors,[]);console.log('PASS inspection and travel directional controls');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
