const {solveSharonInvestigation}=require('./solve-sharon-investigation.cjs');
/* Actual WebGL, real UI actions, QA positions only between objective markers. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const errors=[];
async function open(file){
 const p=await browser.newPage({viewport:{width:520,height:300},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.on('pageerror',e=>{errors.push(String(e.stack||e));console.error('JS',e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
 const ds={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
 if(process.env.CDN_VENDOR)for(const [u,f] of Object.entries(ds))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto((process.env.BASE||'http://127.0.0.1:8765')+'/'+file,{waitUntil:'domcontentloaded',timeout:90000});return p;
}
try{
 if(process.env.MODE!=='hero'){
  const p=await open('story.html?qa=1&part=3');await p.waitForFunction(()=>window.__storyQA?.snapshot().state==='ready',{}, {timeout:120000});
  let st=()=>p.evaluate(()=>__storyQA.snapshot());assert.equal((await st()).beat,5);console.log('PART 3',await st());
  for(let i=5;i<14;i++){
    await p.waitForFunction(()=>!__storyQA.snapshot().talking,{}, {timeout:180000});await p.evaluate(()=>__storyQA.moveToTarget());await p.waitForTimeout(250);await p.locator('#interact').click();await p.waitForFunction(()=>document.querySelector('#townDialogue:not([hidden])'),{}, {timeout:60000});await p.locator('#townDialogue button').first().click();if([5,6,8,9,10,12,13].includes(i))await solveSharonInvestigation(p);await p.waitForFunction(n=>__storyQA.snapshot().beat===n+1,i,{timeout:60000});
    if(i===5){await p.waitForFunction(()=>__storyQA.snapshot().mood==='dream'&&__storyQA.snapshot().dread.visibleFigures>=3,{}, {timeout:60000});console.log('NIGHTMARE',await st());await p.screenshot({path:'/tmp/annual180-nightmare.png'});if(process.env.NIGHTMARE_ONLY){await p.close();assert.deepEqual(errors,[]);console.log('NIGHTMARE VISUAL PASS');return;}}
    if(i===10){await p.waitForFunction(()=>__storyQA.snapshot().chase===true,{}, {timeout:180000});console.log('PURSUIT START',await st());}
    if(i===11){console.log('PURSUIT',await st());await p.screenshot({path:'/tmp/annual180-pursuit.png'});}
    console.log('ENCOUNTER',i,(await st()).beat,(await st()).health);
  }
  await p.waitForFunction(()=>__storyQA.snapshot().finished,{}, {timeout:180000});console.log('PART 3 COMPLETE');await p.close();
 }
 if(process.env.MODE!=='horror'){
  const p=await open('index.html?qa=1');await p.waitForFunction(()=>window.__chapterOneQA?.beginAnnual17PageFixture,{}, {timeout:120000});
  const st=()=>p.evaluate(()=>__chapterOneQA.annual17PageState()),at=s=>p.evaluate(a=>__chapterOneQA.goToObjective(a.x,a.z,a.y||0,0),s);
  for(const kind of (process.env.SEQUENCES||'undercover,plant,restoration').split(',')){
    await p.evaluate(([k,i])=>__chapterOneQA.beginAnnual17PageFixture(k,i),[kind,kind==="plant"?Number(process.env.START_INDEX||0):kind==="restoration"?Number(process.env.RESTORATION_INDEX||0):0]);console.log('SEQUENCE',kind,await st());
    let rounds=0;while(await st()&&rounds++<35){
     const q=await st(),a=q.target;
     if(a.type==='aerial'){
      const cs=await p.evaluate(()=>__chapterOneQA.campaignState());
      if(!cs.flameEnabled){await p.keyboard.down('h');await p.waitForTimeout(500);await p.keyboard.up('h');}
      if(!cs.torchFlying){await p.keyboard.down('Space');await p.waitForTimeout(900);await p.keyboard.up('Space');}
      await at(a);await p.waitForFunction(n=>!__chapterOneQA.annual17PageState()||__chapterOneQA.annual17PageState().index>n,q.index,{timeout:60000});continue;
     }
     await at(a);await p.waitForTimeout(600);
     if(a.type==='archive'){
      for(let i=0;i<3;i++){
        for(let k=0;k<15&&!((await st()).archive);k++){await p.keyboard.press('g');await p.waitForTimeout(400);}
        await p.waitForFunction(()=>__chapterOneQA.annual17PageState().archive,{}, {timeout:30000});await p.getByRole('button',{name:[/impostors/,/same shapeshifting/,/transformed animals/][i]}).click();await p.getByRole('button',{name:'NEXT RECORD'}).click();
      }
      await p.waitForFunction(n=>__chapterOneQA.annual17PageState()?.index>n,q.index,{timeout:60000});console.log('ARCHIVE PASS');continue;
     }
     if(a.type==='escort'){await p.waitForTimeout(1800)}
     for(let i=0;i<30;i++){const r=await st();if(!r||r.index!==q.index)break;await p.keyboard.press('g');await p.waitForTimeout(350);}
     const after=await st();assert.ok(!after||after.index!==q.index,JSON.stringify(after));console.log('PAGE ACTION',a.page,a.type,after?.index??'done');
     if(a.type==='rescue')await p.screenshot({path:'/tmp/annual180-rescue.png'});
    }
    assert.equal(await st(),null,'sequence finished');if(kind==='restoration'){assert.equal(await p.evaluate(()=>localStorage.getItem('ff17.annual17.complete')),'true');assert.equal((await p.evaluate(()=>__chapterOneQA.campaignState())).finished,true);console.log('ANNUAL 17 COMPLETE, NEXT ANNUAL UNLOCKED');}console.log(kind,'COMPLETE');
  }
  await p.close();
 }
 assert.deepEqual(errors,[]);console.log('PASS actual horror and page-sequence interactions');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
