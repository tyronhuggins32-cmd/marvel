import assert from 'node:assert/strict';
import {spec,adaptableQuality,adjustQuality,readQuality,setQuality,QUALITY_PRESETS} from '../visual-quality.js';
import {createTownTree,createRoadsideMeadow} from '../environment-polish.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const storage=new Map(),store={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)};
assert.equal(readQuality(store),'balanced');for(const mode of QUALITY_PRESETS){assert.equal(setQuality(mode,store),mode);assert.equal(readQuality(store),mode)}
assert.equal(spec('performance',true,3).shadow,false);assert.equal(spec('cinematic',true,3).shadow,true);assert(spec('cinematic',true,3).max>spec('balanced',true,3).max);
let q=adaptableQuality('balanced',true,3);for(let i=0;i<600;i++)adjustQuality(q,1/24);assert(q.ratio<q.config.max&&q.ratio>=q.config.min);for(let i=0;i<1200;i++)adjustQuality(q,1/60);assert(q.ratio>=q.config.max-.01);
for(const mobile of [true,false]){const a=createTownTree(T,28,mobile),b=createTownTree(T,28,mobile);const x=a.userData.foliage.geometry,y=b.userData.foliage.geometry;assert(x.attributes.position.count>800);assert(x.attributes.position.array.every(Number.isFinite));assert.deepEqual(x.attributes.position.array,y.attributes.position.array);assert(x.attributes.position.count===x.attributes.color.count);assert(x.boundingSphere.radius>1);assert.equal(a.children.length,8)}
const m=createRoadsideMeadow(T,true);assert(m.mesh.geometry.attributes.position.count>10000);assert(m.mesh.geometry.attributes.position.array.every(Number.isFinite));assert(m.mesh.material.customProgramCacheKey().includes('meadow'));assert.equal(m.mesh.castShadow,false);
console.log('graphics presets, bounded adaptive resolution and deterministic organic trees PASS');
