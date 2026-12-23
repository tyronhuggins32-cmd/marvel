import {createTownTree} from './environment-polish.js?v=176';
import {buildTrafficVehicle,PERIOD_TRAFFIC} from './vehicle-models.js?v=156';

// Source of truth for the actual full free-roam King’s Crossing geometry.
// Extracted from the original hero world; no second simplified map.
export const SHARED_TOWN_WORLD_ID='kings-crossing-free-roam-167';
export const APPROACH_ROAD={x:0,z:70,w:8,d:12};
export function createSharedTownWorld(T,scene,{mobileRender=false,heroFeatures=true}={}){
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.76});const ground=new T.Mesh(new T.PlaneGeometry(144,144),mat(0x9aa8a1));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);const grid=new T.GridHelper(144,144,0x667d78,0x889c96);grid.position.y=.012;scene.add(grid);grid.material.transparent=true;grid.material.opacity=.24;
const obstacles=[];function box(x,z,w,d,h,color){let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);obstacles.push({x,z,w,d,h,mesh:m,damage:0});return m}

ground.material.color.set(0x78885d);grid.visible=false;
const palette=new Map();function envMat(c){if(!palette.has(c))palette.set(c,mat(c));return palette.get(c)}
function prop(geo,color,x,y,z,parent=scene){let m=new T.Mesh(geo,envMat(color));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function slab(x,z,w,d,y,c){return prop(new T.BoxGeometry(w,.06,d),c,x,y,z)}
const streetSurfaces=[];function road(x,z,w,d){streetSurfaces.push({x,z,w,d});const m=slab(x,z,w,d,.035,0x41464b),g=m.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){if(n.getY(i)>.8)uv.setXY(i,(p.getX(i)+x)/4,(p.getZ(i)+z)/4);}uv.needsUpdate=true;return m;}
function roadPaint(x,z,w,d,c){let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:c,roughness:.96,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.position.set(x,.068,z);m.receiveShadow=true;m.castShadow=false;scene.add(m);return m;}
// The public road ends at the old plant forecourt and continues around its
// outside perimeter. The central approach is a private service driveway.
road(0,21.5,10,85);road(0,-57,8,18);road(0,70,8,12);
road(0,-18,76,7);road(0,15,76,6);
road(-23,-1.5,6,33);road(23,-1.5,6,33);
road(-38,-16.5,5,63);road(38,-16.5,5,63);

for(let s of [-1,1]){slab(s*6.3,22.25,2.4,83.5,.09,0xb9b5a7);slab(s*5.2,-57,2.0,18,.09,0xb9b5a7);for(let z=-19;z<63;z+=2){if(Math.abs(z+18)<4||Math.abs(z-15)<3||Math.abs(z-55)<3)continue;slab(s*5.08,z,.18,1.95,.12,0xc6c1b3)}}
for(let z=-16;z<64;z+=5){if(Math.abs(z+18)<5||Math.abs(z-15)<4||Math.abs(z-55)<4)continue;roadPaint(0,z,.13,2.1,0xd9b65c)}
const finishCache=new Map();function houseFinish(kind){let key="hq2:"+kind;if(finishCache.has(key))return finishCache.get(key);let c=document.createElement("canvas");c.width=c.height=512;let q=c.getContext("2d");let seed=23987;for(let i=0;i<kind.length;i++)seed=Math.imul(seed^kind.charCodeAt(i),1664525)>>>0;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);q.fillStyle=({siding:"#e0dcd4",brick:"#e0ccbf",stone:"#d3d2cb",shingle:"#aba29a",wood:"#d7bea0",plaster:"#d9d6d0",concrete:"#bbb9af"}[kind]||"#d5d0c7");q.fillRect(0,0,512,512);if(kind==="siding"||kind==="wood"){for(let y=0;y<512;y+=21){q.fillStyle="rgba(20,23,22,.17)";q.fillRect(0,y,512,2);q.fillStyle="rgba(255,255,255,.22)";q.fillRect(0,y+3,512,2);if(kind==="wood")for(let n=0;n<13;n++){q.fillStyle="rgba(50,37,26,.075)";q.fillRect(rnd()*512,y+4+rnd()*12,8+rnd()*42,1)}}}if(kind==="brick"||kind==="stone"){const w=kind==="brick"?82:124,hh=kind==="brick"?31:58;for(let y=0;y<512;y+=hh){const off=Math.floor(y/hh)%2?w/2:0;for(let x=-w;x<512;x+=w){let xx=x+off;q.fillStyle="rgba(255,255,255,"+(.03+.11*rnd())+")";q.fillRect(xx+2,y+2,w-4,hh-4);q.fillStyle="rgba(49,42,40,.23)";q.fillRect(xx,y,w,2);q.fillRect(xx,y,2,hh)}}}if(kind==="shingle"){for(let y=0;y<512;y+=24){for(let x=-52;x<512;x+=52){let xx=x+(Math.floor(y/24)%2)*26;q.fillStyle="rgba(25,24,26,.18)";q.fillRect(xx,y+20,50,3);q.fillRect(xx,y,2,21);q.fillStyle="rgba(255,255,255,.12)";q.fillRect(xx+2,y+3,47,2)}}}for(let n=0;n<7400;n++){q.fillStyle=rnd()>.5?"rgba(255,255,255,.035)":"rgba(0,0,0,.035)";q.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*3)}let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;finishCache.set(key,t);return t}
// Architectural detailing is deliberately attached to each house and not a structural collider.
const architectureMaterials=new Map();function architectureMat(color,kind){const id=color+":"+kind;if(architectureMaterials.has(id))return architectureMaterials.get(id);let m=envMat(color).clone();if(kind){m.map=houseFinish(kind);m.roughness=kind==="shingle"?.94:.84;m.metalness=0;m.needsUpdate=true}architectureMaterials.set(id,m);return m}
function detailMesh(parent,geometry,material,x,y,z){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;parent.add(m);return m}
// Shared detailed geometry avoids per-house buffer duplication.
const architecturalBoxes=new Map();function architecturalBox(w,h,d){const k=w+":"+h+":"+d;if(!architecturalBoxes.has(k))architecturalBoxes.set(k,new T.BoxGeometry(w,h,d));return architecturalBoxes.get(k)}
// Residential plots have stable ownership for gameplay and coherent materials.
// The actual layout is modular but window openings, porch posts, frames, roof
// trim and furniture are separate model elements rather than painted blocks.
const townHomes=[],townResidents=[],houseLots=[],shopSites=[];
const HOME_STYLES=[
 {name:'clapboard cottage',wall:0xd2c4a5,trim:0xefe1c6,roof:0x6a5147,kind:'siding',door:0x755644,accent:0x765d48},
 {name:'brick house',wall:0xb57862,trim:0xe1d0b2,roof:0x575c5c,kind:'brick',door:0x72513d,accent:0x697d79},
 {name:'ranch bungalow',wall:0xd8cfb7,trim:0xf2e6d0,roof:0x697481,kind:'plaster',door:0x5a6e63,accent:0x8d7656},
 {name:'timber bungalow',wall:0xb9a784,trim:0xe9dec8,roof:0x87685b,kind:'wood',door:0x655849,accent:0x796f62},
 {name:'stone cottage',wall:0xa4a59d,trim:0xddd4b8,roof:0x52565b,kind:'stone',door:0x786252,accent:0x64584e}
];
function claimResidence(home,oldChildren,obstacleStart){
 for(const o of scene.children)if(!oldChildren.has(o)&&!home.visualRoots.includes(o)){
  o.userData.residenceId=home.id;home.visualRoots.push(o);
 }
 for(const o of obstacles.slice(obstacleStart))if(!home.colliderRecords.includes(o)){
  o.residenceId=home.id;home.colliderRecords.push(o);
 }
}
function makeResidenceRubble(home,style){
 const group=new T.Group();group.name='Broken cosmetic fragments • '+home.id;group.userData.residenceRubble=home.id;group.visible=false;
 const vertices=[],colors=[];let seed=8179+home.id.split('-').at(-1)*3907,random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const palette=[style.wall,style.trim,style.roof,0x98806c,0xb9a692].map(c=>new T.Color(c));
 function tri(a,b,c,color){for(const v of [a,b,c]){vertices.push(...v);colors.push(color.r,color.g,color.b);}}
 for(let i=0;i<30;i++){
  const angle=random()*Math.PI*2,r=.36+random()*2.5,x=Math.cos(angle)*r,z=Math.sin(angle)*r*.82;
  const sides=4+Math.floor(random()*3),rx=.12+random()*.36,rz=.11+random()*.32,top=.055+random()*.20,rot=random()*Math.PI*2;
  const low=[],high=[],c=palette[Math.floor(random()*palette.length)].clone().multiplyScalar(.82+random()*.13);
  for(let j=0;j<sides;j++){const a=j/sides*Math.PI*2+rot,scale=.73+random()*.35,px=x+Math.cos(a)*rx*scale,pz=z+Math.sin(a)*rz*scale;low.push([px,.013,pz]);high.push([px*.985+x*.015,top*(.69+random()*.31),pz*.985+z*.015]);}
  const mid=[x,top,z];for(let j=0;j<sides;j++){const k=(j+1)%sides;tri(mid,high[k],high[j],c);tri(low[j],high[j],high[k],c);tri(low[j],high[k],low[k],c);}
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.computeVertexNormals();geom.computeBoundingSphere();
 const rubble=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,color:0xffffff,roughness:.97,side:T.DoubleSide}));rubble.receiveShadow=true;rubble.castShadow=false;group.add(rubble);group.position.set(home.x,0,home.z);scene.add(group);home.rubbleRoot=group;
}
function claimLotAccessory(o,x,z,kind){
 const candidates=townHomes.filter(h=>!h.collapsed&&x>=h.lotBounds.minX&&x<=h.lotBounds.maxX&&z>=h.lotBounds.minZ&&z<=h.lotBounds.maxZ);
 candidates.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));const h=candidates[0];if(!h)return false;
 o.userData.residenceId=h.id;o.userData.residenceAccessory=kind;if(!h.visualRoots.includes(o))h.visualRoots.push(o);return true;
}
// One contiguous collision wall record, with actual model holes for the
// glazed window assembly. Glass remains a closed surface; doorway gaps do not.
function glazedWall(parent,span,thick,height,alongZ,windowCenters,style){
 const positions=[],normals=[],uvs=[];
 function panel(a,b,lo,hi){if(b-a<.015||hi-lo<.015)return;const width=b-a,h=hi-lo;
  const g=new T.BoxGeometry(alongZ?thick:width,h,alongZ?width:thick).toNonIndexed();
  const mid=(a+b)/2,cy=(lo+hi)/2-height/2;g.translate(alongZ?0:mid,cy,alongZ?mid:0);
  const p=g.attributes.position.array,n=g.attributes.normal.array;
  for(let i=0;i<p.length;i+=3){positions.push(p[i],p[i+1],p[i+2]);normals.push(n[i],n[i+1],n[i+2]);const u=Math.abs(n[i])>.5?p[i+2]:p[i];uvs.push(u/2+.5,p[i+1]/2+.5);}g.dispose();
 }
 const centers=[...windowCenters].sort((a,b)=>a-b);const ww=1.20,low=1.03,high=2.34;
 panel(-span/2,span/2,0,low);panel(-span/2,span/2,high,height);
 let a=-span/2;for(const c of centers){panel(a,c-ww/2,low,high);a=c+ww/2;}panel(a,span/2,low,high);
 if(!centers.length){panel(-span/2,span/2,low,high);}
 const merged=new T.BufferGeometry();merged.setAttribute('position',new T.Float32BufferAttribute(positions,3));merged.setAttribute('normal',new T.Float32BufferAttribute(normals,3));merged.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));merged.computeBoundingBox();merged.computeBoundingSphere();
 parent.geometry.dispose();parent.geometry=merged;parent.material=architectureMat(style.wall,style.kind);
 const trim=architectureMat(style.trim),glazing=new T.MeshStandardMaterial({color:0x78a0b8,metalness:.08,roughness:.19,transparent:true,opacity:.32,side:T.DoubleSide,depthWrite:false});
 function frame(c,y,w,h,d,material,offset=0){return detailMesh(parent,architecturalBox(alongZ?d:w,h,alongZ?w:d),material,alongZ?offset:c,y-height/2,alongZ?c:offset);}
 for(const c of windowCenters){
  frame(c,(low+high)/2,ww-.09,high-low-.08,.02,glazing);
  for(const end of [-1,1]){frame(c+end*(ww/2+.023),(low+high)/2,.095,high-low+.12,thick+.12,trim);frame(c,(end<0?low:high),ww+.17,.10,thick+.12,trim);}
  frame(c,(low+high)/2,.058,high-low,.13,trim);frame(c,(low+high)/2,ww,.055,.13,trim);
  frame(c,low-.09,ww+.26,.13,thick+.31,architectureMat(0x9f9280,'stone'));
 }
}
function house(x,z,i){
 if(houseLots.some(q=>Math.abs(q.x-x)<10&&Math.abs(q.z-z)<9))return;
 const oldChildren=new Set(scene.children),obstacleStart=obstacles.length;
 houseLots.push({x,z});const s=x>0?-1:1,style=HOME_STYLES[i%HOME_STYLES.length];
 const rear=Math.abs(x)>54?7.75:Math.abs(x)>30?3.44:6.25,frontage=6.10;
 const home={id:'residence-'+String(townHomes.length+1).padStart(2,'0'),lotBounds:{minX:x-(s<0?frontage:rear),maxX:x+(s>0?frontage:rear),minZ:z-4.34,maxZ:z+4.34},x,z,side:s,walls:[],roof:null,layout:i%4,style:style.name,inspected:false,clue:i%4,
 bounds:{minX:x-3.32,maxX:x+3.32,minZ:z-3.03,maxZ:z+3.03},visualRoots:[],colliderRecords:[]};
 const trim=architectureMat(style.trim),wood=architectureMat(0x8e6e51,'wood'),dark=architectureMat(0x51443c),masonry=architectureMat(0xa29480,'stone'),roofMat=architectureMat(style.roof,'shingle');
 const put=(parent,w,h,d,material,X,Y,Z)=>detailMesh(parent,architecturalBox(w,h,d),material,X,Y,Z);
 function wall(a,b,w,d,centers){const m=box(a,b,w,d,3.4,style.wall);const o=obstacles.at(-1);home.walls.push(o);glazedWall(m,Math.max(w,d),Math.min(w,d),3.4,d>w,centers,style);return o;}
 wall(x-s*3.2,z,.25,6,[-1.55,1.55]);
 wall(x,z-2.9,6.6,.25,[-1.55,1.55]);
 wall(x,z+2.9,6.6,.25,[-1.55,1.55]);
 wall(x+s*3.2,z-1.83,.25,2.34,[0]);
 wall(x+s*3.2,z+1.83,.25,2.34,[0]);
 // Every house uses the same walkable roof profile as the hero physics.
 const roof=new T.Group();roof.name='Residence roof';roof.position.set(x,3.4,z);scene.add(roof);home.roof=roof;
 for(const k of [-1,1]){
  const panel=put(roof,7.14,.18,3.65,roofMat,0,.72,k*1.62);panel.rotation.x=k*.39;
  put(roof,7.28,.19,.14,trim,0,.02,k*3.30);
  put(roof,7.32,.10,.12,dark,0,-.035,k*3.36);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([k*3.3,0,-3.15,k*3.3,0,3.15,k*3.3,1.40,0],3));g.computeVertexNormals();
  const gable=new T.Mesh(g,new T.MeshStandardMaterial({color:style.wall,side:T.DoubleSide}));roof.add(gable);
  for(let t=0;t<4;t++){const z0=k*(.70+t*.63),y0=1.40-Math.abs(z0)*.41;put(roof,.10,.11,.11,trim,k*3.33,y0,z0);}
 }
 put(roof,7.32,.16,.23,roofMat,0,1.46,0);
 if(i%3!==0){put(roof,.74,1.21,.62,architectureMat(0xa76e57,'brick'),1.85,1.38,-.86);put(roof,.91,.13,.79,masonry,1.85,2.05,-.86);}
 if(i%5===2){const dormer=new T.Group();dormer.position.set(-.95,1.12,-1.58);roof.add(dormer);put(dormer,1.23,.95,.40,trim,0,.15,0);put(dormer,.94,.66,.08,architectureMat(0x688799),0,.18,-.24);put(dormer,1.36,.13,.72,roofMat,0,.68,0);}
 // A real hinged door, jambs and transom connect the actual opening.
 const door=new T.Group();door.name='Residence entry door';door.position.set(x+s*3.2,0,z-.64);scene.add(door);home.door=door;
 put(door,.10,2.13,1.25,architectureMat(style.door,'wood'),0,1.07,.63);
 for(const y of [.43,1.12]){put(door,.14,.48,.88,wood,0,y,.63);put(door,.15,.40,.76,architectureMat(style.door),0,y,.63);}
 if(i%3===1)put(door,.14,.44,.72,architectureMat(0x66888e),0,1.77,.63);else put(door,.14,.42,.86,wood,0,1.75,.63);
 const knob=new T.Mesh(new T.SphereGeometry(.047,8,6),architectureMat(0xbea063));knob.position.set(s*.091,1.05,1.13);door.add(knob);
 const deco=new T.Group();deco.name='Residence exterior details';deco.position.set(x,0,z);scene.add(deco);home.decor=deco;
 const indoor=new T.Group();indoor.name='Residence interior furnishings';indoor.position.set(x,0,z);scene.add(indoor);home.indoor=indoor;
 // Raised stone/wood steps and flush walkable porch. All exterior decoration
 // belongs to this plot, with no duplicated rows floating outside its lot.
 put(deco,6.54,.12,5.95,masonry,0,-.025,0);
 put(deco,6.25,.045,5.65,architectureMat(0xb39069,'wood'),0,.054,0);
 for(const side of [-1,1]){
  for(const end of [-1,1]){put(deco,.18,3.19,.18,trim,side*3.23,1.65,end*2.88);}
  put(deco,.15,.17,5.77,trim,side*3.22,.26,0);
  const pipe=detailMesh(deco,new T.CylinderGeometry(.045,.045,2.85,8),dark,side*3.29,1.48,side*2.72);pipe.castShadow=true;
 }
 for(const end of [-1,1]){put(deco,6.58,.18,.15,trim,0,.26,end*2.93);}
 put(deco,.29,1.18,1.37,architectureMat(style.wall,style.kind),s*3.20,2.79,0);
 for(const k of [-1,1])put(deco,.23,2.20,.13,trim,s*3.31,1.09,k*.72);
 put(deco,.32,.13,1.60,trim,s*3.31,2.22,0);
 put(deco,1.61,.14,2.65,masonry,s*4.03,.07,0);
 for(let j=0;j<3;j++)put(deco,.55,.07,1.74+j*.29,masonry,s*(4.05+j*.41),.125-j*.025,0);
 if(i%5!==2){
  const porch=put(deco,1.67,.18,2.75,roofMat,s*4.10,2.65,0);porch.rotation.z=s*-.095;
  for(const k of [-1,1]){put(deco,.12,2.48,.12,trim,s*4.71,1.35,k*1.22);put(deco,.24,.14,.24,masonry,s*4.71,.12,k*1.22);}
  for(const k of [-1,1]){const sideRail=put(deco,1.17,.09,.10,trim,s*4.12,.68,k*1.19);for(let j=0;j<4;j++)put(deco,.055,.6,.055,trim,s*(3.51+j*.30),.37,k*1.19);}
 }else{
  put(deco,1.28,.17,2.65,roofMat,s*3.87,2.45,0);for(const k of [-1,1])put(deco,.18,.59,.18,trim,s*4.28,2.15,k*1.08);
 }
 // Façade shutters are three-dimensional. Keep their silhouette distinct by style.
 for(const k of [-1,1]){
  if(i%5!==1){for(const off of [-.84,.84]){const shutter=put(deco,.10,1.42,.27,architectureMat(style.accent),s*3.36,1.68,k*1.83+off);for(let j=0;j<6;j++)put(shutter,.024,.032,.22,trim,0,-.52+j*.20,0);}}
  put(deco,.38,.20,.74,architectureMat(0x866751),s*3.43,.28,k*2.16);for(let j=0;j<3;j++){const leaf=detailMesh(deco,new T.IcosahedronGeometry(.16,0),architectureMat([0x517744,0x68864e,0x9b9c53][j]),s*3.44,.51,k*2.16+(j-1)*.20);leaf.scale.set(.86,1.2,1.1);}
  put(deco,.13,.34,.16,dark,s*3.49,2.50,k*1.18);put(deco,.13,.21,.16,architectureMat(0xe9c993),s*3.54,2.50,k*1.18);
 }
 // Lot path, planted front beds, address plate and mailbox.
 put(deco,2.14,.045,1.55,masonry,s*5.08,.07,0);
 for(const k of [-1,1]){
  put(deco,2.65,.036,1.53,architectureMat(0x677c4d),s*4.75,.025,k*2.12);
  const bush=detailMesh(deco,new T.IcosahedronGeometry(.43,1),architectureMat(k>0?0x55784b:0x698852),s*5.0,.34,k*2.64);bush.scale.set(1.14,.63,1.24);
 }
 put(deco,.08,.77,.08,dark,s*5.28,.40,-1.32);put(deco,.31,.29,.25,architectureMat(style.accent),s*5.28,.88,-1.32);
 const addressCanvas=document.createElement('canvas');addressCanvas.width=128;addressCanvas.height=64;const address=addressCanvas.getContext('2d');address.fillStyle='#49535b';address.fillRect(0,0,128,64);address.font='bold 31px sans-serif';address.fillStyle='#f3e7ce';address.textAlign='center';address.textBaseline='middle';address.fillText(String(110+townHomes.length*7),64,33);
 const plaque=new T.Mesh(new T.PlaneGeometry(.36,.18),new T.MeshBasicMaterial({map:new T.CanvasTexture(addressCanvas),side:T.DoubleSide}));plaque.position.set(s*3.43,1.60,-1.12);plaque.rotation.y=s*Math.PI/2;deco.add(plaque);
 // Deliberate walkable interior with room divider and furniture confined to
 // perimeter. Collision records remain available to both player modes.
 const [dx,dz,dw,dd]=[[-1.85,.43,1.85,.15],[-1.75,-.72,2.2,.15],[-1.45,.9,2.3,.15],[-1.95,-1.05,1.7,.15]][i%4];
 const partition=box(x+s*dx,z+dz,dw,dd,2.30,0xc7b9a6);home.partition=obstacles.at(-1);partition.material=architectureMat(0xc7b9a6,'plaster');
 for(const side of [-1,1]){put(indoor,6.16,.10,.09,trim,0,.20,side*2.73);put(indoor,.09,.10,5.36,trim,side*3.03,.20,0);}
 const rug=detailMesh(indoor,new T.PlaneGeometry(1.8,1.88),architectureMat([0xa66e59,0x758880,0xb49a77,0x85728a][i%4]),.12,.088,.25);rug.rotation.x=-Math.PI/2;
 function furniture(x0,z0,w,d,h,color,label){const m=box(x+x0,z+z0,w,d,h,color);m.name=label;m.material=architectureMat(color,'wood');return m;}
 const sofa=furniture(-s*1.9,2.19,1.90,.65,.48,[0x6c7e85,0x8b765e,0x738267,0x8b6765][i%4],'Low settee');
 sofa.material=architectureMat([0x6c7e85,0x8b765e,0x738267,0x8b6765][i%4]);
 put(sofa,1.88,.65,.20,sofa.material,0,.33,.23);for(let k of [-1,1]){put(sofa,.23,.23,.62,sofa.material,k*.83,.31,0);put(sofa,.82,.13,.51,architectureMat(0xb9b3a4),k*.42,.29,-.04);}
 const dresser=furniture(-s*2.61,-1.7,.55,1.09,.76,0x816447,'Wood cabinet');for(let j=0;j<3;j++)put(dresser,.08,.21,.89,wood,s*.31,-.24+j*.24,0);
 if(i%4===1||i%4===3){
  const counter=furniture(-s*2.43,.55,.70,1.09,.86,0x9ea69c,'Kitchen counter');put(counter,.77,.07,1.14,architectureMat(0xd7d9cf),0,.46,0);put(counter,.31,.055,.35,architectureMat(0x647a7f),0,.50,.27);
 }else{
  const bed=furniture(-s*1.53,-1.88,1.23,1.48,.35,0x6e827a,'Bed frame');put(bed,1.20,.20,1.43,architectureMat(0xe1d4c2),0,.27,0);put(bed,1.18,.12,.89,architectureMat(0x78918f),0,.40,.15);put(bed,1.24,.56,.12,wood,0,.42,-.69);put(bed,.49,.10,.38,trim,0,.41,-.48);
 }
 put(indoor,.07,.67,.95,wood,s*3.04,1.78,-.51);put(indoor,.075,.50,.77,architectureMat(0xb0baa6),s*2.99,1.78,-.51);
 detailMesh(indoor,new T.CylinderGeometry(.038,.055,1.2,8),dark,-s*.66,.72,2.51);
 detailMesh(indoor,new T.ConeGeometry(.30,.31,12),architectureMat(0xe4c893),-s*.66,1.44,2.51);
 claimResidence(home,oldChildren,obstacleStart);townHomes.push(home);makeResidenceRubble(home,style);
}
for(let s of [-1,1])for(let i=0;i<3;i++)house(s*32,9-i*10,i+(s>0?1:0));for(let s of [-1,1])for(let i=0;i<2;i++)house(s*27,29+i*12,i+2);for(const s of [-1,1])for(const x of [19,27]){const walk=slab(s*x,0,1.5,27.5,.09,0xb9b5a7);walk.userData.publicInfrastructure=true;}
function tree(x,z,k){const g=createTownTree(T,Math.abs(Math.round(k*8101+x*41+z*17))+1,mobileRender);g.position.set(x,0,z);scene.add(g);if(!claimLotAccessory(g,x,z,'yard tree'))g.userData.publicInfrastructure=true;return g;}
for(let s of [-1,1])for(let i=0;i<8;i++)tree(s*43,-14+i*4,i);
for(let s of [-1,1])for(let z=-10;z<=10;z+=10){prop(new T.CylinderGeometry(.07,.1,4,8),0x555b59,s*5.7,2,z);prop(new T.BoxGeometry(.65,.12,.25),0xe2d9b7,s*5.45,4,z)}
// Residential streetscape: parked cars, front lawns and utility poles.

/* Six original road-car silhouettes inspired by real automotive proportions.
   All geometry is local to the car root; parked and moving vehicles share assets. */
const ROAD_CAR_TYPES=PERIOD_TRAFFIC;
function buildRoadCar(type=0,color=0x60778b){
 const car=buildTrafficVehicle(T,ROAD_CAR_TYPES[((type%6)+6)%6],color);
 car.traverse(o=>{if(o.isMesh)o.userData.vehicleSurface=true});
 return car;
}
const streetCars=[];let parkedIndex=0;for(let s of [-1,1])for(let z of [-1,5,11]){const type=parkedIndex++,x=s*4.18,c=[0x526b79,0x8b493b,0xb8b1a0,0x4e684d,0xb19a70,0x6e5968][type];const car=buildRoadCar(type,c);car.position.set(x,0,z);scene.add(car);for(const edge of [-1,1])roadPaint(x,z+edge*2.75,1.75,.075,0xd1c7a9);roadPaint(x+s*1.03,z,.07,5.5,0xd1c7a9);const o={x,z,w:ROAD_CAR_TYPES[type].width,d:ROAD_CAR_TYPES[type].length,h:1.6,mesh:car,damage:0};obstacles.push(o);streetCars.push({m:car,o,y:0,car:true,flight:null})}
// Roadside details: utility poles, lamp glass, kerb cuts, garden beds and drains.
for(let s of [-1,1])for(let z of [-12,-1,10]){const pole=prop(new T.CylinderGeometry(.058,.09,3.85,10),0x68717a,s*6.13,1.93,z);
 prop(new T.BoxGeometry(.72,.13,.35),0x747b79,s*5.82,3.84,z);prop(new T.BoxGeometry(.58,.08,.22),0xf3dca0,s*5.8,3.75,z);
 for(let k of [-1,1])prop(new T.BoxGeometry(.18,.025,.42),0x51585a,s*5.2,.115,z+k*1.0)}
// Main street shops and civic square, aligned to the street frontage.
function shop(x,z,w,d,color,name){
 const s=Math.sign(x),style={wall:color,trim:0xe7d5b8,roof:0x696059,kind:'brick',door:0x6c5947,accent:0x806d58};
 const front=x-s*w/2,back=x+s*w/2,doorWidth=1.35;
 const put=(w,h,d,c,X,Y,Z,parent=scene)=>prop(new T.BoxGeometry(w,h,d),c,X,Y,Z,parent);
 const side1=box(back,z,.24,d,3.35,color),side2=box(x,z-d/2,w,.24,3.35,color),side3=box(x,z+d/2,w,.24,3.35,color);
 glazedWall(side1,d,.24,3.35,true,[-1.5,1.5],style);glazedWall(side2,w,.24,3.35,false,[-1.3,1.3],style);glazedWall(side3,w,.24,3.35,false,[-1.3,1.3],style);
 for(const k of [-1,1]){
  const span=(d-doorWidth)/2,o=box(front,z+k*(doorWidth/2+span/2),.26,span,3.35,color);
  glazedWall(o,span,.26,3.35,true,[0],style);
 }
 put(w+.24,.20,d+.28,0x66584e,x,3.45,z);put(w+.36,.15,d+.34,0xb8a58e,x,3.66,z);
 put(.26,.66,doorWidth+.24,color,front,2.95,z);
 for(const end of [-1,1]){
  put(.30,2.2,.11,0xe9d4b2,front-s*.14,1.10,z+end*(doorWidth/2+.04));
  put(.18,2.23,.14,0x59483b,front-s*.80,1.12,z+end*(d/2-.38));
 }
 put(.31,.12,doorWidth+.28,0xe9d4b2,front-s*.14,2.23,z);
 put(1.6,.085,doorWidth+.36,0xb69d80,front-s*.45,.07,z);
 put(w-.12,.04,d-.12,0xb8a084,x,.025,z);
 const awning=put(1.31,.15,d*.9,name==='CAFÉ'?0x9c6655:0x8d6d56,front-s*.63,2.71,z);awning.rotation.z=s*.09;
 for(let j=0;j<7;j++)put(.1,.15,d*.9/7,j%2?0xe2d1af:0x855e50,front-s*1.24,2.58,z-d*.45+(j+.5)*d*.9/7);
 const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d');q.fillStyle='#e9dfc4';q.fillRect(0,0,512,96);q.fillStyle='#283b49';q.font='bold 52px serif';q.textAlign='center';q.textBaseline='middle';q.fillText(name,256,48);const sign=new T.Mesh(new T.PlaneGeometry(d*.83,.52),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide}));sign.position.set(front-s*.18,3.15,z);sign.rotation.y=-s*Math.PI/2;scene.add(sign);
 const counter=box(x+s*(w*.29),z-.85,.68,1.90,.92,0x8f7357);put(.78,.075,1.98,0xd1b995,0,.49,0,counter);
 for(let i=0;i<3;i++){const shelf=put(.34,.10,1.44,0x936f4e,x+s*(w*.42),.29+i*.53,z+1.32);for(let k=0;k<4;k++)put(.20,.24,.20,[0xc9bc9c,0x758a7e,0xb6886d,0xb9b8b5][(i+k)%4],0,.16,(k-1.5)*.30,shelf);}
 shopSites.push({x,z,w,d,name,entrance:{x:front,z},bounds:{minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2}});
}
// Central civic shops use the exact same landmark meshes as Sharon’s town.
slab(0,10,12,6,.075,0xb5ad9c);for(let s of [-1,1]){slab(s*8,10,4,5,.07,0x718550);tree(s*8,10,s+2);prop(new T.BoxGeometry(1.8,.12,.55),0x795b40,s*5, .55,11);for(let k of [-1,1])prop(new T.BoxGeometry(.12,.55,.12),0x44484a,s*5+k*.65,.27,11)}for(let s of [-1,1]){slab(s*30,-34,10,13,.04,0x82916a);for(let j=0;j<3;j++)tree(s*(23+j*4),-42,j)}

// v1.45 town extension. 144x144 playable metres instead of 100x100.
const explorationItems=[],rooftopChecks=[],explorationStats={homes:0,clues:0,air:0};
const roadLinks=[
 {x:50,z:-18,w:44,d:7},{x:-50,z:-18,w:44,d:7},
 {x:50,z:15,w:44,d:6},{x:-50,z:15,w:44,d:6},
 {x:47,z:0,w:6,d:114},{x:-47,z:0,w:6,d:114},
 {x:0,z:-48,w:136,d:6},{x:0,z:55,w:136,d:6}
];for(const q of roadLinks)road(q.x,q.z,q.w,q.d);
for(const s of [-1,1]){
 for(const [n,z] of [-39,-30,-8,3,25,36,45].entries())house(s*58,z,20+n+(s>0?7:0));
 for(const z of [-48,55])for(let x=9;x<66;x+=11)slab(s*x,z,2.5,1.1,.073,0xb8ae9d);
 for(let n=0;n<10;n++){let z=-62+n*13,x=s*(61+n%2*4);if(!houseLots.some(q=>Math.hypot(q.x-x,q.z-z)<6))tree(x,z,n+20)}
}
shop(-58,-60,5.5,6,0xb3a187,"BAKERY");shop(58,-60,5.5,6,0x889ca6,"MARKET");
shop(-58,62,5.5,5.5,0xb8a88a,"BOOKSHOP");shop(58,62,5.5,5.5,0x8a9e85,"CAFE");
for(const side of [-1,1]){
 let x=side*26;slab(x,64,22,8,.046,0x839973);
 for(let k=0;k<4;k++){tree(x-7+k*4,63,k+side*8);prop(new T.BoxGeometry(1.55,.11,.48),0x775c43,x-7+k*4,.52,61.5)}
 for(let k=0;k<3;k++)prop(new T.BoxGeometry(.12,.8,.12),0xd2c5a9,x+6,.4,61+k*2);
 slab(x,-61,20,9,.047,0x8c9f72);
 for(let k=0;k<5;k++){let px=x-8+k*4;prop(new T.BoxGeometry(.1,.8,.1),0x9c886f,px,.4,-64);prop(new T.SphereGeometry(.55,8,6),0x6e8245,px,.55,-62.8)}
}
const recreationPad={x:37,z:36,w:10.2,d:8.5};
slab(recreationPad.x,recreationPad.z,recreationPad.w,recreationPad.d,.045,0xb6b19d);
for(const x of [34.5,38,41.5]){const line=roadPaint(x,36,2.45,.09,0xd5cbb5);line.position.y=.09;}
for(const z of [34,38]){prop(new T.BoxGeometry(.46,.13,1.6),0x795b43,42.5,.50,z);for(const k of [-1,1])prop(new T.BoxGeometry(.11,.47,.10),0x514c43,42.5,.23,z+k*.6);}
for(let i=0;i<8;i++){let x=-66+i*18;slab(x,66,9,3,.055,0xa6a17d);for(let k=0;k<3;k++)prop(new T.BoxGeometry(.15,.75,.15),0x786e53,x+(k-1)*2,.375,66)}
function discovery(x,y,z,label,kind){let m=new T.Group();m.position.set(x,y,z);scene.add(m);
 let gem=new T.Mesh(new T.OctahedronGeometry(kind==='air'?.42:.19),new T.MeshStandardMaterial({color:kind==='air'?0xffc45b:0x78d9e5,emissive:kind==='air'?0x994411:0x07313a,emissiveIntensity:.28}));
 m.add(gem);m.userData.kind=kind;m.userData.label=label;
 if(kind==='air'){const ring=new T.Mesh(new T.TorusGeometry(1.65,.09,8,24),new T.MeshBasicMaterial({color:0xffb858}));m.add(ring)}
 const item={m,x,y,z,label,kind,done:false};explorationItems.push(item);if(kind==='air')rooftopChecks.push({x,y,z});return item;}
if(heroFeatures){townHomes.forEach((home,i)=>{if(i%3===0){const item=discovery(home.x-home.side*1.25,.6,home.z+1.3,["Strange milk carton","Unmarked medical receipt","Photograph of the delivery truck","Missing resident's note"][i%4],"clue");item.m.userData.residenceId=home.id;home.visualRoots.push(item.m);home.ownedDiscoveries=[item];}});
discovery(-26,.75,64,"Park ranger's missing-person report","clue");
discovery(26,.75,64,"Old railway map","clue");
for(const [x,z] of [[-58,-60],[58,-60],[-58,62],[58,62],[-26,64],[26,64]])discovery(x,7.5,z,"Aerial checkpoint","air");}

// Comic-book streetscape density and ground details, without new colliders.
const roadDetailMat=envMat(0xe1c980),concreteMat=envMat(0xc0bcb0),metalMat=envMat(0x4a565b);
for(let s of [-1,1])for(let z=-53;z<=54;z+=9){let x=s*45.2;detailMesh(scene,new T.BoxGeometry(.08,.04,3.7),roadDetailMat,x,.11,z);detailMesh(scene,new T.BoxGeometry(.11,.08,6.1),concreteMat,s*50.0,.1,z)}
for(let x=-55;x<=55;x+=11)for(let z of [-48,55])detailMesh(scene,new T.BoxGeometry(4.2,.035,.08),roadDetailMat,x,.11,z);
for(let s of [-1,1])for(let z of [-35,-17,2,20,38,56]){let x=s*49.9;let lamp=new T.Group();lamp.position.set(x,0,z);scene.add(lamp);detailMesh(lamp,new T.CylinderGeometry(.065,.11,4.4,9),metalMat,0,2.2,0);detailMesh(lamp,new T.BoxGeometry(1.1,.12,.12),metalMat,-s*.49,4.35,0);detailMesh(lamp,new T.BoxGeometry(.45,.09,.35),envMat(0xffddb0),-s*.94,4.28,0);let bin=detailMesh(lamp,new T.BoxGeometry(.55,.8,.6),envMat(0x4b6853),s*.55,.4,1.1);detailMesh(lamp,new T.BoxGeometry(.60,.08,.65),metalMat,s*.55,.84,1.1)}
// Dairy complex: the comic's low brick processing wings, clerestory windows,
// metal vats and covered service court. The public street is outside; its
// widened access lane leads to the story's unchanged hero mission gate.
const plantSite={x:0,z:-32,w:27,d:19,driveway:{x:0,z:-23.5,w:10.2,d:6.1},gate:{x:0,z:-27},station:{x:0,z:-35}};
slab(0,-32,27,19,.04,0x9c9b8d);slab(0,-23.5,10.2,6.1,.039,0x97958a);
const plantBrick=architectureMat(0xa1816b,'brick'),plantSteel=architectureMat(0x758785,'siding'),plantRoof=architectureMat(0x4d5c60,'shingle'),plantTrim=architectureMat(0xc5bfa7),plantMetal=new T.MeshStandardMaterial({color:0xb9c6c6,roughness:.38,metalness:.56}),plantDark=architectureMat(0x526164);
function plantPart(w,h,d,ma,x,y,z,parent=scene){return detailMesh(parent,architecturalBox(w,h,d),ma,x,y,z);}
const hallStyle={wall:0xa1816b,trim:0xc8c4b0,roof:0x536367,kind:'brick',door:0x838a82,accent:0x888d81};
for(const sign of [-1,1]){
 const x=sign*9.54,inner=sign*6.02,outer=sign*13.02;
 // Actual production wing walls; openings in inner wall and loading frontage
 // match the model. The service court and mission anchors remain unblocked.
 const out=box(outer,-33,.30,12.8,5.4,0x9d8069);glazedWall(out,12.8,.30,5.4,true,[-4.4,-1.8,1.8,4.4],hallStyle);
 const back=box(x,-39.4,7,.30,5.4,0x9d8069);glazedWall(back,7,.30,5.4,false,[-2.0,2.0],hallStyle);
 for(const z of [-27.55,-33.0,-38.45]){const len=z===-33?3.0:2.2;const w=box(inner,z,.29,len,5.4,0x9d8069);glazedWall(w,len,.29,5.4,true,[0],hallStyle);}
 for(const off of [-2.52,2.52]){const pier=box(x+off,-26.6,2.0,.30,5.4,0x9d8069);glazedWall(pier,2.0,.30,5.4,false,[0],hallStyle);}
 plantPart(3.2,1.3,.30,plantBrick,x,4.72,-26.60);
 plantPart(3.47,.23,.39,plantTrim,x,3.98,-26.42);
 for(const off of [-1.63,1.63])plantPart(.19,3.92,.38,plantTrim,x+off,1.96,-26.44);
 // Folded doors remain visually above the cleared opening.
 plantPart(3.20,.64,.24,plantSteel,x,4.21,-26.25);
 for(let j=0;j<4;j++)plantPart(3.18,.045,.28,plantDark,x,4.0+j*.13,-26.15);
 // Raised brick sill, façade pilasters and tall luminous clerestory panes.
 for(const sideX of [inner,outer]){
  for(const z of [-28.1,-30.55,-33,-35.45,-37.9]){
   plantPart(.20,5.50,.16,plantTrim,sideX+sign*.035,2.75,z);
   plantPart(.08,1.05,2.05,plantDark,sideX,4.25,z);
   const glass=new T.Mesh(new T.BoxGeometry(.095,.84,1.86),new T.MeshStandardMaterial({color:0xc9ddd4,emissive:0x746b42,emissiveIntensity:.09,roughness:.25,metalness:.04}));glass.position.set(sideX+sign*.085,4.25,z);scene.add(glass);
   for(let j=-1;j<=1;j++)plantPart(.14,.88,.035,plantTrim,sideX+sign*.13,4.25,z+j*.49);
   plantPart(.15,.034,1.90,plantTrim,sideX+sign*.13,4.25,z);
   plantPart(.28,.12,2.13,plantTrim,sideX+sign*.11,3.68,z);
  }
  plantPart(.25,.17,13.2,plantTrim,sideX,5.17,-33);
  plantPart(.30,.23,13.32,plantRoof,sideX,5.49,-33);
 }
 // Low pitched industrial roof plus stepped monitor roof. The industrial
 // interior is not a solid block: the shared center is an open service court.
 const roof=new T.Group();roof.position.set(x,5.4,-33);scene.add(roof);
 for(const k of [-1,1]){const panel=plantPart(3.86,.18,13.35,plantRoof,k*1.72,.31,0,roof);panel.rotation.z=k*.14;}
 plantPart(2.48,.16,12.8,plantTrim,0,.83,0,roof);
 plantPart(2.2,1.0,12.25,plantSteel,0,1.22,0,roof);
 for(const k of [-1,1]){
  for(let j=0;j<5;j++){plantPart(.10,.63,2.15,plantDark,k*1.14,1.25,-4.8+j*2.4,roof);plantPart(.14,.49,1.93,plantTrim,k*1.21,1.25,-4.8+j*2.4,roof);for(let u=-1;u<=1;u++)plantPart(.18,.55,.04,plantDark,k*1.27,1.25,-4.8+j*2.4+u*.48,roof);}
 }
 plantPart(2.55,.20,12.62,plantRoof,0,1.85,0,roof);
 // Two large vats in each wing, with rounded steel shells, visible lids
 // and attached valve/piping model. Their game colliders match the tanks.
 for(const z of [-30.5,-36.4]){
  const vat=box(x,z,2.25,2.25,2.9,0xbac7c7);vat.geometry.dispose();vat.geometry=new T.CylinderGeometry(1.10,1.12,2.9,24);vat.material=plantMetal;
  const cap=new T.Mesh(new T.SphereGeometry(1.1,22,12),plantMetal);cap.scale.y=.38;cap.position.y=1.45;vat.add(cap);
  for(const y of [-1.14,-.52,.68,1.16]){const band=new T.Mesh(new T.TorusGeometry(1.105,.035,7,24),plantDark);band.rotation.x=Math.PI/2;band.position.y=y;vat.add(band);}
  const pipe=new T.Mesh(new T.CylinderGeometry(.14,.14,1.22,12),plantMetal);pipe.rotation.z=Math.PI/2;pipe.position.set(-sign*1.18,.33,.32);vat.add(pipe);
  const pipeJoint=new T.Mesh(new T.TorusGeometry(.17,.038,8,16),plantDark);pipeJoint.rotation.y=Math.PI/2;pipeJoint.position.set(-sign*1.75,.33,.32);vat.add(pipeJoint);
  plantPart(.64,.63,.2,plantTrim,x-sign*.94,1.88,z+.38);
 }
 // Exterior service stairs, door canopy and actual inset front details.
 plantPart(1.04,.05,3.4,plantDark,x,2.66,-25.97);
 const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const g=signCanvas.getContext('2d');g.fillStyle='#53645f';g.fillRect(0,0,512,128);g.strokeStyle='#c9c6aa';g.lineWidth=7;g.strokeRect(5,5,502,118);g.font='bold 33px serif';g.textAlign='center';g.fillStyle='#eee6c6';g.fillText(sign<0?'KING’S CROSSING':'DAIRY CO. • PROCESSING',256,75);
 const name=new T.Mesh(new T.PlaneGeometry(5.9,.60),new T.MeshBasicMaterial({map:new T.CanvasTexture(signCanvas),side:T.DoubleSide}));name.position.set(x,5.02,-26.34);scene.add(name);
 // Period chimneys at the back, not in the roadway.
 const chimney=new T.Mesh(new T.CylinderGeometry(.46,.57,3.5,16),plantBrick);chimney.position.set(outer-sign*.65,7.11,-38.5);scene.add(chimney);
 const cap=new T.Mesh(new T.CylinderGeometry(.60,.60,.18,16),plantTrim);cap.position.set(outer-sign*.65,8.91,-38.5);scene.add(cap);
}
// The overhead utility gantry is raised, leaving pedestrian and hero access
// to the treatment station. The central foreground is clear of all geometry.
plantPart(12.3,.21,1.05,plantDark,0,5.58,-39.2);
for(const side of [-1,1]){plantPart(.12,.72,.13,plantDark,side*5.7,5.97,-39.2);plantPart(11.6,.075,.075,plantTrim,0,6.34,-39.2+side*.47);}
for(const y of [4.94,5.23]){const pipe=new T.Mesh(new T.CylinderGeometry(.13,.13,11.8,12),plantMetal);pipe.rotation.z=Math.PI/2;pipe.position.set(0,y,-39.0);scene.add(pipe);}
for(const side of [-1,1]){
 roadPaint(side*4.7,-32,.105,13.6,0xc9ad62);
 for(const z of [-25.7,-38.4])roadPaint(side*4.7,z,.85,.13,0xc9ad62);
}
const attilanBefore=new Set(scene.children);const attilanObsStart=obstacles.length;// Attilan: symmetrical ceremonial court, layered towers and ornamental colonnade.
slab(0,31,25,19,.05,0x536477);for(let x=-11;x<=11;x+=2)for(let z=23;z<=39;z+=2)slab(x,z,1.94,1.94,.085,(x+z)%4===0?0x8795a6:0x75849a);
for(let s of [-1,1])for(let z of [23,30,37]){let m=box(s*10,z,2.5,2.5,5.4,0x8a789d);prop(new T.BoxGeometry(2.9,.35,2.9),0xc5ad75,0,2.45,0,m);prop(new T.CylinderGeometry(.4,1.6,2.2,8),0x506e91,0,3.9,0,m);prop(new T.SphereGeometry(.38,12,8),0x80d5d5,0,5.15,0,m);for(let j=0;j<3;j++)prop(new T.BoxGeometry(.08,1.3,.24),0x45556e,-s*1.28,.5,(j-1)*.6,m)}
for(let s of [-1,1])for(let z of [26,32,38]){prop(new T.CylinderGeometry(.25,.38,3.5,12),0xd3c4a2,s*5,1.75,z);prop(new T.BoxGeometry(.9,.22,.9),0xc3a76b,s*5,3.55,z)}
for(let s of [-1,1])prop(new T.BoxGeometry(.65,.45,12),0xc3a76b,s*5,3.8,32);
slab(0,36,6,5,.14,0xb6a6a0);slab(0,36,4.5,3.5,.20,0xd0bd8a);for(let s of [-1,1]){prop(new T.CylinderGeometry(.35,.55,4,12),0xd3c4a2,s*3,2,38);prop(new T.SphereGeometry(.48,16,10),0xd4b65d,s*3,4.2,38)}
prop(new T.BoxGeometry(7,.5,.7),0xc3a76b,0,4.2,38);
const attilanMeshes=scene.children.filter(m=>!attilanBefore.has(m));const attilanObstacles=obstacles.splice(attilanObsStart);attilanMeshes.forEach(m=>m.visible=false);let attilanShown=false;function showAttilan(){if(attilanShown)return;attilanShown=true;attilanMeshes.forEach(m=>m.visible=true);obstacles.push(...attilanObstacles)}// Textured terrain, streetscape and Attilan skyline.
function surfaceTexture(base,kind){let c=document.createElement('canvas');c.width=c.height=256;let q=c.getContext('2d');q.fillStyle=base;q.fillRect(0,0,256,256);let seed=91;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let i=0;i<(kind==='road'?17000:7000);i++){let x=Math.floor(r()*256),y=Math.floor(r()*256);q.fillStyle=r()>.5?'#ffffff0b':'#0000000c';let size=kind==='road'?(r()>.9?2:1):1+Math.floor(r()*3);q.fillRect(x,y,size,size)}if(kind==='road'){for(let i=0;i<45;i++){let x=r()*256,y=r()*256,rad=8+r()*23,g=q.createRadialGradient(x,y,0,x,y,rad);g.addColorStop(0,'rgba(73,70,66,.045)');g.addColorStop(1,'rgba(73,70,66,0)');q.fillStyle=g;q.fillRect(x-rad,y-rad,rad*2,rad*2)}}if(kind==='brick'){q.strokeStyle='#33291f55';for(let y=0;y<256;y+=16){q.beginPath();q.moveTo(0,y);q.lineTo(256,y);q.stroke();for(let x=(y%32?16:0);x<256;x+=32){q.beginPath();q.moveTo(x,y);q.lineTo(x,y+16);q.stroke()}}}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t}
ground.material.map=surfaceTexture('#85936b','grass');ground.material.map.repeat.set(50,50);ground.material.color.set(0xffffff);ground.material.needsUpdate=true;
let asphalt=envMat(0x41464b);asphalt.color.setHex(0x747672);asphalt.map=surfaceTexture('#b4b4b4','road');asphalt.map.repeat.set(1,1);asphalt.needsUpdate=true;
for(let s of [-1,1])for(let z of [-12,0,12]){let x=s*7.1;prop(new T.BoxGeometry(.75,.65,1.5),0x52604d,x,.325,z);for(let k=0;k<3;k++)prop(new T.IcosahedronGeometry(.45,1),0x42653a,x,.8,z+(k-1)*.45)}
const extraAttilanStart=new Set(scene.children),extraAttilanObs=obstacles.length;for(let s of [-1,1])for(let j=0;j<5;j++){let x=s*(16+j%2*5),z=23+j*4;let height=7+(j%3)*3;let tower=box(x,z,3.8,3.8,height,0x6e7998);for(let k=1;k<height;k+=1.4)prop(new T.BoxGeometry(3.9,.14,3.9),0xc5aa77,0,k-height/2,0,tower);prop(new T.CylinderGeometry(.35,1.9,2.8,8),0x9a7b50,0,height/2+1.4,0,tower)}
for(let s of [-1,1])for(let j=0;j<5;j++){let x=s*(3.8+j*.25),z=24+j*2.6;prop(new T.BoxGeometry(.65,.4,1.2),0xb69e79,x,.2,z);prop(new T.IcosahedronGeometry(.32,1),0x527e68,x,.65,z)}

for(const m of scene.children)if(!extraAttilanStart.has(m)){attilanMeshes.push(m);m.visible=false}attilanObstacles.push(...obstacles.splice(extraAttilanObs));for(let s of [-1,1]){for(let z of [20,30,40]){tree(s*32,z,z);if(!(s===1&&z===30))tree(s*39,z+2,z+1)}for(let z of [-14,-4,6]){prop(new T.BoxGeometry(.12,1.1,.12),0x625447,s*41,.55,z);prop(new T.BoxGeometry(.12,.12,8),0x8e7959,s*41,.8,z)}}
 // Surrounding city skyline: batched geometry and procedural facade atlases.
const cityGround=new T.Mesh(new T.PlaneGeometry(420,420),mat(0x82906c));cityGround.rotation.x=-Math.PI/2;cityGround.position.y=-.12;scene.add(cityGround);
let citySeed=912;function cityRand(){citySeed=(citySeed*1664525+1013904223)>>>0;return citySeed/4294967296}
const cityStyles=[['#827e77','#384b59'],['#a69a86','#405364'],['#596c7c','#283c50'],['#936e5b','#394651']];
for(let style=0;style<4;style++){
let c=document.createElement('canvas');c.width=256;c.height=512;let q=c.getContext('2d');q.fillStyle=cityStyles[style][0];q.fillRect(0,0,256,512);
for(let y=0;y<512;y+=32){q.fillStyle='#ffffff24';q.fillRect(0,y,256,3);for(let x=8;x<248;x+=32){q.fillStyle='#292e35';q.fillRect(x-2,y+5,22,23);q.fillStyle=cityRand()<.12?'#c9b78c':cityStyles[style][1];q.fillRect(x,y+7,18,19);q.fillStyle='#ffffff22';q.fillRect(x,y+7,18,3);q.fillRect(x+8,y+7,2,19)}}
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let material=new T.MeshStandardMaterial({map:tex,roughness:.86});let specs=[];
for(let x=-105;x<=105;x+=15)for(let z=-105;z<=105;z+=15){if(Math.abs(x)<83&&Math.abs(z)<83)continue;if(Math.abs(x)<8||Math.abs(z)<8||z>72||Math.abs(x)>98)continue;if(((Math.round((x+105)/15)*7+Math.round((z+105)/15)*3)%4)!==style)continue;let w=8+cityRand()*4,d=8+cityRand()*4,height=4.5+cityRand()*4.0;if(Math.abs(x)>95||Math.abs(z)>95)height+=cityRand()*2;specs.push({x:x+(cityRand()-.5)*2,z:z+(cityRand()-.5)*2,w,d,height})}
let mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,specs.length),roof=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0x535c65),specs.length),dummy=new T.Object3D();
specs.forEach((b,i)=>{dummy.position.set(b.x,b.height/2,b.z);dummy.scale.set(b.w,b.height,b.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);dummy.position.set(b.x,b.height+.4,b.z);dummy.scale.set(b.w*.75,.8,b.d*.75);dummy.updateMatrix();roof.setMatrixAt(i,dummy.matrix)});scene.add(mesh,roof);
}

// Soft distant hills frame the rural skyline without adding game obstacles.
const hillMaterial=envMat(0x788760);for(const side of [-1,1])for(let i=0;i<3;i++){
 const hill=new T.Mesh(new T.SphereGeometry(1,16,10),hillMaterial);hill.position.set(side*(99+i*26),-3.3,47+i*34);hill.scale.set(40+i*5,10+i*2,35+i*6);scene.add(hill);
}
// Batching is purely presentational. Keep every structural collider, car,
// house door, roof and scene-change prop independent. Combine only static
// decoration of the same material within a small spatial cell.
function batchStatic(parent,excluded=new Set(),cell=18){
 const bins=new Map();let count=0;
 for(const o of [...parent.children]){
  if(!o.isMesh||o.isInstancedMesh||!o.visible||excluded.has(o)||o.userData.publicInfrastructure||o.children.length||Array.isArray(o.material)||o.material.transparent||o.geometry.attributes.color||!o.geometry.attributes.position)continue;
  count++;const key=o.material.uuid+':'+o.castShadow+':'+o.receiveShadow+':'+Math.floor(o.position.x/cell)+':'+Math.floor(o.position.z/cell);
  if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);
 }
 parent.userData.unbatchedMeshCount=Math.max(parent.userData.unbatchedMeshCount||0,parent.children.length);
 for(const list of bins.values()){
  if(list.length<3)continue;
  const pp=[],nn=[],uu=[];
  for(const mesh of list){mesh.updateMatrix();const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();g.applyMatrix4(mesh.matrix);if(!g.attributes.normal)g.computeVertexNormals();
   const p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv?.array;for(const v of p)pp.push(v);for(const v of n)nn.push(v);if(uv){for(const v of uv)uu.push(v)}else for(let j=0;j<p.length/3;j++)uu.push(0,0);g.dispose();parent.remove(mesh);}
  const merged=new T.BufferGeometry();merged.setAttribute('position',new T.Float32BufferAttribute(pp,3));merged.setAttribute('normal',new T.Float32BufferAttribute(nn,3));merged.setAttribute('uv',new T.Float32BufferAttribute(uu,2));merged.computeBoundingSphere();
  const mesh=new T.Mesh(merged,list[0].material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;mesh.userData.staticTownBatch=true;parent.add(mesh);
 }
}
const unbatchable=new Set([ground,grid,cityGround,...attilanMeshes,...obstacles.map(o=>o.mesh).filter(Boolean),...townHomes.flatMap(h=>h.visualRoots)]);
batchStatic(scene,unbatchable);
for(const home of townHomes){batchStatic(home.decor,new Set(),99);batchStatic(home.indoor,new Set(),99);batchStatic(home.roof,new Set(),99);for(const o of home.colliderRecords)batchStatic(o.mesh,new Set(),99);}
// Same mesh positions and collision registry for both player modes. Hero-only
// discovery markers and hidden later-story sets do not alter physical geometry.
function updateCivilianHomes(pos,dt=.016){
 for(const home of townHomes){
  const entranceX=home.x+home.side*3.2,dist=Math.hypot(pos.x-entranceX,pos.z-home.z),inside=Math.abs(pos.x-home.x)<3.3&&Math.abs(pos.z-home.z)<2.9;
  home.door.rotation.y=T.MathUtils.damp(home.door.rotation.y,dist<2.1||inside?-home.side*Math.PI/2:0,8,dt);
  home.roof.visible=true;
 }
}
return {id:SHARED_TOWN_WORLD_ID,mat,ground,grid,obstacles,box,envMat,prop,slab,road,roadPaint,houseFinish,architectureMat,detailMesh,architecturalBox,townHomes,townResidents,houseLots,shopSites,streetSurfaces,roadSurfaces:streetSurfaces,recreationPad,trainingYard:{x:37,z:36},plantSite,tree,ROAD_CAR_TYPES,buildRoadCar,streetCars,shop,roadLinks,explorationItems,rooftopChecks,explorationStats,attilanMeshes,attilanObstacles,showAttilan,surfaceTexture,cityGround,updateCivilianHomes};
}
