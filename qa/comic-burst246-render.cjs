const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const mobile=process.env.MOBILE==='1',out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:mobile?{width:844,height:390}:{width:780,height:580},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile}),errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text());}});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:100000});
await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.previewComicBurst244);
await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
const started=await p.evaluate(()=>__chapterOneQA.previewComicBurst244());assert(started?.active===1);console.log('Opened cosmetic art-only preview');
for(const [name,min,angle] of [['flash',.11,.73],['layering',.48,.95],['debris',1.07,1.85],['smoke',1.63,.55],['contact',2.18,.85]]){
 const h=await wait(([min,angle])=>{const m=__chapterOneQA.comicBurstView244();if(!m.stages[0]||m.stages[0].age<min)return false;return __chapterOneQA.comicBurstCapture244(angle)},[min,angle]);const q=await h.jsonValue();assert(q?.image&&q.metrics.cosmeticOnly&&q.metrics.dynamicLights===0);const st=q.metrics.stages[0];assert(st.confetti>10&&st.smoke>=5&&Number.isFinite(st.light));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(name,st);
}
await wait(()=>__chapterOneQA.comicBurstView244().active===0);await p.evaluate(()=>__chapterOneQA.restoreComicBurst244());
assert.deepEqual(errors,[]);console.log('PASS actual game rendered compact cosmetic flash, painted confetti, smoke, ground accent; cleanup');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1});
