// Actual in-game wardrobe checks: no attack or environmental-fire tests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:780,height:540},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000}),state=()=>p.evaluate(()=>__chapterOneQA.teamWardrobeState()),capture=async(name,angle)=>{if(process.env.SCREENSHOT_DIR){const im=await p.evaluate(a=>__chapterOneQA.teamWardrobeCapture(a),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));}};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.teamWardrobeState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
 for(const [key,role,min,z] of [['1','ben',8,-55],['2','reed',1,-42],['3','torch',10,-12],['4','sue',20,24]]){
  await p.keyboard.press(key);await wait(r=>__chapterOneQA.teamWardrobeState().role===r,role);
  if(role==='torch'&&(await p.evaluate(()=>__chapterOneQA.torchHeadState().flameEnabled))){await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');}
  await p.evaluate(z=>__chapterOneQA.goToObjective(0,z,0,0),z);await wait(()=>__chapterOneQA.gaitState().grounded);
  const s=await state();assert(s.list.filter(x=>x.visible&&x.finite&&x.count>0).length>=min,JSON.stringify(s));console.log('WARDROBE',role,s.list.filter(x=>x.visible).map(q=>q.name));
  await capture(role+'-front',0);await capture(role+'-side',Math.PI/2);
  const from=s.position;await p.keyboard.down('w');
  await wait(from=>{const s=__chapterOneQA.teamWardrobeState();return Math.hypot(s.position[0]-from[0],s.position[2]-from[2])>.30&&s.secondary.some(x=>x.kind==='cloth'&&x.peak>.0001)},from);
  await capture(role+'-walk',.70);const a=await state();assert(a.secondary.every(x=>x.peak<=x.max+.00001));await p.keyboard.up('w');
  console.log('FABRIC IN MOTION',role,Math.max(...a.secondary.filter(x=>x.kind==='cloth').map(x=>x.peak)));
  if(role==='torch'){await p.keyboard.down('h');await wait(()=>{const s=__chapterOneQA.teamWardrobeState();return s.flame&&s.list.filter(x=>x.layer&&x.visible).length===0&&__chapterOneQA.torchTakeoffState().aura.auraVisible===2});await p.keyboard.up('h');console.log('TORCH CLOTH LAYERS HIDDEN DURING FLAME ON');}
 }
 assert.deepEqual(errors,[]);console.log('PASS all four actual heroes garment meshes and moving fabric, torch Flame On cleanup, no renderer errors.');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
