import assert from 'node:assert/strict';
import {findSueSite,createSueStudio,tuneSue,stepSueStudio,sueFit} from '../sue-force-studio.js';
assert(!findSueSite([{x:0,z:0,w:8,d:8,h:3}],[[0,0]]));
assert(findSueSite([],[[0,0]]));assert(!findSueSite([],[[99,99]]));
const s=createSueStudio({x:0,z:0});
function tick(p,n=80,opts={hold:true}){for(let i=0;i<n;i++)stepSueStudio(s,p,.02,opts);}
const p={...s.pad,y:0};tick(p);assert.equal(s.index,0);
for(const q of s.stations){
 while(s.shape!==q.shape)tuneSue(s,'shape');
 while(s.x<q.x)tuneSue(s,'right');while(s.x>q.x)tuneSue(s,'left');
 while(s.z<q.z)tuneSue(s,'down');while(s.z>q.z)tuneSue(s,'up');
 while(s.size<q.size)tuneSue(s,'large');
 assert(sueFit(s).fit);
 tick({...p,z:p.z+9});assert(!q.done);
 tick(p,80,{hold:false});assert(!q.done);
 tick(p,80,{hold:true,grounded:false});assert(!q.done);
 tick(p,80,{hold:true,speed:4});assert(!q.done);
 tick(p);assert(q.done);
}
assert(s.complete);console.log('PASS: collision-aware site selection, spatial shape coverage, placement and sizing, grounded stabilization, all three stations complete.');
