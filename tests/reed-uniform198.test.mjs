import assert from 'node:assert/strict';
import {createReed188,reedUniformRelief} from '../reed-model.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),actor=createReed188(T,scene),{anatomy,uniform}=actor.reedModel;
assert.equal(anatomy.visible,false);
assert.equal(uniform.userData.garment,true);
assert.equal(uniform.skeleton,anatomy.skeleton);
const a=anatomy.geometry.attributes.position,p=uniform.geometry.attributes.position,q=uniform.geometry.attributes.reedRestPosition,n=anatomy.geometry.attributes.normal;
assert.equal(p.count,a.count);
assert.notEqual(p.array,a.array);
assert.deepEqual(uniform.geometry.attributes.skinIndex.array,anatomy.geometry.attributes.skinIndex.array);
assert.deepEqual(uniform.geometry.attributes.skinWeight.array,anatomy.geometry.attributes.skinWeight.array);
assert.deepEqual(uniform.geometry.morphAttributes.position[0].array,anatomy.geometry.morphAttributes.position[0].array);
let fabric=0,skin=0,raised=0;
for(let i=0;i<a.count;i++){
 assert.equal(a.getX(i),q.getX(i));assert.equal(a.getY(i),q.getY(i));assert.equal(a.getZ(i),q.getZ(i));
 const dx=p.getX(i)-a.getX(i),dy=p.getY(i)-a.getY(i),dz=p.getZ(i)-a.getZ(i),gap=Math.hypot(dx,dy,dz);
 const normalDot=dx*n.getX(i)+dy*n.getY(i)+dz*n.getZ(i);
 assert(gap<=.034,'bounded visible cloth thickness');
 assert(normalDot>=-1e-6,'outward shell');
 assert(p.getY(i)>=.006-1e-7,'ground margin retained');
 if(a.getY(i)<1.62){if(a.getY(i)>.04)assert(gap>.005);fabric++;if(gap>.022)raised++}
 if(a.getY(i)>1.65){assert(gap<1e-6);skin++}
}
assert(fabric>10500&&raised>50&&skin>70);
assert(reedUniformRelief(.3,1.039,.03)>reedUniformRelief(.3,1.075,.03),'cuff raised');
assert(reedUniformRelief(.13,1.015,.09)>reedUniformRelief(.13,1.19,.09),'belt raised');
assert(reedUniformRelief(.106,.297,.04)>reedUniformRelief(.106,.32,.04),'boot rim raised');
assert(reedUniformRelief(0,1.343,.133)>reedUniformRelief(0,1.24,.13),'chest emblem raised');
assert(uniform.material.roughness>.85,'cloth not polished skin');
const target=actor.walkRig.arms[1].getWorldPosition(new T.Vector3()).add(new T.Vector3(4,0,0));
scene.updateMatrixWorld(true);actor.setProbeTarget(target);scene.updateMatrixWorld(true);uniform.skeleton.update();const v=new T.Vector3();
for(let i=0;i<p.count;i+=19){uniform.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));}
actor.clearProbeTarget();assert.equal(uniform.morphTargetInfluences[0],0);
console.log('PASS Reed independent garment ' + fabric + ' vertices, ' + raised +' pronounced seam/fabric vertices, neck exposed; weighted probe preserved');
