// Error-bounded geometry LOD built off the main thread. Original skin weights,
// UVs, normals, morph targets and full near-field index buffers are preserved.
export function createMeshLod271(T){
 const records=new WeakMap(),pending=new Map(),queue=[],swaps=[];let worker=null,disabled=false,serial=0,running=0;
 const stats={requests:0,ready:0,swaps:0,trianglesSaved:0};
 function pump(){
  if(disabled||running>=2||!queue.length)return;
  if(!worker){try{worker=new Worker(new URL('./mesh-lod-worker271.js?v=271',import.meta.url),{type:'module'});worker.onmessage=({data})=>{running--;const item=pending.get(data.id);pending.delete(data.id);if(item&&data.index&&data.index.length<item.source.index.count*.87){
     const g=new T.BufferGeometry();for(const [k,a] of Object.entries(item.source.attributes))g.setAttribute(k,a);g.morphAttributes=item.source.morphAttributes;g.morphTargetsRelative=item.source.morphTargetsRelative;g.setIndex(new T.BufferAttribute(item.source.attributes.position.count>65535?data.index:Uint16Array.from(data.index),1));g.boundingSphere=item.source.boundingSphere?.clone()??null;g.boundingBox=item.source.boundingBox?.clone()??null;item.lod=g;stats.ready++;
    }pump();};worker.onerror=()=>{disabled=true;queue.length=0;pending.clear();worker?.terminate();};}catch{disabled=true;return;}}
  const item=queue.shift(),g=item.source,id=++serial;const pos=g.attributes.position,index=Uint32Array.from(g.index.array),position=Float32Array.from(pos.array);
  // Preserve visible attributes and weight seams. The selected indices
  // reference the ORIGINAL vertices so skinning and morph animation continue.
  const attrs=[],weights=[];
  for(const [key,w] of [['normal',.10],['uv',.05],['color',.10],['skinWeight',.8],['skinIndex',.025]]){const a=g.attributes[key];if(!a||a.isInterleavedBufferAttribute)continue;attrs.push(a);for(let i=0;i<a.itemSize;i++)weights.push(w);}
  let attributes=null;if(weights.length){attributes=new Float32Array(pos.count*weights.length);for(let i=0;i<pos.count;i++){let offset=i*weights.length;for(const a of attrs)for(let j=0;j<a.itemSize;j++)attributes[offset++]=a.array[i*a.itemSize+j];}}
  pending.set(id,item);running++;stats.requests++;worker.postMessage({id,index,position,attributes,stride:weights.length,weights},[index.buffer,position.buffer,...(attributes?[attributes.buffer]:[])]);if(running<2)pump();
 }
 function use(mesh){
  const source=mesh.geometry;
  if(disabled||!source?.index||source.index.count<6000||source.attributes.position.isInterleavedBufferAttribute||Array.isArray(mesh.material)||source.drawRange.count!==Infinity||source.groups.length>1&&Array.isArray(mesh.material))return;
  let item=records.get(source);if(!item){item={source,lod:null};records.set(source,item);if(queue.length<36){queue.push(item);pump();}}
  if(item.lod){mesh.geometry=item.lod;swaps.push([mesh,source]);stats.swaps++;stats.trianglesSaved+=(source.index.count-item.lod.index.count)/3;}
 }
 function begin(){stats.swaps=0;stats.trianglesSaved=0;}
 function end(){for(const [m,g] of swaps)m.geometry=g;swaps.length=0;}
 return {begin,use,end,metrics:()=>({...stats})};
}
