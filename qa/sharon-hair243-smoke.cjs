// Real rendered story QA: controller is not mocked. Teleport QA fixture only
// positions Sharon on an unobstructed opening road; keyboard drives motion.
const {chromium}=require('playwright'),fs=require('fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
 const p=await browser.newPage({viewport:{width:800,height:700},deviceScaleFactor:1});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'&&/Shader Error|WebGLProgram/.test(m.text()))errors.push(m.text());});
 await p.addInitScript(()=>{localStorage.setItem('ff17.graphics.quality','balanced');localStorage.setItem('ff17.art.style','illustrated')});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 const base=process.env.BASE||'http://127.0.0.1:8973',out=process.env.SCREENSHOT_DIR||'/tmp/sharon-hair243-render';fs.mkdirSync(out,{recursive:true});
 const save=(n,u)=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from(u.split(',')[1],'base64'));
 const wait=(fn,arg=null)=>p.waitForFunction(fn,arg,{timeout:110000});
 const capture=async name=>{
  const e=await p.evaluate(()=>({m:__storyQA.hairState243(),s:__storyQA.snapshot(),front:__storyQA.sharonFaceCapture229(Math.PI),side:__storyQA.sharonFaceCapture229(Math.PI*.5),rear:__storyQA.sharonFaceCapture229(0),game:__storyQA.sharonNormalCapture230()}));
  for(const a of ['front','side','rear','game'])save(name+'-'+a,e[a]);
  console.log(name,'speed',e.s.speed,'metrics',e.m);
  assert(e.m.finite&&e.m.minRadial>=-.000005&&e.m.minCollar>=-.000005);assert(e.m.maxPinned===0&&e.m.peak<=.038001);return e.m;
 };
 await p.goto(base+'/story.html?qa=1',{waitUntil:'domcontentloaded',timeout:120000});await wait(()=>__storyQA?.snapshot().state==='ready');
 await p.evaluate(()=>__storyQA.inspectTownPoint(0,145,0));await wait(()=>__storyQA.hairState243().peak<.001);
 await capture('idle');
 await p.keyboard.down('w');await wait(()=>__storyQA.snapshot().speed>1.5&&__storyQA.hairState243().peak>.009);
 const walk=await capture('walk');assert(walk.changed>1000);
 await p.keyboard.down('Shift');await wait(()=>__storyQA.snapshot().speed>3.8&&__storyQA.hairState243().peak>.013);
 const sprint=await capture('sprint');assert(sprint.changed>1000);
 await p.keyboard.up('w');await p.keyboard.down('d');
 await wait(()=>__storyQA.snapshot().speed>2&&__storyQA.hairState243().peak>.013);
 const turn=await capture('turn');assert(turn.changed>1000);
 await p.keyboard.up('d');await p.keyboard.up('Shift');
 await wait(()=>__storyQA.snapshot().speed<.2&&__storyQA.hairState243().peak<.0035);
 const rest=await capture('settled');assert(rest.peak<.0035);
 assert.deepEqual(errors,[]);console.log('PASS actual keyboard walk/sprint/turn/stop, captured front/side/rear/gameplay with finite bounded groom.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
