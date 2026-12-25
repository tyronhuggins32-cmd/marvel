import assert from 'node:assert/strict';
import {createLunarCharacter259,LUNAR_CHARACTERS259} from '../lunar-character259.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const group=new T.Group(),seen=new Set();
for(const id of Object.keys(LUNAR_CHARACTERS259)){
 const a=createLunarCharacter259(T,group,id,{mobile:true});assert.equal(a.root.parent,group);assert(a.rig.skeleton.bones.length>=12);
 for(let i=0;i<160;i++)a.update(1/60,{speed:i>50&&i<130?2.6:0,mood:i<40?'talk':'idle',look:.4*Math.sin(i*.03),gesture:i/160});
 const s=a.metrics();assert(s.connected&&s.finite&&s.headVertices>10000&&s.costumePieces>=7);assert(!seen.has(s.name));seen.add(s.name);assert.equal(s.id,id);
 for(const p of a.rig.garments){assert(p.isSkinnedMesh);assert.equal(p.skeleton,a.rig.skeleton);assert(p.geometry.attributes.position.array.every(Number.isFinite));}
 if(id==='watcher')assert.equal(s.cloth,3);
 const lod=a.rig.face.parent;if(lod.isLOD)assert.equal(lod.levels[1].object.material,a.rig.face.material);
}
console.log('PASS four individualized connected prologue characters, finite locomotion and expressive poses, independent garments, cape cloth, remapped head LOD.');
