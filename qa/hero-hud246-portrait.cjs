const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
for(const [url,file] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(url,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,file),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000}),base=process.env.BASE;
await p.goto(base+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>!!window.__chapterOneQA);await p.evaluate(()=>document.getElementById('menuPlay').click());
for(const role of ['ben','torch','reed','sue']){
 if(role!=='ben')await p.evaluate(()=>document.getElementById('heroName').click());
 await wait(r=>document.querySelector('#statusPanel').dataset.role===r&&!document.body.classList.contains('menuOpen'),role);
 const v=await p.evaluate(()=>{const s=document.querySelector('#statusPanel'),m=document.querySelector('#mission'),r=s.getBoundingClientRect(),q=m.getBoundingClientRect();return {role:s.dataset.role,text:s.innerText,box:[r.x,r.y,r.width,r.height],mission:[q.x,q.y,q.width,q.height],overlap:r.left<q.right&&r.right>q.left&&r.top<q.bottom&&r.bottom>q.top,inside:r.left>=0&&r.right<=innerWidth+1};});
 assert(!v.overlap&&v.inside);if(role!=='ben')assert(!/\bCLOBBER\b|\bBULLDOZE\b/.test(v.text));console.log('portrait',role,JSON.stringify(v));
 if(role==='torch'){await p.evaluate(()=>__chapterOneQA.setTorchForm(true));await wait(()=>!document.querySelector('#thermalRow246').hidden&&document.querySelector('#specialLabel246').textContent==='NOVA FLAME');assert(!(await p.locator('#statusPanel').innerText()).includes('CLOBBER'));console.log('portrait Torch flame state verified');}
}
await p.goto(base+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>window.__storyQA?.snapshot().state==='ready');const s=await p.locator('#hud').innerText();assert(s.includes('SHARON SELLECK'));assert(!s.includes('CLOBBER'));assert.deepEqual(errors,[]);console.log('PASS actual portrait mobile-sized four heroes and civilian story HUD, no page/shader errors');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
