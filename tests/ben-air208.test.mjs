import assert from 'node:assert/strict';
import {BEN_ORDINARY_AIR_CLIPS,BEN_LANDING_STYLES,sampleBenOrdinaryAir208,sampleBenLanding208,createBenAir208,stepBenAir208,benAir208Metrics} from '../ben-air208.js';

const flatten=p=>[p.lean,p.head,p.drop,p.depth,p.toe,...p.shoulder,...p.elbow,...p.spread,...p.offset];
const maxDiff=(a,b)=>Math.max(...flatten(a).map((v,i)=>Math.abs(v-flatten(b)[i])));
const copy=p=>structuredClone(p);
function checkPose(p){
 assert(flatten(p).every(Number.isFinite),'finite visual pose');
 assert(p.depth>=.50&&p.depth<=.74,'reachable airborne depth');
 assert(p.shoulder.every(a=>a>=-1.68&&a<=.33),'safe shoulder range');
 assert(p.elbow.every(a=>a<=0&&a>=-1.0),'safe elbow range');
 assert(p.spread.every(a=>a>=0&&a<=.29),'bounded shoulder spread');
 assert(p.offset.every(a=>Math.abs(a)<=.28),'reachable fore/aft offset');
 assert(p.drop>=0&&p.drop<=.25,'bounded render-only pelvis crouch');
}
assert.equal(Object.keys(BEN_ORDINARY_AIR_CLIPS).length,7);
assert.equal(BEN_LANDING_STYLES.length,5);
const signatures=new Set();
for(const name of Object.keys(BEN_ORDINARY_AIR_CLIPS)){
 let signature=[];let prev=sampleBenOrdinaryAir208(name,0);
 for(let n=0;n<=400;n++){
  const p=sampleBenOrdinaryAir208(name,n/400);checkPose(p);
  assert(maxDiff(p,prev)<.07,'continuous spline between keyed poses');
  if(n%80===0)signature.push(...flatten(p).map(v=>v.toFixed(4)));
  prev=p;
 }
 signatures.add(signature.join(','));
}
assert.equal(signatures.size,7,'each ordinary air style has independently authored keys');
for(const name of BEN_LANDING_STYLES){
 let peak=0;
 for(let n=0;n<=100;n++){
  const p=sampleBenLanding208(name,n/100);checkPose(p);peak=Math.max(peak,p.drop);
 }
 assert(peak>.05);
 const recovery=sampleBenLanding208(name,1);assert.equal(recovery.drop,0);
}
function simulate({charge=0,speed=0,launch=7.2,dt=1/120}={}){
 const state=createBenAir208(),phases=new Set();let prev=copy(state.pose),maxDelta=0;
 for(let i=0;i<Math.ceil(.9/dt);i++){
  const p=stepBenAir208(state,dt,{grounded:true,charging:charge>0,charge:charge*(i+1)/Math.ceil(.9/dt),vertical:0,horizontal:speed});phases.add(p.phase);
  checkPose(p);maxDelta=Math.max(maxDelta,maxDiff(p,prev));prev=copy(p);
 }
 const travelTime=2*launch/18.2;
 for(let i=0;i<Math.ceil(travelTime/dt);i++){
  const input={grounded:false,vertical:launch-18.2*i*dt,launchSpeed:launch,horizontal:speed};const snapshot={...input};
  const p=stepBenAir208(state,dt,input);
  assert.deepEqual(input,snapshot,'no input or movement mutation');
  phases.add(p.phase);checkPose(p);maxDelta=Math.max(maxDelta,maxDiff(p,prev));prev=copy(p);
 }
 const variant=state.variant;
 const landed=stepBenAir208(state,dt,{grounded:true,vertical:0,horizontal:speed,landingSpeed:launch});const land=landed.impactKind;
 phases.add(landed.phase);
 let peakDrop=0;
 for(let i=0;i<Math.ceil(2/dt);i++){
  const p=stepBenAir208(state,dt,{grounded:true,horizontal:0});phases.add(p.phase);checkPose(p);
  peakDrop=Math.max(peakDrop,p.drop);maxDelta=Math.max(maxDelta,maxDiff(p,prev));prev=copy(p);
 }
 assert.equal(state.pose.phase,'ground');assert(state.pose.weight<.001);
 assert(maxDelta<.33,'no abrupt pose changes at ordinary jump transitions');
 assert(phases.has('takeoff')&&phases.has('ascent')&&phases.has('apex')&&phases.has('descent')&&phases.has('landing')&&phases.has('recovery'));
 return {variant,land,peakDrop,phases:[...phases]};
}
let actual=simulate();assert.equal(actual.variant,'standing');
assert.equal(simulate({speed:2}).variant,'forward');
assert.equal(simulate({speed:5.5}).variant,'running');
assert.equal(simulate({charge:.25,launch:11}).variant,'short-charge');
assert.equal(simulate({charge:.55,launch:16}).variant,'medium-charge');
assert.equal(simulate({charge:.95,launch:23}).variant,'maximum-charge');assert.equal(simulate({charge:.95,launch:23}).land,'heavy');
assert.equal(simulate({launch:4}).land,'low');
assert.equal(simulate({launch:8}).land,'medium');
assert.equal(simulate({launch:14}).land,'heavy');
assert.equal(simulate({launch:9,speed:3}).land,'moving');
assert.equal(simulate({launch:26}).land,'emergency');
const falling=createBenAir208();for(let i=0;i<15;i++)stepBenAir208(falling,.03,{grounded:false,vertical:-3-i*.6});assert.equal(falling.variant,'ledge-fall');assert.equal(stepBenAir208(falling,.03,{grounded:true,vertical:0,landingSpeed:12}).impactKind,'emergency');
const s=createBenAir208();
let x=0;
for(let i=0;i<=120;i++){
 const p=stepBenAir208(s,1/60,{grounded:true,charging:true,charge:i/120});
 assert(p.drop+1e-7>=x);x=p.drop;
}
assert(x>.19,'holding jump progressively lowers render pelvis');
assert.equal(benAir208Metrics(s).phase,'charge');
const bypass=stepBenAir208(s,.02,{active:false,grounded:false,vertical:-18});
assert(!bypass.active);assert.equal(bypass.drop,0);assert.equal(bypass.weight,0);
console.log('PASS seven ordinary jumping trajectories, five distinct landing styles, charge ramp, continuous physics-velocity presentation and cleared inactive state');
// Existing fictional action visual phases follow read-only state and settle.
import {sampleBenGroundArt224} from '../ben-air208.js';
const display=createBenAir208(),phases=new Set();
let last=copy(display.pose);
for(let n=0;n<34;n++){
 const input={grounded:false,pound:true,vertical:-10,horizontal:0};
 const p=stepBenAir208(display,1/60,input);assert(p.phase==='comic descent');assert(flatten(p).every(Number.isFinite));assert(p.spread.every(x=>x>=0&&x<=.32));assert(p.depth>=.50&&p.depth<=.74);
 assert(maxDiff(p,last)<.46);last=copy(p);phases.add(p.phase);
}
for(let n=0;n<90;n++){
 const input={grounded:true,pound:false,poundRecovery:Math.max(0,1.15-n/60),vertical:0,horizontal:0};
 const p=stepBenAir208(display,1/60,input);phases.add(p.phase);assert(maxDiff(p,last)<.46);last=copy(p);
}
assert(phases.has('comic landing')&&phases.has('comic recovery'));assert(display.pose.weight<.005);
assert.notDeepEqual(sampleBenGroundArt224(0),sampleBenGroundArt224(.75));
console.log('PASS fictional action read-only display descent, settle, recovery');

import {applyBenAirArt255} from '../ben-air208.js';
const bone=()=>({rotation:{x:0,y:0,z:0}});
const rig={abdomen:bone(),chest:bone(),clavicles:[bone(),bone()],wrists:[bone(),bone()]};
const loaded=createBenAir208();for(let i=0;i<70;i++)stepBenAir208(loaded,1/60,{grounded:true,charging:true,charge:1});
assert(loaded.pose.secondary.chest<0&&loaded.pose.secondary.clavicle>0);
applyBenAirArt255(rig,loaded.pose);
assert(rig.chest.rotation.x<0&&rig.clavicles[0].rotation.x<0);
assert(Math.abs(rig.chest.rotation.x)<.10&&Math.abs(rig.clavicles[0].rotation.z)<.03);
const a=sampleBenOrdinaryAir208('maximum-charge',.14),b=sampleBenOrdinaryAir208('maximum-charge',.49);
assert(a.shoulder[0]<-1.6&&a.depth>.71&&b.depth<.54,'charged leap distinct stretch and tuck');
console.log('PASS connected secondary joints and distinct heroically extended takeoff/tucked apex');
