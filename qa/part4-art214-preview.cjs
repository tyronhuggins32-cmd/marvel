const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:900,height:650},deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/qa/part4-art214-preview.html?mobile',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.art214,{},{timeout:60000});
 for(const id of ['julie-face','julie-body','julie-profile','julie-carry','julie','lobby','residence','workshop','command','exterior']){
  const metrics=await p.evaluate(id=>window.art214.show(id),id);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,id+'.png')});console.log(id,metrics);
 }
 assert.deepEqual(errors,[]);console.log('PASS actual WebGL authored Part 4 assets and five floors');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
