import assert from 'node:assert/strict';
import {createAdaptiveFrame275} from '../adaptive-frame275.js';
import {makeSceneryGrid275} from '../scenery-vfx260.js';
import {sphereLod275} from '../primitive-lod275.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const mode of ['performance','balanced','cinematic','ultra4k']){
 const a=createAdaptiveFrame275({mobile:true,mode});let t=0;a.step(t,true);
 // Stable 30 Hz browser cap with every frame actually drawn: do not
 // treat the 30 Hz callback cadence itself as a GPU problem.
 for(let i=0;i<300;i++){t+=33.33;a.step(t,true);a.submitted(t+6,6);}
 assert(a.policy().tier<3,mode);
 for(let i=0;i<100;i++){t+=33.33;a.step(t,true);if(i%4===0)a.submitted(t+45,45);else a.skipped();}
 assert.equal(a.policy().tier,3);assert(a.policy().maxRatio<1);assert(a.policy().fastLighting);
 for(let i=0;i<350;i++){t+=33.33;a.step(t,true);a.submitted(t+5,5);}
 assert(a.policy().tier<3,'automatic quality recovery '+mode);
 a.step(t+5000,false);assert(a.metrics().mode===mode);
}
const obstacles=[{x:-2,z:3,w:2,d:4,h:3},{x:9,z:-10,w:100,d:10,h:1},{x:20,z:20,w:.5,d:.5,h:.2}];
const grid=makeSceneryGrid275(obstacles);
for(let x=-50;x<=50;x+=.83)for(let z=-20;z<=25;z+=.91)for(const pad of [-.1,0,.15]){
 const expected=obstacles.some(o=>Math.abs(x-o.x)<o.w*.5+pad&&Math.abs(z-o.z)<o.d*.5+pad&&.7<o.h);assert.equal(grid.some(x,z,pad,.7),expected);
}
const g=new T.SphereGeometry(1,32,16);const low=sphereLod275(g);assert(low.length>=2);assert(low.every(v=>v.index.length<g.index.count&&v.index.every(i=>i<g.attributes.position.count)&&Number.isFinite(v.error)));console.log('PASS all preset adaptive stress/recovery, spatial query parity and original-index sphere LOD');
