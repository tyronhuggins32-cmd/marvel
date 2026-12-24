import assert from 'node:assert/strict';
import test from 'node:test';
import {createAdvancedNPCBehavior,NPC_STATES} from '../advanced-npc-behavior.js';

const npc=(id,x=0,z=0)=>({id,root:{
  position:{x,y:0,z},rotation:{y:0},visible:true
}});
const player={position:{x:40,z:0}};
test('distinct deterministic personality, safe input and independent memory',()=>{
  const a=createAdvancedNPCBehavior({actors:[npc('a'),npc('b',4,0)],player});
  const b=createAdvancedNPCBehavior({actors:[npc('a'),npc('b',4,0)],player});
  assert.equal(a.agents.length,2);
  assert.deepEqual(a.agents[0].profile,b.agents[0].profile);
  assert.notDeepEqual(a.agents[0].profile,a.agents[1].profile);
  assert.equal(a.hear('crash',0,0,5,1),2);
  assert.ok(a.agents[0].emotion.fear>a.agents[1].emotion.fear);
  assert.equal(a.hear('crash',0,0,-1),0);
  assert.equal(a.hear('crash',NaN,0,12),0);
  assert.equal(a.agents[0].memory.length,1);
});
test('perception respects vision occlusion and facing',()=>{
  const a=createAdvancedNPCBehavior({actors:[npc('occluded')],player,canSee:()=>false});
  assert.equal(a.observe('anomaly',0,4),0);
  const b=createAdvancedNPCBehavior({actors:[npc('seeing')],player});
  assert.equal(b.observe('anomaly',0,4),1);
  assert.equal(b.observe('anomaly',0,-5),0);
});
test('physics movement honours solid objects and immutable story anchors',()=>{
  const blocked=createAdvancedNPCBehavior({actors:[npc('blocked')],player,canOccupy:()=>false});
  for(let i=0;i<90;i++)blocked.update(.016);
  assert.equal(blocked.agents[0].root.position.x,0);
  assert.equal(blocked.agents[0].root.position.z,0);
  const story=createAdvancedNPCBehavior({actors:[{...npc('quest'),storyLocked:true,roamRadius:1.8}],player});
  for(let i=0;i<600;i++)story.update(.016);
  const p=story.agents[0].root.position;
  assert.ok(Math.hypot(p.x,p.z)<3,'quest character stays close to its dialogue site');
});
test('emotional simulation decays, responds to distress and has legal state transitions',()=>{
  const ai=createAdvancedNPCBehavior({actors:[npc('fear')],player});
  ai.hear('explosion',0,0,12,1);
  const start=ai.agents[0].emotion.fear;
  for(let i=0;i<100;i++)ai.update(.016);
  assert.ok(ai.agents[0].emotion.fear<start);
  assert.ok(Object.values(NPC_STATES).includes(ai.agents[0].state));
});
test('versioned persistence, reset and corrupt save rejection',()=>{
  const ai=createAdvancedNPCBehavior({actors:[npc('saved')],player});
  ai.setTime(26);
  ai.setHorrorPhase(2);
  ai.hear('scream',0,0,8,1);
  const save=ai.snapshot();
  assert.equal(save.hour,2);
  assert.equal(save.horrorPhase,2);
  ai.reset();
  assert.equal(ai.agents[0].memory.length,0);
  assert.equal(ai.restore({version:0}),false);
  assert.equal(ai.restore(save),true);
  assert.equal(ai.agents[0].memory[0].type,'scream');
});
test('offscreen AI uses lower simulation cost and never teleports',()=>{
  const agent=npc('far',500,500);
  const ai=createAdvancedNPCBehavior({actors:[agent],player});
  for(let i=0;i<60;i++)ai.update(.016);
  assert.equal(agent.root.position.x,500);
  assert.equal(agent.root.position.z,500);
  assert.equal(ai.agents[0].speed,0);
});
