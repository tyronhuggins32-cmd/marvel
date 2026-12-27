import assert from 'node:assert/strict';
import {createRenderClip274} from '../render-clip274.js';
import {lodKey274,decodeLod274,encodeLod274} from '../lod-key274.js';
import packed from '../assets/lod-pack274.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const cam=new T.PerspectiveCamera(50,1.65,.1,150);cam.position.set(0,2,0);cam.lookAt(0,2,-1);const clip=createRenderClip274(T);
const make=(x,y,z,shadow=false)=>{const o=new T.Mesh(new T.BoxGeometry(1,1,1));o.position.set(x,y,z);o.castShadow=shadow;o.updateMatrixWorld();return {o,sphere:clip.bounds(o)}};
const front=make(0,2,-10),back=make(0,2,15),caster=make(0,2,15,true);
clip.prepare(cam,false);assert(clip.visible(front));assert(!clip.visible(back));assert(!clip.visible(caster));
clip.prepare(cam,true);assert(clip.visible(caster),'off-camera caster preserved on shadow refresh');
cam.lookAt(0,2,1);clip.prepare(cam,false);assert(clip.visible(back));assert(!clip.visible(front));
const g=new T.SphereGeometry(1,32,16),k=lodKey274(g),clone=g.clone();assert.equal(lodKey274(clone),k);clone.attributes.position.setX(4,9);assert.notEqual(lodKey274(clone),k);
let tiers=0;for(const [key,r] of Object.entries(packed)){const [,n,orig]=key.split('-').map(Number);for(const [tier,entry] of Object.entries(r)){const decoded=decodeLod274(entry.data,entry.count);assert(decoded.every(x=>x<n));assert(decoded.length<orig);assert.equal(encodeLod274(decoded),entry.data);assert(entry.error<=({near:.0038,far:.009,micro:.018})[tier]);tiers++;}}
assert.equal(Object.keys(packed).length,24);assert.equal(tiers,51);
console.log('PASS conservative visibility, shadow caster exception, content-keyed 51 baked tiers and exact index codec');
