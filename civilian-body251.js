// Gold-blouse civilian anatomy pilot. Retargeted from the project's existing
// authorized MakeHuman female source via Julie's validated visual-only rig.
// The civilian skeleton reuses the same twelve motion handles; all physics,
// collision, controller, navigation and actor selection stay outside this file.
import {createJulieBody249,julieWardrobe249,JULIE_RIG249} from './julie-anatomy249.js?v=249';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
export const CIVILIAN_BODY251_RIG=Object.freeze({...JULIE_RIG249});
let cache=new WeakMap();
function compact(T,geo,idx){const src=idx,map=new Map(),ids=[],newIndex=new Uint16Array(src.length);for(let i=0;i<src.length;i++){const k=src[i];if(!map.has(k)){map.set(k,ids.length);ids.push(k)}newIndex[i]=map.get(k);}
 const g=new T.BufferGeometry();for(const [name,a] of Object.entries(geo.attributes)){if(name==='normal')continue;const arr=new a.array.constructor(ids.length*a.itemSize);for(let j=0;j<ids.length;j++)arr.set(a.array.subarray(ids[j]*a.itemSize,(ids[j]+1)*a.itemSize),j*a.itemSize);g.setAttribute(name,new T.BufferAttribute(arr,a.itemSize,a.normalized));}g.setIndex(new T.BufferAttribute(newIndex,1));g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();g.userData.sourceVertex=ids;return g;}
function masks(x,y,z,arm){
 const a=smooth(.12,.72,arm),ay=(y-1.36)*.88233-(Math.abs(x)-.184)*.47063;
 const collar=1.457+.021*smooth(.050,.15,Math.abs(x));
 return [mix(smooth(.914,.936,y)*(1-smooth(collar-.009,collar+.010,y)),smooth(-.266,-.239,ay),a),(1-a)*(1-smooth(.942,.963,y))*smooth(.108,.136,y),(1-a)*(1-smooth(.106,.134,y))];
}
function shellEase(x,y,z,a,kind){
 if(kind===0){
  // Slightly loose woven blouse around waist and shoulder; draped sleeves.
  const folds=.0030*Math.sin(y*55+x*31+z*29)*bell(y,1.035,.18)*(1-a)+.0018*Math.sin(y*80+x*64+z*21)*a;
  return .0095+.0055*bell(y,1.04,.18)*(1-a)+.0035*bell(y,1.25,.10)*(1-a)+.0070*bell(y,.938,.046)*(1-a)+folds;
 }
 if(kind===1){const folds=.0025*Math.sin(y*64+x*35+z*19)*bell(y,.49,.28)+.0018*Math.sin(y*91-z*20)*bell(y,.17,.088);return .0095+.0045*bell(y,.76,.18)+folds;}
 return .010;
}
export function createCivilianBody251(T){
 if(cache.has(T))return cache.get(T);
 const body=createJulieBody249(T),p=body.attributes.position,ar=body.attributes.julieArmWeight,si=body.attributes.skinIndex,sw=body.attributes.skinWeight;
 // Hands keep the source anatomical fingers but inherit the same elbow
 // drivers as other generic civilians. No new movement state or controller.
 for(let i=0;i<p.count;i++){const j=Array.from(si.array.subarray(i*4,i*4+4),v=>v===12?3:v===13?5:v),w=Array.from(sw.array.subarray(i*4,i*4+4)),sum=new Map();for(let k=0;k<4;k++)if(w[k]>0)sum.set(j[k],(sum.get(j[k])||0)+w[k]);const q=[...sum].sort((a,b)=>b[1]-a[1]);while(q.length<4)q.push([0,0]);const norm=q.reduce((s,x)=>s+x[1],0)||1;si.setXYZW(i,...q.map(x=>x[0]));sw.setXYZW(i,...q.map(x=>x[1]/norm));}
 si.needsUpdate=sw.needsUpdate=true;
 const n=body.attributes.normal,idx=body.index.array;
 const shellMasks=[new Float32Array(p.count),new Float32Array(p.count)],proxy=body.clone(),pr=proxy.attributes.position;
 for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j),z=p.getZ(j),a=ar.getX(j),m=masks(x,y,z,a);for(let k=0;k<2;k++)shellMasks[k][j]=m[k];const s0=shellEase(x,y,z,a,0)*smooth(0,.65,m[0]),s1=shellEase(x,y,z,a,1)*smooth(0,.65,m[1]),ease=Math.max(s0,s1);pr.setXYZ(j,x+n.getX(j)*ease,y+n.getY(j)*ease,z+n.getZ(j)*ease);}
 pr.needsUpdate=true;proxy.computeVertexNormals();proxy.computeBoundingBox();proxy.computeBoundingSphere();
 const layers=[];
 for(let k=0;k<2;k++){
  const full=body.clone(),v=full.attributes.position,mask=shellMasks[k],keep=[];
  for(let j=0;j<idx.length;j+=3)if(Math.max(mask[idx[j]],mask[idx[j+1]],mask[idx[j+2]])>.025)keep.push(idx[j],idx[j+1],idx[j+2]);
  for(let j=0;j<p.count;j++){let x=p.getX(j),y=p.getY(j),z=p.getZ(j),a=ar.getX(j);const ease=.001+shellEase(x,y,z,a,k)*smooth(0,.65,mask[j]);v.setXYZ(j,x+n.getX(j)*ease,y+n.getY(j)*ease,z+n.getZ(j)*ease);}
  v.needsUpdate=true;full.setAttribute('civilianGarmentMask251',new T.BufferAttribute(mask,1));let g=compact(T,full,keep);g.userData.layer=k===0?'woven blouse':'tailored full trousers';layers.push(g);full.dispose();
 }
 // Existing validated Julie period-shoe sculpt; recolor dark without changing
 // its skin weights or gait. It shares the same ankle/foot bone anchors.
 const shoes=julieWardrobe249(T,body,4);shoes.setAttribute('civilianGarmentMask251',shoes.attributes.julieGarmentMask.clone());shoes.userData.layer='separate fitted shoes';layers.push(shoes);
 const result={body,proxy,layers};cache.set(T,result);return result;
}
const rgb=(T,h)=>{const c=new T.Color(h);return `vec3(${c.r.toFixed(6)},${c.g.toFixed(6)},${c.b.toFixed(6)})`};
export function civilianGarmentMaterial251(T,kind,style,attilan){
 const color=kind===0?style[3]:kind===1?style[4]:style[5],mat=new T.MeshStandardMaterial({color,roughness:kind===2?.65:.83,metalness:0});mat.name=['Separate fitted yellow cloth blouse','Separate woven blue trousers','Separate fitted shoe shell'][kind];
 mat.onBeforeCompile=s=>{
  s.vertexShader='attribute float civilianGarmentMask251; varying vec3 cv; varying float gm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncv=position;gm=civilianGarmentMask251;');
  const ls=['#include <color_fragment>','if(gm<.52)discard;','vec3 p=cv;float y=p.y,x=abs(p.x),z=p.z,front=smoothstep(.025,.090,z);vec3 c=diffuseColor.rgb;float weave=sin(x*800.+z*390.)*sin(y*855.-z*340.);float wf=1.-smoothstep(.7,2.7,length(fwidth(p*750.)));c*=1.+.027*weave*wf;'];
  if(kind===0){ls.push('float ay=(y-1.36)*.88233-(x-.184)*.47063;', 'float fold=sin(y*44.+x*26.+z*24.)*G(y,1.025,.15);c*=1.+.050*fold;','float cuff=L(ay+.248,.007)*smoothstep(.186,.23,x),neck=L(y-(1.455+.021*smoothstep(.05,.15,x)),.005)*(1.-smoothstep(.07,.14,x));','c=mix(c,'+rgb(T,style[8])+',max(cuff,neck)*.74);float seam=L(x-.115,.002)*front*G(y,1.15,.14);c*=1.-.11*seam;float bound=L(y-.946,.017);c=mix(c,'+rgb(T,style[9])+',bound*.98);');if(attilan)ls.push('float sash=L(y-(1.22+.24*x),.010)*front*smoothstep(.047,.066,x);c=mix(c,'+rgb(T,style[8])+',sash*.52);');}
  else if(kind===1)ls.push('float crease=L(x-.091,.003)*front*smoothstep(.21,.34,y)*(1.-smoothstep(.73,.88,y));c*=1.-.15*crease;','float fold=sin(y*80.+z*37.)*(G(y,.49,.085)+.7*G(y,.18,.11));c*=1.+.072*fold;','float welt=L(y-.119,.004);c*=1.-.12*welt;float waist=L(y-.946,.017);c=mix(c,'+rgb(T,style[9])+',waist*.98);');
  else ls.push('float sole=1.-smoothstep(.023,.038,y),welt=L(y-.041,.004);c=mix(c,c*.48,sole);c=mix(c,c*.70,welt);float toe=G(y,.07,.027)*smoothstep(.085,.14,z);c*=1.+.08*toe;');
  ls.push('diffuseColor.rgb=c;');s.fragmentShader='varying vec3 cv; varying float gm;\nfloat G(float v,float m,float w){return exp(-pow((v-m)/w,2.));}\nfloat L(float t,float w){return 1.-smoothstep(w,w+.003,abs(t));}\n'+s.fragmentShader.replace('#include <color_fragment>',ls.join('\n'));
 };
 mat.customProgramCacheKey=()=>`civilian-shell251-${kind}-${color}-${attilan}`;return mat;
}
