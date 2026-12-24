import test from 'node:test';
import assert from 'node:assert/strict';
import {CORE_ROADS223,OUTER_ROADS223} from '../street-surface223.js';
import {makeTrafficNetwork,pickTrafficPath,trafficLanePath,sampleTrafficLane} from '../traffic-network239.js';

const plant={x:0,z:-32,w:27,d:19};
const network=makeTrafficNetwork([...CORE_ROADS223,...OUTER_ROADS223],plant,{limit:144});
const makeRandom=(seed=98765)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};

test('public routes span a connected county street graph',()=>{
 assert.ok(network.usable.size>35,'traffic must not be limited to one street');
 assert.ok(network.edges.length>network.usable.size,'network must contain alternative loops');
});

test('plant and service driveway are hard traffic exclusions',()=>{
 for(const [x,z] of [[0,-32],[0,-27],[0,-23.5],[8,-27],[-12,-34],[0,-48]])assert.equal(network.valid(x,z),false,`plant point ${x},${z} must be blocked`);
 for(const node of network.nodes)if(network.usable.has(node.id))assert.equal(network.forbidden(node.x,node.z),false);
});

test('all sampled multi-street routes stay on public roads',()=>{
 const random=makeRandom();const sectors=new Set();let withTurns=0;
 for(let i=0;i<200;i++){
  const path=pickTrafficPath(network,{player:{x:0,z:0},random});
  assert.ok(path&&path.length>=3,'must find a connected route');
  const lane=trafficLanePath(network,path,1.12);
  assert.ok(lane&&lane.total>20,'must produce valid lane geometry');
  const xs=new Set(path.map(id=>network.nodes[id].x)),zs=new Set(path.map(id=>network.nodes[id].z));
  if(xs.size>1&&zs.size>1)withTurns++;
  for(const q of lane.points){
   assert.equal(network.forbidden(q.x,q.z),false,'must not approach industrial yard');
   assert.equal(network.valid(q.x,q.z),true,'must remain on a public road');
   if(q.x>23)sectors.add('east');if(q.x< -23)sectors.add('west');if(q.z>23)sectors.add('north');if(q.z< -23)sectors.add('south');
  }
  const head=sampleTrafficLane(lane,0),tail=sampleTrafficLane(lane,lane.total);
  assert.ok(head&&tail&&Number.isFinite(head.heading)&&Number.isFinite(tail.heading));
 }
 assert.ok(withTurns>100,'routes must turn at intersections');
 assert.deepEqual([...sectors].sort(),['east','north','south','west']);
});

test('sampling clamps beyond start and end without teleporting',()=>{
 const path=pickTrafficPath(network,{random:makeRandom(123),player:{x:0,z:0}}),lane=trafficLanePath(network,path);
 assert.deepEqual(sampleTrafficLane(lane,-100),sampleTrafficLane(lane,0));
 assert.deepEqual(sampleTrafficLane(lane,lane.total+100),sampleTrafficLane(lane,lane.total));
});

test('private plant crossing is removed even when road rectangle overlaps it',()=>{
 const roads=[{x:0,z:-32,w:8,d:100},{x:0,z:-20,w:90,d:8},{x:-30,z:-32,w:8,d:70},{x:30,z:-32,w:8,d:70}];
 const testNet=makeTrafficNetwork(roads,plant,{limit:100});
 assert.equal(testNet.valid(0,-32),false);
 for(const edge of testNet.edges){const a=testNet.nodes[edge.a],b=testNet.nodes[edge.b];assert.equal(testNet.forbidden((a.x+b.x)/2,(a.z+b.z)/2),false)}
});
