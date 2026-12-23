/* Actual game smoke: select playable Reed, hold movement inputs, then inspect
   finite ground poses and actual independent wardrobe/hair constraints. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||'/tmp/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:680,height:390},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.log('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
 const vendor=process.env.CDN_VENDOR||'/tmp/browser186/vendor';
 for(const [u,path] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:require('path').join(vendor,path),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null,t=90000)=>p.waitForFunction(f,a,{timeout:t});
 try{
  await p.goto((process.env.BASE||'http://127.0.0.1:8898')+'/index.html?qa=1&part=18',{waitUntil:'domcontentloaded'});
  await wait(()=>__chapterOneQA?.royalState()?.phase==='crisis');await p.locator('#royalPanel button').filter({hasText:'REED'}).click();await wait(()=>__chapterOneQA.gaitState().role==='reed');
  for(const [mode,run,loc] of [['walk',false,[-5.6,16]],['run',true,[4.8,11]]]){
   await p.evaluate(([x,z])=>__chapterOneQA.goToObjective(x,z,0,0),loc);
   const start=await p.evaluate(()=>__chapterOneQA.gaitState().position);
   if(run)await p.keyboard.down('ShiftLeft');await p.keyboard.down('w');
   await wait(({start,run})=>{const q=__chapterOneQA.gaitState(),m=__chapterOneQA.secondaryState().Reed;
     return q.pose.motion>.5&&(run?q.pose.run>.6:q.pose.run<.3)&&Math.hypot(q.position[0]-start[0],q.position[2]-start[2])>.50&&m.some(s=>s.kind==='cloth'&&s.peak>.0005)&&m.some(s=>s.kind==='hair'&&s.peak>.00015);
   },{start,run});
   const state=await p.evaluate(()=>({gait:__chapterOneQA.gaitState(),surfaces:__chapterOneQA.secondaryState().Reed}));
   console.log(mode,state.gait.position,state.gait.pose,state.surfaces.map(s=>[s.kind,s.vertices,s.peak]));assert(state.surfaces.every(q=>q.peak<=q.max+.00001&&q.minDot>=-.000001));
   if(process.env.SCREENSHOT_DIR){const data=await p.evaluate(()=>__chapterOneQA.gaitCapture());fs.writeFileSync(process.env.SCREENSHOT_DIR+'/reed188-game-'+mode+'.png',Buffer.from(data.split(',')[1],'base64'))}
   await p.keyboard.up('w');if(run)await p.keyboard.up('ShiftLeft');await wait(()=>__chapterOneQA.gaitState().pose.motion<.40);
  }
  assert.deepEqual(errors,[]);console.log('Reed actual gameplay movement, walk/run skin and wardrobe, zero shader/page errors PASS')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
