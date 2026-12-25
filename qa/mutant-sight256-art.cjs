const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({viewport:{width:650,height:500},deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await p.route(process.env.BASE+'/qa/mutant-art256',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><canvas></canvas>'}));
 await p.route(process.env.BASE+'/qa/three256.mjs',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript'}));
 await p.goto(process.env.BASE+'/qa/mutant-art256');
 const report=await p.evaluate(async()=>{const T=await import('/qa/three256.mjs');const {createAnnualSighting256,ANNUAL17_SIGHTINGS256}=await import('/annual-enemies.js');
  const scene=new T.Scene();scene.background=new T.Color(0x829bb1);scene.add(new T.HemisphereLight(0xfff1e2,0x65768b,2.0));const sun=new T.DirectionalLight(0xffefdb,2.2);sun.position.set(3,5,4);scene.add(sun);
  const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x809379}));floor.rotation.x=-Math.PI/2;scene.add(floor);
  const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});renderer.setSize(650,500);const camera=new T.PerspectiveCamera(36,650/500,.1,60),results=[];
  for(let i=0;i<ANNUAL17_SIGHTINGS256.length;i++){const a=createAnnualSighting256(T,i);scene.add(a.g);const box=new T.Box3().setFromObject(a.g),h=box.max.y-box.min.y,d=Math.max(4.1,h*2.3);const captures={};for(const [n,ang] of [['front',.23],['side',Math.PI/2],['rear',Math.PI+.22]]){camera.position.set(Math.sin(ang)*d,h*.56+.17,Math.cos(ang)*d);camera.lookAt(0,h*.5,0);renderer.render(scene,camera);captures[n]=renderer.domElement.toDataURL('image/png');}
  results.push({id:a.profile.id,h,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,captures});scene.remove(a.g);}
  return results;
 });
 assert.equal(report.length,6);assert.deepEqual(errors,[]);const out=process.env.SCREENSHOT_DIR;fs.mkdirSync(out,{recursive:true});for(const q of report){for(const [n,v] of Object.entries(q.captures))fs.writeFileSync(path.join(out,q.id+'-'+n+'.png'),Buffer.from(v.split(',')[1],'base64'));delete q.captures;}console.log('PASS all six original creature models',report);
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
