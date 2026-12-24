// Run the default Illustrated/Balanced preset through the actual chapter picker.
// QA observation only: no teleport, pose injection or forced flame state.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const output=process.env.SCREENSHOT_DIR;fs.mkdirSync(output,{recursive:true});
 const shots=async(p,name,story=false)=>{const ctx=story?p.frames().find(f=>f.url().includes('story.html')):p;const u=await ctx.evaluate(s=>s?window.__storyQA.gameplayFrame230():window.__chapterOneQA.gameplayFrame230(),story);assert(u.startsWith('data:image/png;base64,'));fs.writeFileSync(path.join(output,name+'.png'),Buffer.from(u.split(',')[1],'base64'));console.log('capture',name)};
 const p=await browser.newPage({viewport:{width:900,height:720},deviceScaleFactor:1});p.setDefaultTimeout(120000);
 const errors=[];p.on('pageerror',e=>{console.log('ERROR',e.message);errors.push(e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/story.html?*',r=>{const u=new URL(r.request().url());if(u.searchParams.has('qa'))return r.continue();u.searchParams.set('qa','1');return r.fulfill({status:302,headers:{Location:u.href}});});
 const select=async(part)=>{await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>!!window.__chapterOneQA);assert.match(await p.locator('#menuQuality').textContent(),/BALANCED/);assert.match(await p.locator('#menuStyle').textContent(),/ILLUSTRATED/);await p.locator('#menuChapters').click({force:true});await p.getByRole('button',{name:part,exact:false}).click({force:true});};
 if(process.env.ONLY!=='johnny'){
  await select('PART 1: STRANDED');
  const frame=p.frameLocator('iframe[src*="story.html"]');await frame.locator('body[data-render-state="ready"]').waitFor();
  await frame.locator('canvas').first().click({position:{x:20,y:20},force:true});
  await shots(p,'sharon-road-idle',true);
  const storyFrame=p.frames().find(f=>f.url().includes('story.html'));await p.keyboard.down('w');await storyFrame.waitForFunction(()=>__storyQA.snapshot().speed>1.8);await shots(p,'sharon-road-walk',true);
  await p.keyboard.down('Shift');await storyFrame.waitForFunction(()=>__storyQA.snapshot().speed>3.8);await shots(p,'sharon-road-sprint',true);
  await p.keyboard.up('Shift');await p.keyboard.up('w');await p.keyboard.down('a');await p.waitForTimeout(450);await p.keyboard.up('a');await p.waitForTimeout(700);await shots(p,'sharon-road-stop-turn',true);
  if(process.env.SKIP_HOTEL!=='1'){
   await select('PART 3: SOMETHING IS WRONG');const f=p.frameLocator('iframe[src*="story.html"]');await f.locator('body[data-render-state="ready"]').waitFor();await shots(p,'sharon-hotel',true);
  }
 }
 if(process.env.ONLY!=='sharon'){
  await select('PART 4: FLAME ON');await p.waitForFunction(()=>__chapterOneQA.campaignState().zone==='manhattan');await shots(p,'johnny-manhattan-initial');
  // Descend using the documented player input, then use the actual transformation control. A software-rendered frame may take longer than wall clock.
  await p.keyboard.down('c');await p.waitForFunction(()=>!__chapterOneQA.campaignState().torchFlying,null,{timeout:45000}).catch(()=>{});await p.keyboard.up('c');
  await p.keyboard.down('h');await p.waitForFunction(()=>!__chapterOneQA.campaignState().flameEnabled);await p.keyboard.up('h');await p.waitForFunction(()=>__chapterOneQA.campaignState().grounded,null,{timeout:90000});
  await shots(p,'johnny-manhattan-idle');await p.keyboard.down('w');await p.waitForTimeout(1300);await shots(p,'johnny-manhattan-walk');await p.keyboard.down('Shift');await p.waitForTimeout(1300);await shots(p,'johnny-manhattan-sprint');await p.keyboard.up('Shift');await p.keyboard.up('w');await p.waitForTimeout(850);
  await p.keyboard.down('h');await p.waitForFunction(()=>__chapterOneQA.campaignState().flameEnabled);await p.keyboard.up('h');await shots(p,'johnny-actual-ignition');
  await p.keyboard.down('Space');await p.waitForFunction(()=>__chapterOneQA.campaignState().torchFlying,null,{timeout:90000});await p.waitForTimeout(600);await shots(p,'johnny-actual-takeoff');await p.keyboard.up('Space');
 }
 assert.deepEqual(errors,[]);console.log('PASS actual menu/input default art gameplay smoke');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
