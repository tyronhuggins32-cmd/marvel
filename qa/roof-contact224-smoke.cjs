const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:750,height:420},deviceScaleFactor:1,isMobile:true,hasTouch:true});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad221=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad221?[window.pad221]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000}),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad221={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
 const capture=async(label,angle)=>{const im=await p.evaluate(a=>__chapterOneQA.gaitCapture(a),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,label+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 const shot=async label=>{await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,label+'.png')})};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.sprintReferenceState215);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));console.log('integrated game loaded');
 const captureRoof=async(label,roof,inside=false)=>{const im=await p.evaluate(([x,z,h,a])=>__chapterOneQA.countyOverview223(x,z,h,a),[roof.x,roof.z,inside?4:11,0]);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,label+'.png'),Buffer.from(im.split(',')[1],'base64'));};
 const begin=await p.evaluate(()=>__chapterOneQA.roofFixture224('core',false));assert(begin);console.log('core fixture',begin);
 await wait(()=>!__chapterOneQA.roofContactState224().grounded);
 const ceilingStart=await p.evaluate(()=>__chapterOneQA.roofContactState224().ceilingHits);
 await set([0,0,0,0],[0]);await wait(n=>__chapterOneQA.roofContactState224().ceilingHits>n,ceilingStart);
 const ceiling=await p.evaluate(()=>__chapterOneQA.roofContactState224());console.log('ceiling',ceiling);
 assert(ceiling.position[1]+1.72<begin.top+.05);await set([0,0,0,0]);await captureRoof('core-ceiling',begin,true);
 await p.evaluate(()=>__chapterOneQA.roofFixture224('core',true));
 await set([0,0,0,0],[1]);await wait(()=>{const q=__chapterOneQA.roofContactState224();return q.grounded&&q.roof&&q.sole.bottom!==null});
 let c=await p.evaluate(()=>__chapterOneQA.roofContactState224());console.log('core roof landing',c);assert(Math.abs(c.position[1]-begin.top)<.06);assert(c.sole.bottom>=c.position[1]-.02);await set([0,0,0,0]);await capture('core-landing',Math.PI/2);
 const out=await p.evaluate(()=>__chapterOneQA.roofFixture224('outer',true));assert(out);await set([0,0,0,0],[1]);
 await wait(o=>{const q=__chapterOneQA.roofContactState224();return q.grounded&&q.roof===o.id&&Math.abs(q.position[1]-o.top)<.06},out);
 c=await p.evaluate(()=>__chapterOneQA.roofContactState224());console.log('outer roof landing',c);assert(c.sole.bottom>=c.position[1]-.02);await set([0,0,0,0]);await capture('outer-landing',Math.PI/2);
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,120,7,0)});await set([0,0,0,0],[1]);await wait(()=>{const q=__chapterOneQA.roofContactState224();return q.grounded&&q.position[1]<.05&&q.sole.bottom<.04});
 c=await p.evaluate(()=>__chapterOneQA.roofContactState224());console.log('ground landing',c);assert(c.sole.bottom>=-.01);await set([0,0,0,0]);await capture('ground-landing',Math.PI/2);
 assert.deepEqual(errors,[]);console.log('PASS actual controller ceiling, core and outer rooftop contact, ground sole contact.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
