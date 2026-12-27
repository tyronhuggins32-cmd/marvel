const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:720,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});p.setDefaultTimeout(150000);
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:150000}),out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 await p.goto(process.env.BASE+'/index.html?qa=1&sampleRender=1',{waitUntil:'domcontentloaded'});await wait(()=>!!window.__chapterOneQA?.enemyCombat270State);
 await p.evaluate(()=>document.querySelector('#menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));
 // Sample actual state and render one image for each distinct reaction.
 await p.evaluate(()=>{window.seen270={};function frame(){const q=__chapterOneQA.enemyCombat270State(),e=q.foes.at(-1),d=e?.defense;if(d&&d.progress>.32&&d.progress<.79&&['roll','dodge','anticipate'].includes(d.kind)&&!seen270[d.kind]){seen270[d.kind]={state:q,frame:__chapterOneQA.enemyCombatCapture270()};}requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 for(let i=0;i<20;i++){
  await p.evaluate(i=>{__chapterOneQA.previewEnemy(i%2===0,i%3);const e=__chapterOneQA.enemyCombat270State().foes.at(-1);__chapterOneQA.goToObjective(e.position[0]-2.35,e.position[2],0,-Math.PI/2)},i);
  await p.keyboard.press('e');await p.waitForTimeout(1000);
  let found=await p.evaluate(()=>Object.keys(window.seen270));console.log('Trial',i,found);
  if(found.includes('roll')&&found.includes('dodge'))break;
 }
 let read=false;for(let i=0;i<8;i++){
  await p.evaluate(i=>{__chapterOneQA.previewEnemy(i%2===0,i%3);const e=__chapterOneQA.enemyCombat270State().foes.at(-1);__chapterOneQA.goToObjective(e.position[0]-2.4,e.position[2],0,-Math.PI/2)},i);
  await p.keyboard.press('v');await p.waitForTimeout(600);
  const t=await p.evaluate(()=>__chapterOneQA.enemyCombat270State().foes.at(-1)?.defense);if(t?.reads){read=true;console.log('Enemy reacted to actual V dodge',t.reads);break;}
 }
 assert(read,"Actual player dodge reaction");const results=await p.evaluate(()=>window.seen270);
 for(const [id,q] of Object.entries(results)){fs.writeFileSync(path.join(out,id+'.png'),Buffer.from(q.frame.split(',')[1],'base64'));const d=q.state.foes.at(-1).defense;console.log(id,d.phase,d.progress,d.travel,d.invulnerable);}
 assert(results.roll&&results.dodge&&results.anticipate,'all three defense presentations observed');assert(results.roll.state.foes.at(-1).defense.travel>.05);assert(results.dodge.state.foes.at(-1).defense.travel>.02);
 assert.deepEqual(errors,[]);console.log('PASS actual enemy dodge, roll, anticipation and normal game inputs.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
