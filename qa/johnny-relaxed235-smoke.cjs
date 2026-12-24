const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:640,height:560},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
 for(const [u,f] of Object.entries({'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js':'three160.mjs','https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js':'three170.mjs','https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.17.3/+esm':'rapier.mjs'}))await p.route(u,r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,f),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});const wait=(f,a=null)=>p.waitForFunction(f,a,{timeout:95000});
 const metrics=[];
 async function capture(label,angle){const {im,state}=await p.evaluate(a=>({im:__chapterOneQA.gaitCapture(a),state:__chapterOneQA.johnnyArmState235()}),angle);fs.writeFileSync(path.join(out,label+'.png'),Buffer.from(im.split(',')[1],'base64'));metrics.push({label,...state});console.log(label,JSON.stringify(state));}
 await p.goto(process.env.BASE+'/index.html?qa=1',{waitUntil:'domcontentloaded'});await wait(()=>window.__chapterOneQA?.johnnyArmState235);await p.evaluate(()=>document.getElementById('menuPlay').click());await wait(()=>document.body.classList.contains('benFreeRoam'));await p.keyboard.press('3');await wait(()=>__chapterOneQA.snapshot().torchActive);if(await p.evaluate(()=>__chapterOneQA.torchHeadState().flameEnabled)){await p.keyboard.down('h');await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled);await p.keyboard.up('h');}await p.evaluate(()=>__chapterOneQA.goToObjective(0,122,0,0));await wait(()=>!__chapterOneQA.torchHeadState().flameEnabled&&__chapterOneQA.torchHeadState().humanVisible>0);await p.waitForTimeout(800);
 await capture('idle-front',0);
 await p.keyboard.down('w');
 for(const [i,t] of [.15,.65].entries()){await wait(t=>{const q=__chapterOneQA.johnnyArmState235();return q.speed>1.5&&q.run<.3&&q.motion>.8&&Math.abs(q.phase-t)<.12},t);await capture('walk-'+i,i?0:Math.PI/2);}
 await p.keyboard.down('Shift');
 for(const [i,t] of [.15,.65].entries()){await wait(t=>{const q=__chapterOneQA.johnnyArmState235();return q.speed>6&&q.run>.85&&Math.abs(q.phase-t)<.14},t);await capture('run-'+i,i?0:Math.PI/2);}
 await p.keyboard.up('Shift');await p.keyboard.up('w');await wait(()=>__chapterOneQA.snapshot().speed<.25);await p.waitForTimeout(800);await capture('stop-front',0);assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'metrics.json'),JSON.stringify(metrics,null,2));
 console.log('PASS idle / walk / sprint / settle actual inputs and rendered poses');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
