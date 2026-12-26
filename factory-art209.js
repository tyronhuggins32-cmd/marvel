// Original comic-book scenery. Annual 17 pp. 25, 26 and 32 suggest a pale
// perimeter around a dark processing complex with lit high windows and
// cool pastel production halls. These meshes are entirely illustrative.
const PALETTE={ink:0x233444,slate:0x384c60,steel:0x526c7b,edge:0x90aab4,glass:0xffe6ac,wall:0xa7c7cd,wallShadow:0x7b9ba9,cap:0x63818e,lime:0xead6a4};
const cache=new WeakMap();
function materials(T){
 if(cache.has(T))return cache.get(T);
 const m=new Map();
 const get=(color,roughness=.85,metalness=0,emissive=false)=>{
  const k=[color,roughness,metalness,emissive].join(':');
  if(!m.has(k))m.set(k,new T.MeshStandardMaterial({color,roughness,metalness,...(emissive?{emissive:color,emissiveIntensity:.72}:{})}));
  return m.get(k);
 };
 const kit={get,ink:get(PALETTE.ink),slate:get(PALETTE.slate),steel:get(PALETTE.steel,.68,.24),edge:get(PALETTE.edge,.62,.17),wall:get(PALETTE.wall),wallShadow:get(PALETTE.wallShadow),cap:get(PALETTE.cap),lime:get(PALETTE.lime),lit:get(PALETTE.glass,.4,.02,true)};
 cache.set(T,kit);return kit;
}
function box(T,parent,name,w,h,d,x,y,z,m){
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.name=name;mesh.position.set(x,y,z);mesh.receiveShadow=true;mesh.castShadow=true;parent.add(mesh);return mesh;
}
function sign(T,parent,text,w,h,x,y,z){
 const c=document.createElement('canvas');c.width=384;c.height=80;const q=c.getContext('2d');
 q.fillStyle='#263d50';q.fillRect(0,0,384,80);q.strokeStyle='#d8c796';q.lineWidth=4;q.strokeRect(4,4,376,72);
 q.fillStyle='#f8e6b0';q.font='bold 36px Georgia';q.textAlign='center';q.textBaseline='middle';q.fillText(text,192,40,358);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));mesh.name=text;mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function lineMesh(T,parent,name,points,color=PALETTE.ink){
 const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 const line=new T.LineSegments(geometry,new T.LineBasicMaterial({color}));line.name=name;parent.add(line);return line;
}
function polygon(T,parent,name,points,depth,mat,x=0,y=0,z=0){
 const shape=new T.Shape();points.forEach(([a,b],i)=>i?shape.lineTo(a,b):shape.moveTo(a,b));shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});g.translate(0,0,-depth/2);
 const m=new T.Mesh(g,mat);m.name=name;m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m;
}
// Preserve the root Mesh identity and its original nominal dimensions. Every
// visible gate detail is a child, so the existing game removal stays atomic.
export function decoratePlantGate209(T,gate){
 const m=materials(T);
 gate.name='Dairy entrance · enclosed double courtyard doors';
 gate.geometry.dispose();gate.geometry=new T.BoxGeometry(3.78,2.76,.46);
 gate.material=m.steel;gate.userData.factoryArt209='gate';
 const panel=box.bind(null,T,gate);
 for(const side of [-1,1]){
  // Recessed sections sit inside the collidable envelope, seen from either side.
  for(const leaf of [-1,1]){
   const x=leaf*.91;
   panel('Dark recessed upper door field',1.60,1.29,.018,x,.52,side*.238,m.ink);
   panel('Painted lower door field',1.60,1.07,.021,x,-.78,side*.239,m.slate);
   panel('Inset lower door plate',1.43,.86,.016,x,-.79,side*.253,m.steel);
   panel('Lower panel base band',1.52,.07,.018,x,-1.23,side*.26,m.edge);
   // Stylised printed diamond grille in a flat dark inset, not simulation.
   const p=[],x0=x-.77,x1=x+.77,y0=-.1,y1=1.16,z=side*.257;
   for(const dir of [-1,1]){
    for(let a=-1.28;a<=1.82;a+=.22){
     const points=[];
     for(const bx of [x0,x1]){const by=y0+a+dir*(bx-x0);if(by>=y0&&by<=y1)points.push([bx,by,z]);}
     for(const by of [y0,y1]){const bx=x0+(by-y0-a)/dir;if(bx>=x0&&bx<=x1)points.push([bx,by,z]);}
     if(points.length>=2)p.push(points[0],points[1]);
    }
   }
   lineMesh(T,gate,'Printed diagonal grille',p,0x8ba6b0);
   for(const edge of [-1,1])panel('Door panel perimeter',.055,2.53,.025,x+edge*.85,0,side*.254,m.edge);
   panel('Door belt line',1.70,.10,.03,x,-.14,side*.252,m.edge);
   panel('Door head band',1.70,.105,.029,x,1.27,side*.251,m.steel);
   panel('Door lower rail',1.70,.09,.03,x,-1.32,side*.25,m.ink);
  }
  // Strong central vertical seam and broad outer frame explain the silhouette.
  panel('Central door seam',.095,2.66,.033,0,0,side*.252,m.ink);
  for(const x of [-1.835,1.835])panel('Outer steel upright',.11,2.72,.034,x,0,side*.25,m.ink);
  panel('Upper frame',3.76,.13,.035,0,1.325,side*.25,m.ink);
  panel('Lower frame',3.76,.11,.035,0,-1.32,side*.25,m.ink);
 }
 const badge=sign(T,gate,'DAIRY • PRIVATE',1.26,.235,0,-.77,.272);
 badge.name='Dairy entrance plaque';const back=badge.clone();back.rotation.y=Math.PI;back.position.z=-.272;gate.add(back);
 return gate;
}
// Add static, ordinary scenery beside the existing mission gate. These two
// scenery roots are registered through the shared map's usual box() helper.
export function addPlantCourtyard209(T,{scene,box:register,obstacles,plantSite,architectureMat}){
 const m=materials(T),records=[];
 for(const side of [-1,1]){
  const root=register(side*4.03,-27,4.26,.80,2.8,PALETTE.wall);
  const r=obstacles.at(-1);r.fixed=true;r.plantFixture='perimeter';root.name='Dairy pale perimeter • '+(side<0?'west':'east');
  root.geometry.dispose();root.geometry=new T.BoxGeometry(4.18,2.8,.69);
  root.material=architectureMat?.(PALETTE.wall,'concrete')||m.wall;
  root.userData.factoryArt209='perimeter';
  const panel=box.bind(null,T,root);
  panel('Dark plinth',4.26,.34,.80,0,-1.22,0,m.wallShadow);
  panel('Pale shadowed coping',4.26,.15,.80,0,1.325,0,m.cap);
  for(const f of [-1,1]){
   // Offset masonry panel relief; broad slab read survives mobile resolution.
   for(const x of [-1.035,1.035]){
    panel('Recessed wall panel',1.91,1.90,.018,x,-.04,f*.355,m.wallShadow);
    panel('Raised pale masonry panel',1.83,1.82,.025,x,-.04,f*.369,m.wall);
    panel('Lower masonry joint',1.83,.035,.012,x,-.55,f*.388,m.wallShadow);
    panel('Upper masonry joint',1.83,.035,.012,x,.43,f*.388,m.wallShadow);
    panel('Engraved vertical joint',.025,.92,.012,x+.48,-.02,f*.388,m.wallShadow);
   }
   panel('Wall vertical center relief',.14,2.56,.055,0,-.02,f*.367,m.wallShadow);
   for(const x of [-2.035,2.035])panel('Wall end relief',.16,2.56,.055,x,-.02,f*.367,m.wallShadow);
  }
  records.push(r);
 }
 plantSite.perimeter=records;
 return records;
}
// Rebuild the two raised factory roofs as a dark ink silhouette with bands of
// warm windows on both long sides, instead of a single directional sawtooth.
export function buildFactoryRoof209(T,wing,side){
 const p=wing.roof,m=materials(T),panel=box.bind(null,T,p);
 p.clear();p.name='Dairy inked monitor roof · visibility cutaway';
 // Flat eaves, then a broad stepped profile. No roof details enter the
 // playable aisle; all are attached to the existing hideable roof root.
 panel('Monolithic eave slab',7.22,.23,13.10,0,.09,0,m.ink);
 panel('Lower roof field',6.9,.16,12.78,0,.22,0,m.slate);
 for(const f of [-1,1]){
  panel('Deep perimeter cornice',.22,.30,13.12,f*3.49,.20,0,m.ink);
  panel('Low roof perimeter end cap',7.10,.25,.23,0,.20,f*6.43,m.ink);
  for(let j=0;j<10;j++)panel('Cool roof standing seam',.068,.055,1.95,f*2.38,.335,-5.75+j*1.25,m.steel);
 }
 const monitor=polygon(T,p,'Raised monitor profile',[[-2.20,.28],[-2.20,1.75],[0,2.12],[2.20,1.75],[2.20,.28]],11.9,m.slate,0,0,-.1);
 monitor.material=m.slate;
 for(const f of [-1,1]){
  // Two independent lit bands with deeply inked framing evoke the panels.
  for(const y of [.79,1.38]){
   panel('Deep clerestory surround',.15,.56,11.75,f*2.22,y,-.10,m.ink);
   for(let i=0;i<12;i++){
    const z=-5.46+i*.975;
    panel('Luminous clerestory pane',.075,.43,.90,f*2.32,y,z,m.lit);
    panel('Window dark mullion',.08,.43,.035,f*2.37,y,z,m.ink);
   }
   panel('Clerestory sill',.26,.075,11.99,f*2.27,y-.29,-.10,m.edge);
  }
  panel('Monitor edge coping',.27,.12,12.16,f*2.24,1.83,-.1,m.ink);
  const roofFlank=panel('Pitched monitor roof sheet',2.35,.15,12.12,f*1.13,1.97,-.1,m.ink);roofFlank.rotation.z=-f*.169;
  // Broad segmented roof panel system, on the existing hideable roof,
  // with raised raised clerestory pilasters separating the graphic bays.
  for(let j=0;j<6;j++){const zz=-5.18+j*2.02;
   const sheet=panel('Dairy raised roof panel',2.09,.065,1.88,f*1.12,2.06,-.1+zz,m.steel);sheet.rotation.z=-f*.169;
   panel('Recessed monitor pilaster',.21,1.45,.14,f*2.27,1.08,zz,m.edge);
  }
  for(const z of [-5.90,5.70])panel('Deep corner monitor buttress',.32,1.56,.38,f*2.19,1.05,z,m.ink);
 }
 panel('Monitor ridge',.18,.13,12.23,0,2.18,-.1,m.edge);
 // Two contrasting end masses inside the existing roof envelope. The
 // wing's silhouette still reads as a single joined dairy complex.
 for(const f of [-1,1]){
  polygon(T,p,'Tiered monitor end gable',[[-2.18,0],[-2.18,.82],[-1.40,1.25],[1.40,1.25],[2.18,.82],[2.18,0]],.10,side<0?m.wallShadow:m.steel,0,.78,f*5.97);
  panel('Monitor gable glazed inset',2.43,.30,.09,0,1.70,f*6.035,m.ink);
  for(let i=-2;i<=2;i++)panel('Monitor high pane',.38,.22,.075,i*.44,1.70,f*6.09,m.lit);
 }
 // Front & rear endcaps give the approach its period silhouette.
 for(const f of [-1,1]){
  panel('Raised end silhouette',5.08,.53,.20,0,.48,f*6.44,m.ink);
  panel('Pale end coping',5.17,.095,.28,0,.77,f*6.47,m.edge);
  panel('Front high-window surround',4.15,.50,.12,0,1.08,f*5.96,m.ink);
  for(let i=0;i<7;i++)panel('End clerestory pane',.52,.39,.055,-1.77+i*.59,1.08,f*6.04,m.lit);
  const label=sign(T,p,side<0?'KING’S CROSSING':'PROCESSING HALL',4.59,.36,0,.48,f*6.57);
  if(f<0)label.rotation.y=Math.PI;
 }
 wing.roof.userData.factoryArt209='monitor clerestory';
}

// A raised architectural connector joins both fictional processing halls.
// Replace the previous isolated utility bars with a visually complete span.
export function createPlantOverhead209(T,scene){
 const p=new T.Group();p.name='Dairy illustrated overhead connector';p.position.set(0,5.65,-39.20);scene.add(p);
 const m=materials(T),panel=box.bind(null,T,p);
 panel('Deep connector silhouette',12.25,1.00,1.03,0,.52,0,m.slate);
 panel('Dark lower bridge soffit',12.45,.16,1.20,0,.03,0,m.ink);
 panel('Upper coping',12.45,.15,1.23,0,1.08,0,m.ink);
 for(const side of [-1,1]){
  panel('Framed bridge window band',11.95,.57,.12,0,.59,side*.54,m.ink);
  for(let i=0;i<15;i++){
   const x=-5.60+i*.8;panel('Connector high window',.72,.43,.06,x,.60,side*.61,m.lit);
  }
  panel('Pale lower connector sill',12.30,.095,.12,0,.24,side*.60,m.edge);
  for(const x of [-5.99,5.99])panel('Connector end surround',.17,1.0,.15,x,.53,side*.55,m.edge);
 }
 return p;
}
