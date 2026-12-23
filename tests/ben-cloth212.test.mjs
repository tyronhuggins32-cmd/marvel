import assert from 'node:assert/strict';
import {createBenSkeleton208} from '../ben-skeleton208.js';
import {createBenHand211} from '../ben-hands211.js';
import {BEN_SKELETON211 as D} from '../ben-skeleton-data211.js';
import {BEN_HAND_211 as H} from '../ben-hand-data211.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const world=new T.Group(),body=new T.Group();body.scale.setScalar(1.075);body.position.set(2,0,-3);world.add(body);
const stone=new T.MeshStandardMaterial({color:0xff9928});
const arms=[],elbows=[],feet=[],legs=[],hands=[];
const bone=(parent,x,y,z=0)=>{const b=new T.Bone();parent.add(b);b.position.set(x,y,z);return b};
const head=bone(body,0,1.817,.022);
for(const s of [-1,1]){
 const arm=bone(body,s*.49,1.56),elbow=bone(arm,s*.10,-.38);arms.push(arm);elbows.push(elbow);
 hands.push(createBenHand211(T,elbow,s,{stone}));
 const leg=bone(body,s*.19,.85),knee=bone(leg,0,-.38),foot=bone(knee,0,-.36);legs.push({leg,knee});feet.push(foot);
}
const rig=createBenSkeleton208(T,{body,arms,elbows,legs,feet,head,stone,hands}),g=rig.mesh.geometry;
assert.equal(rig.metrics().boneCount,18);
assert.equal(rig.metrics().totalBoneCount,44);
assert.equal(rig.metrics().unifiedHands,true);
assert.equal(rig.skeleton.bones.length,44);
for(const h of hands){assert.equal(h.metrics().bones,13);assert.equal(h.metrics().segmentsPerDigit,3);assert(!h.mesh.visible&&h.integrated);assert.equal(h.boneList.filter(b=>b.parent===h.boneList[0]).length,4);}
assert(hands.every(h=>h.artVersion===211));

import {buildBenCloth212} from '../ben-cloth212.js';
const old=[new T.Mesh(),new T.Mesh(),new T.Mesh()];old[0].name='Tailored navy trunks';old[1].name='Left tailored leg panel';old[2].name='Separate raised ivory waistband';old.forEach(o=>body.add(o));
const cloth=buildBenCloth212(T,body,rig,new T.MeshStandardMaterial({color:0x235198}),old);assert(cloth.isSkinnedMesh&&cloth.skeleton===rig.skeleton);assert(cloth.geometry.attributes.position.count>1000);assert(!old[0].visible&&!old[1].visible&&old[2].visible);
const cp=cloth.geometry.attributes.position,cw=cloth.geometry.attributes.skinWeight;for(let j=0;j<cp.count;j++){assert([cp.getX(j),cp.getY(j),cp.getZ(j)].every(Number.isFinite));assert(Math.abs(cw.getX(j)+cw.getY(j)+cw.getZ(j)+cw.getW(j)-1)<1e-5);}
for(const pos of ['idle','kneel','stride']){legs[0].leg.rotation.x=pos==='idle'?0:pos==='kneel'?-.62:-.4;legs[1].leg.rotation.x=pos==='idle'?0:pos==='kneel'?-.62:.4;world.updateMatrixWorld(true);rig.skeleton.update();for(let j=0;j<cp.count;j+=7){const q=cloth.applyBoneTransform(j,new T.Vector3().fromBufferAttribute(cp,j));assert(q.toArray().every(Number.isFinite));}}
console.log('PASS separate fitted garment uses original body skeleton and normalized weights across poses',cp.count);
