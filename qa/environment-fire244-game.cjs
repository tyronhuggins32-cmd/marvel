const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const mobile=process.env.MOBILE==='1',out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:760,height:600},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile}),errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text());}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:100000});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.worldFireVisualCapture239);
 await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 const first=await p.evaluate(()=>__chapterOneQA.igniteWorldFixture('prop'));const kinds=await p.evaluate(()=>__chapterOneQA.worldFireState().kinds);console.log('Existing registered visual categories',kinds);
 if(kinds.vehicle){for(const [name,value] of [['coat-base',0],['coat-accent',.85]]){const q=await p.evaluate(a=>__chapterOneQA.worldFireVisualCapture239('vehicle',.84,a),value);assert(q?.image);fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(q.image.split(',')[1],'base64'));}}
 for(const kind of (process.env.KINDS?process.env.KINDS.split(','):mobile?['prop','vehicle','tree']:['prop','vehicle','tree','timber','roof'])){
  if(!kinds[kind])continue;
  const fixture=await p.evaluate(k=>__chapterOneQA.igniteWorldFixture(k),kind);if(!fixture){console.log('No visible fixture currently',kind);continue;}
  await p.waitForTimeout(700);
  const q=await p.evaluate(k=>__chapterOneQA.worldFireVisualCapture239(k,.84),kind);
  assert(q?.image&&q.profile);assert.equal(q.metrics.presentation,'folded-ink-sheets-and-sculpted-smoke');assert(q.metrics.activeParticles>0);
  fs.writeFileSync(path.join(out,kind+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log('VFX',kind,q.profile,q.metrics.activeParticles);
  if(kind==='vehicle'){const side=await p.evaluate(k=>__chapterOneQA.worldFireVisualCapture239(k,2.1),kind);assert(side?.image);fs.writeFileSync(path.join(out,kind+'-side.png'),Buffer.from(side.image.split(',')[1],'base64'));}
 }
 assert.deepEqual(errors,[]);assert(fs.readdirSync(out).length>=2);console.log('PASS actual game visual fixtures, rendered art and no page/shader errors',mobile?'mobile':'desktop');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
