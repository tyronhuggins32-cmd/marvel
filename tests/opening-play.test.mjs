import assert from 'node:assert/strict';
import {createOpeningProgress, nextOpeningAction, advanceOpening, finishTruck, nearbyOpeningAction} from '../opening-play.js';
const s=createOpeningProgress();
assert.equal(advanceOpening(s,0,9),null);
for(const name of ['Inspect engine','Check road map','Flag down truck','Collect satchel','Climb farm fence','Examine strange plants','Inspect irrigation','Speak with farmer']){
 const q=nextOpeningAction(s);assert.equal(q.name,name);
 assert.equal(nearbyOpeningAction(s,q.x+30,q.z+30),false);
 assert.ok(advanceOpening(s,q.x,q.z));
 if(name==='Flag down truck'){assert.equal(nextOpeningAction(s),null);assert.equal(advanceOpening(s,q.x,q.z),null);assert.equal(finishTruck(s),true);assert.equal(finishTruck(s),false);}
}
assert.equal(s.complete,true);assert.equal(s.clues.length,8);assert.equal(nextOpeningAction(s),null);
console.log('Opening chapter: all eight playable steps, distance gates and truck sequence pass');
const {createShovePresentation,startShove,stepShove}=await import('../opening-play.js');
const p=createShovePresentation();assert.equal(startShove(p),true);assert.equal(startShove(p),false);
let contacts=0,max=0;for(let i=0;i<100;i++){const q=stepShove(p,1/60);contacts+=Number(q.contact);max=Math.max(max,q.weight);assert.ok(q.weight>=0&&q.weight<=1);}
assert.equal(contacts,1);assert.ok(max>.94);assert.equal(p.active,false);
startShove(p);assert.equal(stepShove(p,.01,false).active,false);
