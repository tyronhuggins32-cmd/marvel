import assert from 'node:assert/strict';
import {createComicBurst244,comicBurstFrame244,COMIC_BURST_ART244} from '../comic-burst244.js';
const T=await import(process.env.THREE_MODULE_PATH||'https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(),fixture=new T.Group();scene.add(fixture);fixture.position.set(2,0,3);
const m=new T.Mesh(new T.BoxGeometry(2,1.4,3),new T.MeshStandardMaterial({color:0x2b6392}));m.position.y=.7;fixture.add(m);fixture.userData.paint=m.material;
for(const mobile of [false,true]){
 const art=createComicBurst244(T,scene,{mobile});const snapshot=fixture.position.toArray();let a=art.spawn(fixture);assert(a);assert(a.group.userData.cosmeticOnly);
 const before=fixture.visible;
 for(let j=0;j<25;j++){art.update(.03,camera);const r=art.metrics();assert(r.cosmeticOnly);assert(r.stages[0].confetti>10);assert(r.stages[0].smoke>3);assert(r.stages[0].mark);assert(Number.isFinite(r.stages[0].light));assert.deepEqual(fixture.position.toArray(),snapshot);assert.equal(fixture.visible,before);}
 assert(a.chunks.every(q=>q.instanceMatrix.array.every(Number.isFinite)));
 assert(a.smoke.instanceMatrix.array.every(Number.isFinite));
 for(let j=0;j<110;j++)art.update(.03,camera);assert.equal(art.metrics().active,0);
 a=art.spawn(fixture);assert(a);assert.equal(art.metrics().pooled,0);assert.equal(art.metrics().active,1);
 for(let j=0;j<12;j++)art.spawn(fixture);assert(art.metrics().active<=(mobile?3:5));
 art.clear();assert.equal(art.metrics().active,0);
}
assert(comicBurstFrame244(.05).flash>comicBurstFrame244(.45).flash);assert(comicBurstFrame244(1).cloud>comicBurstFrame244(2.5).cloud);assert.equal(comicBurstFrame244(COMIC_BURST_ART244.duration).scrap,0);
console.log('PASS decorative-only staged graphic burst, finite art transforms, bounded reuse and cleanup, unchanged fixture');
