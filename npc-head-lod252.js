// Distance detail for licensed subdivided male head meshes. Near portraits keep
// the complete original mesh; distant drawables use verified original quad
// corners with the same UV islands, weights of facial morphs, and materials.
// No NPC movement, animation state, or gameplay object is changed.
export const NPC_HEAD_DETAIL252=Object.freeze({near:6.0,mobileNear:4.8,hysteresis:.14});
const reductions=new WeakMap();
function copyAttribute(T,a,ids){
 const out=new a.array.constructor(ids.length*a.itemSize);
 for(let i=0;i<ids.length;i++)for(let j=0;j<a.itemSize;j++)out[i*a.itemSize+j]=a.array[ids[i]*a.itemSize+j];
 const attr=new T.BufferAttribute(out,a.itemSize,a.normalized);attr.name=a.name;return attr;
}
export function reducedHeadGeometry252(T,original){
 if(reductions.has(original))return reductions.get(original);
 const ix=original.index?.array,position=original.attributes.position;
 if(!ix||position.count<16000||ix.length%24!==0){reductions.set(original,null);return null;}
 const chosen=[],ids=[],remap=new Map();
 for(let k=0;k<ix.length;k+=24){
  const a=ix[k],ab=ix[k+1],mid=ix[k+2],da=ix[k+5],b=ix[k+6],bc=ix[k+7],c=ix[k+12],cd=ix[k+13],d=ix[k+18];
  const expected=[a,ab,mid,a,mid,da,b,bc,mid,b,mid,ab,c,cd,mid,c,mid,bc,d,da,mid,d,mid,cd];
  if(expected.some((v,j)=>v!==ix[k+j])){reductions.set(original,null);return null;}
  for(const source of [a,b,c,a,c,d]){
   if(!remap.has(source)){remap.set(source,ids.length);ids.push(source);}
   chosen.push(remap.get(source));
  }
 }
 const lower=new T.BufferGeometry();
 for(const [key,value] of Object.entries(original.attributes))lower.setAttribute(key,copyAttribute(T,value,ids));
 for(const [key,values] of Object.entries(original.morphAttributes))lower.morphAttributes[key]=values.map(a=>copyAttribute(T,a,ids));
 lower.morphTargetsRelative=original.morphTargetsRelative;
 lower.setIndex(new T.BufferAttribute(ids.length>65535?Uint32Array.from(chosen):Uint16Array.from(chosen),1));
 lower.computeBoundingBox();lower.computeBoundingSphere();lower.userData.npcHeadDetail252={original:position.count,far:ids.length,originalTriangles:ix.length/3,farTriangles:chosen.length/3};
 reductions.set(original,lower);return lower;
}
export function attachNpcHeadLod252(T,parent,face,{mobile=false}={}){
 if(!face||face.parent!==parent)return null;
 const far=reducedHeadGeometry252(T,face.geometry);if(!far)return null;
 const lod=new T.LOD();lod.name='Civilian face distance detail';lod.userData.npcHeadDetail252=far.userData.npcHeadDetail252;
 const alternate=new T.Mesh(far,face.material);
 alternate.position.copy(face.position);alternate.quaternion.copy(face.quaternion);alternate.scale.copy(face.scale);
 alternate.castShadow=face.castShadow;alternate.receiveShadow=face.receiveShadow;alternate.frustumCulled=face.frustumCulled;
 alternate.name=face.name+' distant detail';alternate.userData={...face.userData,farHead252:true};
 if(face.morphTargetInfluences){alternate.morphTargetInfluences=face.morphTargetInfluences;alternate.morphTargetDictionary=face.morphTargetDictionary;}
 parent.remove(face);parent.add(lod);
 lod.addLevel(face,0);lod.addLevel(alternate,mobile?NPC_HEAD_DETAIL252.mobileNear:NPC_HEAD_DETAIL252.near,NPC_HEAD_DETAIL252.hysteresis);
 alternate.visible=false;
 return lod;
}
