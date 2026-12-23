import assert from 'node:assert/strict';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const scene=new T.Scene(),johnny=new T.Group();scene.add(johnny);const m=createJohnnyV150(T,johnny);
const pieces=m.tailoring.pieces,cloth=m.jParts[0].mesh,body=m.body;
assert.equal(pieces.length,9,'separate yoke, belt, paired cuffs, boots/soles and patch');
assert.equal(new Set(pieces.map(p=>p.geometry)).size,9,'independent trim geometry');
assert(pieces.every(p=>p.isSkinnedMesh&&p.skeleton===body.skeleton&&p.geometry!==cloth.geometry));
const data=cloth.geometry.attributes.position,skin=body.geometry.attributes.position,v=new T.Vector3(),u=new T.Vector3();let eased=0,maxGap=0;
for(let i=0;i<data.count;i++){
 v.fromBufferAttribute(data,i);u.fromBufferAttribute(skin,i);const gap=v.distanceTo(u);assert(gap<.035);
 if(u.y<1.48&&gap>.012)eased++;maxGap=Math.max(maxGap,gap);
}
assert(eased>data.count*.45,'garment has genuinely separate shaped silhouette');
for(const p of pieces){
 const g=p.geometry,weights=g.attributes.skinWeight;
 assert(g.groups.length===2&&g.groups[1].count>0,'actual seam sidewalls');
 assert(g.index.count>12&&g.attributes.position.count>20);
 for(let i=0;i<weights.count;i++)assert(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<.00001);
 assert(p.userData.layerThickness>0&&p.userData.layerThickness<=.010);
}
const patch=pieces.find(p=>p.name.includes('roundel')),q=patch.geometry.attributes.johnnyTrimRest;let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
for(let i=0;i<q.count;i++){minX=Math.min(minX,q.getX(i));maxX=Math.max(maxX,q.getX(i));minY=Math.min(minY,q.getY(i));maxY=Math.max(maxY,q.getY(i));}
assert(Math.abs(maxX-minX-.154)<.0002&&Math.abs(maxY-minY-.154)<.0002,'roundel circumference matches original circular pattern');
const sec=createHeroSecondaryPhysics(T,{johnny});
const saved=pieces.map(p=>p.geometry.attributes.position.array.slice());let changed=0,peak=0;
for(let frame=0;frame<220;frame++){
 const t=frame*.043;johnny.position.x+=frame<110?.07:-.06;johnny.rotation.y+=.05*Math.sin(t);
 m.jArms.forEach(({a,elbow},i)=>{a.rotation.x=Math.sin(t+i*Math.PI)*.72;elbow.rotation.x=-.32+.28*Math.cos(t)});
 m.jLegs.forEach(({l,k,f},i)=>{l.rotation.x=Math.sin(t+i*Math.PI)*.58;k.rotation.x=Math.max(0,Math.cos(t+i*Math.PI))*.74;f.rotation.x=.15*Math.cos(t)});
 scene.updateMatrixWorld(true);body.skeleton.update();sec.step(1/60);m.tailoring.sync();
 for(let k=0;k<pieces.length;k++){
  const piece=pieces[k],at=piece.geometry.attributes.position,prev=saved[k];
  for(let i=0;i<at.count;i+=23){
   v.fromBufferAttribute(at,i);u.set(prev[i*3],prev[i*3+1],prev[i*3+2]);const d=v.distanceTo(u);peak=Math.max(peak,d);if(d>1e-4)changed++;
   piece.getVertexPosition(i,v);assert(v.toArray().every(Number.isFinite));assert(Math.abs(v.x)<1.2&&Math.abs(v.z)<1.5&&v.y>-.25&&v.y<2.05);
  }
 }
}
assert(changed>100&&peak<=.0161,'trim refits to bounded garment motion without independent drift');
for(const on of [true,false,true,false]){setJohnnyFlameForm(m,on,m.jFlame);assert.equal(m.jParts.length,1);assert(pieces.every(p=>p.visible===!on));assert.equal(m.jBurningHead.visible,on);}
console.log('PASS nine physically layered, correctly weighted garment pieces; circular sewn patch; clearance',maxGap,'m; refit peak',peak,'m; original single Flame On source preserved');
