// Isolated actual town + streaming module visual QA, using the existing
// WebGL geometry and same camera for original and revised county.
const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const results={};let err=[];
for(const [label,dir] of Object.entries({before:process.env.BASELINE||'marvel-contact222',after:'marvel-streets223'})){
 const p=await browser.newPage({viewport:{width:960,height:560},deviceScaleFactor:1});p.on('pageerror',e=>{err.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text())){err.push(m.text());console.error(m.text())}});
 await p.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
 await p.route('**/street-qa223-preview.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><style>html,body{margin:0;overflow:hidden}</style><script type="module">
 import * as T from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
 import {createCountyStream} from '/${dir}/county-stream213.js';import {createSharedTownWorld} from '/${dir}/shared-town-world.js';
 const renderer=new T.WebGLRenderer({antialias:true});document.body.append(renderer.domElement);renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(55,innerWidth/innerHeight,.1,240);scene.background=new T.Color(0xc4dcec);scene.fog=new T.Fog(0xc4dcec,78,170);
 scene.add(new T.HemisphereLight(0xe2f0ff,0x786b40,2.2));const sun=new T.DirectionalLight(0xffe3af,2.25);sun.position.set(-20,50,25);scene.add(sun);
 const town=createSharedTownWorld(T,scene,{mobileRender:true,heroFeatures:true});const stream=createCountyStream(T,scene,{mobile:true});
 window.streetQA={render:(p,eye,target)=>{stream.update(p,.016);cam.position.set(...eye);cam.lookAt(...target);renderer.render(scene,cam);return {townRoads:town.roadSurfaces.length,homeCount:town.townHomes.length,streamBuildings:stream.homes.length,stream:stream.metrics(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}}};
 </script>`}));
 await p.goto(process.env.BASE+'/street-qa223-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.streetQA,null,{timeout:95000});
 const views=[
 ['core',{x:0,z:28,y:0},[1.8,2.9,30],[0,1.25,4]],
 ['seam',{x:70,z:15,y:0},[62,3.15,16.6],[102,1.10,15]],
 ['seam-aerial',{x:70,z:15,y:14},[65,16,28],[85,0,15]],
 ['outer',{x:100,z:15,y:0},[103.6,2.75,13.3],[85,1.0,15]]
 ];
 const out={};for(const [name,pos,eye,target] of views){out[name]=await p.evaluate(({pos,eye,target})=>streetQA.render(pos,eye,target),{pos,eye,target});await p.screenshot({path:path.join(process.env.SCREENSHOT_DIR,label+'-'+name+'.png')});}results[label]=out;await p.close();
}
assert.deepEqual(err,[]);console.log(JSON.stringify(results,null,2));console.log('PASS baseline and revised actual world module renders at core, seam, and outer county');
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
