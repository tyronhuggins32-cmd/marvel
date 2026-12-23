import assert from 'node:assert/strict';
import {createLaterCampaignZones,LATER_ZONE_ANCHORS} from '../later-campaign-zones.js';
import {CIRCUIT_PADS,SKY_SIGNALS} from '../royal-crisis.js';
import {findReedLabSite} from '../reed-field-lab.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),zones=createLaterCampaignZones(T,scene,{mobile:true});
assert.deepEqual(Object.keys(zones),['baxter','attilan','ship','doom']);
const boxes=new Set(),rootSet=new Set();
function fit(zone,x,z,r=.58,y=0){
 const b=zone.floorBounds;
 if(x-r<b.minX-.001||x+r>b.maxX+.001||z-r<b.minZ-.001||z+r>b.maxZ+.001)return false;
 return !zone.colliders.some(o=>Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r&&y<o.h-.03);
}
function anchorsToList(a){return Object.values(a).flatMap(v=>Array.isArray(v)?v.map(([x,z])=>({x,z})):v&&typeof v.x==='number'?[v]:v&&typeof v==='object'?anchorsToList(v):[])}
for(const [name,q] of Object.entries(zones)){
 assert.equal(q.root.parent,scene);assert.equal(q.root.visible,false,'Zone must start hidden');assert.equal(q.anchors,LATER_ZONE_ANCHORS[name]);assert.ok(q.colliders.length>=4);assert.ok(!rootSet.has(q.root));rootSet.add(q.root);
 for(const o of q.colliders){assert.equal(o.fixed,true);assert.equal(o.zone,name);assert.ok(o.w>0&&o.h>0&&o.d>0&&[o.x,o.z,o.w,o.h,o.d].every(Number.isFinite));assert.ok(!boxes.has(o),'No collider belongs to multiple zones');boxes.add(o);let p=o.mesh;while(p&&p!==q.root)p=p.parent;assert.equal(p,q.root,'Collider mesh belongs to the correct zone');}
 for(const a of anchorsToList(q.anchors))assert.ok(fit(q,a.x,a.z),name+' blocked objective '+JSON.stringify(a));
 const b=q.floorBounds;const spawn=q.anchors.spawn;assert.ok(!fit(q,b.minX+.02,spawn.z),'Left perimeter blocked');assert.ok(!fit(q,b.maxX-.02,spawn.z),'Right perimeter blocked');assert.ok(!fit(q,spawn.x,b.minZ+.02),'Rear perimeter blocked');assert.ok(!fit(q,spawn.x,b.maxZ-.02),'Front perimeter blocked');
 // A virtual reachability assertion, not runtime navigation. Validate that
 // every mission marker can be reached through actual collider-free ground.
 const step=.35,w=Math.ceil((b.maxX-b.minX)/step)+1,h=Math.ceil((b.maxZ-b.minZ)/step)+1;
 const cell=(x,z)=>{let a=Math.round((x-b.minX)/step),d=Math.round((z-b.minZ)/step);return d*w+a};
 const pos=k=>({x:b.minX+(k%w)*step,z:b.minZ+Math.floor(k/w)*step});const pass=new Uint8Array(w*h),queue=[cell(spawn.x,spawn.z)];pass[queue[0]]=1;
 for(let i=0;i<queue.length;i++){const k=queue[i],x=k%w,z=Math.floor(k/w);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,zz=z+dz,j=zz*w+xx;if(xx<0||zz<0||xx>=w||zz>=h||pass[j])continue;const p=pos(j);pass[j]=2;if(fit(q,p.x,p.z)){pass[j]=1;queue.push(j);}}}
 for(const a of anchorsToList(q.anchors))assert.equal(pass[cell(a.x,a.z)],1,name+' unreachable objective '+JSON.stringify(a));
}
assert.equal(zones.ship.consoles.length,3);
for(const [i,m] of zones.ship.consoles.entries()){const [x,z]=LATER_ZONE_ANCHORS.ship.consoles[i];assert.equal(m.position.x,x);assert.equal(m.position.z,z);assert.ok(m.visible);m.visible=false;assert.ok(zones.ship.root.children.some(n=>n.userData.fixedConsole&&n.visible),'Permanent console furniture remains after beacon deactivation');}
const {attilan}=zones;for(let z=5;z<=41;z+=.25)assert.ok(fit(attilan,0,z,.75),'Attilan central avenue blocked at '+z);
for(let z=5;z<=9;z+=.2)for(let x=-2.1;x<=2.1;x+=.35)assert.ok(fit(attilan,x,z,.62),'Attilan landing/arrival clear');
for(const p of CIRCUIT_PADS)assert.ok(fit(attilan,p.x,p.z,.75),'Royal circuit pad blocked');
for(const p of SKY_SIGNALS)assert.ok(fit(attilan,p.x,p.z,.9,p.y),'Royal sky signal obstructed');
assert.ok(findReedLabSite(attilan.colliders,[[0,18],[-5,17],[5,17],[0,26],[0,10]],{minX:-26,maxX:26,minZ:3,maxZ:56}),'No research lab candidate works');
for(const p of Object.values(attilan.anchors.landmarks))assert.ok(fit(attilan,p.x,p.z,.85),'Landmark should fit wider hero');
let count={};for(const [name,q] of Object.entries(zones)){let meshes=0;q.root.traverse(o=>{if(o.isMesh)meshes++});count[name]={colliders:q.colliders.length,meshes};}
console.log('Later zone placement and visibility passed, each mission marker connected and every collider uniquely owned.',count);
