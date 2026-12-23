// Rendered QA for Ben's geometry and pose rig in ordinary free roam.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('fs');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const p=await b.newPage({viewport:{width:960,height:700}}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR',e.message)});p.on('console',m=>{if(m.type()==='error'&&!/404.*favicon/.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
 const urls={'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'};
 for(const [u,f] of Object.entries(urls))await p.route(u,r=>r.fulfill({path:path.join(process.env.VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 try{
  await p.goto((process.env.BASE||'http://127.0.0.1:8918')+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:90000});
  await p.waitForFunction(()=>typeof window.__chapterOneQA?.thingSculptState==='function',null,{timeout:90000});
  await p.evaluate(()=>__chapterOneQA.beginAttilanCheckpoint());await p.evaluate(()=>__chapterOneQA.goToObjective(0,12,0,0));
  let a=await p.evaluate(()=>__chapterOneQA.thingSculptState());assert(a.independent&&a.bodyVertices>10000&&a.clothVertices>100&&a.body);console.log('MODEL',a);
  const save=async(name,angle,close)=>{if(process.env.SCREENSHOT_DIR){const u=await p.evaluate(args=>__chapterOneQA.thingModelCapture(...args),[angle,close]);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(u.split(',')[1],'base64'))}};
  await save('thing191-game-front',0,false);await save('thing191-game-head',.24,true);await save('thing191-game-side',Math.PI/2,false);
  const before=await p.evaluate(()=>__chapterOneQA.gaitState());await p.keyboard.down('w');await p.waitForFunction(q=>{const s=__chapterOneQA.gaitState();return Math.hypot(s.position[0]-q[0],s.position[2]-q[2])>.65&&s.pose.motion>.2},before.position,{timeout:45000});
  console.log('WALK',await p.evaluate(()=>__chapterOneQA.gaitState()));await save('thing191-game-walk',.7,false);await p.keyboard.up('w');await p.waitForTimeout(400);
  const beforeRun=await p.evaluate(()=>__chapterOneQA.gaitState());await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForFunction(q=>{const s=__chapterOneQA.gaitState();return Math.hypot(s.position[0]-q[0],s.position[2]-q[2])>1&&s.pose.run>.3},beforeRun.position,{timeout:45000});
  console.log('RUN',await p.evaluate(()=>__chapterOneQA.gaitState()));await save('thing191-game-run',.8,false);await p.keyboard.up('w');await p.keyboard.up('Shift');
  assert.deepEqual(errors,[]);console.log('PASS actual WebGL: Ben model, independent skeleton, ordinary walk/run, front/side/head renders; no shader/page errors');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
