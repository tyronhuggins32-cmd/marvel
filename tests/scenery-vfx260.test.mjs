import assert from 'node:assert/strict';
const T=await import(process.env.THREE_MODULE_PATH||'file:///tmp/vendor256/three160.mjs');
import {createSceneryVFX260,sceneryBudget260,sceneryTheme260,sceneryAnchors260} from '../scenery-vfx260.js';
assert.equal(sceneryTheme260('town'), 'county');assert.equal(sceneryTheme260('manhattan'), 'manhattan');assert.equal(sceneryTheme260('Attilan'), 'lunar');assert.equal(sceneryTheme260('town',true),'indoors');
assert(sceneryBudget260('4k')>sceneryBudget260('performance'));assert(sceneryBudget260('balanced',true)<sceneryBudget260('balanced'));
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1,.1,200),v=createSceneryVFX260(T,scene,{mobile:false});
const roads=[{x:0,z:0,w:6,d:60}],vents=sceneryAnchors260([{x:2,z:2,h:3,w:2,d:1,role:'roof ventilation'}]),lamps=[{x:3,z:3,y:2.7}];
const pos={x:0,y:0,z:0},base={position:pos,camera,quality:'cinematic',anchors:{roads,vents,lamps}};
for(const zone of ['town','manhattan','lunar','baxter']){
 for(let i=0;i<200;i++)v.update(1/60,{...base,zone,night:true,wetness:.7});
 const d=v.metrics();assert(d.air>0,zone);assert(d.quads<=404);assert(d.drawCalls<=2);if(zone==='town'){assert(d.ground>0);assert(d.nightInsects>0);}if(zone==='manhattan')assert(d.steam>0);if(zone==='lunar')assert.equal(d.ground,0);if(zone==='baxter')assert.equal(d.ground,0);console.log(zone,d);
}
let contact=0;for(let i=0;i<120;i++){v.update(.033,{...base,zone:'lunar',motion:{grounded:true,speed:4,vx:0,vz:4,weight:1}});contact=Math.max(contact,v.metrics().contact);}assert(contact>0&&contact<=12);
for(let i=0;i<60;i++)v.update(.033,{...base,zone:'lunar',motion:{grounded:false,speed:4,vx:0,vz:4}});assert.equal(v.metrics().contact,0);
v.update(.016,{...base,zone:'town',active:false});assert(!v.group.visible);v.dispose();assert.equal(scene.children.length,0);
console.log('PASS scene-specific tiers, real vent and streetlight anchoring, bounded pool and cleanup.');
