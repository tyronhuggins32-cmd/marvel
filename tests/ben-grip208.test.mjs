import assert from 'node:assert/strict';
import {benGrip208} from '../ben-grip208.js';
assert.equal(benGrip208({car:true},true).name,'broad two-handed support');
assert.notEqual(benGrip208({m:{geometry:{type:'CylinderGeometry'}}},true).curl,benGrip208({m:{geometry:{type:'BoxGeometry'}}},true).curl);
assert.equal(benGrip208(null,false).name,'relaxed');
console.log('PASS distinct visual carry finger shape presets; no prop physics');
