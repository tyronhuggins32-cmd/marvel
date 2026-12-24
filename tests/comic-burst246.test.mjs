import assert from 'node:assert/strict';
import {createComicBurst246,burstFrame246} from '../comic-burst246.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),fixture=new T.Group();scene.add(fixture);fixture.position.set(2,0,3);const m=new T.Mesh(new T.BoxGeometry(2,1.4,3),new T.MeshStandardMaterial({color:0x2b6392}));m.position.y=.7;fixture.add(m);fixture.userData.paint=m.material;
for(const mobile of [false,true]){
 const a=createComicBurst246(T,scene,{mobile}),initial=a.metrics(),before=fixture.position.toArray(),visibility=fixture.visible;
 assert.equal(initial.allocations,mobile?2:3);assert.equal(initial.dynamicLights,0);assert.equal(initial.maxDrawCallsPerEffect,4);
 // Repeated art-only previews must reuse the original allocated groups.
 for(let j=0;j<12;j++){const active=a.spawn(fixture);assert(active);a.update(.03,camera);assert(active.art.instanceMatrix.array.every(Number.isFinite));assert(active.panels.instanceMatrix.array.every(Number.isFinite));assert(active.wheels.instanceMatrix.array.every(Number.isFinite));assert.equal(a.metrics().allocations,initial.allocations);assert.equal(active.group.children.filter(o=>o.isLight).length,0);}
 assert.equal(a.metrics().active,mobile?2:3);assert.deepEqual(fixture.position.toArray(),before);assert.equal(fixture.visible,visibility);
 for(let j=0;j<100;j++)a.update(.033,camera);assert.equal(a.metrics().active,0);assert.equal(a.metrics().pooled,initial.allocations);assert.equal(a.metrics().allocations,initial.allocations);
 a.spawn(fixture);a.update(.035,camera);a.clear();assert.equal(a.metrics().active,0);
}
assert(burstFrame246(.04).flash>burstFrame246(.3).flash);assert(burstFrame246(1).mist>burstFrame246(2.6).mist);
console.log('PASS 246 preallocated compact art groups, four draw layers, no dynamic light, finite transforms, pool and unchanged fixture.');
