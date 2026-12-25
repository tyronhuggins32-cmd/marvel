import assert from 'node:assert/strict';
import {createCivilianHeadGeometry250} from '../civilian-face250.js';
import {reducedHeadGeometry252,attachNpcHeadLod252,NPC_HEAD_DETAIL252} from '../npc-head-lod252.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const role of [0,1,3]){
 const high=createCivilianHeadGeometry250(T,role),low=reducedHeadGeometry252(T,high);
 assert(low);assert.equal(high.index.count/3,34992);assert.equal(low.index.count/3,8748);assert.equal(low.morphAttributes.position.length,3);
 assert.equal(low.attributes.position.count,low.attributes.uv.count);
 for(const [key,a] of Object.entries(low.attributes)){assert.equal(a.count,low.attributes.position.count);assert(a.array.every(Number.isFinite),key);}
 assert.equal(low.morphTargetsRelative,high.morphTargetsRelative);
 const parent=new T.Group(),mesh=new T.Mesh(high,new T.MeshStandardMaterial());parent.add(mesh);
 const lod=attachNpcHeadLod252(T,parent,mesh);assert(lod);
 const camera=new T.PerspectiveCamera();camera.position.z=2;camera.updateMatrixWorld(true);parent.updateMatrixWorld(true);lod.update(camera);assert(mesh.visible&&!lod.levels[1].object.visible);
 camera.position.z=NPC_HEAD_DETAIL252.near+5;camera.updateMatrixWorld(true);lod.update(camera);assert(!mesh.visible&&lod.levels[1].object.visible);
 mesh.morphTargetInfluences[0]=.65;assert.equal(lod.levels[1].object.morphTargetInfluences[0],.65);
 camera.position.z=2;camera.updateMatrixWorld(true);lod.update(camera);assert(mesh.visible);
 assert.equal(reducedHeadGeometry252(T,high),low);console.log(role,low.userData.npcHeadDetail252);
}
assert.equal(reducedHeadGeometry252(T,createCivilianHeadGeometry250(T,2)),null);console.log('PASS original quad verification, 75% distant head triangle reduction, near geometry and expression unchanged');
