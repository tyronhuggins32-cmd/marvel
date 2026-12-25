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
  glass:mat(0x385667,{roughness:.19,metalness:.19}),glassTint:mat(0x69878e,{roughness:.25,metalness:.19}),
  chrome:mat(0xb9c4c6,{roughness:.28,metalness:.62}),wheel:mat(0xa8afb1,{roughness:.40,metalness:.42}),
  rubber:mat(0x1e2023,{roughness:.94}),tread:mat(0x303234,{roughness:.95}),
  black:mat(0x25292a,{roughness:.84}),interior:mat(0x413b34,{roughness:.88}),darkMetal:mat(0x565654,{roughness:.72,metalness:.36}),
  lamp:mat(0xf4ebd2,{roughness:.25,emissive:0x95856b,emissiveIntensity:.12}),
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
  let pos=[],norm=[],idx=[];
  for(const o of list){
   o.updateMatrix();let geo=o.geometry.clone();geo.applyMatrix4(o.matrix);if(!geo.attributes.normal)geo.computeVertexNormals();
   const a=geo.attributes.position.array,n=geo.attributes.normal.array,offset=pos.length/3;
   for(let i=0;i<a.length;i++){pos.push(a[i]);norm.push(n[i]);}
   if(geo.index)for(const k of geo.index.array)idx.push(offset+k);else for(let k=0;k<a.length/3;k++)idx.push(offset+k);
   group.remove(o);geo.dispose();o.geometry.dispose();
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));geo.setIndex(idx);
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
  const av=new T.Vector3(...a),bv=new T.Vector3(...b),d=bv.clone().sub(av);if(d.lengthSq()<1e-10)return null;const v=av.clone().add(bv).multiplyScalar(.5);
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
 // A single rounded tire cross section has a broad tread, inward sidewall
 // shoulder and exposed rim face. All geometry is centered on the same axle.
 function wheel(side,z,r,x,classic=false,thick=.21,rimStyle='alloy'){
  const g=new T.Group();g.position.set(side*x,r,z);root.add(g);
  const profile=[[.63,-.46],[.76,-.50],[.88,-.44],[.96,-.30],[1,-.13],[1,.13],[.96,.30],[.88,.44],[.76,.50],[.63,.46],[.63,-.46]].map(([a,b])=>new T.Vector2(a*r,b*thick));
  const tire=mesh(new T.LatheGeometry(profile,32),M.rubber,0,0,0,g);tire.rotation.z=Math.PI/2;
  // Narrow central tread band and molded sidewall bead (no exposed axle).
  const treadProfile=[[.98,-.18],[1,-.12],[1,.12],[.98,.18]].map(([a,b])=>new T.Vector2(a*r,b*thick));
  const tread=mesh(new T.LatheGeometry(treadProfile,32),M.tread,0,0,0,g);tread.rotation.z=Math.PI/2;
  cylinder(r*.645,r*.645,thick*.91,0,0,0,M.black,'x',g,24);
  const face=side*thick*.49,hubColor=classic?M.chrome:M.wheel;
  cylinder(r*.60,r*.60,.033,face-side*.022,0,0,M.darkMetal,'x',g,28);
  const lip=mesh(new T.TorusGeometry(r*.60,r*.031,7,32),hubColor,face,0,0,g);lip.rotation.y=Math.PI/2;
  const sidewall=mesh(new T.TorusGeometry(r*.76,r*.010,5,32),M.tread,face-side*.006,0,0,g);sidewall.rotation.y=Math.PI/2;
  if(rimStyle==='steel'){
   cylinder(r*.50,r*.50,.018,face-side*.005,0,0,M.wheel,'x',g,26);
   for(let i=0;i<8;i++){const a=i*Math.PI/4;cylinder(r*.064,r*.064,.016,face+side*.008,Math.cos(a)*r*.36,Math.sin(a)*r*.36,M.black,'x',g,10);}
   cylinder(r*.21,r*.21,.039,face+side*.01,0,0,M.chrome,'x',g,20);
  }else if(rimStyle==='disc'){
   cylinder(r*.48,r*.48,.030,face,0,0,hubColor,'x',g,24);
   const badge=mesh(new T.TorusGeometry(r*.35,r*.018,5,28),M.darkMetal,face+side*.018,0,0,g);badge.rotation.y=Math.PI/2;
   for(let i=0;i<12;i++){const a=i*Math.PI/6,ra=r*.45;const sp=box(.014,r*.10,r*.055,face+side*.020,Math.cos(a)*ra,Math.sin(a)*ra,M.darkMetal,g);sp.rotation.x=a;}
  }else{
   const spokes=classic?10:rimStyle==='sport'?5:6;
   for(let i=0;i<spokes;i++){let a=i*2*Math.PI/spokes,ra=r*.34;const sp=box(.026,r*.47,classic?.018:r*.115,face,Math.cos(a)*ra,Math.sin(a)*ra,hubColor,g);sp.rotation.x=a;}
   cylinder(r*.17,r*.17,.039,face+side*.009,0,0,hubColor,'x',g,20);
   if(!classic)for(let j=0;j<5;j++){let a=j*2*Math.PI/5;cylinder(r*.032,r*.032,.013,face+side*.028,r*.12*Math.cos(a),r*.12*Math.sin(a),M.darkMetal,'x',g,8);}
  }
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
// Different period classes have distinct glasshouse placement, deck length,
// beltline and roof width. Dimensions and gameplay bounds are unchanged.
const SILHOUETTES={
 hatch:{rear:-.43,front:.30,roofRear:-.365,roofFront:.09,belt:.79,roofW:.365,hood:.76,trunk:.77,doors:2,head:'rect',rim:'disc'},
 sedan:{rear:-.30,front:.23,roofRear:-.18,roofFront:.095,belt:.87,roofW:.355,hood:.82,trunk:.83,doors:4,head:'dual',rim:'disc'},
 coupe:{rear:-.36,front:.115,roofRear:-.13,roofFront:.025,belt:.79,roofW:.345,hood:.74,trunk:.77,doors:2,head:'round',rim:'sport'},
 suv:{rear:-.44,front:.28,roofRear:-.41,roofFront:.14,belt:1.02,roofW:.41,hood:1.01,trunk:1.00,doors:4,head:'dual',rim:'steel'},
 pickup:{rear:-.105,front:.315,roofRear:-.095,roofFront:.175,belt:1.01,roofW:.385,hood:1.00,trunk:.83,doors:2,head:'round',rim:'steel'},
 van:{rear:-.46,front:.37,roofRear:-.445,roofFront:.27,belt:1.13,roofW:.43,hood:1.06,trunk:1.12,doors:4,head:'rect',rim:'steel'}
};
export function buildTrafficVehicle(T,specOrIndex=0,color=0x60778b){
 const spec=typeof specOrIndex==='number'?PERIOD_TRAFFIC[((specOrIndex%6)+6)%6]:specOrIndex;
 const g=new T.Group(),M=kit(T,color),A=factory(T,g,M);
 const {box,rounded,cylinder,lens,poly,tube,loft,wheel}=A,L=spec.length,W=spec.width,H=spec.height,F=L/2,R=-F,r=spec.wheel,ax=spec.wheelbase/2;
 const style=SILHOUETTES[spec.shape]||SILHOUETTES.sedan,top=style.belt,base=.17+r*.24;
 const cabRear=L*style.rear,cabFront=L*style.front,rearRoof=L*style.roofRear,frontRoof=L*style.roofFront;
 const isTruck=spec.shape==='pickup',isUtility=['suv','pickup','van'].includes(spec.shape);
 // Continuous shell with inset wheel wells. Section perimeter is clockwise when viewed
 // from the front, so indexed loft normals face outward.
 const sections=[[R+.025,W*.405,style.trunk-.055],[R+.13,W*.474,style.trunk-.012],[R+.31,W*.492,style.trunk],
  [-ax,W*.50,Math.max(style.trunk,isTruck?style.trunk:top-.01)],[-ax*.63,W*.49,isTruck?style.trunk:top-.01],[cabRear,W*.49,top],[0,W*.485,top],[cabFront,W*.49,top],[ax,W*.5,Math.max(style.hood,top-.03)],[F-.29,W*.483,style.hood],[F-.105,W*.465,style.hood-.025],[F-.025,W*.435,style.hood-.075]];
 sections.sort((a,b)=>a[0]-b[0]);
 const zs=new Set(sections.map(v=>v[0]));for(const center of [-ax,ax])for(let k=-12;k<=12;k++)zs.add(center+k*r*1.12/12);
 const smoothSections=[...zs].filter(z=>z>=R+.025&&z<=F-.025).sort((a,b)=>a-b);
 const rings=smoothSections.map(z=>{
  const [half,rawTop]=interpolate(sections,z),dist=Math.min(Math.abs(z-ax),Math.abs(z+ax)),arc=dist<r*1.10?r+Math.sqrt((r*1.10)**2-dist**2):base;
  // Raised wheel lip above tire; roof/deck remains a continuous panel.
  const yt=Math.max(rawTop,dist<r*1.10?arc+.07:rawTop),midTop=isTruck&&z<cabRear-.12?Math.min(yt,style.trunk):yt,low=Math.min(yt-.057,Math.max(base,arc)),b=Math.min(low+.030,yt-.035);
  return [[-half*.64,base+.025,z],[-half*.80,Math.min(yt-.04,low+.025),z],[-half*.955,low,z],[-half,Math.min(yt-.03,low+.105),z],[-half*.982,yt-.076,z],[-half*.92,yt-.030,z],[-half*.72,midTop,z],[0,midTop+.012,z],[half*.72,midTop,z],[half*.92,yt-.030,z],[half*.982,yt-.076,z],[half,Math.min(yt-.03,low+.105),z],[half*.955,low,z],[half*.80,b,z],[half*.64,base+.025,z],[0,base-.020,z]];
 });
 loft(rings,M.paint);
 const wheels=[];for(const s of [-1,1])for(const z of [-ax,ax]){
  wheels.push(wheel(s,z,r,W*.437,false,W*.155,style.rim));
  let pts=[];for(let i=0;i<=20;i++){let a=i*Math.PI/20;pts.push([s*W*.49,r+Math.sin(a)*r*1.11,z+Math.cos(a)*r*1.11]);}
  tube(pts,isUtility?.024:.011,isUtility?M.black:M.paint);
 }
 // Body belt and rocker only between wheels, as on real pressed-steel side panels.
 for(const s of [-1,1]){
  box(.035,.065,Math.max(.55,2*ax-2*r*1.21),s*W*.49,base+.07,0,M.black);
  const trimStart=R+.20,trimEnd=F-.28;
  const strip=[];for(let k=0;k<=12;k++){const zz=lerp(trimStart,trimEnd,k/12),[half,yt]=interpolate(sections,zz);strip.push([s*(half*.986+.008),yt-.105,zz]);}
  tube(strip,.012,isUtility?M.black:M.chrome);
 }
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
 poly([B[3],B[2],C[2],C[3]],glassMat);
 if(spec.shape!=='van')poly([B[1],B[0],C[0],C[1]],glassMat);
 else{
  // Cargo van has two separate rear doors with paired upper tail glazing.
  poly([B[1],B[0],C[0],C[1]],M.paint);
  const mix=(a,b,t)=>a.map((v,j)=>lerp(v,b[j],t)),pt=(u,v)=>mix(mix(B[0],B[1],u),mix(C[0],C[1],u),v);
  for(const [a,b] of [[.055,.47],[.53,.945]]){
   const pad=p=>[p[0],p[1],p[2]-.006];let q=[pad(pt(a,.34)),pad(pt(b,.34)),pad(pt(b,.90)),pad(pt(a,.90))];poly(q,glassMat);tube([...q,q[0]],.013,M.black);
  }
  tube([pt(.5,.02),pt(.5,.98)],.009,M.black);
  rounded(.13,.034,.024,.011,-W*.08,top+.13,cabRear-.015,M.chrome);
 }
 // Narrow angled reflections sit on the front/rear glazing rather than a
 // second solid windshield. The trim frame masks their boundaries.
 const mix=(a,b,t)=>a.map((v,j)=>lerp(v,b[j],t));
 const paneGlint=(a,b,c,d,front)=>{
  const raised=v=>[v[0],v[1]+.003,v[2]+(front?.004:-.004)];
  const pt=(u,v)=>mix(mix(a,b,u),mix(d,c,u),v);
  poly([raised(pt(.15,.76)),raised(pt(.83,.76)),raised(pt(.82,.90)),raised(pt(.17,.90))],M.glassTint);
 };
 paneGlint(B[3],B[2],C[2],C[3],true);
 if(spec.shape!=='van')paneGlint(B[1],B[0],C[0],C[1],false);
 for(let j=0;j<4;j++)tube([B[j],C[j]],.035,M.paint);
 for(let j=0;j<4;j++){tube([B[j],B[(j+1)%4]],.015,M.chrome);tube([C[j],C[(j+1)%4]],.018,M.chrome);}
 for(const s of [-1,1]){
  let bi=s===-1?0:1,bj=s===-1?3:2,botA=B[bi],botB=B[bj],topA=C[bi],topB=C[bj],mix=(a,b,t)=>a.map((v,j)=>lerp(v,b[j],t));
  let doors=style.doors>2?2:1;
  const div=spec.shape==='van'?[0,.38,.73,1]:spec.shape==='suv'?[0,.26,.65,1]:doors===2?[0,.49,1]:spec.shape==='coupe'?[0,.33,1]:spec.shape==='hatch'?[0,.38,1]:[0,1];
  for(let i=0;i<div.length-1;i++){
   const a=div[i]+.019,b=div[i+1]-.019,face=spec.shape==='van'&&i<2?M.paint:glassMat;
   let panel=[mix(botA,botB,a),mix(botA,botB,b),mix(topA,topB,b),mix(topA,topB,a)];
   if(face===M.paint&&s===1)panel.reverse();poly(panel,face);
   if(face===glassMat){
    const offset=v=>[v[0]+s*.005,v[1],v[2]],gl=(u,v)=>mix(mix(botA,botB,u),mix(topA,topB,u),v);
    poly([offset(gl(a+.01,.79)),offset(gl(b-.01,.79)),offset(gl(b-.01,.90)),offset(gl(a+.01,.90))],M.glassTint);
   }
   if(i>0){const t=div[i],p0=mix(botA,botB,t-.018),p1=mix(botA,botB,t+.018),p2=mix(topA,topB,t+.018),p3=mix(topA,topB,t-.018);const pillar=[p0,p1,p2,p3];if(s===1)pillar.reverse();poly(pillar,M.paint);tube([mix(botA,botB,t),mix(topA,topB,t)],.020,M.black);}
  }
  for(let i=0;i<doors;i++){
   let z=lerp(cabRear,cabFront,(i+.5)/doors),f0=lerp(cabRear,cabFront,i/doors),f1=lerp(cabRear,cabFront,(i+1)/doors);
   // Follow the actual pressed side skin at each sampled seam point.
   // This avoids a floating door rectangle when the silhouette bows inward.
   const edge=(zz,requestedY)=>{
    let lo=Math.max(0,smoothSections.findIndex(v=>v>=zz)-1);if(lo<0)lo=smoothSections.length-2;
    let hi=Math.min(rings.length-1,lo+1),t=Math.max(0,Math.min(1,(zz-smoothSections[lo])/(smoothSections[hi]-smoothSections[lo]||1)));
    let arr=[2,3,4,5].map(k=>rings[lo][k].map((v,j)=>lerp(v,rings[hi][k][j],t))).sort((a,b)=>a[1]-b[1]);
    const min=arr[0][1]+.015,max=arr.at(-1)[1],y=Math.min(max,Math.max(min,requestedY));let xx=arr[0][0];
    for(let k=1;k<arr.length;k++)if(y<=arr[k][1]){const h=(y-arr[k-1][1])/(arr[k][1]-arr[k-1][1]||1);xx=lerp(arr[k-1][0],arr[k][0],h);break;}
    return [s*(Math.abs(xx)+.008),y,zz];
   };
   const back=f0+.035,front=f1-.035,points=[edge(back,top-.056)];
   for(let j=1;j<=5;j++)points.push(edge(back,lerp(top-.056,base+.14,j/5)));
   for(let j=1;j<=12;j++)points.push(edge(lerp(back,front,j/12),base+.14));
   for(let j=1;j<=5;j++)points.push(edge(front,lerp(base+.14,top-.056,j/5)));
   tube(points,.0055,M.black);
   const handleZ=lerp(f0,f1,.16),handle=edge(handleZ,top-.12);rounded(.035,.040,.13,.013,handle[0]+s*.012,handle[1],handleZ,M.chrome);
  }
  A.bar([s*W*.44,top-.015,cabFront-.16],[s*W*.53,top+.10,cabFront-.13],.019,M.black);
  rounded(.10,.09,.20,.035,s*W*.55,top+.13,cabFront-.13,M.black);
  rounded(.015,.07,.15,.025,s*W*.602,top+.13,cabFront-.13,M.chrome);
 }
 if(spec.shape==='pickup'){
  const length=Math.abs(R-cabRear)-.15,z=R+.07+length/2;
  // Open bed, ribs and squared tailgate in the 1960s–80s farm-truck tradition.
  const floor=style.trunk+.058,sideH=.30;
  rounded(W*.81,.052,length,.018,0,floor,z,M.black);
  for(let k=-3;k<=3;k++)box(.018,.018,length*.92,k*W*.106,floor+.038,z,M.darkMetal);
  for(const s of [-1,1]){
   rounded(.115,sideH,length,.030,s*W*.443,floor+.13,z,M.paint);
   rounded(.14,.035,length,.014,s*W*.443,floor+.28,z,M.chrome);
  }
  rounded(W*.90,sideH,.11,.029,0,floor+.13,R+.10,M.paint);
  rounded(W*.88,.036,.11,.015,0,floor+.28,R+.10,M.chrome);
 }
 if(spec.shape==='suv'||spec.shape==='van'){
  for(const s of [-1,1])tube([[s*W*.29,roofY+.025,rearRoof+.16],[s*W*.29,roofY+.08,rearRoof+.22],[s*W*.29,roofY+.08,frontRoof-.22],[s*W*.29,roofY+.025,frontRoof-.16]],.024,M.black);
 }
 // Preserve existing animated front clip/crumple pointer. Complete grille and lamps
 // live in its local coordinates rather than floating apart from a tiny deform box.
 const crumple=new T.Group();g.add(crumple);crumple.position.z=F-.09;
 const noseW=W*.89,hood=style.hood,utilityBumper=isUtility?M.black:M.chrome;
 // Fascia sits flush against the tapered nose: black grille recess, inset lamp
 // housings and bright outer lenses form a complete face, not floating boxes.
 rounded(noseW,.25,.13,.037,0,hood-.14,.016,M.paint,crumple);
 const grilleW=noseW*(style.head==='round'?.42:style.head==='dual'?.48:.56),grilleH=isUtility?.22:.145;
 rounded(grilleW+.036,grilleH+.034,.038,.025,0,hood-.14,.100,M.chrome,crumple);
 rounded(grilleW,grilleH,.042,.017,0,hood-.14,.116,M.black,crumple);
 if(spec.shape==='sedan'||spec.shape==='suv'||spec.shape==='pickup'){
  for(let k=-5;k<=5;k++)box(.018,grilleH*.79,.017,k*grilleW*.082,hood-.14,.141,M.chrome,crumple);
 }else{
  for(let k=-2;k<=2;k++)box(grilleW*.91,.014,.017,0,hood-.14+k*grilleH*.17,.141,M.chrome,crumple);
 }
 for(const s of [-1,1]){
  if(style.head==='round'){
   const count=spec.shape==='pickup'?1:2;
   for(let i=0;i<count;i++){const xx=s*W*(count===1?.355:.29+i*.09),rr=count===1?.093:.065; lens(rr+.012,xx,hood-.135,.096,M.black,crumple);lens(rr,xx,hood-.135,.127,M.chrome,crumple);lens(rr*.81,xx,hood-.135,.151,M.lamp,crumple);}
  }else{
   const count=style.head==='dual'?2:1,ww=count===2?W*.082:W*.188;
   for(let i=0;i<count;i++){const xx=s*(W*(count===2?.275:.337)+i*W*.108);
    rounded(ww+.025,.145,.048,.015,xx,hood-.13,.097,M.black,crumple);
    rounded(ww,.115,.048,.012,xx,hood-.13,.126,M.lamp,crumple);
    for(let j=-1;j<=1;j++)box(.008,.087,.008,xx+j*ww*.23,hood-.13,.153,M.chrome,crumple);
   }
  }
  rounded(W*.085,.05,.046,.012,s*W*.41,hood-.235,.104,M.amber,crumple);
  if(spec.shape==='van'||spec.shape==='suv'||isTruck){
   rounded(W*.075,.25,.034,.014,s*W*.405,style.trunk-.10,R-.005,M.black);
   rounded(W*.059,.125,.036,.011,s*W*.405,style.trunk-.05,R-.026,M.red);
   rounded(W*.059,.072,.038,.010,s*W*.405,style.trunk-.156,R-.028,M.amber);
  }else{
   rounded(W*.27,.126,.041,.020,s*W*.30,style.trunk-.115,R-.006,M.black);
   rounded(W*.245,.092,.043,.016,s*W*.30,style.trunk-.110,R-.031,M.red);
   rounded(W*.075,.074,.045,.011,s*W*.39,style.trunk-.110,R-.043,M.amber);
   rounded(W*.054,.055,.046,.009,s*W*.22,style.trunk-.110,R-.045,M.lamp);
  }
 }
 rounded(W*.94,.102,.16,.035,0,base+.15,.095,utilityBumper,crumple);
 rounded(W*.85,.026,.163,.010,0,base+.15,.099,M.chrome,crumple);
 rounded(W*.94,.105,.16,.034,0,base+.15,R-.014,utilityBumper);
 rounded(W*.85,.026,.163,.010,0,base+.15,R-.018,M.chrome);
 rounded(W*.21,.090,.023,.010,0,base+.30,.176,M.plate,crumple);
 rounded(W*.21,.09,.025,.010,0,base+.29,R-.052,M.plate);
 // Rear trunk/hatch split and recessed license surround make rear view legible.
 const deck=spec.shape==='hatch'||spec.shape==='van'||spec.shape==='suv'?R+.045:R+.16;
 for(const side of [-1,1]){
  tube([[side*W*.32,style.trunk-.012,deck],[side*W*.37,style.trunk-.045,R+.07]],.007,M.black);
  rounded(.022,.025,.12,.009,side*W*.481,style.hood-.12,F-.31,M.amber);
 }
 if(spec.shape==='sedan'||spec.shape==='coupe')tube([[-W*.32,style.trunk-.004,R+.16],[W*.32,style.trunk-.004,R+.16]],.006,M.black);
 // Shallow bonnet opening seam follows the top profile and broad taper.
 for(const side of [-1,1]){
  const points=[];for(let j=0;j<=6;j++){const zz=lerp(cabFront+.025,F-.115,j/6),[half,ht]=interpolate(sections,zz);points.push([side*half*.71,ht+.009,zz]);}tube(points,.0055,M.black);
 }
 // Wipers etched above the belt and sun-glint strips on windshield.
 for(const s of [-1,1])A.bar([s*W*.09,top+.035,cabFront+.012],[s*W*.30,top+.095,cabFront-.042],.009,M.black);
 batch(T,crumple);batch(T,g);
 g.userData={...g.userData,vehicleType:spec.name,vehicleArtVersion:223,paint:M.paint,crumple,wheels,length:L,width:W,chassisSole:base-.008};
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
 const rings=bodyShape.map(([z,half,high])=>{const recessed=z>=-.9&&z<=1.72,top=recessed?(z>.3?.94:.93):high+.35;return [[-half*.83,.36,z],[-half,.55,z],[-half*.95,high+.24,z],[-half*.78,recessed?top:high+.32,z],[0,recessed?.87:top,z],[half*.78,recessed?top:high+.32,z],[half*.95,high+.24,z],[half,.55,z],[half*.83,.36,z],[0,.33,z]]});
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
 // True recessed bay, separate silver cast cover, cooler, hoses and inner wings.
 // Decorative fiction: no operational repair simulation.
 const beforeBay=new Set(g.children);
 rounded(.97,.065,1.24,.025,0,.98,1.235,M.black);
 for(const side of [-1,1]){
  rounded(.045,.28,1.23,.016,side*.49,1.10,1.22,M.darkMetal);
  rounded(.10,.035,1.20,.014,side*.47,1.24,1.24,M.paint);
  tube([[side*.36,1.13,.82],[side*.40,1.19,1.0],[side*.40,1.15,1.47],[side*.28,1.13,1.74]],.028,M.black);
 }
 rounded(.49,.20,.73,.055,0,1.09,1.20,M.darkMetal);
 rounded(.40,.075,.64,.022,0,1.235,1.20,M.chrome);
 for(let j=0;j<6;j++)rounded(.36,.025,.037,.009,0,1.285,.95+j*.095,M.darkMetal);
 rounded(.60,.29,.11,.035,0,1.05,1.80,M.darkMetal);
 for(let k=0;k<9;k++)rounded(.025,.22,.03,.008,-.24+k*.06,1.07,1.74,M.chrome);
 rounded(.11,.035,.11,.014,.04,1.23,1.79,M.chrome);
 rounded(.22,.17,.29,.027,-.33,1.14,.84,M.black);
 rounded(.20,.03,.27,.018,-.33,1.245,.84,M.darkMetal);
 for(const d of [-1,1])cylinder(.025,.025,.035,-.33,1.26,.84+d*.08,d===1?M.red:M.chrome);
 tube([[.21,1.16,1.63],[.30,1.29,1.62],[.34,1.31,1.51],[.31,1.18,1.35]],.042,M.rubber);
 tube([[-.25,1.17,1.47],[-.33,1.26,1.46],[-.35,1.29,1.25]],.024,M.black);
 // Lower the recessed assembly so no vent, hose or rib can poke through the closed bonnet.
 const bay=new T.Group();for(const item of [...g.children])if(!beforeBay.has(item))bay.add(item);g.add(bay);bay.position.y=-.12;batch(T,bay);
 // Thin hood reinforcement and clearly visible hand-lift tab at the nose.
 for(const d of [-1,1])tube([[d*.44,.008,.12],[d*.35,.005,1.18]],.019,M.darkMetal,hoodHinge);
 rounded(.22,.055,.12,.016,0,.02,1.31,M.chrome,hoodHinge);
 // Stitched cockpit, gauge faces and windshield wipers.
 for(const d of [-1,1]){
  tube([[d*.53,1.015,-.58],[d*.53,1.015,-.1]],.010,M.chrome);
  A.bar([d*.39,1.13,.445],[d*.22,1.43,.37],.013,M.black);
 }
 for(let k=0;k<3;k++){cylinder(.062,.062,.024,-.18+k*.16,1.15,.324,M.chrome,'z');cylinder(.049,.049,.027,-.18+k*.16,1.15,.309,M.black,'z');}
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
