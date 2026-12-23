import assert from 'node:assert/strict';
import {createOpeningMood,openingMoodStep,nearbyStrandedNote,recordStrandedNote,STRANDED_NOTES} from '../opening-landscape207.js';
const s=createOpeningMood();for(let i=0;i<60;i++)openingMoodStep(s,1/60,{stage:0,x:0,z:-6});assert.equal(s.unease,0);
assert.equal(nearbyStrandedNote(s,5.3,-33,0),null);const q=nearbyStrandedNote(s,5.3,-33,3);assert.equal(q.id,'milepost');assert(recordStrandedNote(s,q));assert.equal(recordStrandedNote(s,q),null);assert.equal(nearbyStrandedNote(s,5.3,-33,3),null);
for(let i=0;i<120;i++)openingMoodStep(s,1/60,{stage:5,x:-25,z:-49});const earlier=s.unease;assert(earlier>.3&&earlier<.65);
for(let i=0;i<180;i++)openingMoodStep(s,1/60,{stage:7,x:-25,z:-49});assert(s.unease>earlier&&s.unease<1);
for(let i=0;i<60;i++)openingMoodStep(s,1/60,{stage:5,truck:true});assert(s.truckDust>.8);for(let i=0;i<180;i++)openingMoodStep(s,1/60,{stage:5,truck:false});assert(s.truckDust<.05);
assert.equal(new Set(STRANDED_NOTES.map(x=>x.id)).size,3);
console.log('PASS authored optional clues, gradual atmosphere ramp and fading truck dust');
