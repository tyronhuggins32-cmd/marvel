const {chromium}=require('playwright'), assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{const p=await b.newPage({viewport:{width:1120,height:740},deviceScaleFactor:1});const errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader/i.test(m.text()))errors.push(m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',route=>route.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/qa/story-architecture266-preview.html');await p.waitForFunction(()=>window.capture266,{},{timeout:90000});
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});for(const id of ['police','hotel','cafe','garage','retail','factory','attilan','baxter']){
 const d=await p.evaluate(id=>capture266(id),id);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,id+'.png'),Buffer.from(d.image.split(',')[1],'base64'));console.log(id,d.calls,d.triangles);
 }
 assert.deepEqual(errors,[]);console.log('PASS: story architecture snapshots');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
