import assert from 'node:assert/strict';
import {FLIGHT_GATES,findDeliveryYard,createHeroChallenge,stepHeroFlight,deliverChallengeCrate,markDeliveryPickup,stepDeliveryClock} from '../hero-challenges.js';
assert.equal(FLIGHT_GATES.length,8);assert.ok(FLIGHT_GATES.every(q=>q.y>=12&&q.y<=27&&Math.abs(q.x)<68&&Math.abs(q.z)<68));
const f=createHeroChallenge('torch');assert.equal(stepHeroFlight(f,FLIGHT_GATES[0],.02,{flying:false}),false);for(const gate of f.nodes)assert.equal(stepHeroFlight(f,gate,.1,{flying:true}),true);assert.equal(f.complete,true);assert.equal(f.index,8);assert.ok(f.elapsed>0);
const yard=findDeliveryYard([{x:-51,z:51,w:5,d:5,h:3}]);assert.deepEqual(yard,[51,51]);const d=createHeroChallenge('thing',yard);markDeliveryPickup(d);stepDeliveryClock(d,.2,true);assert.equal(deliverChallengeCrate(d,0,{x:0,z:0}),false);for(const station of d.nodes)assert.equal(deliverChallengeCrate(d,station.index,station.pad),true);assert.equal(d.complete,true);assert.equal(d.delivered,3);assert.equal(deliverChallengeCrate(d,0,d.nodes[0].pad),false);
console.log('PASS eight flight gates, safe yard selection, three objective-bound deliveries and timer.');
