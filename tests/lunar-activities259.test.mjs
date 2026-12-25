import assert from 'node:assert/strict';
import {LUNAR_ACTIVITIES259,lunarActivity259,moveLunarChoice259,confirmLunarActivity259,visualLunarActivity259} from '../lunar-activities259.js';
for(const [id,d] of Object.entries(LUNAR_ACTIVITIES259)){
 const s=lunarActivity259(id);
 for(let i=0;i<3;i++){
  if(d.kind==='match'){assert.equal(confirmLunarActivity259(s,(d.targets[i]+1)%6).ok,false);assert.equal(s.step,i);assert(confirmLunarActivity259(s,d.targets[i]).ok);}
  else{const n=d.kind==='align'?8:4;while(s.turns[i]===d.targets[i])moveLunarChoice259(s,1);assert(!confirmLunarActivity259(s).ok);while(s.turns[i]!==d.targets[i])moveLunarChoice259(s,1);assert(confirmLunarActivity259(s).ok);}
 }
 assert(s.done);assert.equal(s.step,3);assert(visualLunarActivity259(s).done);
}
console.log('PASS three separate archive activities with nine intentional choices, retry and finite dial state');
