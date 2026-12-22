// Reference-led vehicle geometry for the 1980s King’s Crossing / Annual 17 world.
// Local coordinates: +Z is nose, +X is driver's left as seen from the rear, +Y up.
// Realistic wheel openings, rounded exterior surfaces and discrete trim/glazing.
// Uses an explicit Three.js namespace to work in both the r160 story and r170 game.
const GLOSS={roughness:.37,metalness:.23};
export const PERIOD_TRAFFIC=[
 {name:"City hatch",length:3.78,width:1.72,height:1.46,wheelbase:2.42,wheel:.33,shape:"hatch"},
 {name:"Executive sedan",length:4.78,width:1.84,height:1.43,wheelbase:2.86,wheel:.35,shape:"sedan"},
 {name:"Muscle coupe",length:4.91,width:1.94,height:1.31,wheelbase:2.89,wheel:.38,shape:"coupe"},
 {name:"Family SUV",length:4.68,width:1.99,height:1.78,wheelbase:2.83,wheel:.40,shape:"suv"},
 {name:"Work pickup",length:5.28,width:1.98,height:1.78,wheelbase:3.25,wheel:.42,shape:"pickup"},
 {name:"Cargo van",length:5.12,width:2.00,height:2.13,wheelbase:3.20,wheel:.40,shape:"van"}
];
function kit(T,color){
 const mat=(color,opts={})=>new T.MeshStandardMaterial({color,...opts});
 return {paint:mat(color,GLOSS),accent:mat(color,{roughness:.46,metalness:.15}),
  glass:mat(0x3b5966,{roughness:.2,metalness:.13}),glassTint:mat(0x547782,{roughness:.25,metalness:.16}),
  chrome:mat(0xb9c4c6,{roughness:.28,metalness:.62}),wheel:mat(0xa8afb1,{roughness:.40,metalness:.42}),
  rubber:mat(0x1e2023,{roughness:.94}),tread:mat(0x303234,{roughness:.95}),
  black:mat(0x25292a,{roughness:.84}),interior:mat(0x413b34,{roughness:.88}),darkMetal:mat(0x565654,{roughness:.72,metalness:.36}),
  lamp:mat(0xf7e6bf,{roughness:.27,emissive:0xb68a34,emissiveIntensity:.22}),
  red:mat(0xb83c31,{roughness:.42,emissive:0x5b1417,emissiveIntensity:.20}),
  amber:mat(0xf5a13a,{roughness:.45,emissive:0x925014,emissiveIntensity:.15}),
  plate:mat(0xdfd6b6,{roughness:.75})};
}
// Geometry batches shrink each vehicle's per-frame drawcalls. Wheel and front-impact
// groups remain distinct; all painted surfaces retain the same paint material identity.
function batch(T,group){
 const meshes=group.children.filter(o=>o.isMesh && o.geometry && !Array.isArray(o.material));
 const byMat=new Map();
 for(const o of meshes){let list=byMat.get(o.material);if(!list)byMat.set(o.material,list=[]);list.push(o);}
 for(const [m,list] of byMat){
  if(list.length===1)continue;
  let pos=[],norm=[];
  for(const o of list){
   o.updateMatrix();let geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
   geo.applyMatrix4(o.matrix);if(!geo.attributes.normal)geo.computeVertexNormals();
   const a=geo.attributes.position.array,n=geo.attributes.normal.array;
   for(let i=0;i<a.length;i++){pos.push(a[i]);norm.push(n[i]);}
   group.remove(o);geo.dispose();o.geometry.dispose();
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  geo.computeBoundingSphere();const o=new T.Mesh(geo,m);o.castShadow=true;o.receiveShadow=true;group.add(o);
 }
}
function factory(T,root,M){
 const mesh=(geo,mat,x=0,y=0,z=0,parent=root)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
 const box=(w,h,d,x,y,z,m=M.paint,parent=root)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,parent);
 function rounded(w,h,d,r,x,y,z,m=M.paint,parent=root){
  r=Math.min(r,w*.48,h*.48,d*.48);
  const q=new T.Shape();q.moveTo(-w/2+r,-h/2);q.lineTo(w/2-r,-h/2);q.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);q.lineTo(w/2,h/2-r);q.quadraticCurveTo(w/2,h/2,w/2-r,h/2);q.lineTo(-w/2+r,h/2);q.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);q.lineTo(-w/2,-h/2+r);q.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);q.closePath();
  // cross-section is rounded, extrusion fits inside model envelope
  const geo=new T.ExtrudeGeometry(q,{depth:d,bevelEnabled:false,curveSegments:3,steps:1});geo.translate(0,0,-d/2);return mesh(geo,m,x,y,z,parent);
 }
 function cylinder(r0,r1,len,x,y,z,m=M.wheel,axis='y',parent=root,segments=20){let o=mesh(new T.CylinderGeometry(r0,r1,len,segments),m,x,y,z,parent);if(axis==='x')o.rotation.z=Math.PI/2;else if(axis==='z')o.rotation.x=Math.PI/2;return o;}
 function lens(r,x,y,z,mat=M.lamp,parent=root){return cylinder(r,r,.075,x,y,z,mat,'z',parent,20);}
 function poly(vertices,m,parent=root){
  const pos=[],idx=[];for(const v of vertices)pos.push(...v);for(let j=1;j<vertices.length-1;j++)idx.push(0,j,j+1);
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m,0,0,0,parent);
 }
 function bar(a,b,r,m=M.chrome,parent=root){
  const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);const v=av.clone().add(bv).multiplyScalar(.5);
  const o=cylinder(r,r,d.length(),v.x,v.y,v.z,m,'y',parent,8);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;
 }
 function tube(points,r,m=M.chrome,parent=root){
  for(let i=1;i<points.length;i++)bar(points[i-1],points[i],r,m,parent);
 }
 function loft(rings,m,parent=root){
  const vs=[],idx=[],n=rings[0].length,ascending=rings.at(-1)[0][2]>rings[0][0][2];
  for(const ring of rings)for(const v of ring)vs.push(...v);
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=i*n+j,b=i*n+(j+1)%n,c=(i+1)*n+j,d=(i+1)*n+(j+1)%n;idx.push(a,b,c,b,d,c);}
  // fan caps avoid interior gaps while preserving the curved outer normals
  for(let j=1;j<n-1;j++){idx.push(0,j+1,j);const a=(rings.length-1)*n;idx.push(a,a+j,a+j+1);}
  if(ascending)for(let i=0;i<idx.length;i+=3)[idx[i+1],idx[i+2]]=[idx[i+2],idx[i+1]];
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(idx);geo.computeVertexNormals();return mesh(geo,m,0,0,0,parent);
 }
 // tire turns around X because its parent group turns in the game’s wheel animation.
 function wheel(side,z,r,x,classic=false,thick=.21){
  const g=new T.Group();g.position.set(side*x,r,z);root.add(g);
  // central tread cylinder plus two rounded sidewall beads; no open hole through axle.
  cylinder(r*.96,r*.96,thick*.67,0,0,0,M.tread,'x',g,24);
  for(const s of [-1,1]){const o=mesh(new T.TorusGeometry(r*.77,r*.195,8,24),M.rubber,s*thick*.27,0,0,g);o.rotation.y=Math.PI/2;}
  cylinder(r*.63,r*.63,thick*.90,0,0,0,M.black,'x',g,24);
  const face=side*thick*.51,hubColor=classic?M.chrome:M.wheel;
  const lip=mesh(new T.TorusGeometry(r*.56,r*.038,6,24),hubColor,face,0,0,g);lip.rotation.y=Math.PI/2;
  cylinder(r*.45,r*.45,.012,face-side*.018,0,0,M.darkMetal,'x',g,20);
  const spokes=classic?10:5;
  for(let i=0;i<spokes;i++){let a=i*2*Math.PI/spokes,ra=r*.33;
   const sp=box(.026,r*.43,classic?.024:r*.085,face,Math.cos(a)*ra,Math.sin(a)*ra,hubColor,g);sp.rotation.x=a;
  }
  cylinder(r*.17,r*.17,.037,face,0,0,hubColor,'x',g,16);
  if(!classic)for(let j=0;j<4;j++){let a=j*Math.PI/2;cylinder(r*.037,r*.037,.012,face+side*.018,r*.12*Math.cos(a),r*.12*Math.sin(a),M.darkMetal,'x',g,8);}
  batch(T,g);return g;
 }
 return {mesh,box,rounded,cylinder,lens,poly,bar,tube,loft,wheel};
}
function lerp(a,b,t){return a+(b-a)*t;}
function interpolate(controls,z){
 for(let i=0;i<controls.length-1;i++){
  const [za,...a]=controls[i],[zb,...b]=controls[i+1];if(z<=zb){const t=Math.max(0,Math.min(1,(z-za)/(zb-za)));return a.map((v,k)=>lerp(v,b[k],t));}
 }return controls.at(-1).slice(1);
}
const SILHOUETTES={
 hatch:{rear:.05,front:.39,roofRear:.11,roofFront:.23,belt: .73,roofW:.38,hood:.70,trunk:.71,doors:2,head:'rect'},
 sedan:{rear:-.27,front:.23,roofRear:-.15,roofFront:.10,belt:.78,roofW:.36,hood:.70,trunk:.73,doors:4,head:'dual'},
 coupe:{rear:-.31,front:.08,roofRear:-.17,roofFront:.015,belt:.74,roofW:.35,hood:.67,trunk:.70,doors:2,head:'round'},
 suv:{rear:-.43,front:.28,roofRear:-.39,roofFront:.18,belt:.93,roofW:.40,hood:.94,trunk:.94,doors:4,head:'dual'},
 pickup:{rear:-.10,front:.29,roofRear:-.09,roofFront:.20,belt:.91,roofW:.38,hood:.91,trunk:.82,doors:2,head:'round'},
 van:{rear:-.43,front:.43,roofRear:-.43,roofFront:.27,belt:1.03,roofW:.43,hood:1.00,trunk:1.04,doors:4,head:'rect'}
};
// Hatch proportions intentionally corrected here: hatchback roof extends over rear axle.
SILHOUETTES.hatch.rear=-.43;SILHOUETTES.hatch.front=.31;SILHOUETTES.hatch.roofRear=-.38;SILHOUETTES.hatch.roofFront=.14;
export function buildTrafficVehicle(T,specOrIndex=0,color=0x60778b){
 const spec=typeof specOrIndex==='number'?PERIOD_TRAFFIC[((specOrIndex%6)+6)%6]:specOrIndex;
 const g=new T.Group(),M=kit(T,color),A=factory(T,g,M);
 const {box,rounded,cylinder,lens,poly,tube,loft,wheel}=A,L=spec.length,W=spec.width,H=spec.height,F=L/2,R=-F,r=spec.wheel,ax=spec.wheelbase/2;
 const style=SILHOUETTES[spec.shape]||SILHOUETTES.sedan,top=style.belt,base=.18+r*.24;
 // Continuous shell with inset wheel wells. Section perimeter is clockwise when viewed
 // from the front, so indexed loft normals face outward.
 const sections=[[R+.03,W*.39,style.trunk-.10],[R+.12,W*.46,style.trunk-.025],[R+.28,W*.49,style.trunk],
  [-ax,W*.50,Math.max(style.trunk,top)],[-ax*.7,W*.49,top],[0,W*.49,top],[ax*.65,W*.50,top],[ax,W*.50,Math.max(style.hood,top)],[F-.29,W*.46,style.hood],[F-.10,W*.435,style.hood-.055],[F-.025,W*.40,style.hood-.12]];
 sections.sort((a,b)=>a[0]-b[0]);
 const zs=new Set(sections.map(v=>v[0]));for(const center of [-ax,ax])for(let k=-9;k<=9;k++)zs.add(center+k*r*1.18/9);
 const rings=[...zs].filter(z=>z>=R+.025&&z<=F-.025).sort((a,b)=>a-b).map(z=>{
  const [half,yt]=interpolate(sections,z);let dx=Math.min(Math.abs(z-ax),Math.abs(z+ax)),rise=dx<r*1.18?Math.sqrt((r*1.18)**2-dx**2)+r*.98:base;
  const low=Math.min(yt-.055,Math.max(base,rise)),b=Math.min(low+.035,yt-.04);
  return [[-half*.68,base,z],[-half*.87,b,z],[-half*.98,low,z],[-half,Math.min(yt-.028,low+.12),z],[-half*.98,yt-.06,z],[-half*.87,yt-.015,z],[-half*.64,yt,z],[0,yt+.018,z],[half*.64,yt,z],[half*.87,yt-.015,z],[half*.98,yt-.06,z],[half,Math.min(yt-.028,low+.12),z],[half*.98,low,z],[half*.87,b,z],[half*.68,base,z],[0,base-.035,z]]
 });
 loft(rings,M.paint);
 const wheels=[];for(const s of [-1,1])for(const z of [-ax,ax]){
  wheels.push(wheel(s,z,r,W*.442,spec.shape==='coupe'||spec.shape==='pickup',W*.155));
  let pts=[];for(let i=0;i<=15;i++){let a=i*Math.PI/15;pts.push([s*W*.495,r+Math.sin(a)*r*1.17,z+Math.cos(a)*r*1.17]);}
  tube(pts,.019,M.paint);
 }
 // Body belt and rocker only between wheels, as on real pressed-steel side panels.
 for(const s of [-1,1]){
  box(.035,.065,Math.max(.55,2*ax-2*r*1.21),s*W*.49,base+.07,0,M.black);
  box(.025,.035,L*.82,s*W*.492,top-.12,0,M.chrome);
 }
 const cabRear=L*style.rear,cabFront=L*style.front,rearRoof=L*style.roofRear,frontRoof=L*style.roofFront;
 const beltW=W*.438,roofW=W*style.roofW,roofY=H-.035;
 // Trapezoidal cabin: actual separate windshield, rear window, side windows,
 // chrome rain gutter and structural pillars. No transparent slab or hidden box.
 function p(s,y,z,w){return [s*w,y,z];}
 const B=[p(-1,top,cabRear,beltW),p(1,top,cabRear,beltW),p(1,top,cabFront,beltW),p(-1,top,cabFront,beltW)];
 const C=[p(-1,roofY-.07,rearRoof,roofW),p(1,roofY-.07,rearRoof,roofW),p(1,roofY-.07,frontRoof,roofW),p(-1,roofY-.07,frontRoof,roofW)];
 // Opaque inside volume (dark seats and dash visible across open model edges)
 const roofRings=[];for(let i=0;i<=8;i++){let t=i/8,z=lerp(rearRoof,frontRoof,t),rh=roofY+Math.sin(Math.PI*t)*.018,hw=roofW*(.96+.04*Math.sin(Math.PI*t));roofRings.push([[-hw,rh-.07,z],[-hw*.94,rh-.025,z],[-hw*.66,rh,z],[0,rh+.012,z],[hw*.66,rh,z],[hw*.94,rh-.025,z],[hw,rh-.07,z],[0,rh-.075,z]]);}
 loft(roofRings,M.paint);
 const glassMat=M.glass;glassMat.side=T.DoubleSide;M.glassTint.side=T.DoubleSide;
 // Front/rear facets, each edged by actual pillars; tinted gleam follows the pane.
 poly([B[3],B[2],C[2],C[3]],glassMat);poly([B[1],B[0],C[0],C[1]],glassMat);
 for(let j=0;j<4;j++)tube([B[j],C[j]],.035,M.paint);
 for(let j=0;j<4;j++){tube([B[j],B[(j+1)%4]],.015,M.chrome);tube([C[j],C[(j+1)%4]],.018,M.chrome);}
 for(const s of [-1,1]){
  let bi=s===-1?0:1,bj=s===-1?3:2,botA=B[bi],botB=B[bj],topA=C[bi],topB=C[bj],mix=(a,b,t)=>a.map((v,j)=>lerp(v,b[j],t));
  let doors=style.doors>2?2:1;
  const div=spec.shape==='van'?[0,.36,.68,1]:doors===2?[0,.48,1]:[0,1];
  for(let i=0;i<div.length-1;i++){
   const a=div[i]+.022,b=div[i+1]-.022,face=spec.shape==='van'&&i>0?M.paint:glassMat;
   poly([mix(botA,botB,a),mix(botA,botB,b),mix(topA,topB,b),mix(topA,topB,a)],face);
   if(i>0)tube([mix(botA,botB,div[i]),mix(topA,topB,div[i])],.028,M.paint);
  }
  for(let i=0;i<doors;i++){
   let z=lerp(cabRear,cabFront,(i+.5)/doors),f0=lerp(cabRear,cabFront,i/doors),f1=lerp(cabRear,cabFront,(i+1)/doors);
   tube([[s*W*.499,top-.025,f0],[s*W*.499,base+.16,f0+.025],[s*W*.499,base+.16,f1-.025],[s*W*.499,top-.025,f1]],.008,M.black);
   rounded(.038,.042,.15,.014,s*W*.51,top-.11,z+.10,M.chrome);
  }
  A.bar([s*W*.44,top-.015,cabFront-.16],[s*W*.53,top+.10,cabFront-.13],.019,M.black);
  rounded(.10,.09,.20,.035,s*W*.55,top+.13,cabFront-.13,M.black);
  rounded(.015,.07,.15,.025,s*W*.602,top+.13,cabFront-.13,M.chrome);
 }
 if(spec.shape==='pickup'){
  const length=Math.abs(R-cabRear)-.15,z=R+.07+length/2;
  // Open bed, ribs and squared tailgate in the 1960s–80s farm-truck tradition.
  rounded(W*.81,.055,length,.018,0,top+.023,z,M.black);
  for(let k=-3;k<=3;k++)box(.015,.022,length*.91,k*W*.106,top+.058,z,M.darkMetal);
  for(const s of [-1,1])rounded(.12,.28,length,.04,s*W*.44,top+.15,z,M.paint);
  rounded(W*.90,.28,.12,.035,0,top+.15,R+.1,M.paint);
 }
 if(spec.shape==='suv'||spec.shape==='van'){
  for(const s of [-1,1])tube([[s*W*.29,roofY+.025,rearRoof+.16],[s*W*.29,roofY+.08,rearRoof+.22],[s*W*.29,roofY+.08,frontRoof-.22],[s*W*.29,roofY+.025,frontRoof-.16]],.024,M.black);
 }
 // Preserve existing animated front clip/crumple pointer. Complete grille and lamps
 // live in its local coordinates rather than floating apart from a tiny deform box.
 const crumple=new T.Group();g.add(crumple);crumple.position.z=F-.09;
 const noseW=W*.84,hood=style.hood;rounded(noseW,.27,.15,.045,0,hood-.18,.005,M.paint,crumple);
 rounded(noseW*.55,.135,.028,.035,0,hood-.18,.090,M.black,crumple);
 for(let k=-4;k<=4;k++)box(noseW*.045,.10,.023,k*noseW*.055,hood-.18,.11,M.chrome,crumple);
 for(const s of [-1,1]){
  if(style.head==='round'){for(let i=0;i<2;i++){const x=s*W*(.30+i*.09);lens(.073,x,hood-.15,.10,M.chrome,crumple);lens(.058,x,hood-.15,.14,M.lamp,crumple);}}
  else{for(let i=0;i<(style.head==='dual'?2:1);i++)rounded(style.head==='dual'?W*.092:W*.21,.115,.055,.018,s*(W*.28+i*W*.10),hood-.14,.1,M.lamp,crumple);}
  rounded(W*.09,.065,.055,.018,s*W*.40,hood-.26,.06,M.amber,crumple);
  rounded(W*.23,.12,.035,.025,s*W*.29,style.trunk-.15,R-.01,M.red);
  rounded(W*.079,.075,.039,.012,s*W*.31,style.trunk-.15,R-.035,M.amber);
 }
 rounded(W*.88,.095,.14,.04,0,base+.13,.075,M.chrome,crumple);
 rounded(W*.87,.095,.11,.035,0,base+.13,R-.01,M.chrome);
 rounded(W*.23,.11,.03,.012,0,base+.29,.16,M.plate,crumple);rounded(W*.23,.11,.027,.012,0,base+.27,R-.028,M.plate);
 // Wipers etched above the belt and sun-glint strips on windshield.
 for(const s of [-1,1])A.bar([s*W*.09,top+.035,cabFront+.012],[s*W*.30,top+.095,cabFront-.042],.009,M.black);
 batch(T,crumple);batch(T,g);
 g.userData={...g.userData,vehicleType:spec.name,paint:M.paint,crumple,wheels,length:L,width:W};
 return g;
}
// Sharon's very small yellow vintage British roadster, pages 2, 3 and 11.
// Open cabin, vertical chrome radiator, curved separate wings, round lamps,
// side-hung hood shape, running boards, black leather seats and wire wheels.
export function buildSharonRoadster(T,color=0xf0cd52,{hoodOpen=true,showPlate=true}={}){
 const g=new T.Group(),M=kit(T,color),A=factory(T,g,M),{box,rounded,cylinder,lens,poly,tube,loft,wheel}=A;
 const L=4.30,W=2.30,r=.47,ax=1.39,wheels=[];
 // Central chassis tapered independently from the wings, with lowered cockpit cutout.
 const bodyShape=[[-1.99,.46,.74],[-1.83,.55,.82],[-1.56,.58,.85],[-.90,.61,.79],[-.38,.56,.74],[.27,.59,.72],[.72,.72,.66],[1.24,.75,.61],[1.72,.72,.53],[1.98,.62,.44]];
 const rings=bodyShape.map(([z,half,high])=>[[-half*.83,.36,z],[-half,.55,z],[-half*.95,high+.24,z],[-half*.78,high+.32,z],[0,high+.35,z],[half*.78,high+.32,z],[half*.95,high+.24,z],[half,.55,z],[half*.83,.36,z],[0,.33,z]]);
 loft(rings,M.paint);
 // Sculpted separate fenders wrap over the whole arc, sharing the same side-stepped silhouette.
 function wing(s,z,rear){
  const rings=[];for(let i=0;i<=18;i++){
   const a=i*Math.PI/18,cz=z+Math.cos(a)*(rear?.78:.82),cy=r+Math.sin(a)*(rear?.62:.67)+.06;
   const hw=.155+.07*Math.sin(a);
   rings.push([[s*.94-hw,cy-.065,cz],[s*.94-hw*.92,cy+.018,cz],[s*.94-hw*.53,cy+.078,cz],[s*.94,cy+.098,cz],[s*.94+hw*.53,cy+.078,cz],[s*.94+hw*.92,cy+.018,cz],[s*.94+hw,cy-.065,cz],[s*.94,cy-.075,cz]]);
  }
  loft(rings,M.paint);
 }
 for(const s of [-1,1]){
  for(const z of [-ax,ax]){wheels.push(wheel(s,z,r,.96,true,.24));wing(s,z,z<0);}
  rounded(.28,.075,1.45,.035,s*.80,.46,-.07,M.black);
  tube([[s*.94,.50,-.70],[s*.94,.49,.06],[s*.93,.52,.66]],.021,M.chrome);
  // Actual door top and inset seam descend to the running-board.
  tube([[s*.75,.96,-.82],[s*.77,.83,-.70],[s*.78,.59,-.61],[s*.78,.58,.22],[s*.74,.98,.38]],.010,M.black);
  rounded(.036,.035,.16,.013,s*.76,.94,-.28,M.chrome);
  A.bar([s*.63,1.21,.35],[s*.90,1.34,.38],.019,M.chrome);rounded(.095,.07,.14,.026,s*.91,1.34,.38,M.chrome);
  // Two large headlights beside radiator at the tops of the wings; two little running lamps below.
  lens(.215,s*.66,1.04,1.88,M.chrome);lens(.183,s*.66,1.04,1.93,M.lamp);
  lens(.104,s*.39,.69,2.02,M.chrome);lens(.081,s*.39,.69,2.065,M.lamp);
  lens(.082,s*.57,.70,-2.02,M.red);
  // vertical engine side louvres
  for(let i=0;i<9;i++)box(.014,.22,.027,s*.61,1.01,.63+i*.10,M.black);
 }
 // Cockpit cap is dark and low; two seatbacks and folded black canvas roof.
 rounded(1.22,.070,1.04,.024,0,.91,-.30,M.black);
 for(const s of [-1,1]){
  rounded(.47,.132,.56,.061,s*.30,.99,-.29,M.interior);
  const seat=rounded(.47,.38,.14,.065,s*.30,1.20,-.72,M.interior);seat.rotation.x=-.15;
  for(let j=0;j<4;j++)box(.38,.009,.012,s*.30,1.095+j*.062,-.641,M.darkMetal);
 }
 rounded(1.20,.18,.28,.07,0,1.07,-1.01,M.black);
 // Separate windshield glass and silver frame; tall sloped windshield as pictured.
 const pane=[[-.63,1.10,.48],[.63,1.10,.48],[.58,1.64,.28],[-.58,1.64,.28]];
 M.glassTint.side=T.DoubleSide;poly(pane,M.glassTint);tube([...pane,pane[0]],.021,M.chrome);
 A.bar([0,1.10,.48],[0,1.64,.28],.015,M.chrome);
 // Dashboard, wheel with three spokes and gear lever; keep cockpit open.
 rounded(1.16,.15,.13,.025,0,1.10,.40,M.black);
 const steering=A.mesh(new T.TorusGeometry(.145,.020,8,24),M.black,.29,1.16,.23);steering.rotation.x=-.23;
 A.bar([.29,1.16,.23],[.30,1.09,.36],.030,M.chrome);
 A.bar([.29,1.02,.23],[.29,1.30,.23],.013,M.chrome);
 A.bar([.16,1.16,.23],[.42,1.16,.23],.012,M.chrome);
 A.bar([0,.99,-.05],[.025,1.19,-.02],.018,M.chrome);A.mesh(new T.SphereGeometry(.045,10,8),M.black,.025,1.20,-.02);
 // Radiator surround: characteristic vertical grille and dark recessed slats.
 rounded(.77,.67,.18,.085,0,.89,1.97,M.chrome);
 rounded(.65,.56,.035,.05,0,.89,2.076,M.black);
 for(let k=-6;k<=6;k++)rounded(.023,.49,.026,.008,k*.046,.89,2.102,M.chrome);
 cylinder(.065,.065,.035,0,1.235,2.071,M.chrome,'z');
 rounded(1.68,.10,.11,.04,0,.48,2.08,M.chrome);rounded(1.68,.10,.11,.04,0,.48,-2.09,M.chrome);
 for(const s of [-1,1]){rounded(.065,.24,.12,.02,s*.43,.53,2.115,M.chrome);rounded(.065,.24,.12,.02,s*.43,.53,-2.115,M.chrome);}
 // Hood is a pivoted panel whose X rotation is damped by the existing story.
 // Start behind its front tip so open position is readable from Sharon's camera.
 const hoodHinge=new T.Group();g.add(hoodHinge);hoodHinge.position.set(0,1.14,.57);hoodHinge.rotation.x=hoodOpen?-.91:0;
 const hoodRings=[];for(let i=0;i<=10;i++){let t=i/10,z=t*1.33,w=lerp(.57,.40,t);hoodRings.push([[-w,.00,z],[-w*.96,.072,z],[-w*.62,.12,z],[0,.14,z],[w*.62,.12,z],[w*.96,.072,z],[w,.00,z],[0,-.025,z]]);}
 loft(hoodRings,M.paint,hoodHinge);tube([[0,.143,.02],[0,.143,1.31]],.011,M.black,hoodHinge);
 // Engine bay components sit recessed within the central hood.
 rounded(.95,.10,1.26,.025,0,1.115,1.235,M.black);
 rounded(.53,.18,.72,.045,0,1.18,1.24,M.darkMetal);
 for(let j=0;j<4;j++)rounded(.42,.026,.065,.010,0,1.283,.99+j*.14,M.chrome);
 for(const s of [-1,1]){A.bar([s*.34,1.22,.80],[s*.35,1.21,1.67],.021,M.black);rounded(.12,.15,.23,.025,s*.36,1.19,1.73,M.darkMetal);}
 // Optional text texture stays outside static material batch because it has UVs.
 rounded(.55,.18,.02,.018,0,.39,2.14,M.plate);rounded(.55,.18,.02,.018,0,.39,-2.15,M.plate);
 batch(T,hoodHinge);batch(T,g);
 if(showPlate&&typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=80;let c=canvas.getContext('2d');if(c){c.fillStyle='#d4b469';c.fillRect(0,0,256,80);c.fillStyle='#383025';c.font='bold 48px monospace';c.textAlign='center';c.textBaseline='middle';c.fillText('JULIE 2',128,40);let tex=new T.CanvasTexture(canvas);if(T.SRGBColorSpace)tex.colorSpace=T.SRGBColorSpace;const mat=new T.MeshBasicMaterial({map:tex});const front=A.mesh(new T.PlaneGeometry(.52,.162),mat,0,.39,2.155),rear=A.mesh(new T.PlaneGeometry(.52,.162),mat,0,.39,-2.166);rear.rotation.y=Math.PI;front.castShadow=rear.castShadow=false;}
 }
 g.userData={...g.userData,vehicleType:"Sharon's roadster",paint:M.paint,wheels,hoodHinge,length:L,width:W};
 return g;
}
// Annual 17 p. 3 and 7: muted green, open-bed farm truck with stacked wooden crates.
// It shares tire and trim assets but has a taller, older truck cab silhouette.
export function buildFarmTruck(T,color=0x5d6d55){
 const spec={...PERIOD_TRAFFIC[4],length:5.20,width:2.32,height:1.98,wheelbase:3.15,wheel:.45};
 const g=buildTrafficVehicle(T,spec,color),M=kit(T,color),A=factory(T,g,M),crate=new T.Group();g.add(crate);
 const wood=new T.MeshStandardMaterial({color:0x9a7850,roughness:.9}),edge=new T.MeshStandardMaterial({color:0x6e543b,roughness:.92});
 // Two tiers of wooden containers in the truck bed, separated by dark vertical slats.
 for(let i=0;i<2;i++)for(const s of [-1,1]){
  const z=-1.69+i*.72;A.rounded(.88,.80,.70,.022,s*.45,1.39,z,wood,crate);
  for(let j=-2;j<=2;j++)A.box(.025,.72,.025,s*.45+j*.16,1.39,z-.36,edge,crate);
  for(const d of [-1,1])A.box(.85,.065,.032,s*.45,1.39+d*.29,z-.37,edge,crate);
 }
 batch(T,crate);return g;
}
