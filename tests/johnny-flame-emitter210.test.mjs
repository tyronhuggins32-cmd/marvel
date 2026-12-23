import assert from 'node:assert/strict';
import {createFlameEmitterSchedule} from '../johnny-flame-emitter210.js';
const emission=createFlameEmitterSchedule(11,19);
assert.equal(emission.metrics().count,11);
assert(emission.metrics().uniqueAnchors>=8,'begin with distributed emission sites');
const sampled=new Set(),opacity=new Set(),initial=emission.metrics().anchors.join(',');
for(let i=0;i<900;i++){
 emission.update(1/60,{active:true,flight:i>300,speed:i>300?32:0,ignition:i<180?1:0});
 const m=emission.metrics();m.anchors.forEach(x=>sampled.add(x));m.opacity.forEach(x=>opacity.add(x));
 assert(m.anchors.every(x=>x>=0&&x<19));
 assert(m.opacity.every(x=>x>=0&&x<=1));
}
assert.equal(sampled.size,19,'flames eventually visit the full figure');
assert.notEqual(emission.metrics().anchors.join(','),initial,'emissions migrate');
assert(emission.metrics().changes>35,'flames are visibly reissued');
assert(opacity.size>40,'individual tongues fade, grow and extinguish');
const past=emission.metrics().changes;
emission.update(.01,{active:false});
assert.equal(emission.metrics().changes,past,'no spurious rerolls on short step');
assert(emission.metrics().opacity.every(v=>v===0),'inactive flames have no opacity');
assert.throws(()=>createFlameEmitterSchedule(0,19),/valid/);
assert.throws(()=>createFlameEmitterSchedule(2,1),/valid/);
const mobile=createFlameEmitterSchedule(7,19);
assert.equal(mobile.metrics().count,7);
console.log('PASS migrating fire anchors, full-body coverage, flicker, fade, mobile and state safety');
