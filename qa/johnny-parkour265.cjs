const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(100000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad264=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad264?[window.pad264]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:100000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const pad=async(x,z,pressed=[])=>p.evaluate(({x,z,pressed})=>{window.pad264={id:'QA standard PS5',mapping:'standard',connected:true,axes:[x,z,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:pressed.includes(i),value:Number(pressed.includes(i))}))}},{x,z,pressed});
 const s=()=>p.evaluate(()=>({f:__chapterOneQA.aerialPoseState().freeflow,a:__chapterOneQA.aerialPoseState(),s:__chapterOneQA.snapshot()}));
 async function snap(name){const q=await p.evaluate(()=>({image:__chapterOneQA.gameplayFrame230(),f:__chapterOneQA.aerialPoseState().freeflow,parkour:__chapterOneQA.aerialPoseState().parkour,stats:__chapterOneQA.performance262()}));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(name,q.parkour,q.stats.draws);assert(q.stats.draws.calls>0&&q.stats.draws.pixels>0);}
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded',timeout:100000});await wait(()=>!!__chapterOneQA?.aerialPoseState);console.log('ready');
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,60,0,Math.PI)});
 await pad(0,0,[13]);await wait(()=>!__chapterOneQA.aerialPoseState().parkour.flameEnabled);await pad(0,0);await wait(()=>__chapterOneQA.aerialPoseState().parkour.grounded);
 const standing=await p.evaluate(()=>__chapterOneQA.parkourFrame265().bones);
 await pad(0,-1,[10]);await wait(()=>__chapterOneQA.snapshot().speed>6);
 await pad(0,-1,[10,1]);await wait(()=>__chapterOneQA.aerialPoseState().parkour.mode==='slide');await wait(()=>__chapterOneQA.aerialPoseState().parkour.age>.24);const slide=await p.evaluate(()=>__chapterOneQA.parkourFrame265());fs.writeFileSync(path.join(out,'slide-side.png'),Buffer.from(slide.image.split(',')[1],'base64'));console.log('slide bones',standing,slide.bones);assert(slide.bones.headY<standing.headY-.20);await snap('slide');const slideState=await s();assert(slideState.a.parkour.height>=slide.bones.headY+.10||slide.bones.headY<1.05,'physical clearance never smaller than the low pose');if(process.env.SLIDE_ONLY){assert.deepEqual(errors,[]);console.log('PASS low side pose, measured clearance and real slider movement.');return;}
 await pad(0,0);await wait(()=>__chapterOneQA.aerialPoseState().parkour.mode==='idle');
 const site=await p.evaluate(()=>__chapterOneQA.parkourSite265('vault'));console.log('vault site',site);assert(site);
 await p.evaluate(q=>__chapterOneQA.goToObjective(q.x,q.z,0,q.heading),site);await wait(()=>__chapterOneQA.aerialPoseState().parkour.grounded);
 await pad(0,-1,[0]);await wait(()=>__chapterOneQA.aerialPoseState().parkour.mode==='vault');await pad(0,-1);await wait(()=>__chapterOneQA.aerialPoseState().parkour.position[1]>.80);const vault=await p.evaluate(()=>__chapterOneQA.parkourFrame265());fs.writeFileSync(path.join(out,'vault-side.png'),Buffer.from(vault.image.split(',')[1],'base64'));await snap('vault');
 await pad(0,0);await wait(()=>__chapterOneQA.aerialPoseState().parkour.grounded);
 const ledge=await p.evaluate(()=>__chapterOneQA.parkourSite265('ledge-hop'));console.log('ledge',ledge);assert(ledge);
 await p.evaluate(q=>__chapterOneQA.goToObjective(q.x,q.z,0,q.heading),ledge);await wait(()=>__chapterOneQA.aerialPoseState().parkour.grounded);
 await pad(0,-1,[0]);await wait(()=>__chapterOneQA.aerialPoseState().parkour.mode==='ledge-hop');await pad(0,-1);await wait(()=>__chapterOneQA.aerialPoseState().parkour.position[1]>.8);const hop=await p.evaluate(()=>__chapterOneQA.parkourFrame265());fs.writeFileSync(path.join(out,'ledge-side.png'),Buffer.from(hop.image.split(',')[1],'base64'));await wait(q=>{const a=__chapterOneQA.aerialPoseState().parkour.position;return a[1]>q.height-.02&&Math.hypot(a[0]-q.landing.x,a[2]-q.landing.z)<.5},ledge);await snap('ledge-crest');await pad(0,0);await wait(()=>__chapterOneQA.aerialPoseState().parkour.grounded);
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,60,0,Math.PI));await pad(0,-1,[0]);await wait(()=>__chapterOneQA.aerialPoseState().parkour.position[1]>.25);await pad(0,-1);await wait(()=>!__chapterOneQA.aerialPoseState().parkour.grounded);await pad(0,-1,[0]);await wait(()=>__chapterOneQA.aerialPoseState().parkour.mode==='fire-boost');await snap('fire-boost');
 // Continue holding the same input to join live flight without replacing position.
 await wait(()=>__chapterOneQA.aerialPoseState().parkour.flameEnabled&&__chapterOneQA.aerialPoseState().flight);await snap('rocket-transition');
 await pad(0,0);
 // Real flight landing from an open-road starting pose. Skim and deliberately
 // double-press Circle at low height to request the running transition.
 await p.evaluate(()=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(0,55,1.4,Math.PI)});
 await pad(0,-1);await wait(()=>__chapterOneQA.snapshot().speed>10);
 await pad(0,-1,[1]);await wait(()=>__chapterOneQA.aerialPoseState().freeflow.skim);await pad(0,-1);
 await wait(()=>!__chapterOneQA.aerialPoseState().freeflow.skim);await pad(0,-1,[1]);
 await wait(()=>__chapterOneQA.aerialPoseState().parkour.runningLandings>0);
 await snap('running-landing');await pad(0,0);
 assert.deepEqual(errors,[]);console.log('PASS actual input slide, physical vault and ledge hop, fire-assisted jump, continuous held-X rocket flight. Sample rendering, not hardware FPS.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
