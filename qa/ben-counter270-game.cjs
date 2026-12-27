const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(150000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:150000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.benFlow270State);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>{__chapterOneQA.previewEnemy(true,1);const e=__chapterOneQA.enemyCombat270State().foes.at(-1);__chapterOneQA.goToObjective(e.position[0]-1.5,e.position[2],0,-Math.PI/2)});
 await wait(()=>{const e=__chapterOneQA.enemyCombat270State().foes.at(-1);return e?.tellVisible&&e.windProgress>.28&&e.windProgress<.72});
 await p.keyboard.press('f');
 await wait(()=>__chapterOneQA.benFlow270State().counters>0);
 const s=await p.evaluate(()=>({ben:__chapterOneQA.benFlow270State(),foe:__chapterOneQA.enemyCombat270State().foes.at(-1),action:__chapterOneQA.benArcadeState()}));
 assert(s.ben.counters===1);assert(['Cross','Uppercut'].includes(s.ben.punch));assert(s.foe.attack===0);assert(!s.foe.tellVisible);assert.equal(s.action.smashTime,0);
 const shot=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(out,'actual-counter.png'),Buffer.from(shot.split(',')[1],'base64'));assert.deepEqual(errors,[]);console.log('PASS real Triangle-equivalent F input cancels readable windup into existing Ben attack', s.ben);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
