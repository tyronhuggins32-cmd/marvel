import assert from 'node:assert/strict';
import {createFlightPresentation,advanceFlight,flightSilhouettes,flightLabels,contextualClips,createContextPresentation,startContext,stepContext} from '../cinematic-motion.js';
const same=p=>[...p.hip,...p.knee,...p.shoulder,...p.elbow,...p.spread,...p.ankle,p.chestPitch,p.chestTwist,p.chestRoll,p.headPitch,p.headYaw,p.headRoll,p.bodyPitch,p.bodyRoll];
const s=createFlightPresentation(),seen=new Set();let prev=null;
function phase(params,n=110){let q;for(let i=0;i<n;i++){q=advanceFlight(s,1/60,params);let v=same(q);assert(v.every(Number.isFinite));if(prev)assert(v.every((x,j)=>Math.abs(x-prev[j])<.45),'continuous pose; no limb teleport');prev=v;seen.add(q.mode);}return q;}
assert.equal(phase({flying:true,speed:0,vertical:6,altitude:0,grounded:false},12).mode,'launch');
assert.equal(phase({flying:true,speed:0,vertical:5,altitude:12,grounded:false}).mode,'ascend');
assert.equal(phase({flying:true,speed:0,vertical:0,altitude:12,grounded:false}).mode,'hover');
assert.equal(phase({flying:true,speed:11,pitch:.5,altitude:12,grounded:false}).mode,'cruise');
assert.equal(phase({flying:true,speed:32,pitch:1.1,altitude:12,grounded:false}).mode,'swift');
assert.equal(phase({flying:true,speed:60,pitch:1.2,nova:true,altitude:12,grounded:false}).mode,'nova');
assert.equal(phase({flying:true,speed:12,bank:-.6,pitch:.8,altitude:12,grounded:false}).mode,'bankLeft');
assert.equal(phase({flying:true,speed:12,bank:.6,pitch:.8,altitude:12,grounded:false}).mode,'bankRight');
const brake=phase({flying:true,speed:6,bank:0,pitch:0,altitude:12,grounded:false},4);assert(seen.has('brake')||brake.mode==='brake');
assert.equal(phase({flying:true,speed:15,vertical:-6,pitch:1.1,altitude:12,grounded:false}).mode,'dive');
assert.equal(phase({flying:true,speed:0,vertical:-4,altitude:6,grounded:false}).mode,'descent');
phase({flying:false,speed:0,altitude:2,grounded:false},5);assert.equal(phase({flying:false,speed:0,altitude:0,grounded:true},10).mode,'settle');
assert(Object.keys(flightSilhouettes).every(k=>seen.has(k)),JSON.stringify([...seen]));
for(const key of Object.keys(flightSilhouettes))assert(flightLabels[key]);assert.equal(new Set(Object.values(flightSilhouettes).map(p=>JSON.stringify(p))).size,12);
for(const name of Object.keys(contextualClips)){const state=createContextPresentation();startContext(state,name);let peak=0,prev=null;for(let i=0;i<380;i++){const p=stepContext(state,1/60),vals=[p.lean,p.nod,p.left,p.right,p.elbow,p.look,p.dip];assert(vals.every(Number.isFinite));if(prev)assert(vals.every((v,j)=>Math.abs(v-prev[j])<.35));peak=Math.max(peak,...vals.map(Math.abs));prev=vals;}assert(peak>.08);assert.equal(state.name,'');assert(state.values.every(v=>Math.abs(v)<.002));}
const s2=createContextPresentation();startContext(s2,'telephone');for(let i=0;i<35;i++)stepContext(s2,1/60);for(let i=0;i<40;i++)stepContext(s2,1/60,false);assert.equal(s2.name,'');assert(s2.values.every(x=>Math.abs(x)<.002));
console.log('12 distinct flight silhouettes, smooth per-joint transitions, landing after delayed support, five contextual gesture clips and cancellation PASS');
