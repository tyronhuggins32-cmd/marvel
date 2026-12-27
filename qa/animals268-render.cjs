const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:620,height:440},deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/qa/animals268-preview.html');await p.waitForFunction(()=>window.render268);
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 for(const species of ['cat','dog','bird'])for(const [action,angle] of species==='bird'?[['flap',.3],['bank',1.2],['climb',2.1]]:[['stand',.37],['stroll',1.1],['sniff',1.4],['sit',-.7],['scamper',2.1]]){
  const n=await p.evaluate(([s,a,g])=>render268(s,a,g),[species,action,angle]);assert(n>100);await p.screenshot({path:path.join(out,species+'-'+action+'.png')});console.log(species,action,n);
 }
 assert.deepEqual(errors,[]);console.log('PASS animal WebGL multi-pose, multi-view inspection');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
