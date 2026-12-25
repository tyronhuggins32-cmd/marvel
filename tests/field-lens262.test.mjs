import assert from 'node:assert/strict';
import {fieldAim262,FIELD_DETAILS262} from '../field-lens262.js';
import {STRANDED_SURVEYS224,advanceSurvey224,createStrandedSurvey224} from '../stranded-expedition224.js';
for(const [stage,clues] of Object.entries(STRANDED_SURVEYS224))for(const q of clues){
 const p=FIELD_DETAILS262[q.id],yaw=Math.atan2(q.x-p[0],q.z-p[2]),pitch=Math.min(1.23,Math.max(-.15,Math.atan2(1.59-p[1],Math.hypot(p[0]-q.x,p[2]-q.z))));
 assert.equal(fieldAim262(q,q.x,1.59,q.z,yaw,pitch).focused,true,q.id);
 assert.equal(fieldAim262(q,q.x,1.59,q.z,yaw+Math.PI,0).focused,false,q.id);
 const s=createStrandedSurvey224();for(let i=0;i<20;i++)advanceSurvey224(s,+stage,q.x,q.z,.1,{focused:false});
 assert.equal(s.found.size,0);
 for(let i=0;i<8;i++)advanceSurvey224(s,+stage,q.x,q.z,.1,{focused:true});
 assert(s.found.has(q.id));
}
console.log('PASS focused gaze distinguishes all six visible field clues, prevents unfocused credit.');
