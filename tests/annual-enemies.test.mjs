import assert from 'node:assert/strict';
import {createAnnualEnemy,annualEnemyKindCount,enemyComicClips,chooseAnnualEnemyClip,poseAnnualEnemy,applyComicEnemyPose,clearAnnualEnemyEffects} from '../annual-enemies.js';
import {createPerformance,stepPerformance,poseSecondary} from '../motion-quality.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
import {sampleEnemyAttack270} from '../enemy-attack-library270.js';
const names=new Set(),styles=new Set();
assert.equal(annualEnemyKindCount(true),4);assert.equal(annualEnemyKindCount(false),3);
for(const mutant of [true,false])for(let kind=0;kind<annualEnemyKindCount(mutant);kind++){
 const e=createAnnualEnemy(T,{mutant,kind});e.hp=100;e.stun=0;e.attack=0;
 const clips=enemyComicClips(mutant,kind);assert.equal(clips.length,75);
 assert.equal(new Set(clips.map(q=>q.family)).size,15);for(let i=0;i<15;i++)assert.equal(clips.filter(q=>q.family===i).length,5);
 const tracks=new Set(clips.map(q=>JSON.stringify(Array.from({length:23},(_,i)=>sampleEnemyAttack270(q,i/22)))));assert.equal(tracks.size,75);
 for(const c of clips){
  assert(!names.has(c.name));names.add(c.name);assert(!styles.has(c.style));styles.add(c.style);
  assert(c.range>=1.5&&c.range<=2&&c.power>=.7&&c.power<=1.6);
  assert(!('lunge' in c)&&!('kick' in c));
 }
 if(mutant&&kind===3)assert.equal(e.visualRig.wings.length,2);
 assert.equal(e.arms.length,2);assert.equal(e.forearms.length,2);assert.equal(e.legs.length,2);assert.equal(e.knees.length,2);
 const parts=[];e.g.traverse(o=>{if(o.isMesh&&!e.visualRig.fx.getObjectById(o.id)){parts.push(o);const attr=o.geometry.attributes.position;assert(attr.count>0);assert(attr.array.every(Number.isFinite));}});
 assert(parts.length>20);
 assert(!e.visualRig.fx.visible);
 const state=createPerformance('Civilian',kind);let p=stepPerformance(state,.016,1.1),s=poseSecondary(p);
 poseAnnualEnemy(T,e,.016,p,s);
 const signatures=new Set();
 for(let k=0;k<75;k++){
  const c=chooseAnnualEnemyClip(e,1.4);assert(c);e.clip=c;e.attack=c.wind+c.recover;e.nextComicClip=(k+1)%75;
  for(let j=0;j<15;j++){
   e.attack=(c.wind+c.recover)*(1-j/30);p=stepPerformance(state,.016,0);
   poseAnnualEnemy(T,e,.016,p,poseSecondary(p));
  }
  assert(e.visualRig.fx.visible);
  const o=e.visualRig.body,arr=[o.rotation.x,o.rotation.y,o.rotation.z,o.scale.y,...e.arms.flatMap(a=>[a.rotation.x,a.rotation.z]),...e.forearms.map(a=>a.rotation.x)];
  assert(arr.every(Number.isFinite));signatures.add(arr.map(x=>x.toFixed(3)).join(','));
  clearAnnualEnemyEffects(e);assert(!e.visualRig.fx.visible);
 }
 assert.equal(signatures.size,75,'75 visually distinct pose signatures');
 e.attack=0;for(const kind of ["roll","dodge","guard","anticipate","recover"]){for(let i=0;i<=40;i++){e.combatDefense270={kind,progress:i/40,side:1};poseAnnualEnemy(T,e,.016,p,s);assert(e.visualRig.body.position.toArray().every(Number.isFinite));}}e.combatDefense270={kind:"none",progress:1,side:1};for(let i=0;i<30;i++)poseAnnualEnemy(T,e,.016,p,s);assert(Math.abs(e.visualRig.body.position.x)<.01);
 e.stun=1;poseAnnualEnemy(T,e,.016,p,s);assert(!e.visualRig.fx.visible);
 assert.equal(chooseAnnualEnemyClip(e,12),null);
}
assert.equal(names.size,525);assert.equal(styles.size,525);
console.log('7 reference-based forms; 525 distinct fantasy presentation tracks; finite rig poses, effect cleanup, stable legacy envelopes: passed.');
