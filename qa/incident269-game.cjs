const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const out=process.env.SCREENSHOT_DIR,index=+(process.env.CASE_INDEX||0),isMutant=index%2===1,category=isMutant?'mutant':'criminal';fs.mkdirSync(out,{recursive:true});
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(150000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(i=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');localStorage.setItem('ff.county.incidents269',JSON.stringify({next:i,completed:0,journal:[]}))},index);
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:150000}),state=()=>p.evaluate(()=>__chapterOneQA.civicState266().dispatch);
 async function shot(name,fn=null){const data=await p.evaluate(fn||(()=>__chapterOneQA.gameplayFrame230()));assert(data?.startsWith('data:image/png'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));await p.screenshot({path:path.join(out,name+'-hud.png')});}
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.civicState266);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,4,0,0));
 await wait(()=>__chapterOneQA.civicState266().dispatch.phase==='reported');
 let s=await state();assert.equal(s.category,category);assert.equal(s.catalogSize,60);assert.equal(s.reported,1);assert(s.witness);assert(s.scenario);const site=s.site;
 console.log('WITNESS',category,s.scenario,site,s.subjectModel);
 await p.evaluate(q=>__chapterOneQA.goToObjective(q.x+(q.x<0?2.4:-2.4),q.z+2,0,Math.atan2(q.x<0?2.4:-2.4,2)),site);
 await shot('witness',()=>__chapterOneQA.civicCapture266('dispatch'));
 await wait(()=>!!__chapterOneQA.civicState266().dispatch.relay);s=await state();assert.deepEqual(s.relay.recipients,['Reed','Sue','Johnny','Ben']);assert.equal(s.relay.category,category);assert.equal(s.relay.scenario,s.scenario);if(isMutant){assert(s.subjectHealth>0);assert.equal(s.holding,null);}
 const relay=s.relay;await shot('relay');await p.keyboard.press('t');await p.waitForTimeout(400);assert.deepEqual((await state()).relay,relay);
 if(!isMutant){
   // Existing scene progress advances on normal game ticks at the item / officer.
   s=await state();const item=s.support.points[0];await p.evaluate(q=>__chapterOneQA.goToObjective(q.x,q.z,0,0),item);
   await wait(()=>__chapterOneQA.civicState266().dispatch.support?.stage===1);
   s=await state();const pos=s.officer;await p.evaluate(q=>__chapterOneQA.goToObjective(q[0]-1.7,q[2],0,Math.PI/2),pos);
   await wait(()=>__chapterOneQA.civicState266().dispatch.support?.assisted===true);
   await shot('hero-assist');console.log('Optional recovery assist verified');
 }
 await wait(()=>__chapterOneQA.civicState266().dispatch.completed>=1);s=await state();assert.equal(s.relay,null);assert.equal(s.categoryCounts[category],1);if(isMutant)assert.equal(s.holding,null);else assert(s.holding);
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('ff.county.incidents269')));assert.equal(saved.next,index+1);assert.equal(saved.journal[0].category,category);
 if(isMutant)await shot('creature-recovery',()=>__chapterOneQA.civicCapture266('dispatch'));else {await p.evaluate(()=>__chapterOneQA.goToObjective(-10.25,8.5,0,Math.PI/3));await shot('custody',()=>__chapterOneQA.civicCapture266('holding'));}
 assert.deepEqual(errors,[]);console.log('PASS rendered',category,'witness, Reed relay, hero switch, resolution, persistent casebook',s.categoryCounts);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
