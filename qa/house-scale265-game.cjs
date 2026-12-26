const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(150000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated');window.pad265=null;Object.defineProperty(navigator,'getGamepads',{value:()=>window.pad265?[window.pad265]:[]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:150000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const pad=async(x,z,pressed=[])=>p.evaluate(({x,z,pressed})=>{window.pad265={id:'QA standard PS5',mapping:'standard',connected:true,axes:[x,z,0,0],buttons:Array.from({length:18},(_,i)=>({pressed:pressed.includes(i),value:Number(pressed.includes(i))}))}},{x,z,pressed});
 async function shot(name,capture=null){const q=await p.evaluate(c=>{const image=c===null?__chapterOneQA.gameplayFrame230():__chapterOneQA.residenceCapture255(c);return {image,state:__chapterOneQA.snapshot(),stats:__chapterOneQA.performance262()};},capture);fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(name,q.state.position,q.stats.draws);}
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded',timeout:150000});await wait(()=>!!__chapterOneQA?.countyHouseSites223);console.log('READY');
 const houses=await p.evaluate(()=>__chapterOneQA.countyHouseSites223());assert.equal(houses.core.length,24);assert.equal(houses.outer.length,37);
 assert(houses.core.every(h=>h.entrance?.height>=2.35&&h.roof>=4.8));assert(houses.outer.every(h=>(h.entrance265??h.entrance)?.height>1.95));
 const h=houses.core[0],side=h.side,heading=side*Math.PI/2;
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(({h,heading})=>__chapterOneQA.goToObjective(h.entrance.x+h.side*1.25,h.entrance.z,0,heading),{h,heading});await shot('ben-house-scale',0);
 await p.evaluate(({h,heading})=>{__chapterOneQA.startFlight(1);__chapterOneQA.inspectTownPoint(h.entrance.x+h.side*1.25,h.entrance.z,heading);},{h,heading});
 await wait(()=>__chapterOneQA.aerialPoseState().parkour.grounded);await p.waitForTimeout(250);await shot('johnny-door');
 await pad(0,-1);await wait(h=>{const p=__chapterOneQA.snapshot().position;return p[0]>h.bounds.minX+.4&&p[0]<h.bounds.maxX-.4&&p[2]>h.bounds.minZ+.2&&p[2]<h.bounds.maxZ-.2;},h);await pad(0,0);await shot('full-size-interior');
 const outer=houses.outer.find(h=>Math.abs(h.x)>80&&(h.entrance265||h.entrance));assert(outer);
 // Use actual outer metadata, not assumptions about old cottages.
 const door=outer.entrance||outer.entrance265;
 await p.evaluate(d=>__chapterOneQA.inspectTownPoint(d.x,d.z+1.35,0),door);await wait(()=>__chapterOneQA.countyStreamState().loaded>0);await p.waitForTimeout(350);await shot('outer-house');
 await pad(0,-1);await wait(h=>{const p=__chapterOneQA.snapshot().position;return Math.abs(p[0]-h.x)<h.w/2-.25&&Math.abs(p[2]-h.z)<h.d/2-.25;},outer);await pad(0,0);await shot('outer-interior');
 await p.evaluate(h=>{__chapterOneQA.startFlight(1);__chapterOneQA.goToObjective(h.x,h.z,h.roof+2,0);},h);await pad(0,0,[13]);await wait(()=>!__chapterOneQA.aerialPoseState().parkour.flameEnabled);await pad(0,0);
 await wait(h=>{const s=__chapterOneQA.aerialPoseState().parkour;return s.grounded&&s.position[1]>h.roof-1.4;},h);await shot('solid-resized-roof');
 assert.deepEqual(errors,[]);console.log('PASS actual game relative scale, core and streamed doorway movement, solid resized roof landing; rendered samples, not FPS.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
