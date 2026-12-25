const {chromium}=require('playwright');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const page=await browser.newPage({viewport:{width:740,height:460},deviceScaleFactor:1});const errs=[];page.on('pageerror',e=>errs.push(e.message));page.on('console',m=>{if(m.type()==='error'&&/THREE|shader|WebGL/i.test(m.text()))errs.push(m.text())});
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});if(process.env.CDN_VENDOR)await page.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));await page.goto(process.env.BASE+'/qa/scenery-vfx260-preview.html',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.ready,null,{timeout:90000});
 for(const [zone,night] of [['town',false],['town',true],['manhattan',false],['lunar',false],['baxter',false]]){
  const v=await page.evaluate(([zone,night])=>drawVFX260(zone,night,'cinematic'),[zone,night]);assert(v.metrics.air>0);assert(v.metrics.drawCalls<=2);if(zone==='lunar'||zone==='town')assert(v.metrics.contact>0);await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,zone+(night?'-night':'')+'.png')});console.log(zone,night,JSON.stringify(v));
 }
 assert.deepEqual(errs,[]);console.log('PASS actual WebGL compile/render, five scenic palettes, max two VFX draw calls.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
