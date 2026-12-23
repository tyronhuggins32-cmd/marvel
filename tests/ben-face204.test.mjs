import assert from 'node:assert/strict';
import {BEN_FACE_EXPRESSIONS,createBenFace204} from '../ben-face204.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
function fixture(){
 const head=new T.Group(),geo=new T.SphereGeometry(.25,70,40);
 geo.scale(1,.96,.86);const stone=new T.MeshStandardMaterial({color:0xf19b36}),face=new T.Mesh(geo,stone);head.add(face);
 const actor=createBenFace204(T,{head,face,stone});
 return {head,geo,face,actor,stone};
}
const a=fixture(),b=fixture(),{actor,face,geo,stone}=a;
assert.notEqual(face.material,stone);
assert.equal(face.morphTargetInfluences.length,BEN_FACE_EXPRESSIONS.length);
assert.equal(geo.morphAttributes.normal.length,BEN_FACE_EXPRESSIONS.length);
for(const morph of [...geo.morphAttributes.position,...geo.morphAttributes.normal])assert(morph.array.every(Number.isFinite));
let peakBlink=0,maxLook=0,minMouth=1,maxMouth=0,seen=new Set(),maxWeight={},previous=null;
for(let i=0;i<1800;i++){
 const time=i/60,effort=time>18&&time<21?.95:0,alert=time>18&&time<21?.7:0;
 actor.update(1/60,{effort,alert});
 const m=actor.metrics();
 seen.add(m.expression);peakBlink=Math.max(peakBlink,m.blink);maxLook=Math.max(maxLook,Math.abs(m.look[0]));minMouth=Math.min(minMouth,m.mouthOpening);maxMouth=Math.max(maxMouth,m.mouthOpening);
 for(const [k,v] of Object.entries(m.weights)){
  assert(v>=0&&v<=1&&Number.isFinite(v));maxWeight[k]=Math.max(maxWeight[k]||0,v);
  if(previous&&k!=='blink')assert(Math.abs(previous.weights[k]-v)<.3,'smoothly eased '+k);
 }
 previous=m;
}
assert(BEN_FACE_EXPRESSIONS.every(k=>maxWeight[k]>.18));
for(const k of ['relaxed','blink','smiling','curious','speaking','concerned','focused'])assert(seen.has(k),k);
assert(peakBlink>=.98&&maxLook>.4&&maxMouth-minMouth>.29);
assert.notDeepEqual(actor.metrics().weights,b.actor.metrics().weights);
assert.equal(b.actor.metrics().blink,0);
assert(b.face.morphTargetInfluences.every(v=>v===0));
// Ensure shader hooks use independent uniforms and a complete aperture.
const s1={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <opaque_fragment>'};
const s2={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>\n#include <opaque_fragment>'};
face.material.onBeforeCompile(s1);b.face.material.onBeforeCompile(s2);
assert.notEqual(s1.uniforms.benF_blink,s2.uniforms.benF_blink);assert(s1.fragmentShader.includes('lightEyeBen')&&s1.fragmentShader.includes('mouthColorBen'));
console.log('PASS independent Ben face rigs; seven morphs, expressive smile, speech, frown, brow, gaze and close blink',Array.from(seen),{peakBlink,maxLook,minMouth,maxMouth,maxWeight});
