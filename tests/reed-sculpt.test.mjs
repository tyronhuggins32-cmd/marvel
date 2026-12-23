import assert from 'node:assert/strict';
import {REED_SCULPT} from '../reed-sculpt-data.js';
import {createReed188} from '../reed-model.js';
import {updateAnnualGait} from '../annual-models.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
function decode(t){return Uint8Array.from(atob(t),x=>x.charCodeAt(0));}
for(const key of ['body','face','hair']){
 const mesh=REED_SCULPT[key],ix=new Uint16Array(decode(mesh.i).buffer);
 const links=Array.from({length:mesh.vertices},()=>new Set()),edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
  const a=ix[i+j],b=ix[i+(j+1)%3];links[a].add(b);links[b].add(a);const k=Math.min(a,b)+':'+Math.max(a,b);edges.set(k,(edges.get(k)||0)+1);
 }
 const pending=[0],seen=new Set();while(pending.length){const a=pending.pop();if(seen.has(a))continue;seen.add(a);for(const b of links[a])pending.push(b);}
 assert.equal(seen.size,mesh.vertices,key+' one connected geometry');
 assert([...edges.values()].every(n=>n===2),key+' manifold surface');
 console.log(key,mesh.vertices,'vertices,',mesh.triangles,'triangles, connected manifold');
}
const s=new T.Scene(),reed=createReed188(T,s);
assert.equal(reed.reedModel.uniform.isSkinnedMesh,true);
const g=reed.reedModel.uniform.geometry,w=g.attributes.skinWeight,j=g.attributes.skinIndex;
for(let i=0;i<w.count;i++){assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<.00001);assert(j.getX(i)<11&&j.getY(i)<11&&j.getZ(i)<11&&j.getW(i)<11)}
const rest=g.attributes.position.clone(),v=new T.Vector3();let varied=0;
const sec=createHeroSecondaryPhysics(T,{reed:reed.g});
for(let i=0;i<480;i++){
 const speed=i<120?2.3:i<360?6.6:0;reed.g.position.z+=speed/60;updateAnnualGait(T,reed,1/60,speed,true,i>=120&&i<360);s.updateMatrixWorld(true);reed.reedModel.uniform.skeleton.update();sec.step(1/60);
 for(let k=0;k<rest.count;k+=211){v.fromBufferAttribute(rest,k);reed.reedModel.uniform.applyBoneTransform(k,v);assert(v.toArray().every(Number.isFinite));assert(v.y>-.22&&v.y<2.2);assert(Math.abs(v.x)<1);if(Math.abs(v.z-rest.getZ(k))>.03)varied++}
}
assert(varied>100,'actual connected mesh varied with gait');
assert(sec.metrics().Reed.some(m=>m.kind==='cloth')&&sec.metrics().Reed.some(m=>m.kind==='hair'));
// A long cosmetic probe must not stretch the torso or enlarge the hand.
reed.g.position.set(0,0,0);reed.g.rotation.set(0,0,0);
for(const bone of reed.reedModel.boneList){bone.rotation.set(0,0,0);bone.scale.set(1,1,1);}
s.updateMatrixWorld(true);
const shoulder=reed.walkRig.arms[1].getWorldPosition(new T.Vector3()),target=shoulder.clone().add(new T.Vector3(5,0,0));
reed.setProbeTarget(target,1);s.updateMatrixWorld(true);reed.reedModel.uniform.skeleton.update();
assert(reed.reedModel.uniform.morphTargetInfluences[0]>4);assert.equal(reed.walkRig.arms[1].scale.y,1);
const source=g.attributes.reedRestPosition;let end=-Infinity,torsoExtent=0;
for(let i=0;i<source.count;i++){reed.reedModel.uniform.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));
 if(Math.abs(source.getX(i))<.18)torsoExtent=Math.max(torsoExtent,Math.abs(v.x));
 end=Math.max(end,v.x);
}
assert(torsoExtent<.42,'probe leaves chest within anatomical envelope');
assert(Math.abs(end-target.x)<.25,'hand reaches cosmetic terminal');
reed.clearProbeTarget();assert.equal(reed.reedModel.uniform.morphTargetInfluences[0],0);
updateAnnualGait(T,reed,1/60,0,true,false);s.updateMatrixWorld(true);reed.reedModel.uniform.skeleton.update();
for(let i=0;i<source.count;i+=31){reed.reedModel.uniform.getVertexPosition(i,v);assert(Math.abs(v.x)<1&&Math.abs(v.z)<1.3,'clear restores ordinary gait bounds');}
console.log('Reed connected skin, eleven pose bones, walking/running, localized probe stretch, release and secondary surfaces pass');
