import {createTownTree} from './environment-polish.js?v=165';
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
function road(x,z,w,d){const m=slab(x,z,w,d,.035,0x41464b),g=m.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){if(n.getY(i)>.8)uv.setXY(i,(p.getX(i)+x)/4,(p.getZ(i)+z)/4);}uv.needsUpdate=true;return m;}
function roadPaint(x,z,w,d,c){let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({color:c,roughness:.96,polygonOffset:true,polygonOffsetFactor:-1}));m.rotation.x=-Math.PI/2;m.position.set(x,.068,z);m.receiveShadow=true;m.castShadow=false;scene.add(m);return m;}
road(0,0,8,132);road(0,70,8,12);road(0,-18,76,7);road(0,15,76,6);road(-23,-1.5,6,33);road(23,-1.5,6,33);road(-38,-1.5,5,33);road(38,-1.5,5,33);
for(let s of [-1,1]){slab(s*5.2,0,2.4,126,.09,0xb9b5a7);for(let z=-29;z<18;z+=2){if(Math.abs(z+18)<4||Math.abs(z-13)<3)continue;slab(s*4.1,z,.18,1.95,.12,0xc6c1b3)}}
for(let z=-29;z<18;z+=4){if(Math.abs(z+18)<5||Math.abs(z-13)<3)continue;roadPaint(0,z,.12,1.8,0xd9b65c)}
const finishCache=new Map();function houseFinish(kind){let key="hq2:"+kind;if(finishCache.has(key))return finishCache.get(key);let c=document.createElement("canvas");c.width=c.height=512;let q=c.getContext("2d");let seed=23987;for(let i=0;i<kind.length;i++)seed=Math.imul(seed^kind.charCodeAt(i),1664525)>>>0;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);q.fillStyle=({siding:"#e0dcd4",brick:"#e0ccbf",stone:"#d3d2cb",shingle:"#aba29a",wood:"#d7bea0",plaster:"#d9d6d0",concrete:"#bbb9af"}[kind]||"#d5d0c7");q.fillRect(0,0,512,512);if(kind==="siding"||kind==="wood"){for(let y=0;y<512;y+=21){q.fillStyle="rgba(20,23,22,.17)";q.fillRect(0,y,512,2);q.fillStyle="rgba(255,255,255,.22)";q.fillRect(0,y+3,512,2);if(kind==="wood")for(let n=0;n<13;n++){q.fillStyle="rgba(50,37,26,.075)";q.fillRect(rnd()*512,y+4+rnd()*12,8+rnd()*42,1)}}}if(kind==="brick"||kind==="stone"){const w=kind==="brick"?82:124,hh=kind==="brick"?31:58;for(let y=0;y<512;y+=hh){const off=Math.floor(y/hh)%2?w/2:0;for(let x=-w;x<512;x+=w){let xx=x+off;q.fillStyle="rgba(255,255,255,"+(.03+.11*rnd())+")";q.fillRect(xx+2,y+2,w-4,hh-4);q.fillStyle="rgba(49,42,40,.23)";q.fillRect(xx,y,w,2);q.fillRect(xx,y,2,hh)}}}if(kind==="shingle"){for(let y=0;y<512;y+=24){for(let x=-52;x<512;x+=52){let xx=x+(Math.floor(y/24)%2)*26;q.fillStyle="rgba(25,24,26,.18)";q.fillRect(xx,y+20,50,3);q.fillRect(xx,y,2,21);q.fillStyle="rgba(255,255,255,.12)";q.fillRect(xx+2,y+3,47,2)}}}for(let n=0;n<7400;n++){q.fillStyle=rnd()>.5?"rgba(255,255,255,.035)":"rgba(0,0,0,.035)";q.fillRect(rnd()*512,rnd()*512,1+rnd()*3,1+rnd()*3)}let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;finishCache.set(key,t);return t}
// Architectural detailing is deliberately attached to each house and not a structural collider.
const architectureMaterials=new Map();function architectureMat(color,kind){const id=color+":"+kind;if(architectureMaterials.has(id))return architectureMaterials.get(id);let m=envMat(color).clone();if(kind){m.map=houseFinish(kind);m.roughness=kind==="shingle"?.94:.84;m.metalness=0;m.needsUpdate=true}architectureMaterials.set(id,m);return m}
function detailMesh(parent,geometry,material,x,y,z){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=false;m.receiveShadow=true;parent.add(m);return m}
// Shared detailed geometry avoids per-house buffer duplication.
const architecturalBoxes=new Map();function architecturalBox(w,h,d){const k=w+":"+h+":"+d;if(!architecturalBoxes.has(k))architecturalBoxes.set(k,new T.BoxGeometry(w,h,d));return architecturalBoxes.get(k)}
function decorateHouse(home,index){let {x,z,side:s,roof}=home;const trim=envMat([0xe1d5bd,0xe7e3d6,0xcfc4ac,0xdce0d7][index%4]);const dark=envMat(0x423b37),wood=envMat(0x735a48),glass=envMat(0x42667b);const put=(parent,w,h,d,mat,x,y,z)=>detailMesh(parent,architecturalBox(w,h,d),mat,x,y,z);let deco=new T.Group();deco.position.set(x,0,z);scene.add(deco);home.decor=deco;
 // Eaves, gutters, wall boards, shutters, porch canopy, and a clear doorway.
 for(let k of [-1,1]){let e=put(roof,7.3,.16,.14,trim,0,.04,k*3.29);e.rotation.x=k*.39;put(roof,7.3,.07,.11,dark,0,.06,k*3.39)}
 put(roof,7.3,.16,.16,trim,0,1.49,0);
 for(let side of [-1,1]){let edge=put(deco,.16,3.12,.16,trim,side*3.18,1.61,-2.87);put(deco,.16,3.12,.16,trim,side*3.18,1.61,2.87);for(let k of [-1,1]){let px=side*3.21,pz=k*1.68;put(deco,.13,1.5,.12,trim,px,1.88,pz-.74);put(deco,.13,1.5,.12,trim,px,1.88,pz+.74);put(deco,.16,.12,1.6,trim,px,2.6,pz);put(deco,.16,.12,1.6,trim,px,1.13,pz);put(deco,.11,1.30,.56,wood,px+side*.12,1.88,pz-1.03);put(deco,.11,1.30,.56,wood,px+side*.12,1.88,pz+1.03);for(let j=0;j<4;j++){put(deco,.13,.035,.48,trim,px+side*.13,1.48+j*.3,pz-1.03);put(deco,.13,.035,.48,trim,px+side*.13,1.48+j*.3,pz+1.03)}}}
 // No decorative mesh crosses the opening along the door's center.
 for(let k of [-1,1]){put(deco,.18,2.2,.16,trim,s*3.35,1.11,k*.76);put(deco,.20,.15,1.75,trim,s*3.35,2.25,0);put(deco,1.20,.09,2.45,wood,s*4.02,2.65,0);put(deco,.12,2.55,.12,trim,s*4.58,1.34,k*1.15);put(deco,.09,.10,2.1,trim,s*4.57,1.93,k*.55)}
 put(deco,1.42,.17,2.40,wood,s*4.0,2.59,0);
 // Porch railing and actual walk-up steps.
 for(let j=0;j<3;j++)put(deco,.55,.08,1.8+j*.35,architectureMat(0xa7a296),s*(4.07+j*.48),.14-j*.035,0);
 // Foundation courses, downspouts, mailboxes, lamps, shrubs.
 for(let k of [-1,1]){put(deco,.13,.32,5.86,architectureMat(0x938476),k*3.25,.18,0);put(deco,.24,.32,.15,trim,k*3.20,.16,-2.9);put(deco,.11,3,.11,architectureMat(0x647079),k*3.25,1.56,2.72)}
 put(deco,.25,.36,.24,architectureMat(0x8f7b60),s*4.4,.62,-1.35);detailMesh(deco,new T.SphereGeometry(.15,12,8),envMat(0xffe3a1),s*3.51,2.47,-1.25);
 for(let k of [-1,1]){let hedge=detailMesh(deco,new T.IcosahedronGeometry(.48,1),envMat(k===1?0x4e783f:0x607d45),s*4.95,.43,k*2.5);hedge.scale.set(1.1,.65,1.2)}
 // Five architectural finishes and individual exterior features on every home.
 const kinds=["siding","brick","plaster","wood","stone"],kind=kinds[index%5];
 const bodyColors=[0xe4ded0,0xb48c7c,0xe7d9c7,0xcdbb98,0xb4b1a8];
 for(const wall of home.walls)wall.mesh.material=architectureMat(bodyColors[index%5],kind);
 const roofTone=[0x726864,0x5e5959,0x69737b,0x8b7566,0x5e6864][index%5];
 for(const panel of roof.children){if(panel.geometry?.type==="BoxGeometry"&&panel.geometry.parameters.width>=7.1){panel.material=architectureMat(roofTone,"shingle")}}
 // Corner masonry, water tables, raised sills, and side-facing framed windows.
 for(const side of [-1,1])for(const end of [-1,1]){put(deco,.16,3.15,.18,trim,side*3.24,1.68,end*2.9);put(deco,.42,.24,.38,architectureMat(0xaaa298,"stone"),side*3.17,.16,end*2.85)}
 const windowWall=home.walls[0].mesh,outer=-s*.17;
 for(const k of [-1,1]){const win=new T.Group();win.position.set(outer,.17,k*1.48);windowWall.add(win);const shiny=new T.MeshStandardMaterial({color:0x769db1,metalness:.08,roughness:.2,transparent:true,opacity:.83,side:T.DoubleSide});
 put(win,.06,1.06,1.02,shiny,outer*.12,0,0);put(win,.09,1.25,.08,trim,outer*.26,0,-.54);put(win,.09,1.25,.08,trim,outer*.26,0,.54);
 put(win,.09,.07,1.23,trim,outer*.26,.65,0);put(win,.09,.07,1.23,trim,outer*.26,-.65,0);
 put(win,.10,.06,1.16,trim,outer*.30,0,0);put(win,.10,1.15,.07,trim,outer*.30,0,0);
 put(win,.25,.08,1.38,architectureMat(0xa6a095,"stone"),outer*.5,-.71,0);
 if(index%3!==2){for(const side2 of [-1,1]){const sh=put(win,.09,1.2,.25,wood,outer*.44,0,side2*.75);for(let row=-4;row<=4;row++)put(sh,.015,.024,.20,trim,0,row*.1,0)}}
 }
 // Roof fascias, ridge cap and shingle courses silhouette.
 for(const side of [-1,1]){let bar=put(roof,7.42,.13,.15,trim,0,.07,side*3.37);bar.rotation.x=side*.39}
 put(roof,7.32,.15,.22,architectureMat(0x665d55,"shingle"),0,1.47,0);
 if(index%5===1||index%5===4){put(roof,.68,1.1,.70,architectureMat(0xb0897c,"brick"),-1.73,1.7,-.92);put(roof,.81,.13,.84,dark,-1.73,2.31,-.92)}
 if(index%5===2){const bay=new T.Group();bay.position.set(s*3.38,1.65,1.63);deco.add(bay);put(bay,.46,1.43,1.58,architectureMat(0xe4d6c7,"plaster"),0,0,0);put(bay,.075,1.1,1.26,glass,s*.26,0,0);put(bay,.56,.12,1.8,dark,0,.78,0)}
 if(index%5===3){for(const k of [-1,1]){put(deco,.11,1.43,.10,wood,s*4.6,1.0,k*.91);put(deco,1.25,.09,.09,wood,s*4.6,1.9,k*.91)}}
 for(const k of [-1,1]){const shrub=detailMesh(deco,new T.IcosahedronGeometry(.37,1),architectureMat(index%2?0x63804a:0x4d7448),s*4.8,.45,k*2.45);shrub.scale.set(1.2,.74,.96);put(deco,.36,.2,.38,architectureMat(0x957d65,"brick"),s*4.8,.15,k*2.45)}
 // Address plaque with a different number for each lot.
 const c=document.createElement("canvas");c.width=c.height=64;const ctx=c.getContext("2d");ctx.fillStyle="#29363d";ctx.fillRect(0,0,64,64);ctx.font="bold 29px sans-serif";ctx.fillStyle="#f0e7d9";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(110+7*index),32,34);
 const addr=new T.Mesh(new T.PlaneGeometry(.28,.28),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),side:T.DoubleSide}));addr.position.set(s*3.42,1.52,-1.1);addr.rotation.y=s*Math.PI/2;deco.add(addr);

 // Chimneys and dormers are stable visual-only roof children.
 if(index%3===0){let dorm=new T.Group();dorm.position.set((index%2?1:-1)*.8,1.24,-1.4);roof.add(dorm);put(dorm,1.5,.95,.25,trim,0,.08,0);put(dorm,.9,.55,.10,glass,0,.09,-.14);let peak=put(dorm,1.7,.12,1.1,architectureMat(0x514a45,"shingle"),0,.58,0);peak.rotation.x=.46}
 if(index%4===2){put(deco,1.2,.08,1.6,trim,-s*2.05,.73,2.18);put(deco,.10,.85,.11,wood,-s*2.05,.38,2.18)}
}
const townHomes=[],townResidents=[];const houseLots=[];function house(x,z,i){if(houseLots.some(q=>Math.abs(q.x-x)<10&&Math.abs(q.z-z)<9))return;houseLots.push({x,z});let color=[0xb7a58c,0xc3c6b5,0x9d6550][i%3],s=x>0?-1:1;let home={x,z,walls:[],roof:null,layout:i%4,inspected:false,clue:i%4};function wall(a,b,w,d){box(a,b,w,d,3.4,color);home.walls.push(obstacles.at(-1))}wall(x-s*3.2,z,.25,6);wall(x,z-2.9,6.6,.25);wall(x,z+2.9,6.6,.25);wall(x+s*3.2,z-1.83,.25,2.34);wall(x+s*3.2,z+1.83,.25,2.34);home.roof=new T.Group();home.roof.position.set(x,3.4,z);scene.add(home.roof);for(let k of [-1,1]){let panel=prop(new T.BoxGeometry(7.1,.18,3.65),0x55453e,0,.72,k*1.62,home.roof);panel.rotation.x=k*.39}for(let k of [-1,1]){let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute([k*3.3,0,-3.15,k*3.3,0,3.15,k*3.3,1.40,0],3));g.computeVertexNormals();let m=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide}));home.roof.add(m)}let door=new T.Group();door.position.set(x+s*3.2,0,z-.64);scene.add(door);prop(new T.BoxGeometry(.10,2.12,1.26),0x68442e,0,1.06,.63,door);for(let q of [.35,1.15,1.85])prop(new T.BoxGeometry(.12,.48,.98),0x80583b,0,q,.63,door);prop(new T.SphereGeometry(.055,8,6),0xc9a15b,s*.08,1.05,1.14,door);home.door=door;home.side=s;prop(new T.BoxGeometry(.25,1.18,1.32),color,x+s*3.2,2.81,z);prop(new T.BoxGeometry(.65,1.4,.65),0x8c5442,1.8,1.05,-1,home.roof);let frame=home.walls.at(-1).mesh;for(let k of [-1,1]){prop(new T.BoxGeometry(.32,.12,2.45),0xe2d6bd,0,-1.6,0,home.walls[k===1?4:3].mesh);let win=prop(new T.BoxGeometry(.06,1.12,1.18),0x537986,s*.16,.25,0,home.walls[k===1?4:3].mesh);prop(new T.BoxGeometry(.08,.06,1.18),0xe2d6bd,s*.20,.25,0,home.walls[k===1?4:3].mesh)}prop(new T.BoxGeometry(.34,.24,1.5),0xe2d6bd,x+s*3.2,2.25,z,home.roof.parent);slab(x,z,6.3,5.7,.045,0x9b8064);prop(new T.BoxGeometry(2,.55,.85),0x596f72,x-s*1.8,.35,z-1.9);prop(new T.BoxGeometry(1.1,.65,1.4),0x79583e,x,.36,z+1.6);prop(new T.BoxGeometry(1.4,.8,.65),0xddd3bb,x-s*2,.4,z+1.8);slab(x+s*4,z,2,1.8,.06,0xb9b5a7);prop(new T.BoxGeometry(1.8,.12,.85),0x9d7651,x-s*1.8,.68,z-1.9);for(let k of [-1,1]){prop(new T.BoxGeometry(.55,.45,.55),0x765b42,x+k*.8,.24,z+1.6);prop(new T.BoxGeometry(.55,.65,.12),0x765b42,x+k*.8,.68,z+1.9)}prop(new T.BoxGeometry(.75,1.65,.75),0xe0e3df,x-s*2.45,.83,z+.6);prop(new T.BoxGeometry(1.5,.04,1.4),0x9e4940,x,.09,z-.6);prop(new T.BoxGeometry(.45,.55,.45),0x70533a,x-s*2.5,.28,z-2.4);prop(new T.SphereGeometry(.25,8,6),0xf3dba2,x-s*2.5,.85,z-2.4);// Interior layout variations, scaled to the existing house dimensions.
const partitions=[[-1.85,.43,1.85,.13],[-1.75,-.72,2.20,.13],[-1.45,.9,2.3,.13],[-1.95,-1.05,1.7,.13]];
let [ax,az,aw,ad]=partitions[i%4];box(x+s*ax,z+az,aw,ad,2.3,0xbeb0a0);home.partition=obstacles.at(-1);
const furniture=[0x7c6956,0x587181,0x9b7460,0x62795f][i%4];
prop(new T.BoxGeometry(1.35,.8,.45),furniture,x-s*1.4,.42,z+2.25);
prop(new T.BoxGeometry(.12,1.7,1.3),0x6b5d49,x-s*2.6,.86,z-1.35);
for(let v=0;v<3;v++)prop(new T.BoxGeometry(.13,.11,1.12),0xa5906e,x-s*2.56,.45+v*.45,z-1.35);
prop(new T.BoxGeometry(1.45,.14,1.18),i%2?0xa29281:0xa7b7b7,x-s*.6,.43,z+.35);
prop(new T.CylinderGeometry(.045,.055,1.1,8),0x7c6753,x-s*.65,1.10,z+2.25);
prop(new T.ConeGeometry(.37,.32,10),0xe6cc8a,x-s*.65,1.79,z+2.25);
if(i%4===1||i%4===3){prop(new T.BoxGeometry(.95,1.1,.65),0x738187,x-s*2.05,.56,z+.75);prop(new T.BoxGeometry(.84,.035,.55),0xcbd2ca,x-s*2.05,1.13,z+.75)}
else{prop(new T.BoxGeometry(1.2,.36,1.7),0x59707a,x-s*1.35,.27,z-1.15);prop(new T.BoxGeometry(1.2,.14,1.7),0xc9bcb2,x-s*1.35,.46,z-1.15)}
// Hand-detailed interiors: trims, kitchen joinery, shelving, picture frames and carpet.
const indoor=new T.Group();indoor.position.set(x,0,z);scene.add(indoor);home.indoor=indoor;
const place=(w,h,d,cx,cy,cz,m)=>detailMesh(indoor,architecturalBox(w,h,d),architectureMat(m),cx,cy,cz);
for(const zz of [-2.73,2.73]){place(6.1,.105,.11,0,.14,zz,0xe5d5bb);place(6.1,.09,.12,0,3.1,zz,0xf1e5d1)}
for(const xx of [-3.05,3.05]){place(.10,.11,5.4,xx,.15,0,0xe5d5bb)}
for(let n=0;n<3;n++){place(.56,.37,.40,x>0?-2.5:2.5,.32+n*.42,-1.9,0x846e54);place(.49,.06,.32,x>0?-2.5:2.5,.49+n*.42,-1.89,0xc4ab86)}
const rug=detailMesh(indoor,new T.PlaneGeometry(1.7,1.9),architectureMat([0x8a564a,0x657d78,0x9e875b,0x746b88][i%4]),.15,.105,1.05);rug.rotation.x=-Math.PI/2;
const picture=detailMesh(indoor,architecturalBox(1.0,.63,.075),architectureMat(0x705c46),x>0?2.93:-2.93,1.82,-.5);
place(.76,.42,.08,x>0?2.88:-2.88,1.82,-.5,0x8a9b8c);
for(let k of [-1,1]){place(.33,.06,.35,s*2.65,.97,k*.68,0xe1d7bb);place(.1,.25,.32,s*2.65,.81,k*.68,0x6c6457)}

// Architectural finish: wall-attached details follow destruction and roof visibility.
const trim=[0xe6d8bd,0xf0e8d5,0xcbbda5,0xd9e0d5][i%4], roofColor=[0x514a45,0x53606a,0x785345,0x444d48][i%4];
for(const [n,o] of home.walls.entries()){
 const m=o.mesh,alongZ=o.d>o.w,face=alongZ?(n===0?-s:s):(n===1?-1:1),span=alongZ?o.d:o.w;
 const detail=(w,h,d,a,b,c,col)=>prop(new T.BoxGeometry(w,h,d),col,a,b,c,m);
 for(const y of [-1.48,1.48])detail(alongZ?.32:span,.14,alongZ?span:.32,0,y,0,trim);
 if(n<3){for(const u of [-span*.25,span*.25]){
 const X=alongZ?face*.16:u,Z=alongZ?u:face*.16;
 detail(alongZ?.09:1.38,1.36,alongZ?1.38:.09,X,.12,Z,trim);
 detail(alongZ?.11:1.18,1.16,alongZ?1.18:.11,X+ (alongZ?face*.045:0),.12,Z+(!alongZ?face*.045:0),0x385564);
 detail(alongZ?.14:1.25,.065,alongZ?1.25:.14,X,.12,Z,trim);
 detail(alongZ?.14:.065,1.22,alongZ?.065:.14,X,.12,Z,trim);
 }}
 if(n>=3){for(const y of [-.31,.82])detail(.12,.08,1.42,s*.22,y,0,trim);detail(.10,1.22,.075,s*.22,.25,0,trim)}
}
for(const child of home.roof.children){if(child.geometry?.type==="BoxGeometry"&&child.geometry.parameters.width===7.1){child.material=envMat(roofColor);child.material.map=houseFinish("shingle");child.material.needsUpdate=true;}}
prop(new T.BoxGeometry(7.25,.16,.24),roofColor,0,1.43,0,home.roof);
for(const k of [-1,1])prop(new T.BoxGeometry(7.25,.16,.16),trim,0,.07,k*3.28,home.roof);
prop(new T.BoxGeometry(.82,.13,.82),0x514b45,1.8,1.79,-1,home.roof);
for(const k of [-1,1]){prop(new T.BoxGeometry(.12,2.18,.10),trim,x+s*3.38,1.09,z+k*.72);prop(new T.BoxGeometry(.30,.13,.42),0x6a5540,x+s*3.42,.15,z+k*2.25);}
prop(new T.BoxGeometry(.30,.12,1.55),trim,x+s*3.38,2.19,z);
prop(new T.BoxGeometry(.55,.12,1.6),0x9d9a8d,x+s*3.55,.07,z);
for(const k of [-1,1]){let planter=prop(new T.BoxGeometry(.40,.28,.85),0x8d6046,x+s*3.55,.20,z+k*2.1);for(let j=0;j<3;j++)prop(new T.IcosahedronGeometry(.20,0),[0x4f743d,0x698a49,0x547b45][j],0,.25,(j-1)*.23,planter);}
decorateHouse(home,i);townHomes.push(home)}
for(let s of [-1,1])for(let i=0;i<3;i++)house(s*32,9-i*10,i+(s>0?1:0));for(let s of [-1,1])for(let i=0;i<2;i++)house(s*27,29+i*12,i+2);for(let s of [-1,1])for(let z of [-10,0,10]){slab(s*27,z,1.5,8,.09,0xb9b5a7);slab(s*19,z,1.5,8,.09,0xb9b5a7)}
function tree(x,z,k){const g=createTownTree(T,Math.abs(Math.round(k*8101+x*41+z*17))+1,mobileRender);g.position.set(x,0,z);scene.add(g);return g;}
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
const streetCars=[];let parkedIndex=0;for(let s of [-1,1])for(let z of [3,-8,10]){const type=parkedIndex++,x=s*4.15,c=[0x526b79,0x8b493b,0xb8b1a0,0x4e684d,0xb19a70,0x6e5968][type];const car=buildRoadCar(type,c);car.position.set(x,0,z);scene.add(car);const o={x,z,w:ROAD_CAR_TYPES[type].width,d:ROAD_CAR_TYPES[type].length,h:1.6,mesh:car,damage:0};obstacles.push(o);streetCars.push({m:car,o,y:0,car:true,flight:null})}
for(const home of townHomes){let s=Math.sign(home.x);slab(home.x+s*4.6,home.z,2.5,5.5,.04,0x62794b);for(let k of [-1,1]){prop(new T.BoxGeometry(.12,.85,.12),0xd5c6ad,home.x+s*5.5,.43,home.z+k*2.6)}prop(new T.BoxGeometry(.12,.12,5.2),0xd5c6ad,home.x+s*5.5,.65,home.z)}
// Roadside details: utility poles, lamp glass, kerb cuts, garden beds and drains.
for(let s of [-1,1])for(let z of [-12,-1,10]){const pole=prop(new T.CylinderGeometry(.058,.09,3.85,10),0x68717a,s*6.13,1.93,z);
 prop(new T.BoxGeometry(.72,.13,.35),0x747b79,s*5.82,3.84,z);prop(new T.BoxGeometry(.58,.08,.22),0xf3dca0,s*5.8,3.75,z);
 for(let k of [-1,1])prop(new T.BoxGeometry(.18,.025,.42),0x51585a,s*5.2,.115,z+k*1.0)}
for(const home of townHomes){const s=Math.sign(home.x);for(let k of [-1,1]){const bush=prop(new T.IcosahedronGeometry(.46,1),[0x567b49,0x6d8551,0x476f46][Math.abs(home.layout+k+3)%3],home.x+s*5.13,.42,home.z+k*2.9);bush.scale.set(1.15,.7,1.25)}
 const path=prop(new T.BoxGeometry(1.15,.035,1.2),0xc0b6a4,home.x+s*5.12,.105,home.z);
 for(let k of [-1,1])prop(new T.BoxGeometry(.38,.09,.30),0x999c96,home.x+s*5.17,.12,home.z+k*1.7)}

// Main street shops and civic square, aligned to the street frontage.
function shop(x,z,w,d,color,name){let m=box(x,z,w,d,4.5,color),s=Math.sign(x);prop(new T.BoxGeometry(w+.25,.24,d+.25),0x66584e,0,2.35,0,m);for(let k of [-1,1]){prop(new T.BoxGeometry(.07,1.65,d*.28),0x344f60,-s*(w/2+.04),-.45,k*d*.27,m);prop(new T.BoxGeometry(.10,.08,d*.28),0xe3d9c2,-s*(w/2+.09),-.45,k*d*.27,m)}prop(new T.BoxGeometry(.09,2.2,1.1),0x493e34,-s*(w/2+.06),-1.1,0,m);let c=document.createElement("canvas");c.width=512;c.height=96;let q=c.getContext("2d");q.fillStyle="#e9dfc4";q.fillRect(0,0,512,96);q.fillStyle="#283b49";q.font="bold 52px serif";q.textAlign="center";q.textBaseline="middle";q.fillText(name,256,48);let sign=new T.Mesh(new T.PlaneGeometry(d*.85,.72),new T.MeshBasicMaterial({map:new T.CanvasTexture(c)}));sign.position.set(-s*(w/2+.12),1.2,0);sign.rotation.y=-s*Math.PI/2;m.add(sign);prop(new T.BoxGeometry(1.25,.14,d*.94),0x8c5344,-s*(w/2+.55),.65,0,m)}
// Central civic shops use the exact same landmark meshes as Sharon’s town.
slab(0,10,12,6,.075,0xb5ad9c);for(let s of [-1,1]){slab(s*8,10,4,5,.07,0x718550);tree(s*8,10,s+2);prop(new T.BoxGeometry(1.8,.12,.55),0x795b40,s*5, .55,11);for(let k of [-1,1])prop(new T.BoxGeometry(.12,.55,.12),0x44484a,s*5+k*.65,.27,11)}for(let s of [-1,1]){road(s*22,-25,6,12);slab(s*24,-33,14,13,.04,0x82916a);for(let j=0;j<4;j++)tree(s*(18+j*4),-40,j)}

// v1.45 town extension. 144x144 playable metres instead of 100x100.
const explorationItems=[],rooftopChecks=[],explorationStats={homes:0,clues:0,air:0};
const roadLinks=[
 {x:50,z:-18,w:44,d:7},{x:-50,z:-18,w:44,d:7},
 {x:50,z:15,w:44,d:6},{x:-50,z:15,w:44,d:6},
 {x:47,z:0,w:6,d:114},{x:-47,z:0,w:6,d:114},
 {x:0,z:-48,w:136,d:6},{x:0,z:55,w:136,d:6}
];for(const q of roadLinks)road(q.x,q.z,q.w,q.d);
for(const s of [-1,1]){
 for(let n=0;n<7;n++){let z=-34+n*13;house(s*58,z,20+n+(s>0?7:0));slab(s*52,z,2.1,5.1,.07,0xbab3a3)}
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
for(let i=0;i<8;i++){let x=-66+i*18;slab(x,66,9,3,.055,0xa6a17d);for(let k=0;k<3;k++)prop(new T.BoxGeometry(.15,.75,.15),0x786e53,x+(k-1)*2,.375,66)}
function discovery(x,y,z,label,kind){let m=new T.Group();m.position.set(x,y,z);scene.add(m);
 let gem=new T.Mesh(new T.OctahedronGeometry(kind==='air'?.42:.19),new T.MeshStandardMaterial({color:kind==='air'?0xffc45b:0x78d9e5,emissive:kind==='air'?0x994411:0x07313a,emissiveIntensity:.28}));
 m.add(gem);m.userData.kind=kind;m.userData.label=label;
 if(kind==='air'){const ring=new T.Mesh(new T.TorusGeometry(1.65,.09,8,24),new T.MeshBasicMaterial({color:0xffb858}));m.add(ring)}
 explorationItems.push({m,x,y,z,label,kind,done:false});if(kind==='air')rooftopChecks.push({x,y,z})}
if(heroFeatures){townHomes.forEach((home,i)=>{if(i%3===0)discovery(home.x-home.side*1.25,.6,home.z+1.3,["Strange milk carton","Unmarked medical receipt","Photograph of the delivery truck","Missing resident's note"][i%4],"clue")});
discovery(-26,.75,64,"Park ranger's missing-person report","clue");
discovery(26,.75,64,"Old railway map","clue");
for(const [x,z] of [[-58,-60],[58,-60],[-58,62],[58,62],[-26,64],[26,64]])discovery(x,7.5,z,"Aerial checkpoint","air");}

// Comic-book streetscape density and ground details, without new colliders.
const roadDetailMat=envMat(0xe1c980),concreteMat=envMat(0xc0bcb0),metalMat=envMat(0x4a565b);
for(let s of [-1,1])for(let z=-53;z<=54;z+=9){let x=s*45.2;detailMesh(scene,new T.BoxGeometry(.08,.04,3.7),roadDetailMat,x,.11,z);detailMesh(scene,new T.BoxGeometry(.11,.08,6.1),concreteMat,s*50.0,.1,z)}
for(let x=-55;x<=55;x+=11)for(let z of [-48,55])detailMesh(scene,new T.BoxGeometry(4.2,.035,.08),roadDetailMat,x,.11,z);
for(let s of [-1,1])for(let z of [-35,-17,2,20,38,56]){let x=s*49.9;let lamp=new T.Group();lamp.position.set(x,0,z);scene.add(lamp);detailMesh(lamp,new T.CylinderGeometry(.065,.11,4.4,9),metalMat,0,2.2,0);detailMesh(lamp,new T.BoxGeometry(1.1,.12,.12),metalMat,-s*.49,4.35,0);detailMesh(lamp,new T.BoxGeometry(.45,.09,.35),envMat(0xffddb0),-s*.94,4.28,0);let bin=detailMesh(lamp,new T.BoxGeometry(.55,.8,.6),envMat(0x4b6853),s*.55,.4,1.1);detailMesh(lamp,new T.BoxGeometry(.60,.08,.65),metalMat,s*.55,.84,1.1)}
for(const home of townHomes){let s=home.side,x=home.x+s*5.25,z=home.z;detailMesh(scene,new T.BoxGeometry(.9,.045,2.1),concreteMat,x,.12,z);for(let j=0;j<3;j++){detailMesh(scene,new T.BoxGeometry(.15,.24,.19),envMat(0x7f7568),x-s*1.2,.15,z-1.9+j*.31)}}
// Dairy complex: concrete yard, brick lower walls, metal siding and loading bays.
slab(-1,-31,26,17,.04,0x9b9c91);
for(let i=0;i<12;i++){let x=-12+i*2;let m=box(x,-39,1.98,1,5,0x9badaf);prop(new T.BoxGeometry(1.96,1.1,1.04),0x795d4c,0,-1.95,0,m);if(i<4||i>7){let f=box(x,-23,1.98,1,5,0x9badaf);prop(new T.BoxGeometry(1.96,1.1,1.04),0x795d4c,0,-1.95,0,f);prop(new T.BoxGeometry(1.3,.8,.05),0x425d68,0,1.2,.53,f)}}
for(let i=0;i<8;i++){box(-13,-24-i*2,1,1.98,5,0x9badaf);box(11,-24-i*2,1,1.98,5,0x9badaf)}
for(let i=0;i<4;i++){let m=box(-3+i*2,-23,1.98,.65,2.6,0x65777e);for(let j=0;j<7;j++)prop(new T.BoxGeometry(1.96,.035,.68),0x49585d,0,-1.1+j*.35,0,m)}
for(let x of [-9,-5,5,9]){prop(new T.CylinderGeometry(.95,.95,3,24),0xb9c7ca,x,1.5,-34);prop(new T.SphereGeometry(.95,20,10),0xaab9bf,x,3,-34);let pipe=prop(new T.CylinderGeometry(.16,.16,5,12),0x75858d,x,3.8,-31.5);pipe.rotation.x=Math.PI/2;box(x,-34,1.8,1.8,2.8,0x9ba9ae)}
for(let x of [-11,9]){prop(new T.CylinderGeometry(.4,.5,8,12),0x8d6654,x,4,-38);prop(new T.CylinderGeometry(.47,.47,.3,12),0x4d5254,x,8,-38)}
for(let x=-10;x<=8;x+=3)roadPaint(x,-25,1.5,.12,0xe2bd55);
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
for(const [i,home] of townHomes.entries())for(const o of home.walls){o.mesh.material=o.mesh.material.clone();o.mesh.material.map=houseFinish(i%3===0?"brick":"siding");o.mesh.material.needsUpdate=true;}
for(let s of [-1,1])for(let z of [-12,0,12]){let x=s*7.1;prop(new T.BoxGeometry(.75,.65,1.5),0x52604d,x,.325,z);for(let k=0;k<3;k++)prop(new T.IcosahedronGeometry(.45,1),0x42653a,x,.8,z+(k-1)*.45)}
const extraAttilanStart=new Set(scene.children),extraAttilanObs=obstacles.length;for(let s of [-1,1])for(let j=0;j<5;j++){let x=s*(16+j%2*5),z=23+j*4;let height=7+(j%3)*3;let tower=box(x,z,3.8,3.8,height,0x6e7998);for(let k=1;k<height;k+=1.4)prop(new T.BoxGeometry(3.9,.14,3.9),0xc5aa77,0,k-height/2,0,tower);prop(new T.CylinderGeometry(.35,1.9,2.8,8),0x9a7b50,0,height/2+1.4,0,tower)}
for(let s of [-1,1])for(let j=0;j<5;j++){let x=s*(3.8+j*.25),z=24+j*2.6;prop(new T.BoxGeometry(.65,.4,1.2),0xb69e79,x,.2,z);prop(new T.IcosahedronGeometry(.32,1),0x527e68,x,.65,z)}

for(const m of scene.children)if(!extraAttilanStart.has(m)){attilanMeshes.push(m);m.visible=false}attilanObstacles.push(...obstacles.splice(extraAttilanObs));for(let s of [-1,1]){for(let z of [20,30,40]){tree(s*32,z,z);tree(s*39,z+2,z+1)}for(let z of [-10,-1,8]){slab(s*32,z,8,7,.025,0x687e4c)}for(let z of [-14,-4,6]){prop(new T.BoxGeometry(.12,1.1,.12),0x625447,s*41,.55,z);prop(new T.BoxGeometry(.12,.12,8),0x8e7959,s*41,.8,z)}}
 // Surrounding city skyline: batched geometry and procedural facade atlases.
const cityGround=new T.Mesh(new T.PlaneGeometry(420,420),mat(0x747b7e));cityGround.rotation.x=-Math.PI/2;cityGround.position.y=-.12;scene.add(cityGround);
let citySeed=912;function cityRand(){citySeed=(citySeed*1664525+1013904223)>>>0;return citySeed/4294967296}
const cityStyles=[['#827e77','#384b59'],['#a69a86','#405364'],['#596c7c','#283c50'],['#936e5b','#394651']];
for(let style=0;style<4;style++){
let c=document.createElement('canvas');c.width=256;c.height=512;let q=c.getContext('2d');q.fillStyle=cityStyles[style][0];q.fillRect(0,0,256,512);
for(let y=0;y<512;y+=32){q.fillStyle='#ffffff24';q.fillRect(0,y,256,3);for(let x=8;x<248;x+=32){q.fillStyle='#292e35';q.fillRect(x-2,y+5,22,23);q.fillStyle=cityRand()<.12?'#c9b78c':cityStyles[style][1];q.fillRect(x,y+7,18,19);q.fillStyle='#ffffff22';q.fillRect(x,y+7,18,3);q.fillRect(x+8,y+7,2,19)}}
let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;let material=new T.MeshStandardMaterial({map:tex,roughness:.86});let specs=[];
for(let x=-105;x<=105;x+=15)for(let z=-105;z<=105;z+=15){if(Math.abs(x)<83&&Math.abs(z)<83)continue;if(Math.abs(x)<8||Math.abs(z)<8||(z>72&&Math.abs(x)<42))continue;if(((Math.round((x+105)/15)*7+Math.round((z+105)/15)*3)%4)!==style)continue;let w=8+cityRand()*4,d=8+cityRand()*4,height=5+cityRand()*9;if(Math.abs(x)>95||Math.abs(z)>95)height+=cityRand()*9;specs.push({x:x+(cityRand()-.5)*2,z:z+(cityRand()-.5)*2,w,d,height})}
let mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),material,specs.length),roof=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mat(0x535c65),specs.length),dummy=new T.Object3D();
specs.forEach((b,i)=>{dummy.position.set(b.x,b.height/2,b.z);dummy.scale.set(b.w,b.height,b.d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);dummy.position.set(b.x,b.height+.4,b.z);dummy.scale.set(b.w*.75,.8,b.d*.75);dummy.updateMatrix();roof.setMatrixAt(i,dummy.matrix)});scene.add(mesh,roof);
}

// Batching is purely presentational. Keep every structural collider, car,
// house door, roof and scene-change prop independent. Combine only static
// decoration of the same material within a small spatial cell.
function batchStatic(parent,excluded=new Set(),cell=18){
 const bins=new Map();let count=0;
 for(const o of [...parent.children]){
  if(!o.isMesh||o.isInstancedMesh||!o.visible||excluded.has(o)||o.children.length||Array.isArray(o.material)||o.material.transparent||o.geometry.attributes.color||!o.geometry.attributes.position)continue;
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
const unbatchable=new Set([ground,grid,cityGround,...attilanMeshes,...obstacles.map(o=>o.mesh).filter(Boolean)]);
batchStatic(scene,unbatchable);
for(const home of townHomes){batchStatic(home.decor,new Set(),99);batchStatic(home.indoor,new Set(),99);for(const wall of home.walls)batchStatic(wall.mesh,new Set(),99);}
// Same mesh positions and collision registry for both player modes. Hero-only
// discovery markers and hidden later-story sets do not alter physical geometry.
function updateCivilianHomes(pos,dt=.016){
 for(const home of townHomes){
  const entranceX=home.x+home.side*3.2,dist=Math.hypot(pos.x-entranceX,pos.z-home.z),inside=Math.abs(pos.x-home.x)<3.3&&Math.abs(pos.z-home.z)<2.9;
  home.door.rotation.y=T.MathUtils.damp(home.door.rotation.y,dist<2.1||inside?-home.side*Math.PI/2:0,8,dt);
  home.roof.visible=true;
 }
}
return {id:SHARED_TOWN_WORLD_ID,mat,ground,grid,obstacles,box,envMat,prop,slab,road,roadPaint,houseFinish,architectureMat,detailMesh,architecturalBox,townHomes,townResidents,houseLots,tree,ROAD_CAR_TYPES,buildRoadCar,streetCars,shop,roadLinks,explorationItems,rooftopChecks,explorationStats,attilanMeshes,attilanObstacles,showAttilan,surfaceTexture,cityGround,updateCivilianHomes};
}
