import assert from 'node:assert/strict';
import {contactEnvelope228,createContactSignal228,stepContactSignal228,createContactArt228} from '../cinematic-contact228.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const ctx=new Proxy({}, {get:(o,k)=>o[k]??(()=>{})});globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
for(let i=0;i<=1000;i++){const t=i/1000;for(const mode of ['full','low','off']){const p=contactEnvelope228(t,.42,mode);assert(p.opacity>=0&&p.opacity<=.84);assert(p.ring>=0&&p.ring<=.52);assert(p.scale>=.68&&p.scale<=1.60);if(mode==='off')assert.equal(p.opacity,0);}}
let max=0;for(const dt of [1/30,1/60,1/120]){const q=createContactSignal228();stepContactSignal228(q,dt,{event:true});let peak=0;for(let t=0;t<1.5;t+=dt){const r=stepContactSignal228(q,dt);peak=Math.max(peak,r.view);assert(r.distance<=0&&r.distance>=-.46);assert(r.lens<=0&&r.lens>=-2.4);assert(r.arc>=0&&r.arc<=.15);}assert(peak>.45);assert(q.view<.015);max=Math.max(max,peak);}
const muted=createContactSignal228();stepContactSignal228(muted,.05,{event:true,reduced:true});assert.equal(stepContactSignal228(muted,.05,{reduced:true}).view,0);
const scene=new T.Scene(),art=createContactArt228(T,scene,{mobile:true});const source=new T.Vector3(2,1.5,-3),original=source.clone();
for(let i=0;i<12;i++)art.emit(source,['ben','torch','reed','sue'][i%4]);
assert(source.equals(original));assert.equal(art.metrics().allocated,5);assert.equal(art.metrics().active,5);art.update(.04,{allowed:true,cameraAllowed:false});assert.equal(art.metrics().view,0);
for(let i=0;i<20;i++)art.update(.04);assert.equal(art.metrics().active,0);
art.setMode('off');assert.equal(art.emit(source,'ben'),false);assert.equal(art.metrics().active,0);
art.setMode('low');art.emit(source,'reed');art.update(.05);assert.equal(art.metrics().view,0);assert.equal(art.metrics().active,1);
console.log('PASS pooled comic artwork, fixed world anchor, bounded camera-only lens, reduced/off modes, and expiry without actor mutation.');
import {createMontageBridge,bridgeRig} from '../hero-action-stage199.js';
const bridge=createMontageBridge(),node=new T.Group();node.rotation.set(.4,.2,3.10);bridgeRig(bridge,.016,[node],'rest');
const old=node.quaternion.clone(),rootPosition=node.position.clone();node.rotation.set(.7,.4,-3.10);const authored=node.quaternion.clone();
bridgeRig(bridge,.016,[node],'gesture');assert(node.quaternion.angleTo(old)<authored.angleTo(old));assert(node.quaternion.angleTo(authored)>0);assert(Math.abs(node.quaternion.length()-1)<1e-6);assert(node.position.equals(rootPosition));
for(let i=0;i<16;i++){node.quaternion.copy(authored);bridgeRig(bridge,.016,[node],'gesture');}
assert(node.quaternion.angleTo(authored)<1e-6);assert(node.position.equals(rootPosition));console.log('PASS shortest-path orientation crossfade, exact authored pose at completion, unchanged translations.');
