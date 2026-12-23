import assert from 'node:assert/strict';
import {JOHNNY_HEAD} from '../johnny-head-data.js';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
import {createHeroSecondaryPhysics} from '../character-secondary.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
globalThis.document={createElement:()=>({width:128,height:128,getContext(){return new Proxy({},{get:(o,k)=>o[k]||(()=>{})})}})};
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
for(const name of ['face','hair']){
 const data=JOHNNY_HEAD[name],i=new Uint16Array(decode(data.i).buffer),adj=Array.from({length:data.vertices},()=>new Set()),edges=new Map();
 for(let k=0;k<i.length;k+=3)for(let n=0;n<3;n++){let a=i[k+n],b=i[k+(n+1)%3];adj[a].add(b);adj[b].add(a);let key=a<b?a+':'+b:b+':'+a;edges.set(key,(edges.get(key)||0)+1);}
 const seen=new Set(),pending=[0];while(pending.length){let v=pending.pop();if(seen.has(v))continue;seen.add(v);for(const n of adj[v])pending.push(n);}
 assert.equal(seen.size,data.vertices,name+' is a single connected surface');
 assert([...edges.values()].every(v=>v===2),name+' manifold');
 console.log(name,data.vertices,'vertices',data.triangles,'triangles');
}
const scene=new T.Scene(),johnny=new T.Group();scene.add(johnny);const m=createJohnnyV150(T,johnny);
const cloth=m.jParts[0].mesh,skin=m.body,rest=cloth.geometry.attributes.johnnyRestPosition;
assert(cloth.isSkinnedMesh&&skin.isSkinnedMesh);assert.equal(cloth.skeleton,skin.skeleton);
assert.notEqual(cloth.geometry,skin.geometry);assert.notEqual(cloth.geometry.attributes.position.array,skin.geometry.attributes.position.array);
assert.equal(rest.count,skin.geometry.attributes.position.count);
assert.equal(m.jHuman[0].name,'sculpted face and ears');assert(m.jHuman.includes(skin));assert(!johnny.getObjectByName('curved period Fantastic Four chest badge'),'badge painted onto fitted skin-space garment');
let gap=0;for(let i=0;i<rest.count;i+=17){const a=new T.Vector3().fromBufferAttribute(rest,i),b=new T.Vector3().fromBufferAttribute(cloth.geometry.attributes.position,i);gap=Math.max(gap,a.distanceTo(b));}
assert(gap>.014&&gap<.035,'bounded physically separate tailored garment');
const sec=createHeroSecondaryPhysics(T,{johnny}),base=cloth.geometry.attributes.position.array.slice();let changed=0,peak=0;
for(let i=0;i<180;i++){
 johnny.position.x+=i<90?.065:-.07;johnny.rotation.y+=.035*Math.sin(i*.15);scene.updateMatrixWorld(true);sec.step(1/60);
 const metrics=sec.metrics().Johnny.find(m=>m.kind==='cloth');changed=Math.max(changed,metrics.changed);peak=Math.max(peak,metrics.peak);assert(metrics.peak<=.016001&&metrics.minDot>=-1e-6);
}
assert(changed>100,'independent cloth motion changed actual garment vertices');assert(peak>.001);
assert(base.some((v,i)=>Math.abs(v-cloth.geometry.attributes.position.array[i])>1e-4));
for(const on of [true,false,true,false]){
 setJohnnyFlameForm(m,on,m.jFlame);
 assert.equal(skin.visible,!on);assert.equal(cloth.visible,true);assert.equal(m.jBurningHead.visible,on);
 assert(m.jHuman.every(o=>o.visible===!on));assert.equal(m.jParts.length,1,'single aura source preserved');
}
console.log('PASS independent fitted garment, bounded spring displacement',peak,'changed vertices',changed,'flame toggles preserve head and aura source');
