import assert from 'node:assert/strict';
import {residenceRecords,residenceRoots,ownerOfResidence,sweptVirtualContact,touchedResidence,clearVirtualResidence} from '../residence-breakaway.js';
function mesh(){return {visible:true,removed:0,removeFromParent(){this.removed++}}}
const wall={x:2,z:0,w:.25,d:3,h:3,mesh:mesh()},partition={x:3,z:0,w:.2,d:2,h:2,mesh:mesh()},fixture={x:4,z:0,w:1,d:1,h:.5,mesh:mesh()},other={x:20,z:20,w:2,d:2,h:2,mesh:mesh()};
const home={id:'house-1',x:3,z:0,walls:[wall],partition,visualRoots:[wall.mesh,partition.mesh,fixture.mesh,mesh(),mesh()],colliderRecords:[wall,partition,fixture],roof:mesh(),door:mesh(),decor:mesh(),indoor:mesh()};
const obstacles=[wall,partition,fixture,other],rocks=new Map([[17,wall],[18,partition],[21,other]]),handles=new Map([[wall,17],[partition,18],[fixture,19],[other,21]]),removed=[];
assert.equal(residenceRecords(home).length,3);assert.equal(ownerOfResidence([home],partition),home);
assert.equal(sweptVirtualContact(wall,{x:0,z:0,dx:.1,dz:0}),false);assert.equal(sweptVirtualContact(wall,{x:1.2,z:0,dx:.3,dz:0}),true);
assert.equal(touchedResidence([home],obstacles,{x:1.2,z:0,dx:.3,dz:0}),home);
const roots=residenceRoots(home);
assert.equal(clearVirtualResidence(home,{obstacles,rocks,colliderHandles:handles,removeCollider:h=>removed.push(h)}),true);
assert.deepEqual(obstacles,[other]);assert.deepEqual([...rocks.keys()],[21]);assert.deepEqual(removed.sort(),[17,18,19]);assert.equal(handles.size,1);
for(const obj of roots){assert.equal(obj.visible,false);assert.equal(obj.removed,1)}
assert.equal(clearVirtualResidence(home,{obstacles,rocks,colliderHandles:handles,removeCollider:h=>removed.push(h)}),false);
assert.equal(touchedResidence([home],obstacles,{x:1.2,z:0,dx:.3,dz:0}),null);
// Legacy anonymous residences must never claim every untagged record.
const anonymous={walls:[]};
assert.equal(ownerOfResidence([anonymous],other),null);
assert.equal(touchedResidence([anonymous],[other],{x:20,z:20}),null);
// Interior props and late fixture registrations should recognize the same virtual owner.
const late={x:5,z:0,w:1,d:1,h:1,mesh:mesh(),residenceId:'fixture-owner'};
const generic={x:7,z:0,w:1,d:1,h:1,mesh:mesh()};
const rubbleRoot=mesh();rubbleRoot.visible=false;
const second={id:'fixture-owner',visualRoots:[],colliderRecords:[],rubbleRoot};
const more=[late,generic],lateHandles=new Map([[late,31],[generic,32]]);
assert.equal(touchedResidence([second],more,{x:5,z:0}),second);
assert.ok(!residenceRoots(second).includes(rubbleRoot));
assert.equal(clearVirtualResidence(second,{obstacles:more,rocks:new Map(),colliderHandles:lateHandles,removeCollider:h=>removed.push(h)}),true);
assert.deepEqual(more,[generic]);assert.equal(late.mesh.removed,1);assert.equal(rubbleRoot.visible,true);assert.equal(rubbleRoot.removed,0);
console.log('PASS virtual residence ownership, complete cleanup, unrelated geometry remains, no repeat removal.');
