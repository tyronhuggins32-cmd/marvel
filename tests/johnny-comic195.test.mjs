import assert from 'node:assert/strict';
import {createComicBeam} from '../johnny-comic195.js';
import {createFireballPerformance,flashFireballPose,flashNovaPose,sampleFireballPerformance,createFantasyFireballVisual,updateFantasyFireballVisual} from '../johnny-aerial-director.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const scene=new T.Scene(),art=createComicBeam(T,scene);
const origin=new T.Vector3(1,2,3),end=new T.Vector3(1,2,7);
art.update(.03,{origin,endpoint:end,blocked:true,strength:1});
assert(art.metrics().visible&&art.metrics().blocked&&art.metrics().shells===3);assert.equal(art.metrics().length,4);assert.deepEqual(art.metrics().endpoint,[1,2,7]);
assert(art.root.children.every(m=>m.scale.z===4&&m.geometry.attributes.position.array.every(Number.isFinite)));
assert(art.contact.position.distanceTo(end)<.03);
art.update(.03,{origin,endpoint:new T.Vector3(1,2,5),blocked:false});assert(!art.contact.visible);
art.hide();assert(!art.root.visible&&!art.contact.visible);
const p=createFireballPerformance();flashFireballPose(p);
let phases=new Set();for(let i=0;i<40;i++){let v=sampleFireballPerformance(p,.016);phases.add(v.phase);assert([...v.shoulder,...v.elbow,...v.spread,...v.yaw,v.chest,v.twist,v.head].every(Number.isFinite));}
for(const phase of ['gather','bloom','extension','settle'])assert(phases.has(phase),phase);
for(let i=0;i<20;i++)sampleFireballPerformance(p,.016,{streaming:true});assert.equal(p.phase,'beam');
flashNovaPose(p);let n=sampleFireballPerformance(p,.08,{active:true});assert.equal(n.phase,'nova');
const mesh=new T.Mesh(new T.SphereGeometry(.29),new T.MeshBasicMaterial());scene.add(mesh);const v=createFantasyFireballVisual(T,mesh);updateFantasyFireballVisual(v,.025,new T.Vector3(0,1,1));assert(!mesh.material.visible);assert(v.art.quaternion.toArray().every(Number.isFinite));
console.log('PASS continuous beam display segment and endpoint marker, cast phase transitions, Nova pose and decorative comet art.');
