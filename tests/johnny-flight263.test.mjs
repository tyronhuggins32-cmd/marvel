import assert from 'node:assert/strict';
import {FLIGHT_PHRASES263,samplePhrase263,stuntSpin263,createTraversal263,tickTraversal263,traversalAcceleration263,flightCamera263} from '../johnny-flight263.js';
import {AERIAL_CLIPS,createAerialDirector,advanceAerialDirector,requestFlightTrick263,transitionFlightPose263} from '../johnny-aerial-director.js';
import {createFlightPresentation,advanceFlight} from '../cinematic-motion.js';
assert.equal(AERIAL_CLIPS.length,80);assert.equal(FLIGHT_PHRASES263.length,44);assert.equal(new Set(AERIAL_CLIPS.map(p=>p.name)).size,80);
const flat=p=>[...p.hip,...p.knee,...p.shoulder,...p.elbow,...p.spread,...p.ankle,p.bodyPitch,p.chestPitch,p.headPitch];
const traces=new Set();
for(const c of FLIGHT_PHRASES263){
 const samples=Array.from({length:31},(_,i)=>flat(samplePhrase263(c,c.period*i/30)));
 assert(samples.flat().every(Number.isFinite));assert(samples.some(a=>a.some((v,i)=>Math.abs(v-samples[0][i])>.15)),c.name+' needs meaningful movement');
 traces.add(JSON.stringify(samples));
}
assert.equal(traces.size,44);
const d=createAerialDirector(()=>0),base=createFlightPresentation();
let output;const step=(ctx={})=>{const b=advanceFlight(base,1/60,{flying:true,altitude:20,speed:20,grounded:false,...ctx});return advanceAerialDirector(d,1/60,1/60,b,{flying:true,speed:20,...ctx});};
for(const [x,z] of [[-1,0],[-1,0],[1,0],[1,0],[0,-1],[0,1],[0,0]]){
 assert(requestFlightTrick263(d,x,z));let spin=0;
 for(let i=0;i<100;i++){output=step();spin=Math.max(spin,Math.abs(output.stuntPitch||0),Math.abs(output.stuntRoll||0));if(i===2)assert.equal(AERIAL_CLIPS[output.clipIndex].family,'trick');}
 assert.equal(d.stunt,null);
 if(x||z)assert(spin>5.8);
}
const land=new Set(),launch=new Set();for(let i=0;i<4;i++){land.add(transitionFlightPose263('landing',i,.35).label);launch.add(transitionFlightPose263('launch',i,.35).label);}assert.equal(land.size,4);assert.equal(launch.size,4);
const s=createTraversal263(),t=opts=>tickTraversal263(s,1/60,{active:true,altitude:30,vertical:-25,...opts});
t({descend:true});for(let i=0;i<4;i++)t({descend:false});t({descend:true});assert(s.dive);for(let i=0;i<50;i++)t({descend:true});assert(s.carry>10);const prev=s.carry;t({descend:false});assert(!s.dive&&s.carry<prev&&s.carry>10);t({brake:true});assert(s.brake);assert(traversalAcceleration263(30,0,0,2,true)>traversalAcceleration263(30,0,0,2,false));t({descend:true,altitude:2});assert(!s.dive);
for(let i=0;i<90;i++)flightCamera263(s,1/60,{active:true,bank:1.1,speed:70});assert(s.roll>.50&&s.roll<=.61);
for(let i=0;i<90;i++)flightCamera263(s,1/60,{active:true,bank:1.1,speed:70,reduced:true});assert(s.roll<.001);
console.log('PASS 80 clips, 44 authored motion phrases, 7 contextual tricks, 4 launch/4 landing choices, double-tap dive, momentum carry, brake and camera comfort.');
const {createSkyFlow263,stepSkyFlow263}=await import('../johnny-flight263.js');
const flow=createSkyFlow263(),score=opts=>stepSkyFlow263(flow,1/60,{active:true,speed:22,...opts});
score({stunt:true});score({stunt:false});assert.equal(flow.score,120);
score({dive:true});score({dive:false});assert(flow.score>200&&flow.chain===2);
score({blocked:true});assert.equal(flow.chain,0);const old=flow.score;score({stunt:false});assert.equal(flow.score,old);
score({stunt:true});score({stunt:false,brake:true});assert.equal(flow.score,old);
console.log('PASS optional sky flow scoring and no reward for interrupted maneuvers.');
