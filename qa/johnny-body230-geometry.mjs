import assert from 'node:assert/strict';
import {JOHNNY_BODY} from '../johnny-sculpt-data.js';
import {JOHNNY_BODY230} from '../johnny-body230-data.js';
const bytes=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const p=new Int16Array(bytes(JOHNNY_BODY.p).buffer),q=new Int16Array(bytes(JOHNNY_BODY230).buffer),ids=bytes(JOHNNY_BODY.j);
assert.equal(p.length,JOHNNY_BODY.vertices*3);assert.equal(q.length,p.length);
const sums={torso:[0,0],arms:[0,0],legs:[0,0],foot:[0,0]};let max=0,changed=0;
for(let i=0;i<p.length;i+=3){const d=Math.hypot(q[i],q[i+1],q[i+2])/24000;max=Math.max(max,d);if(d>.0001)changed++;assert(d<.042);const y=p[i+1]/16000,k=ids[i/3*4],key=y<.12?'foot':k===0?'torso':k<=4?'arms':'legs';sums[key][0]+=d;sums[key][1]++;if(y<.11)assert.equal(d,0);}
assert(changed>8500&&max>.02);for(const [key,[sum,n]] of Object.entries(sums))console.log(key,'mean displacement (mm)',((sum/n)*1000).toFixed(2),n,'verts');
console.log('PASS unchanged topology/weight count, finite anatomy offsets, anchored foot vertices',changed,'changed, peak (mm)',(1000*max).toFixed(2));
