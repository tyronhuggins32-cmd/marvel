import assert from 'node:assert/strict';
import {JOHNNY_GROOM231} from '../johnny-groom231-data.js';
import {JOHNNY_ANATOMY229} from '../johnny-anatomy229-data.js';
import {fitJohnnyNeck231,createJohnnyNeckFollow231} from '../johnny-neck231.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function geometry(d){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(bytes(d.p).buffer),v=>v/16000),3));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));g.computeVertexNormals();return g;}
const groom=geometry(JOHNNY_GROOM231);
assert.equal(groom.attributes.position.count,JOHNNY_GROOM231.vertices);
assert.equal(groom.index.count,JOHNNY_GROOM231.triangles*3);
assert(bytes(JOHNNY_GROOM231.motion).length===groom.attributes.position.count);
assert(bytes(JOHNNY_GROOM231.uv).length===groom.attributes.position.count*4);
assert([...groom.index.array].every(i=>i<groom.attributes.position.count));
assert([...groom.attributes.position.array].every(Number.isFinite));
const face=geometry(JOHNNY_ANATOMY229.face),p0=face.attributes.position.array.slice();
const fit=fitJohnnyNeck231(T,face);
assert(fit.changed>200&&fit.maxDisplacement<.05);
const rest=face.attributes.position.array.slice();
for(let i=0;i<p0.length;i+=3)if(p0[i+1]>=-.138){
 assert.deepEqual([...p0.slice(i,i+3)],[...rest.slice(i,i+3)]);
}
const base=new T.Bone(),top=new T.Bone(),head=new T.Bone();
base.add(top);top.position.y=.105;top.add(head);head.position.y=.077;head.position.z=.004;base.updateMatrixWorld(true);
const f=createJohnnyNeckFollow231(T,face,head,top,base);f.sync();
let restError=0;for(let i=0;i<rest.length;i++)restError=Math.max(restError,Math.abs(face.attributes.position.array[i]-rest[i]));assert(restError<1e-6);
for(const yaw of [-.42,-.2,0,.2,.42])for(const pitch of [-.26,0,.26]){
 head.rotation.set(pitch,yaw,-yaw*.12);f.sync();
 assert([...face.attributes.position.array].every(Number.isFinite));
 assert([...face.attributes.normal.array].every(Number.isFinite));
 for(let i=0;i<rest.length;i+=3)if(rest[i+1]>-.12)assert.deepEqual([...face.attributes.position.array.slice(i,i+3)],[...rest.slice(i,i+3)]);
}
console.log('PASS portrait topology, 2.29 face preserved above jaw; collar refit and blended neck transforms',fit,'anchored vertices',f.vertexCount,'groom',JOHNNY_GROOM231.vertices,JOHNNY_GROOM231.triangles);
