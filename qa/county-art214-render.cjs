// Render the exact streamed scenery module in isolation, using WebGL, for fast visual QA.
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const mobile=process.env.MOBILE==='1',browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:900,height:600},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile}),err=[];
 p.on('pageerror',e=>{err.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){err.push(m.text());console.error(m.text())}});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/qa/county-art214-preview.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><style>html,body{margin:0;overflow:hidden}</style><script type="module">
 import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';import{createCountyStream}from '../county-stream213.js?v=214';
 const r=new T.WebGLRenderer({antialias:true});document.body.append(r.domElement);r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(56,innerWidth/innerHeight,.1,240);scene.background=new T.Color(0xc4dcec);scene.fog=new T.Fog(0xc4dcec,62,160);
 scene.add(new T.HemisphereLight(0xe2f0ff,0x786b40,2.2));const sun=new T.DirectionalLight(0xffe3af,2.25);sun.position.set(-20,50,25);scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(420,420),new T.MeshStandardMaterial({color:0x7b8d5b,roughness:1}));ground.rotation.x=-Math.PI/2;scene.add(ground);
 const stream=createCountyStream(T,scene,{mobile:${mobile}});
 const render=(pos,eye,target)=>{stream.update(pos,.016);cam.position.set(...eye);cam.lookAt(...target);r.render(scene,cam);return{...stream.metrics(),calls:r.info.render.calls,triangles:r.info.render.triangles}};
 window.countyQA={homes:stream.homes,render};
 </script>`}));
 await p.goto(process.env.BASE+'/qa/county-art214-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.countyQA);
 const results=await p.evaluate(()=>{
  const {homes,render}=countyQA,h=homes.find(h=>h.style===0&&h.x>85);return{h,exterior:render({x:h.x,z:h.z+11,y:0},[h.x+8,4.5,h.z+12],[h.x,2,h.z])};
 });const h=results.h;await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'cottage.png')});
 const interior=await p.evaluate(h=>countyQA.render({x:h.x,z:h.z,y:0},[h.x+6,8,h.z+9],[h.x,0.8,h.z]),h);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'interior.png')});
 const woods=await p.evaluate(()=>countyQA.render({x:-102,z:12,y:0},[-100,3.0,16],[-110,3,10]));await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'woodlands.png')});
 const horizon=await p.evaluate(()=>countyQA.render({x:132,z:15,y:16},[131,22,17],[186,14,18]));await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'skyline.png')});
 assert.equal(interior.currentHome,h.id);assert(horizon.skylineMeshes===2);assert.deepEqual(err,[]);console.log(JSON.stringify({exterior:results.exterior,interior,woods,horizon},null,2));console.log('PASS exact scenery module actual WebGL, exterior, cutaway, tree and skyline shaders.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
