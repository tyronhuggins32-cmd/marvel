import assert from 'node:assert/strict';
import {countyChunkPlan,virtualOuterVisible255} from '../county-stream213.js';
const p=countyChunkPlan();let count=0;
for(const c of p)for(const h of c.homes){
 count++;const objects=c.objects.filter(o=>o.virtualHomeId===h.id),solids=c.solids.filter(o=>o.virtualHomeId===h.id),panels=solids.filter(o=>o.virtualSection);
 assert.equal(panels.length,5);assert.equal(h.virtualSectionCount,5);assert(objects.length>12);
 assert(panels.every(r=>objects.filter(o=>o.virtualSection===r.virtualSection).length>=1));
 const panel=panels[0];h.virtualBroken255=new Set([panel.virtualSection]);assert(!virtualOuterVisible255(h,panel));assert(virtualOuterVisible255(h,panels[1]));
 const road=c.objects.find(o=>o.surface==='street-road');if(road)assert(virtualOuterVisible255(undefined,road));
 h.collapsed=true;assert(objects.every(o=>!virtualOuterVisible255(h,o)));assert(solids.every(o=>!virtualOuterVisible255(h,o)));
}
assert(count>30);console.log('PASS authored virtual section ids and ownership for',count,'streamed cottage models');
