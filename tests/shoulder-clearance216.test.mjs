import assert from 'node:assert/strict';
import {JOHNNY_BODY} from '../johnny-sculpt-data.js';
import {SHARON_SCULPT} from '../sharon-sculpt-data.js';
// Slice the actual triangle surface: below the shoulder each cross-section
// must contain three distinct contours, not a welded torso/arm bridge.
function sections(d,y,sc){const p=new Int16Array(Uint8Array.from(Buffer.from(d.p,'base64')).buffer),ix=new Uint16Array(Uint8Array.from(Buffer.from(d.i,'base64')).buffer),edges=new Map(),coords=new Map();let point=i=>[p[i*3]/sc,p[i*3+1]/sc,p[i*3+2]/sc];for(let i=0;i<ix.length;i+=3){const ps=[0,1,2].map(j=>point(ix[i+j])),hits=[];for(let j=0;j<3;j++){const a=ps[j],b=ps[(j+1)%3];if((a[1]<y)===(b[1]<y))continue;const t=(y-a[1])/(b[1]-a[1]);hits.push([a[0]+t*(b[0]-a[0]),a[2]+t*(b[2]-a[2])]);}if(hits.length!==2)continue;const ids=hits.map(h=>h.map(c=>c.toFixed(5)).join(','));for(let j=0;j<2;j++){coords.set(ids[j],hits[j]);if(!edges.has(ids[j]))edges.set(ids[j],[]);edges.get(ids[j]).push(ids[1-j]);}}
let groups=[],seen=new Set();for(let k of edges.keys()){if(seen.has(k))continue;let q=[k],pts=[];while(q.length){let a=q.pop();if(seen.has(a))continue;seen.add(a);pts.push(coords.get(a));q.push(...edges.get(a));}if(pts.length>6)groups.push([Math.min(...pts.map(p=>p[0])),Math.max(...pts.map(p=>p[0])),pts.length]);}return groups.sort((a,b)=>a[0]-b[0]);}

for (const [name, data, sc, ys] of [
 ['Johnny',JOHNNY_BODY,16000,[1.27,1.23,1.16]],
 ['Sharon',SHARON_SCULPT.body,10000,[1.63,1.58,1.52]]
]) {
 for (const y of ys) {
  const c=sections(data,y+.000017,sc);
  assert.equal(c.length,3,name+' arm-to-torso slice '+y);
  assert(c[1][0]-c[0][1]>.010 && c[2][0]-c[1][1]>.010,name+' open underarm gap '+y);
  console.log(name,y,'minimum separated contour gap',Math.min(c[1][0]-c[0][1],c[2][0]-c[1][1]).toFixed(4),'m');
 }
}
