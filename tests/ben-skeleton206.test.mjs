import assert from 'node:assert/strict';
import {createBenSkeleton206} from '../ben-skeleton206.js';
import {BEN_SKELETON206} from '../ben-skeleton-data206.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const body=new T.Group(),world=new T.Group();world.add(body);body.scale.setScalar(1.075);body.position.set(2,0,-3);
const stone=new T.MeshStandardMaterial({color:0xf79c37}),cloth=new T.MeshStandardMaterial({color:0x234198});
const arms=[],elbows=[],feet=[],legs=[];
function bone(parent,x,y,z=0){const b=new T.Bone();b.position.set(x,y,z);parent.add(b);return b}
function piece(parent,mat){const m=new T.Mesh(new T.SphereGeometry(.15,8,8),mat);parent.add(m);return m}
const head=bone(body,0,1.817,.022),skull=new T.Group();skull.position.set(0,.168,.043);head.add(skull);const face=piece(skull,stone);
piece(body,stone);
let garments=[],handPieces=[];
for(const s of [-1,1]){
 const arm=bone(body,s*.49,1.56),elbow=bone(arm,s*.10,-.38);arms.push(arm);elbows.push(elbow);
 piece(arm,stone);piece(elbow,stone);piece(elbow,stone);
 const hand=new T.Group();elbow.add(hand);handPieces.push(piece(hand,stone));
 const leg=bone(body,s*.19,.85),knee=bone(leg,0,-.38),foot=bone(knee,0,-.36);legs.push({leg,knee});feet.push(foot);
 piece(leg,stone);piece(knee,stone);piece(knee,stone);piece(foot,stone);
 garments.push(piece(leg,cloth));
}
world.updateMatrixWorld(true);
const rig=createBenSkeleton206(T,{body,arms,elbows,legs,feet,head,stone}),g=rig.mesh.geometry,idx=g.index.array;
assert.equal(rig.metrics().removedPrimitiveMeshes,15);assert.equal(rig.metrics().realBones,true);assert.equal(rig.metrics().skinned,true);assert.equal(rig.metrics().boneCount,12);
assert(rig.outline.isSkinnedMesh);assert.equal(rig.outline.skeleton,rig.skeleton);assert.equal(rig.outline.geometry,g);
assert(face.parent===skull&&handPieces.every(m=>m.parent)&&garments.every(m=>m.parent));
const adjacency=Array.from({length:g.attributes.position.count},()=>[]),edges=new Map();
for(let j=0;j<idx.length;j+=3)for(let k=0;k<3;k++){
 const a=idx[j+k],b=idx[j+(k+1)%3];const key=a<b?a+':'+b:b+':'+a;
 edges.set(key,(edges.get(key)||0)+1);adjacency[a].push(b);adjacency[b].push(a)
}
assert([...edges.values()].every(n=>n===2),'closed manifold');
const visited=new Set(),todo=[0];while(todo.length){const n=todo.pop();if(visited.has(n))continue;visited.add(n);todo.push(...adjacency[n])}
assert.equal(visited.size,BEN_SKELETON206.vertices,'single closed connected body');
const skinW=g.attributes.skinWeight,skinI=g.attributes.skinIndex;
let blends=0;
for(let i=0;i<skinW.count;i++){
 const w=[skinW.getX(i),skinW.getY(i),skinW.getZ(i),skinW.getW(i)],j=[skinI.getX(i),skinI.getY(i),skinI.getZ(i),skinI.getW(i)];
 assert(Math.abs(w.reduce((a,b)=>a+b,0)-1)<1e-5);assert(j.every(k=>k>=0&&k<12));if(w[1]>.05)blends++;
}
assert(blends>1400,'smooth shoulder, neck, elbow, hip, knee and ankle weights');
const src=g.attributes.position,v=new T.Vector3(),out=new T.Vector3();
let maxBindError=0;
for(let i=0;i<2;i++){
 const sign=i?1:-1;arms[i].rotation.z=sign*BEN_SKELETON206.armBind;legs[i].leg.rotation.z=sign*BEN_SKELETON206.hipBind;
}
world.updateMatrixWorld(true);rig.skeleton.update();
for(let i=0;i<src.count;i++){v.fromBufferAttribute(src,i);out.copy(v);rig.mesh.applyBoneTransform(i,out);maxBindError=Math.max(maxBindError,out.distanceTo(v))}
assert(maxBindError<1e-5,'skin bind must reproduce sculpt under scaled parent');
let moved=0,maxDisplacement=0;
for(let frame=0;frame<80;frame++){
 const phase=frame*.09;
 for(let i=0;i<2;i++){
  const s=i?1:-1;
  arms[i].rotation.set(Math.sin(phase+i*Math.PI)*.53,0,s*.12);
  elbows[i].rotation.x=-.26-.23*Math.max(0,Math.sin(phase+i));
  legs[i].leg.rotation.set(Math.sin(phase+i*Math.PI)*.42,0,s*.04);legs[i].knee.rotation.x=.42+.28*Math.max(0,Math.sin(phase+i*Math.PI));
  feet[i].rotation.x=-legs[i].leg.rotation.x-legs[i].knee.rotation.x;
 }
 head.rotation.y=.12*Math.sin(phase);
 body.position.x=2+frame*.008;body.rotation.y=phase*.1;
 world.updateMatrixWorld(true);rig.skeleton.update();
 for(let i=0;i<src.count;i+=11){out.fromBufferAttribute(src,i);v.copy(out);rig.mesh.applyBoneTransform(i,out);assert(out.toArray().every(Number.isFinite));const d=v.distanceTo(out);if(d>.04)moved++;maxDisplacement=Math.max(maxDisplacement,d)}
 assert(rig.metrics().finite)
}
assert(moved>1000&&maxDisplacement>.1&&maxDisplacement<2);
console.log('PASS one connected skinned surface, real independent bones,',blends,'blended vertices; bind error',maxBindError,'; moving samples',moved,'; retained clothes, hands and head');
