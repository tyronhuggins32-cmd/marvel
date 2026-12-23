import assert from 'node:assert/strict';
import {findReedLabSite,createReedResearch,stepReedResearch,researchTune,researchLineClear,researchState,reedLabLayout} from '../reed-field-lab.js';
const site=findReedLabSite([],[[37,36]]);
assert(site);assert(!findReedLabSite([{x:37,z:36,w:20,d:20,h:8}],[[37,36]]));
const lab=createReedResearch(site);
function ticks(p,n,params){for(let i=0;i<n;i++)stepReedResearch(lab,p,1/60,params);}
const q0=lab.nodes[0],far={x:q0.pad.x+9,y:0,z:q0.pad.z},near={...q0.pad,y:0};
ticks(far,180,{hold:true});assert.equal(lab.scan,0);assert.equal(lab.extension,0);
ticks(near,180,{hold:true,selected:false});assert.equal(lab.scan,0);
ticks(near,180,{hold:true,clear:false});assert.equal(lab.scan,0);
ticks(near,180,{hold:true,speed:4});assert.equal(lab.scan,0);
ticks(near,180,{hold:false});assert.equal(lab.scan,0);
for(const node of lab.nodes){
 const p={...node.pad,y:0};
 ticks(p,180,{hold:true});assert.equal(lab.stage,'tune');assert.equal(lab.step,0);assert(lab.extension>.95);
 // Even a matching wavelength cannot auto-complete if the probe isn't released.
 researchTune(lab,node.signature[0]===lab.channel?0:1);ticks(p,180,{hold:true});assert.equal(lab.step,0);
 ticks(p,30,{hold:false});
 // Wrong symbol counts a mismatch, but does not advance.
 while(lab.channel===node.signature[0])researchTune(lab,1);
 ticks(p,180,{hold:true});assert.equal(lab.step,0);assert(lab.errors>0);
 for(const [i,k] of node.signature.entries()){
  ticks(p,18,{hold:false});while(lab.channel!==k)researchTune(lab,1);
  ticks(p,180,{hold:true});
  assert.equal(i<node.signature.length-1?lab.step:lab.index,i<node.signature.length-1?i+1:node.index+1);
  ticks(p,18,{hold:false});
 }
 assert(node.done);
}
assert(lab.complete);assert.equal(lab.errors,3);assert(lab.elapsed>0);
ticks(near,180,{hold:false});assert(lab.extension<.01);
assert(researchLineClear(near,q0.terminal,[]));assert(!researchLineClear(near,q0.terminal,[{x:(near.x+q0.terminal.x)/2,z:near.z,w:.5,d:.6,h:3}]));
assert(reedLabLayout({x:0,z:20,angle:Math.PI/2}).every(n=>n.pad.z<n.terminal.z));
assert(researchState(lab).nodes.every(n=>n.done));
console.log('PASS: three distinct scientific signatures, input-driven probe and continuous spring, range/clearance gates, mismatch recovery and completion.');
