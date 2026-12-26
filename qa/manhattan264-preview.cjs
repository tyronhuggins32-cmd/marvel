const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:900,height:590},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/qa/manhattan264-preview.html?mobile');await p.waitForFunction(()=>window.capture264,{},{timeout:120000});
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});
 for(const id of ['avenue','street','roof','tower','waterfront','bridge','skyline','north','streetShop']){
  const q=await p.evaluate(id=>window.capture264(id),id);
  fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,id+'.png'),Buffer.from(q.image.split(',')[1],'base64'));console.log(id,q.render,q.geometry.detailLots);
 }
 assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
