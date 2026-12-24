import assert from 'node:assert/strict';
import {createHorrorPlans226,dreamArtState226,createHorrorArt226} from '../horror-story226.js';
import {KINGSCROSSING_LAYOUT} from '../kings-crossing.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const plans=createHorrorPlans226(KINGSCROSSING_LAYOUT,()=>true),points=Object.values(plans).flat();
assert.equal(points.length,11);assert.equal(new Set(points.map(p=>p.id)).size,11);
assert.equal(points.filter(p=>p.mode==='interact').length,4);
for(const mood of ['day','night','dream','call','pursuit'])for(let i=0;i<400;i++){
 const q=dreamArtState226(mood,i/20,9,i/20);assert.ok(Object.values(q).every(v=>typeof v==='boolean'||Number.isFinite(v)));assert.ok(q.telephoneDrop>=0&&q.telephoneDrop<=1);assert.ok(q.dreamAlpha>=0&&q.dreamAlpha<=1);
}
const group=new T.Group(),art=createHorrorArt226(T,group,KINGSCROSSING_LAYOUT,{mobile:true});
assert.equal(art.root.parent,group);art.update(.05,'dream',5,0);assert.equal(art.metrics().dream,true);assert.equal(art.metrics().reflection,true);
art.update(.05,'day',6,0);assert.equal(art.metrics().dream,false);
art.update(.05,'call',14,5);assert.equal(art.metrics().growth,true);assert.ok(Math.abs(art.metrics().receiverY-1)<.001);
console.log('PASS 11 world interaction definitions, bounded dream presentation, independent handset and botanical reveal.');
