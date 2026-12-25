import assert from 'node:assert/strict';
import {ANNUAL17_PAGE_MAP,ARCHIVE_CARDS} from '../annual17-page-scenes.js';
import {dreadState} from '../sharon-dread.js';
assert.equal(ANNUAL17_PAGE_MAP.length,38);
assert.deepEqual(ANNUAL17_PAGE_MAP.map(p=>p.page),Array.from({length:38},(_,i)=>i+1));
assert.ok(ANNUAL17_PAGE_MAP.every(p=>p.description.length>12));
assert.equal(ARCHIVE_CARDS.length,3);
for(const q of ARCHIVE_CARDS){assert.equal(q.choices.length,3);assert.ok(q.choices[q.correct]);}
assert.equal(dreadState({mood:'day'}).pressure,0);
assert.equal(dreadState({mood:'dream'}).dream,true);
assert.equal(dreadState({mood:'pursuit',nearest:2}).pressure,0); // nonphysical afterimages are visual only
assert.equal(dreadState({mood:'pursuit',nearest:2,grace:3}).pressure,0);
assert.equal(dreadState({mood:'pursuit',nearest:2,talking:true}).pressure,0);
assert.equal(dreadState({mood:'pursuit',nearest:30}).pressure,0);
assert.ok(dreadState({mood:'dream'}).veil>dreadState({mood:'night'}).veil);
console.log('PASS all 38 page mappings, archive evidence, and nonphysical apparition presentation rules.');
