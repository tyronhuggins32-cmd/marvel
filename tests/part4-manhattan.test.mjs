import assert from 'node:assert/strict';
import {createPart4Manhattan,PART4_MANHATTAN_ANCHORS} from '../part4-manhattan.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),q=createPart4Manhattan(T,scene,{mobile:true}),a=q.anchors;
assert.equal(q.root.parent,scene);assert.equal(q.root.visible,false);
assert.equal(q.anchors,PART4_MANHATTAN_ANCHORS);
assert.equal(q.buildings.length,52);
assert.equal(a.sky.length,11);
assert.equal(new Set(a.sky.map(p=>p.label)).size,a.sky.length);
for(const o of q.colliders){
 assert.equal(o.zone,'manhattan');assert.equal(o.fixed,true);
 assert.ok([o.x,o.z,o.w,o.h,o.d].every(Number.isFinite)&&o.w>0&&o.h>0&&o.d>0);
 assert.equal(o.mesh.parent,q.root);
}
function open(x,y,z,r=.58){return !q.colliders.some(o=> y<o.h-.03&&Math.abs(o.x-x)<o.w/2+r&&Math.abs(o.z-z)<o.d/2+r);}
function segment(p,n,r=.65){const l=Math.hypot(p.x-n.x,p.y-n.y,p.z-n.z),steps=Math.ceil(l/.20);for(let k=0;k<=steps;k++){const t=k/steps;assert.ok(open(p.x+(n.x-p.x)*t,p.y+(n.y-p.y)*t,p.z+(n.z-p.z)*t,r),'Obscured aerial route at '+JSON.stringify({p,n,t}));}}
for(const p of [a.spawn,...a.sky,a.julie,a.baxter,a.exit])assert.ok(open(p.x,p.y,p.z),'Blocked anchor '+JSON.stringify(p));
const order=[a.spawn,...a.sky,a.exit];for(let i=1;i<order.length;i++)segment(order[i-1],order[i]);
// Virtual hover vertically down to each clear landing pad; the solid floor
// should exist immediately below it, matching the authored roof.
for(const [p,name] of [[a.julie,'Julie Angel apartment'],[a.baxter,'Baxter Building']]){
 const b=q.buildings.find(o=>o.name===name);assert.ok(b);
 assert.ok(Math.abs(b.x-p.x)<.01&&Math.abs(b.z-p.z)<.01);
 assert.ok(p.y>b.h&&p.y-b.h<.25);
 segment({x:p.x,y:p.y+6,z:p.z},p,.60);
 assert.ok(!open(p.x,b.h-.12,p.z),'Roof should have a physical surface');
}
// All three original Baxter science/trace prompts remain reachable.
const trace=[{x:20.8,y:27.9,z:-26.1},{x:22.4,y:27.9,z:-30.1},{x:24,y:27.9,z:-26}];
for(const t of trace){assert.ok(open(t.x,t.y,t.z));segment(a.baxter,t);}
for(let i=1;i<trace.length;i++)segment(trace[i-1],trace[i]);
// Manhattan central avenue connects north/south on foot; cross streets retain
// clearance where they meet the central avenue. No hidden town geometry.
for(let z=-65;z<=65;z+=.5)for(const x of [-9,0,9])assert.ok(open(x,0,z,.65));
const bounds=q.floorBounds;
for(const b of q.buildings){assert.ok(b.x-b.w/2>=bounds.minX&&b.x+b.w/2<=bounds.maxX&&b.z-b.d/2>=bounds.minZ&&b.z+b.d/2<=bounds.maxZ);}
assert.equal(q.julieActor.parent,q.root);assert.equal(q.julieMarker.parent,q.root);assert.equal(q.baxterMarker.parent,q.root);
assert.ok(Math.hypot(q.julieActor.position.x-a.julie.x,q.julieActor.position.z-a.julie.z)<3);
// Verify model animation is child-only and finite under flight reparenting.
const origin=q.julieActor.position.clone(),body=q.julieActor.children[0];
q.updateScenery(.05,{phase:'explore'});assert.ok(body.position.y!==0);
assert.ok(origin.equals(q.julieActor.position));
const carrier=new T.Group();scene.add(carrier);carrier.add(q.julieActor);
for(let i=0;i<50;i++)q.updateScenery(.05,{phase:'baxter',flying:true});
assert.ok(origin.equals(q.julieActor.position));assert.ok(Math.abs(body.position.y)<.001);
q.julieActor.traverse(o=>assert.ok([o.position.x,o.position.y,o.position.z,o.rotation.x,o.rotation.y,o.rotation.z].every(Number.isFinite)));
q.root.add(q.julieActor);
let meshes=0,instances=0;q.root.traverse(o=>{if(o.isMesh)meshes++;if(o.isInstancedMesh)instances+=o.count;});
assert.ok(instances>500&&meshes<2000);
console.log('Part 4 Manhattan: hidden independently-owned city, open aerial route and landing pads, actual solid roofs, central pedestrian route. Geometry:',{buildings:q.buildings.length,colliders:q.colliders.length,meshes,instances});
