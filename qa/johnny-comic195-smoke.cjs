// Actual rendered character and fictional beam presentation in an empty stage.
// Verify visible geometry only; no hostile targets or damage assertions.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:850,height:520},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:75000}),shot=async n=>{if(process.env.SCREENSHOT_DIR)await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,n+'.png')})};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.beamArtState);
 await p.evaluate(()=>{__chapterOneQA.setTorchForm(true);__chapterOneQA.goToObjective(0,-23,0,0)});
 await wait(()=>__chapterOneQA.torchHeadState().jBurningHeadVisible&&__chapterOneQA.aerialPoseState().flameArt.level>.9);
 await p.keyboard.down('u');
 await wait(()=>{const s=__chapterOneQA.beamArtState();return s.visible&&s.continuous&&s.length>.6&&s.blocked&&document.body.dataset.johnnyCastPhase==='beam'});
 const beam=await p.evaluate(()=>__chapterOneQA.beamArtState());assert.equal(beam.shells,3);assert(beam.endpoint.every(Number.isFinite));console.log('VISIBLE STATIC SURFACE ENDPOINT',beam);await shot('beam-contact');if(process.env.SCREENSHOT_DIR){const im=await p.evaluate(()=>__chapterOneQA.beamSideCapture());if(im)require('fs').writeFileSync(path.join(process.env.SCREENSHOT_DIR,'beam-side.png'),Buffer.from(im.split(',')[1],'base64'));}
 await p.keyboard.up('u');await wait(()=>!__chapterOneQA.beamArtState().visible);
 await p.evaluate(()=>__chapterOneQA.beginManhattanPart4());await wait(()=>__chapterOneQA.aerialPoseState().flight);
 await p.keyboard.press('e');await wait(()=>__chapterOneQA.aerialPoseState().castPhase==='bloom');await shot('city-bloom');console.log('CITY COSMETIC CAST',await p.evaluate(()=>__chapterOneQA.aerialPoseState()));
 await wait(()=>__chapterOneQA.aerialPoseState().castPhase==='idle');await p.keyboard.down('w');
 await wait(()=>__chapterOneQA.cinemaState().viewSpeed>3);await shot('city-flight');
 await p.keyboard.up('w');await wait(()=>__chapterOneQA.cinemaState().viewSpeed<.5);
 assert.deepEqual(errors,[]);console.log('PASS continuous visual beam at existing scenery endpoint, hide on release, cosmetic cast, flight acceleration and settling.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
