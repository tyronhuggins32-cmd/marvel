// Render-only spring deformation. Uniforms are just four/eight vectors;
// the vertex shader uses the same bounded rest-normal collision projection
// as the CPU fallback. No position/normal buffer is re-uploaded each frame.
export function bindGpuSecondary275(T,record,{kind,groom=false,neckGuard,max,springs}){
 const mesh=record.mesh,source=mesh.material;if(!source||Array.isArray(source)||!(source.isMeshStandardMaterial||source.isMeshBasicMaterial))return null;
 const {geo,p,rest,normal,weights,zone,zoneNext,zoneBlend,pattern,variants}=record,n=p.count;
 const data=new Float32Array(n*4),extra=new Float32Array(n*2);
 for(let i=0;i<n;i++){data[i*4]=weights[i];data[i*4+1]=zone[i];data[i*4+2]=zoneNext?.[i]??zone[i];data[i*4+3]=zoneBlend?.[i]??0;extra[i*2]=Math.abs(pattern[i]);extra[i*2+1]=kind==='hair'&&neckGuard!==undefined&&rest[i*3+1]<neckGuard?1:0;}
 geo.setAttribute('secondaryNormal275',new T.BufferAttribute(normal,3));
 geo.setAttribute('secondaryData275',new T.BufferAttribute(data,4));
 geo.setAttribute('secondaryExtra275',new T.BufferAttribute(extra,2));
 const values=Array.from({length:8},()=>new T.Vector3()),uniform={value:values},old=source.onBeforeCompile,oldKey=source.customProgramCacheKey(),material=source.clone();
 const header=`
 attribute vec3 secondaryNormal275;
 attribute vec4 secondaryData275;
 attribute vec2 secondaryExtra275;
 uniform vec3 secondarySprings275[8];
 vec3 secondaryOffset275(){
  vec3 n=secondaryNormal275;
  vec3 d=mix(secondarySprings275[int(secondaryData275.y+.5)],secondarySprings275[int(secondaryData275.z+.5)],secondaryData275.w)*secondaryData275.x;
  ${kind==='cloth'?'float amplitude=(abs(d.x)+abs(d.y)+abs(d.z))*.42*(.40+.60*secondaryExtra275.x); d+=n*amplitude;':'d.y-=secondaryData275.x*min(.003,abs(d.x)*.16+abs(d.z)*.12);'}
  bool collar=secondaryExtra275.y>.5;
  if(collar)d.y=max(d.y,-.003);
  float q=dot(d,n);
  if(q<0.){if(collar){float lateral=n.x*n.x+n.z*n.z;if(lateral>1e-6){d.x-=q*n.x/lateral;d.z-=q*n.z/lateral;}else d=vec3(0.);}else d-=q*n;}
  float len=length(d);return len>${Number(max).toFixed(6)}?d*(${Number(max).toFixed(6)}/len):d;
 }
 `;
 material.onBeforeCompile=function(shader,renderer){old.call(this,shader,renderer);shader.uniforms.secondarySprings275=uniform;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+header).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += secondaryOffset275();');};
 material.customProgramCacheKey=()=>oldKey+':secondary275:'+kind+':'+max;
 mesh.material=material;
 // Mesh depth silhouette follows the same bounded displacement.
 if(mesh.castShadow){const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});depth.onBeforeCompile=shader=>{shader.uniforms.secondarySprings275=uniform;shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+header).replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += secondaryOffset275();');};depth.customProgramCacheKey=()=> 'secondary275-depth:'+kind+':'+max;mesh.customDepthMaterial=depth;}
 let previousMode=Symbol(),peak=0,changed=0;const temp=new T.Vector3();
 function update(mode){for(let i=0;i<springs.length;i++)values[i].fromArray(springs[i].x);
  if(mode!==previousMode){previousMode=mode;const mask=variants?.[mode]||weights;for(let i=0;i<n;i++)data[i*4]=mask[i];geo.attributes.secondaryData275.needsUpdate=true;}
  // Representative diagnostic, not a CPU mesh rewrite.
  peak=0;changed=0;const stride=Math.max(1,Math.floor(n/64));
  for(let i=0;i<n;i+=stride){temp.copy(values[zone[i]]).lerp(values[zoneNext?.[i]??zone[i]],zoneBlend?.[i]??0).multiplyScalar(data[i*4]);const len=Math.min(max,temp.length());peak=Math.max(peak,len);if(len>1e-5)changed++;}
 }
 return {update,metrics:()=>({peak,changed,backend:'gpu'})};
}
