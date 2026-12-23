// Purely visual, dimensional prop dressing. The original Mesh is deliberately
// retained (same geometry, local transform, identity, and game classification).
// Art geometry is constructed inside its original local bounding volume.
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const rgb=(T,n)=>new T.Color(n);
const cratePalettes=[
 {body:0xa77a4e,edge:0xc29a63,wood:[0xc39a62,0xb58552,0x9d7045,0xb38a58],dark:0x52382c,grain:0x81603c,metal:0x58616a},
 {body:0x76877b,edge:0xa9ae89,wood:[0x839680,0x728671,0x98a88b,0x85927b],dark:0x35483d,grain:0x526750,metal:0x675f51},
 {body:0x93664e,edge:0xbb9065,wood:[0xc49671,0xb88b63,0x966c51,0xa9795b],dark:0x664539,grain:0x80593f,metal:0x5a636a},
];
const drumPalettes=[
 {body:0x487681,edge:0x81a5a6,dark:0x30484d,metal:0x6f8d8d,label:0xe8d6ac},
 {body:0x806c47,edge:0xb6a778,dark:0x524634,metal:0x9d8c68,label:0xdeceab},
 {body:0x985b43,edge:0xc38966,dark:0x633c30,metal:0xa67966,label:0xe3d4b7},
 {body:0x596e69,edge:0x91a895,dark:0x364b48,metal:0x80938d,label:0xe8dab6},
];
function batcher(T){
 const buckets=[{p:[],n:[],c:[]},{p:[],n:[],c:[]}];
 const matrix=new T.Matrix4(),euler=new T.Euler(),quat=new T.Quaternion(),pos=new T.Vector3(),scale=new T.Vector3(1,1,1);
 function add(g,color,xyz=[0,0,0],rot=[0,0,0],metal=false,tone=null){
  const source=g.index?g.toNonIndexed():g;
  quat.setFromEuler(euler.set(...rot));matrix.compose(pos.set(...xyz),quat,scale);source.applyMatrix4(matrix);
  const p=source.attributes.position,n=source.attributes.normal,b=buckets[+metal],c=rgb(T,color);
  for(let i=0;i<p.count;i++){const j=i*3,f=tone?tone(p.getX(i),p.getY(i),p.getZ(i),c):c;b.p.push(...p.array.slice(j,j+3));b.n.push(...n.array.slice(j,j+3));b.c.push(f.r,f.g,f.b);}
  if(source!==g)source.dispose();g.dispose();
 }
 const box=(w,h,d,x,y,z,c,m=false,rot=[0,0,0])=>add(new T.BoxGeometry(w,h,d),c,[x,y,z],rot,m);
 // A compact panel face lies on one of the four side planes. Its tangent U
 // runs horizontally, with local positive Z always pointing out.
 function faceBox(side,u,v,offset,w,h,depth,c,m=false,rz=0){
  const a=side*Math.PI/2,x=Math.sin(a)*offset+Math.cos(a)*u,z=Math.cos(a)*offset-Math.sin(a)*u;
  box(w,h,depth,x,v,z,c,m,[0,a,rz]);
 }
 function roundBox(w,h,d,r,c,metal=false){
  const x=w/2-r,y=h/2-r,s=new T.Shape();
  s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);s.closePath();
  const geo=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:1,steps:1,curveSegments:1});
  geo.translate(0,0,-(d-2*r)/2);add(geo,c,[0,0,0],[0,0,0],metal);
 }
 function strut(side,u1,v1,u2,v2,z,w,c,metal=false){
  const dx=u2-u1,dy=v2-v1;
  faceBox(side,(u1+u2)/2,(v1+v2)/2,z,Math.hypot(dx,dy),w,.011,c,metal,Math.atan2(dy,dx));
 }
 function fastener(side,u,v,z,c,metal=true){
  const a=side*Math.PI/2;
  add(new T.CylinderGeometry(.012,.014,.012,6),c,[Math.sin(a)*z+Math.cos(a)*u,v,Math.cos(a)*z-Math.sin(a)*u],[Math.PI/2,0,-a],metal);
 }
 function seal(side,u,v,z,c){faceBox(side,u,v,z,.184,.107,.007,0x4d473a);faceBox(side,u,v,z+.005,.171,.094,.005,c);for(let j=0;j<3;j++)faceBox(side,u-.015,v+.022-j*.019,z+.009,[.085,.119,.061][j],.005,.003,0x695d48);}
 function finish(root,size){
  const group=new T.Group();group.name='Prop art 2.09';group.scale.copy(size);root.add(group);
  for(let k=0;k<2;k++){const b=buckets[k];if(!b.p.length)continue;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));geo.computeBoundingBox();geo.computeBoundingSphere();
   const mat=new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:k?.59:.88,metalness:k?.32:.03});
   const mesh=new T.Mesh(geo,mat);mesh.name=k?'Metal fittings and trim':'Body, ink lines and panels';mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
  }
  // Precision matters because the original object's existing box is used by
  // other systems. Constrain the new art to its old bounds, including seams.
  for(const m of group.children){const at=m.geometry.attributes.position;for(let i=0;i<at.count;i++){
   at.setXYZ(i,clamp(at.getX(i),-.4995,.4995),clamp(at.getY(i),-.4995,.4995),clamp(at.getZ(i),-.4995,.4995));
  }at.needsUpdate=true;m.geometry.computeBoundingBox();m.geometry.computeBoundingSphere();}
  return group;
 }
 return {add,box,faceBox,roundBox,strut,fastener,seal,finish};
}
function woodenCrate(T,b,v){
 const p=cratePalettes[v%cratePalettes.length];
 b.roundBox(.966,.966,.966,.018,p.dark);
 for(let side=0;side<4;side++){
  // Recessed five-board face and exterior structural frame. Every plank has
  // a warm hand-inked grain groove and muted contrasting end grain.
  for(let k=0;k<5;k++){
   const x=-.313+k*.1565,c=p.wood[(k+side+v)%p.wood.length];
   b.faceBox(side,x,0,.476,.145,.725,.015,c);
   b.strut(side,x-.035,-.31,x-.035+(k%2?.009:-.006),.29,.485,.009,p.grain);
   b.strut(side,x+.034,-.26,x+.034,.16,.485,.006,p.grain);
   b.strut(side,x+.012,.08,x+.035,.13,.485,.006,p.grain);
  }
  for(const u of [-.421,.421]){
   b.faceBox(side,u,0,.484,.129,.966,.028,p.edge);
   b.faceBox(side,u+.025,0,.498,.008,.85,.002,p.grain);
   for(const y of [-.31,.31])b.fastener(side,u,y,.491,p.metal);
  }
  for(const y of [-.42,.42]){
   b.faceBox(side,0,y,.484,.708,.122,.028,p.edge);
   b.faceBox(side,0,y+.034,.498,.68,.008,.003,p.grain);
   for(const x of [-.23,.23])b.fastener(side,x,y,.491,p.metal);
  }
  if((side+v)%2===0){
   b.strut(side,-.307,-.307,.307,.307,.489,.069,p.edge);
   b.strut(side,-.30,-.32,.32,.30,.497,.009,p.grain);
  }else if((side+v)%3===0)b.seal(side,.06,.11,.488,0xbec9a1);
 }
 // top separations / inset horizontal planks and narrow runner ends
 for(let i=0;i<5;i++){
  const x=-.314+i*.157;
  b.box(.145,.014,.703,x,.484,0,p.wood[(i+v+1)%4]);
  b.box(.009,.005,.56,x-.034,.495,.015,p.grain);
 }
 for(const x of [-.423,.423])b.box(.126,.022,.970,x,.488,0,p.edge);
 for(const z of [-.423,.423])b.box(.712,.022,.126,0,.488,z,p.edge);
 for(const x of [-.28,.28])b.box(.17,.018,.966,x,-.486,0,p.edge);
}
function drum(T,b,v){
 const p=drumPalettes[v%drumPalettes.length];
 // 12-sided radial construction follows the source drum's exact envelope.
 // Alternating broad bands convey formed steel ridges (not generic rings).
 const profile=[ [.455,-.495],[.480,-.488],[.495,-.467],[.495,-.427],[.475,-.404],[.471,-.35],[.471,-.211],[.493,-.192],[.499,-.169],[.499,-.139],[.490,-.124],[.471,-.107],[.471,.108],[.490,.125],[.499,.140],[.499,.170],[.492,.19],[.471,.211],[.471,.35],[.475,.404],[.495,.427],[.495,.467],[.480,.488],[.455,.495] ];
 for(let i=0;i<profile.length-1;i++){
  const [r1,y1]=profile[i],[r2,y2]=profile[i+1],metal=i<5||i>profile.length-7,c=metal?p.metal:Math.abs(y1)>.40?p.edge:(i%5===0?p.dark:p.body);
  b.add(new T.CylinderGeometry(r2,r1,y2-y1,12,1,true),c,[0,(y1+y2)/2,0],[0,0,0],true,
   (x,y,z,base)=>base.clone().multiplyScalar(.93+.09*Math.sin(Math.atan2(x,z)*3+v)));
 }
 for(const side of [-1,1]){
  b.add(new T.CylinderGeometry(.454,.454,.012,12),p.dark,[0,side*.487,0],[0,0,0],true);
  b.add(new T.CylinderGeometry(.422,.422,.010,12),p.body,[0,side*.494,0],[0,0,0],true);
 }
 // Rolled circular lid and two distinctly sized closure plugs.
 for(const [x,z,r] of [[-.19,.055,.089],[.18,-.07,.048]]){
  b.add(new T.CylinderGeometry(r,r,.016,12),p.dark,[x,.487,z],[0,0,0],true);
  b.add(new T.CylinderGeometry(r*.76,r*.76,.012,8),p.metal,[x,.493,z],[0,0,0],true);
  b.box(r*.81,.004,r*.23,x,.498,z,p.dark,true);
 }
 // A faded painted inventory plate, seam, and scuffs on the curved facets.
 // Faces are inside the barrel radius even at their outer corners.
 for(const side of [0,2]){
  const a=side*Math.PI/2,x=Math.sin(a)*.434,z=Math.cos(a)*.434;
  const face=(u,y,w,h,c)=>b.box(w,h,.006,x+Math.cos(a)*u,y,z-Math.sin(a)*u,c,false,[0,a,0]);
  face(0,0,.245,.157,p.dark);face(0,0,.229,.143,p.label);
  face(-.014,.039,.15,.009,p.dark);face(.007,.010,.167,.012,p.dark);
  for(let i=0;i<7;i++)face(-.07+i*.021,-.035,.006,.025,p.dark);
 }
 for(let k=0;k<12;k++){
  const a=k*Math.PI/6,rad=.469,u=Math.sin(a)*rad,z=Math.cos(a)*rad;
  b.box(.006,.15,.002,u,.295+(k%3)*.011,z,p.edge,true,[0,a,0]);
 }
}
function deliveryCase(T,b,v){
 const body=[0x547287,0x637d78,0x64758b][v%3],front=0x263e51,edge=0xb6b9a6,metal=0x75828a,ink=0x263645;
 b.roundBox(.979,.979,.979,.023,ink);
 for(let side=0;side<4;side++){
  b.faceBox(side,0,.032,.477,.753,.766,.024,body,true);
  for(const y of [-.421,.421])b.faceBox(side,0,y,.482,.973,.128,.034,edge,true);
  for(const x of [-.426,.426]){
   b.faceBox(side,x,0,.485,.111,.743,.025,metal,true);
   for(const y of [-.417,.419]){b.faceBox(side,x,y,.494,.122,.116,.008,ink,true);b.fastener(side,x,y,.494,0xc8cbbd);}
  }
  // Continuous gasket seam, stamped ribs and an inset carry recess.
  b.faceBox(side,0,.275,.494,.757,.016,.004,ink);
  for(const x of [-.256,.256])b.faceBox(side,x,-.026,.492,.058,.47,.014,front,true);
  if(side%2===0){b.faceBox(side,0,.012,.494,.268,.102,.008,ink,true);b.faceBox(side,0,.022,.499,.192,.026,.002,edge,true);}
  else{for(const x of [-.195,.195]){b.faceBox(side,x,.28,.495,.10,.145,.009,metal,true);b.faceBox(side,x,.26,.498,.063,.054,.002,edge,true);}b.seal(side,0,-.09,.485,0xddbd75);}
 }
 for(const z of [-.42,.42])b.box(.96,.031,.117,0,.484,z,edge,true);
 for(const x of [-.42,.42])b.box(.117,.031,.719,x,.484,0,metal,true);
 for(const z of [-.21,0,.21])b.box(.70,.014,.048,0,.479,z,front,true);
}
function treatmentCargo(T,b,v){
 // Story equipment container: a broad cream enamel shell with blue-gray
 // ribbed bands, dark gasket recesses and readable inventory panel geometry.
 const enamel=0xc6c8b6,edge=0x697e84,ink=0x34444e,metal=0x95a1a0;
 b.roundBox(.978,.978,.978,.024,edge,true);
 for(let side=0;side<4;side++){
  for(let k=0;k<3;k++)b.faceBox(side,-.255+k*.255,-.015,.482,.236,.715,.027,enamel,true);
  for(const x of [-.419,.419]){
   b.faceBox(side,x,0,.484,.125,.966,.029,edge,true);
   for(const y of [-.33,.34]){b.faceBox(side,x,y,.496,.08,.08,.006,ink,true);b.fastener(side,x,y,.495,metal);}
  }
  for(const y of [-.422,.422])b.faceBox(side,0,y,.486,.72,.116,.024,edge,true);
  b.faceBox(side,0,.24,.497,.712,.012,.003,ink);
  for(const x of [-.205,.205]){b.faceBox(side,x,.272,.495,.072,.115,.009,metal,true);b.faceBox(side,x,.263,.499,.039,.076,.002,ink,true);}
  if(side%2===0){
   b.faceBox(side,0,-.075,.496,.23,.128,.006,ink,true);
   b.faceBox(side,0,-.064,.499,.167,.027,.002,metal,true);
  } else {
   // Vintage treatment cargo identification plaque, not a new game label.
   b.faceBox(side,0,-.046,.496,.268,.18,.006,0x586873);b.faceBox(side,0,-.046,.499,.246,.158,.002,0xe3d9ab);
   b.faceBox(side,-.058,-.027,.50,.071,.023,.001,0x687c67);b.faceBox(side,-.058,-.027,.50,.020,.068,.001,0x687c67);
   for(const y of [-.003,-.040,-.063])b.faceBox(side,.056,y,.50,.083,.008,.001,ink);
  }
 }
 for(const z of [-.418,.418])b.box(.97,.026,.12,0,.486,z,edge,true);
 for(const x of [-.42,.42])b.box(.12,.026,.712,x,.486,0,edge,true);
 for(const z of [-.25,0,.25])b.box(.70,.022,.237,0,.482,z,enamel,true);
}
// Do not pass cars or any live gameplay actor to this art-only helper.
export function enhanceLiftableProp209(T,root,{kind='crate',variant=0}={}){
 if(!root?.isMesh||!root.geometry||!['crate','barrel','delivery','cargo'].includes(kind))throw new TypeError('Expected a supported liftable prop Mesh');
 if(root.userData.propArt209)return root;
 root.geometry.computeBoundingBox();const box=root.geometry.boundingBox,size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
 if(Math.min(size.x,size.y,size.z)<=0)throw new RangeError('Invalid prop geometry extent');
 const normalizedVariant=Math.abs(Math.trunc(variant))||0,b=batcher(T);
 if(kind==='barrel')drum(T,b,Math.floor(normalizedVariant/3));
 else if(kind==='delivery')deliveryCase(T,b,normalizedVariant);
 else if(kind==='cargo')treatmentCargo(T,b,normalizedVariant);
 else woodenCrate(T,b,normalizedVariant+Math.floor(normalizedVariant/3));
 const group=b.finish(root,size);group.position.copy(center);
 // Same source Mesh remains present for bounds, grouping, picking and all
 // references. Only the render material is cloned and hidden.
 root.material=root.material.clone();root.material.visible=false;
 root.userData.propArt209={kind,variant:normalizedVariant,art:group.name};
 return root;
}
