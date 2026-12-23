import assert from 'node:assert/strict';
import {createBenHand204} from '../ben-hands204.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const stone=new T.MeshStandardMaterial({color:0xf79c37});
function loft(parent,rings,mat){
 const mesh=new T.Mesh(new T.SphereGeometry(.15,20,12),mat);
 parent.add(mesh);return mesh;
}
const arms=[new T.Group(),new T.Group()];
const h=arms.map((elbow,i)=>createBenHand204(T,elbow,i?1:-1,{stone,loft}));
for(const k of h){
 assert.equal(k.digits.length,4);
 assert.equal(new Set(k.digits.map(d=>d.mesh.name)).size,4);
 for(const d of k.digits){
  const edge=new Map(),indices=d.mesh.geometry.index.array;
  for(let j=0;j<indices.length;j+=3)for(let i=0;i<3;i++){const a=indices[j+i],b=indices[j+(i+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(':');edge.set(key,(edge.get(key)||0)+1);}
  assert([...edge.values()].every(n=>n===2),'closed digit mesh');
  assert(d.pos.every(Number.isFinite));
 }
}
const heldBefore=h[0].digits[1].pos.slice(),otherBefore=h[1].digits[1].pos.slice();
for(let i=0;i<120;i++)h[0].update(1/60,{holding:true});
assert(h[0].metrics().curl>.85&&h[0].metrics().finite);
assert.notDeepEqual(h[0].digits[1].pos,heldBefore);
assert.deepEqual(h[1].digits[1].pos,otherBefore);
for(let i=0;i<600;i++)h.forEach((k,j)=>k.update(1/60,{moving:j,holding:false}));
for(const k of h)assert(k.metrics().finite&&k.metrics().curl>=.60&&k.metrics().curl<.90);
console.log('PASS four closed sculpted digits per hand, independent pose geometry, fingertip motion and bounded relaxed curl');
