import assert from 'node:assert/strict';
import {createTorchTakeoff,stepTorchTakeoff,TAKEOFF_HOLD} from '../johnny-takeoff196.js';
const state=createTorchTakeoff();let launches=0,phases=new Set(),maxCharge=0;
for(let i=0;i<125;i++){
 const p=stepTorchTakeoff(state,.016,{enabled:true,held:true,grounded:launches===0,flying:launches>0});
 phases.add(p.phase);maxCharge=Math.max(maxCharge,p.charge);if(p.launch)launches++;
 assert(Object.values(p.pose).flat().every(Number.isFinite));
 if(i*.016<TAKEOFF_HOLD-.03)assert.equal(launches,0);
}
assert.equal(launches,1);assert(maxCharge>=.99);
for(const phase of ['gather','lift','soar','settle','idle'])assert(phases.has(phase));
stepTorchTakeoff(state,.016,{enabled:false});
const tap=createTorchTakeoff();stepTorchTakeoff(tap,.02,{enabled:true,held:true,grounded:true});
assert(stepTorchTakeoff(tap,.02,{enabled:true,released:true,grounded:true}).launch);
assert(!stepTorchTakeoff(tap,.02,{enabled:true,held:true,flying:true}).launch);
const cancelled=createTorchTakeoff();stepTorchTakeoff(cancelled,.02,{enabled:true,held:true,grounded:true});assert.equal(stepTorchTakeoff(cancelled,.02,{enabled:false}).phase,'idle');
console.log('PASS held anticipation, one launch, smooth finite flight-entry panels, quick tap and off-state reset.');
