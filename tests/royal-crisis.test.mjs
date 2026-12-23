import assert from 'node:assert/strict';
import {createRoyalCrisis,updateRoyalCrisis,SKY_SIGNALS,CIRCUIT_PADS,CIRCUIT_ORDERS,crisisRank} from '../royal-crisis.js';
let s=createRoyalCrisis();
function tick(p,role='reed',n=10,extra={}){let e=[];for(let i=0;i<n;i++)e.push(...updateRoyalCrisis(s,.1,{position:p,role,grounded:true,...extra}));return e;}
tick({x:0,y:0,z:0},'ben',42);assert.equal(s.phase,'crisis');
for(const q of [...SKY_SIGNALS].reverse())tick(q,'torch',1,{flying:true});assert.equal(s.sky.size,4);
function pad(id){const p=CIRCUIT_PADS.find(q=>q.id===id);tick({x:0,y:0,z:0});tick({...p,y:0});}
pad('sun');assert.equal(s.errors,1);assert.equal(s.step,0);
for(const sequence of CIRCUIT_ORDERS)for(const id of sequence)pad(id);assert.equal(s.circuit,2);
tick({x:0,y:0,z:0},'ben',1,{rescued:3});assert.equal(s.phase,'celebration');assert.equal(crisisRank(s),'GOLD');
let t=s.finalTime;tick({x:0,y:0,z:0},'ben',100,{rescued:3});assert.equal(s.finalTime,t);
console.log('Royal Crisis: nonlinear sky route, wrong chord recovery, two circuits, rescue completion and scoring pass');
const {createLaterCampaignZones}=await import('../later-campaign-zones.js');
const {createRoyalCeremony}=await import('../royal-ceremony.js');
if(process.env.THREE_MODULE_PATH){
 const T=await import(process.env.THREE_MODULE_PATH),scene=new T.Scene(),zone=createLaterCampaignZones(T,scene,{mobile:true}).attilan;
 for(const a of [...SKY_SIGNALS,...CIRCUIT_PADS])assert.ok(!zone.colliders.some(o=>Math.abs(a.x-o.x)<o.w/2+.48&&Math.abs(a.z-o.z)<o.d/2+.48&&(a.y||0)<o.h),JSON.stringify(a));
 const mock=(g)=>{const root=new T.Group();g.add(root);return {root,head:new T.Group(),arms:[{arm:new T.Group(),elbow:new T.Group()},{arm:new T.Group(),elbow:new T.Group()}]};};
 const ceremony=createRoyalCeremony(T,zone.root,mock);ceremony.update(.033,'welcome');ceremony.update(.033,'crisis');let geom=0;ceremony.group.traverse(o=>{if(o.isMesh){geom++;for(const n of o.geometry.attributes.position.array)assert.ok(Number.isFinite(n));}});
 assert.ok(geom>12);console.log('Royal crisis physical anchor clearance and ceremonial mesh geometry passed',geom);
}
