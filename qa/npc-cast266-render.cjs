const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:440,height:620},deviceScaleFactor:1});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errs.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));await p.goto(process.env.BASE+'/qa/npc-cast266-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.npc266,null,{timeout:120000});
for(let i=0;i<9;i++)for(const [label,angle,walk,close] of [['front',0,false,false],['walk',Math.PI*.26,true,false],['portrait',Math.PI*.14,false,true],['rear',Math.PI,false,false]]){
 const stats=await p.evaluate(([i,angle,walk,close])=>npc266.render(i,angle,walk,close),[i,angle,walk,close]);assert(stats.finite&&stats.metrics.style===i+6);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,(i+6)+'-'+label+'.png')});if(label==='front')console.log(JSON.stringify({i:i+6,...stats}));
}
assert.deepEqual(errs,[]);console.log('PASS all nine distinct new models, rendered in actual WebGL, front walking portrait and rear.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
