import assert from 'node:assert/strict';
import {createPart4Manhattan,PART4_MANHATTAN_ANCHORS} from '../part4-manhattan.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const profiles=[];
for(const mobile of [false,true]){
 const q=createPart4Manhattan(T,new T.Scene(),{mobile});const stats=q.architectureMetrics();
 assert.equal(q.buildings.length,52);assert.ok(q.colliders.length>=200);assert.equal(q.anchors,PART4_MANHATTAN_ANCHORS);
 assert(stats.arches>80&&stats.residentialEntrances>30&&stats.windows>1500);
 const mass=q.buildings.map(({x,z,w,d,h,name})=>({x,z,w,d,h,name}));
 profiles.push(mass);
 assert(new Set(mass.map(b=>b.h.toFixed(2))).size>8);
 assert(Math.max(...q.colliders.map(b=>b.h))>42&&Math.min(...mass.map(b=>b.h))<10);
 for(const b of q.buildings){const c=q.colliders.find(o=>o.mesh===b.mesh);assert(c&&c.w===b.w&&c.h===b.h&&c.d===b.d);assert(b.mesh.position.y===b.h/2);}
 let meshes=0,instances=0,triangles=0;
 q.root.traverse(o=>{if(o.isMesh){meshes++;if(o.isInstancedMesh){instances+=o.count;triangles+=o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}}});
 assert(instances<70000&&meshes<2100);
 console.log(mobile?'MOBILE':'DESKTOP',stats,{meshes,instances,triangles});
}
assert.deepEqual(profiles[0],profiles[1]);
console.log('PASS architectural variety, actual physical footprints, identical desktop/mobile envelopes');
