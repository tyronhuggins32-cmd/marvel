const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {solveSharonInvestigation,solveOpeningSurvey224}=require('./solve-sharon-investigation.cjs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const page=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text());});
await page.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
if(process.env.CDN_VENDOR)await page.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
if(process.env.PREVIOUS_COUNTY)await page.route('**/kings-crossing.js?v=207',r=>r.fulfill({path:process.env.PREVIOUS_COUNTY,contentType:'application/javascript'}));
await page.goto((process.env.BASE||'http://127.0.0.1:8765')+'/story.html?qa=1');
const wait=(f,a=null)=>page.waitForFunction(f,a,{timeout:120000});await wait(()=>window.__storyQA&&document.body.dataset.renderState==='ready');
const art=()=>page.evaluate(()=>__storyQA.openingArtState());let initial=await art();assert(initial.crops===70&&initial.budInstances>1000&&initial.pets.length===2);assert(initial.pets.every(p=>p.art.skinned));assert(initial.farmer?.bones===12);assert(initial.unease<.10);
const shot=async n=>{if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png')});};
await shot('opening');
await page.keyboard.down('w');await wait(()=>__storyQA.snapshot().speed>.3);await page.keyboard.up('w');
const forward=await page.locator('[data-move="forward"]').boundingBox();await page.mouse.move(forward.x+forward.width/2,forward.y+forward.height/2);await page.mouse.down();await page.waitForTimeout(350);await page.mouse.up();
for(const name of ['Inspect engine','Check road map','Flag down truck','Collect satchel','Climb farm fence','Examine strange plants','Inspect irrigation','Speak with farmer']){
 await wait(n=>__storyQA.openingTarget()===n,name);await page.evaluate(()=>__storyQA.moveToOpeningTarget());await page.waitForTimeout(350);
 if(name==='Collect satchel'){await page.evaluate(()=>__storyQA.moveToOpeningNote('milepost'));await page.waitForTimeout(250);await wait(()=>document.querySelector('#interactionHint').textContent.includes('milepost'));await page.locator('#interact').click();await wait(()=>__storyQA.openingArtState().notes.includes('milepost'));await page.locator('#fieldNotes').click();assert((await page.locator('#notesList').textContent()).includes('milepost'));await page.locator('#closeNotes').click();await page.evaluate(()=>__storyQA.moveToOpeningTarget());await page.waitForTimeout(350);}
 await page.locator('#interact').click();if(['Examine strange plants','Inspect irrigation'].includes(name))await solveOpeningSurvey224(page);else if(!['Flag down truck','Collect satchel','Climb farm fence'].includes(name))await solveSharonInvestigation(page);
 await wait(n=>__storyQA.openingTarget()!==n,name);
 if(name==='Climb farm fence'){await wait(()=>__storyQA.snapshot().stage===4);await wait(()=>__storyQA.openingArtState().unease>.2);await shot('fence');}
 if(name==='Examine strange plants'){await wait(()=>__storyQA.openingArtState().unease>.39);await shot('crop');}
 if(name==='Inspect irrigation'){await wait(()=>__storyQA.openingArtState().unease>.54);await shot('irrigation');}
}
assert.equal(await page.evaluate(()=>__storyQA.snapshot().clues),8);assert.equal((await art()).notes.length,1);await wait(()=>__storyQA.snapshot().part===2);if(!process.env.PREVIOUS_COUNTY){const county=await page.evaluate(()=>__storyQA.countyArtState());assert(county.actors.length>=5&&new Set(county.actors.map(a=>a.design)).size>=5);assert(county.pets.some(p=>p.species==='cat')&&county.pets.some(p=>p.species==='dog'));console.log('COUNTY HANDOFF',county.actors.map(a=>[a.name,a.design]),county.pets.map(p=>p.species));}await page.evaluate(()=>__storyQA.moveToTarget());await page.waitForTimeout(350);await page.locator('#interact').click();await wait(()=>__storyQA.snapshot().talking);
assert.deepEqual(errors,[]);console.log('PASS: real mobile opening progression, 8 authored interactions, optional journal, animals, atmosphere, movement and King County handoff');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
