const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const output=process.env.SCREENSHOT_DIR||'/tmp/sky219';fs.mkdirSync(output,{recursive:true});
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 p.on('console',m=>{if(m.type()==='error')console.log('console-error',m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.skyPad219=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.skyPad219?[window.skyPad219]:[]});});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:60000});
 async function pad(x=0,z=0,button=-1){await p.evaluate(([x,z,button])=>window.skyPad219={id:'QA standard controller',connected:true,mapping:'standard',axes:[x,z,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:i===button,touched:i===button,value:i===button?1:0}))},[x,z,button]);}
 const state=()=>p.evaluate(()=>__chapterOneQA.skyStudioState219());
 const goto=async(x,z,y,heading=0)=>p.evaluate(([x,z,y,heading])=>__chapterOneQA.goToObjective(x,z,y,heading),[x,z,y,heading]);
 await p.goto((process.env.BASE||'http://127.0.0.1:8771')+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.skyStudioState219);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));await p.evaluate(()=>{__chapterOneQA.startFlight(0);if(!__chapterOneQA.startChallengeForQA('torch'))throw Error('challenge launch failed');});await pad();
 await goto(-25,22,23);await wait(()=>__chapterOneQA.skyStudioState219().nodes[0].progress>.3);await p.screenshot({path:path.join(output,'postcard.png')});
 await wait(()=>__chapterOneQA.skyStudioState219().nodes[0].done);console.log('POSTCARD actual stable hover complete', (await state()).score);
 await goto(34,-18,15);await wait(()=>__chapterOneQA.skyStudioState219().nodes[1].armed);await pad(0,0,0);
 try{await wait(()=>__chapterOneQA.skyStudioState219().nodes[1].done);}catch(e){console.log('LIFT DEBUG',await state(),await p.evaluate(()=>__chapterOneQA.snapshot()));throw e;}finally{await pad();}
 console.log('LANTERN LIFT actual ascend complete',(await state()).score);await p.screenshot({path:path.join(output,'lantern.png')});
 await goto(-24,-40,41);await wait(()=>__chapterOneQA.skyStudioState219().nodes[2].armed);await pad(0,0,1);
 try{await wait(()=>__chapterOneQA.skyStudioState219().nodes[2].done);}catch(e){console.log('DESCENT DEBUG',await state(),await p.evaluate(()=>__chapterOneQA.snapshot()));throw e;}finally{await pad();}
 console.log('CLOUD SURF actual descend complete',(await state()).score);await p.screenshot({path:path.join(output,'cloud.png')});
 // Steer a broad four-sided drawing path using the real controller at the cruise tier.
 await p.evaluate(()=>__chapterOneQA.startFlight(1));await goto(12,28,24,0);await pad(1,0);
 for(const [x,z,ax,az] of [[28,28,1,0],[30,42,0,1],[14,44,-1,0],[12,30,0,-1]]){await pad(ax,az);await p.waitForFunction(([x,z,ax,az])=>{const q=__chapterOneQA.snapshot().position;return ax>0?q[0]>=x:ax<0?q[0]<=x:az>0?q[2]>=z:q[2]<=z},[x,z,ax,az],{timeout:60000});console.log('ACTUAL DRAW SEGMENT',ax,az,await p.evaluate(()=>({position:__chapterOneQA.snapshot().position,progress:__chapterOneQA.skyStudioState219().nodes[3].progress,turn:__chapterOneQA.skyStudioState219().nodes[3].turn,done:__chapterOneQA.skyStudioState219().nodes[3].done})));if((await state()).nodes[3].done)break;}
 await pad();await wait(()=>__chapterOneQA.skyStudioState219().nodes[3].done);console.log('SKY ART actual movement complete',(await state()).score);await p.screenshot({path:path.join(output,'album.png')});
 const s=await state();assert.equal(s.index,4);assert(s.complete);assert.equal(errors.length,0,errors.join('\n'));console.log('PASS rendered actual hover, climb, descent, sky trace',s.score);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
