const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:760,height:640}}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error'&&/shader|WebGLProgram/i.test(e.text()))errors.push(e.text());});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/qa/lunar-character259-preview.html',{waitUntil:'commit'});await p.waitForFunction(()=>window.ready,null,{timeout:180000});
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});for(const id of ['watcher','kree','skrull','wolverine'])for(const [name,ang,run,close] of [['front',.12,0,false],['side',Math.PI/2,0,false],['rear',Math.PI,0,false],['face',.2,0,true],['run',.62,2.8,false]]){
  const metrics=await p.evaluate(q=>show(...q),[id,ang,run,close]);assert(metrics.finite&&metrics.connected&&metrics.bones>=12);console.log(id,name,metrics.draws,metrics.triangles);
  const url=await p.evaluate(()=>document.querySelector('canvas').toDataURL('image/png'));fs.writeFileSync(path.join(out,id+'-'+name+'.png'),Buffer.from(url.split(',')[1],'base64'));
 }assert.deepEqual(errors,[]);console.log('PASS 20 actual WebGL cast views, finite rigs and shader-free renderer.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
