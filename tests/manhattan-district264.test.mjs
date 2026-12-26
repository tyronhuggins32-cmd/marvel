import assert from 'node:assert/strict';
import {createPart4Manhattan,PART4_MANHATTAN_ANCHORS} from '../part4-manhattan.js';
import {CITY_STREETS264,cityPlan264} from '../manhattan-district264.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const models=cityPlan264(PART4_MANHATTAN_ANCHORS);
assert.equal(models.length,50);
assert.equal(new Set(models.map(p=>p.kind)).size,8);
assert(models.every(p=>p.sections.length>=2));
assert(Math.max(...models.flatMap(p=>p.sections.map(s=>s.top)))>48);
const geometry=[];
for(const mobile of [false,true]){
 const q=createPart4Manhattan(T,new T.Scene(),{mobile});
 const stats=q.architectureMetrics();
 assert.equal(q.buildings.length,52);assert(stats.sections===models.reduce((n,p)=>n+p.sections.length,0));
 assert(stats.windows>3000&&stats.shops>60&&stats.plazas===12);
 assert(q.buildings.every(b=>q.colliders.some(o=>o.mesh===b.mesh&&o.w===b.w&&o.d===b.d&&o.h===b.h)));
 const upper=q.colliders.filter(o=>o.sectionArt);assert(upper.length>100);
 for(const o of upper){
  assert(Math.abs(o.sectionArt.position.y-(o.sectionBase+o.h)/2)<1e-6);
  assert.equal(o.mesh.visible,false);
 }
 const open=(x,y,z,r=.42)=>!q.colliders.some(o=>y<o.h-.03&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r);
 // All 19 centre lines form a physically connected road grid, not
 // just visual asphalt. Skip only the actual bridge/promenade edge.
 for(const a of CITY_STREETS264.avenues)for(let z=-100;z<=100;z+=.5)assert(open(a.x,0,z),'Blocked avenue '+JSON.stringify({x:a.x,z}));
 for(const b of CITY_STREETS264.cross)for(let x=-100;x<=64;x+=.5)assert(open(x,0,b.z),'Blocked cross street '+JSON.stringify({x,z:b.z}));
 for(let x=64;x<103;x+=.25)assert(open(x,.18,31),'Blocked bridge '+x);
 for(const z of [-49,-16,62])for(let x=64;x<81;x+=.25)assert(open(x,.20,z),'Blocked pier '+JSON.stringify({x,z}));
 const before=q.colliders.length;
 q.updateScenery(.03,{playerPosition:new T.Vector3(0,20,18)});
 const first=q.architectureMetrics();assert(first.detailLots>0&&first.detailLots<models.length*.55);
 q.updateScenery(.03,{playerPosition:new T.Vector3(-83,5,-48)});
 const second=q.architectureMetrics();assert(second.detailLots>0&&second.detailLots<models.length*.65);
 assert.equal(q.colliders.length,before);
 geometry.push(q.colliders.map(o=>[o.x,o.z,o.w,o.h,o.d,o.role]));
 console.log(mobile?'mobile':'desktop',stats,{activeDetail:first.detailLots,westernDetail:second.detailLots,colliders:before});
}
assert.deepEqual(geometry[0],geometry[1]);
console.log('PASS 52 buildings, 8 architecture families, real matching section collision, all 19 connected streets, 3 piers, bridge, LOD preserves physical surfaces.');
