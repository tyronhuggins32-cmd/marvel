import assert from 'node:assert/strict';
import {countyFog223,makeGrassPixels223,makeCountyLandscape223} from '../county-landscape223.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
for(const m of [true,false]){
 const seq=Array.from({length:154},(_,x)=>countyFog223(x,0,m));
 for(let i=1;i<seq.length;i++){assert(seq[i].near<=seq[i-1].near+1e-8);assert(seq[i].far<=seq[i-1].far+1e-8);assert(Math.abs(seq[i].far-seq[i-1].far)<2);}
 assert.deepEqual(countyFog223(68,0,m),countyFog223(-68,0,m));assert.deepEqual(countyFog223(68,0,m),countyFog223(0,68,m));
}
const a=makeGrassPixels223(),b=makeGrassPixels223();assert.deepEqual(a,b);assert.equal(a.length,256*256*4);assert(a.every(Number.isFinite));
const first=new T.Mesh(new T.PlaneGeometry(308,308)),last=new T.Mesh(new T.PlaneGeometry(420,420));const art=makeCountyLandscape223(T,first,last);assert(first.material.map===last.material.map);assert(first.userData.continuousLandscape223&&last.userData.continuousLandscape223);assert(art.metrics().worldSpace);
console.log('PASS continuous terrain, deterministic layered tile, shared world-space material and gradual fog');
import {createCountyGrounding223} from '../county-landscape223.js';
const home={x:0,z:0,w:6,d:7},far={x:132,z:0,w:7,d:8};
const sh=createCountyGrounding223(T,new T.Group(),{coreHomes:[home],outerHomes:[far],mobile:true});assert.equal(sh.metrics().visible,1);home.collapsed=true;sh.update({x:0,z:0},1);assert.equal(sh.metrics().visible,0);sh.update({x:130,z:0},1);assert.equal(sh.metrics().visible,1);
console.log('PASS house shadows track active area and collapse visibility');
import {createCountyMeadow223} from '../county-landscape223.js';
const md=createCountyMeadow223(T,new T.Group(),{roads:[{x:0,z:0,w:8,d:300}],obstacles:[],homes:[],mobile:true});assert(md.metrics().candidates>0);assert(md.metrics().visible>0);assert(md.metrics().visible<=md.metrics().capacity);md.update({x:0,y:20,z:0});assert.equal(md.metrics().visible,0);
console.log('PASS nearby decorative ground cover culls during flight');
