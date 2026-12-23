// WebGL verification using the actual independently articulated Sue game model,
// its shared gait controller and existing bounded secondary cloth physics.
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await b.newPage({viewport:{width:960,height:720}}),errors=[];
  page.on('pageerror',e=>errors.push(String(e.stack||e)));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  const base='http://sue-uniform.local';
  const vendor=process.env.CDN_VENDOR;
  if(vendor)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(vendor,'three170.mjs'),contentType:'text/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.route(base+'/**',r=>{
   const p=new URL(r.request().url()).pathname;
   if(p==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0;overflow:hidden;background:#61788f}</style><canvas></canvas>'});
   const f=path.join(__dirname,'..',p);
   if(!fs.existsSync(f))return r.abort();
   return r.fulfill({path:f,contentType:'text/javascript'});
  });
  await page.goto(base+'/');
  let report=await page.evaluate(async()=>{
   const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
   const {buildSueV155,updateAnnualGait}=await import('/annual-models.js');
   const {createHeroSecondaryPhysics}=await import('/character-secondary.js');
   const scene=new T.Scene();scene.background=new T.Color(0x60758b);
   const sue=buildSueV155(T,scene);sue.g.position.set(0,0,0);
   const camera=new T.PerspectiveCamera(30,960/720,.02,50);camera.position.set(.0,1.17,4.05);camera.lookAt(0,1.0,0);
   const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});renderer.setSize(960,720);renderer.setPixelRatio(1);
   scene.add(new T.HemisphereLight(0xfffbe8,0x637896,2.0));
   const key=new T.DirectionalLight(0xffefdc,3.0);key.position.set(2,4,5);scene.add(key);
   const fill=new T.DirectionalLight(0xacc5fa,1.1);fill.position.set(-3,1,2);scene.add(fill);
   const p=new T.Mesh(new T.PlaneGeometry(20,20),new T.MeshStandardMaterial({color:0x72869b}));p.rotation.x=-Math.PI/2;scene.add(p);
   const garments=[],cores=[],head=[];sue.g.traverse(o=>{if(o.userData.garment)garments.push(o);if(o.userData.garmentCore)cores.push(o);if(o.name.startsWith('Sue')&&/hair|blonde|curl|facial/i.test(o.name))head.push(o.name);});
   const secondary=createHeroSecondaryPhysics(T,{sue:sue.g});
   const draw=()=>renderer.render(scene,camera);
   draw();
   window.qa={T,scene,sue,camera,renderer,secondary,draw,updateAnnualGait,garments};
   return {garments:garments.map(o=>o.name),cores:cores.length,head,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,joints:[sue.walkRig.arms.length,sue.walkRig.legs.length],separate:garments.every(o=>cores.every(c=>c.geometry!==o.geometry&&c.material!==o.material)),finite:garments.every(o=>Array.from(o.geometry.attributes.position.array).every(Number.isFinite))};
  });
  assert.ok(report.garments.length>20);assert.ok(report.cores>=11);assert.ok(report.finite);assert.ok(report.separate);assert.deepEqual(report.joints,[2,2]);assert.ok(report.head.length>2);assert.ok(report.garments.includes('Sue separate white scooped collar'));assert.ok(report.garments.includes('Sue separate ivory woven waistband'));
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'sue198-front.png')});
  const q=await page.evaluate(()=>{
   const {sue,secondary,camera,draw,updateAnnualGait,T}=window.qa;
   const original=window.qa.garments.map(o=>Array.from(o.geometry.attributes.position.array));
   for(let i=0;i<170;i++){
    sue.g.position.z+=i<70?.028:i<110?.065:0;sue.g.rotation.y=Math.sin(i*.08)*.5;
    updateAnnualGait(T,sue,1/60,i<70?1.68:i<110?3.9:0,true,i>=70&&i<110);secondary.step(1/60);
   }
   const metrics=secondary.metrics().Sue,cloth=metrics.filter(m=>m.kind==='cloth');
   sue.g.position.set(0,0,0);sue.g.rotation.y=-.48;
   camera.position.set(1.1,1.43,3.4);camera.lookAt(0,1,0);
   draw();
   return {clothCount:cloth.length,metrics,allFinite:window.qa.garments.every(o=>Array.from(o.geometry.attributes.position.array).every(Number.isFinite)),pose:sue.g.userData.locomotion};
  });
  assert.ok(q.clothCount>=7);assert.ok(q.metrics.every(m=>m.peak<=m.max+.0001&&m.minDot>=-.0001));assert.ok(q.allFinite);assert.ok(q.pose);
  if(process.env.SCREENSHOT_DIR)await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'sue198-threequarter.png')});
  assert.deepEqual(errors,[]);
  console.log('PASS',JSON.stringify({report,q}));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
