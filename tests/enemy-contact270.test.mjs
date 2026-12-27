import assert from 'node:assert/strict';
import {enemyAttackCatalog270} from '../enemy-attack-library270.js';
import {attackRegions270,containsAttack270,createAttackTell270} from '../enemy-contact270.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const clips=enemyAttackCatalog270(true,0);
assert.equal(new Set(clips.filter(q=>q.variation===0).map(q=>JSON.stringify(attackRegions270(q)))).size,15);
for(const c of clips){for(let n=0;n<24;n++){const a=n*Math.PI/12;assert(!containsAttack270(c,0,Math.sin(a)*(c.range+.1),Math.cos(a)*(c.range+.1)));}}
const front=clips.find(c=>c.family===0&&c.variation===0),ring=clips.find(c=>c.family===14&&c.variation===0);
assert(containsAttack270(front,0,0,1));assert(!containsAttack270(front,0,1,0));assert(!containsAttack270(ring,0,0,.95));assert(containsAttack270(ring,0,0,1.6));assert(containsAttack270(ring,0,-1.6,0));
const actor=new T.Group();actor.rotation.y=.7;actor.scale.set(1.4,1.6,1.2);
const tell=createAttackTell270(T,actor);for(const c of clips){tell.update(c,.2,.75,true);assert(tell.group.visible);assert(tell.group.children.every(q=>Array.from(q.geometry.attributes.position.array).every(Number.isFinite)));}tell.hide();assert(!tell.group.visible);
console.log('PASS 15 distinct telegraphed contact regions, range, dodge direction and finite geometry.');
