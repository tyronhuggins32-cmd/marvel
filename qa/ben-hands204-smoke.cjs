// Render-only wardrobe regression. No combat tests.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:760,height:530},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.error(m.text())}});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))if(process.env.CDN_VENDOR)await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:90000}),state=()=>p.evaluate(()=>__chapterOneQA.benUniformState()),capture=async(name,angle)=>{if(process.env.SCREENSHOT_DIR){const im=await p.evaluate(a=>__chapterOneQA.thingModelCapture(a,false),angle);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));}};
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.benUniformState);await p.locator('#menuPlay').click();await wait(()=>document.body.classList.contains('benFreeRoam'));await p.evaluate(()=>__chapterOneQA.goToObjective(0,-55,0,0));await wait(()=>__chapterOneQA.benArcadeState().grounded);
 const hs=()=>p.evaluate(()=>__chapterOneQA.benHandState());
 const h=await hs();console.log('HANDS',h);assert(h.hands.length===2&&h.hands.every(q=>q.digitCount===4&&q.finite&&q.vertices>800));assert(h.companion.every(q=>q.digitCount===4&&q.finite));
 async function hand(name,side,angle){const im=await p.evaluate(([i,a])=>__chapterOneQA.benHandCapture(i,a),[side,angle]);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(im.split(',')[1],'base64'));}
 for(const [name,i,a] of [['hand-front',0,.25],['hand-side',0,-1.4],['hand-back',0,2.65],['right-hand',1,.6]])await hand(name,i,a);
 await capture('full',.45);
 await p.keyboard.down('w');await p.keyboard.down('Shift');await wait(()=>__chapterOneQA.benArcadeState().speed>.4);await wait(()=>Math.abs(__chapterOneQA.benHandState().hands[0].curl-.65)>.06);const moving=await hs();assert(moving.hands.every(q=>q.finite));await hand('moving-hand',0,-.25);await p.keyboard.up('Shift');await p.keyboard.up('w');
 assert.deepEqual(errors,[]);console.log('PASS hands in actual WebGL');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
