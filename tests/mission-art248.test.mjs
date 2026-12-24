import assert from 'node:assert/strict';
import {createMissionArt248,liftCinemaWeight248} from '../mission-art248.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})}}};
const art=createMissionArt248(T);
for(let i=0;i<3;i++){
 const sample=art.sample(i),bounds=new T.Box3().setFromObject(sample),size=bounds.getSize(new T.Vector3());
 assert(sample.children.length>=4);assert(!bounds.isEmpty());assert(size.x<.8&&size.y<.9&&size.z<.7);assert(bounds.min.y>=-.31);
 let labelled=0;sample.traverse(o=>{if(o.material?.map)labelled++});assert(labelled>=4);
}
for(const access of [true,false]){
 const mat=new T.MeshStandardMaterial(),core=new T.Mesh(new T.BoxGeometry(1.4,1.4,1.4),mat);
 const artRoot=art.obstruction(core,access);assert.equal(core.geometry.parameters.width,1.4);assert.equal(mat.visible,true);assert.equal(core.material.visible,false);assert.equal(artRoot.parent,core);assert(artRoot.children.length>2);
 core.visible=false;assert.equal(core.visible,false);assert.equal(artRoot.visible,true);
}
const relay=new T.Mesh(new T.CylinderGeometry(.42,.42,.8,16),new T.MeshStandardMaterial());assert(art.relay(relay).children.length>=7);assert.equal(relay.geometry.parameters.radiusTop,.42);
for(let i=0;i<=100;i++)for(const speed of [0,.5,1,1.4,2]){
 const t=i/100,q=liftCinemaWeight248(t,speed,true);assert(q>=0&&q<=1);if(speed>=1.4||t===0||t===1)assert.equal(q,0);assert.equal(liftCinemaWeight248(t,speed,false),0);
}
assert(liftCinemaWeight248(.4,0,true)>.95);
console.log('PASS mission prop dimensions, label surfaces, original anchors/material visibility, finite vehicle cinematic envelope');
