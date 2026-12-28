import assert from 'node:assert/strict';
import {createObstacleGrid276} from '../obstacle-grid276.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
let seed=276;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const solids=Array.from({length:900},()=>({x:rand()*140-70,z:rand()*140-70,w:rand()*10,d:rand()*10,h:rand()*5}));
const grid=createObstacleGrid276(solids);
for(let i=0;i<20;i++)grid.markMoving(solids[i]);
let equivalent=0;
function compare(x,z,r){const p=o=>Math.abs(o.x-x)<o.w/2+r&&Math.abs(o.z-z)<o.d/2+r&&o.h>1;
 assert.equal(grid.some(x,z,r,p),solids.some(p));assert.equal(grid.find(x,z,r,p),solids.find(p));assert.deepEqual(grid.near(x,z,r).filter(p),solids.filter(p));equivalent++;}
for(let i=0;i<1600;i++){solids[0].x=rand()*140-70;solids[0].z=rand()*140-70;if(i%50===0){solids.splice(30,1);solids.push({x:0,z:0,w:3,d:1,h:4});}compare(rand()*150-75,rand()*150-75,rand()*2);}
solids.length=0;compare(0,0,1);solids.push({x:0,z:0,w:1,d:1,h:5});compare(0,0,1);
assert(grid.metrics().candidates<grid.metrics().linearEquivalent*.15,JSON.stringify(grid.metrics()));
console.log('PASS',equivalent,'exact broadphase comparisons, preserved order, movement/removals',grid.metrics());
const {directionalShadowFrusta276}=await import('../shadow-frustum276.js');
const {createRenderClip274}=await import('../render-clip274.js');
const stage=new T.Scene(),sun=new T.DirectionalLight();sun.castShadow=true;sun.position.set(0,10,0);sun.target.position.set(0,0,0);stage.add(sun,sun.target);stage.updateMatrixWorld(true);
const frusta=directionalShadowFrusta276(T,stage,{shadowMap:{enabled:true,needsUpdate:true}});assert.equal(frusta.length,1);
const c=new T.PerspectiveCamera(45,1,.1,50);c.position.set(0,2,0);c.lookAt(0,2,-1);const clip=createRenderClip274(T);
const create=(x,y,z)=>{let o=new T.Mesh(new T.BoxGeometry(1,1,1));o.castShadow=true;o.position.set(x,y,z);o.updateMatrixWorld();return {o,sphere:clip.bounds(o)}};
clip.prepare(c,true,frusta);assert(clip.visible(create(0,0,3)));assert(!clip.visible(create(1000,0,1000)));assert(clip.visible(create(0,2,-20)));
const point=new T.PointLight();point.castShadow=true;stage.add(point);assert.equal(directionalShadowFrusta276(T,stage,{shadowMap:{enabled:true,needsUpdate:true}}),null);
console.log('PASS directional shadow caster union; preserve unknown shadow types');
const {createAdaptiveFrame275}=await import('../adaptive-frame275.js');
const adaptive=createAdaptiveFrame275({mobile:true,mode:'ultra4k'});let time=0;
for(let i=0;i<90;i++)adaptive.step(time+=16.67,false);
for(let i=0;i<180;i++){adaptive.step(time+=33.33,true);adaptive.submitted(time+25,25);}
assert.equal(adaptive.metrics().targetFrameMs,16.67,'lag cannot reclassify a confirmed 60 Hz clock as 30 Hz');
assert.equal(adaptive.policy().tier,3);
for(let i=0;i<900;i++){adaptive.step(time+=16.67,true);adaptive.submitted(time+5,5);}
assert.equal(adaptive.policy().tier,0);assert.equal(adaptive.policy().maxRatio,Infinity);
console.log('PASS 60Hz idle calibration, overload response and complete quality recovery');
const {upscalePlan276}=await import('../upscale-plan276.js');
assert.deepEqual(upscalePlan276(3840,2160,3840,2160),{split:false,scenePixels:8294400,outputPixels:8294400});
assert(upscalePlan276(320,540,660,1122).split);
assert(!upscalePlan276(1400,900,1920,1080).split);
console.log('PASS native 4K uses unchanged full-resolution resolve; scaled target uses cheaper split pass');
