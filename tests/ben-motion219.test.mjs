import assert from 'node:assert/strict';
import {createBenGait208,stepBenGait208} from '../ben-gait208.js';
import {createBenBraceDirector,stepBenBraceDirector} from '../ben-locomotion193.js';
const run={speed:11.625,localZ:11.625,running:true,scale:1.075};
const s=createBenGait208(),samples=[];let q;
for(let i=0;i<480;i++)q=stepBenGait208(s,1/120,run);
const start=s.phase;let cycles=0,last=start,suspension=0;
for(let i=0;i<360;i++){
 q=stepBenGait208(s,1/120,run);
 if(q.phase<last)cycles++;
 last=q.phase;if(q.feet.every(f=>!f.contact))suspension++;
 samples.push(q);
 assert(q.feet.every(f=>Math.hypot(f.x,f.z)<.46));
}
const hz=(cycles+last-start)/3;
assert(hz>2.5&&hz<3.15,hz);
assert(suspension>120);
for(let i=1;i<samples.length;i++)assert(Math.abs(samples[i].feet[0].arm-samples[i-1].feet[0].arm)<.22);
const brace=createBenBraceDirector();const poses=[];
for(let variant=0;variant<2;variant++){
 for(let i=0;i<90;i++)q=stepBenBraceDirector(brace,1/60,{held:true,time:i/60});
 assert.equal(q.phase,'stone brace');poses.push(q.shoulders);
 for(let i=0;i<100;i++)q=stepBenBraceDirector(brace,1/60,{held:false,time:i/60});
 assert.equal(q.phase,'idle');assert.equal(q.weight,0);
}
assert.notDeepEqual(poses[0],poses[1]);
console.log('PASS Ben 219 visual sprint cadence '+hz.toFixed(2)+' cycles/s, suspension, arm continuity, two cosmetic brace variants and complete release.');
