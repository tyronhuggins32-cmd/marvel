import assert from 'node:assert/strict';
import {addPlantCourtyard209,decoratePlantGate209,buildFactoryRoof209,createPlantOverhead209} from '../factory-art209.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
const ctx=new Proxy({},{get:()=>()=>{}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const scene=new T.Scene(),obstacles=[],plantSite={};
const box=(x,z,w,d,h,c)=>{
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));
 mesh.position.set(x,h/2,z);scene.add(mesh);obstacles.push({x,z,w,d,h,mesh});return mesh;
};
const walls=addPlantCourtyard209(T,{scene,box,obstacles,plantSite});
assert.equal(walls.length,2);
const gate=decoratePlantGate209(T,box(0,-27,3.8,.55,2.8,0x52606a));
const gateRecord=obstacles.at(-1);
assert.ok(walls.every(w=>w.fixed&&w.plantFixture==='perimeter'&&walls.includes(w)));
assert.deepEqual([gateRecord.x,gateRecord.z,gateRecord.w,gateRecord.d,gateRecord.h],[0,-27,3.8,.55,2.8]);
for(const record of [...walls,gateRecord]){
 const bounds=new T.Box3().setFromObject(record.mesh);
 assert.ok(bounds.min.x>=record.x-record.w/2-.012&&bounds.max.x<=record.x+record.w/2+.012,'visual within width');
 assert.ok(bounds.min.z>=record.z-record.d/2-.012&&bounds.max.z<=record.z+record.d/2+.012,'visual within depth');
 assert.ok(bounds.min.y>=-.012&&bounds.max.y<=record.h+.012,'visual within height');
 assert.ok(record.mesh.children.length>15,'layered, owned artwork');
}
// The central corridor now has one contiguous visual/collision span.
// No changes to destruction, ability behavior or any existing gate registry.
for(let x=-6;x<=6;x+=.05)assert.ok(obstacles.some(o=>Math.abs(x-o.x)<=o.w/2+.001),'entrance has no empty side gap');
for(let x=-1.8;x<=1.8;x+=.05)assert.ok(!walls.some(o=>Math.abs(x-o.x)<o.w/2),'gate footprint clear of fixed scenery');
const before=scene.children.length;gate.removeFromParent();assert.equal(scene.children.length,before-1);assert.ok(gate.children.every(c=>c.parent===gate));
const wings=[-1,1].map(side=>({x:side*9.54,roof:new T.Group()}));
for(const w of wings){
 scene.add(w.roof);w.roof.position.set(w.x,5.4,-33);buildFactoryRoof209(T,w,Math.sign(w.x));
 const names=w.roof.children.map(n=>n.name);
 assert.equal(names.filter(n=>n==='Luminous clerestory pane').length,48);
 assert.equal(names.filter(n=>n==='End clerestory pane').length,14);
 assert.ok(names.includes('Raised monitor profile'));
 const bound=new T.Box3().setFromObject(w.roof);
 assert.ok(bound.min.y>=5.32&&bound.max.y<=7.75);
 assert.ok(w.roof.children.every(c=>c.geometry.attributes.position.array.every(Number.isFinite)));
 w.roof.visible=false;assert.ok(w.roof.children.every(c=>c.parent===w.roof));
}
const connector=createPlantOverhead209(T,scene),bridgeBounds=new T.Box3().setFromObject(connector);
assert.equal(connector.children.filter(n=>n.name==='Connector high window').length,30);
assert.ok(bridgeBounds.min.y>=5.5&&bridgeBounds.max.y<7.1,'Raised connector is above ground-level play');
assert.equal(connector.parent,scene);
console.log('PASS pale perimeter walls fill the existing courtyard approach, nominal gate envelope unchanged, artwork owned atomically by each root, 48 lateral+14 end clerestory panes per hideable wing.');
