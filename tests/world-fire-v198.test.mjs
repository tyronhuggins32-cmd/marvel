import assert from 'node:assert/strict';
import {createWorldFire,flameContact,FIRE_KINDS} from '../world-fire-v198.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');

const scene=new T.Scene(),camera=new T.PerspectiveCamera();
camera.position.set(3,4,7);scene.userData.fireCamera=camera;scene.userData.fireWind={x:3,z:-1};
const fire=createWorldFire(T,scene,{mobile:true});
const tree=new T.Group();
tree.position.set(2,0,-3);tree.add(new T.Mesh(new T.CylinderGeometry(.3,.5,3),new T.MeshStandardMaterial()));
scene.add(tree);
const target={m:tree,kind:'tree',lit:true,burn:20};
assert.equal(FIRE_KINDS.tree.duration,24);
assert.equal(flameContact(T,new T.Line3(new T.Vector3(2,1,2),new T.Vector3(2,1,-10)),target),true);
assert.equal(flameContact(T,new T.Line3(new T.Vector3(12,1,2),new T.Vector3(12,1,-10)),target),false);
assert.equal(flameContact(T,new T.Line3(new T.Vector3(2,1,2),new T.Vector3(2,1,1.5)),target),false);

const fx=fire.make(target);
assert(fx&&fx.parent===scene&&fx.children.length===6);
assert(target.fireArt.glow.material.uniforms.strength.value===0);
assert.equal(fire.metrics().burning,1);
for(let frame=0;frame<120;frame++){
  tree.position.x=2+Math.sin(frame*.03)*.2;
  fire.update(1/60,[target]);
  for(const m of [target.fireArt.flames,target.fireArt.smoke,target.fireArt.embers,target.fireArt.halo]){
    assert(m.isInstancedMesh&&m.instanceMatrix.array.every(Number.isFinite));
    assert(m.geometry.attributes.effectData.array.every(Number.isFinite));
  }
}
assert.equal(target.fireArt.glow.name,'Fire contact radiance');
assert(target.fireArt.glow.material.uniforms.strength.value>0);
const pose=target.fireArt.flames.instanceMatrix.array.slice();
fire.update(.04,[target]);assert(pose.some((v,i)=>Math.abs(v-target.fireArt.flames.instanceMatrix.array[i])>.001),'animated particle transforms change');
assert(target.fireArt.smoke.visible&&target.fireArt.embers.visible);
assert.equal(fire.metrics().presentation,'folded-ink-sheets-and-sculpted-smoke');
assert.equal(fire.metrics().activeParticles,38);
assert.equal(fire.metrics().simulatedPlumes,22);
const after=fx.position.clone();assert(Math.abs(after.x-tree.position.x)<.1);
target.lit=false;fire.update(.016,[target]);assert.equal(fire.metrics().burning,0);
assert.equal(fire.metrics().activeParticles,0);assert.equal(target.fx,null);assert.equal(fx.parent,null);
target.lit=true;fire.make(target);assert.equal(target.fx,fx,'reuse particle group without allocating');
fire.update(.016,[target]);fire.clear();assert.equal(fire.metrics().allocations,1);
console.log('PASS game contact interface, bounded layered VFX, moving target, animated instances, cleanup and pooling');
