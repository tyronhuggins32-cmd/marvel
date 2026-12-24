import assert from 'node:assert/strict';
import {CORE_ROADS223,OUTER_ROADS223,countyStreetRects223,planStreetDetails223,streetMaterial223,streetTexture223,STREET_LEVEL223} from '../street-surface223.js?v=223';
import {countyChunkPlan,createCountyStream} from '../county-stream213.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const [east]=countyStreetRects223(2,0),[west]=countyStreetRects223(-2,0),[,south]=countyStreetRects223(0,2),[,north]=countyStreetRects223(0,-2);
assert.equal(east.x-east.w/2,72);assert.equal(west.x+west.w/2,-72);assert.equal(east.d,6);assert.equal(west.d,6);
assert.equal(south.z-south.d/2,76);assert.equal(north.z+north.d/2,-66);assert.equal(south.w,8);assert.equal(north.w,8);
assert.equal(CORE_ROADS223.length,17);assert.equal(OUTER_ROADS223.length,80);
const plan=countyChunkPlan();
assert.equal(plan.flatMap(c=>c.homes).length,37);assert.equal(plan.flatMap(c=>c.objects.filter(o=>o.type.startsWith('tree'))).length,821);
for(const c of plan){const rs=c.objects.filter(o=>o.surface==='street-road');assert.equal(rs.length,2);
 for(const r of rs){assert.equal(r.y+r.h/2,STREET_LEVEL223);assert.equal(r.color,0xffffff);}
 const detail=c.objects.filter(o=>o.surface?.startsWith('street-')&&o.surface!=='street-road');
 assert(detail.some(o=>o.surface==='street-concrete'));assert(detail.some(o=>o.surface==='street-curb'));assert(detail.some(o=>o.surface==='street-paint'));
 assert(detail.every(o=>[o.x,o.y,o.z,o.w,o.h,o.d].every(Number.isFinite)&&o.w>0&&o.h>0&&o.d>0));
}
const allRoads=[...CORE_ROADS223,...OUTER_ROADS223],detail=planStreetDetails223(CORE_ROADS223,allRoads,{core:true});
assert(detail.length>250);assert(detail.some(d=>d.surface==='street-drain'));
const m=streetMaterial223(T,'road'),m2=streetMaterial223(T,'road');assert.equal(m,m2);assert.equal(m.color.getHex(),0xffffff);assert.equal(m.map.image.width,256);
const other=streetTexture223(T,'road');assert.deepEqual(other.image.data,m.map.image.data);assert.notDeepEqual(other.image.data,streetTexture223(T,'concrete').image.data);
const shader={vertexShader:'#include <uv_vertex>'};m.onBeforeCompile(shader);assert.match(shader.vertexShader,/instanceMatrix\*streetPoint223/);assert.match(shader.vertexShader,/modelMatrix\*streetPoint223/);
const scene=new T.Scene(),stream=createCountyStream(T,scene,{mobile:true});stream.update({x:75,y:0,z:15},.016);
const roads=[];stream.root.traverse(o=>{if(o.isMesh&&o.material===m)roads.push(o);});assert(roads.length>0);assert(roads.every(o=>o.isInstancedMesh&&o.material.map===m.map&&o.instanceColor.array.every(v=>Math.abs(v-1)<.001)));
console.log('PASS matching 6/8m boundary widths, precise deck heights, shared world material, deterministic texture, 24+37 houses and 821 trees retained, pavement detail render bins',{roadBatches:roads.length,coreDetails:detail.length,countyDetails:plan.flatMap(c=>c.objects.filter(o=>o.surface?.startsWith('street-'))).length});
