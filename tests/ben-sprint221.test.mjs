import assert from 'node:assert/strict';
import {benRunSpeed} from '../ben-motion192.js';
import {createBenGait208,stepBenGait208} from '../ben-gait208.js';
const top=benRunSpeed(1);assert(Math.abs(top-13.36875)<1e-7);assert(Math.abs(top/11.625-1.15)<1e-8);
const s=createBenGait208(),input={speed:top,localZ:top,running:true,scale:1.075};
for(let i=0;i<360;i++)stepBenGait208(s,1/120,input);
let old=s.phase,start=old,cycles=0,air=0;
for(let i=0;i<360;i++){const p=stepBenGait208(s,1/120,input);if(p.phase<old)cycles++;old=p.phase;if(p.feet.every(f=>!f.contact))air++;assert(p.feet.every(f=>Math.hypot(f.x,f.z)<.49));}
const cadence=(cycles+old-start)/3;assert(cadence>1.85&&cadence<2.15);assert(air>120);
console.log('PASS +15% top speed',top.toFixed(3),'m/s; render cadence',cadence.toFixed(2),'cycles/s, bounded stride and suspension');
