// Actual rendered free-roam presentation. Existing inputs, empty patch of
// road, no NPC interaction or changes to game rules.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.__testPad?[window.__testPad]:[]})});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
// This option is only a software-renderer test harness optimization. The real
// input/movement/animation loop still runs; only regular camera drawing is
// skipped. Snapshot cameras always render the real production scene.
if(process.env.THROTTLE_RENDER_QA==='1'){
 await p.route(process.env.BASE+'/index.html?qa=1',r=>{
  const src=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const anchor="document.body.dataset.artStyle=comicStyle;";assert.ok(src.includes(anchor));
  const injected=src.replace(anchor,anchor+"const drawn255=comicRenderer.render.bind(comicRenderer);comicRenderer.render=(sc,cam)=>cam!==camera?drawn255(sc,cam):undefined;");
  return r.fulfill({contentType:'text/html',body:injected});
 });
}
const wait=(f,a=null,t=180000)=>p.waitForFunction(f,a,{timeout:t,polling:'raf'}),state=()=>p.evaluate(()=>({m:__chapterOneQA.benMotion208State(),a:__chapterOneQA.benArcadeState()}));
const capture=async(name,angle=.7)=>{const im=await p.evaluate(a=>__chapterOneQA.thingModelCapture(a),angle);assert(im?.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'))};
const capturePhase=async(name,phase,angle=.7)=>{const handle=await wait(([phase,angle])=>{const m=__chapterOneQA.benMotion208State(),a=__chapterOneQA.benArcadeState();if(m.air.phase!==phase)return false;return {image:__chapterOneQA.thingModelCapture(angle),m,a};},[phase,angle]);const result=await handle.jsonValue();assert(result.image?.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(result.image.split(',')[1],'base64'));return result};
const place=(x,z,y=0)=>p.evaluate(([x,z,y])=>__chapterOneQA.goToObjective(x,z,y,0),[x,z,y]);
const button=(i,pressed)=>p.evaluate(([i,pressed])=>{window.__testPad??={id:'QA standard controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};window.__testPad.buttons[i]={pressed,value:pressed?1:0,touched:pressed}},[i,pressed]);
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:180000});console.log('DOM loaded');await wait(()=>window.__chapterOneQA?.benMotion208State);console.log('QA ready');await p.evaluate(()=>document.querySelector('#menuPlay').click());console.log('PLAY clicked');await wait(()=>document.body.classList.contains('benFreeRoam')&&!!__chapterOneQA.benMotion208State());console.log('Free roam ready');await place(0,122);await wait(()=>__chapterOneQA.benArcadeState().grounded);console.log('Grounded');
await button(0,true);await wait(()=>__chapterOneQA.benArcadeState().jumpCharge>1.05);await capture('charge',.65);const charge=await state();console.log('CHARGE',charge.m.air,charge.a.groundContact);assert(Math.abs(charge.a.groundContact)<.05);assert(charge.m.air.drop>.17);
await button(0,false);const rise=await capturePhase('takeoff','takeoff',Math.PI/2);console.log('TAKEOFF',rise.m.air);assert(rise.m.air.comicMarks.streaks>0);
console.log('APEX',(await capturePhase('apex','apex',.75)).m.air);
console.log('DESCENT',(await capturePhase('descent','descent',Math.PI/2)).m.air);
const land=await capturePhase('landing','landing',.75);console.log('LAND',land.m.air,land.a.groundContact);assert(Math.abs(land.a.groundContact)<.05);
await wait(()=>__chapterOneQA.benMotion208State().air.phase==='ground'&&__chapterOneQA.benArcadeState().grounded);
await button(0,true);await wait(()=>__chapterOneQA.benArcadeState().jumpCharge>.9);await button(0,false);await wait(()=>{const s=__chapterOneQA.benArcadeState();return !s.grounded&&s.position[1]>3.5});await button(1,true);const comicAir=await capturePhase('comic-air','comic descent',.75);console.log('COMIC AIR',comicAir.m.air);await button(1,false);const special=await capturePhase('comic-landing','comic landing',Math.PI/2);console.log('COMIC LAND',special.m.air,special.a.groundContact);assert(Math.abs(special.a.groundContact)<.05);assert(special.m.air.comicMarks.kind==='comic');
await capturePhase('comic-recovery','comic recovery',.75);
await wait(()=>__chapterOneQA.benMotion208State().air.phase==='ground'&&__chapterOneQA.benArcadeState().grounded);assert.deepEqual(errors,[]);console.log('PASS actual charge, takeoff, apex, landing, comic marks and recovery');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
