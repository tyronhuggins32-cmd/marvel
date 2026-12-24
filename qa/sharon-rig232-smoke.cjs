const {chromium}=require('playwright'),fs=require('fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({viewport:{width:800,height:700},deviceScaleFactor:1});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text());});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const base=process.env.BASE||'http://127.0.0.1:8933',out=process.env.SCREENSHOT_DIR||'/tmp/sharon232after';fs.mkdirSync(out,{recursive:true});const save=(n,u)=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
await p.goto(base+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});
await p.waitForFunction(()=>__storyQA?.snapshot().state==='ready',null,{timeout:110000});
save('normal-start',await p.evaluate(()=>__storyQA.sharonNormalCapture230()));await p.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));await p.waitForTimeout(400);
save('front',await p.evaluate(()=>__storyQA.sharonCapture229(Math.PI,false)));save('front-torso',await p.evaluate(()=>__storyQA.sharonBodyCapture230(Math.PI,1.18,1.65)));save('torso',await p.evaluate(()=>__storyQA.sharonBodyCapture230(Math.PI*.76,1.38,1.50)));save('side-torso',await p.evaluate(()=>__storyQA.sharonBodyCapture230(Math.PI*.5,1.38,1.50)));console.log('PASS frozen front/body render',await p.evaluate(()=>__storyQA.snapshot()));
// Exercise actual keyboard controls before a long photography session.
await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForFunction(()=>__storyQA.snapshot().speed>3.8,null,{timeout:60000});const run=await p.evaluate(()=>__storyQA.snapshot().speed);save('sprint',await p.evaluate(()=>__storyQA.sharonNormalCapture230()));await p.keyboard.up('Shift');await p.keyboard.up('w');
await p.waitForFunction(()=>__storyQA.snapshot().speed<.35,null,{timeout:45000});const stopped=await p.evaluate(()=>__storyQA.snapshot().speed);await p.keyboard.down('d');await p.waitForFunction(()=>__storyQA.snapshot().speed>1.5,null,{timeout:45000});const pivot=await p.evaluate(()=>__storyQA.snapshot().speed);save('stop-pivot',await p.evaluate(()=>__storyQA.sharonNormalCapture230()));await p.keyboard.up('d');
assert.deepEqual(errors,[]);console.log('PASS actual sprint/stop/pivot',run,stopped,pivot);
if(process.env.HOTEL_TEST){await p.goto(base+'/story.html?qa=1&part=3',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>__storyQA?.snapshot().state==='ready'&&__storyQA.snapshot().part===3,null,{timeout:110000});save('hotel',await p.evaluate(()=>__storyQA.sharonNormalCapture230()));console.log('PASS actual hotel',await p.evaluate(()=>__storyQA.snapshot()));assert.deepEqual(errors,[]);}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
