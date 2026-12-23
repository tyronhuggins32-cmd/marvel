import assert from 'node:assert/strict';
import {countyChunkPlan,visibleCountyChunks,COUNTY_AREA_RATIO,COUNTY_LIMIT} from '../county-stream213.js';
import {createHeroVitals,createCommunityVitals,makeCitizen,stepCitizen} from '../character-vitals213.js';
const p=countyChunkPlan();assert.equal(p.length,40);assert.deepEqual(p,countyChunkPlan());assert(COUNTY_AREA_RATIO>=5);
assert(p.flatMap(c=>c.solids).every(o=>Math.max(Math.abs(o.x),Math.abs(o.z))>75&&o.fixed&&Math.abs(o.x)<COUNTY_LIMIT&&Math.abs(o.z)<COUNTY_LIMIT));
const homes=p.flatMap(c=>c.homes);assert(homes.length>=35);for(const h of homes){const solids=p.flatMap(c=>c.solids);for(let z=h.z+h.d/2+1;z>=h.z;z-=.2){assert(!solids.some(o=>Math.abs(h.x-o.x)<o.w/2+.78&&Math.abs(z-o.z)<o.d/2+.78&&o.h>.3),'blocked entry '+h.id);}}
const central=visibleCountyChunks(p,{x:0,y:0,z:0},{mobile:true});assert.equal(central.length,0);
const east=visibleCountyChunks(p,{x:120,y:0,z:0},{mobile:true}),west=visibleCountyChunks(p,{x:-120,y:0,z:0},{mobile:true});
assert(east.length>0&&east.length<16);assert(west.length>0&&west.length<16);assert(!east.some(c=>west.includes(c)));
let worst=0;for(let x=-150;x<=150;x+=10)for(let z=-150;z<=150;z+=10)worst=Math.max(worst,visibleCountyChunks(p,{x,y:0,z},{mobile:true}).length);assert(worst<20);
const h=createHeroVitals();h.observe('ben',62,.05);assert.equal(h.select('reed',62),100);h.observe('reed',77,.05);assert.equal(h.select('ben',77),62);
assert.equal(h.records.ben.observedLoss,38);assert.equal(h.records.reed.observedLoss,23);assert.equal(h.records.sue.hp,100);
for(let i=0;i<40;i++)h.observe('ben',62,.25,{quiet:true});assert.equal(h.records.ben.state,'Resting');assert(h.records.ben.rest>8);h.observe('ben',70,.25,{quiet:true});assert.equal(h.records.ben.restored,8);
h.reset();assert.equal(h.records.ben.hp,100);
const fake=new Map(),storage={getItem:k=>fake.get(k),setItem:(k,v)=>fake.set(k,v)};
const c=createCommunityVitals(storage);for(let i=0;i<80;i++)c.update('resident:1',1,{unsettled:true});assert.equal(c.summary().support,1);c.save();
const c2=createCommunityVitals(storage);assert(c2.get('resident:1').comfort<65);for(let i=0;i<100;i++)c2.update('resident:1',1,{});assert.equal(c2.summary().settled,1);
const exhausted=makeCitizen();for(let i=0;i<140;i++)stepCitizen(exhausted,1,{moving:true});assert.equal(exhausted.condition,'Taking a break');
console.log('County/vitals checks passed', {areaRatio:COUNTY_AREA_RATIO,chunks:p.length,buildings:homes.length,maxMobileChunks:worst});
