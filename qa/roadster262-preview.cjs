const {chromium}=require('playwright'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await b.newPage({viewport:{width:844,height:390},deviceScaleFactor:1});p.on('pageerror',e=>console.error(e.message));
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.goto(process.env.BASE+'/qa/roadster262-preview.html',{timeout:120000});await p.waitForFunction(()=>window.reviewReady,null,{timeout:120000});
for(const open of [false,true]){await p.evaluate(v=>pose(v),open);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,open?'roadster262-open.png':'roadster262-closed.png')});}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
