import assert from 'node:assert/strict';
import {createFlightPresentation,advanceFlight} from '../cinematic-motion.js';
import {AERIAL_CLIPS,createAerialDirector,advanceAerialDirector,selectAerialPreview,createFireballPerformance,flashFireballPose,sampleFireballPerformance,FIREBALL_CLIP_COUNT,aerialStickResponse,aerialGameAcceleration} from '../johnny-aerial-director.js';
const flatten=p=>[...p.hip,...p.knee,...p.shoulder,...p.elbow,...p.spread,...p.ankle,p.bodyPitch,p.bodyRoll,p.chestPitch,p.chestTwist,p.headPitch,p.headYaw,p.hoverBob];
assert.equal(AERIAL_CLIPS.length,30);assert.equal(new Set(AERIAL_CLIPS.map(p=>p.name)).size,30);
const director=createAerialDirector(()=>.5),baseState=createFlightPresentation(),signatures=new Set();let prev;
for(let i=0;i<30;i++){selectAerialPreview(director,i);let out;
 for(let j=0;j<140;j++){const base=advanceFlight(baseState,1/60,{flying:true,speed:14,altitude:19,grounded:false});out=advanceAerialDirector(director,1/60,1/60,base,{flying:true,speed:14,bank:.10});const values=flatten(out);assert.ok(values.every(Number.isFinite));if(prev)assert.ok(values.every((v,k)=>Math.abs(v-prev[k])<.25),'smooth pose');prev=values;}
 assert.equal(out.clipIndex,i);assert.equal(out.label,AERIAL_CLIPS[i].name);signatures.add(flatten(out).map(v=>v.toFixed(2)).join(','));}
assert.equal(signatures.size,30,'distinct actual blended outputs');selectAerialPreview(director,null);
const timer=createAerialDirector(()=>.5),b=createFlightPresentation();let out;
for(let i=0;i<380;i++){const base=advanceFlight(b,.05,{flying:true,speed:0,altitude:12,grounded:false});out=advanceAerialDirector(timer,.05,.25,base,{flying:true,speed:0});}
assert.ok(timer.changes>=2,'timer rotated after 90 seconds');assert.ok(timer.nextAt>=60&&timer.nextAt<120);
const state=createFireballPerformance(),labels=new Set();for(let i=0;i<FIREBALL_CLIP_COUNT;i++){flashFireballPose(state);let p;for(let j=0;j<8;j++)p=sampleFireballPerformance(state,1/60,{active:true,aiming:false});labels.add(p.label);assert.ok(p.weight>0&&p.glow>0&&p.shoulder.every(Number.isFinite));for(let j=0;j<50;j++)sampleFireballPerformance(state,1/60,{});}assert.equal(labels.size,5);
assert.equal(aerialStickResponse(.05),0);assert.ok(aerialStickResponse(.2)<.2);assert.equal(aerialStickResponse(1),1);assert.ok(aerialGameAcceleration(22,0,0,1)>20);console.log('PASS 30 distinct continuous loops, 60–120-second shuffle, five fantasy cast poses, capped game control curves.');
