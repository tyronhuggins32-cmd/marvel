import assert from 'node:assert/strict';
import {createCountyService219,pickupService219,nearestService219,stepCountyService219,servicePlacement219,completeService219,serviceRank219} from '../service-run219.js';
import {createSharedTownWorld} from '../shared-town-world.js';
import {createKingsCrossing} from '../kings-crossing.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
const g={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>g,createLinearGradient:()=>g,measureText:s=>({width:String(s).length*10})},{get:(o,k)=>o[k]??(()=>{})});
function node(tag){return {tag,style:{},children:[],append(...v){this.children.push(...v)},replaceChildren(...v){this.children=v},querySelectorAll(){return this.children.filter(x=>x.tag==='button')},getContext(){return ctx}}}
globalThis.document={createElement:node,body:node('body')};
const scene=new T.Scene(),town=createSharedTownWorld(T,scene,{mobileRender:true,heroFeatures:true}),civic=createKingsCrossing(T,scene,{mode:'heroes',mobile:true,baseWorld:town});
const obstacles=[...town.obstacles,...civic.solids],c=createCountyService219(obstacles);
assert(c);assert.equal(c.nodes.length,3);
const clear=(x,z,r)=>!obstacles.some(o=>o.h>.2&&Math.abs(o.x-x)<o.w/2+r&&Math.abs(o.z-z)<o.d/2+r);
// Offline reachability test only. No scripted pathfinding runs in the game.
function route(a,b){let q=[[Math.round(a.x),Math.round(a.z)]],visited=new Set();for(let i=0;i<q.length;i++){const [x,z]=q[i],key=x+':'+z;if(visited.has(key))continue;visited.add(key);if(!clear(x,z,.90))continue;if(Math.hypot(x-b.x,z-b.z)<1.7)return true;for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if(Math.abs(x+dx)<68&&Math.abs(z+dz)<68)q.push([x+dx,z+dz]);}return false;}
for(const s of c.nodes){assert(clear(s.crate.x,s.crate.z,1.55));assert(clear(s.pad.x,s.pad.z,1.8));assert(Math.hypot(s.crate.x-s.pad.x,s.crate.z-s.pad.z)>14);assert(route(s.crate,s.pad),s.name+' has a walkable connection');}
let water=c.nodes[1],p={x:water.crate.x,z:water.crate.z};
assert.equal(nearestService219(c,p).index,1);
pickupService219(c,1);for(let i=0;i<150;i++){p={x:p.x+.04,z:p.z};stepCountyService219(c,{p,cargo:p,index:1,speed:8,yaw:(i%2)*.9,grounded:true,lift:1,dt:1/60});}
assert(water.level<90);assert(water.quality<100);
for(let i=0;i<250;i++)stepCountyService219(c,{p,cargo:p,index:1,speed:0,yaw:0,grounded:true,lift:1,dt:1/60});
assert(water.level>85);
assert.equal(servicePlacement219(c,1,c.nodes[0].pad).ok,false);
for(const i of [2,0,1]){
 const s=c.nodes[i];pickupService219(c,i);
 const early=servicePlacement219(c,i,s.pad);assert(!early.ok&&early.keep);
 if(s.rest){for(let j=0;j<6;j++)stepCountyService219(c,{p:s.rest,cargo:s.rest,index:i,speed:1,yaw:0,grounded:true,lift:1,dt:.1});assert(s.bonus);}
 for(let j=0;j<35;j++)stepCountyService219(c,{p:s.pad,cargo:s.pad,index:i,speed:0,yaw:0,grounded:true,lift:1,dt:.1});
 const result=servicePlacement219(c,i,s.pad);assert(result.ok);assert(result.perfect);assert(completeService219(c,i,result));
}
assert(c.complete);assert.equal(c.delivered,3);assert(c.clean>=2);assert.equal(serviceRank219(c),'GOLD');
console.log('PASS three distinct real-world-map service sites; connected geometry; free order, cargo wobble/recovery, optional rest bonus, wrong drop, required install hold, all three completion and Gold.');
