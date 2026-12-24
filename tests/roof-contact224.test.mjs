import assert from 'node:assert/strict';
import {makeTownRoofs224,roofPoint224,roofSpan224,nearRoofs224,roofHorizontalClear224,roofVertical224} from '../roof-contact224.js';
const core={id:'core',x:0,z:0,decor:{userData:{residentialCraft221:1}}},outer={id:'outer',x:20,z:0,w:7.2,d:6,h:3.25,style:0},hip={...outer,id:'hip',x:40,style:1},barn={...outer,id:'barn',x:60,style:3,h:4.3};
const roofs=makeTownRoofs224({core:[core],outer:[outer,hip,barn],shops:[{x:80,z:0,w:6,d:6,name:'shop'}],civic:[{x:100,z:0,w:10,d:9,height:6}],plant:[{x:120,z:0}]});
for(const q of roofs){
 const r=roofPoint224(q,q.x,q.z);assert(r.top>r.bottom);
 const hit=roofVertical224([q],{x:q.x,z:q.z,y:r.top+2,nextY:r.top-1,vy:-60,height:1.72,radius:.3,floor:0});
 assert.equal(hit.floor,r.top);assert(!hit.hitCeiling);
 const b=roofSpan224(q,q.x,q.z,.216).bottom-1.72;
 const up=roofVertical224([q],{x:q.x,z:q.z,y:b-.5,nextY:b+.6,vy:40,height:1.72,radius:.3});
 assert(up.hitCeiling);assert(up.nextY<=b-.025);
 const walk=roofHorizontalClear224([q],{x:q.x,z:q.z,nextX:q.x+.05,nextZ:q.z,y:0,height:1.72,radius:.3,grounded:true});assert(walk);
 assert(!roofHorizontalClear224([q],{x:q.x-10,z:q.z,nextX:q.x,nextZ:q.z,y:r.bottom-1,height:1.72,radius:.3,grounded:false}));
}
assert.equal(roofPoint224(roofs[0],0,0).top,4.88);assert.equal(roofPoint224(roofs[0],0,3.44).top,3.36);
assert.equal(roofPoint224(roofs[1],20,0).top,5.15);assert.equal(roofPoint224(roofs[2],40,3.315).top,3.25);
assert(nearRoofs224(roofs,0,0,.3,r=>r.id!=='core').length===0);
const slope=roofHorizontalClear224([roofs[0]],{x:0,z:2,nextX:0,nextZ:1.95,y:roofPoint224(roofs[0],0,2).top,height:2.15,radius:.78,grounded:true});assert(slope);
console.log('PASS seven roof shapes, swept land/ceiling contact, sloped roof walking and intact cutaway support');
