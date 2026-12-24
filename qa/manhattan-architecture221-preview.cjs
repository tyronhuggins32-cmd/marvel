const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 for(const mobile of [false,true]){
  const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:900,height:650},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
  await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  await p.goto(process.env.BASE+'/qa/manhattan-architecture221-preview.html'+(mobile?'?mobile':''));await p.waitForFunction(()=>window.arch221,{},{timeout:60000});
  for(const id of ['street','near','roof','tower','skyline']){
   const metrics=await p.evaluate(id=>window.arch221(id),id);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,id+(mobile?'-mobile':'')+'.png')});console.log(mobile?'mobile':'desktop',id,metrics);
  }
  assert.deepEqual(errors,[]);await p.close();
 }
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
