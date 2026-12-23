import assert from 'node:assert/strict';
import {createCinemaDirector,stepCinemaDirector} from '../cinematic-presentation.js';
const d=createCinemaDirector();
for(let i=0;i<160;i++)stepCinemaDirector(d,.02,{speed:0,grounded:true});
let peak=0;
for(let i=0;i<=100;i++){const p=stepCinemaDirector(d,.023,{transform:i/100,active:true});assert(Object.values(p).every(Number.isFinite));peak=Math.max(peak,p.shot);assert(p.lead<=.035);assert(p.frame<=1);}
assert(peak>.9);for(let i=0;i<75;i++)stepCinemaDirector(d,.02,{active:true});assert(d.shot<.001);
const m=stepCinemaDirector(d,.035,{active:true,transform:.5,reduced:true});assert.equal(m.shot,0);assert.equal(m.frame,0);assert.equal(m.journey,0);
const a=stepCinemaDirector(d,.035,{active:true,transform:.5,aiming:true});assert.equal(a.shot,0);assert.equal(a.lead,0);assert.equal(a.lens,0);
console.log('PASS smooth portrait entry, exit, camera-only composition, and accessibility override.');
