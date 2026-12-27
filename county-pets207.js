import {COUNTY_PET_DATA_207 as DATA} from './county-pet-data207.js?v=207';
const toBytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
function decode(T,d){
 const p=Float32Array.from(new Int16Array(toBytes(d.p).buffer),v=>v/24000),g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint16Array(toBytes(d.i).buffer),1));
 g.setAttribute('color',new T.BufferAttribute(toBytes(d.c),3,true));
 g.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(toBytes(d.j)),4));
 g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(toBytes(d.w),x=>x/255),4));
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function shapeMesh(T,parent,shape,mat,depth=0){
 const g=depth>0?new T.ExtrudeGeometry(shape,{depth,steps:1,bevelEnabled:true,bevelThickness:depth*.44,bevelSize:depth*.50,bevelSegments:2,curveSegments:16}):new T.ShapeGeometry(shape,24);
 const m=new T.Mesh(g,mat);m.userData.sculptedSurface=true;parent.add(m);return m;
}
function surface(T,g,origin,through){
 const ray=new T.Ray(new T.Vector3(...origin),new T.Vector3(...through).sub(new T.Vector3(...origin)).normalize()),pos=g.attributes.position,ix=g.index.array;
 const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3(),hit=new T.Vector3();let near=Infinity,point=new T.Vector3(...through),normal=ray.direction.clone().negate();
 for(let k=0;k<ix.length;k+=3){
  va.fromBufferAttribute(pos,ix[k]);vb.fromBufferAttribute(pos,ix[k+1]);vc.fromBufferAttribute(pos,ix[k+2]);
  if(ray.intersectTriangle(va,vb,vc,false,hit)){const ds=hit.distanceToSquared(ray.origin);if(ds<near){near=ds;point.copy(hit);normal.crossVectors(vb.clone().sub(va),vc.clone().sub(va)).normalize();if(normal.dot(ray.direction)>0)normal.negate();}}
 }
 return {point,normal};
}
export function createCountyPet207(T,species='cat',opts={}){
 if(!DATA[species])throw Error('Unknown King County pet: '+species);
 const d=DATA[species],dog=species==='dog',root=new T.Group();root.name='King County '+(dog?'farm shepherd mix':'tabby cat');
 root.userData.countyPet=species;
 const bones=d.bones.map((v)=>{const b=new T.Bone();b.name=species+' '+v.name;return b});
 for(let i=0;i<bones.length;i++){
  const def=d.bones[i],from=def.parent<0?[0,0,0]:d.bones[def.parent].p;
  bones[i].position.set(def.p[0]-from[0],def.p[1]-from[1],def.p[2]-from[2]);
  (def.parent<0?root:bones[def.parent]).add(bones[i]);
 }
 const geo=decode(T,d),pp=geo.attributes.position;
 for(let i=0;i<pp.count;i++){
  const x=pp.getX(i),y=pp.getY(i),z=pp.getZ(i),g=(a,c,w)=>Math.exp(-(((a-c)/w)**2));
  const chest=g(y,dog?.45:.26,dog?.11:.065)*g(z,dog?.17:.10,dog?.13:.075);
  const haunch=g(y,dog?.40:.24,dog?.11:.06)*g(z,dog?-.23:-.16,dog?.11:.070);
  const waist=g(y,dog?.42:.27,dog?.10:.07)*g(z,dog?-.05:-.045,dog?.08:.065);
  pp.setX(i,x*(1+.048*chest+.040*haunch-.036*waist));
 }
 geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
 const fur=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.92,metalness:0});
 // Broad, matte comic light bands preserve the authored coat patterns. 
 fur.onBeforeCompile=s=>{
  if(!dog){
   s.vertexShader='varying vec3 countyPetRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n countyPetRest=position;');
   s.fragmentShader='varying vec3 countyPetRest;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=countyPetRest;
    float t=clamp((p.y-.421)/.082,0.,1.),mid=.056+.026*t;
    float narrow=mix(.027,.004,t);
    float ear=smoothstep(.420,.438,p.y)*(1.-smoothstep(.486,.503,p.y))*smoothstep(.271,.287,p.z)*(1.-smoothstep(narrow*.62,narrow,abs(abs(p.x)-mid)));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.255,.19),ear*.78);
   `);
  }
  s.vertexShader='varying vec3 coatRest268;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n coatRest268=position;');
  s.fragmentShader='varying vec3 coatRest268;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 cr=coatRest268;float cp=cr.z*192.+cr.y*58.+cr.x*43.+sin(cr.x*116.+cr.y*46.)*1.8;
    float clump=sin(cp)*(1.-smoothstep(.3,2.6,fwidth(cp)));
    float fp=cr.x*561.+cr.y*167.+cr.z*376.+sin(cp)*.7;
    diffuseColor.rgb*=1.+clump*.090+sin(fp)*(1.-smoothstep(.3,2.6,fwidth(fp)))*.075;
  `);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   float pct=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.004,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
   float band=.52+.35*smoothstep(.30,.49,pct)+.35*smoothstep(.96,1.13,pct);
   outgoingLight=mix(outgoingLight,diffuseColor.rgb*band,.60);
   #include <opaque_fragment>`);
 };fur.customProgramCacheKey=()=> 'county-pet-ink-color-207-'+species;
 const mesh=new T.SkinnedMesh(geo,fur);mesh.name=species+' continuous coat and anatomy';mesh.userData.sculptedSurface=true;mesh.userData.skinnedAsset=true;mesh.castShadow=true;mesh.receiveShadow=false;mesh.frustumCulled=false;root.add(mesh);
 root.updateMatrixWorld(true);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);mesh.normalizeSkinWeights();
 const ink=new T.MeshBasicMaterial({color:0x211923,side:T.BackSide});
 ink.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n transformed+=normalize(normal)*'+(dog?'.0017':'.00115')+';');};
 ink.customProgramCacheKey=()=> 'county-pet-ink-outline-207-'+species;
 const outline=new T.SkinnedMesh(geo,ink);outline.name=species+' attached silhouette ink';outline.userData.sculptedSurface=true;outline.frustumCulled=false;root.add(outline);outline.bind(skeleton,mesh.bindMatrix);
 const hp=new T.Vector3(...d.bones[d.head].p),head=bones[d.head],eyes=[];
 function appendOnHead(hit,gap=0,normalOverride=null){
  const n=normalOverride||hit.normal,g=new T.Group();g.position.copy(hit.point).sub(hp).addScaledVector(n,gap);g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),n);head.add(g);return g;
 }
 const lidMat=new T.MeshStandardMaterial({color:dog?0x31251b:0x45392a,roughness:.9});
 const eyeMat=new T.MeshStandardMaterial({color:dog?0x966339:0xc7cc71,roughness:.28});
 const pupilMat=new T.MeshStandardMaterial({color:0x181819,roughness:.4});
 const gleamMat=new T.MeshBasicMaterial({color:0xfff3cf});
 function ellipse(partName,parent,mat,x,y,z,rx,ry,rz){
  const m=new T.Mesh(new T.SphereGeometry(1,18,12),mat);m.name=partName;m.position.set(x,y,z);m.scale.set(rx,ry,rz);m.userData.sculptedSurface=true;parent.add(m);return m;
 }
 for(const sign of [-1,1]){
  const y=dog?.677:.388,hit=surface(T,geo,[sign*(dog?.225:.17),y,dog?.77:.55],[sign*(dog?.023:.012),y,dog?.409:.290]);
  const direction=new T.Vector3(sign*(dog?.48:.37),.015,dog?.88:.93).normalize(),group=appendOnHead(hit,.001,hit.normal.clone().lerp(direction,.54).normalize());
  const eye=dog?.0177:.0180,eh=dog?.0116:.0124;
  // Real fitted almond rims rather than floating eye globes. The inner
  // iris sits only a few millimetres above the actual sculpt surface.
  const shape=new T.Shape();shape.moveTo(-eye,0);shape.bezierCurveTo(-eye*.48,eh*.99,eye*.54,eh,eye,0);shape.bezierCurveTo(eye*.51,-eh*.83,-eye*.54,-eh*.83,-eye,0);
  shapeMesh(T,group,shape,lidMat,.0009);
  const eyeball=ellipse('fitted iris',group,eyeMat,0,0,.0011,eye*.67,eh*.74,.0029);
  const pupil=ellipse('animal pupil',group,pupilMat,.0005,.0001,.0036,dog?eye*.39:eye*.17,eh*.61,.0013);
  const glint=ellipse('eye glint',group,gleamMat,-eye*.17,eh*.29,.0045,.0016,.0014,.0007);
  eyes.push({group,eyeball,pupil,glint});
 }
 // Nose leather and tiny mouth crease, embedded into the real muzzle.
 const noseY=dog?.616:.344,nh=surface(T,geo,[0,noseY,1],[0,noseY,dog?.425:.28]),nose=appendOnHead(nh,.0008,new T.Vector3(0,.06,1).normalize());
 const nw=dog?.035:.013,ny=dog?.016:.010,nshape=new T.Shape();
 nshape.moveTo(-nw,ny*.64);nshape.quadraticCurveTo(-nw*.6,ny,0,ny*.8);nshape.quadraticCurveTo(nw*.6,ny,nw,ny*.64);nshape.quadraticCurveTo(nw*.61,-ny*.17,0,-ny*.67);nshape.quadraticCurveTo(-nw*.62,-ny*.15,-nw,ny*.64);
 shapeMesh(T,nose,nshape,new T.MeshStandardMaterial({color:dog?0x302725:0xa37070,roughness:.64}),dog?.003:.0015);
 if(dog){
  // Small recessed nostril detail, visible only when the camera is close.
  const m=new T.MeshBasicMaterial({color:0x1c1715});
  for(const s of [-1,1]){
   ellipse('nose contour',nose,m,s*nw*.49,ny*.29,.004,nw*.18,ny*.155,.0007);
   const points=[];
   for(let k=0;k<=10;k++){
    const t=k/10,z=.615-.104*t,y=.593+.009*t-.004*Math.sin(t*Math.PI);
    const h=surface(T,geo,[s*.32,y,z],[0,y,z]);
    points.push(h.point.addScaledVector(h.normal,.0009).sub(hp));
   }
   const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x54392a,transparent:true,opacity:.83}));
   line.name='natural muzzle seam';line.userData.sculptedSurface=true;head.add(line);
  }
 }else{
  // Fine whiskers sweep back naturally from the cheeks. They are rigid
  // skull-local adornments, not extra joints or model primitives.
  const wm=new T.LineBasicMaterial({color:0xe6d9b9,transparent:true,opacity:.72});
  for(const s of [-1,1])for(let k=0;k<3;k++){
   const a=s*.039,wy=.331-(k-1)*.005,wz=.397-k*.001;
   const pts=[new T.Vector3(a,wy,wz),new T.Vector3(s*.073,wy+.002*(1-k),wz+.007),new T.Vector3(s*.112,wy+.008-k*.008,wz+.004),new T.Vector3(s*.141,wy+.016-k*.015,wz-.009)].map(v=>v.sub(hp));
   const line=new T.Line(new T.BufferGeometry().setFromPoints(new T.CatmullRomCurve3(pts).getPoints(10)),wm);line.name='tabby muzzle whisker';line.userData.sculptedSurface=true;head.add(line);
  }
 }
 const gait=d.legs.map(L=>{
  const o1=Math.atan2(L.knee[2]-L.hip[2],L.hip[1]-L.knee[1]),o2=Math.atan2(L.ankle[2]-L.knee[2],L.knee[1]-L.ankle[1]);
  const l1=Math.hypot(L.knee[2]-L.hip[2],L.knee[1]-L.hip[1]),l2=Math.hypot(L.ankle[2]-L.knee[2],L.knee[1]-L.ankle[1]);
  return {...L,o1,o2,l1,l2};
 });
 let t=Number(opts.phase)||0,phase=(Number(opts.phase)||0)*.41,pace=0,alert=0,look=0,blink=0,last=0;
 const animations=['stand','watch','sniff','stretch','sit','paw','groom','shake','stroll','trot','scamper'];
 let animation='stand',blend=0,activityTime=0,prevSpeed=0;
 const secondary=new Map();
 function spring(b,axis,target,dt,stiff=64,damp=13){
  const k=b.name+axis;let v=secondary.get(k)||0;
  for(let i=0,n=Math.max(1,Math.ceil(dt/.012));i<n;i++){const h=dt/n;v+=(stiff*(target-b.rotation[axis])-damp*v)*h;b.rotation[axis]+=v*h;}
  secondary.set(k,v);
 }
 const setX=(b,a,w,dt)=>{b.rotation.x=T.MathUtils.damp(b.rotation.x,a*w,18,dt)};
 function update(dt,state={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.065);t+=dt;
  const speed=Math.max(0,Number.isFinite(state.speed)?Math.abs(state.speed):0);
  const next=animations.includes(state.animation)?state.animation:speed>.99?'scamper':speed>.72?'trot':speed>.12?'stroll':state.alert>.6?'watch':'stand';
 if(next!==animation){animation=next;activityTime=0;}activityTime+=dt;
 const moving=['stroll','trot','scamper'].includes(animation);
 blend=T.MathUtils.damp(blend,moving?0:1,7,dt);
 const p=clamp(speed/(dog?.85:.65)),targetAlert=clamp(Number(state.alert)||0);
  pace=T.MathUtils.damp(pace,p,9,dt);alert=T.MathUtils.damp(alert,targetAlert,7,dt);
  let lv=state.look;if(lv&&typeof lv==='object')lv=Math.atan2(Number(lv.x)||0,Number(lv.z)||1);
  look=T.MathUtils.damp(look,clamp(Number(lv)||0,-.74,.74),7,dt);
  phase=(phase+dt*(.52+Math.min(2.0,speed)*(dog?1.1:1.45)))%1;
  const cue=(k)=>animation===k?blend:0;
 const splay=cue('stretch'),sit=cue('sit'),sniff=cue('sniff'),paw=cue('paw'),groom=cue('groom'),shake=cue('shake');
 const strideScale=animation==='scamper'?1.35:animation==='trot'?1.18:1;
 const bob=pace*(dog?.005:.004)*Math.sin(phase*Math.PI*4)+(1-pace)*.0021*Math.sin(t*2)-(dog?.075:.047)*sit-(dog?.038:.027)*splay;
  bones[0].position.y=bob;
  for(const L of gait){
   const off=(L.side<0?0:.5)+(L.kind===1?(animation==='trot'?.5:animation==='scamper'?.24:.74):0),f=(phase+off)%1,stance=animation==='scamper'?.50:animation==='trot'?.56:.63;
   const stride=(dog?.118:.083)*pace*strideScale;
   let targetZ=0,raise=0;
   if(f<stance){targetZ=stride*(.5-f/stance)}else{
    const swing=(f-stance)/(1-stance),ease=swing*swing*(3-2*swing);
    targetZ=stride*(-.5+ease);
    raise=Math.sin(swing*Math.PI)*pace*(dog?.064:.042);
   }
   if(L.kind===0){targetZ+=(dog?.075:.045)*splay;if(L.side<0){raise+=(dog?.045:.031)*(paw+groom*.80);targetZ+=(dog?.025:.02)*paw;}}
   else targetZ+=(dog?.046:.029)*sit;
   let z=L.ankle[2]-L.hip[2]+targetZ,y=L.hip[1]-L.ankle[1]+bob-raise;
   const len=Math.hypot(z,y),reach=L.l1+L.l2-.0001;
   if(len>reach){z*=reach/len;y*=reach/len;}
   const r=Math.max(.00001,Math.hypot(z,y)),theta=Math.atan2(z,y);
   const angle=Math.acos(clamp((L.l1*L.l1+r*r-L.l2*L.l2)/(2*L.l1*r),-1,1));
   const a1=theta+(L.kind===1?1:-1)*angle;
   const a2=Math.atan2(z-L.l1*Math.sin(a1),y-L.l1*Math.cos(a1));
   const upper=L.o1-a1,lower=(L.o2-a2)-upper;
   // Real ankle-height targets produce a grounded stance arc. 
   const legWeight=Math.max(pace,sit,splay,paw,groom);setX(bones[L.upper],upper,legWeight,dt);setX(bones[L.lower],lower,legWeight,dt);
   setX(bones[L.foot],-(bones[L.upper].rotation.x+bones[L.lower].rotation.x),1,dt);
  }
  bones[d.neck].rotation.x=T.MathUtils.damp(bones[d.neck].rotation.x, -.034*pace*Math.sin(phase*Math.PI*4)-.045*alert+.016*Math.sin(t*.9)+sniff*.29+groom*.13+splay*.24,10,dt);
  bones[d.head].rotation.y=T.MathUtils.damp(bones[d.head].rotation.y,look+.11*Math.sin(t*.86)*(1-pace)+shake*.32*Math.sin(activityTime*23)-groom*.21,8,dt);
  bones[d.head].rotation.x=T.MathUtils.damp(bones[d.head].rotation.x,-.055*alert+.018*Math.sin(t*1.2)*(1-pace)+sniff*.37+groom*.23,9,dt);
  bones[d.head].rotation.z=T.MathUtils.damp(bones[d.head].rotation.z,.024*Math.sin(t*.7)*(1-pace),8,dt);
  d.ears.forEach((id,i)=>{const s=i?1:-1,tw=Math.pow(Math.max(0,Math.sin(t*.91+i*1.8)),16);
   spring(bones[id],'z',s*(.032*Math.sin(t*1.8+i)+tw*.15-alert*.046+shake*.16*Math.sin(t*22)),dt,100,11);spring(bones[id],'x',tw*.13-.055*alert+sniff*.12,dt,90,12);
  });
  d.tails.forEach((id,i)=>{
   const rhythm=(dog?3.1:1.8)+alert*(dog?4.8:1.4)+pace*1.3;
   const accel=clamp((speed-prevSpeed)/Math.max(dt,.001),-3,3);
   spring(bones[id],'y',(dog?.17:.095)*(1+.45*alert)*Math.sin(t*rhythm-i*.65)/(1+i*.17)+shake*.15*Math.sin(t*18-i*.5),dt,64-i*6,12);
   spring(bones[id],'x',(dog?.027:.044)*Math.sin(t*(dog?1.5:1.07)-i*.82)+alert*(dog?.027:.015)+accel*.023-sit*.05,dt,64-i*6,12);
  });
  prevSpeed=speed;
  blink=Math.pow(Math.max(0,1-Math.abs(((t+1.47)%4.4)-.15)/.13),1.6);
  for(const e of eyes){e.group.scale.y=Math.max(.065,1-.94*blink);e.pupil.position.x=.0005+look*.0021;e.glint.visible=blink<.85;}
  root.updateMatrixWorld(true);
 }
 function metrics(){root.updateMatrixWorld(true);skeleton.update();return {species,vertices:d.vertices,triangles:d.triangles,bones:bones.length,animation,animations:[...animations],skinned:mesh.isSkinnedMesh,pace,alert,blink,legPose:gait.map(L=>[bones[L.upper].rotation.x,bones[L.lower].rotation.x,bones[L.foot].rotation.x]),finite:skeleton.boneMatrices.every(Number.isFinite)};}
 return {root,mesh,skeleton,bones,update,metrics};
}
