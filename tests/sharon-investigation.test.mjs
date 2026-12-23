import assert from 'node:assert/strict';
import {makeObservationState,recordObservation} from '../sharon-investigation.js';
const s=makeObservationState(['engine','leaf','front']);
assert.equal(s.complete,false);assert.equal(recordObservation(s,'missing'),false);assert.equal(recordObservation(s,'front'),true);assert.equal(recordObservation(s,'front'),false);assert.equal(s.found.size,1);
assert.equal(recordObservation(s,'leaf'),true);assert.equal(s.complete,false);assert.equal(recordObservation(s,'engine'),true);assert.equal(s.complete,true);assert.equal(recordObservation(s,'engine'),false);assert.deepEqual([...s.found],['front','leaf','engine']);
console.log('Three independent inspection clues, duplicate rejection and completion gate PASS');
