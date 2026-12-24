const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:540,height:690},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));await p.goto(process.env.BASE+'/qa/npc-motion250-preview.html',{waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>!!window.npc250,null,{timeout:120000});const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});
const shots=[];for(const kind of ['county','att']){await p.evaluate(kind=>npc250.reset(kind),kind);
for(const [name,speed,frames,angle] of [['idle',0,48,.3],['start',1.6,9,Math.PI/2],['walk1',1.6,42,Math.PI/2],['walk2',1.6,16,.3],['brake',0,10,Math.PI/2],['stopped',0,85,Math.PI/2]]){
const m=await p.evaluate(([speed,frames,angle])=>{npc250.advance(speed,frames);return npc250.render(angle)},[speed,frames,angle]);assert(m.finite);if(name==='stopped'){assert(m.velocity<.001);assert(Math.abs(m.pitch)<.002);assert.equal(m.anchorCount,0);}
shots.push({kind,name,...m});await p.screenshot({path:path.join(out,kind+'-'+name+'.png')});}
}
assert.deepEqual(errors,[]);console.log(JSON.stringify(shots));console.log('PASS actual WebGL county and generic idle/start/walk/brake/stopped renders; no shader failures');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
