// Original playable Manhattan scenery for Annual 17, pp. 19–22.
// Palette, masonry rooftops, water tanks and angular blue Baxter architecture
// are informed by the comic; all geometry and textures here are newly authored.
// This module constructs only virtual scenery, landmarks and static collision.
import {buildTrafficVehicle,PERIOD_TRAFFIC} from './vehicle-models.js?v=223';
import {createJulieAngel214} from './julie-angel214.js?v=267';
import {createManhattanArchitecture237} from './manhattan-architecture237.js?v=237';
import {createManhattanLife264} from './manhattan-life264.js?v=267';
import {CITY_STREETS264,cityPlan264,createCityKit264} from './manhattan-district264.js?v=264';
import {createBaxterInterior214} from './baxter-interior214.js?v=248';
export const PART4_MANHATTAN_ANCHORS=Object.freeze({
 spawn:Object.freeze({x:0,y:22,z:44}),
 sky:Object.freeze([
  Object.freeze({x:0,y:19,z:34,label:'Midtown avenue'}),
  Object.freeze({x:20,y:34,z:30,label:'South skyline overlook'}),
  Object.freeze({x:-7,y:28,z:25,label:'Masonry cornices'}),
  Object.freeze({x:-8,y:19,z:18,label:'West-side rooftops'}),
  Object.freeze({x:0,y:10,z:6,label:'Cross-street promenade'}),
  Object.freeze({x:-22,y:36,z:3,label:'Rooftop panorama'}),
  Object.freeze({x:4,y:24,z:-2,label:'Blue-glass skyline'}),
  Object.freeze({x:18,y:37,z:-15,label:'Baxter skyline overlook'}),
  Object.freeze({x:8,y:29,z:-25,label:'Baxter airspace'}),
  Object.freeze({x:-7,y:22,z:-38,label:'Northern terraces'}),
  Object.freeze({x:0,y:32,z:-47,label:'Midtown horizon'}),
 ]),
 julie:Object.freeze({x:-25,y:9.6,z:18}),
 baxter:Object.freeze({x:24,y:28,z:-26}),
 exit:Object.freeze({x:0,y:18,z:-48})
});

export function createPart4Manhattan(T,scene,{mobile=false}={}){
 const root=new T.Group();root.name='Campaign zone: midtown Manhattan';root.visible=false;scene.add(root);
 const colliders=[],materials=new Map(),geometries=new Map(),batches=new Map(),buildings=[];
 const anchors=PART4_MANHATTAN_ANCHORS;
 const zone={name:'manhattan',root,colliders,anchors,background:0xa8cce3,fog:{color:0xb4c6d1,near:80,far:225},floorBounds:{minX:-104,maxX:104,minZ:-104,maxZ:104}};
 let activeLot=null;const districtLOD=new Map(),shellBins=new Map();let mergedShells=0;
 function registerShell(o){
  const source=o.material.__districtShellSource||o.material,repeat=o.material.__districtShellRepeat||[1,1];
  if(!shellBins.has(source))shellBins.set(source,{positions:[],normal:[],uv:[],index:[]});
  const b=shellBins.get(source),g=o.geometry,pos=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,offset=b.positions.length/3;
  for(let i=0;i<pos.count;i++){b.positions.push(pos.getX(i)+o.position.x,pos.getY(i)+o.position.y,pos.getZ(i)+o.position.z);b.normal.push(n.getX(i),n.getY(i),n.getZ(i));b.uv.push(u.getX(i)*repeat[0],u.getY(i)*repeat[1]);}
  for(let i=0;i<g.index.count;i++)b.index.push(g.index.getX(i)+offset);
  // Preserve the owned physical proxy and exact positions, but replace its
  // render submission with a shared texture/material shell batch.
  o.visible=false;
 }
 function finishShells(){
  for(const [m,b] of shellBins){const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(b.positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.normal,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));g.setIndex(b.index);g.computeBoundingSphere();
   const mesh=new T.Mesh(g,m);mesh.name='Merged district structural shell';mesh.receiveShadow=true;mesh.castShadow=!mobile;root.add(mesh);mergedShells++;
  }
  shellBins.clear();
 }
 function withLot(p,fn){const prev=activeLot;activeLot=p.key;if(!districtLOD.has(p.key))districtLOD.set(p.key,{x:p.x,z:p.z,meshes:[],visible:true});try{return fn()}finally{activeLot=prev}}
 let seed=174021;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 function mat(c,rough=.84,metal=0,glow=0){const k=[c,rough,metal,glow].join(':');if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal,emissive:glow,emissiveIntensity:glow?.26:0}));return materials.get(k);}
 function geom(w,h,d){const k=[w,h,d].join(':');if(!geometries.has(k))geometries.set(k,new T.BoxGeometry(w,h,d));return geometries.get(k);}
 function mesh(g,m,x,y,z,p=root){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=!mobile;p.add(o);return o;}
 function box(w,h,d,m,x,y,z,p=root){return mesh(geom(w,h,d),m,x,y,z,p);}
 // Shared static geometry for facade relief and repeated street/roof props.
 // The open window frame is 24 triangles with a genuine hollow center,
 // rather than layered solid boxes; flat glass consumes just two triangles.
 const unit=new T.BoxGeometry(1,1,1),planeUnit=new T.PlaneGeometry(1,1),dummy=new T.Object3D();
 function windowRingGeometry(outer=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){
  const pos=[],ix=[],inner=outer.map(([x,y])=>[x*.81,y*.83]);
  function quad(a,b,c,d){const n=pos.length/3;for(const q of [a,b,c,d])pos.push(...q);ix.push(n,n+1,n+2,n,n+2,n+3);}
  const pt=(q,z)=>[...q,z];
  for(let i=0;i<outer.length;i++){const j=(i+1)%outer.length;
   quad(pt(outer[i],.5),pt(outer[j],.5),pt(inner[j],.5),pt(inner[i],.5));
   quad(pt(outer[i],-.5),pt(outer[j],-.5),pt(outer[j],.5),pt(outer[i],.5));
   quad(pt(inner[i],.5),pt(inner[j],.5),pt(inner[j],-.5),pt(inner[i],-.5));
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 const frameUnit=windowRingGeometry(),primitiveGeos=new Map();
 const archPts=[[-.5,-.5],[.5,-.5],[.5,0]];
 const segments=mobile?6:10;for(let k=1;k<=segments;k++){const a=Math.PI*k/segments;archPts.push([Math.cos(a)*.5,Math.sin(a)*.5]);}
 const archFrame=windowRingGeometry(archPts),archShape=new T.Shape();
 archShape.moveTo(...archPts[0]);for(const p of archPts.slice(1))archShape.lineTo(...p);archShape.closePath();
 const archPane=new T.ShapeGeometry(archShape),au=archPane.attributes.uv,ap=archPane.attributes.position;
 for(let i=0;i<au.count;i++)au.setXY(i,ap.getX(i)+.5,ap.getY(i)+.5);
 // Solid fabric canopy: an angled face, hem and two tapered sides.
 const awnGeo=new T.BufferGeometry(),av=[],ai=[];
 const aq=(a,b,c,d)=>{let n=av.length/3;for(const p of [a,b,c,d])av.push(...p);ai.push(n,n+1,n+2,n,n+2,n+3);};
 const L=[-.5,.5],back=.5,front=-.30,thin=.08;
 aq([L[0],back,-.5],[L[0],front,.5],[L[1],front,.5],[L[1],back,-.5]);
 aq([L[1],back-thin,-.5],[L[1],front-thin,.5],[L[0],front-thin,.5],[L[0],back-thin,-.5]);
 aq([L[0],front,.5],[L[0],front-thin,.5],[L[1],front-thin,.5],[L[1],front,.5]);
 aq([L[0],back,-.5],[L[0],back-thin,-.5],[L[0],front-thin,.5],[L[0],front,.5]);
 aq([L[1],front,.5],[L[1],front-thin,.5],[L[1],back-thin,-.5],[L[1],back,-.5]);
 awnGeo.setAttribute('position',new T.Float32BufferAttribute(av,3));awnGeo.setIndex(ai);awnGeo.computeVertexNormals();
 function batch(g,m,x,y,z,sx,sy,sz,rotY=0,rotZ=0){
  const block=mobile?130:68,shift=block/2,k=m.uuid+':'+g.uuid+':'+Math.floor((x+shift)/block)+':'+Math.floor((z+shift)/block)+':'+(activeLot??'public');
  if(!batches.has(k))batches.set(k,{g,m,entries:[],lot:activeLot});
  dummy.position.set(x,y,z);dummy.rotation.set(0,rotY,rotZ);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batches.get(k).entries.push(dummy.matrix.clone());
 }
 function panel(w,h,d,m,x,y,z,rot=0,shape='box'){
  if(shape==='plane'||shape==='archplane'){batch(shape==='plane'?planeUnit:archPane,m,x+Math.sin(rot)*d/2,y,z+Math.cos(rot)*d/2,w,h,1,rot);return;}
  batch(shape==='frame'?frameUnit:shape==='archframe'?archFrame:shape==='awning'?awnGeo:unit,m,x,y,z,w,h,d,rot);
 }
 function primitive(shape,m,x,y,z,sx,sy,sz,rotY=0,rotZ=0){
  if(!primitiveGeos.has(shape)){
   const g=shape==='sphere'?new T.SphereGeometry(1,mobile?12:18,mobile?8:12):new T.CylinderGeometry(shape==='taper'?.75:shape==='cone'?.08:1,1,1,mobile?12:20);
   primitiveGeos.set(shape,g);
  }
  batch(primitiveGeos.get(shape),m,x,y,z,sx,sy,sz,rotY,rotZ);
 }
 function solid(x,z,w,h,d,m,{name='building',building=true}={}){
  const o=box(w,h,d,m,x,h/2,z);o.name=name;o.userData.zoneCollider='manhattan';
  colliders.push({x,z,w,d,h,mesh:o,fixed:true,zone:'manhattan',role:name});
  if(building)buildings.push({x,z,w,h,d,name,mesh:o});
  return o;
 }
 function districtSection(s,m,name){
  const art=box(s.w,s.h,s.d,m,s.x,s.baseY+s.h/2,s.z);art.name=name;
  const physical=box(s.w,s.top,s.d,m,s.x,s.top/2,s.z);physical.visible=false;physical.userData.zoneCollider='manhattan';
  colliders.push({x:s.x,z:s.z,w:s.w,h:s.top,d:s.d,mesh:physical,fixed:true,zone:'manhattan',role:name,sectionBase:s.baseY,sectionArt:art});
  return art;
 }
 function rooftopObstacle(x,z,w,d,top,name){const m=solid(x,z,w,top,d,mat(0x748595),{building:false,name});m.visible=false;return m;}
 function ring(r,t,m,x,y,z,p=root){const o=mesh(new T.TorusGeometry(r,t,8,mobile?28:48),m,x,y,z,p);o.rotation.x=-Math.PI/2;return o}
 function cylinder(a,b,h,m,x,y,z,p=root){return mesh(new T.CylinderGeometry(a,b,h,mobile?14:24),m,x,y,z,p)}
 function ball(m,x,y,z,sx,sy,sz,p=root){const o=mesh(new T.SphereGeometry(1,mobile?16:22,mobile?10:15),m,x,y,z,p);o.scale.set(sx,sy,sz);return o}
 const asphalt=mat(0x727b80,.99),sidewalk=mat(0xc3bfb3,.97),roadmark=mat(0xd7b150),white=mat(0xe4e2d8),steel=mat(0x434d54,.76,.18),black=mat(0x3c3742),glass=mat(0x425c78,.48,.12),glassLite=mat(0x759bad,.50,.10),warmLite=mat(0xd1b787,.75,0,0xa48151);
 const animated=[],roofGray=mat(0x807c82),roofStone=mat(0xa99b91),waterGreen=mat(0x627b65,.82),waterRim=mat(0x475a4f,.81),door=mat(0x594a50);
 const architecture=createManhattanArchitecture237(T,{mobile,panel,mat});
 if(architecture.roadTex){asphalt.map=architecture.roadTex;asphalt.needsUpdate=true;}
 const crossAsphalt=asphalt.clone();
 if(asphalt.map){crossAsphalt.map=asphalt.map.clone();crossAsphalt.map.repeat.set(22,1);crossAsphalt.map.needsUpdate=true;}
 if(architecture.sidewalkTex){sidewalk.map=architecture.sidewalkTex.clone();sidewalk.map.repeat.set(3,25);sidewalk.map.needsUpdate=true;sidewalk.needsUpdate=true;}
 const curb=mat(0xb0aba0,.92),tarJoint=mat(0x585b5d,.98),streetMetal=mat(0x505458,.89,.12);
 // Rebuilt connected street grid. Paved block islands are laid between
 // exact street edges rather than long slabs running under intersections.
 const roadGrid=CITY_STREETS264;
 if(asphalt.map){asphalt.map.repeat.set(42,42);asphalt.map.needsUpdate=true;}
 if(sidewalk.map){sidewalk.map.repeat.set(5,7);sidewalk.map.needsUpdate=true;}
 box(210,.14,210,asphalt,0,-.073,0).castShadow=false;
 const walkBlocks=[];
 for(let i=0;i<roadGrid.avenues.length-1;i++)for(let j=0;j<roadGrid.cross.length-1;j++){
  const l=roadGrid.avenues[i],r=roadGrid.avenues[i+1],a=roadGrid.cross[j],b=roadGrid.cross[j+1];
  const x1=l.x+l.w/2,x2=r.x-r.w/2,z1=a.z+a.w/2,z2=b.z-b.w/2,w=x2-x1,d=z2-z1,x=(x1+x2)/2,z=(z1+z2)/2;
  walkBlocks.push({x,z,w,d,x1,x2,z1,z2});panel(w,.085,d,sidewalk,x,-.015,z);
  for(const sign of [-1,1]){
   panel(.19,.10,d,curb,x+sign*(w/2-.095),.013,z);panel(w,.10,.19,curb,x,.013,z+sign*(d/2-.095));
   panel(.36,.012,d-.38,tarJoint,x+sign*(w/2+.18),.008,z);
  }
 }
 for(const a of roadGrid.avenues){
  for(let z=-96;z<=96;z+=5.4){
   if(roadGrid.cross.some(b=>Math.abs(b.z-z)<b.w/2+2.8))continue;
   for(const s of [-1,1])panel(.09,.012,2.4,roadmark,a.x+s*.15,.008,z);
   if(a.w>12)for(const x of [-6.3,6.3])panel(.10,.012,2.5,white,x,.009,z);
  }
 }
 for(const b of roadGrid.cross){
  for(let x=-96;x<65;x+=4.8){
   if(roadGrid.avenues.some(a=>Math.abs(a.x-x)<a.w/2+2.4))continue;
   panel(1.9,.012,.085,roadmark,x,.011,b.z);
  }
  for(const a of roadGrid.avenues){
   for(const side of [-1,1]){
    for(let x=a.x-a.w/2+.3;x<a.x+a.w/2-.15;x+=.72)panel(.37,.014,.90,white,x,.016,b.z+side*(b.w*.5+.63));
    for(let z=b.z-b.w/2+.22;z<b.z+b.w/2-.14;z+=.68)panel(.95,.014,.34,white,a.x+side*(a.w*.5+.59),.016,z);
   }
  }
 }
 // Painted lane/parking shoulder bordering the main avenue.
 for(const x of [-10.25,10.25])for(let z=-97;z<98;z+=5.2)if(!roadGrid.cross.some(c=>Math.abs(c.z-z)<c.w/2+.75))panel(.13,.013,4.2,white,x,.011,z);
 for(const x of [-9.2,9.2])for(const z of [-37,-17,6,30,58]){
  // Existing lamp positions are retained; a stepped pedestal and curved
  // horizontal luminaire reference period Midtown street hardware.
  primitive('taper',streetMetal,x,.16,z+4,.20,.32,.20);primitive('taper',steel,x,1.99,z+4,.094,3.55,.094);
  panel(.075,.075,.72,steel,x,3.80,z+3.68);
  panel(.29,.15,.43,steel,x,3.78,z+3.42);panel(.24,.035,.35,warmLite,x,3.699,z+3.42);
 }
 // Catch basins, iron utility lids, meter posts and patterned sidewalk/curb
 // furniture are placed away from the tested pedestrian/aerial routes.
 for(const side of [-1,1])for(const z of [-51,-32,-11,11,35,51]){
  const x=side*11.36;
  panel(.80,.018,.39,streetMetal,x,.017,z);
  for(let k=-2;k<=2;k++)panel(.065,.021,.34,tarJoint,x+k*.13,.028,z);
  panel(.20,.025,.75,curb,side*12.47,.022,z);
 }
 for(const z of [-43,-23,-3,22,43]){primitive('cylinder',streetMetal,4.0,.017,z,.29,.014,.29);for(let k=-2;k<=2;k++)panel(.06,.016,.44,tarJoint,4.0+k*.08,.027,z);}
 // Period street signal mast, curb furniture and pavement joints at
 // junction corners. The columns stand in the existing amenity strip,
 // not across a walkway or within the flight-ring corridor.
 const signalBlack=mat(0x363e40,.80,.13),signalAmber=mat(0xab8547,.62),signalGreen=mat(0x688e73,.57),signalRed=mat(0xa15442,.55);
 for(const z of [-37,-17,6,30])for(const sg of [-1,1]){
  const x=sg*12.18,zz=z+sg*3.55;
  primitive('taper',steel,x,1.8,zz,.075,3.6,.075);
  panel(.085,.085,1.05,steel,x,3.54,zz-.49);
  panel(.29,.86,.24,signalBlack,x,3.17,zz-.90);
  for(const [k,m] of [signalRed,signalAmber,signalGreen].entries())panel(.19,.19,.05,m,x,3.43-k*.255,zz-1.03);
  panel(.34,.10,.30,signalBlack,x,3.62,zz-.90);
  panel(.58,.28,.08,signalBlack,x,1.58,zz-.18);
  panel(.43,.15,.08,white,x,1.58,zz-.24);
  for(let k=-2;k<=2;k++)panel(.024,.014,.30,curb,x+k*.11,.024,zz+.62);
 }
 for(const sg of [-1,1])for(const z of [-42,-19,3,25,50]){
  const x=sg*14.0;panel(.92,.08,.43,steel,x,.48,z);panel(.92,.38,.08,steel,x,.69,z+.20);
  for(const k of [-.33,.33])panel(.07,.46,.37,steel,x+k,.25,z);
 }
 // Hand-built setback towers and varied masonry slabs. Each building core
 // has a real collider with the same footprint and top height as the render.
 // Building cores retain their exact authored physical envelope; visible
 // brick/limestone/glass is supplied by tiled 3D relief above these solids.
 const palette=[0xae7c67,0xa2998b,0xcbbfa8,0xab7864,0xbc9e7f,0xc4b59d,0x9ca8aa,0x9a8f83,0xc59678].map(c=>mat(c,.94));
 const bands=[mat(0xc8b5a0),mat(0x817c74),mat(0xb5b6ae),mat(0xc3b19b)];
 if(architecture.roofTex){roofGray.map=architecture.roofTex;roofGray.needsUpdate=true;}
 function facade(b,style){
  const {x,z,w,h,d}=b;architecture.facade(b,style);
  panel(w-.2,.035,d-.2,architecture.roofDeck,x,h+.022,z);
  // Low solid-edge cornice and coping, dimensioned to leave the original
  // roof elevation and flight clearance intact. Julie has her own terrace.
  if(b.name!=='Julie Angel apartment')for(const side of [-1,1]){
   panel(w-.10,.16,.18,roofStone,x,h+.07,z+side*(d/2-.10));
   panel(.18,.16,d-.10,roofStone,x+side*(w/2-.10),h+.07,z);
   panel(w+.08,.035,.22,roofGray,x,h+.165,z+side*(d/2-.10));
   panel(.22,.035,d+.08,roofGray,x+side*(w/2-.10),h+.165,z);
  }
  // Roof membrane seams, drainage strips and restrained service details.
  for(let k=-2;k<=2;k++)panel(w*.90,.018,.055,roofStone,x,h+.039,z+k*d*.18);
  if(b.name!=='Julie Angel apartment'){
   const type=style%3,px=x-w*.23,pz=z+d*.22;
   if(type===0){
    panel(w*.29,.10,d*.13,steel,px,h+.075,pz);
    for(let k=-2;k<=2;k++)panel(w*.042,.024,d*.105,roofStone,px+k*w*.052,h+.137,pz);
   }else if(type===1){
    panel(w*.28,.095,d*.15,steel,px,h+.068,pz);
    for(let k=-1;k<=1;k++)panel(w*.074,.024,d*.11,glassLite,px+k*w*.086,h+.128,pz);
   }else{
    panel(w*.27,.030,d*.17,roofStone,px,h+.054,pz);
    for(let k=-2;k<=2;k++)panel(.032,.021,d*.13,steel,px+k*w*.053,h+.080,pz);
   }
  }
 }
 function rooftopTank(x,z,y,r=1.4,h=2.8){
  primitive('taper',waterRim,x,y+.55,z,r,1.1,r);primitive('cylinder',waterGreen,x,y+1.1+h/2,z,r,h,r);
  for(let k=0;k<12;k++){const angle=k*Math.PI/6;panel(.035,h*.86,.05,waterRim,x+Math.cos(angle)*(r+.01),y+1.1+h*.5,z+Math.sin(angle)*(r+.01),-angle);}
  for(let j=0;j<3;j++){const rim=ring(r+.02,.065,waterRim,x,y+1.24+j*(h-.22)/2,z);rim.userData.rooftopDecor=true;}
  primitive('cone',waterRim,x,y+1.1+h+.325,z,r*1.08,.65,r*1.08);
  for(const side of [-1,1])for(const end of [-1,1])panel(.13,1.0,.13,steel,x+side*r*.63,y+.50,z+end*r*.63);
  rooftopObstacle(x,z,2*r,2*r,y+1.1+h+.65,'roof water tank');
  return {x,z,y};
 }
 function fireEscape(b){
  const {x,z,w,h,d}=b;const xx=x-w*.32,zz=z+d/2+.3;
  for(let y=2.8;y<h-.4;y+=2.8){panel(2.2,.09,.68,steel,xx,y,zz);panel(2.2,.07,.07,steel,xx,y+.78,zz+.3);
   for(let k=-1;k<=1;k++)panel(.055,.76,.055,steel,xx+k*.86,y+.4,zz+.3);
  }
  if(h>7)for(let y=.5;y<h-.1;y+=.42)panel(.55,.06,.06,steel,xx+.76,y,zz+.25);
 }
 const cityPlan=cityPlan264(anchors);
 const district=createCityKit264(T,{mobile,mat,panel,primitive,architecture,root,solid,section:districtSection,withLot,registerShell});
 district.build(cityPlan);
 district.counter.streets=roadGrid.avenues.length+roadGrid.cross.length;
 // Rooftop access structures, ventilation, water tanks and service ladders
 // populate the upper setbacks. Their collision remains inside their own
 // building envelope whenever they are solid.
 for(const p of cityPlan){
  const tallest=p.sections.reduce((a,b)=>a.top>b.top?a:b),base=p.sections[0],top=tallest.top;
  if(p.key%5===0 && tallest.w>=3.8&&tallest.d>=5&&top<47) {
   const xx=tallest.x-tallest.w*.30,zz=tallest.z+tallest.d*.25;
   if(Math.abs(xx)>34||Math.abs(zz)>58)rooftopTank(xx,zz,top,.68,1.7);
  }
  if(p.kind==='factory'||p.kind==='loft')fireEscape({x:base.x,z:base.z,w:base.w,h:base.h,d:base.d});
 }
 // A working construction roof at the western district: exposed steel
 // frame and a lattice crane, entirely outside the authored sky-ring route.
 const craneLot=cityPlan.find(p=>p.x===-42&&p.z===-49);
 if(craneLot){
  const b=craneLot.sections[0],x=b.x+2.65,z=b.z+3.6,y=b.top;
  const yellow=mat(0xb28b35,.66,.12),cross=mat(0x53616a,.7,.22);
  const mastTop=y+14.3;
  for(const dx of [-.45,.45])for(const dz of [-.45,.45])panel(.12,14.3,.12,yellow,x+dx,y+7.15,z+dz);
  for(let yy=y+.7;yy<mastTop;yy+=1.45){
   for(const dz of [-.45,.45]){panel(1.06,.10,.10,yellow,x,yy,z+dz);batch(unit,yellow,x,yy+.68,z+dz,1.66,.09,.09,0,.96);}
   for(const dx of [-.45,.45])panel(.10,.10,1.06,yellow,x+dx,yy,z);
  }
  for(const zz of [-.39,.39])for(const yy of [-.34,.34])panel(14,.10,.10,yellow,x+1.0,mastTop+yy,z+zz);
  for(let a=-6;a<8;a+=1.25){panel(.10,.78,.10,cross,x+a,mastTop,z-.39);batch(unit,yellow,x+a+.58,mastTop,z+.39,1.4,.08,.08,0,.55);}
  panel(1.35,.69,1.15,cross,x-5.5,mastTop,z);panel(.9,.89,.9,yellow,x+.32,mastTop+.62,z);
  rooftopObstacle(x,z,1.03,1.03,mastTop+.8,'construction crane mast');
  district.counter.roofStructures++;
 }
 // Julie Angel's apartment. P19–20: traditional tan masonry, apartment
 // window, a green roof tank, and a small terrace with a clear landing area.
 const julieM=mat(0xb8a18a);const julieBuilding=solid(-25,18,14,9.4,14,julieM,{name:'Julie Angel apartment'}),jb=buildings.at(-1);facade(jb,4);
 panel(14.2,.14,14.2,roofStone,-25,9.39,18);
 panel(13.84,.024,13.84,architecture.roofDeck,-25,9.472,18);
 // Stone pavers, contrasting terrace seating court and clear central pad.
 const terraceTile=mat(0xb4a092,.91),terraceGrout=mat(0x8f817b,.94);
 panel(4.2,.026,4.5,terraceTile,-29.2,9.489,20.7);
 for(let x=-31.1;x<-27.3;x+=.67)panel(.026,.012,4.46,terraceGrout,x,9.507,20.7);
 for(let z=18.6;z<22.9;z+=.67)panel(4.15,.012,.026,terraceGrout,-29.2,9.507,z);
 for(const s of [-1,1]){panel(13.4,.024,.32,terraceTile,-25,9.495,18+s*6.42);panel(.32,.024,13.4,terraceTile,-25+s*6.42,9.495,18);}

 // Corner water tank sits outside the designated landing/visit space.
 rooftopTank(-29.5,13.2,9.4,1.35,2.6);
 for(const side of [-1,1]){
  panel(14,.43,.15,mat(0x91817b),-25,9.615,18+side*6.94);panel(.15,.43,14,mat(0x91817b),-25+side*6.94,9.615,18);
  panel(14,.08,.18,roofStone,-25,9.86,18+side*6.94);panel(.18,.08,14,roofStone,-25+side*6.94,9.86,18);
 }
 // Terrace access and rear apartment-style high window with curtain colors.
 const terraceM=mat(0xa08b78);box(3,2.45,2.4,terraceM,-20.2,10.62,13.0);
 box(3.25,.14,2.65,roofStone,-20.2,11.90,13);
 box(1.15,1.93,.09,mat(0x52454e),-20.2,10.45,14.25);
 box(.54,1.13,.10,glassLite,-21.17,10.62,14.24);
 panel(2.15,.29,.055,architecture.sign('ROOF TERRACE','#76544f'),-18.68,11.52,13.0,Math.PI/2);
 panel(3.25,.10,.18,roofStone,-20.2,10.14,14.25);
 const curtain=mat(0x6aa8b0);panel(.11,1.13,.14,curtain,-21.37,10.62,14.29);panel(.11,1.13,.14,curtain,-20.97,10.62,14.29);
 rooftopObstacle(-20.2,13.0,3.25,2.65,11.97,'Julie terrace access');
 const terra=mat(0xaa6b58),foliage=mat(0x62815b),gardenLight=mat(0xd4b88a),awning=mat(0xb26f70);
 // Original apartment rooftop dressing, with a clear landing and walkway.
 for(const x of [-29.9,-28.1,-21.3,-20.0]){
  cylinder(.40,.31,.48,terra,x,9.67,23.45);
  for(let k=0;k<9;k++){const a=k*2.39996,r=.10+.25*(k%3)/2;primitive('sphere',k%3?foliage:mat(0x426047),x+Math.cos(a)*r,10.06+(k%4)*.10,23.45+Math.sin(a)*r,.25,.32,.25);}
  for(let j=0;j<5;j++)primitive('sphere',gardenLight,x+.22*Math.cos(j*2.1),10.23+.05*j,23.45+.2*Math.sin(j*2.1),.085,.075,.085);
  rooftopObstacle(x,23.45,.8,.8,10.55,'terrace planter');
 }
 panel(2.7,.14,.65,roofStone,-25,9.80,23.6);for(const x of [-26,-24])panel(.14,.40,.5,steel,x,9.6,23.6);
 panel(2.7,.42,.12,roofStone,-25,10.04,23.90);
 panel(2.75,.06,.12,steel,-25,10.30,23.93);
 rooftopObstacle(-25,23.65,2.8,.8,10.34,'terrace bench');
 box(1.9,.09,1.25,awning,-20.2,11.62,14.93);
 for(const x of [-21.07,-19.33])panel(.055,.93,.055,steel,x,11.2,15.45);
 // A tucked-away breakfast nook and painted metal roof hatch.
 const cafeTable=mat(0x8d604b);cylinder(.60,.60,.1,cafeTable,-29.4,10.10,20.7);cylinder(.075,.10,.65,steel,-29.4,9.76,20.7);
 for(const z of [19.95,21.5]){panel(.53,.09,.53,roofStone,-29.4,9.85,z);panel(.53,.45,.06,roofStone,-29.4,10.08,z+(z<20?-.25:.25));for(const x of [-29.63,-29.17])for(const zz of [-.23,.23])panel(.05,.45,.05,steel,x,9.64,z+zz);}
 rooftopObstacle(-29.4,20.7,1.3,2.1,10.3,'terrace dining nook');
 fireEscape(jb);
 // Small visit ring and friendly character marker. It has no physical
 // weapon or action mechanics; chapter code owns all interaction.
 const visitRim=mat(0xdfbd62,.47,.05,0x9b7836);
 const julieMarker=ring(1.35,.060,visitRim,-25,9.47,18);
 const julieArt=createJulieAngel214(T,root,{mobile}),julieActor=julieArt.actor;
 julieActor.position.set(-26.8,9.42,19.6);julieActor.rotation.y=.9;
 const baxterInterior=createBaxterInterior214(T,scene,{mobile});
 let animTime=0,cityLife=null;
 function updateScenery(dt,{phase='',flying=false,playerPosition=null,carry=null,traceActive=false}={}){
  dt=Math.max(0,Math.min(.1,Number(dt)||0));animTime+=dt;
  const inInterior=baxterInterior.root.visible;
  if(playerPosition&&!inInterior){
   // Ground and roof silhouettes never disappear; only high-frequency
   // relief/window pieces are culled once the lot is genuinely distant.
   for(const q of districtLOD.values()){
    const distance=Math.hypot(playerPosition.x-q.x,playerPosition.z-q.z);
    const range=mobile?37:57,next=distance<range+(q.visible?7:0);
    if(next!==q.visible){q.visible=next;for(const m of q.meshes)m.visible=next;}
   }
  }
  const carried=carry===null?phase==='baxter'&&julieActor.parent!==root&&!inInterior:!!carry;
  julieArt.poseJulie({dt,carry:carried,talking:phase==='julieTalk'||phase==='julieInterior'||phase==='briefed'||phase==='baxterInterior',playerPosition});
  baxterInterior.update(dt,{traceActive});cityLife?.update(dt,{phase,flying,playerPosition});
  for(const item of animated)item.rotation.y=item.userData.baseYaw+Math.sin(animTime*item.userData.rate)*item.userData.swing;
  if(julieMarker)julieMarker.scale.setScalar(1+.05*Math.sin(animTime*2));
  if(baxterMarker)baxterMarker.scale.setScalar(1+.04*Math.sin(animTime*2+.8));
 }
 // Angular blue-glass Baxter silhouette, with raised teal glass wing and
 // alternating white structural strips, and a clearly open rooftop apron.
 const baxterM=mat(0x607f99,.42,.17),baxterDark=mat(0x31465d,.52,.16),baxterBright=mat(0xbed6de,.33,.15),baxterSteel=mat(0xd1d4cb,.56,.15),baxterIvory=mat(0xe0ded0,.61,.08),baxterBlue=mat(0x466587,.44,.23);
 solid(24,-26,16.4,27.8,16.4,baxterM,{name:'Baxter Building'});const bb=buildings.at(-1);
 // Original mid-century Baxter: a sculpted podium, alternating ivory
 // external columns, inset blue bays and a broad cantilevered service deck.
 // All relief is shallow enough to preserve the mission's clear airspace.
 for(const side of [-1,1])for(const front of [true,false]){
  const rot=front?0:Math.PI/2,cx=front?24:24+side*8.2,cz=front?-26+side*8.2:-26;
  const p=(w,h,d,m,u,y,o)=>panel(w,h,d,m,cx+(front?u:side*o),y,cz+(front?side*o:u),rot);
  // Broad sculptural base: raised stone pylons, recessed blue panels and
  // a pronounced crown slab fit the existing tower envelope/landing.
  p(16.5,3.7,.18,baxterDark,0,1.85,.09);
  for(const u of [-7.65,-4.60,4.60,7.65]){
   p(.66,3.38,.48,baxterIvory,u,1.77,.24);
   p(.89,.18,.53,baxterSteel,u,.18,.26);
   p(.90,.24,.55,baxterSteel,u,3.48,.27);
  }
  p(16.64,.10,.44,baxterIvory,0,.22,.21);
  for(let k=-2;k<=2;k++){p(2.8,2.7,.065,architecture.towerPane,k*3.12,1.91,.21);p(.16,3.6,.30,baxterSteel,k*3.12-1.50,1.9,.32);}
  p(16.78,.37,.52,baxterSteel,0,3.75,.24);
  for(let k=-3;k<=3;k++){
   const u=k*2.29;p(.25,23.2,.58,baxterSteel,u-1.05,15.65,.28);
   for(let y=4.6;y<27.1;y+=2.48){
    p(1.92,1.88,.083,architecture.towerPane,u,y+.73,.13);
    p(1.93,.45,.18,baxterDark,u,y-.45,.20);p(.06,1.7,.11,baxterBright,u,y+.73,.21);
   }
  }
  // Alternating double-level bands articulate the tower into a lower
  // civic base, technical levels and the recognizable rooftop crown.
  for(const y of [8.2,15.65,23.10,27.53]){p(16.72,.25,.51,baxterSteel,0,y,.22);p(16.61,.11,.57,baxterDark,0,y-.18,.26);}
  for(const y of [15.65,27.15]){p(16.55,.56,.46,baxterBlue,0,y-.46,.24);for(let j=-5;j<=5;j++)p(.13,.48,.18,baxterIvory,j*1.41,y-.46,.50);}
  for(const u of [-5.74,5.74]){p(.43,21.67,.42,baxterIvory,u,14.57,.30);p(.13,21.51,.10,baxterBright,u,14.57,.55);}
  for(const u of [-7.93,7.93]){p(.50,27.6,.56,baxterBright,u,13.9,.20);p(.22,26.1,.18,baxterDark,u-(u>0?.27:-.27),14,.41);}
 }
 panel(7.8,.88,.10,architecture.sign('BAXTER BUILDING','#28455c','#eef0dd'),24,4.23,-17.61);
 // Entrance canopy and roof landing-pattern inlay remain cosmetic and
 // outside aerial landing/briefing anchors.
 panel(6.7,.24,2.2,baxterSteel,24,3.55,-16.70);
 for(const x of [21.2,26.8])panel(.17,3.25,.17,baxterSteel,x,1.63,-16.0);
 for(const x of [21.2,26.8])panel(.06,2.40,.19,baxterBright,x,1.40,-17.65);
 panel(16.65,.13,16.65,baxterSteel,24,27.84,-26);panel(9.5,.028,9.5,baxterDark,24,27.92,-26);
 const baxterMarker=ring(2.6,.09,visitRim,24,27.96,-26);
 const roofStamp=mat(0xece5cf,.83);panel(.14,.021,5.75,roofStamp,24+2.87,27.97,-26);panel(.14,.021,5.75,roofStamp,24-2.87,27.97,-26);
 panel(5.75,.021,.14,roofStamp,24,27.97,-26+2.87);panel(5.75,.021,.14,roofStamp,24,27.97,-26-2.87);

 for(const x of [-1,1])for(const z of [-1,1])panel(.45,.06,.45,baxterBright,24+x*3.45,27.97,-26+z*3.45);
 // The stepped lift/control housing sits rear-right of the clear apron.
 box(3.0,2.7,3.0,baxterDark,29.8,29.15,-31.6);
 box(3.25,.22,3.25,baxterSteel,29.8,30.55,-31.6);box(1.15,1.92,.10,baxterBright,29.8,28.84,-30.02);
 for(const s of [-1,1]){panel(.07,1.65,1.85,baxterBlue,29.8+s*1.51,29.43,-31.65);for(const z of [-32.30,-31.50,-30.70])panel(.11,1.66,.08,baxterBright,29.8+s*1.56,29.43,z);}
 for(const z of [-32.74,-30.47])panel(3.17,.16,.13,baxterIvory,29.8,30.42,z);
 rooftopObstacle(29.8,-31.6,3.25,3.25,30.66,'Baxter lift housing');
 panel(2.62,.25,.11,labellingMat(),29.80,30.05,-30.0);
 function labellingMat(){return mat(0x244261,.55,.1);}
 panel(.08,1.68,.035,baxterSteel,29.8,28.82,-29.89);panel(.16,.48,.12,baxterDark,30.55,28.96,-29.88);
 panel(.072,.09,.15,baxterBright,30.55,29.1,-29.84);

 // Open-sided research annex. The science and narrative prompts remain at
 // their original coordinates, unobstructed by the new perimeter props.
 const labWarm=mat(0x96dadd,.56,0,0x507d84),labConsole=mat(0x424c55),labPanel=mat(0xd4d3cb);
 for(const x of [17.2,20.6])panel(.16,2.6,.16,baxterSteel,x,29.22,-32.6);
 panel(3.8,.20,1.9,baxterSteel,18.9,30.57,-32.35);
 panel(3.58,.95,.11,baxterDark,18.9,29.58,-33);
 for(const x of [17.5,18.9,20.3]){panel(1.1,.74,.10,labWarm,x,29.57,-32.92);panel(.92,.06,.11,labPanel,x,29.4,-32.85);}
 panel(3.5,.16,1.16,labConsole,18.9,28.83,-32.33);for(const x of [17.5,20.2])panel(.24,.91,.65,baxterSteel,x,28.30,-32.32);
 for(let i=0;i<9;i++)panel(.11,.045,.11,i%3===0?labWarm:labPanel,17.45+i*.35,28.94,-32.25);
 rooftopObstacle(18.9,-32.5,3.85,1.8,30.67,'Baxter perimeter research annex');
 // Edge panels and apron lighting reinforce the characteristic tower scale.
 for(const side of [-1,1]){
  for(let k=-3;k<=3;k++){panel(.12,.65,.12,baxterSteel,24+k*2.25,28.19,-26+side*8.1);panel(.12,.65,.12,baxterSteel,24+side*8.1,28.19,-26+k*2.25);}
  panel(16.2,.09,.09,baxterSteel,24,28.51,-26+side*8.1);panel(.09,.09,16.2,baxterSteel,24+side*8.1,28.51,-26);
 }
 for(let k=-3;k<=3;k++){panel(.20,.12,.36,labWarm,24+k*1.1,27.98,-18.9);panel(.20,.12,.36,labWarm,24+k*1.1,27.98,-33.1);}
 // Old-style top-mounted numerical four, built as an original sign.
 const mark4=mat(0xe6e0c6,.67);panel(.15,1.1,.11,mark4,29.8,29.85,-30.00);panel(.62,.13,.10,mark4,29.55,29.75,-30.0);
 const sign4=box(.13,.58,.10,mark4,29.33,29.99,-30.0);sign4.rotation.z=-.28;
 // Bold comic-style signature insignia and beacon, above rear housing.
 const signalM=mat(0xeee9d6,.54,.05,0xc0bda9);
 const sign=new T.Group();sign.position.set(29.8,32.0,-31.6);root.add(sign);
 const badge=mesh(new T.CylinderGeometry(1.28,1.28,.12,32),baxterDark,0,0,0,sign);badge.rotation.x=Math.PI/2;
 const rim=mesh(new T.TorusGeometry(1.05,.07,8,40),signalM,0,0,.075,sign);
 box(.17,1.30,.08,signalM,.32,0,.1,sign);box(.92,.15,.08,signalM,-.05,-.08,.1,sign);
 const diagonal=box(.16,.91,.08,signalM,-.44,.27,.1,sign);diagonal.rotation.z=-.45;
 sign.rotation.y=-.45;
 rooftopObstacle(29.8,-31.6,2.65,1.35,33.28,'Baxter rooftop insignia');
 // Riverfront district: wide separate shoreline, public promenade,
 // elevated lattice suspension portals, piers and a ferry-shaped silhouette.
 const riverMat=new T.MeshStandardMaterial({color:0x427997,roughness:.45,metalness:.13});
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d');
  ctx.fillStyle='#749cab';ctx.fillRect(0,0,256,128);
  for(let i=0;i<450;i++){ctx.strokeStyle=i%3?'rgba(209,232,235,.23)':'rgba(27,64,84,.25)';ctx.lineWidth=.4+rnd()*1.4;const x=rnd()*256,y=rnd()*128;ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+7,y-1.5,x+12+rnd()*17,y);ctx.stroke();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(6,28);riverMat.map=t;
 }
 const river=mesh(new T.PlaneGeometry(37,210),riverMat,85.5,.005,0);river.rotation.x=-Math.PI/2;river.castShadow=false;river.receiveShadow=false;
 const quay=mat(0x9a9d92,.95),bridgeSteel=mat(0x4b626d,.64,.22),timber=mat(0x9b8063,.92),cable=mat(0x87949b,.78,.15);
 panel(4.2,.20,210,quay,65,.10,0);
 const openings=[[-51.6,-46.4],[-18.6,-13.4],[26.5,35.5],[59.4,64.6]];
 let from=-103;
 for(const [l,r] of [...openings,[103,103]]){
  const z=(from+l)/2,d=l-from;
  if(d>.1){
   panel(.13,.10,d,bridgeSteel,67.0,.85,z);
   solid(67.0,z,.18,.85,d,bridgeSteel,{building:false,name:'river promenade rail'}).visible=false;
   for(let q=from+.8;q<l;q+=2.5)panel(.14,.65,.14,bridgeSteel,67.0,.52,q);
  }
  from=r;
 }
 for(const z of [-49,-16,62]){
  panel(14,.22,4.7,timber,74.55,.11,z);
  for(let x=68;x<=81;x+=1.1)panel(.08,.024,4.6,tarJoint,x,.235,z);
  for(const side of [-1,1]){panel(14,.11,.10,bridgeSteel,74.55,.88,z+side*2.1);for(let x=68;x<=81;x+=2)panel(.10,.69,.10,bridgeSteel,x,.54,z+side*2.1);}
  // Navigable pier deck is a shallow solid platform; its edge rails are
  // actual barriers for grounded movement, but Johnny can fly above.
  solid(74.55,z,14,.17,4.7,timber,{building:false,name:'river pier deck'}).visible=false;
  panel(.12,.77,4.5,bridgeSteel,81.5,.53,z);solid(81.5,z,.12,.91,4.5,bridgeSteel,{building:false,name:'pier end rail'}).visible=false;
  for(const side of [-1,1])solid(74.55,z+side*2.16,14,.83,.12,bridgeSteel,{building:false,name:'pier rail'}).visible=false;
 }
 // Cross Street 31 continues over the river, supported by two braced
 // portals. The main deck remains a traversable extension of the road.
 panel(37,.16,7.2,asphalt,85.5,.085,31);panel(37,.24,.8,quay,85.5,.12,27.05);panel(37,.24,.8,quay,85.5,.12,34.95);
 for(const x of [73,96]){
  for(const z of [26.7,35.3]){
   panel(.7,13.3,.74,bridgeSteel,x,6.7,z);
   panel(.98,.30,.99,cable,x,13.35,z);
   solid(x,z,.7,13.55,.74,bridgeSteel,{building:false,name:'river bridge tower'}).visible=false;
  }
  panel(.71,.53,9.4,bridgeSteel,x,11.8,31);
  for(const sg of [-1,1]){const a=new T.Vector3(x,12.8,31+sg*4.3),b=new T.Vector3(x,10.60,31),d=b.clone().sub(a),g=new T.Mesh(unit,bridgeSteel);g.position.copy(a).add(b).multiplyScalar(.5);g.scale.set(.16,d.length(),.16);g.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());root.add(g);}
 }
 for(const s of [-1,1]){
  const zz=31+s*4.2;
  for(let x=67;x<104;x+=1.65){
   const next=Math.min(104,x+1.65);
   const Y=a=>2.7+10.3*Math.pow(Math.abs((a-84.5)/11.6),2)* (a>=73&&a<=96?1:.22);
   const y=Y(x),yn=Y(next),length=Math.hypot(next-x,yn-y);
   batch(unit,cable,(x+next)/2,(y+yn)/2,zz,length,.09,.09,0,Math.atan2(yn-y,next-x));
   panel(.045,Math.max(.1,y-.8),.045,cable,x,(y+.8)/2,zz);
   panel(.12,.78,.11,bridgeSteel,x,.53,zz);
  }
  panel(37,.12,.12,bridgeSteel,85.5,.99,zz);
  solid(85.5,zz,37,.99,.12,bridgeSteel,{building:false,name:'bridge edge rail'}).visible=false;
 }
 for(let x=68;x<103;x+=4.8)panel(2.0,.012,.09,roadmark,x,.18,31);
 solid(85.5,31,37,.16,7.2,asphalt,{building:false,name:'bridge deck'}).visible=false;
 panel(.20,.98,8.4,bridgeSteel,103.65,.50,31);
 solid(103.65,31,.20,.98,8.4,bridgeSteel,{building:false,name:'bridge end rail'}).visible=false;
 panel(.06,.55,3.1,architecture.sign('EAST RIVER OVERLOOK','#374f5d','#f2e3c6'),102.8,1.43,31,Math.PI/2);
 // Far skyline outside the new playable boundary, with visible depth and
 // actual crown shapes. No non-colliding remote tower sits inside the map.
 const farRoof=mat(0x7e888c,.91),farBase=mat(0x90a1ae,.92);
 function skylineTower(x,z,w,h,d,style){
  const m=architecture.farMaterials[style%architecture.farMaterials.length];
  panel(w,h*.62,d,m,x,h*.31,z);
  const wx=w*(style%3===0?.68:.89),dz=d*(style%3===0?.69:.83),yy=h*.62,hh=h*.27;
  panel(wx,hh,dz,m,x+Math.sin(style)*w*.07,yy+hh*.5,z);
  panel(wx+.15,.15,dz+.15,farRoof,x,yy+hh,z);
  if(style%3!==1){
   panel(wx*.58,h*.11,dz*.59,m,x,yy+hh+h*.055,z);
   panel(wx*.28,Math.min(3.5,h*.09),dz*.31,farRoof,x,h+1.0,z);
   if(style%4===0)panel(.17,4.1,.17,farRoof,x,h+3.5,z);
  }else{
   panel(wx*.62,h*.08,dz*.50,farRoof,x+w*.05,yy+hh+h*.04,z);
  }
 }
 box(290,.14,290,farBase,0,-.24,0).castShadow=false;
 panel(32,.10,210,quay,120,.04,0);panel(32,.03,7.2,asphalt,120,.105,31);panel(3.0,.16,210,quay,106.5,.11,0);
 for(const side of [-1,1])for(let j=0;j<18;j++){
  const x=(j-8.5)*14.0,z=side*(115+(j%3)*3.5),w=9+rnd()*5,d=9+rnd()*5,h=28+rnd()*47;
  skylineTower(x,z,w,h,d,(j+side+8)%8);
 }
 for(let j=0;j<18;j++)skylineTower(-118-(j%3)*3.5,(j-8.5)*14,8+rnd()*6,23+rnd()*47,10+rnd()*5,j%8);
 // Across the river, a lower city skyline, with a visible gap and depth.
 for(let j=0;j<15;j++)skylineTower(128+(j%3)*3.0,(j-7)*16.0,9+rnd()*7,12+rnd()*30,10+rnd()*6,(j+3)%8);
 // Parked period traffic uses the project's detailed reference-led
 // vehicle assets, not cuboid cars. All are fixed scenery, safely off the
 // main pedestrian/mission path and separate from any town traffic logic.
 const carSites=[[-11.7,46,1,0xb34d4e],[-11.7,13,2,0x9e9eaa],[11.7,-10,0,0xd3ae54],[11.7,-46,3,0x52697b]];
 for(const [x,z,kind,c] of carSites){
  const spec=PERIOD_TRAFFIC[kind],car=buildTrafficVehicle(T,kind,c);car.position.set(x,0,z);car.rotation.y=x<0?0:Math.PI;root.add(car);
  car.userData.zoneCollider='manhattan';colliders.push({x,z,w:spec.width,h:spec.height,d:spec.length,mesh:car,fixed:true,zone:'manhattan',role:'parked period car'});
 }
 // Newspaper kiosks and rows of sidewalk trees make street-level detail
 // visibly different from the open rooftops without creating route blockers.
 const kiosk=mat(0x697f7c),plant=mat(0x5c7959),plantDark=mat(0x476555),trunk=mat(0x7b6155);
 for(const side of [-1,1])for(const z of [-49,-27,-5,18,44]){
  const x=side*16.1;panel(1.15,.16,1.15,roofStone,x,.09,z);
  primitive('taper',trunk,x,1.25,z,.19,2.5,.19);
  for(let k=0;k<(mobile?8:13);k++){
   const a=k*2.39996,rad=.3+.43*((k*7)%11)/11,y=2.56+.63*((k*5)%9)/9;
   const r=.37+.17*((k*3)%7)/7;
   primitive('sphere',k%3===0?plantDark:plant,x+Math.cos(a)*rad,y,z+Math.sin(a)*rad,r,.42+r*.30,r*.91);
  }
  for(const q of [-1,1])primitive('taper',trunk,x+q*.16,2.19,z,.065,.74,.065,0,q*.62);
  panel(.52,.60,.48,kiosk,side*14.6,.30,z+3);
  panel(.59,.13,.53,steel,side*14.6,.66,z+3);
  // Mailbox and drinking hydrant silhouettes, all on the existing raised
  // sidewalk, clear of the tested central pedestrian corridors.
  panel(.59,.48,.44,kiosk,side*15.0,.49,z-2.8);panel(.64,.09,.48,steel,side*15.0,.765,z-2.8);
  for(const dx of [-.19,.19])panel(.075,.27,.085,steel,side*15.0+dx,.14,z-2.8);
  const red=mat(0x9d4c42,.78);primitive('taper',red,side*12.7,.28,z+1.5,.145,.55,.145);
  primitive('cylinder',steel,side*12.7,.57,z+1.5,.15,.080,.15);panel(.37,.14,.14,red,side*12.7,.37,z+1.5);
 }
 // Pocket plazas and planted courtyards give the large new blocks
 // a human-scale foreground, contrasting with the high flight lanes.
 const plazaPaving=mat(0xb5a69a,.90),lawn=mat(0x71816a,.95),border=mat(0xc2baac,.88);
 for(const z of [-90,90])for(const x of [-57,-42,-24,24,42,57]){
  panel(9.0,.055,10.6,plazaPaving,x,.025,z);
  panel(6.6,.045,7.2,lawn,x,.062,z);
  for(const ox of [-3.32,3.32])panel(.16,.18,7.4,border,x+ox,.14,z);
  for(const oz of [-3.62,3.62])panel(6.77,.18,.16,border,x,.14,z+oz);
  for(const ox of [-2.3,2.3])for(const oz of [-2.3,2.3]){
   primitive('taper',trunk,x+ox,1.35,z+oz,.15,2.6,.15);
   for(let k=0;k<5;k++)primitive('sphere',k%2?plant:plantDark,x+ox+.4*Math.sin(k*2.4),2.55+k*.13,z+oz+.4*Math.cos(k*2.4),.65,.75,.62);
  }
  panel(2.5,.10,.52,steel,x,.55,z+4.15);panel(2.5,.41,.09,steel,x,.76,z+4.32);
  for(const s of [-1,1])panel(.10,.54,.10,streetMetal,x+s*.92,.27,z+4.03);
  district.counter.plazas++;
 }
  // Actual immutable instance batches preserve depth/material separation
 // but keep mobile rendering inexpensive, even from rooftop viewpoints.
 for(const b of batches.values()){const inst=new T.InstancedMesh(b.g,b.m,b.entries.length);for(let i=0;i<b.entries.length;i++)inst.setMatrixAt(i,b.entries[i]);inst.receiveShadow=true;inst.castShadow=false;inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();root.add(inst);if(b.lot!==null)districtLOD.get(b.lot)?.meshes.push(inst);}
 finishShells();cityLife=createManhattanLife264(T,root,colliders,{mobile});
 return {...zone,buildings,julieActor,julieMarker,baxterMarker,baxterInterior,
  poseJulie:options=>julieArt.poseJulie(options),julieMetrics:()=>julieArt.metrics(),architectureMetrics:()=>{const a=architecture.stats(),b=district.stats();return {...b,facadeCount:a.facadeCount+b.facadeCount,windows:a.windows+b.windows,shops:a.shops+b.shops,arches:a.arches+b.arches,residentialEntrances:a.residentialEntrances+b.residentialEntrances,reliefCount:a.reliefCount+b.reliefCount,lots:cityPlan.length+2,mergedShells,detailLots:[...districtLOD.values()].filter(q=>q.visible).length}},cityPlan,roadGrid,cityLife,updateScenery};
}
