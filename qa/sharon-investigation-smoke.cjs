/* Real WebGL browser verification. Position fixtures only move Sharon to the existing
   approach zones; each observation, choice, and resume is an actual UI input. */
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {solveOpeningSurvey224}=require('./solve-sharon-investigation.cjs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});let errors=[];
const p=await browser.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');});
const deps={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
for(const [url,path] of Object.entries(deps))if(process.env.CDN_VENDOR)await p.route(url,r=>r.fulfill({path:require('node:path').join(process.env.CDN_VENDOR,path),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null,t=90000)=>p.waitForFunction(f,a,{timeout:t});const iv=()=>p.evaluate(()=>__storyQA.investigationState());
async function finishLens(expect,answers=[]){await wait(()=>__storyQA.investigationState()?.phase!=='intro'&&!!__storyQA.investigationState());let s=await iv();assert.equal(s.title,expect);console.log('SCENE',s.title,s.kind,s.count,s.targets);
 if(s.kind==='scan'){
  if(process.env.SCREENSHOT_DIR&&expect==='LOOK UNDER THE HOOD')await p.screenshot({path:process.env.SCREENSHOT_DIR+'/engine-inspection186.png',timeout:15000}).catch(()=>{});
  let attempts=0;
  while(!(s=await iv()).complete&&attempts++<15){
   if(s.targets.length){const v=s.targets[0];await p.locator('.investGlint[data-id="'+v.id+'"]').click({force:true,timeout:10000});await wait(id=>__storyQA.investigationState()?.found.includes(id),v.id);console.log('OBSERVATION',v.id);}
   else{await p.keyboard.down('ArrowRight');await p.waitForTimeout(1100);await p.keyboard.up('ArrowRight');}
  }
  assert.ok((await iv()).complete,'scan unfinished');
 }else{
  for(const index of answers){const before=(await iv()).index;await p.locator('.investPaper button').nth(index).click({force:true});await wait(n=>__storyQA.investigationState()?.index>n,before);}
  assert.ok((await iv()).complete,'paper unfinished');
 }
 await p.locator('.investResume').click({force:true});await wait(()=>!__storyQA.investigationState());console.log('COMPLETE',expect);
}
try{await p.goto((process.env.BASE||'http://127.0.0.1:8886')+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA&&document.body.dataset.renderState==='ready');
 for(const [name,title,answers] of [
 ['Inspect engine','LOOK UNDER THE HOOD',[]],['Check road map','FIND KING’S CROSSING',[0]],['Flag down truck',null,[]],['Collect satchel',null,[]],['Climb farm fence',null,[]],['Examine strange plants',null,[]],['Inspect irrigation',null,[]],['Speak with farmer','THE FARMER',[0]]]){
 await wait(n=>__storyQA.openingTarget()===n,name);await p.evaluate(()=>__storyQA.moveToOpeningTarget());await p.waitForTimeout(350);await p.locator('#interact').click({force:true});if(['Examine strange plants','Inspect irrigation'].includes(name))await solveOpeningSurvey224(p);else if(title)await finishLens(title,answers);
 await wait(n=>__storyQA.openingTarget()!==n,name);if(name==='Climb farm fence')await wait(()=>__storyQA.snapshot().stage===4);console.log('BEAT',name,(await p.evaluate(()=>__storyQA.snapshot())).openingIndex);
 if(process.env.ENGINE_ONLY&&name==='Check road map')break;
 }
 if(!process.env.ENGINE_ONLY){await wait(()=>__storyQA.snapshot().part===2);console.log('TOWN ENTRY',await p.evaluate(()=>__storyQA.snapshot()));}
 assert.deepEqual(errors,[]);}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
