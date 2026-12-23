import assert from 'node:assert/strict';
import {createWorldFire,flameContact,FIRE_KINDS} from '../world-fire-v198.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');

const scene=new T.Scene(),camera=new T.PerspectiveCamera();
camera.position.set(3,4,7);scene.userData.fireCamera=camera;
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
assert(fx&&fx.parent===scene&&fx.children.length===5);
assert(target.fireArt.glow.material.uniforms.strength.value===0,'glow initializes without stale light');
assert.equal(fire.metrics().burning,1);
for(let frame=0;frame<120;frame++){
  tree.position.x=2+Math.sin(frame*.03)*.2;
  fire.update(1/60,[target]);
  for(const m of [target.fireArt.flames,target.fireArt.smoke,target.fireArt.embers])
    assert(m.geometry.attributes.position.array.every(Number.isFinite),'Flames and smoke remain finite on moving props.');
}
assert(target.fireArt.flames.geometry.index.count>100);
assert.equal(target.fireArt.glow.name,'Fire contact radiance');
assert(target.fireArt.glow.material.uniforms.strength.value>0,'glow follows active burning');
const vertexColors=target.fireArt.flames.geometry.attributes.color.array;
assert(new Set(Array.from(vertexColors,v=>v.toFixed(2))).size>12,'fire contains multi-layer color bands');
const geometryPositions=target.fireArt.flames.geometry.attributes.position.array.slice();
fire.update(.04,[target]);
assert(geometryPositions.some((v,i)=>Math.abs(v-target.fireArt.flames.geometry.attributes.position.array[i])>.001),'flame surfaces move instead of repeating a static texture');
assert(target.fireArt.smoke.visible&&target.fireArt.embers.visible);
assert.equal(target.fireArt.embers.geometry.attributes.position.count,12,'mobile ember budget');
const after=fx.position.clone();assert(Math.abs(after.x-tree.position.x)<.1);
target.lit=false;fire.update(.016,[target]);
assert.equal(fire.metrics().burning,0);
assert.equal(target.fx,null);
assert.equal(fx.parent,null);
fire.clear();
console.log('PASS world fire: bounded contact VFX, moving target, colored curling flame, smoke/embers, active glow, cleanup');
