// Actual rendered Part 3 hotel: inspect weighted rig and visual sole support.
// QA observation does not change movement physics, player coordinates or story beat.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:740,height:670},deviceScaleFactor:1});p.setDefaultTimeout(120000);const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto(process.env.BASE+'/story.html?part=3&qa=1',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>window.__storyQA?.snapshot().state==='ready',null,{timeout:120000});
await p.waitForFunction(()=>{const q=__storyQA.sharonRigState232();return q.support>.10&&q.shoeSoles.every(y=>Math.abs(y-q.support)<.025)},null,{timeout:90000});
const row=await p.evaluate(()=>({rig:__storyQA.sharonRigState232(),snapshot:__storyQA.snapshot()}));
assert(row.rig.count>=50&&row.rig.weighted>=45,'real expanded weighted skeleton');assert(row.rig.hierarchy>=row.rig.count-3,'hierarchical bone parent links');assert(row.rig.maxWeightError<.0001);assert(row.rig.names.some(n=>/digit 1 joint/i.test(n))&&row.rig.names.some(n=>/toe/i.test(n)));assert.deepEqual(errors,[]);
const uri=await p.evaluate(()=>__storyQA.gameplayFrame230());fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,'hotel232.png'),Buffer.from(uri.split(',')[1],'base64'));console.log('PASS real weighted hierarchy and hotel shoe contact',JSON.stringify(row));
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
