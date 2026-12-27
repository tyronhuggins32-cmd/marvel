const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(100000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:100000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.npcContacts268);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,-12,0,0));await wait(()=>__chapterOneQA.npcContacts268().report.active>5);
 // Stage next to an ambient walker, then let its actual contact solver run.
 // This does not force a reaction or modify the actor's health/pose.
 const initial=await p.evaluate(()=>{const q=__chapterOneQA.npcContacts268().actors[3];__chapterOneQA.goToObjective(q.position[0]-.30,q.position[2],0,Math.PI/2);return q.position;});
 await wait(()=>__chapterOneQA.npcContacts268().actors[3]?.contact?.contacts>0);
 const a=await p.evaluate(()=>__chapterOneQA.npcContacts268().actors[3]);
 await wait(q=>Math.hypot(__chapterOneQA.npcContacts268().actors[3].position[0]-q[0],__chapterOneQA.npcContacts268().actors[3].position[2]-q[2])>.16,initial);
 const state=await p.evaluate(()=>__chapterOneQA.npcContacts268()),after=state.actors[3]; assert(after.contact.grounded);assert(after.position.every(Number.isFinite));assert(state.report.active>5);
 const pic=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(out,'npc-contact.png'),Buffer.from(pic.split(',')[1],'base64'));
 console.log({initial,contact:a.contact,after:after.position,report:state.report});
 assert.deepEqual(errors,[]);console.log('PASS actual rendered NPC contact and terrain support; no browser exceptions.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
