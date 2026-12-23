/* Actual WebGL, UI input and safe positioning fixtures. The final Annual 17
   story action, bridge, Baxter invitation, car boarding, travel, and wedding
   welcome occur in the same document. No checkpoint-completion mutation. */
const {chromium}=require('playwright'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const p=await b.newPage({viewport:{width:510,height:290},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('framenavigated',f=>{if(f===p.mainFrame())console.log('MAIN NAV',f.url())});
await p.addInitScript(resume=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean');if(resume)localStorage.setItem('ff.legacy.connected.v1',JSON.stringify({version:1,checkpoint:'royal',annual17:true,annual18:false}));},!!process.env.ROYAL_RESUME_ONLY);
const deps={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
if(process.env.CDN_VENDOR)for(const [u,f] of Object.entries(deps))await p.route(u,r=>r.fulfill({path:require('node:path').join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const BASE=process.env.BASE||'http://127.0.0.1:8892',wait=(f,a=null,t=120000)=>p.waitForFunction(f,a,{timeout:t}),at=(x,z,y=0,h=null)=>p.evaluate(([x,z,y,h])=>__chapterOneQA.goToObjective(x,z,y,h),[x,z,y,h]),state=()=>p.evaluate(()=>__chapterOneQA.connectedCampaignState());
try{
 await p.goto(BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA);
 if(process.env.ROYAL_RESUME_ONLY){assert.match(await p.locator('#menuStory').textContent(),/CONTINUE.*Attilan/i);await p.locator('#menuStory').click();await wait(()=>__chapterOneQA.connectedCampaignState().zone==='attilan');await at(0,28);await wait(()=>__chapterOneQA.royalState()?.phase==='crisis');console.log('ACTUAL SAVED ROYAL RESUME PASS');}else{
 assert.match(await p.locator('#menuStory').textContent(),/PLAY CAMPAIGN/);
 if(process.env.CHECK_MENU){await p.locator('#menuStory').click();await wait(()=>!document.querySelector('#embeddedStory').hidden&&document.querySelector('#embeddedStory iframe').src.includes('part=1'));console.log('PRIMARY MENU OPENS ANNUAL 17');await p.goto(BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA);}
 // A test-only placement at the last authored story scene, not a completion flag.
 const q=await p.evaluate(()=>__chapterOneQA.beginAnnual17PageFixture('restoration',4));assert.equal(q.target.type,'delivery');await at(q.target.x,q.target.z,q.target.y||0);
 await p.waitForTimeout(800);await p.locator('#lift').click({force:true});await wait(()=>__chapterOneQA.connectedCampaignState().progress.checkpoint==='baxter');console.log('ANNUAL 17 FINAL ACTION',await state());
 const documentID=await p.evaluate(()=>window.__campaignDocID||(window.__campaignDocID=crypto.randomUUID()));
 await wait(()=>__chapterOneQA.connectedCampaignState().zone==='baxter'&&__chapterOneQA.connectedCampaignState().chapter===21);assert.equal(await p.evaluate(()=>window.__campaignDocID),documentID);console.log('SAME-DOCUMENT BAXTER',await state(),await p.evaluate(()=>__chapterOneQA.zoneAudit()));
 await at(34,28);await wait(()=>__chapterOneQA.connectedCampaignState().chapter===22);
 await at(30,24);await p.locator('#lift').click({force:true});await wait(()=>__chapterOneQA.connectedCampaignState().chapter===13);console.log('BOARDED FANTASTICAR',await state());
 await p.keyboard.down('ShiftLeft');await wait(()=>__chapterOneQA.connectedCampaignState().flightDistance>22);await p.keyboard.up('ShiftLeft');console.log('ACTUAL FLIGHT PROGRESS',await state());
 if(process.env.NATURAL_FLIGHT){await p.keyboard.down('ShiftLeft');await wait(()=>__chapterOneQA.connectedCampaignState().zone==='attilan',null,240000);await p.keyboard.up('ShiftLeft');}
 else {await wait(()=>!document.querySelector('#flightTravelButton').hidden);await p.locator('#flightTravelButton').click();}
 await wait(()=>__chapterOneQA.connectedCampaignState().zone==='attilan'&&__chapterOneQA.royalState()?.phase==='welcome');const landed=await state();assert.equal(landed.progress.checkpoint,'royal');assert.equal(landed.progress.annual17,true);assert.equal(landed.progress.annual18,false);assert.equal(await p.evaluate(()=>window.__campaignDocID),documentID);assert.equal(landed.royalWelcomeGate,true);assert.equal((await p.evaluate(()=>__chapterOneQA.zoneAudit())).townRootsAttached,0);console.log('SAME-DOCUMENT ATTILAN ARRIVAL',landed);
 await at(0,28);await wait(()=>__chapterOneQA.royalState()?.phase==='crisis');assert.equal((await state()).royalWelcomeGate,false);console.log('WEDDING CRISIS STARTED AFTER ARRIVAL',await state());
 // Verify safe resume from the actual stored boundary, not direct chapter select.
 if(process.env.CHECK_RESUME){await p.reload({waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA);assert.match(await p.locator('#menuStory').textContent(),/CONTINUE.*Attilan/i);await p.locator('#menuStory').click();await wait(()=>__chapterOneQA.connectedCampaignState().zone==='attilan');assert.equal((await state()).progress.annual17,true);console.log('SAFE CHECKPOINT RESUME PASS');}
 }
 if(process.env.FULL_CRISIS||process.env.ROYAL_RESUME_ONLY){
  if((await state()).royalWelcomeGate){await at(0,28);await wait(()=>__chapterOneQA.royalState()?.phase==='crisis');}
  // Real role controls and actual sustained rescue input; no completion flags.
  for(const i of [1,0,2]){let v=await p.evaluate(i=>__chapterOneQA.royalState().rescues[i],i);await at(v.x,v.z);await p.keyboard.down('g');await wait(i=>__chapterOneQA.royalState().rescues[i].done,i);await p.keyboard.up('g');console.log('ROYAL RESCUE',i);}
  await p.locator('#royalPanel button').filter({hasText:'REED'}).click();await wait(()=>__chapterOneQA.royalState().role==='reed');
  const pads={moon:[-8,19],sun:[0,23],star:[8,19]};for(const [i,id] of ['moon','star','sun','sun','moon','star'].entries()){await at(0,17);await p.waitForTimeout(600);await at(...pads[id]);await wait(i=>__chapterOneQA.royalState().circuit*3+__chapterOneQA.royalState().step>=i+1,i);console.log('ROYAL CIRCUIT',id);}
  await p.locator('#royalPanel button').filter({hasText:'JOHNNY'}).click();await wait(()=>__chapterOneQA.royalState().role==='torch');await p.keyboard.down('h');await wait(()=>__chapterOneQA.campaignState().flameEnabled);await p.keyboard.up('h');await p.keyboard.down('Space');await wait(()=>__chapterOneQA.royalState().flying);await p.keyboard.up('Space');
  for(const [i,pos] of [[3,[8,49,8]],[0,[-9,19,7]],[2,[-8,44,10]],[1,[9,25,12]]]){await at(...pos);await wait(i=>__chapterOneQA.royalState().sky.includes(i),i);console.log('ROYAL SIGNAL',i);}
  await wait(()=>__chapterOneQA.royalState()?.phase==='celebration');let final=await state();assert.equal(final.progress.checkpoint,'complete');assert.equal(final.progress.annual17,true);assert.equal(final.progress.annual18,true);assert.equal(await p.evaluate(()=>localStorage.getItem('ff18.adventure.complete')),'true');console.log('BOTH ANNUALS COMPLETED',final);
 }
 assert.deepEqual(errors,[]);console.log('PASS continuous Annual 17 → Annual 18 route');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
