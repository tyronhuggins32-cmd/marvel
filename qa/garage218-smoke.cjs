const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{
const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const errors=[];
 for(const mode of ['heroes','story']){
  const p=await b.newPage({viewport:mode==='story'?{width:844,height:390}:{width:960,height:600},isMobile:mode==='story',hasTouch:mode==='story',deviceScaleFactor:1});
  p.on('pageerror',e=>{errors.push(e.message);console.error(mode,e.message)});
  await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
  for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  if(mode==='heroes'){
   await p.goto((process.env.BASE||'http://127.0.0.1:8878')+'/index.html?qa=1',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>Boolean(window.__chapterOneQA?.inspectTownPoint),null,{timeout:120000});await p.locator('#menuPlay').click();
   await p.waitForFunction(()=>document.body.classList.contains('benFreeRoam'),null,{timeout:90000});await p.evaluate(()=>__chapterOneQA.goToObjective(-8,42,0,Math.PI/2));
  }else{
   await p.goto((process.env.BASE||'http://127.0.0.1:8878')+'/story.html?qa=1&part=2',{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>Boolean(window.__storyQA?.inspectTownPoint)&&document.body.dataset.renderState==='ready',null,{timeout:90000});await p.evaluate(()=>__storyQA.inspectTownPoint(-8,42,Math.PI/2));
  }
  await p.waitForTimeout(1200);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR||'/tmp','garage-'+mode+'.png')});console.log('Rendered',mode);await p.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS actual garage site render in hero and Sharon worlds');
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
