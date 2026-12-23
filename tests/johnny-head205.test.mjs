import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {JOHNNY_HEAD as head} from '../johnny-head-data.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const decode=x=>Uint8Array.from(atob(x),c=>c.charCodeAt(0));
const read=k=>new Float32Array(Array.from(new Int16Array(decode(head[k].p).buffer),v=>v/16000));
const idx=k=>new Uint16Array(decode(head[k].i).buffer);
function geometry(k){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(read(k),3));g.setIndex(new T.BufferAttribute(idx(k),1));return g;}
const face=geometry('face'),eyes=geometry('eyes');
const pos=face.attributes.position,indices=face.index.array,edges=new Map(),adj=Array.from({length:pos.count},()=>new Set());
for(let i=0;i<indices.length;i+=3)for(let j=0;j<3;j++){const a=indices[i+j],b=indices[i+(j+1)%3],key=[Math.min(a,b),Math.max(a,b)].join(':');edges.set(key,(edges.get(key)||0)+1);adj[a].add(b);adj[b].add(a);}
assert([...edges.values()].every(n=>n===2),'face and ears are one closed manifold');
const seen=new Set(),work=[0];while(work.length){const a=work.pop();if(seen.has(a))continue;seen.add(a);for(const b of adj[a])if(!seen.has(b))work.push(b);}assert.equal(seen.size,pos.count);
assert.equal(createHash('sha256').update(JSON.stringify(head.hair)).digest('hex'),'d3a127a4b99dde415a7db4b47b2a08facd1d8904556750a00267157f8d66cf7b');
const mesh=new T.Mesh(face,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster(),origin=new T.Vector3(),dir=new T.Vector3(0,0,-1),eyePos=eyes.attributes.position;
function skin(x,y){origin.set(x,y,.42);ray.set(origin,dir);const h=ray.intersectObject(mesh)[0];assert(h,'facial surface under eye');return h.point.z;}
let gapLo=Infinity,gapHi=-Infinity;
for(let i=0;i<eyePos.count;i+=19){const x=eyePos.getX(i),y=eyePos.getY(i),gap=eyePos.getZ(i)-skin(x,y);gapLo=Math.min(gapLo,gap);gapHi=Math.max(gapHi,gap);}
assert(gapLo>.0005&&gapHi<.004,'eyes closely follow recessed surface without floating');
const sideRay=new T.Vector3(-1,0,0);
function ear(y,z){ray.set(new T.Vector3(.18,y,z),sideRay);return ray.intersectObject(mesh)[0].point.x;}
const center=ear(-.014,-.008),rim=ear(.015,-.012),lower=ear(-.035,-.003);
assert(rim-center>.005&&lower>.094&&rim-lower>.008,'lateral conchal bowl, raised upper helix and tapered lower lobe');
const nostril=skin(.0127,-.0445),ala=skin(.0148,-.036),tip=skin(0,-.029);assert(ala-nostril>.006&&tip-nostril>.015,'nose relief includes sculpted nostril recess and distinct tip');
const ei=eyes.index.array;
for(let i=0;i<ei.length;i+=3){assert.equal(new Set(ei.slice(i,i+3)).size,3);const a=new T.Vector3().fromBufferAttribute(eyePos,ei[i]),b=new T.Vector3().fromBufferAttribute(eyePos,ei[i+1]),c=new T.Vector3().fromBufferAttribute(eyePos,ei[i+2]);assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-20,'eye triangle is nondegenerate');}
console.log('PASS contiguous closed facial anatomy, preserved 202 groom hash, fitted eyes and modeled ears/nose',{gapLo,gapHi,center,rim,lower,nostril,ala,tip});
