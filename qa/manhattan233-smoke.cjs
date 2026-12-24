const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const mobile=process.env.MOBILE==='1', out=process.env.SCREENSHOT_DIR||'/tmp/manhattan233-qa';fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:900,height:650},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
 p.setDefaultTimeout(120000);const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});
 await wait(()=>window.__chapterOneQA?.manhattanArtCapture233);
 assert.match(await p.locator('#menuQuality').textContent(),/BALANCED/);assert.match(await p.locator('#menuStyle').textContent(),/ILLUSTRATED/);
 await p.locator('#menuChapters').click({force:true});await p.getByRole('button',{name:'PART 4: FLAME ON',exact:false}).click({force:true});
 await wait(()=>__chapterOneQA.campaignState().zone==='manhattan');
 const city=()=>p.evaluate(()=>__chapterOneQA.manhattanState()),init=await city();assert.equal(init.zone,'manhattan');
 async function snap(view){const q=await p.evaluate(v=>__chapterOneQA.manhattanArtCapture233(v),view);assert(q.image);fs.writeFileSync(path.join(out,view+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(view,JSON.stringify({stats:q.stats,geometry:q.geometry}));}
 await p.waitForTimeout(550);await snap('gameplay');
 // Ordinary flight from the selected story opening, not a mocked fixture.
 await p.keyboard.down('w');await wait(a=>{const q=__chapterOneQA.manhattanState();return Math.hypot(q.player[0]-a[0],q.player[2]-a[2])>1.2},init.player);await p.keyboard.up('w');
 await snap('flight');
 for(const v of (process.env.QUICK==='1'?['street','roof']:['street','avenue','facade','roof','tower','skyline']))await snap(v);
 if(!mobile){
  await p.evaluate(a=>__chapterOneQA.landManhattan214(a),init.anchors.julie);await wait(()=>__chapterOneQA.manhattanState().mission.includes('INTERACT to enter'));
  await p.locator('#lift').click();await wait(()=>__chapterOneQA.baxterInteriorState214()?.floor?.id==='julie');assert.equal((await city()).floor,'julie');console.log('PASS real Part4 menu, ordinary flight, Julie roof/access');
  // A dedicated checkpoint verifies Baxter entrance without skipping the
  // normal map's geometry or altering any collider.
  await p.evaluate(()=>__chapterOneQA.beginManhattanBaxterCheckpoint());await p.evaluate(a=>__chapterOneQA.landManhattan214(a),init.anchors.baxter);await wait(()=>__chapterOneQA.manhattanState().mission.includes('INTERACT to enter'));await p.locator('#lift').click();await wait(()=>__chapterOneQA.baxterInteriorState214()?.floor?.id==='lobby');console.log('PASS Baxter entrance and actual lobby');
 }
 assert.deepEqual(errors,[]);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
