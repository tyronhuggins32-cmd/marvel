// Exact renderer, shared county rig (six role variants) no mission state.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:process.env.MOBILE?{width:390,height:844}:{width:540,height:720},deviceScaleFactor:1,isMobile:!!process.env.MOBILE,hasTouch:!!process.env.MOBILE});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));await p.goto(process.env.BASE+'/qa/npc-surface249-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.npc249,{timeout:90000});
let stats=[];for(const i of [1,3,4])for(const [label,angle,walk,close] of [['front',0,false,false],['profile',Math.PI/2,true,false],['rear',Math.PI,false,false],['face',.22,false,true],['head-profile',Math.PI/2,false,true],['head-rear',Math.PI,false,true]]){
 const s=await p.evaluate(([i,angle,walk,close])=>npc249.render(i,angle,walk,close),[i,angle,walk,close]);assert(s.finite);stats.push({i,label,...s});await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,i+'-'+label+'.png')});
}
assert.deepEqual(errors,[]);console.log(JSON.stringify(stats));console.log('PASS County roles 1, 3 and 4 front/profile/rear and walking pose in actual WebGL; finite skeletal matrices.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
