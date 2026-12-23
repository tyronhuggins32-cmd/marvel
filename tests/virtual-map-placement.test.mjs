import assert from 'node:assert/strict';
import {isOpenMapPoint,findOpenMapPoint} from '../virtual-map-placement.js';
const walls=[{x:4,z:2,w:4,d:3,h:3}];
assert.equal(isOpenMapPoint(4,2,walls),false);
assert.deepEqual(findOpenMapPoint(0,0,walls),{x:0,z:0});
const p=findOpenMapPoint(4,2,walls);assert.ok(p&&isOpenMapPoint(p.x,p.z,walls));
const opts={occupied:[{x:0,z:0,radius:.8}]};assert.equal(isOpenMapPoint(0,0,walls,opts),false);const q=findOpenMapPoint(0,0,walls,opts);assert.ok(q&&isOpenMapPoint(q.x,q.z,walls,opts));
assert.equal(isOpenMapPoint(66,66,walls),false);console.log('PASS game placement avoids occupied geometry and other spawned actors.');
