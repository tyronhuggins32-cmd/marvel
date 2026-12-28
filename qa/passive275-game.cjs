const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:440,height:748},deviceScaleFactor:3,isMobile:true,hasTouch:true});p.setDefaultTimeout(180000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram|GL_INVALID/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(mode=>{localStorage.setItem('ff17.graphics.quality',mode);localStorage.setItem('ff17.graphics.clarity272','1');window.pad={id:'QA standard',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});window.t0=performance.now();},process.env.MODE||'cinematic');
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/index.html*',r=>{let s=fs.readFileSync(path.join(process.env.REPO,'index.html'),'utf8');const n="}requestAnimationFrame(frame);addEventListener('resize'";assert(s.includes(n));s=s.replace(n,`}window.ready275=performance.now();menuPlay.click();window.pad.axes[2]=.8;[...document.querySelectorAll('aside button')].find(b=>b.textContent==='MEASURE 8s').click();window.probe275=perfProbe274;requestAnimationFrame(frame);addEventListener('resize'`);return r.fulfill({body:s,contentType:'text/html'});});
 await p.goto(process.env.BASE+'/index.html?qa=1&perf=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.probe275?.result);
 const cold=await p.evaluate(()=>{pad.axes[2]=0;return {startup:ready275-t0,capture:probe275.result}});
 console.log('COLD',JSON.stringify(cold));
 await p.waitForTimeout(5000);await p.evaluate(()=>{[...document.querySelectorAll('aside button')].find(b=>b.textContent==='RETEST').click();pad.axes[2]=.8;[...document.querySelectorAll('aside button')].find(b=>b.textContent==='MEASURE 8s').click();});
 await p.waitForFunction(()=>!!window.probe275?.result);const warm=await p.evaluate(()=>{pad.axes[2]=0;return probe275.result});
 console.log('WARM',JSON.stringify(warm));assert(cold.capture.validGameplay);assert(warm.validGameplay);assert.deepEqual(errors,[]);
 if(process.env.REPORT)fs.writeFileSync(process.env.REPORT,JSON.stringify({cold,warm,errors},null,2));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
