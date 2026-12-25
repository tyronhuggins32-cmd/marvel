import test from 'node:test';
import assert from 'node:assert/strict';
import {virtualResidenceContact255,removeVirtualSection255,virtualResidenceState255,roofResidence255} from '../residence-stage255.js';
import {clearVirtualResidence} from '../residence-breakaway.js';
const mesh=name=>({name,visible:true,parent:{},removeFromParent(){this.parent=null}});
test('virtual panels remain detached independently and complete prop can still be cleared',()=>{
 const h={id:'residence-01',x:0,z:0,walls:[0,1,2,3,4].map(i=>({x:i*5,z:0,w:1,d:1,h:2,mesh:mesh('panel')})),visualRoots:[],door:mesh('door'),roof:mesh('roof'),massRoot240:mesh('exterior-set'),rubbleRoot:mesh('rubble')};
 const ext={x:32,z:0,w:1,d:1,h:1,mesh:mesh('Residence porch column support')};h.colliderRecords=[...h.walls,ext];
 const neighbor={x:40,z:0,w:1,d:1,h:2,mesh:mesh('unrelated')};
 const obs=[...h.colliderRecords,neighbor],handles=new Map(obs.map((o,i)=>[o,i+1])),rocks=new Map(obs.map((o,i)=>[i+1,o])),removed=[],options={obstacles:obs,rocks,colliderHandles:handles,removeCollider:n=>removed.push(n)};
 assert.equal(virtualResidenceContact255([h],obs,{x:0,z:0,y:0,dx:0,dz:0}).record,h.walls[0]);
 const result=removeVirtualSection255(h,h.walls[0],options);assert(result.changed&&!result.ready);assert.equal(h.walls[0].mesh.parent,null);assert.equal(h.walls[1].mesh.visible,true);assert.equal(h.roof.visible,true);
 assert.equal(removeVirtualSection255(h,h.walls[0],options).changed,false);assert.equal(virtualResidenceState255(h,obs).remaining,5);assert.equal(removed.length,1);
 for(const r of h.walls.slice(1,-1))assert.equal(removeVirtualSection255(h,r,options).ready,false);
 assert.equal(removeVirtualSection255(h,h.walls.at(-1),options).ready,true);
 assert.ok(clearVirtualResidence(h,options));assert.equal(h.collapsed,true);assert.equal(h.roof.parent,null);assert.equal(h.rubbleRoot.visible,true);assert.deepEqual(obs,[neighbor]);assert.equal(rocks.size,1);assert.equal(handles.size,1);
});
test('roof resolver identifies only one fictional residence prop',()=>{
 const home={collapsed:false};const unrelated={id:'shop'};const roofs=[unrelated,{id:'house',home}];
 assert.equal(roofResidence255(roofs,'shop'),null);assert.equal(roofResidence255(roofs,'house'),home);home.collapsed=true;assert.equal(roofResidence255(roofs,'house'),null);
});
test('cosmetic pieces settle and preserve authored positions without physical simulation',async()=>{
 const T=await import(process.env.THREE_MODULE_PATH||'three');
 const {createResidenceFragments255,createResidenceCollapse255}=await import('../residence-stage255.js');
 const scene=new T.Scene(),h={x:8,z:10,id:'residence-02',virtualBroken255:new Set(['panel-0']),visualRoots:[]};
 const root=createResidenceFragments255(T,scene,h,{id:'panel-0'},{x:8,z:10});assert.equal(root.children[0].count,7);assert.ok(h.visualRoots.includes(root));
 const art=createResidenceCollapse255(T,scene,h),initial=art.root.children.map(o=>o.position.y);assert(initial.every(y=>y>1));
 for(let i=0;i<80;i++)art.update(1/60);
 assert(art.metrics().settled);assert.equal(art.metrics().pieces,16);const settled=art.root.children.map(o=>o.position.y);assert(settled.every(y=>y<.25));
 art.update(1);assert.deepEqual(art.root.children.map(o=>o.position.y),settled);
});
