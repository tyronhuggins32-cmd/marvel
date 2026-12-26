import {coreHouseScale265,scaleRoof265,residenceInside265} from './residence-scale265.js?v=265';
import {streetMaterial223,planStreetDetails223,appendStreetGeometry223,CORE_ROADS223,OUTER_ROADS223} from './street-surface223.js?v=264';
import {refineResidence221} from './residence-craft221.js?v=221';
import {createResidenceArt237,rebuildCoreResidence237} from './residence-art237.js?v=265';
import {rebuildResidenceMass240} from './residence-model240.js?v=265';
import {createInkArchitecture} from './ink-architecture200.js?v=266';
import {addPlantCourtyard209,buildFactoryRoof209,createPlantOverhead209} from './factory-art209.js?v=266';
import {createTownTree,stepTownWind214} from './environment-polish.js?v=214';
import {buildTrafficVehicle,PERIOD_TRAFFIC} from './vehicle-models.js?v=262';

// Source of truth for the actual full free-roam King’s Crossing geometry.
// Extracted from the original hero world; no second simplified map.
export const SHARED_TOWN_WORLD_ID='kings-crossing-free-roam-167';
export const APPROACH_ROAD={x:0,z:70,w:8,d:12};
// A standalone Main Street service lot between the civic square and south
// park junction. Width is longitudinal (Z); depth is perpendicular (X).
// Both the hero and Sharon's town use this exact parcel and street apron.
export const KINGSCROSSING_GARAGE_SITE=Object.freeze({x:-15.6,z:42,w:12,d:9,height:4.3});
export function createSharedTownWorld(T,scene,{mobileRender=false,heroFeatures=true}={}){
const inkArt=createInkArchitecture(T);
const residenceArt=createResidenceArt237(T);
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.76});const ground=new T.Mesh(new T.PlaneGeometry(heroFeatures?308:144,heroFeatures?308:144),mat(0x9aa8a1));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);const grid=new T.GridHelper(144,144,0x667d78,0x889c96);grid.position.y=.012;scene.add(grid);grid.material.transparent=true;grid.material.opacity=.24;
const obstacles=[];function box(x,z,w,d,h,color){let m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,h/2,z);m.castShadow=m.receiveShadow=true;scene.add(m);obstacles.push({x,z,w,d,h,mesh:m,damage:0});return m}

ground.material.color.set(0x78885d);grid.visible=false;
const palette=new Map();function envMat(c){if(!palette.has(c))palette.set(c,mat(c));return palette.get(c)}
function prop(geo,color,x,y,z,parent=scene){let m=new T.Mesh(geo,envMat(color));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;parent.add(m);return m}
function slab(x,z,w,d,y,c){return prop(new T.BoxGeometry(w,.06,d),c,x,y,z)}
const streetSurfaces=[];function road(x,z,w,d,meta={}){streetSurfaces.push({x,z,w,d,...meta});const m=new T.Mesh(new T.BoxGeometry(w,.06,d),streetMaterial223(T,'road'));m.position.set(x,.035,z);m.name='County asphalt';m.receiveShadow=true;m.userData.publicInfrastructure=true;scene.add(m);return m;}
function roadPaint(x,z,w,d,c){let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:c,roughness:.96,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.position.set(x,.068,z);m.receiveShadow=true;m.castShadow=false;scene.add(m);return m;}
// The public road ends at the old plant forecourt and continues around its
// outside perimeter. The central approach is a private service driveway.
for(const q of CORE_ROADS223.slice(0,9))road(q.x,q.z,q.w,q.d,q);
// A paved service apron makes the relocated garage read as a destination,
// rather than a building isolated on grass. Stop short of the running lane;
// the public sidewalk remains continuous and the entry remains walkable.
const serviceFront=KINGSCROSSING_GARAGE_SITE.x+KINGSCROSSING_GARAGE_SITE.d/2;
const garageApron={x:(serviceFront-5)/2,z:KINGSCROSSING_GARAGE_SITE.z,w:-5-serviceFront,d:KINGSCROSSING_GARAGE_SITE.w};
const garagePaving=slab(garageApron.x,garageApron.z,garageApron.w,garageApron.d,.078,0x99958a);garagePaving.name='Garage service apron';garagePaving.userData.publicInfrastructure=true;
for(const z of [garageApron.z-4.9,garageApron.z+4.9]){
 const stripe=roadPaint(garageApron.x,z,garageApron.w-.35,.11,0xcabf9b);stripe.position.y=.119;stripe.userData.publicInfrastructure=true;
}


// Continuous public sidewalks, intersection markings and gutters are built from the complete street plan below.
// Authored period finishes, with distinct material relief and warm printed
// colour. These are original sampling textures, not comic-page textures.
const finishCache=new Map();
function houseFinish(kind){
 const key='hq3:'+kind;if(finishCache.has(key))return finishCache.get(key);
 const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');
 let seed=23987;for(let i=0;i<kind.length;i++)seed=Math.imul(seed^kind.charCodeAt(i),1664525)>>>0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 q.fillStyle=({siding:'#dcd7cb',brick:'#d8bda7',stone:'#d2cfc2',shingle:'#aaa39b',wood:'#d7b995',plaster:'#d9d7ce',wallpaper:'#e6ddd0',concrete:'#b7b9b0',fabric:'#c3c6c0',tile:'#ddd9c8',metal:'#afbdb7'}[kind]||'#d5d0c7');q.fillRect(0,0,512,512);
 function light(x,y,w,h,a){q.fillStyle='rgba(255,255,238,'+a+')';q.fillRect(x,y,w,h);}
 function shade(x,y,w,h,a){q.fillStyle='rgba(42,36,32,'+a+')';q.fillRect(x,y,w,h);}
 if(kind==='siding'||kind==='wood'){
  const stride=kind==='wood'?53:38;
  for(let y=0;y<512;y+=stride){light(0,y+2,512,4,.16);shade(0,y+stride-4,512,4,.29);light(0,y+stride-1,512,1,.44);for(let x=0;x<512;x+=128){if(kind==='wood'){shade(x+(Math.floor(y/stride)%2)*64,y+4,2,stride-8,.23);}for(let j=0;j<10;j++){const z=x+rnd()*128;shade(z,y+6+rnd()*(stride-10),6+rnd()*32,.85,rnd()*.12);}}}
 }
 if(kind==='brick'||kind==='stone'){
  const w=kind==='brick'?86:128,hh=kind==='brick'?32:64;
  for(let y=0;y<512;y+=hh){const off=Math.floor(y/hh)%2?w/2:0;shade(0,y,512,3,.39);light(0,y+3,512,2,.34);
   for(let x=-w;x<512;x+=w){const xx=x+off;shade(xx,y+3,3,hh-7,.38);light(xx+3,y+4,w-6,hh-8,.025+.13*rnd());shade(xx+w-4,y+4,2,hh-8,.22);light(xx+4,y+5,w-7,2,.18);for(let j=0;j<14;j++){let u=xx+5+rnd()*(w-10),v=y+7+rnd()*(hh-13);shade(u,v,2+rnd()*5,1+rnd()*2,rnd()*.09);}}
  }
 }
 if(kind==='shingle'){for(let y=0;y<512;y+=64){for(let x=-128;x<512;x+=128){const xx=x+(Math.floor(y/64)%2)*64;shade(xx+1,y+56,126,8,.43);shade(xx,y+2,3,54,.38);light(xx+4,y+3,119,3,.29);light(xx+4,y+7,119,44,.06+rnd()*.13);for(let j=0;j<12;j++)shade(xx+6+rnd()*113,y+9+rnd()*43,1+rnd()*3,3+rnd()*6,.09);}}}
 if(kind==='wallpaper'){for(let x=0;x<512;x+=64){shade(x,0,3,512,.09);light(x+4,0,1,512,.27);for(let y=20;y<512;y+=92){shade(x+26,y+15,7,2,.14);shade(x+29,y+12,2,8,.15);light(x+18,y+8,1,1,.22);}}}
 if(kind==='fabric'){for(let x=0;x<512;x+=9)shade(x,0,1,512,.12);for(let y=0;y<512;y+=9)light(0,y,512,1,.16);}
 if(kind==='tile'){for(let y=0;y<512;y+=64){shade(0,y,512,2,.29);light(0,y+2,512,1,.26);for(let x=0;x<512;x+=64){shade(x,y,2,64,.28);light(x+2,y+2,60,2,.25);}}}
 if(kind==='metal'){for(let x=0;x<512;x+=12){light(x,0,3,512,.06);shade(x+9,0,2,512,.075);}}
 for(let n=0;n<6200;n++){let x=rnd()*512,y=rnd()*512;if(rnd()>.5)light(x,y,1+rnd()*2,1+rnd()*2,.075);else shade(x,y,1+rnd()*2,1+rnd()*2,.065);}
 const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;finishCache.set(key,tex);return tex;
}
// Architectural detailing is deliberately attached to each house and not a structural collider.
const architectureMaterials=new Map();function architectureMat(color,kind){const id=color+":"+kind;if(architectureMaterials.has(id))return architectureMaterials.get(id);let m=envMat(color).clone();if(kind){m.map=houseFinish(kind);m.bumpMap=kind==='metal'?null:m.map;m.bumpScale=kind==='brick'||kind==='stone'?.028:kind==='siding'||kind==='shingle'?.017:.009;m.roughness=kind==='metal'?.50:kind==='shingle'?.94:.84;m.metalness=kind==='metal'?.33:0;m.needsUpdate=true}architectureMaterials.set(id,m);return m}
function detailMesh(parent,geometry,material,x,y,z){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;parent.add(m);return m}
// Shared detailed geometry avoids per-house buffer duplication.
const architecturalBoxes=new Map();function architecturalBox(w,h,d){const k=w+":"+h+":"+d;if(!architecturalBoxes.has(k))architecturalBoxes.set(k,new T.BoxGeometry(w,h,d));return architecturalBoxes.get(k)}
// Residential plots have stable ownership for gameplay and coherent materials.
// The actual layout is modular but window openings, porch posts, frames, roof
// trim and furniture are separate model elements rather than painted blocks.
const townHomes=[],townResidents=[],houseLots=[],shopSites=[];
const HOME_STYLES=[
 {name:'clapboard cottage',wall:0xe2d2ad,trim:0xffeed0,roof:0x78504b,kind:'siding',door:0x755644,accent:0x765d48},
 {name:'brick house',wall:0xc1846b,trim:0xf0d8b5,roof:0x536477,kind:'brick',door:0x72513d,accent:0x697d79},
 {name:'ranch bungalow',wall:0xe2cdab,trim:0xf9ebd0,roof:0x517b83,kind:'plaster',door:0x5a6e63,accent:0x8d7656},
 {name:'timber bungalow',wall:0xd0b18d,trim:0xf6dfbd,roof:0x865e53,kind:'wood',door:0x655849,accent:0x796f62},
 {name:'stone cottage',wall:0xa7b8b1,trim:0xe0e9d2,roof:0x526573,kind:'stone',door:0x786252,accent:0x64584e}
];
function claimResidence(home,oldChildren,obstacleStart){
 for(const o of scene.children)if(!oldChildren.has(o)&&!home.visualRoots.includes(o)){
  o.userData.residenceId=home.id;home.visualRoots.push(o);
 }
 for(const o of obstacles.slice(obstacleStart))if(!home.colliderRecords.includes(o)){
  o.residenceId=home.id;home.colliderRecords.push(o);
 }
}
// Assign separate illustrated facade decorations to their authored wall
// panels before static batching. These are scene-art ownership groups, not
// a model of structural function.
function bindFacadeArt255(home){
 const deco=home.decor;if(!deco)return;deco.userData.unbatchedMeshCount=deco.children.length;deco.updateWorldMatrix(true,true);
 const groups=home.walls.map((_,i)=>{const g=new T.Group();g.name='Facade art panel '+i;return g;});home.panelDecor255=groups;
 for(const child of [...deco.children]){
  if(!child.isMesh)continue;
  const box=new T.Box3().setFromObject(child),p=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  if(box.max.y<.33||Math.max(size.x,size.z)>7.2)continue;
  let index=-1,best=Infinity;
  for(let i=0;i<home.walls.length;i++){const r=home.walls[i],d=Math.hypot(Math.max(0,Math.abs(p.x-r.x)-r.w/2),Math.max(0,Math.abs(p.z-r.z)-r.d/2));if(d<best){best=d;index=i;}}
  if(index>=0&&best<.78)groups[index].add(child);
 }
 for(const g of groups)if(g.children.length)deco.add(g);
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
function glazedWall(parent,span,thick,height,alongZ,windowCenters,style,insideFacing){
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
 // Inward-facing wall panels now have their own domestic paint/pattern:
 // geometry, opening boundaries, and outer surface remain identical.
 const insideColor=({siding:0xefe2cb,brick:0xd4ded3,plaster:0xf0dcbd,wood:0xe2d7b6,stone:0xd8dede}[style.kind]||0xddd4bd);
 const innerP=[],innerN=[],innerUV=[];
 for(let v=0;v<normals.length/3;v+=3){const axis=alongZ?0:2;if(normals[v*3+axis]*insideFacing<.8)continue;
  for(let k=v;k<v+3;k++){for(let j=0;j<3;j++){innerP.push(positions[k*3+j]+normals[k*3+j]*.003);innerN.push(normals[k*3+j]);}innerUV.push(uvs[k*2],uvs[k*2+1]);}
 }
 parent.geometry.dispose();parent.geometry=merged;parent.material=architectureMat(style.wall,style.kind);
 const liner=new T.BufferGeometry();liner.setAttribute('position',new T.Float32BufferAttribute(innerP,3));liner.setAttribute('normal',new T.Float32BufferAttribute(innerN,3));liner.setAttribute('uv',new T.Float32BufferAttribute(innerUV,2));liner.computeBoundingSphere();
 const linerMesh=detailMesh(parent,liner,architectureMat(insideColor,'wallpaper'),0,0,0);linerMesh.name='Residence wallpaper interior liner';
 const trim=architectureMat(style.trim),sash=architectureMat(style.accent??0x6d746f),reveal=architectureMat(0x625c51);
 const glazing=new T.MeshStandardMaterial({color:0x93bdcf,metalness:.10,roughness:.24,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false});
 const sheen=new T.MeshBasicMaterial({color:0xe2eddb,transparent:true,opacity:.15,side:T.DoubleSide,depthWrite:false});
 function frame(c,y,w,h,d,material,offset=0){return detailMesh(parent,architecturalBox(alongZ?d:w,h,alongZ?w:d),material,alongZ?offset:c,y-height/2,alongZ?c:offset);}
 for(const c of windowCenters){
  frame(c,(low+high)/2,ww-.09,high-low-.08,.02,glazing);
  for(const end of [-1,1]){
   frame(c+end*(ww/2+.025),(low+high)/2,.12,high-low+.19,thick+.16,trim);
   frame(c,(end<0?low:high),ww+.23,.125,thick+.17,trim);
   frame(c+end*(ww/2-.085),(low+high)/2,.055,high-low-.03,thick+.035,reveal);
   frame(c,(end<0?low+.06:high-.06),ww-.14,.045,thick+.055,sash);
  }
  frame(c,(low+high)/2,.065,high-low,.15,sash);frame(c,(low+high)/2,ww,.063,.15,sash);
  frame(c,low-.09,ww+.30,.14,thick+.35,architectureMat(0x9f9280,'stone'));
  frame(c,high+.095,ww+.32,.065,thick+.27,architectureMat(style.trim,'wood'));
  for(const sign of [-1,1]){frame(c-.23,high-.19,.38,.035,.015,sheen,sign*.018);frame(c+.25,low+.25,.32,.028,.015,sheen,sign*.018);}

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
 function wall(a,b,w,d,centers){const m=box(a,b,w,d,3.4,style.wall);const o=obstacles.at(-1);home.walls.push(o);glazedWall(m,Math.max(w,d),Math.min(w,d),3.4,d>w,centers,style,d>w?Math.sign(x-a):Math.sign(z-b));return o;}
 wall(x-s*3.2,z,.25,6,[-1.55,1.55]);
 wall(x,z-2.9,6.6,.25,[-1.55,1.55]);
 wall(x,z+2.9,6.6,.25,[-1.55,1.55]);
 wall(x+s*3.2,z-1.95,.25,2.10,[0]);
 wall(x+s*3.2,z+1.95,.25,2.10,[0]);
 // Every house uses the same walkable roof profile as the hero physics.
 const roof=new T.Group();roof.name='Residence roof';roof.position.set(x,3.4,z);scene.add(roof);home.roof=roof;
 const gableAccent=architectureMat(style.accent),gableTrim=architectureMat(style.trim,'wood');
 // A real hinged door, jambs and transom connect the actual opening.
 const door=new T.Group();door.name='Residence entry door';door.position.set(x+s*3.2,0,z-.88);door.scale.z=1.38;scene.add(door);home.door=door;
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
 put(deco,.29,1.18,1.92,architectureMat(style.wall,style.kind),s*3.20,2.79,0);
 for(const k of [-1,1])put(deco,.23,2.20,.13,trim,s*3.31,1.09,k*.97);
 put(deco,.32,.13,2.10,trim,s*3.31,2.22,0);
 put(deco,1.61,.14,2.65,masonry,s*4.03,.07,0);
 for(let j=0;j<3;j++)put(deco,.55,.07,1.74+j*.29,masonry,s*(4.05+j*.41),.125-j*.025,0);
 if(i%5!==2){
  // A proper pitched porch canopy: the rafters and thinner roof skin produce
  // a believable overhang, rather than a single thick rectangular block.
  if(i%5===1){
   const shed=put(deco,1.80,.105,2.87,roofMat,s*4.05,2.72,0);shed.rotation.z=-s*.16;
   const drip=put(deco,.13,.16,2.88,trim,s*4.95,2.57,0);
   for(const e of [-1,1]){const side=put(deco,1.83,.13,.095,trim,s*4.05,2.67,e*1.47);side.rotation.z=-s*.16;}
  }else{
   for(const f of [-1,1]){const wing=put(deco,1.80,.115,1.63,roofMat,s*4.05,2.95,f*.74);wing.rotation.x=f*.32;const rake=put(deco,.105,.14,1.63,trim,s*4.97,2.91,f*.74);rake.rotation.x=f*.32;}
   put(deco,1.85,.105,.15,roofMat,s*4.05,3.18,0);
   put(deco,.12,.105,2.90,trim,s*4.89,2.66,0);
  }
  for(const k of [-1,1]){put(deco,.12,2.48,.12,trim,s*4.71,1.35,k*1.22);put(deco,.24,.14,.24,masonry,s*4.71,.12,k*1.22);put(deco,.19,.14,.19,trim,s*4.71,2.53,k*1.22);put(deco,.19,.13,.19,trim,s*4.71,.24,k*1.22);}
  for(const k of [-1,1]){const sideRail=put(deco,1.17,.09,.10,trim,s*4.12,.68,k*1.19);for(let j=0;j<4;j++)put(deco,.055,.6,.055,trim,s*(3.51+j*.30),.37,k*1.19);}
 }else{
  put(deco,1.28,.17,2.65,roofMat,s*3.87,2.45,0);for(const k of [-1,1])put(deco,.18,.59,.18,trim,s*4.28,2.15,k*1.08);
 }
 // Five recognisably different period entry details while keeping the same
 // walkable floor and doorway. All elements are under the owned exterior root.
 const archKind=i%5;
 if(archKind===0){
  put(deco,.095,.38,.10,trim,s*4.91,2.85,0);
  for(const f of [-1,1]){const post=put(deco,.16,.23,.16,trim,s*4.71,.20,f*1.22);put(post,.045,.30,.045,gableAccent,0,.04,0);}
 }else if(archKind===1){
  for(let j=0;j<9;j++){const a=Math.PI*j/8;const wedge=put(deco,.23,.20,.16,masonry,s*3.37,2.11+.46*Math.sin(a),.81*Math.cos(a));wedge.rotation.x=a-Math.PI/2;}
  put(deco,.26,.26,.19,trim,s*3.42,2.63,0);
 }else if(archKind===2){
  for(const f of [-1,1]){put(deco,.26,.39,.25,masonry,s*4.33,.41,f*1.15);put(deco,.22,1.58,.22,gableTrim,s*4.33,1.42,f*1.15);}
  put(deco,.25,.12,2.80,trim,s*4.43,2.44,0);
 }else if(archKind===3){
  for(const f of [-1,1]){put(deco,.23,.16,.28,gableAccent,s*3.4,2.90,f*1.12);const knee=put(deco,.13,.56,.14,gableAccent,s*3.88,2.27,f*1.12);knee.rotation.z=s*.42;}
  put(deco,.19,.10,3.03,gableTrim,s*3.35,2.99,0);
 }else{
  for(const f of [-1,1])for(let j=0;j<7;j++){put(deco,.13,.25,j%2?.49:.34,masonry,s*3.37,.48+j*.38,f*2.79);}
  put(deco,.25,.20,1.85,masonry,s*3.43,2.55,0);
 }
 // Visible foundation blocks and layered entry footings give the base weight.
 for(const f of [-1,1])for(let j=0;j<7;j++)put(deco,.08,.12,.75,architectureMat(style.trim,'stone'),f*3.24,.145,-2.50+j*.83);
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
 // Period-soft furnishings and framed pictures, cabinet pulls, individual
 // floorboards/rug hems and room lighting. No furniture in the walking lane.
 const upholstery=architectureMat([0x879695,0x967e68,0x80927a,0x9b7975][i%4],'fabric');
 sofa.material=upholstery;
 const oldGeo=sofa.geometry,boxGeo=oldGeo.parameters;const cushion=new T.BoxGeometry(boxGeo.width,boxGeo.height,boxGeo.depth,6,6,6),pp=cushion.attributes.position,nn=cushion.attributes.normal;for(let j=0;j<pp.count;j++){const v=new T.Vector3().fromBufferAttribute(pp,j),c=v.clone(),r=.055;c.set(T.MathUtils.clamp(v.x,-boxGeo.width/2+r,boxGeo.width/2-r),T.MathUtils.clamp(v.y,-boxGeo.height/2+r,boxGeo.height/2-r),T.MathUtils.clamp(v.z,-boxGeo.depth/2+r,boxGeo.depth/2-r));const n=v.sub(c).normalize();c.addScaledVector(n,r);pp.setXYZ(j,c.x,c.y,c.z);nn.setXYZ(j,n.x,n.y,n.z);}sofa.geometry=cushion;oldGeo.dispose();
 for(let k of [-1,1]){
  const pillow=detailMesh(sofa,new T.BoxGeometry(.31,.22,.14),architectureMat(k>0?0xd5c6a4:style.accent,'fabric'),k*.54,.52,.15);pillow.rotation.z=k*.15;
  put(sofa,.14,.14,.14,wood,k*.79,-.30,-.21);put(sofa,.14,.14,.14,wood,k*.79,-.30,.21);
 }
 for(let j=0;j<3;j++)put(dresser,.045,.045,.28,architectureMat(0xb7a270,'metal'),s*.381,-.25+j*.24,0);
 for(let k of [-1,1]){put(indoor,.14,.012,1.92,architectureMat(0xe0d2af,'fabric'),.12+k*.86,.091,.25);put(indoor,1.82,.012,.10,architectureMat(0xe0d2af,'fabric'),.12,.093,.25+k*.90);}
 // Picture and bookcase sit flush with the existing perimeter, avoiding the route.
 const picture=put(indoor,.055,.84,1.0,wood,-s*3.04,1.70,.91);
 put(picture,.032,.66,.82,architectureMat([0x769b91,0x988469,0x768a9d,0x916d66][i%4]),s*.04,0,0);
 for(let n=0;n<3;n++)put(picture,.037,.08+n*.055,.25,architectureMat(0xe8d6ac),s*.065,-.15,-.26+n*.27);
 const pendant=detailMesh(indoor,new T.CylinderGeometry(.25,.39,.22,16),architectureMat(0xe0d4a4),.1,2.75,.15);put(indoor,.045,.44,.045,dark,.1,3.08,.15);
 put(indoor,.20,.035,.20,architectureMat(0xe4d6b1),.1,2.62,.15);
 // Room-specific decorative furnishings anchored to existing furniture and perimeter.
 const accentPaint=architectureMat([0x7c6251,0x65847e,0x826c8e,0xa37c52][i%4],'plaster');
 const bright=architectureMat([0xe5cdb1,0xcddec4,0xe9d4dc,0xe4d2ac][i%4]);
 // Panelled skirting, books, drapes, and a styled floor define an actual room.
 for(let n=0;n<5;n++){put(indoor,.035,.38,.95,accentPaint,-s*3.065,.52,-2.05+n*1.01);}
 for(const part of [-1,1]){
   const curtain=put(indoor,.10,1.22,.30,architectureMat([0xa16c5b,0x849b98,0xb6a779,0x8f7591][i%4],'fabric'),s*3.025,1.72,part*1.83);
   for(let k=0;k<3;k++)put(curtain,.035,1.20,.035,bright,-s*.058,0,(k-1)*.09);
 }
 const shelf=put(indoor,.26,.09,1.15,wood,-s*2.92,2.32,.19);
 for(let k=0;k<6;k++){const book=put(shelf,.22,.24+k%3*.055,.13,architectureMat([0x778f98,0xa9684f,0xada06f,0x688676][(i+k)%4],'fabric'),0,.19+(k%3)*.027,-.46+k*.18);book.rotation.x=(k===5?.13:0);}
 const cabinetTop=put(dresser,.60,.08,1.13,wood,0,.40,0);
 if(i%4===0){
   // Reading room: period radio, book stacks and ceramic ornament.
   put(cabinetTop,.34,.30,.72,architectureMat(0x5a5043,'wood'),0,.20,0);
   put(cabinetTop,.035,.18,.42,architectureMat(0xb4a082),s*.18,.20,-.09);
   for(let k=0;k<4;k++)put(cabinetTop,.045,.027,.36,dark,s*.20,.14+k*.046,-.09);
 }else if(i%4===1){
   // Kitchen: storage tins and a crock on the original countertop.
   for(let k=0;k<3;k++){detailMesh(cabinetTop,new T.CylinderGeometry(.065,.074,.20+k*.045,12),architectureMat([0xb76553,0x899d80,0xe1d2b5][k]),0,.13+k*.022,-.31+k*.25);}
 }else if(i%4===2){
   // Study: notebooks, clock and small framed drawing.
   for(let k=0;k<3;k++)put(cabinetTop,.30,.035,.27,architectureMat([0x967853,0x6f8d91,0xbb6f61][k]),0,.065+k*.041,-.27);
   put(cabinetTop,.10,.41,.48,wood,-s*.18,.26,.25);put(cabinetTop,.025,.28,.35,bright,-s*.12,.26,.25);
 }else{
   // Family bedroom: a folded blanket, box and bedside lamp.
   put(cabinetTop,.35,.13,.54,architectureMat(style.accent,'fabric'),0,.10,-.16);
   detailMesh(cabinetTop,new T.CylinderGeometry(.035,.055,.23,10),dark,0,.15,.35);
   detailMesh(cabinetTop,new T.ConeGeometry(.16,.23,12),bright,0,.33,.35);
 }
 for(let j=0;j<4;j++){const r=detailMesh(indoor,new T.PlaneGeometry(.23,.23),architectureMat(j%2?style.accent:style.trim,'fabric'),.12+(j-1.5)*.38,.096,.25);r.rotation.x=-Math.PI/2;}
 home.interiorEdition=213;
 refineResidence221(T,home,style,i,{architectureMat,architecturalBox,detailMesh});
 rebuildCoreResidence237(T,home,style,i,{architectureMat,architecturalBox,detailMesh,residenceArt});
 rebuildResidenceMass240(T,home,style,i,{scene,oldChildren,records:obstacles.slice(obstacleStart),box,architectureMat,detailMesh,architecturalBox,residenceArt,roads:CORE_ROADS223});
 const {sx,sz,compact,dx:shiftX,dz:shiftZ,porchCompress}=coreHouseScale265(home,CORE_ROADS223);
 const finalX=x+shiftX,finalZ=z+shiftZ;
 if(porchCompress<1){
  const compress=v=>s*(3.22+(Math.abs(v)-3.22)*porchCompress);
  // The new shallow entry is still a fully modeled stoop with steps,
  // columns and canopy. Only projections beyond the wall are compressed;
  // the human-sized entry, window and ground interior stay untouched.
  for(const child of home.massRoot240.children)if(child.position.x*s>3.22){child.position.x=compress(child.position.x);child.scale.x*=porchCompress;}
  const porch=home.extraRoofSpecs240.at(-1),canopy=home.roof.children.find(c=>c.name==='Architectural entry canopy');
  if(canopy&&porch){canopy.position.x=compress(canopy.position.x);canopy.scale.x*=porchCompress;porch.x=x+compress(porch.x-x);porch.w*=porchCompress;}
  for(const record of obstacles.slice(obstacleStart))if((record.x-x)*s>3.33){record.x=x+compress(record.x-x);record.w*=porchCompress;record.mesh.position.x=record.x;record.mesh.scale.x*=porchCompress;}
 }

 // Apply one horizontal dimension transform to every owned model root and
 // every associated collider; pitched roof specs use the exact same affine
 // mapping as their vertices. Existing door joints and detail hierarchy stay.
 for(const root of scene.children){if(oldChildren.has(root))continue;root.position.x=finalX+(root.position.x-x)*sx;root.position.z=finalZ+(root.position.z-z)*sz;root.scale.x*=sx;root.scale.z*=sz;}
 for(const record of obstacles.slice(obstacleStart)){record.x=finalX+(record.x-x)*sx;record.z=finalZ+(record.z-z)*sz;record.w*=sx;record.d*=sz;}
 for(const b of [home.bounds]){b.minX=finalX+(b.minX-x)*sx;b.maxX=finalX+(b.maxX-x)*sx;b.minZ=finalZ+(b.minZ-z)*sz;b.maxZ=finalZ+(b.maxZ-z)*sz;}
 for(const spec of [home.roofSpec240,...home.extraRoofSpecs240]){scaleRoof265(spec,x,z,sx,sz);spec.x+=shiftX;spec.z+=shiftZ;}
 home.x=finalX;home.z=finalZ;
 if(porchCompress<1){
  // The constrained town row has short eaves beside the avenue. Preserve
  // wall coverage but trim exposed roof overhang to its real parcel.
  const mainSpec=home.roofSpec240;
  let maxW=mainSpec.w,maxD=mainSpec.d;
  for(const r of CORE_ROADS223){
   const cx=Math.abs(finalX-r.x)-r.w*.5,cz=Math.abs(finalZ-r.z)-r.d*.5;
   if(cx>0&&cz<mainSpec.d*.5)maxW=Math.min(maxW,2*(cx-.025));
   if(cz>0&&cx<mainSpec.w*.5)maxD=Math.min(maxD,2*(cz-.025));
  }
  const fx=Math.max((home.bounds.maxX-home.bounds.minX+.08)/mainSpec.w,Math.min(1,maxW/mainSpec.w));
  const fz=Math.max((home.bounds.maxZ-home.bounds.minZ+.08)/mainSpec.d,Math.min(1,maxD/mainSpec.d));
  for(const root of home.roof.children)if(root.name!=='Architectural entry canopy'){root.position.x*=fx;root.position.z*=fz;root.scale.x*=fx;root.scale.z*=fz;}
  mainSpec.w*=fx;mainSpec.d*=fz;
  for(const spec of home.extraRoofSpecs240.slice(0,-1)){spec.x=finalX+(spec.x-finalX)*fx;spec.z=finalZ+(spec.z-finalZ)*fz;spec.w*=fx;spec.d*=fz;}
 }
 // Keep the suspended lamp physically connected to the taller ceiling,
 // while picture rail and furniture remain normal human proportions.
 const wire=home.indoor.children.find(q=>Math.abs(q.position.x-.1)<.015&&Math.abs(q.position.y-3.08)<.015&&Math.abs(q.position.z-.15)<.015);
 if(wire){const length=home.houseMass240.wallHeight-2.86;wire.scale.y*=length/.44;wire.position.y=2.86+length*.5;}
  home.houseMass240.xScale=sx;home.houseMass240.zScale*=sz;home.houseMass240.compactLoft=compact;
 home.entrance265={x:finalX+s*3.2*sx,z:finalZ,width:1.8*home.houseMass240.zScale,height:2.13*(home.houseMass240.wallHeight/3.4)};
 home.frontPath265={x:finalX+s*(porchCompress<1?Math.abs(3.22+(5.9-3.22)*porchCompress)*sx:Math.min(5.9*sx,7.5)),z:finalZ};
 // Keep expanded housing furnishings useful at human scale: the old 1.48m
 // bed gets a full-length mattress, with its actual collision box resized.
 const bedRecord=obstacles.slice(obstacleStart).find(o=>o.mesh?.name==='Bed frame');
 if(bedRecord){const factor=Math.max(1,1.95/bedRecord.d);bedRecord.d*=factor;bedRecord.mesh.scale.z*=factor;}
 bindFacadeArt255(home);claimResidence(home,oldChildren,obstacleStart);townHomes.push(home);makeResidenceRubble(home,style);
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
 inkArt.shop(scene,x,z,w,d,name);
 shopSites.push({x,z,w,d,name,entrance:{x:front,z},bounds:{minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2}});
}
// Central civic shops use the exact same landmark meshes as Sharon’s town.
for(let s of [-1,1]){slab(s*8,10,4,5,.07,0x718550);tree(s*8,10,s+2);prop(new T.BoxGeometry(1.8,.12,.55),0x795b40,s*8.1,.55,12.2);for(let k of [-1,1])prop(new T.BoxGeometry(.12,.55,.12),0x44484a,s*8.1+k*.65,.27,12.2)}for(let s of [-1,1]){slab(s*30,-34,10,13,.04,0x82916a);for(let j=0;j<3;j++)tree(s*(23+j*4),-42,j)}

// v1.45 town extension. 144x144 playable metres instead of 100x100.
const explorationItems=[],rooftopChecks=[],explorationStats={homes:0,clues:0,air:0};
const roadLinks=CORE_ROADS223.slice(9);
for(const q of roadLinks)road(q.x,q.z,q.w,q.d,q);
for(const s of [-1,1]){
 for(const [n,z] of [-39,-30,-8,3,25,36,45].entries())house(s*58,z,20+n+(s>0?7:0));
 // Legacy center-road concrete blocks replaced by the continuous painted street kit.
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
// The old edge allotments occupied two of the newly opened feeder lanes.
// Retain the scenery on adjacent grass, not on the running deck.
const allotments264=[];
for(let i=0;i<8;i++){let x=-66+i*18;if(Math.abs(x)<9)x=Math.sign(x||1)*10.7;
 if(x===-48)x=-53;if(x===42)x=35;
 const plot=slab(x,66,9,3,.055,0xa6a17d);plot.name='County grass allotment';allotments264.push({x,z:66,w:9,d:3});
 for(let k=0;k<3;k++)prop(new T.BoxGeometry(.15,.75,.15),0x786e53,x+(k-1)*2,.375,66)}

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
const metalMat=envMat(0x4a565b);

const lightFeet264=[];
const clearStreetDecor264=(x,z,w,d)=>!CORE_ROADS223.some(r=>Math.abs(r.x-x)<(r.w+w)/2+.12&&Math.abs(r.z-z)<(r.d+d)/2+.12);
for(let s of [-1,1])for(let z of [-35,-17,2,20,38,56]){let x=s*50.4;
 // Lamps may overhang at normal street height, but neither their posts
 // nor bins may occupy a running lane or the middle of a new junction.
 for(let tries=0;tries<12&&(!clearStreetDecor264(x,z,.24,.24)||!clearStreetDecor264(x+s*.55,z+1.1,.60,.65));tries++)z+=.75;
 lightFeet264.push({x,z,w:.24,d:.24},{x:x+s*.55,z:z+1.1,w:.60,d:.65});
 let lamp=new T.Group();lamp.name='County roadside fixture';lamp.position.set(x,0,z);scene.add(lamp);detailMesh(lamp,new T.CylinderGeometry(.065,.11,4.4,9),metalMat,0,2.2,0);detailMesh(lamp,new T.BoxGeometry(1.1,.12,.12),metalMat,-s*.49,4.35,0);detailMesh(lamp,new T.BoxGeometry(.45,.09,.35),envMat(0xffddb0),-s*.94,4.28,0);let bin=detailMesh(lamp,new T.BoxGeometry(.55,.8,.6),envMat(0x4b6853),s*.55,.4,1.1);detailMesh(lamp,new T.BoxGeometry(.60,.08,.65),metalMat,s*.55,.84,1.1)}
// Dairy complex: the comic's low brick processing wings, clerestory windows,
// metal vats and covered service court. The public street is outside; its
// widened access lane leads to the story's unchanged hero mission gate.
const plantSite={x:0,z:-32,w:27,d:19,driveway:{x:0,z:-23.5,w:10.2,d:6.1},gate:{x:0,z:-27},station:{x:0,z:-35},wings:[]};
slab(0,-32,27,19,.04,0x9c9b8d);slab(0,-23.5,10.2,6.1,.039,0x97958a);
const plantBrick=architectureMat(0x43566b,'brick'),plantSteel=architectureMat(0x668f91,'siding'),plantRoof=architectureMat(0x263747,'shingle'),plantTrim=architectureMat(0xe2c995),plantMetal=new T.MeshStandardMaterial({color:0xb9c6c6,roughness:.38,metalness:.56}),plantDark=architectureMat(0x526164);
function plantPart(w,h,d,ma,x,y,z,parent=scene){return detailMesh(parent,architecturalBox(w,h,d),ma,x,y,z);}
const hallStyle={wall:0x53697b,trim:0xc8b784,roof:0x263747,kind:'brick',door:0x546576,accent:0x3b5267};
// Graphic teal/lavender machinery and open pale circular vats recall the
// fictional setting's page 26 palette. The equipment is entirely imaginary,
// visual-only comic scenery, not a real processing installation.
const plantMint=architectureMat(0x7f9f94,'metal'),plantPale=architectureMat(0xcbdad0,'metal'),plantInk=architectureMat(0x405451,'metal');
const plantFlange=new T.MeshStandardMaterial({color:0xced3d0,metalness:.42,roughness:.34});
const vatWhite=new T.MeshStandardMaterial({color:0xe1f0ef,roughness:.24,metalness:.06,emissive:0x94adbc,emissiveIntensity:.075});
const vatBodyMats=[architectureMat(0x9c8bb6,'metal'),architectureMat(0x73b6b2,'metal')];
const plantFloor=architectureMat(0xaba99b,'tile'),crateWood=architectureMat(0x8c7155,'wood');
function plantName(parent,label,width=1.3,height=.26,x=0,y=0,z=0){
 const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d');q.fillStyle='#334d49';q.fillRect(0,0,512,96);q.strokeStyle='#d3d0b1';q.lineWidth=5;q.strokeRect(5,5,502,86);q.fillStyle='#f2e8c9';q.font='bold 39px serif';q.textAlign='center';q.textBaseline='middle';q.fillText(label,256,50);
 const mesh=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide}));mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
// Solid floors and fixtures have proper bounds in the shared map. The
// overhead beams/pendants are static decoration well above the walkway.
function plantFloorSlab(x,z,w,d){const m=plantPart(w,.05,d,plantFloor,x,.027,z);m.name='Dairy tiled service floor';return m;}

for(const sign of [-1,1]){
 const x=sign*9.54,inner=sign*6.02,outer=sign*13.02;
 const wing={x,z:-33,w:6.8,d:12.8,roof:null,vats:[],fixtures:[]};plantSite.wings.push(wing);
 plantFloorSlab(x,-33,6.65,12.5);
 // Pale bands and shallow floor stripes are decorative, never added as
 // extra blockers. They visually connect the service wing entrances.
 for(let j=0;j<5;j++)roadPaint(x,-27.8-j*2.5,5.8,.045,0xb6b59d);

 // Actual production wing walls; openings in inner wall and loading frontage
 // match the model. The service court and mission anchors remain unblocked.
 const out=box(outer,-33,.30,12.8,5.4,0x9d8069);glazedWall(out,12.8,.30,5.4,true,[-4.4,-1.8,1.8,4.4],hallStyle);
 const back=box(x,-39.4,7,.30,5.4,0x9d8069);glazedWall(back,7,.30,5.4,false,[-2.0,2.0],hallStyle);
 for(const z of [-27.55,-33.0,-38.45]){const len=z===-33?3.0:2.2;const w=box(inner,z,.29,len,5.4,0x9d8069);glazedWall(w,len,.29,5.4,true,[0],hallStyle);}
 for(const off of [-2.52,2.52]){const pier=box(x+off,-26.6,2.0,.30,5.4,0x9d8069);glazedWall(pier,2.0,.30,5.4,false,[0],hallStyle);}
 plantPart(3.2,1.3,.30,plantBrick,x,4.72,-26.60);
 plantPart(3.47,.23,.39,plantTrim,x,3.98,-26.42);
 // Loading-bay silhouette with corrugated canopy and chunky brick arches.
 plantPart(4.05,.16,.95,plantInk,x,4.03,-25.95);
 for(let n=0;n<8;n++)plantPart(.065,.075,.99,plantPale,x-1.78+n*.51,4.15,-25.95);
 for(const side of [-1,1]){
  plantPart(.45,.23,.44,plantTrim,x+side*1.78,3.80,-26.20);
  for(let j=0;j<4;j++)plantPart(.08,.39,.44,plantBrick,x+side*1.49,2.10+j*.44,-26.29);
 }

 for(const off of [-1.63,1.63])plantPart(.19,3.92,.38,plantTrim,x+off,1.96,-26.44);
 // Folded doors remain visually above the cleared opening.
 plantPart(3.20,.64,.24,plantSteel,x,4.21,-26.25);
 for(let j=0;j<4;j++)plantPart(3.18,.045,.28,plantDark,x,4.0+j*.13,-26.15);
 // Raised brick sill, façade pilasters and tall luminous clerestory panes.
 for(const sideX of [inner,outer]){
  for(const z of [-28.1,-30.55,-33,-35.45,-37.9]){
   plantPart(.20,5.50,.16,plantTrim,sideX+sign*.035,2.75,z);
   plantPart(.08,1.05,2.05,plantDark,sideX,4.25,z);
   const glass=new T.Mesh(new T.BoxGeometry(.095,.84,1.86),new T.MeshStandardMaterial({color:0xffdf9b,emissive:0xb48d48,emissiveIntensity:.45,roughness:.25,metalness:.04}));glass.position.set(sideX+sign*.085,4.25,z);scene.add(glass);
   for(let j=-1;j<=1;j++)plantPart(.14,.88,.035,plantTrim,sideX+sign*.13,4.25,z+j*.49);
   plantPart(.15,.034,1.90,plantTrim,sideX+sign*.13,4.25,z);
   plantPart(.28,.12,2.13,plantTrim,sideX+sign*.11,3.68,z);
  }
  plantPart(.25,.17,13.2,plantTrim,sideX,5.17,-33);
  plantPart(.30,.23,13.32,plantRoof,sideX,5.49,-33);
 }
 // Low pitched industrial roof plus stepped monitor roof. The industrial
 // interior is not a solid block: the shared center is an open service court.
 const roof=new T.Group();roof.name='Dairy elevated roof • visibility cutaway';roof.position.set(x,5.4,-33);scene.add(roof);wing.roof=roof;
 buildFactoryRoof209(T,wing,sign);
 // Oversized open pale vats: scalloped top lip, layered side bands,
 // original comic-coloured shells and the pale white graphic interior.
 for(const [vatIndex,z] of [-30.5,-36.4].entries()){
  const vat=box(x,z,2.60,2.60,2.65,0xbac7c7);const record=obstacles.at(-1);record.plantFixture='vat';record.h=2.82;record.fixed=true;wing.vats.push(record);
  vat.name='Dairy comic open vat';vat.geometry.dispose();vat.geometry=new T.CylinderGeometry(1.25,1.28,2.65,40,1,false);vat.material=vatBodyMats[sign>0?1:0];
  const lip=new T.Mesh(new T.TorusGeometry(1.24,.075,9,40),plantFlange);lip.rotation.x=Math.PI/2;lip.position.y=1.35;vat.add(lip);
  const surface=new T.Mesh(new T.CircleGeometry(1.17,48),vatWhite);surface.name='Original pale liquid graphic';surface.rotation.x=-Math.PI/2;surface.position.y=1.351;vat.add(surface);
  for(const radius of [.44,.83]){const swirl=new T.Mesh(new T.TorusGeometry(radius,.015,6,40),new T.MeshBasicMaterial({color:0xb4d1d4,transparent:true,opacity:.55}));swirl.rotation.x=Math.PI/2;swirl.position.y=1.365;vat.add(swirl);}
  for(const y of [-1.17,-.72,.23,.96,1.19]){const band=new T.Mesh(new T.TorusGeometry(1.263,.025,7,40),plantInk);band.rotation.x=Math.PI/2;band.position.y=y;vat.add(band);}
  // Broad alternating inked panels painted around the stylised vat shell.
  for(let n=0;n<8;n++){const a=n*Math.PI/4;const panel=inkArt.cub(vat,.055,.66,.58,n%2===0?0xbcc9dc:0x627d90,Math.cos(a)*1.249,-.12,Math.sin(a)*1.249);panel.rotation.y=-a;}
  const baseRing=new T.Mesh(new T.TorusGeometry(1.18,.075,8,32),plantMint);baseRing.rotation.x=Math.PI/2;baseRing.position.y=-1.20;vat.add(baseRing);
  for(let j=0;j<6;j++){const a=j*Math.PI/3;const foot=plantPart(.22,.18,.25,plantInk,Math.cos(a)*1.03,-1.21,Math.sin(a)*1.03,vat);foot.rotation.y=a;}
  // Stylised central medallion and three pastel crossbars on the open rim.
  const disk=new T.Mesh(new T.CylinderGeometry(.24,.24,.10,24),plantMint);disk.position.y=1.42;vat.add(disk);
  for(let j=0;j<3;j++){const a=j*Math.PI*2/3;const crossbar=plantPart(1.01,.07,.11,plantPale,Math.cos(a)*.62,1.44,Math.sin(a)*.62,vat);crossbar.rotation.y=-a;}
  const placard=plantName(vat,sign<0?'BAY '+(vatIndex+1):'BAY '+(vatIndex+3),.78,.19,sign*-1.275,.42,0);placard.rotation.y=-sign*Math.PI/2;
  plantPart(.16,.52,.44,plantTrim,-sign*1.24,-.30,.30,vat);
  plantPart(.18,.37,.29,plantDark,-sign*1.28,-.30,.30,vat);
 }
 // The fictional plant interior: high green roof frames, decorative
 // inspection gallery and lamps. The frames are raised and never impede
 // the unchanged ground-level circulation or objectives.
 const interior=new T.Group();interior.name='Dairy period roof beams, pendant lights and decorative gallery';scene.add(interior);wing.interior=interior;
 for(const z0 of [-28.55,-32.80,-37.10]){
  plantPart(6.65,.22,.16,plantInk,x,4.80,z0,interior);
  for(const k of [-1,1]){
   const brace=plantPart(2.95,.15,.14,plantMint,x+k*1.7,5.30,z0,interior);brace.rotation.z=-k*.35;
   plantPart(.20,.68,.19,plantMint,x+k*2.86,4.62,z0,interior);
  }
  // The raised comic silhouette is continuous when roof cutaway is active.
  plantPart(.76,.17,.17,plantMint,x,5.80,z0,interior);
  for(const local of [-1.70,1.70]){
   const lamp=new T.Mesh(new T.CylinderGeometry(.18,.43,.27,20),plantInk);lamp.position.set(x+local,4.31,z0);interior.add(lamp);
   plantPart(.045,.39,.045,plantInk,x+local,4.56,z0,interior);
   const lightPanel=new T.Mesh(new T.CircleGeometry(.245,20),new T.MeshBasicMaterial({color:0xf0e4b4}));lightPanel.rotation.x=Math.PI/2;lightPanel.position.set(x+local,4.17,z0);interior.add(lightPanel);
  }
 }
 const galleryX=outer-sign*.64;
 plantPart(.94,.12,11.95,plantInk,galleryX,3.84,-33,interior);
 for(let j=0;j<14;j++)plantPart(.86,.035,.065,plantPale,galleryX,3.91,-38.55+j*.855,interior);
 for(const side of [-1,1]){const railX=galleryX+side*.41;plantPart(.055,.055,11.95,plantMint,railX,4.33,-33,interior);
  for(let j=0;j<8;j++)plantPart(.055,.48,.055,plantMint,railX,4.10,-38.5+j*1.56,interior);}
 // Wall-mounted illustrated crate racks. Real ground fixtures are
 // registered as collision roots so their decorative cartons cannot
 // become disconnected debris in the hero scene.
 for(const z0 of [-28.55,-33.20,-38.0]){
  const shelf=box(outer-sign*.58,z0,.70,1.2,.92,0x8c7155);shelf.material=crateWood;shelf.name='Dairy carton crate';const r=obstacles.at(-1);r.plantFixture='crate';r.fixed=true;r.h=1.34;wing.fixtures.push(r);
  for(const y of [-.31,.31])plantPart(.74,.085,1.25,plantTrim,0,y,0,shelf);
  for(let j=0;j<4;j++)for(let k=0;k<2;k++){
   const carton=plantPart(.27,.39,.23,architectureMat(k?0xecdfb8:0xf1ead7),k*.30-.15,.62,-.42+j*.28,shelf);
   for(const flank of [-1,1]){const fold=plantPart(.146,.05,.23,plantPale,flank*.067,.22,0,carton);fold.rotation.z=-flank*.31;}
   plantPart(.02,.14,.16,plantMint,-sign*.146,.04,0,carton);
  }
 }
 // Graphic interior walls reference the mint and lavender panels on page 26.
 for(const edge of [-1,1]){
  const wx=x+edge*3.36;
  for(let j=0;j<5;j++){const zz=-28.1-j*2.45;
   inkArt.cub(interior,.10,.12,2.26,0x253d4b,wx,3.30,zz);
   inkArt.cub(interior,.11,.23,2.24,0x9bb9aa,wx,3.10,zz);
   inkArt.cub(interior,.12,.80,.12,0x557a7d,wx,3.65,zz-1.10);
  }
 }
 // Exterior graphic frontage, with the high canopy above the actual open loading bay.
 inkArt.cub(scene,5.95,.76,.18,0x283848,x,5.02,-26.34);
 inkArt.sign(scene,sign<0?'KING’S CROSSING':'DAIRY COMPANY',5.67,.64,x,5.02,-26.22,0);
 // Dark graphic pilasters, deep masonry footing and highlighted clerestory bands.
 for(const xSide of [inner,outer]){
  const dir=Math.sign(xSide-x);
  for(const zz of [-28.1,-30.55,-35.45,-37.9])inkArt.window(scene,xSide+dir*.20,4.30,zz,1.82,.84,dir,0xe4c993,0xffde96,0x243043,true);
  inkArt.cub(scene,.25,.18,12.55,0x263747,xSide,3.54,-33);
  inkArt.cub(scene,.30,.20,12.8,0xb5ad8b,xSide,.23,-33);
 }
 // Period chimneys at the back, not in the roadway.
 const chimney=new T.Mesh(new T.CylinderGeometry(.46,.57,3.5,16),plantBrick);chimney.name='Dairy primary skyline chimney';chimney.position.set(outer-sign*.65-x,7.11-5.4,-38.5+33);roof.add(chimney);
 const cap=new T.Mesh(new T.CylinderGeometry(.60,.60,.18,20),plantTrim);cap.position.set(outer-sign*.65-x,8.91-5.4,-38.5+33);roof.add(cap);
 const second=new T.Mesh(new T.CylinderGeometry(.33,.43,2.38,18),plantBrick);second.name='Dairy second skyline chimney';second.position.set(outer-sign*1.55-x,6.62-5.4,-37.02+33);roof.add(second);
 plantPart(.72,.12,.72,plantInk,outer-sign*1.55-x,7.88-5.4,-37.02+33,roof);plantPart(.88,.12,.88,plantTrim,outer-sign*.65-x,8.96-5.4,-38.50+33,roof);
 const marquee=new T.Group();scene.add(marquee);marquee.position.set(x,0,-26.02);for(const side of [-1,1]){plantPart(.20,.18,.24,plantInk,side*2.72,.12,0,marquee);plantPart(.10,1.36,.11,plantMint,side*2.72,.85,0,marquee);plantPart(.30,.18,.24,plantTrim,side*2.72,1.59,0,marquee);}

}
addPlantCourtyard209(T,{scene,box,obstacles,plantSite,architectureMat});
// The raised visual connector makes the two production wings read as one
// illustrated complex; the ground-level treatment courtyard stays clear.
plantSite.overhead=createPlantOverhead209(T,scene);
for(const side of [-1,1]){
 roadPaint(side*4.7,-32,.105,13.6,0xc9ad62);
 for(const z of [-25.7,-38.4])roadPaint(side*4.7,z,.85,.13,0xc9ad62);
}
// Central private courtyard: raised visual gantry, aged surface and
// operation-neutral signage. Keep the story x=0..3 and z=-30..-35 lane open.
for(const k of [-1,1]){
 for(let j=0;j<8;j++)roadPaint(k*4.35,-27.3-j*1.5,.075,.69,0xd3b66d);
 for(let j=0;j<6;j++)roadPaint(k*(4.7+(j%2)*.22),-38.2+(j%3)*.3,.36,.075,0x73796f);
 const stop=new T.Group();stop.position.set(k*5.15,0,-25.25);scene.add(stop);
 plantPart(.08,.88,.08,plantInk,0,.44,0,stop);plantPart(.42,.32,.13,plantTrim,0,1.00,0,stop);
 const sign=plantName(stop,k<0?'BAY A':'BAY B',.42,.23,0,1.03,.078);
}
for(let j=0;j<4;j++){const c=roadPaint(-1.6+j*1.06,-24.1,1.00,.15,0xc2bba4);c.userData.publicInfrastructure=true;}
// View into the hall only when the camera follows the player inside; from
// outside and from above, the full factory architecture stays visible.
function updatePlantVisibility(pos){
 for(const wing of plantSite.wings){const inside=Math.abs(pos.x-wing.x)<wing.w/2-.12&&Math.abs(pos.z-wing.z)<wing.d/2-.18&&Math.max(0,pos.y??0)<4.7;wing.roof.visible=!inside;}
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
ground.material.map=surfaceTexture('#85936b','grass');ground.material.map.repeat.set(heroFeatures?107:50,heroFeatures?107:50);ground.material.color.set(0xffffff);ground.material.needsUpdate=true;

for(let s of [-1,1])for(let z of [-12,0,12]){let x=s*7.1;prop(new T.BoxGeometry(.75,.65,1.5),0x52604d,x,.325,z);for(let k=0;k<3;k++)prop(new T.IcosahedronGeometry(.45,1),0x42653a,x,.8,z+(k-1)*.45)}
const extraAttilanStart=new Set(scene.children),extraAttilanObs=obstacles.length;for(let s of [-1,1])for(let j=0;j<5;j++){let x=s*(16+j%2*5),z=23+j*4;let height=7+(j%3)*3;let tower=box(x,z,3.8,3.8,height,0x6e7998);for(let k=1;k<height;k+=1.4)prop(new T.BoxGeometry(3.9,.14,3.9),0xc5aa77,0,k-height/2,0,tower);prop(new T.CylinderGeometry(.35,1.9,2.8,8),0x9a7b50,0,height/2+1.4,0,tower)}
for(let s of [-1,1])for(let j=0;j<5;j++){let x=s*(3.8+j*.25),z=24+j*2.6;prop(new T.BoxGeometry(.65,.4,1.2),0xb69e79,x,.2,z);prop(new T.IcosahedronGeometry(.32,1),0x527e68,x,.65,z)}

for(const m of scene.children)if(!extraAttilanStart.has(m)){attilanMeshes.push(m);m.visible=false}attilanObstacles.push(...obstacles.splice(extraAttilanObs));for(let s of [-1,1]){for(let z of [20,30,40]){tree(s*32,z,z);if(!(s===1&&z===30))tree(s*39,z+2,z+1)}for(let z of [-14,-4,6]){prop(new T.BoxGeometry(.12,1.1,.12),0x625447,s*41,.55,z);prop(new T.BoxGeometry(.12,.12,8),0x8e7959,s*41,.8,z)}}
 // Surrounding city skyline: batched geometry and procedural facade atlases.
const cityGround=new T.Mesh(new T.PlaneGeometry(420,420),mat(0x82906c));cityGround.rotation.x=-Math.PI/2;cityGround.position.y=-.12;scene.add(cityGround);
let citySeed=912;function cityRand(){citySeed=(citySeed*1664525+1013904223)>>>0;return citySeed/4294967296}
const cityStyles=[['#827e77','#384b59'],['#a69a86','#405364'],['#596c7c','#283c50'],['#936e5b','#394651']];
if(!heroFeatures)for(let style=0;style<4;style++){
let c=document.createElement('canvas');c.width=256;c.height=512;let q=c.getContext('2d');q.fillStyle=cityStyles[style][0];q.fillRect(0,0,256,512);
for(let y=0;y<512;y+=32){q.fillStyle='#ffffff24';q.fillRect(0,y,256,3);for(let x=8;x<248;x+=32){q.fillStyle='#292e35';q.fillRect(x-2,y+5,22,23);q.fillStyle=cityRand()<.12?'#c9b78c':cityStyles[style][1];q.fillRect(x,y+7,18,19);q.fillStyle='#ffffff22';q.fillRect(x,y+7,18,3);q.fillRect(x+8,y+7,2,19)}}
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let material=new T.MeshStandardMaterial({map:tex,roughness:.86});let specs=[];
for(let x=-105;x<=105;x+=15)for(let z=-105;z<=105;z+=15){if(Math.abs(x)<83&&Math.abs(z)<83)continue;if(Math.abs(x)<8||Math.abs(z)<8||z>72||Math.abs(x)>98)continue;if(((Math.round((x+105)/15)*7+Math.round((z+105)/15)*3)%4)!==style)continue;let w=8+cityRand()*4,d=8+cityRand()*4,height=4.5+cityRand()*4.0;if(Math.abs(x)>95||Math.abs(z)>95)height+=cityRand()*2;specs.push({x:x+(cityRand()-.5)*2,z:z+(cityRand()-.5)*2,w,d,height})}
let mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,specs.length),roof=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0x535c65),specs.length),dummy=new T.Object3D();
specs.forEach((b,i)=>{dummy.position.set(b.x,b.height/2,b.z);dummy.scale.set(b.w,b.height,b.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);dummy.position.set(b.x,b.height+.4,b.z);dummy.scale.set(b.w*.75,.8,b.d*.75);dummy.updateMatrix();roof.setMatrixAt(i,dummy.matrix)});scene.add(mesh,roof);
}

// Soft distant hills frame the rural skyline without adding game obstacles.
const hillMaterial=envMat(0x788760);if(!heroFeatures)for(const side of [-1,1])for(let i=0;i<3;i++){
 const hill=new T.Mesh(new T.SphereGeometry(1,16,10),hillMaterial);hill.position.set(side*(99+i*26),-3.3,47+i*34);hill.scale.set(40+i*5,10+i*2,35+i*6);scene.add(hill);
}
// Batching is purely presentational. Keep every structural collider, car,
// house door, roof and scene-change prop independent. Combine only static
// decoration of the same material within a small spatial cell.
function batchStatic(parent,excluded=new Set(),cell=18){
 const bins=new Map();let count=0;
 // Exact standard-material compatibility: keep all texture/lighting/render
 // state, only move diffuse tint into a vertex attribute. Never combine
 // transparent, shader-customized, animated, or independently owned meshes.
 const colored=m=>parent!==scene&&m.isMeshStandardMaterial&&!m.isMeshPhysicalMaterial&&!m.vertexColors&&!m.transparent&&m.onBeforeCompile===T.Material.prototype.onBeforeCompile&&!m.alphaHash;
 const keyOf=m=>colored(m)?['tint',m.type,m.map?.uuid,m.bumpMap?.uuid,m.normalMap?.uuid,m.roughnessMap?.uuid,m.metalnessMap?.uuid,m.aoMap?.uuid,m.emissiveMap?.uuid,m.lightMap?.uuid,m.displacementMap?.uuid,m.alphaMap?.uuid,m.envMap?.uuid,m.roughness,m.metalness,m.bumpScale,m.normalScale?.x,m.normalScale?.y,m.normalMapType,m.aoMapIntensity,m.lightMapIntensity,m.displacementScale,m.displacementBias,m.emissive?.getHex(),m.emissiveIntensity,m.envMapIntensity,m.side,m.depthTest,m.depthWrite,m.depthFunc,m.colorWrite,m.opacity,m.alphaTest,m.polygonOffset,m.polygonOffsetFactor,m.polygonOffsetUnits,m.toneMapped,m.fog,m.flatShading,m.blending,m.premultipliedAlpha,m.dithering,m.wireframe].join(':'):m.uuid;
 for(const o of [...parent.children]){
  if(!o.isMesh||o.isInstancedMesh||!o.visible||excluded.has(o)||o.userData.publicInfrastructure||o.children.length||Array.isArray(o.material)||o.material.transparent||o.geometry.attributes.color||!o.geometry.attributes.position)continue;
  count++;const key=keyOf(o.material)+':'+o.castShadow+':'+o.receiveShadow+':'+o.renderOrder+':'+Math.floor(o.position.x/cell)+':'+Math.floor(o.position.z/cell);
  if(!bins.has(key))bins.set(key,[]);bins.get(key).push(o);
 }
 parent.userData.unbatchedMeshCount=Math.max(parent.userData.unbatchedMeshCount||0,parent.children.length);
 for(const list of bins.values()){
  const useTint=colored(list[0].material);
  if(list.length<(useTint?2:3))continue;
  const nverts=list.reduce((n,m)=>n+(m.geometry.index?.count||m.geometry.attributes.position.count),0);
  const pp=new Float32Array(nverts*3),nn=new Float32Array(nverts*3),uu=new Float32Array(nverts*2),cc=useTint?new Float32Array(nverts*3):null;
  let off=0;
  for(const mesh of list){
   mesh.updateMatrix();const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone();g.applyMatrix4(mesh.matrix);if(!g.attributes.normal)g.computeVertexNormals();
   const p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv?.array;
   pp.set(p,off*3);nn.set(n,off*3);if(uv)uu.set(uv,off*2);
   if(cc){const c=mesh.material.color;for(let i=off*3;i<(off+g.attributes.position.count)*3;i+=3){cc[i]=c.r;cc[i+1]=c.g;cc[i+2]=c.b;}}
   off+=g.attributes.position.count;g.dispose();parent.remove(mesh);
  }
  const merged=new T.BufferGeometry();merged.setAttribute('position',new T.BufferAttribute(pp,3));merged.setAttribute('normal',new T.BufferAttribute(nn,3));merged.setAttribute('uv',new T.BufferAttribute(uu,2));if(cc)merged.setAttribute('color',new T.BufferAttribute(cc,3));merged.computeBoundingSphere();
  const base=list[0].material,material=useTint?base.clone():base;if(useTint){material.color.set(0xffffff);material.vertexColors=true;}
  const mesh=new T.Mesh(merged,material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;mesh.renderOrder=list[0].renderOrder;mesh.userData.staticTownBatch=true;parent.add(mesh);
 }
}
// Existing core yard trees retain their authored ownership but no trunk or
// canopy is allowed to grow through the widened shell. Fit displaced trees
// to nearby grass before batching scene roots.
const coreTrees265=scene.children.filter(o=>o.userData.foliage);
const houseParcels265=townHomes.map(h=>({h,x:h.x,z:h.z,w:h.bounds.maxX-h.bounds.minX,d:h.bounds.maxZ-h.bounds.minZ}));
const intersectsFoot265=(x,z,r,m)=>Math.abs(x-r.x)<r.w*.5+m&&Math.abs(z-r.z)<r.d*.5+m;
let relocatedCoreTrees265=0;
for(const treeRoot of coreTrees265){
 const b=new T.Box3().setFromObject(treeRoot),size=b.getSize(new T.Vector3()),margin=Math.max(size.x,size.z)*.46;
 const houseClear=(x,z,m)=>!houseParcels265.some(q=>intersectsFoot265(x,z,q,m)||intersectsFoot265(x,z,q.h.roofSpec240,m*.75));
 if(houseClear(treeRoot.position.x,treeRoot.position.z,margin))continue;
 const owner=townHomes.find(h=>h.id===treeRoot.userData.residenceId);
 const clear=(x,z,m,keepLot)=>Math.abs(x)<68&&Math.abs(z)<68&&houseClear(x,z,m)&&(!keepLot||!owner||x>=owner.lotBounds.minX-.3&&x<=owner.lotBounds.maxX+.3&&z>=owner.lotBounds.minZ-.3&&z<=owner.lotBounds.maxZ+.3)&&!CORE_ROADS223.some(r=>intersectsFoot265(x,z,r,.42))&&!obstacles.some(o=>o.h>.3&&intersectsFoot265(x,z,o,.38))&&!coreTrees265.some(o=>o!==treeRoot&&Math.hypot(o.position.x-x,o.position.z-z)<1.1);
 let found=null;
 for(const [m,lot] of [[margin,true],[margin,false],[.70,false]]){for(let d=.40;!found&&d<=10;d+=.40)for(let j=0;!found&&j<32;j++){const a=j*Math.PI/16,x=treeRoot.position.x+Math.cos(a)*d,z=treeRoot.position.z+Math.sin(a)*d;if(clear(x,z,m,lot))found={x,z};}if(found)break;}
 if(found){treeRoot.position.x=found.x;treeRoot.position.z=found.z;treeRoot.userData.relocated265=true;relocatedCoreTrees265++;}
}
const streetFinishRoot=new T.Group();streetFinishRoot.name='Original town · continuous curbs and paving';streetFinishRoot.userData.publicInfrastructure=true;scene.add(streetFinishRoot);
const streetFinishPlan=planStreetDetails223(streetSurfaces,heroFeatures?[...streetSurfaces,...OUTER_ROADS223]:streetSurfaces,{core:true,obstacles:[...obstacles,{...garageApron,h:1}]});
appendStreetGeometry223(T,streetFinishRoot,streetFinishPlan);
const unbatchable=new Set([ground,grid,cityGround,...attilanMeshes,...obstacles.map(o=>o.mesh).filter(Boolean),...townHomes.flatMap(h=>h.visualRoots)]);
batchStatic(scene,unbatchable);
batchStatic(plantSite.overhead,new Set(),99);
for(const wing of plantSite.wings){batchStatic(wing.roof,new Set(),99);batchStatic(wing.interior,new Set(),99);for(const r of [...wing.vats,...wing.fixtures])batchStatic(r.mesh,new Set(),99);}
for(const home of townHomes){batchStatic(home.decor,new Set(),99);for(const g of home.panelDecor255||[])batchStatic(g,new Set(),99);if(home.massRoot240)batchStatic(home.massRoot240,new Set(),99);batchStatic(home.indoor,new Set(),99);batchStatic(home.roof,new Set(),99);for(const o of home.colliderRecords)batchStatic(o.mesh,new Set(),99);}
// Same mesh positions and collision registry for both player modes. Hero-only
// discovery markers and hidden later-story sets do not alter physical geometry.
function updateCivilianHomes(pos,dt=.016){
 for(const home of townHomes){
  const entranceX=home.entrance265.x,dist=Math.hypot(pos.x-entranceX,pos.z-home.z),inside=residenceInside265(home,pos.x,pos.z,.10)&&pos.y<(home.houseMass240?.wallHeight||3.4)-.17;
  home.door.rotation.y=T.MathUtils.damp(home.door.rotation.y,dist<2.1||inside?-home.side*Math.PI/2:0,8,dt);
  home.roof.visible=!inside;
  if(home.indoor)home.indoor.visible=inside||Math.hypot(pos.x-home.x,pos.z-home.z)<26&&Math.max(0,pos.y??0)<12;
 }
}
return {stepTreeWind:stepTownWind214,id:SHARED_TOWN_WORLD_ID,mat,ground,grid,obstacles,box,envMat,prop,slab,road,roadPaint,houseFinish,architectureMat,detailMesh,architecturalBox,townHomes,townResidents,houseLots,shopSites,streetSurfaces,streetFinishPlan,roadSurfaces:streetSurfaces,roadsideFootprints264:[...allotments264,...lightFeet264],coreTrees265,relocatedCoreTrees265,garageApron,recreationPad,trainingYard:{x:37,z:36},plantSite,tree,ROAD_CAR_TYPES,buildRoadCar,streetCars,shop,roadLinks,explorationItems,rooftopChecks,explorationStats,attilanMeshes,attilanObstacles,showAttilan,surfaceTexture,cityGround,updateCivilianHomes,updatePlantVisibility};
}
