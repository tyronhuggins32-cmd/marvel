import assert from 'node:assert/strict';
import {createSharedTownWorld,SHARED_TOWN_WORLD_ID,APPROACH_ROAD,KINGSCROSSING_GARAGE_SITE} from '../shared-town-world.js';
import {createKingsCrossing,KINGSCROSSING_LAYOUT} from '../kings-crossing.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
// Texture operations are inert; actual Three geometry/collider coordinates and
// deferred start, landmark access and hotel recovery are exercised.
const g={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>g,createLinearGradient:()=>g,measureText:s=>({width:String(s).length*10})},{get:(o,k)=>o[k]??(()=>{})});
function node(tag){return {tag,style:{},children:[],append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},querySelectorAll(){return this.children.filter(x=>x.tag==='button')},getContext(){return ctx},setAttribute(){},addEventListener(){},removeEventListener(){},set src(v){}}}
globalThis.document={createElement:node,createElementNS:(_ns,tag)=>node(tag),body:node('body')};
const heroScene=new T.Scene(),heroBase=createSharedTownWorld(T,heroScene,{mobileRender:true,heroFeatures:true});
const hero=createKingsCrossing(T,heroScene,{mode:'heroes',mobile:true,baseWorld:heroBase});
assert.equal(heroBase.townHomes.length,24);
const storyScene=new T.Scene(),player=new T.Group();storyScene.add(player);player.position.set(0,0,145);
const story=createKingsCrossing(T,storyScene,{mode:'story',mobile:true,player,deferStart:true});
assert.equal(story.sharedWorldId,SHARED_TOWN_WORLD_ID);assert.equal(story.sharedWorldId,hero.sharedWorldId);
assert.equal(story.sharedHomes,24);
const signature=l=>l.map(b=>[b.x,b.z,b.w,b.d,b.h].map(n=>n.toFixed(3)).join(',')).sort();
assert.deepEqual(signature(story.sharedSolids),signature(heroBase.obstacles));
assert.deepEqual(signature(story.solids),signature(hero.solids));
assert.deepEqual(story.landmarks,KINGSCROSSING_LAYOUT);
assert.equal(story.started,false);assert.equal(player.position.z,145);
story.beginStory({preservePosition:true});assert.equal(story.started,true);assert.equal(player.position.z,145);assert.equal(story.beat,0);
const point=story.recoverAtHotel();assert.ok(story.fits(point.x,point.z,.30,0));assert.equal(story.beat,0);assert.equal(story.threatPressure,0);
assert.equal(story.fits(0,APPROACH_ROAD.z,.27,0),true);
for(let z=76;z>=5;z-=.25)assert.equal(story.fits(0,z,.27,0),true,'Approach route x=0, z='+z);
for(const home of heroBase.townHomes){assert.equal(home.walls.length,5);assert.equal(story.fits(home.entrance265.x,home.z,.27,0),true);assert.equal(story.fits(home.x-home.side*3.2*home.houseMass240.xScale,home.z,.27,0),false);}
for(const b of [KINGSCROSSING_LAYOUT.hotel,KINGSCROSSING_LAYOUT.police,KINGSCROSSING_LAYOUT.cafe,KINGSCROSSING_LAYOUT.garage])assert.equal(story.fits(b.x-Math.sign(b.x)*b.d/2,b.z,.27,0),true);
// Sharon's render rig follows exact existing interior deck heights, with
// unchanged physics/collider signatures checked above.
const room=KINGSCROSSING_LAYOUT.room,hotel=KINGSCROSSING_LAYOUT.hotel;
assert(Math.abs(story.sharonGroundHeight229(room.x,room.z)-.1185)<1e-6,'Hotel guest-room overlay support');
assert(Math.abs(story.sharonGroundHeight229(hotel.x-2.0,hotel.z)-.105)<1e-6,'Hotel lobby deck support');
assert(Math.abs(story.sharonGroundHeight229(hotel.x-hotel.d/2-.10,hotel.z)-.18)<1e-6,'Hotel threshold support');
assert(Math.abs(story.sharonGroundHeight229(0,0)-.065)<1e-6,'Main asphalt deck remains identical');
console.log('Shared town: actual geometry/collider signatures match across hero and Sharon mode; 24 homes, landmark doors, approach and hotel wake-up verified.');
// Real placement checks, not hardcoded old road rectangles.
const roads=heroBase.roadSurfaces;
const collidesRect=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-.03&&Math.abs(a.z-b.z)<(a.d+b.d)/2-.03;
// Relocated garage has a real service forecourt, keeps the through road open,
// and both story interactions are derived from the new civic anchor.
const garage=KINGSCROSSING_LAYOUT.garage;
assert.deepEqual(garage,KINGSCROSSING_GARAGE_SITE);
assert.notDeepEqual([garage.x,garage.z],[-20.8,-28]);
const parcel={x:garage.x,z:garage.z,w:garage.d,d:garage.w};
assert.ok(!roads.some(r=>collidesRect(parcel,r)),'Garage cannot occupy the public street');
assert.ok(!heroBase.townHomes.some(h=>collidesRect(parcel,{x:h.x,z:h.z,w:h.bounds.maxX-h.bounds.minX,d:h.bounds.maxZ-h.bounds.minZ})),'Garage is separate from the residential geometry');
assert.ok(!heroBase.obstacles.some(r=>collidesRect(parcel,r)),'Garage parcel has no other shared world colliders');
assert.ok(!hero.solids.some(r=>collidesRect({x:-20.8,z:-28,w:9,d:12},r)),'Old garage parcel has no leftover civic colliders');
assert.ok(story.encounterSites.some(s=>s.name==='Garage'&&Math.abs(s.x-garage.x)<2&&Math.abs(s.z-garage.z)<2),'Mechanic interaction follows relocation');
assert.ok(story.encounterSites.some(s=>s.name==='Closed garage'&&Math.abs(s.x-(garage.x+garage.d/2+1.15))<.01),'Closed notice interaction follows relocation');
const apron=heroBase.garageApron;
assert.ok(Math.abs(apron.x-apron.w/2-(garage.x+garage.d/2))<.001);
assert.ok(Math.abs(apron.x+apron.w/2+5)<.001);
for(let x=-13;x<=0;x+=.2)assert.ok(hero.fits(x,garage.z,.51,0)&&story.fits(x,garage.z,.27,0),'Garage approach corridor must remain clear at '+x);
console.log('Relocated garage: no public-road, housing or base-collider overlap; old parcel clear, new service apron and both encounter anchors verified.');

for(const h of heroBase.townHomes){
 const bounds=h.bounds,parcel={x:h.x,z:h.z,w:bounds.maxX-bounds.minX,d:bounds.maxZ-bounds.minZ};
 assert.ok(!roads.some(r=>collidesRect(parcel,r)),'Home overlaps public street: '+h.id);
 assert.equal(h.visualRoots.filter(o=>o.userData.residenceId===h.id).length,h.visualRoots.length);
 assert.ok(h.visualRoots.includes(h.roof)&&h.visualRoots.includes(h.door)&&h.visualRoots.includes(h.decor)&&h.visualRoots.includes(h.indoor));
 assert.ok(h.colliderRecords.includes(h.partition)&&h.walls.every(o=>h.colliderRecords.includes(o)));
 assert.ok(h.colliderRecords.every(o=>heroBase.obstacles.includes(o)&&h.visualRoots.includes(o.mesh)&&o.residenceId===h.id));
 assert.ok(h.walls.every(o=>o.mesh.geometry.attributes.position.count>36),'Window aperture geometry must be real');
 for(const n of h.visualRoots)assert.equal(n.parent,heroScene,'Owned roots must be independently removable');
}
const lotAccessories=heroBase.townHomes.flatMap(h=>h.visualRoots.filter(o=>o.userData.residenceAccessory));assert.equal(lotAccessories.length,8);
const everyRoot=heroBase.townHomes.flatMap(h=>h.visualRoots);assert.equal(new Set(everyRoot).size,everyRoot.length,'No shared visual ownership among residences');
for(const s of heroBase.shopSites){const parcel={x:s.x,z:s.z,w:s.w,d:s.d};assert.ok(!roads.some(r=>collidesRect(parcel,r)));assert.equal(story.fits(s.entrance.x,s.entrance.z,.27,0),true);}
const visited=new Set([0]),roadq=[0];while(roadq.length){const i=roadq.shift(),a=roads[i];roads.forEach((b,j)=>{if(!visited.has(j)&&Math.abs(a.x-b.x)<=(a.w+b.w)/2+.05&&Math.abs(a.z-b.z)<=(a.d+b.d)/2+.05){visited.add(j);roadq.push(j);}})}assert.equal(visited.size,roads.length,'All public roads form one connected graph');
// The free-roam atlas uses the actual shared-world deck records plus
// the render plans owned by the streamed chunks. Verify the geometry, not
// just that a permissive rectangle graph happens to contain one component.
const {countyChunkPlan}=await import('../county-stream213.js');
const {CORE_ROADS223,OUTER_ROADS223,COUNTY_RING264,STREET_LEVEL223}=await import('../street-surface223.js?v=264');
const {makeTrafficNetwork,shortestTrafficPath}=await import('../traffic-network239.js');
const chunks=countyChunkPlan(),expanded=chunks.flatMap(c=>c.objects.filter(o=>o.surface==='street-road'));
const roadKey=r=>[r.x,r.z,r.w,r.d].map(n=>n.toFixed(3)).join(',');
assert.deepEqual(roads.map(roadKey).sort(),CORE_ROADS223.map(roadKey).sort(),'core mesh placement must use the atlas');
assert.deepEqual(expanded.map(roadKey).sort(),OUTER_ROADS223.map(roadKey).sort(),'all streamed road surfaces must use the atlas');
assert.ok(expanded.every(r=>Math.abs(r.y+r.h/2-STREET_LEVEL223)<1e-7),'no vertical step at the stream seam');
const allRoads=[...roads,...expanded],full=makeTrafficNetwork(allRoads,{x:1000,z:1000,w:1,d:1},{limit:153});
assert.equal(full.nodes.length,full.usable.size,'entire paved centre-line graph connected');
assert.ok(full.nodes.every(n=>n.links.length>=2),'all former dead-end streets have a through junction');
assert.equal(full.nodes.length,207);assert.equal(full.edges.length,283);
const parcels=[...heroBase.townHomes.map(h=>({x:h.x,z:h.z,w:h.bounds.maxX-h.bounds.minX,d:h.bounds.maxZ-h.bounds.minZ})),...heroBase.shopSites,...chunks.flatMap(c=>c.homes),{x:garage.x,z:garage.z,w:garage.d,d:garage.w}];
const newRoads=allRoads.filter(r=>r.kind==='collector'||r.kind==='feeder'||r.kind==='perimeter');
assert.equal(newRoads.length,34);
for(const r of newRoads){assert.ok(!parcels.some(p=>collidesRect(r,p)), 'new asphalt crosses building parcel');assert.ok(![...hero.solids,...chunks.flatMap(c=>c.solids)].some(o=>o.h>.2&&collidesRect(r,o)), 'new asphalt crosses solid');}
assert.equal(heroBase.roadsideFootprints264.length,32);
for(const prop of heroBase.roadsideFootprints264)assert.ok(!allRoads.some(r=>collidesRect(prop,r)), 'allotment or lamp occupies asphalt');

// Actual world-scale dimension audit, including every rendered wall,
// transformed roof record, real doorway and owned furnishing collider.
const sizedHomes=[...heroBase.townHomes.map(h=>({id:h.id,x:h.x,z:h.z,w:h.bounds.maxX-h.bounds.minX,d:h.bounds.maxZ-h.bounds.minZ,roof:h.roofSpec240,entry:h.entrance265})),...chunks.flatMap(c=>c.homes.map(h=>({id:h.id,x:h.x,z:h.z,w:h.w,d:h.d,roof:h.roofSpec240,entry:h.entrance265})))];
assert.equal(sizedHomes.length,61);
for(const h of sizedHomes){
 assert.ok(h.w*h.d>=55,'miniature residence '+h.id);
 assert.ok(h.roof.base+h.roof.rise>=4.3&&h.entry.height>=2.4&&h.entry.width>=1.75,'hero-scale doorway and roof '+h.id);
 assert.ok(!allRoads.some(r=>collidesRect(r,h)),'resized wall overlaps road '+h.id);
 assert.ok(!allRoads.some(r=>collidesRect(r,h.roof)),'resized roof overhang overlaps asphalt '+h.id);
}
for(let i=0;i<sizedHomes.length;i++)for(let j=i+1;j<sizedHomes.length;j++)assert.ok(!collidesRect(sizedHomes[i],sizedHomes[j]),'residence envelopes overlap');
heroScene.updateMatrixWorld(true);
for(const h of heroBase.townHomes){
 const doorway=new T.Box3().setFromObject(h.door.children[0]);assert.ok(Math.abs(doorway.max.y-doorway.min.y-h.entrance265.height)<.025,'real model doorway height');
 assert.ok(hero.fits(h.entrance265.x,h.entrance265.z,.78,0),'Ben-sized entrance too narrow '+h.id);
 for(const w of h.walls){w.mesh.geometry.computeBoundingBox();const b=w.mesh.geometry.boundingBox.clone().applyMatrix4(w.mesh.matrixWorld),sz=b.getSize(new T.Vector3()),p=b.getCenter(new T.Vector3());
  assert.ok(Math.abs(sz.x-w.w)<.03&&Math.abs(sz.z-w.d)<.03&&Math.abs(sz.y-w.h)<.03&&Math.abs(p.x-w.x)<.03&&Math.abs(p.z-w.z)<.03,'wall render/collision mismatch '+h.id);}
 for(const rec of h.colliderRecords.filter(r=>r.mesh.name==='Bed frame'))assert.ok(rec.d>=1.949&&rec.mesh.scale.z>1,'full size bed and matching owned collision');
 const shell=h.roof.getObjectByName('Sculpted physical roof shell');if(!shell)continue;
 shell.geometry.computeBoundingBox();const box=shell.geometry.boundingBox.clone().applyMatrix4(shell.matrixWorld),spec=h.roofSpec240;
 assert.ok(Math.abs(box.max.y-(spec.base+Math.max(...spec.heights)))<.08,'roof height mismatch '+h.id);
}
console.log('County 265: '+sizedHomes.length+' human-scale residences, non-overlapping roofs/plots and hero-size entries; wall/bed collision and visual dimensions verified.');

const outerTrees=chunks.flatMap(c=>c.objects.filter(o=>o.type.startsWith('tree')));
assert.equal(outerTrees.length,821);
const movedTrees=outerTrees.filter(t=>t.relocated265);assert.ok(movedTrees.length>0);
for(const t of outerTrees)assert.ok(!sizedHomes.some(h=>Math.abs(t.x-h.x)<h.w/2+.5&&Math.abs(t.z-h.z)<h.d/2+.5),'unrelocated tree in enlarged home');
for(const t of movedTrees){
 assert.ok(!allRoads.some(r=>Math.abs(t.x-r.x)<r.w/2+.35&&Math.abs(t.z-r.z)<r.d/2+.35),'moved tree in road');
 const solid=chunks.flatMap(c=>c.solids).find(s=>s.treeKey265===t.treeKey265);
 if(t.h>2.5)assert.ok(solid&&solid.x===t.x&&solid.z===t.z,'tree and collision diverged');
}
for(const t of heroBase.coreTrees265)assert.ok(!sizedHomes.some(h=>Math.abs(t.position.x-h.x)<h.w/2+.35&&Math.abs(t.position.z-h.z)<h.d/2+.35),'core tree in enlarged home');
for(const t of heroBase.coreTrees265.filter(t=>t.userData.relocated265))assert.ok(!allRoads.some(r=>Math.abs(t.position.x-r.x)<r.w/2+.35&&Math.abs(t.position.z-r.z)<r.d/2+.35),'relocated core tree in road');
for(const r of heroBase.townHomes.flatMap(h=>h.colliderRecords))assert.ok(!allRoads.some(q=>collidesRect(r,q)),'enlarged owned house structure in road');
for(const r of heroBase.roadsideFootprints264)assert.ok(!sizedHomes.some(h=>collidesRect(r,h)),'roadside decoration in house');
console.log('Relocated '+movedTrees.length+' streamed and '+heroBase.relocatedCoreTrees265+' core trees with trunk physics and ownership; all 821 streamed trees remain.');
const solids=[...hero.solids,...chunks.flatMap(c=>c.solids)].filter(o=>o.h>.2);
const by=(x,z)=>full.nodes.find(n=>Math.abs(n.x-x)<.02&&Math.abs(n.z-z)<.02)?.id;
const onRoad=(x,z)=>allRoads.some(r=>Math.abs(r.x-x)<=r.w/2+.002&&Math.abs(r.z-z)<=r.d/2+.002);
let sampled=0;for(const e of full.edges){const a=full.nodes[e.a],b=full.nodes[e.b],steps=Math.max(1,Math.ceil(e.length/.5));for(let j=0;j<=steps;j++){const q=j/steps,x=a.x+(b.x-a.x)*q,z=a.z+(b.z-a.z)*q;assert.ok(onRoad(x,z),'road graph crosses bare ground');assert.ok(!solids.some(o=>Math.abs(x-o.x)<o.w/2+.51&&Math.abs(z-o.z)<o.d/2+.51), 'physics capsule blocked on road at '+x+','+z);sampled++;}}
for(const [x,z] of [[-COUNTY_RING264,-COUNTY_RING264],[COUNTY_RING264,-COUNTY_RING264],[-COUNTY_RING264,COUNTY_RING264],[COUNTY_RING264,COUNTY_RING264],[-88,-44],[88,44],[44,-88],[-44,88]]){
 const dest=by(x,z),start=by(0,15);assert.ok(Number.isInteger(dest)&&Number.isInteger(start)&&shortestTrafficPath(full,start,dest)?.length>1);
}
console.log('County 264: '+allRoads.length+' deck segments, '+full.nodes.length+' through-junction nodes, '+full.edges.length+' links; '+sampled+' physically clear paved route samples, no building or tree-solid overlaps on 34 new connections.');
for(const z of [32.9,36,39.1])for(let x=34;x<=40;x+=.25)assert.ok(hero.fits(x,z,.70,0),'Training pad clear');
const exactSites=[[0,5],[-3,-12],[3,-16],[-6,-20],[-6.7,-7],[-4.5,-21.4],[0,-27],[0,-30],[0,-35],[3,-35],[3,-30],[0,10],[-4,-25],[4,-25]];
for(const [x,z] of exactSites)assert.ok(hero.fits(x,z,.51,0),`Hero objective physically obstructed: ${x},${z}`);
// Test connected access in the exact virtual map via a quarter-metre
// navigation sample. This is verification-only; runtime movement still uses
// direct player input and physical collision, not navigation.
const step=.42,min=-68,max=76,span=Math.floor((max-min)/step)+1,pass=new Uint8Array(span*span);
function idx(x,z){return Math.round((z-min)/step)*span+Math.round((x-min)/step);}
function coords(n){return {x:min+(n%span)*step,z:min+Math.floor(n/span)*step}}
const queue=[idx(0,75.5)];pass[queue[0]]=1;
for(let n=0;n<queue.length;n++){const k=queue[n],ix=k%span,iz=Math.floor(k/span);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=ix+dx,zz=iz+dz;if(xx<0||xx>=span||zz<0||zz>=span)continue;const i=zz*span+xx;if(pass[i])continue;const p=coords(i);pass[i]=2;if(story.fits(p.x,p.z,.27,0)){pass[i]=1;queue.push(i);}}}
for(const site of story.encounterSites){let reachable=false;for(let x=site.x-site.radius;x<=site.x+site.radius;x+=step)for(let z=site.z-site.radius;z<=site.z+site.radius;z+=step){const i=idx(x,z),p=coords(i);if(pass[i]===1&&Math.hypot(p.x-site.x,p.z-site.z)<site.radius)reachable=true;}assert.ok(reachable,`Encounter has no reachable interaction point: ${site.name} at ${site.x},${site.z}`);}
console.log(`Validated ${roads.length} interconnected actual road surfaces, no road/lot overlaps, all ${story.encounterSites.length} town story encounters reachable, all 14 hero anchors clear, complete non-overlapping ownership of ${everyRoot.length} residence roots.`);

// Upgrade verification: distinct period styles, authored watertight
// geometry and the fictional open-vat factory are real scene assemblies.
// The new industrial bulk props own their collision records and leave the
// existing room entries and service court physically connected.
assert.equal(heroBase.plantSite.wings.length,2);
for(const w of heroBase.plantSite.wings){
 assert.equal(w.vats.length,2);assert.equal(w.fixtures.length,3);
 assert.ok([w.interior,w.roof].every(n=>n.parent===heroScene));
 assert.ok([...w.vats,...w.fixtures].every(r=>heroBase.obstacles.includes(r)&&r.mesh.parent===heroScene));
 assert.ok(w.vats.every(r=>r.mesh.children.some(c=>c.name==='Original pale liquid graphic')&&r.h>2.6));
 heroBase.updatePlantVisibility({x:w.x,z:w.z,y:0});assert.equal(w.roof.visible,false);
 heroBase.updatePlantVisibility({x:w.x,z:w.z,y:9});assert.equal(w.roof.visible,true);
 // Front doorway, then bend into the unobstructed ground-level inner aisle.
 const inner=Math.sign(w.x)*7.5;
 for(let z=-25.9;z>=-27.4;z-=.15)assert.ok(hero.fits(w.x,z,.51,0),'Plant front bay clear');
 for(let x=Math.abs(inner);x<=Math.abs(w.x);x+=.15)assert.ok(hero.fits(Math.sign(w.x)*x,-27.4,.51,0),'Plant indoor entry clear');
 for(let z=-27.4;z>=-38.5;z-=.2)assert.ok(hero.fits(inner,z,.51,0),'Plant inner aisle clear');
}
heroBase.updatePlantVisibility({x:0,z:-32,y:0});assert.ok(heroBase.plantSite.wings.every(w=>w.roof.visible));
assert.equal(new Set(heroBase.townHomes.map(h=>h.style)).size,5);
for(const h of heroBase.townHomes){assert.ok(((h.decor.userData.unbatchedMeshCount||0)+(h.massRoot240?.userData.unbatchedMeshCount||0))>65,'Upgraded exterior assembly');assert.ok((h.indoor.userData.unbatchedMeshCount||0)>15,'Upgraded furnishings');}
console.log('Upgraded period houses and both open-vat factory halls: owned fixtures, independent roof cutaways and continuous pedestrian aisles pass.');

// Whole virtual residence removal invariants on all 24 actual authored assemblies.
// No real structure simulation; this exercises the game's ownership references.
const {clearVirtualResidence,residenceRecords,residenceRoots}=await import('../residence-breakaway.js');
const owned=new Set(heroBase.townHomes.flatMap(residenceRecords)),unowned=heroBase.obstacles.filter(o=>!owned.has(o));
const handles=new Map(heroBase.obstacles.map((o,i)=>[o,i+1])),rockHandles=new Map([...handles].filter(([o])=>o.h>=1).map(([o,h])=>[h,o]));
const deleted=new Set();
for(const home of heroBase.townHomes){
 const records=residenceRecords(home),roots=residenceRoots(home);
 assert.equal(clearVirtualResidence(home,{obstacles:heroBase.obstacles,rocks:rockHandles,colliderHandles:handles,removeCollider:h=>{assert.ok(!deleted.has(h));deleted.add(h)}}),true);
 assert.ok(records.every(o=>!heroBase.obstacles.includes(o)&&!handles.has(o)));
 assert.ok(roots.every(o=>!o.visible&&!o.parent));
 assert.ok(home.rubbleRoot.visible&&home.rubbleRoot.parent===heroScene);
 assert.ok(!roots.includes(home.rubbleRoot));
}
assert.deepEqual(heroBase.obstacles,unowned);
assert.equal(deleted.size,owned.size);
console.log('All 24 actual residence assemblies remove their complete owned meshes and collider records while leaving unrelated geometry intact.');
