import assert from 'node:assert/strict';
import {createFlameArtState,stepFlameArtState,FLAME_ART_CUES,createJohnnyFlameArt} from '../johnny-flame-art.js';
import {createJohnnyV150,setJohnnyFlameForm} from '../johnny-model-v150.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
const grad={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>grad,createLinearGradient:()=>grad,measureText:s=>({width:String(s).length*10})},{get:(o,k)=>o[k]??(()=>{})});
const node=()=>({width:128,height:128,getContext(){return ctx},addEventListener(){},removeEventListener(){},set src(v){}});
globalThis.document={createElement:node,createElementNS:node};
const state=createFlameArtState();
const seen=new Set();
for(let i=0;i<5;i++){for(let f=0;f<120;f++)stepFlameArtState(state,.025,{on:true,flight:true,speed:12});assert(state.level>.95);seen.add(state.cue.name);for(let f=0;f<30;f++)stepFlameArtState(state,.025,{on:false});assert(state.level<.002);}
assert.equal(seen.size,FLAME_ART_CUES.length);
const scene=new T.Scene(),johnny=new T.Group();scene.add(johnny);
const model=createJohnnyV150(T,johnny),rig={...model,jSpine:model.spine};
const flame=createJohnnyFlameArt(T,johnny,rig);
assert.equal(flame.metrics().ribbons,11);assert.equal(flame.metrics().emission.anchorCount,19);assert.equal(flame.metrics().auraMeshes,2);assert(flame.aura.shells.filter(s=>s.isSkinnedMesh).every(s=>s.skeleton===model.jParts[0].mesh.skeleton));
assert(flame.metrics().burningFace&&flame.metrics().eyes&&flame.metrics().bodyAttached);
setJohnnyFlameForm(model,true,flame.material);
assert(model.jParts.every(p=>p.mesh.isSkinnedMesh&&p.mesh.material===flame.material));
const sitesSeen=new Set();
for(let i=0;i<180;i++){
 const t=i*.02;model.jArms.forEach((a,j)=>a.a.rotation.x=Math.sin(t+j*2)*1.6);model.jLegs.forEach((a,j)=>a.k.rotation.x=Math.sin(t+j));
 johnny.rotation.x=Math.sin(t)*1.05;johnny.rotation.y=t*.3;
 flame.update(.025,{on:true,flight:i>30,speed:i>30?28:0,worldVelocity:new T.Vector3(0,0,18),nova:i>120});
 if(i>120)flame.update(.025,{on:true,flight:true,speed:28,worldVelocity:new T.Vector3(0,0,18),propulsion:i%2?1:.12,traversalMode:i%2?'flash-boost':'dive'});
 for(const id of flame.metrics().emission.anchors)sitesSeen.add(id);
 for(const m of flame.group.children){assert(m.geometry.attributes.position.array.every(Number.isFinite));}
}
assert(sitesSeen.size>11,'ribbon emissions migrate among limb and torso sites');assert(flame.metrics().emission.changes>10,'physical flames are repeatedly reborn');
assert(flame.metrics().level>.95);assert(model.jBurningHead.visible);
assert(flame.group.visible);assert.equal(flame.metrics().auraVisible,2);assert(flame.metrics().softGlow&&flame.metrics().glowSprites===15);
setJohnnyFlameForm(model,false,flame.material);
for(let i=0;i<60;i++)flame.update(.025,{on:false});
assert(!flame.metrics().visible);assert.equal(flame.metrics().auraVisible,0);assert(!flame.metrics().softGlow);assert(model.jHuman.every(o=>o.visible));
assert(!model.jBurningHead.visible);flame.dispose();
console.log('PASS five cinematic ignitions, eleven migrating flame ribbons, nineteen skeletal emission sites, animated aura, fitted burning face, and restored human form.');
