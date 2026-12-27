const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(150000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:150000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.benFlow270State);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 // Test a visible enemy to the right, initially outside ordinary automatic
 // targeting range. Real direction+attack input selects and approaches it.
 const initial=await p.evaluate(()=>{__chapterOneQA.previewEnemy(false,0);const e=__chapterOneQA.enemyCombat270State().foes.at(-1);__chapterOneQA.goToObjective(e.position[0]-3.70,e.position[2],0,0);return __chapterOneQA.benFlow270State().player;});
 await p.keyboard.down('d');await p.keyboard.press('e');await wait(()=>__chapterOneQA.benFlow270State().directional&&__chapterOneQA.benFlow270State().selected);await p.keyboard.up('d');
 let s=await p.evaluate(()=>__chapterOneQA.benFlow270State());assert(s.acquired>0&&s.punch==='Driving punch');console.log('DIRECTIONAL TARGET',s);
 await wait(q=>__chapterOneQA.benFlow270State().player[0]-q[0]>.30,initial);
 let shot=await p.evaluate(()=>__chapterOneQA.gameplayFrame230());fs.writeFileSync(path.join(out,'directional-flow.png'),Buffer.from(shot.split(',')[1],'base64'));
 // Observe an actual enemy windup and its ground contact region.
 await p.evaluate(()=>{__chapterOneQA.previewEnemy(true,1);const e=__chapterOneQA.enemyCombat270State().foes.at(-1);__chapterOneQA.goToObjective(e.position[0]-1.5,e.position[2],0,-Math.PI/2)});
 await wait(()=>__chapterOneQA.enemyCombat270State().foes.at(-1)?.tellVisible===true);
 const foe=await p.evaluate(()=>__chapterOneQA.enemyCombat270State().foes.at(-1));assert(Number.isInteger(foe.family)&&Number.isInteger(foe.variation));console.log('REAL TELEGRAPH',foe.clip,foe.family,foe.variation);
 shot=await p.evaluate(()=>__chapterOneQA.enemyCombatCapture270());fs.writeFileSync(path.join(out,'attack-region.png'),Buffer.from(shot.split(',')[1],'base64'));assert.deepEqual(errors,[]);
 console.log('PASS rendered directional selection, physically integrated approach and enemy attack contact telegraph.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
