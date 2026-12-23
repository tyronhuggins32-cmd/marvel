import assert from 'node:assert/strict';
import {createRecorder214,rotateRecorder214,checkRecorder214,SIGNAL_PATTERNS,MAP_ROUTES,RECOVERED_STAMP} from '../baxter-interaction214.js';
assert.equal(new Set(SIGNAL_PATTERNS.map(x=>x.join())).size,4);assert.equal(MAP_ROUTES.filter(r=>r.stamp===RECOVERED_STAMP).length,1);
const s=createRecorder214();assert.equal(checkRecorder214(s),false);for(let i=0;i<3;i++)while(s.channels[i]!==s.target[i])rotateRecorder214(s,i,1);assert(checkRecorder214(s));assert.equal(s.attempts,2);const prev=s.channels[0];rotateRecorder214(s,0,1);assert.equal(s.channels[0],prev);console.log('Recorder matching and fictional route selection verified.');
