// Matched game-distance and torso review of the actual rendered model. Select
// Annual 17 through the real menu, with default Illustrated/Balanced settings.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:800,height:700},deviceScaleFactor:1});p.setDefaultTimeout(120000);const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/story.html?*',r=>{const u=new URL(r.request().url());if(u.searchParams.has('qa'))return r.continue();u.searchParams.set('qa','1');return r.fulfill({status:302,headers:{Location:u.href}})});
 const wait=()=>p.waitForFunction(()=>!!window.__chapterOneQA,null,{timeout:120000});
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait();assert.match(await p.locator('#menuStyle').textContent(),/ILLUSTRATED/);assert.match(await p.locator('#menuQuality').textContent(),/BALANCED/);
 await p.locator('#menuChapters').click({force:true});await p.getByRole('button',{name:'PART 1: STRANDED',exact:false}).click({force:true});
 const frame=p.frameLocator('iframe[src*="story.html"]');await frame.locator('body[data-render-state="ready"]').waitFor({timeout:120000});const f=p.frames().find(x=>x.url().includes('story.html')&&x.url().includes('qa=1'));assert(f);
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const shot=async(name,fn,arg)=>{const data=await f.evaluate(fn,arg);assert(data.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.split(',')[1],'base64'));console.log('capture',name)};
 await shot('normal-start',()=>__storyQA.gameplayFrame230());
 // Matched photographic observation only; shared world/collider positions not changed during movement.
 await f.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));
 for(const [name,a] of [['front',Math.PI],['side',Math.PI/2],['rear',0]])await shot(name,a=>__storyQA.sharonBodyCapture230(a,1.08,3.15),a);
 await shot('torso',()=>__storyQA.sharonBodyCapture230(Math.PI*.78,1.48,1.50));
 await shot('face',()=>__storyQA.sharonFaceCapture229(Math.PI));
 await f.locator('canvas').first().click({position:{x:20,y:20},force:true});await p.keyboard.down('w');await f.waitForFunction(()=>__storyQA.snapshot().speed>1.8,null,{timeout:120000});await shot('walk',()=>__storyQA.gameplayFrame230());await p.keyboard.down('Shift');await f.waitForFunction(()=>__storyQA.snapshot().speed>3.8,null,{timeout:120000});await shot('sprint',()=>__storyQA.gameplayFrame230());await p.keyboard.up('Shift');await p.keyboard.up('w');await f.waitForFunction(()=>__storyQA.snapshot().speed<.2,null,{timeout:120000});
 assert.deepEqual(errors,[]);console.log('PASS actual menu, matched anatomy views and movement');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
