import {sphereLod275} from './primitive-lod275.js?v=275';
import {lodKey274,decodeLod274} from './lod-key274.js?v=274';
import {reducedHeadGeometry252} from './npc-head-lod252.js?v=252';
// Pixel-error driven detail selection. A 0.38% bounded near mesh error is
// below ~one pixel on a 260px object; full source returns on close inspection.
// Game pose and collision meshes never change outside the render call.
// The source-keyed, error-bounded index tiers are static modules so the
// first controllable frame never waits for an idle worker or gzip callback.
import baked274 from './assets/lod-pack274.js?v=274';
export function createScreenLod272(T){
 const cache=new WeakMap(),pending=new Map(),queue=[],swaps=[],center=new T.Vector3(),eye=new T.Vector3(),sphere=new T.Sphere();
 const immediate=new WeakMap(),primitiveCache275=new WeakMap();let worker=null,serial=0,running=0,disabled=false,scheduled=false;
 const stats={queued:0,ready:0,cached:0,baked:0,swaps:0,savedTriangles:0,near:0,far:0,micro:0};
 function geometry(source,result){if(!result?.index||result.index.length>=source.index.count*.90)return null;
  const g=new T.BufferGeometry();for(const [k,a] of Object.entries(source.attributes))g.setAttribute(k,a);g.morphAttributes=source.morphAttributes;g.morphTargetsRelative=source.morphTargetsRelative;g.setIndex(new T.BufferAttribute(source.attributes.position.count>65535?result.index:Uint16Array.from(result.index),1));g.boundingSphere=source.boundingSphere?.clone()??null;g.boundingBox=source.boundingBox?.clone()??null;g.userData={...source.userData,lod272:true,error:result.error};return g;}
 function hydrate(item){if(item.bakedChecked||!baked274)return false;item.bakedChecked=true;const g=item.source,key=lodKey274(g),packed=baked274[key];if(!packed)return false;
  try{let hits=0;for(const [tier,maxError] of [['near',.0038],['far',.009],['micro',.018]]){const r=packed[tier];if(!r||r.error>maxError||r.count%3||r.count>=g.index.count||r.count<3)continue;const ix=decodeLod274(r.data,r.count);if(ix.some(i=>i>=g.attributes.position.count))continue;const lod=geometry(g,{index:ix,error:r.error});if(lod){item[tier]=lod;hits++;}}
   if(hits){item.baked=true;stats.baked++;stats.ready++;return true;}
  }catch{}return false;
 }
 function schedule(){if(scheduled||running>=1||disabled||!queue.length)return;scheduled=true;const go=()=>{scheduled=false;pump();};if(typeof requestIdleCallback==='function')requestIdleCallback(go,{timeout:1100});else setTimeout(go,20);}
 function pump(){
  if(disabled||running>=1||!queue.length)return;
  if(!worker){try{worker=new Worker(new URL('./mesh-lod-worker272.js?v=274',import.meta.url),{type:'module'});worker.onmessage=({data})=>{running--;const item=pending.get(data.id);pending.delete(data.id);if(item){item.near=geometry(item.source,data.near);item.far=geometry(item.source,data.far);item.micro=geometry(item.source,data.micro);if(item.near||item.far||item.micro)stats.ready++;if(data.cached)stats.cached++;}schedule();};worker.onerror=()=>{disabled=true;queue.length=0;pending.clear();worker?.terminate();};}catch{disabled=true;return;}}
  const item=queue.shift();if(item.baked||hydrate(item)){schedule();return;}const g=item.source,id=++serial,pos=g.attributes.position,index=Uint32Array.from(g.index.array),position=Float32Array.from(pos.array),attrs=[],weights=[];
  for(const [key,w] of [['normal',.07],['uv',.09],['color',.12],['skinWeight',.8],['skinIndex',.025]]){const a=g.attributes[key];if(!a||a.isInterleavedBufferAttribute)continue;attrs.push(a);for(let i=0;i<a.itemSize;i++)weights.push(w);}
  // Copy contiguous typed arrays only. Packing per-vertex channels and
  // simplification both happen in the worker; the input thread never loops
  // through hundreds of thousands of mesh attributes during a camera turn.
  const channels=attrs.map(a=>({size:a.itemSize,values:Float32Array.from(a.array)}));
  pending.set(id,item);running++;worker.postMessage({id,index,position,channels,stride:weights.length,weights},[index.buffer,position.buffer,...channels.map(a=>a.values.buffer)]);schedule();
 }
 function eligible(m){const g=m.geometry;return m.isMesh&&!m.isInstancedMesh&&!m.userData.palette272&&!m.material?.transparent&&!Array.isArray(m.material)&&g?.index&&g.index.count>=4800&&g.attributes.position&&!g.attributes.position.isInterleavedBufferAttribute&&g.drawRange.count===Infinity&&g.drawRange.start===0&&!g.userData.lod272;}
 function request(m){if(!eligible(m)||disabled)return null;const source=m.geometry;let item=cache.get(source);if(!item){item={source,near:null,far:null,micro:null};cache.set(source,item);if(!hydrate(item)){if(queue.length>160){cache.delete(source);return null;}queue.push(item);stats.queued++;schedule();}}else if(!item.baked)hydrate(item);return item;}
 function prefetch(roots){
  const candidates=new Map();
  for(let i=0;i<Math.min(4,roots.length);i++)roots[i]?.traverse(o=>{if(eligible(o)){const score=1000000-i*30000+o.geometry.index.count,old=candidates.get(o.geometry);if(!old||score>old.score)candidates.set(o.geometry,{o,score});}});
  // Warm the largest core hero meshes, not the entire crowd. Additional
  // detail is requested lazily only when it will be displayed.
  for(const {o,score} of [...candidates.values()].sort((a,b)=>b.score-a.score).slice(0,24)){const item=request(o);if(item)item.priority=score;}
  queue.sort((a,b)=>(b.priority||0)+b.source.index.count-((a.priority||0)+a.source.index.count));
 }
 let focal=1,pixelError=1.15,closePixels=360;
 function prepare(camera,sceneHeight,policy={}){pixelError=policy.pixelError??1.15;closePixels=policy.closePixels??360;stats.swaps=stats.savedTriangles=stats.near=stats.far=stats.micro=0;camera.getWorldPosition(eye);focal=sceneHeight*.5/Math.tan(camera.fov*Math.PI/360);}
 function choose(m){const primitive=m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&!m.material?.transparent&&!Array.isArray(m.material)&&m.geometry?.type==='SphereGeometry'&&!m.geometry.userData.lod272&&m.geometry.drawRange.count===Infinity&&m.geometry.drawRange.start===0;if(!eligible(m)&&!primitive)return null;const g=m.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)return null;
  sphere.copy(g.boundingSphere).applyMatrix4(m.matrixWorld);const depth=Math.max(.15,sphere.center.distanceTo(eye)-sphere.radius),diameter=2*sphere.radius*focal/depth;if(primitive&&diameter<=92&&depth>=1.8){let tiers=primitiveCache275.get(g);if(!tiers){tiers=sphereLod275(g).map(r=>geometry(g,r)).filter(Boolean);primitiveCache275.set(g,tiers);}for(const lod of tiers)if(lod.userData.error*diameter<=pixelError)return lod;}
  if(!eligible(m))return null;
  // Use the already-authored quad-corner head reduction immediately when
  // the original topology is verified, rather than waiting for the worker.
  if(diameter<=72&&g.attributes.position.count>=16000&&!g.userData.npcHeadDetail252&&/face|head|ears/i.test(m.name)){let low=immediate.get(g);if(low===undefined){const check=reducedHeadGeometry252(T,g);low=null;if(check){const ix=g.index.array,compact=new Uint32Array(ix.length/4);let j=0;for(let k=0;k<ix.length;k+=24){const a=ix[k],b=ix[k+6],c=ix[k+12],d=ix[k+18];compact.set([a,b,c,a,c,d],j);j+=6;}low=geometry(g,{index:compact,error:0});}immediate.set(g,low);}if(low)return low;}
  const item=request(m);
  if(!item||diameter>closePixels||depth<1.8)return null;
  for(const tier of ['micro','far','near']){const lod=item[tier];if(lod&&Number.isFinite(lod.userData.error)&&lod.userData.error*diameter<=pixelError)return lod;}return null;
 }
 function begin(roots,camera,{sceneHeight=390,mobile=false,prepared=false}={}){
  if(!mobile)return;if(!prepared)prepare(camera,sceneHeight);
  for(const r of roots){if(!r?.visible||!r.parent)continue;center.setFromMatrixPosition(r.matrixWorld);if(center.distanceTo(eye)>60)continue;
   r.traverseVisible(m=>{if(!m.layers.mask)return;const lod=choose(m);if(!lod)return;const g=m.geometry;
    m.geometry=lod;swaps.push([m,g]);stats.swaps++;stats.savedTriangles+=(g.index.count-lod.index.count)/3;if(lod===cache.get(g)?.micro)stats.micro++;else if(lod===cache.get(g)?.far)stats.far++;else stats.near++;
   });
  }
 }
 function end(){for(const [m,g] of swaps)m.geometry=g;swaps.length=0;}
 return {prefetch,prepare,choose,begin,end,metrics:()=>({...stats,pack:!!baked274})};
}
