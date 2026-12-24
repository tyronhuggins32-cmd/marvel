const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad218=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad218?[window.pad218]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:65000}),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad218={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]),state=()=>p.evaluate(()=>__chapterOneQA.parkedState218());
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.parkedState218);await p.evaluate(()=>document.getElementById("menuPlay").click());await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await set([0,-1,0,0],[10]);await wait(()=>__chapterOneQA.parkedState218().speed>13.2);const speed=await state();console.log('SPRINT',speed.speed,speed.pose.mode,speed.pose.speed);assert(speed.speed<=13.39);
 const im=await p.evaluate(()=>__chapterOneQA.gaitCapture(.9));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'Ben-sprint.png'),Buffer.from(im.split(',')[1],'base64'));
 await set([0,0,0,0]);await wait(()=>__chapterOneQA.parkedState218().speed<.35);
 assert.deepEqual(errors,[]);console.log('PASS actual ordinary sprint, pose and controlled stop.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
