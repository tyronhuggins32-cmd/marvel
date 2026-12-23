import assert from 'node:assert/strict';
import {FLIGHT_GATES,findDeliveryYard,createHeroChallenge,stepHeroFlight,deliverChallengeCrate,markDeliveryPickup,stepDeliveryClock,nearestDeliveryLoad,deliveryPlacement,deliveryRank,challengeLabel} from '../hero-challenges.js';
assert.equal(FLIGHT_GATES.length,8);assert.ok(FLIGHT_GATES.every(q=>q.y>=12&&q.y<=27&&Math.abs(q.x)<68&&Math.abs(q.z)<68));
const f=createHeroChallenge('torch');assert.equal(stepHeroFlight(f,FLIGHT_GATES[0],.02,{flying:false}),false);for(const gate of f.nodes)assert.equal(stepHeroFlight(f,gate,.1,{flying:true}),true);assert.equal(f.complete,true);assert.equal(f.index,8);assert.ok(f.elapsed>0);
const yard=findDeliveryYard([{x:-51,z:51,w:5,d:5,h:3}]);assert.deepEqual(yard,[51,51]);
const d=createHeroChallenge('thing',yard);assert.equal(d.nodes.length,4);assert.equal(new Set(d.nodes.map(x=>x.art)).size,4);
assert.equal(new Set(d.nodes.map(x=>x.pad.z)).size,4);assert.ok(d.nodes.every(a=>a.pad.z!==a.crate.z));
assert.equal(nearestDeliveryLoad(d,d.nodes[3].crate).index,3);
markDeliveryPickup(d,3);assert.equal(d.nodes[3].picked,true);stepDeliveryClock(d,.2,true);assert.equal(d.elapsed,.2);
assert.equal(deliverChallengeCrate(d,0,{x:0,z:0}),false);
assert.match(deliveryPlacement(d,0,d.nodes[1].pad).hint,/Wrong bay/);
for(const i of [3,0,2,1]){const s=d.nodes[i];assert.equal(deliverChallengeCrate(d,s.index,s.pad),true);assert.equal(s.points,140);}
assert.equal(d.complete,true);assert.equal(d.delivered,4);assert.equal(d.score,560);assert.equal(d.perfect,4);assert.equal(deliveryRank(d),'GOLD');
assert.match(challengeLabel(d),/560 PTS/);assert.equal(deliverChallengeCrate(d,0,d.nodes[0].pad),false);
const loose=createHeroChallenge('thing',yard);const a=loose.nodes[0];assert.equal(deliverChallengeCrate(loose,0,{x:a.pad.x+.95,z:a.pad.z},2),true);assert.equal(loose.clean,0);assert.ok(loose.score>100&&loose.score<115);assert.equal(loose.complete,false);
for(let i=0;i<600;i++)stepDeliveryClock(loose,.2,true);assert.equal(loose.complete,false);assert.equal(loose.delivered,1,'No timer failure');
console.log('PASS eight flight gates, safe yard, four unique cargo forms, any-order dispatch, invalid bay feedback, accurate placement, score and no timer failure.');
