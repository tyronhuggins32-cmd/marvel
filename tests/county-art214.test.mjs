import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {countyChunkPlan,createCountyStream} from '../county-stream213.js';
import {makeCountyWind,advanceCountyWind,buildCountyTree,buildCountyRoof,buildRoundCountyBox,buildCountySkyline,COUNTY_WIND_LIMIT} from '../county-art214.js';
const T=await import(pathToFileURL(resolve(process.env.THREE_MODULE_PATH||'/tmp/browser214/vendor/three170.mjs')).href);
const plan=countyChunkPlan(),homes=plan.flatMap(c=>c.homes),trees=plan.flatMap(c=>c.objects.filter(o=>o.type.startsWith('tree')));
assert.equal(homes.length,37);assert(trees.length>500);
assert.equal(new Set(trees.map(t=>t.type)).size,6);
assert(plan.flatMap(c=>c.objects).filter(o=>o.surface==='brick').length>30);
for(const c of plan)for(const h of c.homes){
 const front=c.objects.filter(o=>o.frontHome===h.id),roof=c.objects.filter(o=>o.roofHome===h.id),inside=c.objects.filter(o=>o.insideHome===h.id);
 assert(front.length>=20);assert(roof.some(o=>/roof/.test(o.type)));assert(inside.some(o=>o.surface==='floor'));assert(inside.some(o=>o.surface==='rug'));
 assert(inside.length>=(h.style===3?24:50));
}
const g=buildRoundCountyBox(T);assert(g.attributes.normal.count>24);assert(g.boundingSphere.radius>.5);
for(const roof of ['gable','hip','barn']){const g=buildCountyRoof(T,roof);g.computeBoundingBox();assert(g.boundingBox.max.y>=.49);assert(g.boundingBox.min.y<=-.49);}
let triangles=0;
for(let i=0;i<3;i++)for(let v=0;v<2;v++){
 const g=buildCountyTree(T,i,v,true),a=g.attributes;
 assert.equal(a.color.count,a.position.count);assert.equal(a.normal.count,a.position.count);
 assert(a.position.count>300&&a.position.count<15000);assert(g.boundingBox.min.y<=0&&g.boundingBox.max.y>.8);
 assert([...a.position.array,...a.normal.array,...a.color.array].every(Number.isFinite));triangles+=a.position.count/3;
}
const wind=makeCountyWind();for(let i=0;i<30000;i++){advanceCountyWind(wind,1/60);assert(wind.value>=0&&wind.value<=COUNTY_WIND_LIMIT&&Number.isFinite(wind.velocity));}
const sky=buildCountySkyline(T);assert.equal(sky.children.length,2);assert(sky.children[0].count>140&&sky.children.every(m=>!m.castShadow&&!m.material.fog));
const scene=new T.Scene(),stream=createCountyStream(T,scene,{mobile:true});
assert.equal(stream.metrics().skylineMeshes,2);const p={x:108,z:25,y:25};stream.update(p,.016);const flight=stream.metrics();assert(flight.loaded<20&&flight.streamMeshes>0&&flight.streamInstances>0);
for(const c of stream.root.children.filter(c=>c.userData.records))for(const r of c.userData.records.values())assert.equal(r.interiors,null,'aerial streaming allocated an interior');
const room=homes.find(h=>h.x>90&&h.style!==3);stream.update({x:room.x,z:room.z,y:0},.016);assert.equal(stream.metrics().currentHome,room.id);
const roomRecord=stream.root.children.map(g=>g.userData.records?.get(room.id)).find(Boolean);assert(roomRecord.interiors?.length>0&&roomRecord.interiors.every(m=>m.visible));assert(roomRecord.cutaway.every(m=>!m.visible));
stream.update({x:room.x,z:room.z,y:24},.016);assert(roomRecord.cutaway.every(m=>m.visible));assert(roomRecord.interiors.every(m=>!m.visible));
stream.update({x:-140,z:-40,y:15},.016);const last=stream.metrics();assert(last.unloaded>0&&last.loaded<20);
console.log('County art 214 passed',{homes:homes.length,trees:trees.length,mobileSixTreeMeshTriangles:triangles,skylineInstances:sky.children.reduce((n,m)=>n+m.count,0),flightBatches:flight.streamMeshes,flightInstances:flight.streamInstances,unloaded:last.unloaded});
