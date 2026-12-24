// Original playable Manhattan scenery for Annual 17, pp. 19–22.
// Palette, masonry rooftops, water tanks and angular blue Baxter architecture
// are informed by the comic; all geometry and textures here are newly authored.
// This module constructs only virtual scenery, landmarks and static collision.
import {buildTrafficVehicle,PERIOD_TRAFFIC} from './vehicle-models.js?v=223';
import {createJulieAngel214} from './julie-angel214.js?v=249';
import {createManhattanArchitecture237} from './manhattan-architecture237.js?v=237';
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
 const zone={name:'manhattan',root,colliders,anchors,background:0xa7c3d4,fog:{color:0xa7bccd,near:62,far:205},floorBounds:{minX:-66,maxX:66,minZ:-66,maxZ:66}};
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
  const block=mobile?130:68,shift=block/2,k=m.uuid+':'+g.uuid+':'+Math.floor((x+shift)/block)+':'+Math.floor((z+shift)/block);
  if(!batches.has(k))batches.set(k,{g,m,entries:[]});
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
 function rooftopObstacle(x,z,w,d,top,name){const m=solid(x,z,w,top,d,mat(0x748595),{building:false,name});m.visible=false;return m;}
 function ring(r,t,m,x,y,z,p=root){const o=mesh(new T.TorusGeometry(r,t,8,mobile?28:48),m,x,y,z,p);o.rotation.x=-Math.PI/2;return o}
 function cylinder(a,b,h,m,x,y,z,p=root){return mesh(new T.CylinderGeometry(a,b,h,mobile?14:24),m,x,y,z,p)}
 function ball(m,x,y,z,sx,sy,sz,p=root){const o=mesh(new T.SphereGeometry(1,mobile?16:22,mobile?10:15),m,x,y,z,p);o.scale.set(sx,sy,sz);return o}
 const asphalt=mat(0xa7aaab,.98),sidewalk=mat(0xc5c4bd,.97),roadmark=mat(0xd7b150),white=mat(0xe4e2d8),steel=mat(0x434d54,.76,.18),black=mat(0x3c3742),glass=mat(0x425c78,.48,.12),glassLite=mat(0x759bad,.50,.10),warmLite=mat(0xd1b787,.75,0,0xa48151);
 const animated=[],roofGray=mat(0x807c82),roofStone=mat(0xa99b91),waterGreen=mat(0x627b65,.82),waterRim=mat(0x475a4f,.81),door=mat(0x594a50);
 const architecture=createManhattanArchitecture237(T,{mobile,panel,mat});
 if(architecture.roadTex){asphalt.map=architecture.roadTex;asphalt.needsUpdate=true;}
 const crossAsphalt=asphalt.clone();
 if(asphalt.map){crossAsphalt.map=asphalt.map.clone();crossAsphalt.map.repeat.set(22,1);crossAsphalt.map.needsUpdate=true;}
 if(architecture.sidewalkTex){sidewalk.map=architecture.sidewalkTex.clone();sidewalk.map.repeat.set(3,25);sidewalk.map.needsUpdate=true;sidewalk.needsUpdate=true;}
 const curb=mat(0xb0aba0,.92),tarJoint=mat(0x585b5d,.98),streetMetal=mat(0x505458,.89,.12);
 // A continuous but playable street grid, not long flat bands: asphalt,
 // correctly scaled concrete plates, narrow curb stones and marked lanes.
 box(136,.14,136,asphalt,0,-.07,0).castShadow=false;
 for(const x of [-58,-38,-19,19,38,58]){
  box(15,.035,130,sidewalk,x,-.013,0).castShadow=false;
  for(const side of [-1,1])panel(.21,.035,130,curb,x+side*7.37,0,0);
 }
 for(const z of [-58,-37,-17,6,30,58]){
  box(132,.03,5.5,crossAsphalt,0,.012,z).castShadow=false;
  for(let x=-62;x<=62;x+=5)if(Math.abs(x)>12)panel(2.1,.012,.085,roadmark,x,.033,z);
  // Crosswalks flank each intersection, leaving a clear main carriageway.
  for(const off of [-2.35,2.35])for(let k=-10;k<=10;k++)panel(.47,.012,1.20,white,k*1.02,.036,z+off);
  for(const side of [-1,1]){panel(9.0,.012,.16,white,side*5.25,.039,z+side*3.07);}
 }
 for(let z=-62;z<=62;z+=5){
  if([-58,-37,-17,6,30,58].some(c=>Math.abs(c-z)<3))continue;
  panel(.10,.012,2.6,roadmark,-.16,.013,z);panel(.10,.012,2.6,roadmark,.16,.013,z);
  for(const x of [-6.3,6.3])panel(.10,.012,2.25,white,x,.013,z);
  for(const x of [-10.8,10.8])panel(.10,.012,3.9,white,x,.013,z);
 }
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
 const xs=[-54,-39,-25,24,39,54],zs=[-49,-26,-6,18,44];
 for(let i=0;i<xs.length;i++)for(let j=0;j<zs.length;j++){
  const x=xs[i],z=zs[j];
  if((x===-25&&z===18)||(x===24&&z===-26))continue;
  const style=(i*7+j*11)%9,rx=rnd(),rz=rnd(),rh=rnd();
  // Nine different building typologies, not identical randomly stretched
  // cubes. Existing center positions, story rooftops and access remain.
  const widths=[12.4,12.8,9.2,12.2,10.7,12.1,10.0,13.0,11.2],depths=[10.6,13.2,13.8,11.3,12.4,12.0,14.0,13.5,11.7];
  const wide=widths[style]+(rx-.5)*.8,deep=depths[style]+(rz-.5)*1.0;
  const levels=[3,4,5,3,4,4,5,2,4],variations=[2,4,5,2,3,3,5,2,3];
  const floorN=levels[style]+Math.floor(rh*variations[style]);
  const h=3.05+(floorN-1)*2.78+((i===0||i===5)&&[2,6].includes(style)?5.56:0);
  const name=['brownstone','masonry loft','art deco offices','mercantile block','brick apartment','cream limestone','pre-war offices','warehouse','terra-cotta loft'][style];
  solid(x,z,wide,h,deep,palette[style],{name});const b=buildings.at(-1);facade(b,style);
  if((i+j)%3===0)rooftopTank(x-wide*.26,z-deep*.24,h,.92+rnd()*.3,2.0);
  else if(style%3===2){
   const hw=wide*.52,hd=deep*.54,hh=3.1;box(hw,hh,hd,bands[style%4],x,h+hh/2,z-deep*.10);
   panel(hw+.25,.17,hd+.25,roofGray,x,h+hh+.08,z-deep*.10);
   // Penthouse mechanical slots and upper roof trim, contained within its footprint.
   for(let k=-2;k<=2;k++)panel(hw*.09,.55,.045,steel,x+k*hw*.14,h+hh*.55,z-deep*.10+hd*.50+.01);
   panel(hw*.84,.025,hd*.10,roofStone,x,h+hh+.19,z-deep*.10-hd*.31);

   // Ground-based volume models upper setback in actual virtual collision.
   const m=box(hw,h+hh,hd,mat(0x748595),x,(h+hh)/2,z-deep*.10);m.visible=false;m.userData.zoneCollider='manhattan';
   colliders.push({x,z:z-deep*.10,w:hw,h:h+hh,d:hd,mesh:m,fixed:true,zone:'manhattan',role:'setback'});
  }else{
   panel(2.2,.65,1.5,roofStone,x+wide*.27,h+.32,z-deep*.24);
   panel(2.3,.10,1.6,black,x+wide*.27,h+.68,z-deep*.24);
   // Louvers sit flush on the existing obstruction envelope.
   for(let k=-3;k<=3;k++)panel(1.7,.025,.075,roofStone,x+wide*.27,h+.738,z-deep*.24+k*.17);
   for(let k=-2;k<=2;k++)panel(.09,.43,.04,steel,x+wide*.27+k*.28,h+.35,z-deep*.24+.77);

   rooftopObstacle(x+wide*.27,z-deep*.24,2.3,1.6,h+.73,'roof ventilation');
  }
  // Remote outer-block offices form a stronger real skyline with two
  // narrower setback stories. Both sections have their own solid envelope.
  // Keep them outside the central story route and Julie/Baxter roof system.
  if(Math.abs(x)>=38&&[2,6].includes(style)&&((i+j)%3===0||style%3!==2)){
   const tw=wide*.44,td=deep*.40,th=4.9+(style===2?2.6:0),tx=x+wide*.23,tz=z+deep*.25;
   const tierMat=palette[style];box(tw,th,td,tierMat,tx,h+th/2,tz);
   architecture.towerTier({x:tx,z:tz,w:tw,d:td,h:th,baseY:h},style);
   rooftopObstacle(tx,tz,tw,td,h+th,'outer office setback');
   const sw=tw*.52,sd=td*.58,sh=2.35;
   box(sw,sh,sd,bands[style%4],tx,h+th+sh/2,tz);architecture.towerTier({x:tx,z:tz,w:sw,d:sd,h:sh,baseY:h+th},style);
   rooftopObstacle(tx,tz,sw,sd,h+th+sh,'outer office crown');
   panel(sw+.14,.12,sd+.14,roofStone,tx,h+th+sh+.06,tz);
  }
  if(j%2===1)fireEscape(b)
  if((i*4+j)%8===0&&!(Math.abs(x)>=38&&[2,6].includes(style)&&((i+j)%3===0||style%3!==2))){
    const ax=x+wide*.31,az=z+deep*.30,g=new T.Group();g.position.set(ax,h+2.1,az);root.add(g);
    panel(.08,2.1,.08,steel,ax,h+1.05,az);
    box(1.13,.08,.08,steel,0,0,0,g);box(.07,.13,.65,steel,.4,0,0,g);box(.075,.13,.5,steel,-.4,0,0,g);
    g.userData={baseYaw:(i+j)*.6,rate:.48+.06*j,swing:.25};animated.push(g);
  }
 }
 // Julie Angel's apartment. P19–20: traditional tan masonry, apartment
 // window, a green roof tank, and a small terrace with a clear landing area.
 const julieM=mat(0xb8a18a);const julieBuilding=solid(-25,18,14,9.4,14,julieM,{name:'Julie Angel apartment'}),jb=buildings.at(-1);facade(jb,4);
 panel(14.2,.14,14.2,roofStone,-25,9.39,18);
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
  ball(foliage,x,10.15,23.45,.49,.48,.46);
  for(let j=0;j<3;j++)ball(gardenLight,x+.22*Math.cos(j*2.1),10.3+.05*j,23.45+.2*Math.sin(j*2.1),.12,.10,.12);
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
 let animTime=0;
 function updateScenery(dt,{phase='',flying=false,playerPosition=null,carry=null,traceActive=false}={}){
  dt=Math.max(0,Math.min(.1,Number(dt)||0));animTime+=dt;
  const inInterior=baxterInterior.root.visible;
  const carried=carry===null?phase==='baxter'&&julieActor.parent!==root&&!inInterior:!!carry;
  julieArt.poseJulie({dt,carry:carried,talking:phase==='julieTalk'||phase==='julieInterior'||phase==='briefed'||phase==='baxterInterior',playerPosition});
  baxterInterior.update(dt,{traceActive});
  for(const item of animated)item.rotation.y=item.userData.baseYaw+Math.sin(animTime*item.userData.rate)*item.userData.swing;
  if(julieMarker)julieMarker.scale.setScalar(1+.05*Math.sin(animTime*2));
  if(baxterMarker)baxterMarker.scale.setScalar(1+.04*Math.sin(animTime*2+.8));
 }
 // Angular blue-glass Baxter silhouette, with raised teal glass wing and
 // alternating white structural strips, and a clearly open rooftop apron.
 const baxterM=mat(0x628da4,.44,.15),baxterDark=mat(0x344e70,.58,.17),baxterBright=mat(0xa6cad1,.32,.13),baxterSteel=mat(0xb2bec4,.52,.16);
 solid(24,-26,16.4,27.8,16.4,baxterM,{name:'Baxter Building'});const bb=buildings.at(-1);
 for(const side of [-1,1]){
  for(let y=1.35;y<27.5;y+=1.35){
   // Recessed alternating tinted panes with distinct structural mullions
   // break the former flat glass-box silhouette.
   for(let k=-3;k<=3;k++){
    const tint=(k+Math.round(y/1.35))%5===0?baxterBright:architecture.towerPane;
    panel(2.12,.94,.15,tint,24+k*2.3,y,-26+side*8.265);
    panel(2.12,.94,.15,tint,24+side*8.265,y,-26+k*2.3,Math.PI/2);
    panel(2.10,.10,.17,baxterM,24+k*2.3,y+.39,-26+side*8.28);
    panel(2.10,.10,.17,baxterM,24+side*8.28,y+.39,-26+k*2.3,Math.PI/2);
   }
   panel(16.55,.11,.18,baxterSteel,24,y-.56,-26+side*8.27);
   panel(16.55,.11,.18,baxterSteel,24+side*8.27,y-.56,-26,Math.PI/2);
  }
  for(let k=-3;k<=3;k++){panel(.10,26.8,.14,baxterBright,24+k*2.30,13.85,-26+side*8.29);panel(.10,26.8,.14,baxterSteel,24+side*8.29,13.85,-26+k*2.30,Math.PI/2);}
 }
 // Layered white structural corner columns, balcony fascia, distinct lobby
 // plinth and setbacks, inspired by the angular blue Baxter illustrations.
 for(const a of [-1,1])for(const b of [-1,1]){
  panel(.46,27.7,.46,baxterSteel,24+a*8.27,13.86,-26+b*8.27);
  panel(.65,1.55,.65,baxterBright,24+a*8.31,27.1,-26+b*8.31);
 }
 for(const side of [-1,1]){
  panel(16.78,.34,.32,baxterSteel,24,3.55,-26+side*8.30);
  panel(16.78,.34,.32,baxterSteel,24+side*8.30,3.55,-26,Math.PI/2);
  for(let k=-3;k<=3;k++){
   panel(2.02,2.72,.16,k%2?baxterDark:baxterBright,24+k*2.30,1.68,-26+side*8.35);
   panel(2.02,2.72,.16,baxterDark,24+side*8.35,1.68,-26+k*2.30,Math.PI/2);
  }
  panel(15.8,.38,.45,baxterSteel,24,20.55,-26+side*8.27);
  panel(15.8,.38,.45,baxterSteel,24+side*8.27,20.55,-26,Math.PI/2);
 }
 // Distinct tower silhouette: ivory vertical fins and tiered blue spandrels.
 for(const side of [-1,1]){
  for(const k of [-2,0,2]){
   panel(.24,17.6,.34,baxterSteel,24+k*2.3,12.85,-26+side*8.30);
   panel(.24,17.6,.34,baxterSteel,24+side*8.30,12.85,-26+k*2.3,Math.PI/2);
  }
  for(const y of [7.7,14.7,24.8]){
   panel(16.66,.24,.37,baxterDark,24,y,-26+side*8.30);panel(16.66,.24,.37,baxterDark,24+side*8.30,y,-26,Math.PI/2);
  }
 }
 panel(7.8,.88,.10,architecture.sign('BAXTER BUILDING'),24,4.23,-17.61);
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
 // Deep urban backdrop: layered blocks of offices, apartment buildings
 // and characteristic setback towers rather than untextured pink cutouts.
 // Beyond the original physical city boundary, all skyline pieces remain
 // visual-only. Shared faded facade materials are reused across all faces.
 const skylineBase=mat(0x899596,.89),distantRoof=mat(0x758285,.91);
 function skylineTower(x,z,w,h,d,style,detail=true){
  const material=architecture.farMaterials[style%architecture.farMaterials.length];
  panel(w,h,d,material,x,h/2,z);
  if(detail){
   panel(w+.10,.18,d+.10,distantRoof,x,h-.07,z);
   if(style%3===0){
    const hh=h*.18;panel(w*.70,hh,d*.71,material,x,h+hh/2,z);
    panel(w*.48,hh*.65,d*.49,material,x,h+hh+hh*.325,z);
    panel(w*.52,.20,d*.53,distantRoof,x,h+hh*1.65+.02,z);
   }else if(style%4===1){
    panel(w*.53,4.2,d*.56,material,x,h+2.1,z);panel(w*.26,3.6,d*.28,material,x,h+6.0,z);
    panel(.19,3.9,.19,distantRoof,x,h+9.5,z);
   }else if(style%4===2){
    panel(w*.87,1.25,d*.83,distantRoof,x,h+.60,z);
    panel(w*.55,2.65,d*.50,material,x-w*.11,h+2.45,z+d*.08);
    for(const sx of [-1,1])panel(.12,2.9,.12,distantRoof,x+sx*w*.19,h+2.7,z+d*.08);
   }else{
    panel(w*.51,1.45,d*.40,material,x+w*.10,h+.72,z-d*.15);
    panel(w*.31,2.5,d*.28,material,x-w*.23,h+1.25,z+d*.20);
    panel(w*.36,.2,d*.32,distantRoof,x-w*.23,h+2.60,z+d*.20);
   }
  }
 }
 // Low distant street base prevents the former city floating in empty fog.
 box(218,.14,218,skylineBase,0,-.24,0).castShadow=false;
 for(let side of [-1,1])for(let i=0;i<15;i++){
  const x=side*(79+(i%3)*2.4),z=(i-7)*11.5+3*Math.sin(i*2.4),w=7+rnd()*6,d=7+rnd()*4,h=16+rnd()*34;
  skylineTower(x,z,w,h,d,i%7,true);
 }
 for(let side of [-1,1])for(let i=0;i<12;i++){
  const x=(i-5.5)*14.3+2*Math.sin(i),z=side*(80+3*(i%3)),w=9+rnd()*7,d=8+rnd()*4,h=14+rnd()*32;
  skylineTower(x,z,w,h,d,(i+3)%7,true);
 }
 // Second row of remote tall blocks gives the horizon actual parallax.
 // A few landmark towers use original stepped/crown profiles, not any
 // identifiable copyrighted Spider-Man assets or map data.
 for(let side of [-1,1])for(let i=0;i<13;i++){
  const x=(i-6)*17.0,z=side*(104+(i%4)*4.0),w=9+rnd()*7,d=10+rnd()*5,h=24+rnd()*39;
  skylineTower(x,z,w,h,d,(i+1)%7, true);
 }
 for(let side of [-1,1])for(let i=0;i<9;i++){
  const x=side*(105+(i%2)*5),z=(i-4)*21,w=10+rnd()*7,d=11+rnd()*5,h=20+rnd()*42;
  skylineTower(x,z,w,h,d,(i+5)%7,true);
 }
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
  // Actual immutable instance batches preserve depth/material separation
 // but keep mobile rendering inexpensive, even from rooftop viewpoints.
 for(const b of batches.values()){const inst=new T.InstancedMesh(b.g,b.m,b.entries.length);for(let i=0;i<b.entries.length;i++)inst.setMatrixAt(i,b.entries[i]);inst.receiveShadow=true;inst.castShadow=false;inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();root.add(inst);}
 return {...zone,buildings,julieActor,julieMarker,baxterMarker,baxterInterior,
  poseJulie:options=>julieArt.poseJulie(options),julieMetrics:()=>julieArt.metrics(),architectureMetrics:()=>architecture.stats(),updateScenery};
}
