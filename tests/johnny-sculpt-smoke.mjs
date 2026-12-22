// Supply THREE_MODULE_PATH to test with the exact game's Three r170 module.
const T=await import(process.env.THREE_MODULE_PATH||'three');
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import assert from 'node:assert/strict';
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const scene=new T.Scene(),johnny=new T.Group();scene.add(johnny);johnny.position.set(2,0,5);
const m=createJohnnyV150(T,johnny);assert(m.body.isSkinnedMesh);assert.equal(m.body.skeleton.bones.length,12);
const geo=m.body.geometry,p=geo.attributes.position,idx=geo.index.array,edges=new Map(),adj=new Map();
for(let i=0;i<idx.length;i+=3){for(let j=0;j<3;j++){let a=idx[i+j],b=idx[i+(j+1)%3];let key=a<b?a+':'+b:b+':'+a;edges.set(key,(edges.get(key)||0)+1);if(!adj.has(a))adj.set(a,[]);adj.get(a).push(b);if(!adj.has(b))adj.set(b,[]);adj.get(b).push(a)}}
let visited=new Set(),todo=[0];while(todo.length){let n=todo.pop();if(visited.has(n))continue;visited.add(n);for(let a of adj.get(n)||[])if(!visited.has(a))todo.push(a)}
assert.equal(visited.size,p.count,'body is a single connected component');assert([...edges.values()].every(v=>v===2),'body is a closed manifold');
const rest=new T.Vector3();m.body.getVertexPosition(100,rest);
for(let i=0;i<240;i++){let t=i*.025;m.jArms.forEach(({a,elbow},j)=>{a.rotation.x=Math.sin(t+j*Math.PI)*.9;elbow.rotation.x=-.5+Math.sin(t)*.35});m.jLegs.forEach(({l,k},j)=>{l.rotation.x=Math.sin(t+j*Math.PI)*.7;k.rotation.x=Math.max(0,Math.cos(t+j*Math.PI))*.8});m.spine.rotation.y=Math.sin(t)*.13;m.jLegs.forEach(({f},j)=>f.rotation.x=Math.sin(t+j*Math.PI)*.22);m.updateExpression(.025,true,{exertion:.5,interest:.3,time:t});johnny.rotation.y=t*.2;m.updateHairMotion(.025,false);scene.updateMatrixWorld(true);m.body.skeleton.update();for(let j=0;j<p.count;j+=53){const v=new T.Vector3();m.body.getVertexPosition(j,v);assert(v.toArray().every(Number.isFinite),'finite skinned vertex');}}
let changed=0;for(let j=0;j<p.count;j+=7){const v=new T.Vector3();m.body.getVertexPosition(j,v);if(v.distanceTo(new T.Vector3().fromBufferAttribute(p,j))>.02)changed++;}
assert(changed>500,'real skin geometry deforms');
for(const on of [true,false,true,false]){setJohnnyFlameForm(m,on,m.jFlame);assert.equal(m.jBurningHead.visible,on);assert(m.jHuman.every(o=>o.visible===!on));assert(m.jParts[0].mesh.visible);assert.equal(m.jParts[0].mesh.skeleton,m.body.skeleton);m.updateBurningHead(1,true);}
assert(m.jHuman[0].morphTargetInfluences.length===3,'facial morphs on original sculpt');assert(m.jHuman[0].morphTargetInfluences.some(x=>x>0),'expression morph is active');
console.log('PASS: one closed connected body, 12 animation bones, 240 pose frames and fire toggle; deformed samples',changed,'vertices',p.count,'triangles',idx.length/3);
