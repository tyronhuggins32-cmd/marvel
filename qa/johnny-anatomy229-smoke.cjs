// Actual game portrait, ordinary walk and both forms only.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:680,height:600},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:120000});await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.johnnyFaceCapture);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>{__chapterOneQA.setTorchForm(false);__chapterOneQA.goToObjective(0,-55,0,0)});
 await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().humanVisible>0);
 const capture=async(name,angle)=>{const im=await p.evaluate(a=>__chapterOneQA.johnnyFaceCapture(a),angle);assert(im.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'))};
 for(const [name,a] of [['front',0],['threequarter-right',.65],['right-profile',Math.PI/2],['back',Math.PI],['left-profile',-Math.PI/2],['threequarter-left',-.65]])await capture(name,a);
 const whole=async(name,a)=>{const im=await p.evaluate(x=>__chapterOneQA.torchPortrait(x),a);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'))};
 await whole('body-front',0); await whole('body-profile',Math.PI/2); await whole('body-back',Math.PI);
 await p.keyboard.down('w');await wait(()=>__chapterOneQA.snapshot().speed>.35);await whole('walking',.5); await p.keyboard.down('Shift'); await p.waitForTimeout(1000);await whole('running',.5);await p.keyboard.up('Shift');await p.keyboard.up('w');await capture('after-walk',.5);
 await p.evaluate(()=>__chapterOneQA.setTorchForm(true));await wait(()=>__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().jBurningHeadVisible&&__chapterOneQA.torchTakeoffState().aura.level>.92);await capture('flame',.45);
 await p.evaluate(()=>__chapterOneQA.setTorchForm(false));await wait(()=>!__chapterOneQA.torchHeadState().jBurningHeadVisible);await capture('restored',0);
 assert.deepEqual(errors,[]);console.log('PASS actual game portrait in six close-up angles, walk, flame and restoration');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
