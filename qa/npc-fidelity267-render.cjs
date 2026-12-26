const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:440,height:620},deviceScaleFactor:1});let errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){errors.push(m.text());console.log(m.text().slice(0,1300))}});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.goto(process.env.BASE+'/qa/npc-fidelity267-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.npc267,null,{timeout:180000});const ids=await p.evaluate(()=>npc267.ids);console.log('ROSTER',ids.length);
 const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
 for(let i=0;i<ids.length;i++){
  for(const [name,ang,walk,close] of [['front',.02,false,false],['walk',.78,true,false],['rear',Math.PI,false,false],...(i<15||ids[i].startsWith('royal')||ids[i]==='julie'||ids[i].startsWith('lunar')?[['portrait',.42,false,true]]:[])]){
   const s=await p.evaluate(([i,ang,walk,close])=>npc267.render(i,ang,walk,close),[i,ang,walk,close]);assert(s.finite&&s.triangles>100&&s.surfaces>0);
   await p.screenshot({path:path.join(out,ids[i]+'-'+name+'.png')});if(name==='front')console.log(s.id,s.triangles,s.calls);
   if(errors.length)throw Error(errors[0].slice(0,800));
  }
 }
 assert.deepEqual(errors,[]);console.log('PASS whole roster in WebGL, multi-angle rendered model inspection, finite transforms.');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
