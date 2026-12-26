const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});try{
const p=await browser.newPage({viewport:{width:900,height:540},deviceScaleFactor:1}),errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error'&&/shader|WebGLProgram/i.test(m.text()))errors.push(m.text())});
await p.route('https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three160.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
await p.route('**/residence-scale265-preview.html',r=>r.fulfill({contentType:'text/html',body:`<!doctype html><style>html,body{margin:0;overflow:hidden}</style><script type="module">
import * as T from 'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js';
import {createCountyStream} from './county-stream213.js?v=265';import {createSharedTownWorld} from './shared-town-world.js?v=265';import {createClassicBen192,BEN_SIZE} from './ben-classic192.js?v=255';import {createCountyPerson207} from './county-people207.js?v=253';
const scene=new T.Scene(),cam=new T.PerspectiveCamera(52,innerWidth/innerHeight,.1,230);scene.background=new T.Color(0xc4dcec);scene.fog=new T.Fog(0xc4dcec,85,190);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;document.body.append(renderer.domElement);
scene.add(new T.HemisphereLight(0xfff3e2,0x746e63,2.1));const light=new T.DirectionalLight(0xffead0,2.1);light.position.set(-20,50,25);scene.add(light);
const town=createSharedTownWorld(T,scene,{mobileRender:true,heroFeatures:true}),stream=createCountyStream(T,scene,{mobile:true});
const body=new T.Group();body.scale.setScalar(BEN_SIZE);scene.add(body);const actor=new T.Group();scene.add(actor);const human=createCountyPerson207(T,actor,1);
const mat=color=>new T.MeshStandardMaterial({color,roughness:.76}),stone=mat(0xf78b32),blue=mat(0x235198),black=mat(0x242125),eyeWhite=mat(0xffeada),eyeBlue=mat(0x457fa9);
function part(geo,material,x,y,z,sx=1,sy=1,sz=1,parent=body){let m=new T.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
function loft(parent,rings,material=stone,detail=40,relief=null){let v=[],uv=[],idx=[],n=detail;for(let j=0;j<rings.length;j++){let [y,rx,rz,cx=0,cz=0]=rings[j];for(let i=0;i<=n;i++){let a=i/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a),x=cx+rx*Math.sign(s)*Math.pow(Math.abs(s),.86),z=cz+rz*Math.sign(c)*Math.pow(Math.abs(c),.86);if(relief)z+=relief(x,y,c);v.push(x,y,z);uv.push(i/n,j/(rings.length-1))}}for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c)}for(let i=1;i<n-1;i++){idx.push(0,i+1,i);let k=(rings.length-1)*(n+1);idx.push(k,k+i,k+i+1)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return part(g,material,0,0,0,1,1,1,parent)}
const gauss=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2)-((y-cy)/wy)**2);
const ben=createClassicBen192(T,body,{part,loft,stone,blue,black,eyeWhite,eyeBlue,gauss});
const height=g=>new T.Box3().setFromObject(g).getSize(new T.Vector3()).y;
window.scale265={render:(name)=>{for(const h of town.townHomes){h.roof.visible=true;h.door.rotation.y=0;h.indoor.visible=true;}
const outer=name==='outer',inside=name==='interior';const home=outer?stream.homes.find(h=>h.style===0&&h.x>90&&h.z>20):inside?town.townHomes.find(h=>h.layout===2&&Math.abs(h.x)>50):town.townHomes[name==='compact'?0:10];
stream.update(outer?{x:home.entrance265.x,y:0,z:home.entrance265.z+3}:{x:home.x,y:0,z:home.z},.016);
const e=home.entrance265;body.visible=true;actor.visible=true;let bed=null;
if(inside){home.roof.visible=false;home.door.rotation.y=-home.side*Math.PI/2;bed=home.colliderRecords.find(q=>q.mesh?.name==='Bed frame');body.visible=false;actor.position.set(home.x,0,home.z-.7);actor.rotation.y=home.side*Math.PI/2;cam.position.set(home.x+home.side*2.55,2.15,home.z+home.bounds.maxZ-home.z-1.1);cam.lookAt(bed?.x??home.x,1.05,bed?.z??home.z);cam.fov=68;}
else if(outer){body.position.set(e.x-.85,0,e.z+1.1);actor.position.set(e.x+1.05,0,e.z+1.1);body.rotation.y=0;actor.rotation.y=0;cam.position.set(home.x-2.8,4.4,e.z+10);cam.lookAt(home.x,2.6,home.z);cam.fov=49;}
else{body.position.set(e.x+home.side*.85,0,e.z-.67);actor.position.set(e.x+home.side*.85,0,e.z+1.15);body.rotation.y=home.side*Math.PI/2;actor.rotation.y=body.rotation.y;cam.position.set(home.x+home.side*9,4.0,home.z-7.5);cam.lookAt(home.x,2.4,home.z);cam.fov=51;}
body.updateMatrixWorld(true);actor.updateMatrixWorld(true);ben.model.benSkeleton.skeleton.update();human.updateArt(.016);cam.updateProjectionMatrix();renderer.render(scene,cam);
return {image:renderer.domElement.toDataURL('image/png'),id:home.id,benHeight:height(body),humanHeight:height(actor),width:home.w??home.bounds.maxX-home.bounds.minX,depth:home.d??home.bounds.maxZ-home.bounds.minZ,roofHeight:home.roofSpec240.base+home.roofSpec240.rise,entry:e,bed:bed?{width:bed.w,length:bed.d,height:bed.h}:null,draws:renderer.info.render.calls};
}};
</script>`}));
await p.goto(process.env.BASE+'/residence-scale265-preview.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.scale265,null,{timeout:95000});
fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});for(const name of (process.env.VIEWS265?process.env.VIEWS265.split(','):['compact','suburban','interior','outer'])){const {image,...state}=await p.evaluate(n=>scale265.render(n),name);assert(state.draws>0&&state.benHeight>1.9&&state.humanHeight>1.5&&state.entry.height>2.3);if(name==='interior')assert(state.bed.length>=1.95-.001);fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(image.split(',')[1],'base64'));console.log(name,JSON.stringify(state));}
assert.deepEqual(errors,[]);console.log('PASS production character and residential WebGL views, human/Ben dimensions and full-length bed.');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1});
