import assert from 'node:assert/strict';
import {HORROR_TRIALS258,createHorrorFlow258,beginHorrorTrial258,chooseHorrorTrial258,stepHorrorFlow258,resetHorrorGrace258,horrorFlowState258,createOptionalHorrorClues258,stepOptionalHorrorClue258} from '../horror-play258.js';
const s=createHorrorFlow258();
for(const [key,spec] of Object.entries(HORROR_TRIALS258)){assert(beginHorrorTrial258(s,key));assert(!beginHorrorTrial258(s,key));const wrong=(spec.sequence[0]+1)%spec.choices.length;assert.equal(chooseHorrorTrial258(s,wrong).correct,false);assert.equal(s.trial.step,0);for(const option of spec.sequence){const q=chooseHorrorTrial258(s,option);assert(q.correct);}assert(s.completed.includes(key));assert(!s.trial);assert(!beginHorrorTrial258(s,key));}
assert.equal(s.accepted,7);assert.equal(s.completed.length,3);
for(let i=0;i<100;i++)stepHorrorFlow258(s,.05,{chase:true,visible:0,pressure:1});assert.equal(s.damagePressure,0);
for(let i=0;i<65;i++)stepHorrorFlow258(s,.05,{chase:true,visible:1,pressure:.9});assert.equal(s.damagePressure,0);
for(let i=0;i<30;i++)stepHorrorFlow258(s,.05,{chase:true,visible:1,pressure:.9});assert(s.damagePressure>0&&s.damagePressure<.4);
stepHorrorFlow258(s,.05,{chase:true,visible:0,pressure:1});assert.equal(s.damagePressure,0);
resetHorrorGrace258(s,9);for(let i=0;i<110;i++)stepHorrorFlow258(s,.05,{chase:true,visible:1,pressure:1});assert.equal(s.damagePressure,0);
stepHorrorFlow258(s,.05,{chase:true,visible:1,pressure:1,paused:true});assert.equal(s.damagePressure,0);assert(horrorFlowState258(s).grace>0);
console.log('PASS three non-punitive activities, 7 distinct inputs, no invisible pressure, reduced sustained attrition and generous grace');

const opt=createOptionalHorrorClues258({hotel:{x:14.8,z:7},garage:{x:15,z:42},cafe:{x:14,z:-7}},()=>true);assert.equal(opt.length,3);for(let i=0;i<15;i++)stepOptionalHorrorClue258(s,opt,.05,{x:opt[0].x,z:opt[0].z,speed:0});assert.equal(s.optional.length,1);for(let i=0;i<20;i++)stepOptionalHorrorClue258(s,opt,.05,{x:opt[0].x,z:opt[0].z,speed:0});assert.equal(s.optional.length,1);console.log('PASS optional observations are bounded, repeat-safe and not required for progression');
