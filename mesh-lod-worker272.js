import {MeshoptSimplifier as S} from './meshopt-simplifier271.js?v=271';
// Error-bounded tiers; same original vertex indices, UVs and skin attributes.
// Persistent cache is optional and content-addressed to prevent stale meshes.
let database=null;const memory=new Map();
function db(){if(database)return database;database=new Promise(resolve=>{try{const q=indexedDB.open('ff-render-lod274',1);q.onupgradeneeded=()=>q.result.createObjectStore('indices');q.onsuccess=()=>resolve(q.result);q.onerror=()=>resolve(null);q.onblocked=()=>resolve(null);setTimeout(()=>resolve(null),3500);}catch{resolve(null)}});return database;}
async function hash(q){try{const data=new Uint8Array(q.position.byteLength+q.index.byteLength+(q.attributes?.byteLength||0));data.set(new Uint8Array(q.position.buffer),0);data.set(new Uint8Array(q.index.buffer),q.position.byteLength);if(q.attributes)data.set(new Uint8Array(q.attributes.buffer),q.position.byteLength+q.index.byteLength);const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data));return [...digest].map(x=>x.toString(16).padStart(2,'0')).join('')+'-'+q.stride+'-'+q.weights.join(',');}catch{return null;}}
async function cacheGet(k){const d=await db();if(!d||!k)return null;return new Promise(resolve=>{try{const req=d.transaction('indices','readonly').objectStore('indices').get(k);req.onsuccess=()=>resolve(req.result||null);req.onerror=()=>resolve(null);q.onblocked=()=>resolve(null);setTimeout(()=>resolve(null),3500);}catch{resolve(null)}});}
async function cachePut(k,value){const d=await db();if(!d||!k)return;return new Promise(resolve=>{try{const tx=d.transaction('indices','readwrite');tx.objectStore('indices').put(value,k);tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false);setTimeout(()=>resolve(false),2500);}catch{resolve(false)}});}
self.onmessage=async ({data:q})=>{
 try{if(q.channels?.length){const count=q.position.length/3,attr=new Float32Array(count*q.stride);for(let i=0;i<count;i++){let off=i*q.stride;for(const a of q.channels)for(let j=0;j<a.size;j++)attr[off++]=a.values[i*a.size+j];}q.attributes=attr;q.channels=null;}await S.ready;if(!S.supported)throw Error('simplifier unavailable');const k=await hash(q),cached=memory.get(k)||await cacheGet(k);if(cached){self.postMessage({id:q.id,...cached,cached:true});return;}
  const run=(fraction,error)=>{const target=Math.max(3,Math.floor(q.index.length*fraction/3)*3);const [index,e]=q.attributes?S.simplifyWithAttributes(q.index,q.position,3,q.attributes,q.stride,q.weights,null,target,error,['LockBorder']):S.simplify(q.index,q.position,3,target,error,['LockBorder']);return {index,error:e};};
  const near=run(.40,.0038),far=run(.20,.009),micro=run(.06,.018);
  const result={near,far,micro};if(k){memory.set(k,result);if(memory.size>64)memory.delete(memory.keys().next().value);void cachePut(k,result);}self.postMessage({id:q.id,...result,cached:false});
 }catch{self.postMessage({id:q.id,near:null,far:null,micro:null});}
};
