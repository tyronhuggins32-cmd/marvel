const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const mobile=process.env.MOBILE==='1',b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
 const p=await b.newPage({viewport:mobile?{width:844,height:390}:{width:850,height:640},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad217=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad217?[window.pad217]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:65000}),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad217={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
 const shot=async(role,label,a)=>{const im=await p.evaluate(([role,a])=>role==='Johnny'?__chapterOneQA.gaitCapture(a):__storyQA.armCapture216(a),[role,a]);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,role+'-'+label+'.png'),Buffer.from(im.split(',')[1],'base64'))};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.sprintReferenceState215);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));
 await set([0,0,0,0],[9]);await wait(()=>__chapterOneQA.sprintReferenceState215().active==='Johnny');await set([0,0,0,0]);await p.evaluate(()=>__chapterOneQA.goToObjective(0,110,0,0));
 await set([0,-1,0,0]);await wait(()=>{const q=__chapterOneQA.sprintReferenceState215();return q.speed>1.5&&q.johnny.walkRef>.5});await shot('Johnny','walk-front',0);await shot('Johnny','walk-side',Math.PI/2);
 // Changes in travel direction at ordinary walking speed; monitor the actual
 // renderer's side blend. This does not change the existing turning controls.
 const turn=async(role)=>p.evaluate(role=>new Promise(resolve=>{let i=0,peak=0,first=performance.now();const axes=[[1,0,0,0],[0,1,0,0],[-1,0,0,0],[0,-1,0,0]];function sample(){let q=role==='Johnny'?__chapterOneQA.sprintReferenceState215().johnny.strafe:Number(document.body.dataset.sharonStrafeReference);peak=Math.max(peak,q||0);if(i++%4===0)window.pad217.axes=axes[Math.floor(i/4)%4];if(i>=48||performance.now()-first>16000){resolve(peak);return}requestAnimationFrame(sample)}requestAnimationFrame(sample)}),role);
 const jSide=await turn('Johnny');console.log('JOHNNY STRAFE PEAK',jSide);assert(jSide>.04);
 await set([0,-1,0,0],[10]);await wait(()=>{const q=__chapterOneQA.sprintReferenceState215();return q.speed>3.8&&q.johnny.reference>.58});await shot('Johnny','sprint',.9);
 await set([0,0,0,0]);await wait(()=>__chapterOneQA.sprintReferenceState215().speed<.35);
 await p.goto(process.env.BASE+'/story.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__storyQA?.snapshot().state==='ready');await set([.9,0,0,0]);await wait(()=>Number(document.body.dataset.sharonWalkReference)>.5&&__storyQA.snapshot().speed>1.3);await shot('Sharon','walk-front',Math.PI);await shot('Sharon','walk-side',Math.PI/2);
 const sSide=await turn('Sharon');console.log('SHARON STRAFE PEAK',sSide);assert(sSide>.04);
 await set([.9,0,0,0],[7]);await wait(()=>__storyQA.snapshot().speed>3.8&&Number(document.body.dataset.sharonSprintReference)>.5);await shot('Sharon','sprint',2.4);
 await set([0,0,0,0]);await wait(()=>__storyQA.snapshot().speed<.35);assert.deepEqual(errors,[]);console.log('PASS both actors, walk, lateral changes, sprint and stop in rendered gameplay.')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
