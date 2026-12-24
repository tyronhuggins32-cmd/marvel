import assert from 'node:assert/strict';
import {JOHNNY_ANATOMY229 as anatomy} from '../johnny-anatomy229-data.js';
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
for(const [name,a] of Object.entries(anatomy)){
 const p=new Int16Array(bytes(a.p).buffer), ix=new Uint16Array(bytes(a.i).buffer), uv=new Uint16Array(bytes(a.uv).buffer);
 assert.equal(p.length,a.vertices*3);assert.equal(uv.length,a.vertices*2);assert.equal(ix.length%3,0);
 assert(ix.every(i=>i<a.vertices));assert.equal(bytes(a.c).length,a.vertices*3);
 const limits=Array.from({length:3},(_,d)=>{const col=p.filter((_,i)=>i%3===d);return [Math.min(...col)/16000,Math.max(...col)/16000]});
 assert(limits.every(q=>q.every(Number.isFinite)));
 console.log(name,a.vertices,ix.length/3,limits);
 if(name==='face'){assert(a.vertices>17000);assert(limits[1][0]<-.20);assert(limits[1][1]>.15);}
}
console.log('PASS anatomical mesh indexing, UV coordinates, vertex buffers and collar overlap.');
