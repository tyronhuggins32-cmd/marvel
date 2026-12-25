import assert from 'node:assert/strict';
import {ribbonSampleIndices263,paintNovaRibbon263} from '../nova-ribbon263.js';
const T=await import(process.env.THREE_MODULE_PATH||'./../node_modules/three/build/three.module.js');
const points=Array.from({length:4096},(_,i)=>({p:new T.Vector3(i*.38,Math.sin(i*.07),Math.cos(i*.04)),age:(4096-i)*.009,start:i===0||i===1234||i===3456}));
const indices=ribbonSampleIndices263(points,1000);assert(indices.length<=1010);for(const i of [0,1233,1234,3455,3456,4095])assert(indices.includes(i));assert(indices.slice(-180).every((v,i)=>v===3916+i));
const layers=[0,1,2].map(()=>{const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(4096*36),3));geometry.setIndex(new T.BufferAttribute(new Uint32Array(4095*72),1));return {geometry}});
const scratch={tangent:new T.Vector3(),side:new T.Vector3(),up:new T.Vector3(),worldX:new T.Vector3(1,0,0),worldY:new T.Vector3(0,1,0)};
const result=paintNovaRibbon263(T,layers,points,indices,4,45,scratch);
assert(result.triangles<4096*72);for(const l of layers){const a=l.geometry.attributes.position.array;assert(a.slice(0,indices.length*36).every(Number.isFinite));assert(l.geometry.index.array.slice(0,l.geometry.drawRange.count).every(i=>i<indices.length*12));}
console.log('PASS long ribbon: history preserved, all boundaries and 180 newest points retained, '+result.samples+' samples / '+result.triangles+' triangles.');
