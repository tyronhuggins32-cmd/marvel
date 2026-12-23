import assert from 'node:assert/strict';
import {COMIC_CASTS,sampleComicCast,createHumanEmber,flashHumanEmber,stepHumanEmber,createEmberFistArt} from '../johnny-cast197.js';
import {createFantasyFireballVisual,updateFantasyFireballVisual,alignFantasyFireballVisual} from '../johnny-aerial-director.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
assert.equal(COMIC_CASTS.length,6);
const signatures=new Set();
for(let i=0;i<6;i++){
 const poses=[];for(let n=0;n<=30;n++){const p=sampleComicCast(i,n/30);assert(Object.values(p).flat().every(Number.isFinite));poses.push(p);}
 signatures.add(JSON.stringify(poses.map(p=>p.shoulder.concat(p.elbow,p.spread,p.yaw))));
 assert.deepEqual(poses[0],poses.at(-1));
}assert.equal(signatures.size,6);
const scene=new T.Scene(),wrist=new T.Group();scene.add(wrist);const root=new T.Mesh(new T.SphereGeometry(.29),new T.MeshBasicMaterial());root.position.set(0,1,3);scene.add(root);wrist.position.set(1,1,0);
const before=root.position.clone(),art=createFantasyFireballVisual(T,root,wrist);updateFantasyFireballVisual(art,.06,new T.Vector3(0,0,1));alignFantasyFireballVisual(T,art);assert(root.position.equals(before));assert(art.art.position.length()>0);assert(art.art.position.toArray().every(Number.isFinite));
const human=createHumanEmber(),art2=createEmberFistArt(T,[{elbow:wrist},{elbow:new T.Group()}]);flashHumanEmber(human);
let visible=false,phase=new Set();for(let i=0;i<40;i++){const p=stepHumanEmber(human,.015,true);phase.add(p.phase);art2.update(p,.015,true);visible||=art2.metrics().visible===1;}
assert(visible&&phase.has('ember gather')&&phase.has('ember flourish')&&phase.has('ember settle'));assert.equal(art2.metrics().visible,0);
console.log('PASS six distinct finite comic tracks, render-only wrist attachment, and human ember animation and fire-coat cleanup.');
