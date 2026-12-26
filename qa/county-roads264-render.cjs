// Render the real game modules at three former road seams and a world-edge
// turn using the production mesh/texture/streaming code. No navigation or
// gameplay overrides: this is a controlled scenery inspection.
const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
 const p=await browser.newPage({viewport:{width:780,height:440},deviceScaleFactor:1});const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text());});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/county-roads264-preview.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><style>html,body{margin:0;overflow:hidden}</style><script type="module">
 import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
 import {createCountyStream} from './county-stream213.js?v=264';import {createSharedTownWorld} from './shared-town-world.js?v=264';import {makeCountyLandscape223} from './county-landscape223.js';
 const renderer=new T.WebGLRenderer({antialias:true});document.body.append(renderer.domElement);renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(53,innerWidth/innerHeight,.1,270);scene.background=new T.Color(0xc4dcec);scene.fog=new T.Fog(0xc4dcec,90,200);
 scene.add(new T.HemisphereLight(0xe2f0ff,0x786b40,2.2));const sun=new T.DirectionalLight(0xffe3af,2.1);sun.position.set(-20,50,25);scene.add(sun);
 const town=createSharedTownWorld(T,scene,{mobileRender:true,heroFeatures:true});const stream=createCountyStream(T,scene,{mobile:true});
 makeCountyLandscape223(T,town.ground,town.cityGround);
 window.county264={render:(pos,eye,target)=>{stream.update(pos,.016);cam.position.set(...eye);cam.lookAt(...target);renderer.render(scene,cam);return {town:town.roadSurfaces.length,stream:stream.metrics(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}}};
 </script>`}));
 await p.goto(process.env.BASE+'/county-roads264-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.county264,null,{timeout:95000});
 const snapshots=[
 ['east-collector',{x:70,z:44,y:4},[58,18,60],[76,0,43]],
 ['north-feeder',{x:44,z:-62,y:5},[40,17,-74],[45,0,-50]],
 ['south-feeder',{x:-44,z:62,y:5},[-40,17,74],[-45,0,54]],
 ['outer-loop',{x:144,z:145,y:4},[129,13,140],[151,0,150]]
 ];
 fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});
 for(const [name,pos,eye,target] of snapshots){const state=await p.evaluate(({pos,eye,target})=>county264.render(pos,eye,target),{pos,eye,target});assert.equal(state.town,23);assert.ok(state.calls>0&&state.triangles>0);await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,name+'.png')});console.log(name,JSON.stringify(state));}
 assert.deepEqual(errors,[]);console.log('PASS four actual WebGL route/collector/perimeter render inspections.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
