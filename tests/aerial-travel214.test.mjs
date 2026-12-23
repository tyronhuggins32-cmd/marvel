import assert from 'node:assert/strict';
import {boundaryFlightScale,explorationFlightDt} from '../aerial-travel214.js';
for(const n of [0,40,68,75,90,110,130])for(const s of [-1,1]){assert.equal(boundaryFlightScale(n*s,0,s,0,153),1);assert.equal(boundaryFlightScale(0,n*s,0,s,153),1);}
assert(boundaryFlightScale(147,0,1,0,153)<1);
assert.equal(boundaryFlightScale(147,0,-1,0,153),1);
assert.equal(boundaryFlightScale(150,0,0,1,153),1);
assert(boundaryFlightScale(65,0,1,0,68.3)<1);
assert.equal(explorationFlightDt(.065,.035,true),.065);
assert.equal(explorationFlightDt(.065,.035,false),.035);
assert.equal(explorationFlightDt(6,.035,true),.1);
console.log('Flight traversal uses expanded bounds, preserves original tier speeds, and bounds catchup.');
