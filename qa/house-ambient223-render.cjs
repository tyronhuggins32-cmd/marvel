const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:{width:900,height:600},deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/qa/house-ambient223-preview.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><style>html,body{margin:0;overflow:hidden}</style><script type="module">
 import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';import {createSharedTownWorld} from '../shared-town-world.js';import {createCountyStream} from '../county-stream213.js';import {createHouseAmbient223} from '../house-ambient223.js';
 const r=new T.WebGLRenderer({antialias:true});document.body.append(r.domElement);r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,innerWidth/innerHeight,.05,220);scene.background=new T.Color(0xc4dcec);scene.fog=new T.Fog(0xc4dcec,50,140);scene.add(new T.HemisphereLight(0xe2f0ff,0x786b40,1.7));const sun=new T.DirectionalLight(0xffe3af,2.3);sun.position.set(-20,50,25);scene.add(sun);
 const coreRoot=new T.Group();scene.add(coreRoot);const core=createSharedTownWorld(T,coreRoot,{mobileRender:true,heroFeatures:false});const stream=createCountyStream(T,scene,{mobile:true});
 const q=createHouseAmbient223(T,{coreHomes:core.townHomes,outerHomes:stream.homes,outerRoot:stream.root,mobile:true});
 const step=(pos,n)=>{for(let i=0;i<n;i++)q.update(pos,1/60);};
 const snap=(pos,eye,target,n=70)=>{stream.update(pos,.016);step(pos,n);cam.position.set(...eye);cam.lookAt(...target);r.render(scene,cam);return {house:q.metrics(),calls:r.info.render.calls,triangles:r.info.render.triangles};};
 window.ambientQA={core:core.townHomes.map(({id,x,z,side,layout})=>({id,x,z,side,layout})),outer:stream.homes,snap,step,metrics:()=>q.metrics(),coreRoom:(id)=>{const h=core.townHomes.find(h=>h.id===id);h.roof.visible=false;return true;}};
 </script>`}));
 await p.goto(process.env.BASE+'/qa/house-ambient223-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.ambientQA,{}, {timeout:120000});
 const core=await p.evaluate(()=>ambientQA.core[0]);let a=await p.evaluate(h=>ambientQA.snap({x:h.x+h.side*5,z:h.z+1.4,y:0},[h.x+h.side*6.7,2.6,h.z+2.6],[h.x+h.side*3.91,2.15,h.z+1.28],40),core);
 await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'core-porch.png')});
 let b=await p.evaluate(h=>ambientQA.snap({x:h.x+h.side*5,z:h.z+1.4,y:0},[h.x+h.side*6.7,2.6,h.z+2.6],[h.x+h.side*3.91,2.15,h.z+1.28],45),core);
 await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'core-porch-sway.png')});
 const ar=a.house.records.find(q=>q.id===core.id),br=b.house.records.find(q=>q.id===core.id);assert(ar&&br);assert.notDeepEqual(ar.porch.rotation,br.porch.rotation);
 const inside=await p.evaluate(h=>{ambientQA.coreRoom(h.id);return ambientQA.snap({x:h.x,z:h.z,y:0},[h.x+h.side*1.6,2.1,h.z+.8],[h.x-h.side*3,1.75,h.z+1.55],80)},core);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'core-curtains.png')});
 const outer=await p.evaluate(()=>ambientQA.outer.find(h=>h.style===0&&h.x>85));const out=await p.evaluate(h=>ambientQA.snap({x:h.x,z:h.z+4,y:0},[h.x+3,2.6,h.z+h.d/2+4],[h.x+1.28,2.4,h.z+h.d/2+.78],60),outer);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'outer-porch.png')});
 const outRoom=await p.evaluate(h=>ambientQA.snap({x:h.x,z:h.z,y:0},[h.x,2.20,h.z+1.5],[h.x+1.4,1.8,h.z-h.d/2+.55],50),outer);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'outer-curtains.png')});
 assert(out.house.records.find(r=>r.id===outer.id));assert(outRoom.house.records.find(r=>r.id===outer.id).interior);
 const far=await p.evaluate(()=>{ambientQA.step({x:0,z:0,y:60},1);return ambientQA.metrics();});assert.equal(far.active,0);assert.deepEqual(errors,[]);console.log(JSON.stringify({core:ar,coreSway:br.porch.rotation,coreRoom:inside.house.records.find(r=>r.id===core.id),out:out.house.records.find(r=>r.id===outer.id),far},null,2));console.log('PASS exact world modules and new physical house details, actual WebGL scenes; positions animate, cutaways verify, unloaded fixtures removed.');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
