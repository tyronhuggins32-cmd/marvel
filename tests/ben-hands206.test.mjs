import assert from 'node:assert/strict';
import {BEN_HAND_206 as data} from '../ben-hand-data206.js';
import {createBenHand206} from '../ben-hands206.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),ix=new Uint16Array(bytes(data.i).buffer),edges=new Map(),adj=Array.from({length:data.vertices},()=>[]);
for(let i=0;i<ix.length;i+=3)for(let k=0;k<3;k++){const a=ix[i+k],b=ix[i+(k+1)%3];const key=[Math.min(a,b),Math.max(a,b)].join(':');edges.set(key,(edges.get(key)||0)+1);adj[a].push(b);adj[b].push(a)}
assert([...edges.values()].every(n=>n===2),'hand manifold');const seen=new Set([0]),stack=[0];while(stack.length){for(const n of adj[stack.pop()])if(!seen.has(n)){seen.add(n);stack.push(n)}}assert.equal(seen.size,data.vertices,'one continuous hand');
const scene=new T.Scene(),elbows=[new T.Group(),new T.Group()];elbows.forEach(x=>scene.add(x));
const stone=new T.MeshStandardMaterial({color:0xff9f21});
const hands=elbows.map((e,i)=>createBenHand206(T,e,i?1:-1,{stone}));
const point=new T.Vector3(),before=new T.Vector3(),after=new T.Vector3();
for(const hand of hands){assert(hand.mesh.isSkinnedMesh&&hand.skeleton.bones.length===9);const w=hand.mesh.geometry.attributes.skinWeight;
 for(let i=0;i<w.count;i++)assert(Math.abs(w.getX(i)+w.getY(i)+w.getZ(i)+w.getW(i)-1)<1e-5);
}
const test=hands[0],weights=test.mesh.geometry.attributes.skinWeight,indices=test.mesh.geometry.attributes.skinIndex;
let k=0;while(k<weights.count&&!(weights.getZ(k)>.6&&indices.getZ(k)>0))k++;assert(k<weights.count);
point.fromBufferAttribute(test.mesh.geometry.attributes.position,k);scene.updateMatrixWorld(true);test.mesh.applyBoneTransform(k,before.copy(point));
for(let i=0;i<100;i++){test.update(1/60,{holding:true});scene.updateMatrixWorld(true);}
test.mesh.applyBoneTransform(k,after.copy(point));assert(before.distanceTo(after)>.001);assert(hands[1].metrics().curl===.48,'independent hand rigs');
assert(hands.every(h=>h.metrics().finite));console.log('PASS one closed fused hand per side, individual digit bones and normalized blended weights',data.vertices,data.triangles,before.distanceTo(after));
