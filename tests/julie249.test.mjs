import assert from 'node:assert/strict';
import {createJulieAngel214} from '../julie-angel214.js';
const T=await import(process.env.THREE_MODULE_PATH||'three'),scene=new T.Scene(),m=createJulieAngel214(T,scene,{mobile:true});
assert.equal(m.bones.length,14);assert.equal(m.metrics().garments,4);
const layers=[];m.body.traverse(o=>{if(o.isSkinnedMesh)layers.push(o)});assert.equal(layers.length,5);
for(const mesh of layers){const a=mesh.geometry.attributes;assert(a.position.array.every(Number.isFinite));assert(a.normal.array.every(Number.isFinite));for(let i=0;i<a.skinWeight.count;i++){const q=a.skinWeight.getX(i)+a.skinWeight.getY(i)+a.skinWeight.getZ(i)+a.skinWeight.getW(i);assert(Math.abs(q-1)<.02);assert([a.skinIndex.getX(i),a.skinIndex.getY(i),a.skinIndex.getZ(i),a.skinIndex.getW(i)].every(v=>v>=0&&v<14));}}
let sampled=0;
for(const pose of [{walk:0},{walk:.6},{walk:1},{talking:true},{carry:true},{carry:false}])for(let f=0;f<40;f++){
 m.poseJulie({dt:1/60,...pose});scene.updateMatrixWorld(true);m.skeleton.update();
 assert(m.bones.every(b=>b.position.toArray().every(Number.isFinite)&&b.quaternion.toArray().every(Number.isFinite)));
 for(const mesh of layers){const p=mesh.geometry.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i+=91){v.fromBufferAttribute(p,i);mesh.applyBoneTransform(i,v);assert(v.toArray().every(Number.isFinite)&&v.length()<3);sampled++;}}
}
assert(m.metrics().carryBlend<.01);
console.log('PASS 14-bone finite normalized skin and independent garment fit across',sampled,'posed samples',m.metrics());
