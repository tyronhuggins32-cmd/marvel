const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await b.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.route('**/qa/comic-budget.html',r=>r.fulfill({contentType:'text/html',body:`<!DOCTYPE html><style>body{margin:0}</style><script type="module">
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
import {createComicBurst244} from '../comic-burst244.js';
import {createComicBurst246} from '../comic-burst246.js';
const renderer=new T.WebGLRenderer({antialias:false});renderer.setSize(844,390);document.body.append(renderer.domElement);renderer.setClearColor(0x96b7c9);
const camera=new T.PerspectiveCamera(42,844/390,.1,100);camera.position.set(6,4,7);camera.lookAt(0,.5,0);
const results={};for(const [name,create] of [['old',createComicBurst244],['new',createComicBurst246]]){
 const scene=new T.Scene();scene.add(new T.HemisphereLight(0xffffff,0x55555d,1.6));const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x706f73}));floor.rotation.x=-Math.PI/2;scene.add(floor);
 const fixture=new T.Group(),m=new T.Mesh(new T.BoxGeometry(2,1,3),new T.MeshStandardMaterial({color:0x416c9c}));m.position.y=.5;fixture.add(m);scene.add(fixture);fixture.userData.paint=m.material;
 const fx=create(T,scene,{mobile:true});renderer.render(scene,camera);const base={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};fixture.visible=false;
 const start=performance.now();fx.spawn(fixture);const spawnMs=performance.now()-start;const frames=[];
 for(let i=0;i<26;i++){const t=performance.now();fx.update(.055,camera);renderer.render(scene,camera);renderer.getContext().finish();frames.push({ms:performance.now()-t,calls:renderer.info.render.calls,triangles:renderer.info.render.triangles});}
 results[name]={base,spawnMs,peakCalls:Math.max(...frames.map(x=>x.calls)),peakTriangles:Math.max(...frames.map(x=>x.triangles)),medianMs:frames.map(x=>x.ms).sort((a,b)=>a-b)[Math.floor(frames.length/2)],metrics:fx.metrics()};fx.clear();
}
window.result=results;
</script>`}));
await p.goto(process.env.BASE+'/qa/comic-budget.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.result,{}, {timeout:90000});const result=await p.evaluate(()=>window.result);assert(result.new.peakCalls<result.old.peakCalls);assert(result.new.peakTriangles<result.old.peakTriangles);assert.equal(result.new.metrics.dynamicLights,0);assert.deepEqual(errors,[]);console.log(JSON.stringify(result));console.log('PASS lower render budget in identical mobile-sized WebGL fixture (not a physical phone FPS benchmark)');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
