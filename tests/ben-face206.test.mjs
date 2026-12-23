import assert from 'node:assert/strict';
import {BEN_FACE206_EXPRESSIONS,createBenFace206} from '../ben-face206.js';
const T=await import(process.env.THREE_MODULE_PATH||'three');
function fixture(){
 const pivot=new T.Group(),head=new T.Group();pivot.add(head);
 const hr=[[-.24,.19,.17],[-.20,.240,.212],[-.12,.245,.212],[-.04,.237,.20],[.04,.268,.226],[.11,.245,.215],[.18,.225,.20],[.22,.19,.17],[.235,.12,.11],[.24,.002,.002]];
 const rings=[],vertices=[],indices=[],n=80,bell=(x,y,cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2)-(((y-cy)/wy)**2));
 for(let j=0;j<hr.length-1;j++)for(let k=0;k<8;k++)rings.push(hr[j].map((v,i)=>v+(hr[j+1][i]-v)*k/8));rings.push(hr.at(-1));
 for(const [y,rx,rz] of rings)for(let i=0;i<=n;i++){const angle=i/n*Math.PI*2,s=Math.sin(angle),c=Math.cos(angle),x=rx*Math.sign(s)*Math.pow(Math.abs(s),.86);
 let z=rz*Math.sign(c)*Math.pow(Math.abs(c),.86);
 if(c>0)z+=Math.pow(c,.7)*(.105*bell(Math.abs(x),y,.13,.045,.17,.048)-.07*bell(Math.abs(x),y,.12,-.025,.08,.04)+.07*bell(x,y,0,-.055,.065,.08)+.045*bell(Math.abs(x),y,.17,-.10,.09,.06)+.035*bell(x,y,0,-.155,.20,.045)-.025*bell(x,y,0,-.19,.18,.012));
 vertices.push(x,y,z);}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;indices.push(a,b,c,b,d,c)}
 for(let i=1;i<n-1;i++){indices.push(0,i+1,i);let k=(rings.length-1)*(n+1);indices.push(k,k+i,k+i+1)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();
 const stone=new T.MeshStandardMaterial({color:0xf19b36});
 const black=new T.MeshStandardMaterial({color:0x211812}),eyeWhite=new T.MeshStandardMaterial({color:0xf1e7d5}),eyeBlue=new T.MeshStandardMaterial({color:0x5b9ba4});
 const face=new T.Mesh(geo,stone);head.add(face);
 const base=Float32Array.from(geo.attributes.position.array);
 const actor=createBenFace206(T,{head:pivot,face,stone,black,eyeWhite,eyeBlue});
 return {head,geo,face,actor,stone,black,eyeWhite,eyeBlue,base};
}
const a=fixture(),b=fixture(),{actor,face,geo,stone,base,head}=a;
// Exact original geometry/material at rest. No material replacement,
// altered UVs, sub-mesh decals or permanently exaggerated eye shapes.
assert.equal(face.material,stone);assert.deepEqual(geo.attributes.position.array,base);
assert.equal(actor.metrics().originalEyeMeshes,8);
const neutrals=actor.metrics().eyes;
for(const eye of neutrals){
 assert.deepEqual(eye.map(q=>q.width),[.058,.041,.014,.006]);
 assert.deepEqual(eye.map(q=>q.height),[.031,.016,.014,.008]);
}
assert.equal(head.children.filter(q=>q.isMesh).length,9);
assert.equal(face.morphTargetInfluences.length,BEN_FACE206_EXPRESSIONS.length);
assert.equal(geo.morphAttributes.normal.length,BEN_FACE206_EXPRESSIONS.length);
for(const morph of [...geo.morphAttributes.position,...geo.morphAttributes.normal])assert(morph.array.every(Number.isFinite));
for(let k=0;k<BEN_FACE206_EXPRESSIONS.length;k++)assert(geo.morphAttributes.position[k].array.some(v=>Math.abs(v)>.001));
const outline=new T.Mesh(geo.clone(),new T.MeshBasicMaterial({side:T.BackSide}));face.add(outline);outline.updateMorphTargets();
let maxBlink=0,peakLook=0,minWhite=Infinity,blinkEvaluated=false;const seen=new Set(),peakWeight={};let prior=null;
for(let i=0;i<1800;i++){
 const t=i/60,effort=t>20&&t<24?.9:0,alert=t>20&&t<24?.75:0;
 actor.update(1/60,{active:true,effort,alert});
 const m=actor.metrics();seen.add(m.expression);maxBlink=Math.max(maxBlink,m.blink);peakLook=Math.max(peakLook,Math.abs(m.look[0]));
 for(const [name,val] of Object.entries(m.weights)){assert(val>=0&&val<=1&&Number.isFinite(val));peakWeight[name]=Math.max(peakWeight[name]||0,val);if(prior&&name!=='blink')assert(Math.abs(prior[name]-val)<.20);}
 assert.deepEqual(outline.morphTargetInfluences,face.morphTargetInfluences);
 for(const e of m.eyes){
  for(const q of e)assert(Number.isFinite(q.x+q.y+q.depth+q.height+q.width)&&q.height>0);
  if(m.blink>.95){blinkEvaluated=true;assert(e[0].height<.0035&&e[0].visible,'stone eyelid seam shrinks');assert(e.slice(1).every(q=>!q.visible),'no staring sclera through full eyelid');}
  const white=e[1];if(m.blink>.9)minWhite=Math.min(minWhite,white.height);
  if(m.blink<.02){assert(e[2].visible&&e[3].visible);assert(Math.abs(e[2].x-e[1].x)<.012);}
 }
 prior=m.weights;
}
assert(maxBlink>.98&&blinkEvaluated&&minWhite<.0016&&peakLook>.35);
for(const k of ['smile','concern','browLift','focus','breath','speak','blink'])assert(peakWeight[k]>.15,k);
for(const k of ['relaxed','blink','smiling','curious','speaking','concerned','focused'])assert(seen.has(k),k);
assert(b.face.morphTargetInfluences.every(v=>v===0));assert.equal(b.actor.metrics().blink,0);assert.deepEqual(b.actor.metrics().eyes,neutrals);
console.log('PASS old neutral eye mesh dimensions, untouched stone geometry/material, every physical expression, realistic full blink, gaze, synchronized ink and independent rigs',Array.from(seen),peakWeight);
