import assert from 'node:assert/strict';
import {buildTrafficVehicle,buildFarmTruck,buildSharonRoadster,PERIOD_TRAFFIC} from '../vehicle-models.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const [i,s] of PERIOD_TRAFFIC.entries()){
 const car=buildTrafficVehicle(T,i,0x547798),u=car.userData;
 assert.equal(u.vehicleArtVersion,223);assert.equal(u.vehicleType,s.name);assert.equal(u.length,s.length);assert.equal(u.width,s.width);assert.equal(u.wheels.length,4);
 assert(car.children.includes(u.crumple));assert.equal(u.crumple.position.z,s.length/2-.09);
 assert(u.wheels.every(w=>w.parent===car));assert(u.wheels.every(w=>Math.abs(w.position.y-s.wheel)<1e-8&&Math.abs(Math.abs(w.position.z)-s.wheelbase/2)<1e-8));
 car.updateMatrixWorld(true);let vertices=0,meshes=0,paintMeshes=0;
 car.traverse(o=>{if(o.isMesh){meshes++;let attr=o.geometry.attributes.position;vertices+=attr.count;assert([...attr.array].every(Number.isFinite));assert([...o.geometry.attributes.normal.array].every(Number.isFinite));if(o.material===u.paint)paintMeshes++}});
 assert(vertices<60000);assert(meshes<65);assert(paintMeshes>1);
 const b=new T.Box3().setFromObject(car),size=b.getSize(new T.Vector3());
 assert(b.min.y>-.01&&b.min.y<.01);assert(size.x<s.width*1.23);assert(size.z<s.length+.38);assert(size.y>s.height-.15&&size.y<s.height+.16);
 // From the outer flank, every axle has an exposed visible wheel assembly.
 // Keep this check distinct from collision: it verifies only rendered mesh surfaces.
 for(const wheel of u.wheels){
  const side=Math.sign(wheel.position.x),rc=new T.Raycaster(new T.Vector3(side*3,s.wheel,wheel.position.z),new T.Vector3(-side,0,0));
  const intersects=rc.intersectObject(car,true);
  assert(intersects.length>0);let node=intersects[0].object;
  while(node.parent&&node.parent!==car)node=node.parent;
  assert.equal(node,wheel,'wheel hub visibly exposed at '+s.name);
 }
 console.log(s.name,'meshes',meshes,'vertices',vertices,'size',size.toArray().map(x=>x.toFixed(3)));
}
const roadster=buildSharonRoadster(T,0xf1cb56,{hoodOpen:true,showPlate:false});assert.equal(roadster.userData.wheels.length,4);assert(roadster.userData.hoodHinge.rotation.x<0);assert.equal(roadster.userData.length,4.3);
const farm=buildFarmTruck(T);assert.equal(farm.userData.wheels.length,4);assert.equal(farm.userData.length,5.2);
console.log('PASS six separate period silhouette bounds and wheel exposure; animation hooks and story vehicles remain valid.');
