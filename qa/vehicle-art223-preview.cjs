const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try{const p=await browser.newPage({viewport:{width:1200,height:740},deviceScaleFactor:1});
p.on('pageerror',e=>console.error(e.stack));p.on('console',msg=>{if(msg.type()==='error')console.log('browser',msg.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
for(const [name,query] of [['current',''],['side','?view=side'],['rear','?view=rear']]){
 await p.goto(process.env.BASE+'/qa/vehicle-art223-preview.html'+query);await p.waitForFunction(()=>window.reviewReady,{timeout:30000});
 await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});console.log(name);
}}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
