const {chromium}=require('playwright'),fs=require('fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
for(const mobile of process.env.MOBILE_ONLY? [true]:process.env.DESKTOP_ONLY?[false]:[false,true]){
const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:720,height:720},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:1});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','clean')});
if(process.env.CDN_VENDOR)await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto((process.env.BASE||'http://127.0.0.1:8831')+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>__storyQA?.snapshot().state==='ready',null,{timeout:110000});
const out=process.env.SCREENSHOT_DIR||'/tmp/sharon229final';fs.mkdirSync(out,{recursive:true});
const prefix=mobile?'mobile-':'desktop-';
await p.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));
async function shot(angle,name,close=false){const u=await p.evaluate(([a,c])=>__storyQA.sharonCapture229(a,c),[angle,close]);fs.writeFileSync(path.join(out,prefix+name+'.png'),Buffer.from(u.split(',')[1],'base64'));}
for(const [angle,id] of [[0,'rear'],[Math.PI,'front'],[Math.PI*.5,'side'],[Math.PI*.76,'three-quarter']]){await shot(angle,id);await shot(angle,id+'-face',true);}
await p.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));await p.keyboard.down('w');await p.waitForFunction(()=>__storyQA.snapshot().speed>1.8,null,{timeout:65000});const walk=await p.evaluate(()=>__storyQA.snapshot().speed);await shot(Math.PI*.76,'walk');await p.keyboard.up('w');
await p.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));await p.keyboard.down('Shift');await p.keyboard.down('w');await p.waitForFunction(()=>__storyQA.snapshot().speed>3.8,null,{timeout:65000});const run=await p.evaluate(()=>__storyQA.snapshot().speed);await shot(Math.PI*.76,'run');await p.keyboard.up('w');await p.keyboard.up('Shift');
assert(run>walk);for(const outfit of ['town','part3-day','part3-night']){await p.evaluate(o=>__storyQA.sharonPreviewOutfit229(o),outfit);await shot(Math.PI*.76,'outfit-'+outfit);}
assert.deepEqual(errors,[]);console.log('PASS actual '+prefix+'Sharon human mesh, four cardinal angles plus close head, walk/run no WebGL exceptions',walk,run);await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
