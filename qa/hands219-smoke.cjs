const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:884,height:540},deviceScaleFactor:1});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad219=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad219?[window.pad219]:[]})});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:65000}),state=()=>p.evaluate(()=>__chapterOneQA.sprintReferenceState215()),set=(axis,btn=[])=>p.evaluate(([axis,btn])=>window.pad219={id:'QA standard',mapping:'standard',connected:true,axes:axis,buttons:Array.from({length:18},(_,i)=>({pressed:btn.includes(i),touched:btn.includes(i),value:btn.includes(i)?1:0}))},[axis,btn]);
const capture=async(role,mode,i,angle,label)=>{let {image,...pose}=await p.evaluate(({i,angle})=>__chapterOneQA.handLocomotion219(i,angle),{i,angle});fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,role+'-'+mode+'-'+label+'.png'),Buffer.from(image.split(',')[1],'base64'));console.log(role,mode,label,JSON.stringify(pose));assert(pose.wrist.every(Number.isFinite)&&pose.jointAngles.flat().every(Number.isFinite));};
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.handLocomotion219);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));await set([0,0,0,0]);await wait(()=>document.body.classList.contains('gamepad'));
for(const role of ['Ben','Johnny']){
 if((await state()).active!==role){await set([0,0,0,0],[9]);await wait(role=>__chapterOneQA.sprintReferenceState215().active===role,role);await set([0,0,0,0]);}
 for(const mode of ['walk','run']){
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await wait(()=>__chapterOneQA.gaitState().grounded);
 await set([0,-1,0,0],mode==='run'?[10]:[]);
 await wait(({mode,role})=>{const q=__chapterOneQA.sprintReferenceState215(),r=q[role.toLowerCase()];return mode==='walk'?q.speed>1.7&&q.speed<3.3&&r.run<.35:q.speed>5&&r.run>.75},{role,mode});
 await capture(role,mode,0,-1.1,'left-front');
 if(mode==='walk'){await capture(role,mode,1,1.1,'right-front');await capture(role,mode,0,-2.1,'left-rear');}
 const before=await p.evaluate(()=>__chapterOneQA.gaitState());await wait(before=>__chapterOneQA.gaitState().joints.some((v,i)=>Math.abs(v-before.joints[i])>.13),before);
 if(mode==='walk')await capture(role,mode,0,-1.5,'left-side');
 const image=await p.evaluate(()=>__chapterOneQA.gaitCapture(.85));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,role+'-'+mode+'-body.png'),Buffer.from(image.split(',')[1],'base64'));
 await set([0,0,0,0]);await wait(()=>__chapterOneQA.sprintReferenceState215().speed<.35);
 }
}
assert.deepEqual(errors,[]);console.log('PASS actual WebGL close-up walk and run hand views');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
