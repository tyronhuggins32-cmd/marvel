const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:680,height:440},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto(process.env.BASE+'/qa/mission-story-props248.html',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.storyProp248,{}, {timeout:120000});
for(const kind of ['phone','recorder']){const result=await p.evaluate(k=>window.storyProp248(k),kind);assert(result.children>=15);assert(result.dimensions.every(x=>Number.isFinite(x)&&x>0&&x<1.8));fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,kind+'.png'),Buffer.from(result.image.split(',')[1],'base64'));delete result.image;console.log(kind,result);}
assert.deepEqual(errors,[]);console.log('PASS rendered Part 4 physical clue props');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
