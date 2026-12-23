import assert from 'node:assert/strict';
import {createPart4Manhattan} from '../part4-manhattan.js';
import {PART4_FLOOR_IDS} from '../baxter-interior214.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),zone=createPart4Manhattan(T,scene,{mobile:true}),interior=zone.baxterInterior;
assert.deepEqual(interior.floors.map(f=>f.id),['julie',...PART4_FLOOR_IDS]);
assert.equal(interior.root.parent,scene);assert.equal(interior.root.visible,false);
const radius=.31;
for(const f of interior.floors){
 const live=interior.showFloor(f.id);assert.equal(live,f);assert.equal(interior.current,f);
 assert.equal(interior.floors.filter(q=>q.group.visible).length,1);
 const colliders=f.colliders;
 const collision=(x,z)=>colliders.some(o=>Math.hypot(Math.max(Math.abs(x-o.x)-o.w/2,0),Math.max(Math.abs(z-o.z)-o.d/2,0))<radius&&o.h>.26);
 for(const o of colliders){assert.ok(o.mesh.parent===f.group);assert.ok(o.fixed&&o.h>0&&o.d>0&&o.w>0&&o.zone==='manhattanInterior');}
 const step=.20;
 const key=(x,z)=>[Math.round(x/step),Math.round(z/step)].join(',');
 const spawn=f.spawn;assert.ok(!collision(spawn.x,spawn.z),f.id+' spawn collides');
 const initial=key(spawn.x,spawn.z),queue=[initial],seen=new Set(queue);
 for(let i=0;i<queue.length;i++){const [x,z]=queue[i].split(',').map(Number);
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+u,nz=z+v,k=nx+','+nz,wx=nx*step,wz=nz*step;
   if(!seen.has(k)&&Math.abs(wx)<f.w/2-.3&&Math.abs(wz)<f.d/2-.3&&!collision(wx,wz)){seen.add(k);queue.push(k);}
  }
 }
 const spots=[f.spawn,f.elevator,f.julieSpot,...f.discoveries,...Object.values(f.crewSpots||{})];
 for(const p of spots){
  assert.ok(!collision(p.x,p.z),f.id+': colliding marker '+JSON.stringify(p));
  let near=false;for(const [a,b] of [[0,0],[.2,0],[-.2,0],[0,.2],[0,-.2]])if(seen.has(key(p.x+a,p.z+b)))near=true;
  assert.ok(near,f.id+': unreachable marker '+JSON.stringify(p));
 }
 assert.ok(seen.size>900,f.id+' tiny reachable space');let meshes=0,instances=0;f.group.traverse(o=>{if(o.isMesh)meshes++;if(o.isInstancedMesh)instances+=o.count;});
 console.log('PASS',f.id,{colliders:colliders.length,discoveries:f.discoveries.length,walkableCells:seen.size,meshes,instances});
}
interior.hide();assert.equal(interior.current,null);assert.ok(interior.floors.every(f=>!f.group.visible));
const j=zone.julieMetrics();assert.ok(j.bodyVertices>7000&&j.faceVertices>4000&&j.hairVertices>4500&&j.bones===12);
const carrier=new T.Group();scene.add(carrier);carrier.add(zone.julieActor);zone.julieActor.position.set(-.72,.72,.55);
const rootPos=zone.julieActor.position.clone();for(let i=0;i<60;i++)zone.poseJulie({carry:true,dt:1/60});
assert.ok(zone.julieMetrics().carryBlend>.99);assert.ok(rootPos.equals(zone.julieActor.position));
for(let i=0;i<60;i++)zone.poseJulie({carry:false,dt:1/60,talking:true});
assert.ok(zone.julieMetrics().carryBlend<.01);zone.julieActor.traverse(o=>assert.ok([o.position.x,o.position.y,o.position.z,o.rotation.x,o.rotation.y,o.rotation.z].every(Number.isFinite)));
console.log('PASS Julie continuous sculpture, twelve-bone pose and explicit parent-independent cradle',j);
