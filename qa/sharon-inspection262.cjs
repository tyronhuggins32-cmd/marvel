/* Browser segmented opening smoke. Real overlay and gaze input; QA positioning
   is used only to avoid a slow software-WebGL walk between story beats. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
const {solveSharonInvestigation,solveOpeningSurvey224}=require('./solve-sharon-investigation.cjs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');});
 for(const [url,file] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs'}))if(process.env.CDN_VENDOR)await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,file),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(fn,a=null,t=120000)=>p.waitForFunction(fn,a,{timeout:t});
 const cap=async name=>{await p.evaluate(()=>__storyQA.gameplayFrame230());if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});};
 await p.goto(process.env.BASE+'/story.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>window.__storyQA&&document.body.dataset.renderState==='ready');
 await p.evaluate(()=>__storyQA.moveToOpeningTarget());await p.locator('#interact').click({force:true});
 await wait(()=>__storyQA.investigationState()?.phase==='scan');
 await cap('inspection262-closed');assert.deepEqual((await p.evaluate(()=>__storyQA.investigationState())).targets.map(x=>x.id),['hood']);
 await p.locator('.investGlint[data-id="hood"]').click({force:true});await wait(()=>__storyQA.investigationState()?.found.includes('hood'));await p.waitForTimeout(900);await cap('inspection262-open');
 await solveSharonInvestigation(p,{expected:'LOOK UNDER THE HOOD'});await wait(()=>__storyQA.openingTarget()==='Check road map');
 // Continue from gate checkpoint (gate interaction is real), then inspect all clues.
 await p.evaluate(()=>__storyQA.prepareFence244());await p.waitForTimeout(300);await p.locator('#interact').click({force:true});await wait(()=>__storyQA.fenceState244().progress>.47&&__storyQA.fenceState244().progress<.77);await cap('gate262-mid');await wait(()=>__storyQA.snapshot().openingIndex===5&&document.body.dataset.fieldLens262==='active');
 await p.evaluate(()=>__storyQA.moveToSurvey224('crown'));await cap('inspection262-field');
 await wait(()=>__storyQA.strandedSurveyState224().found.includes('crown'));
 await solveOpeningSurvey224(p); // first call finishes crop survey; tracks stage changes
 await wait(()=>__storyQA.snapshot().openingIndex===6);
 await p.evaluate(()=>__storyQA.moveToSurvey224('valve'));await p.waitForTimeout(180);await cap('inspection262-irrigation');
 await solveOpeningSurvey224(p);await wait(()=>__storyQA.snapshot().openingIndex===7&&document.body.dataset.fieldLens262==='off');
 assert.deepEqual(errors,[]);console.log('PASS actual engine hood opening, clue scan, first-person field and third-person restoration.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
