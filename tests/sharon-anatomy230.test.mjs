import assert from 'node:assert/strict';
import {SHARON_BODY229 as D} from '../sharon-body229.js';
import {SHARON_REST230 as R,SHARON_OLD_REST230 as O,sharonBodyPoint230} from '../sharon-anatomy230.js';
const b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),p=new Int16Array(b(D.p).buffer),w=b(D.w),j=b(D.j);
const original=[],retarget=[];
for(let i=0;i<p.length/3;i++){
 const q=[p[i*3]/1e4,p[i*3+1]/1e4,p[i*3+2]/1e4],k=i*4,a=sharonBodyPoint230(...q,j.subarray(k,k+4),w.subarray(k,k+4));
 assert(a.every(Number.isFinite));original.push(q);retarget.push(a);
 if(q[1]<.025)assert(Math.abs(a[1]-q[1])<.007,'foot sole stays at ground');
}
const lookup=new Map(original.map((v,i)=>[v.map(n=>Math.round(n*10000)).join(','),i]));let mirrored=0;
for(let i=0;i<original.length;i++){const [x,y,z]=original[i],m=lookup.get([-Math.round(x*10000),Math.round(y*10000),Math.round(z*10000)].join(','));if(m===undefined)continue;const a=retarget[i],b=retarget[m];assert(Math.hypot(a[0]+b[0],a[1]-b[1],a[2]-b[2])<.0015,'left/right symmetric refit');mirrored++;}
assert(mirrored>original.length*.8);
const len=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
assert(len(R[2],R[3])>len(O[2],O[3])*1.12);
assert(len(R[3],R[4])>len(O[3],O[4])*1.13);
assert(R[8][1]-O[8][1]>=.07);
assert(R[9][1]-O[9][1]>=.03);
assert.deepEqual(R[10],O[10]);assert.deepEqual(R[13],O[13]);
const fingertipIndices=original.map((q,i)=>[q,i]).filter(([q,i])=>j[i*4]===4||j[i*4]===7).map(([q,i])=>i);
const tip=(points)=>Math.min(...fingertipIndices.map(i=>points[i][1]));
assert(tip(retarget)<tip(original)-.07,'arm/palm reach extended proportionally');
const waist=original.map((q,i)=>[q,i]).filter(([q,i])=>q[1]>1.28&&q[1]<1.33&&j[i*4]<2).map(([q,i])=>i);
const width=(points)=>Math.max(...waist.map(i=>Math.abs(points[i][0])))*2;
assert(width(retarget)>width(original)*1.08);
console.log('Sharon 230: adult limb proportions, waist width, mirrored rest joints, unchanged foot anchors and finite deformation',JSON.stringify({waistBefore:width(original),waistAfter:width(retarget),fingerBefore:tip(original),fingerAfter:tip(retarget),hipBefore:O[8][1],hipAfter:R[8][1]}));
