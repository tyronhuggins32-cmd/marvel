const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(180000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');window.pad={id:'QA standard',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]})});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!window.__chapterOneQA?.benHandState);await p.evaluate(()=>document.querySelector('#menuPlay').click());await p.waitForFunction(()=>document.body.classList.contains('benFreeRoam'));
 await p.evaluate(()=>__chapterOneQA.goToObjective(0,-55,0,0));await p.waitForFunction(()=>__chapterOneQA.benArcadeState().grounded);
 await p.waitForTimeout(500);
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 const write=(name,url)=>fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'));
 const initial=await p.evaluate(()=>({state:__chapterOneQA.benHandState(),img:__chapterOneQA.benFistCapture273(0,.35),game:__chapterOneQA.gameplayFrame230()}));
 write('00-rest-hand',initial.img);write('00-rest-game',initial.game);console.log('REST',JSON.stringify(initial.state.hands.map(h=>({curl:h.curl,jointAngles:h.jointAngles}))));
 await p.evaluate(()=>{window.pad.axes[1]=-1});await p.waitForFunction(()=>__chapterOneQA.snapshot().speed>1);
 const moving=await p.evaluate(()=>({game:__chapterOneQA.gameplayFrame230(),state:__chapterOneQA.benHandState()}));write('01-walk',moving.game);await p.evaluate(()=>window.pad.axes[1]=0);await p.waitForTimeout(500);
 await p.evaluate(()=>{window.samples273=[];window.done273=false;let started=false,pending=[{p:.06,n:'02-gather'},{p:.28,n:'03-closed'},{p:.43,n:'04-impact'},{p:.77,n:'05-release'}];function sample(){const s=__chapterOneQA.enemyCombat270State(),a=__chapterOneQA.benArcadeState();
  if(a.punchTime>0){started=true;const i=pending.findIndex(x=>s.progress>=x.p);if(i!==-1){const q=pending.splice(i,1)[0],h=__chapterOneQA.benHandState(),side=h.hands.findIndex(v=>v.grip==='comic-fist');window.samples273.push({name:q.n,progress:s.progress,pose:a.pose,side,hands:h.hands,joints:a.joints,img:__chapterOneQA.benFistCapture273(side<0?1:side,.35),game:__chapterOneQA.gameplayFrame230(),full:q.n==='04-impact'?__chapterOneQA.thingModelCapture(.75):null});}}
  else if(started){window.done273=true;return;}requestAnimationFrame(sample);}requestAnimationFrame(sample)});
 await p.keyboard.press('e');
 await p.waitForFunction(()=>window.done273,null,{timeout:180000});
 const rows=await p.evaluate(()=>window.samples273);
 for(const q of rows){write(q.name+'-hand',q.img);write(q.name+'-game',q.game);if(q.full)write(q.name+'-full',q.full);console.log(q.name,JSON.stringify({phase:q.progress,pose:q.pose,side:q.side,curl:q.hands.map(h=>h.curl),joints:q.hands.map(h=>h.jointAngles)}));}
 assert(rows.length>=3);const closed=rows.find(q=>q.progress>=.28&&q.progress<.70);assert(closed&&closed.hands[closed.side].curl>.95,'actual punching hand clenches before impact');assert(rows.some(q=>q.progress>.7&&q.hands[q.side].curl<.90),'release initiated during return');
 await p.waitForTimeout(500);const recovered=await p.evaluate(()=>({state:__chapterOneQA.benHandState(),img:__chapterOneQA.benFistCapture273(0,.35)}));write('06-recovery',recovered.img);assert(recovered.state.hands.every(h=>h.curl<.3));assert.deepEqual(errors,[]);console.log('PASS actual gameplay movement, phase-aligned finger closure, contact pose and release');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
