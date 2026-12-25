/* Reference-led original peaceful Inhuman actor test: actual Three WebGL geometry/render + motion. */
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1000,height:580},deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const vendor=process.env.CDN_VENDOR;
  if(vendor)await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(vendor,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  const base=process.env.BASE||'http://127.0.0.1:8808';
  await page.route(base+'/qa/cast-harness',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><style>body{margin:0;overflow:hidden}</style><canvas></canvas>'}));
  await page.route(base+'/inhuman-cast.js',r=>r.fulfill({path:path.join(__dirname,'../inhuman-cast.js'),contentType:'application/javascript'}));
  await page.goto(base+'/qa/cast-harness');
  const report=await page.evaluate(async()=>{
   const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
   const {createInhumanCast,INHUMAN_CAST_ANCHORS}=await import('/inhuman-cast.js');const {createRoyalCeremony}=await import('/royal-ceremony.js');
   const scene=new T.Scene(),parent=new T.Group();scene.add(parent);let loaded;const waiting=new Promise(r=>loaded=r);T.DefaultLoadingManager.onLoad=loaded;
   const real=createInhumanCast(T,parent);await Promise.race([waiting,new Promise(r=>setTimeout(r,15000))]);
   const portraits=real.actors.map(a=>{const f=a.features.face;return {id:a.id,vertices:f.geometry.attributes.position.count,atlas:f.material.map?.image?.width||0,bump:f.material.bumpMap?.image?.width||0};});
   const starts=real.actors.map(a=>({id:a.id,x:a.x,z:a.z,box:new T.Box3().setFromObject(a.root).getSize(new T.Vector3()).toArray()}));
   for(let i=0;i<300;i++)real.update(1/60,{});
   const ends=real.actors.map(a=>({id:a.id,x:a.x,z:a.z}));
   const collision=createInhumanCast(T,new T.Group(),{fits:()=>false,mobile:true});
   for(let i=0;i<30;i++)collision.update(1/30,{});
   const blocked=collision.actors.every(a=>a.x===a.anchor.x&&a.z===a.anchor.z);
   const actor=real.actors[0],prior=actor.arms[0].elbow.rotation.x;
   for(let i=0;i<60;i++)real.update(1/60,{focused:'crystal',playerPosition:{x:actor.x,z:actor.z+2}});
   const focused=actor.focusWeight>.95&&Math.abs(actor.arms[0].elbow.rotation.x-prior)>.025;
   const finite=real.actors.every(a=>{let f=true;a.root.traverse(o=>{f&&=o.matrix.elements.every(Number.isFinite);});return f;});
   parent.clear();
   const lineup=createInhumanCast(T,parent,{anchors:{crystal:[-2.35,0],karnak:[-.8,0],gorgon:[.85,0],triton:[2.57,0]}});
   for(const a of lineup.actors){a.root.rotation.y=0;}
   scene.background=new T.Color(0x8196b5);
   scene.add(new T.HemisphereLight(0xfff5df,0x4a6383,2.1));
   const light=new T.DirectionalLight(0xfff1d1,3.1);light.position.set(2,4,5);scene.add(light);
   const camera=new T.PerspectiveCamera(34,1000/580,.1,100);camera.position.set(.12,1.95,6.6);camera.lookAt(0,1.07,0);
   const ground=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:0x6b94a7}));ground.rotation.x=-Math.PI/2;scene.add(ground);
   const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
   renderer.setSize(1000,580);renderer.render(scene,camera);
   const renderCalls=renderer.info.render.calls,triangles=renderer.info.render.triangles;
   const captures={};const canvas=renderer.domElement;
   function draw(name,target,offset,fov){camera.fov=fov;camera.updateProjectionMatrix();camera.position.copy(target).add(offset);camera.lookAt(target);renderer.render(scene,camera);captures[name]=canvas.toDataURL('image/png');}
   draw('front',new T.Vector3(0,1.05,0),new T.Vector3(0,.9,6.6),34);
   draw('rear',new T.Vector3(0,1.05,0),new T.Vector3(0,.9,-6.6),34);
   for(const a of lineup.actors){for(const b of lineup.actors)b.root.visible=b===a;const head=a.head.getWorldPosition(new T.Vector3());head.y+=a.id==='karnak'?.21:.15;const focus=a.root.position.clone().add(new T.Vector3(0,.85,0));
      draw(a.id+'-portrait',head,new T.Vector3(.15,.03,.65),34);
      draw(a.id+'-head-profile',head,new T.Vector3(.67,.03,.02),34);draw(a.id+'-head-rear',head,new T.Vector3(0,.03,-.67),34);
      draw(a.id+'-profile',focus,new T.Vector3(3,.18,0),38);draw(a.id+'-full-front',focus,new T.Vector3(.03,.18,3.8),38);draw(a.id+'-full-back',focus,new T.Vector3(.03,.18,-3.8),38);draw(a.id+'-full-quarter',focus,new T.Vector3(2.6,.18,2.6),38);
   }
   for(const b of lineup.actors)b.root.visible=true;
   for(let i=0;i<40;i++)lineup.update(1/60,{});
   for(const a of lineup.actors){for(const b of lineup.actors)b.root.visible=b===a;const rot=a.root.rotation.y,target=a.root.position.clone().add(new T.Vector3(0,.94,0));draw(a.id+'-walk',target,new T.Vector3(Math.sin(rot)*3.5,.12,Math.cos(rot)*3.5),38);}
   for(const b of lineup.actors)b.root.visible=true;
   for(let i=0;i<85;i++)lineup.update(.016,{focused:'crystal',playerPosition:{x:-2.35,z:2}});draw('conversation',new T.Vector3(-2.35,.85,0),new T.Vector3(.8,.25,3.4),33);
   for(const a of lineup.actors)if(a.root.children.length<1)throw new Error('Missing actor');
   const crystalMesh=lineup.actors[0].couture.meshes.map(m=>({name:m.name,vertices:m.geometry.attributes.position.count,bones:m.skeleton.bones.length,visible:m.visible}));const weights=[];for(const a of lineup.actors)a.root.traverse(o=>{if(o.isSkinnedMesh){let w=o.geometry.attributes.skinWeight,maxErr=0;for(let i=0;i<w.count;i++)maxErr=Math.max(maxErr,Math.abs(1-w.getX(i)-w.getY(i)-w.getZ(i)-w.getW(i)));weights.push({id:a.id,maxErr,vertices:w.count});}});

   parent.remove(lineup.group);const ceremony=createRoyalCeremony(T,parent);
   const royalPortraits=ceremony.actors.map(a=>({id:a.id,vertices:a.features.face.geometry.attributes.position.count,atlas:a.features.face.material.map?.image?.width||0,bump:a.features.face.material.bumpMap?.image?.width||0}));
   const royalAnchors=ceremony.actors.map(a=>({name:a.name,x:a.x,z:a.z,box:new T.Box3().setFromObject(a.root).getSize(new T.Vector3()).toArray()}));
   for(let i=0;i<90;i++)ceremony.update(1/60,'welcome');
   draw('ceremony',new T.Vector3(0,1.10,38.25),new T.Vector3(.1,.7,5.2),36);const ceremonyCalls=renderer.info.render.calls;
   draw('ceremony-rear',new T.Vector3(0,1.10,38.25),new T.Vector3(.1,.7,-5.2),36);
   for(const a of ceremony.actors){for(const b of ceremony.actors)b.root.visible=b===a;const head=a.head.getWorldPosition(new T.Vector3());head.y+=a.id==='medusa'||a.id==='bolt'?.17:.12;const rot=a.root.rotation.y;const front=new T.Vector3(Math.sin(rot)*.67,.04,Math.cos(rot)*.67),side=new T.Vector3(Math.cos(rot)*.67,.04,-Math.sin(rot)*.67),rear=front.clone().multiplyScalar(-1);draw(a.id+'-portrait',head,front,34);draw(a.id+'-head-profile',head,side,34);draw(a.id+'-head-rear',head,rear,34);const bodyTarget=a.root.position.clone().add(new T.Vector3(0,.94,0));draw(a.id+'-body',bodyTarget,front.clone().multiplyScalar(4.5),38);{draw(a.id+'-full-side',bodyTarget,side.clone().multiplyScalar(4.5),38);draw(a.id+'-full-rear',bodyTarget,rear.clone().multiplyScalar(4.5),38);}}
   for(const a of ceremony.actors)a.root.visible=true;
   const medusaMesh=ceremony.actors[0].couture.meshes.map(m=>({name:m.name,vertices:m.geometry.attributes.position.count,bones:m.skeleton.bones.length,visible:m.visible}));const boltMesh=ceremony.actors[1].couture.meshes.map(m=>({name:m.name,vertices:m.geometry.attributes.position.count,bones:m.skeleton.bones.length,visible:m.visible}));const newBodies=[...lineup.actors,...ceremony.actors].filter(a=>['karnak','gorgon','triton','celebrant'].includes(a.id)).map(a=>({id:a.id,meshes:a.couture.meshes.map(m=>({vertices:m.geometry.attributes.position.count,bones:m.skeleton.bones.length,visible:m.visible}))}));const ceremonyStill=ceremony.actors.every(a=>a.root.position.x===a.anchor.x&&a.root.position.z===a.anchor.z);
   return {newBodies,boltMesh,medusaMesh,crystalMesh,royalPortraits,portraits,royalAnchors,ceremonyCalls,ceremonyStill,captures,weights,starts,ends,anchors:INHUMAN_CAST_ANCHORS,blocked,focused,finite,renderCalls,triangles,names:lineup.actors.map(a=>a.name),dialogues:lineup.actors.every(a=>a.dialogue.length>20&&a.assistance.length>20)};
  });
  assert.equal(report.portraits.length,4);assert.equal(report.royalPortraits.length,3);assert.ok(report.royalPortraits.every(p=>p.vertices>4000&&p.atlas&&p.bump));assert.ok(report.portraits.every(q=>q.vertices>4000&&q.atlas>0&&q.bump>0));
  assert.deepEqual(report.names,['Crystal','Karnak','Gorgon','Triton']);
  for(const a of report.starts){assert.deepEqual([a.x,a.z],report.anchors[a.id]);assert.ok(a.box[1]>1.4&&a.box[1]<2.5);}
  for(const [i,a] of report.ends.entries()){const s=report.starts[i];assert.ok(Math.hypot(a.x-s.x,a.z-s.z)<.65);assert.ok(Math.hypot(a.x-s.x,a.z-s.z)>.03);}
  assert.ok(report.blocked&&report.focused&&report.finite&&report.dialogues);
  assert.ok(report.renderCalls>20&&report.renderCalls<220&&report.triangles>5000);assert.deepEqual(report.royalAnchors.map(a=>[a.name,a.x,a.z]),[['Medusa',-1.1,38],['Black Bolt',1.1,38],['Officiant',0,39.25]]);assert.ok(report.ceremonyStill&&report.ceremonyCalls<145);assert.equal(report.weights.length,16);assert.equal(report.newBodies.length,4);assert.ok(report.newBodies.every(a=>a.meshes.length===4&&a.meshes.every(m=>m.vertices>300&&m.bones===14&&m.visible)));assert.equal(report.boltMesh.length,4);assert.ok(report.boltMesh.every(q=>q.vertices>20&&q.bones===14&&q.visible));assert.equal(report.medusaMesh.length,5);assert.ok(report.medusaMesh.every(q=>q.vertices>20&&q.bones===14&&q.visible));assert.equal(report.crystalMesh.length,4);assert.ok(report.crystalMesh.every(q=>q.vertices>20&&q.bones===14&&q.visible));assert.ok(report.weights.every(w=>w.maxErr<1e-6));
  assert.deepEqual(errors,[]);
  if(process.env.SCREENSHOT_DIR)for(const [k,v] of Object.entries(report.captures))require('fs').writeFileSync(path.join(process.env.SCREENSHOT_DIR,k+'.png'),Buffer.from(v.split(',')[1],'base64'));delete report.captures;
  console.log('PASS',JSON.stringify(report));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
