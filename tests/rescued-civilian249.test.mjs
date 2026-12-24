import assert from 'node:assert/strict';import {mountRescuedCivilian249} from '../civilian-cast249.js';const T=await import(process.env.THREE_MODULE_PATH||'three');
const palette=[0x813c92,0x31876d,0xdaa83a];
for(let i=0;i<3;i++){
 const v=new T.Group(),w=new T.Group();w.add(v);v.position.set(0,.18,.55);const a=mountRescuedCivilian249(T,v,i),rig=a.rig;
 assert.deepEqual(rig.metrics().palette.slice(0,2),[palette[i],0x33465c]);assert(rig.metrics().bones===12);let low=1,high=0,final=0;
 for(let n=0;n<=80;n++){const e=n*1.6/80;v.position.set(0,.18+Math.min(1,e/.65)*.7,.55+Math.min(1,e/1.3)*2.8);v.rotation.set(-Math.min(1,e/.65)*Math.PI/2,0,0);const pos=v.position.toArray(),q=v.quaternion.toArray();a.update(.02,e);assert.deepEqual(v.position.toArray(),pos);assert.deepEqual(v.quaternion.toArray(),q);w.updateMatrixWorld(true);rig.mesh.updateMatrixWorld(true);rig.skeleton.update();const p=rig.mesh.geometry.attributes.position,x=new T.Vector3();let m=Infinity;for(let j=0;j<p.count;j++){x.fromBufferAttribute(p,j);rig.mesh.applyBoneTransform(j,x);x.applyMatrix4(rig.mesh.matrixWorld);assert(x.toArray().every(Number.isFinite));m=Math.min(m,x.y)}if(n===80)final=m;low=Math.min(low,m);high=Math.max(high,m);}
 console.log(i,'lowest highest standing',low,high,final);assert(low>-.025,'drawn body must not penetrate floor');assert(final>.0&&final<.095,'standing sole near ground');
}
console.log('PASS three existing guest palettes, visual-only lying/recovery/standing skin and floor contact');
