// Real WebGL and actual interaction twice. The qa-only fixture positions the
// existing story at its fence beat, without performing the interaction.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{
const p=await browser.newPage({viewport:{width:844,height:390},deviceScaleFactor:1,isMobile:true,hasTouch:true});const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text())});
await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','performance');localStorage.setItem('ff17.art.style','illustrated')});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
const base=process.env.BASE||'http://127.0.0.1:8974',out=process.env.SCREENSHOT_DIR||'/tmp/sharon-fence244-render';fs.mkdirSync(out,{recursive:true});
const wait=(f,a=null,t=110000)=>p.waitForFunction(f,a,{timeout:t});
await p.goto(base+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>__storyQA?.snapshot().state==='ready');
for(let run=1;run<=2;run++){
 await p.emulateMedia({reducedMotion:run===2?'reduce':'no-preference'});
 assert(await p.evaluate(()=>__storyQA.prepareFence244()));
 await wait(()=>{const s=__storyQA.fenceState244(),d=Math.hypot(...s.camera.map((v,i)=>v-s.position[i]));return __storyQA.openingTarget()==='Climb farm fence'&&__storyQA.inputReady224()&&d<5.3});
 await p.evaluate(()=>{window.fenceTape244={started:false,finished:false,phases:{},points:[]};function capture(){const tape=window.fenceTape244,s=__storyQA.fenceState244();if(s.active){tape.started=true;tape.points.push(s);if(!tape.phases[s.phase])tape.phases[s.phase]={state:s,image:__storyQA.gameplayFrame230()};}else if(tape.started){tape.finished=true;return;}requestAnimationFrame(capture);}requestAnimationFrame(capture);});
 await p.locator('#interact').click({force:true});
 await wait(()=>window.fenceTape244.finished&&__storyQA.snapshot().stage===4);
 const tape=await p.evaluate(()=>window.fenceTape244);
 assert(tape.started&&tape.finished);assert(tape.points.length>=5);
 assert(tape.points.every(q=>q.finite));assert(tape.points.every(q=>Math.abs(q.cameraYaw-tape.points[0].cameraYaw)<.00001),'camera never changes player yaw');
 for(const q of tape.points){const u=q.progress,ease=u*u*(3-2*u);assert(Math.abs(q.position[0]-(-16.7+(-19.4+16.7)*ease))<.0005);assert(Math.abs(q.position[1]-Math.sin(Math.PI*u)*2.35)<.0005);}
 const finish=await p.evaluate(()=>({s:__storyQA.snapshot(),f:__storyQA.fenceState244(),next:__storyQA.openingTarget()}));
 assert.equal(finish.next,'Examine strange plants');assert.equal(finish.s.openingIndex,5);assert(Math.abs(finish.f.position[0]+19.4)<.001);assert(Math.abs(finish.f.position[1])<.001);
 for(const [phase,q] of Object.entries(tape.phases))fs.writeFileSync(path.join(out,'run-'+run+'-'+phase+'.png'),Buffer.from(q.image.split(',')[1],'base64'));
 console.log('CLIMB',run,'phases',Object.keys(tape.phases),'samples',tape.points.length,'finish',finish.f.position,'next',finish.next);
 await p.keyboard.down('w');await wait(()=>__storyQA.snapshot().speed>1);await p.keyboard.up('w');await wait(()=>__storyQA.snapshot().speed<.25&&__storyQA.fenceState244().phase==='idle');
 console.log('CONTROLS RESTORED',run);
}
assert.deepEqual(errors,[]);console.log('PASS two actual fence interactions and exact prior trajectory on mobile-sized WebGL; reduced-motion framing, normal controls and next story beat preserved.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
