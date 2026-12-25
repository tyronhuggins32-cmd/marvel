// Isolated WebGL inspection of the actual production Ben mesh with the new
// visual-only air poses. It supplements rather than replaces gameplay QA.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 try{
  const page=await b.newPage({viewport:{width:600,height:600},deviceScaleFactor:1}),errors=[];
  page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  await page.route('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js',r=>r.fulfill({path:path.join(process.env.CDN_VENDOR,'three170.mjs'),contentType:'application/javascript',headers:{'Access-Control-Allow-Origin':'*'}}));
  await page.route(process.env.BASE+'/studio255',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body style="margin:0"></body>'}));
  await page.goto(process.env.BASE+'/studio255');
  const report=await page.evaluate(async()=>{
   const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js'),{createClassicBen192,BEN_SIZE}=await import('/ben-classic192.js'),{sampleBenOrdinaryAir208,sampleBenGroundArt224,sampleBenLanding208,createBenAir208,stepBenAir208,applyBenAirArt255}=await import('/ben-air208.js');
   const scene=new T.Scene();scene.background=new T.Color(0x8c9ab0);const body=new T.Group();body.scale.setScalar(BEN_SIZE);scene.add(body);
   const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.76});
   const stone=mat(0xf78b32),blue=mat(0x235198),black=mat(0x242125),eyeWhite=mat(0xffeada),eyeBlue=mat(0x457fa9);
   function part(geo,material,x,y,z,sx=1,sy=1,sz=1,parent=body){let m=new T.Mesh(geo,material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m}
   function loft(parent,rings,material=stone,detail=40,relief=null){let v=[],uv=[],idx=[],n=detail;for(let j=0;j<rings.length;j++){let [y,rx,rz,cx=0,cz=0]=rings[j];for(let i=0;i<=n;i++){let a=i/n*Math.PI*2,s=Math.sin(a),c=Math.cos(a),x=cx+rx*Math.sign(s)*Math.pow(Math.abs(s),.86),z=cz+rz*Math.sign(c)*Math.pow(Math.abs(c),.86);if(relief)z+=relief(x,y,c);v.push(x,y,z);uv.push(i/n,j/(rings.length-1))}}for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;idx.push(a,b,c,b,d,c)}for(let i=1;i<n-1;i++){idx.push(0,i+1,i);let k=(rings.length-1)*(n+1);idx.push(k,k+i,k+i+1)}let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return part(g,material,0,0,0,1,1,1,parent)}
   const gauss=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2)-((y-cy)/wy)**2);
   const {head,arms,elbows,legs,feet,model}=createClassicBen192(T,body,{part,loft,stone,blue,black,eyeWhite,eyeBlue,gauss});
   const rig=model.benSkeleton;
   const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(600,600);document.body.appendChild(renderer.domElement);
   const camera=new T.PerspectiveCamera(35,1,.1,50),light=new T.DirectionalLight(0xffefdc,2.8);light.position.set(3,6,4);scene.add(light,new T.HemisphereLight(0xffeddc,0x6f7894,1.9));
   const floor=new T.Mesh(new T.PlaneGeometry(20,20),mat(0x777f84));floor.rotation.x=-Math.PI/2;scene.add(floor);
   const charge=createBenAir208();for(let i=0;i<90;i++)stepBenAir208(charge,1/60,{grounded:true,charging:true,charge:Math.min(1,i/75)});
   const poseRows=[['charge',structuredClone(charge.pose),true],['takeoff',sampleBenOrdinaryAir208('maximum-charge',.14),false],['apex',sampleBenOrdinaryAir208('maximum-charge',.49),false],['descent',sampleBenOrdinaryAir208('maximum-charge',.83),false],['landing',sampleBenLanding208('heavy',.17),true],['comic',sampleBenGroundArt224(.54),false],['comic-land',sampleBenGroundArt224(.13,true),true],['recovery',sampleBenGroundArt224(.68,true),true]];
   const pictures={},metrics=[],clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
   for(const [name,p,grounded] of poseRows){
    rig.resetVisual();body.rotation.set(p.lean,0,0);head.rotation.set(p.head,0,0);body.position.set(0,grounded?-p.drop:1,0);
    for(let i=0;i<2;i++){
     const s=i?1:-1;arms[i].rotation.set(p.shoulder[i],0,s*p.spread[i]);elbows[i].rotation.set(p.elbow[i],0,0);
     const {leg,knee}=legs[i],z=p.offset[i],y=grounded?.745-p.drop/BEN_SIZE:p.depth,L1=.38,L2=.36,d=clamp(Math.hypot(y,z),.12,L1+L2-.003),bend=Math.PI-Math.acos(clamp((L1*L1+L2*L2-d*d)/(2*L1*L2),-1,1)),hip=-Math.atan2(z,y)-Math.atan2(L2*Math.sin(bend),L1+L2*Math.cos(bend));
     leg.rotation.set(hip,0,s*(grounded?.085:.08));knee.rotation.x=bend;feet[i].rotation.x=-hip-bend+p.toe-body.rotation.x;
    }
    if(p.secondary)applyBenAirArt255(rig,p);
    scene.updateMatrixWorld(true);rig.skeleton.update();
    metrics.push({name,finite:rig.skeleton.boneMatrices.every(Number.isFinite),bones:rig.skeleton.bones.length});
    for(const [view,a] of [['quarter',.7],['side',Math.PI/2]]){const h=body.position.y+1.15;camera.position.set(Math.sin(a)*4.2,h+.15,Math.cos(a)*4.2);camera.lookAt(0,h,0);renderer.render(scene,camera);pictures[name+'-'+view]=renderer.domElement.toDataURL('image/png');}
   }
   return {metrics,pictures};
  });
  assert.equal(report.metrics.length,8);assert.ok(report.metrics.every(q=>q.finite&&q.bones>=18));assert.deepEqual(errors,[]);
  fs.mkdirSync(process.env.SCREENSHOT_DIR,{recursive:true});for(const [name,data] of Object.entries(report.pictures))fs.writeFileSync(path.join(process.env.SCREENSHOT_DIR,name+'.png'),Buffer.from(data.split(',')[1],'base64'));
  console.log('PASS actual production skinned model, 8 studio poses, 16 WebGL renders, finite bones/no shader errors',JSON.stringify(report.metrics));
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
