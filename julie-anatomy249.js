// Julie's distinct reference-led NPC sculpt. Reuses the project's licensed
// MakeHuman CC0 human base and skin atlas; never copies a GTA V game asset.
import {JULIE_SCULPT as ORIGINAL} from './julie-sculpt214.js?v=214';
import {SHARON_BODY229 as BODY} from './sharon-body229.js?v=229';
import {SHARON_HEAD229 as HEAD} from './sharon-head229.js?v=229';
import {SHARON_OLD_REST230 as OLD} from './sharon-anatomy230.js?v=230';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mix=(x,y,t)=>x+(y-x)*t;
const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const JULIE_RIG249={shoulder:.184,shoulderY:1.36,upper:.277,lower:.238,hip:.1015,hipY:.82,knee:.39,calf:.38,armSpread:.49,legSpread:.07,headY:1.61};
function torsoY(y){const k=[[0,0],[.045,.05],[.53,.435],[1.015,.82],[1.18,.965],[1.47,1.15],[1.80,1.36],[2.004,1.566]];for(let i=1;i<k.length;i++)if(y<=k[i][0]){let a=k[i-1],b=k[i];return mix(a[1],b[1],(y-a[0])/(b[0]-a[0]));}return 1.566;}
function vertexByBone(T,p,i){
 const R=JULIE_RIG249,a=new T.Vector3(...OLD[i]);
 if(i<2){
  const x=p.x*(.855+.018*bell(p.y,1.25,.20)+.014*bell(p.y,1.75,.16)),y=torsoY(p.y);
  let z=-p.z*(.90+.035*bell(p.y,1.49,.19));
  // Smooth draped cotton silhouette across the chest; prevent anatomical
  // nipple/crease topology from telegraphing through the separate garment.
  const soft=smooth(z,.045,.090)*smooth(y,1.07,1.15)*(1-smooth(y,1.29,1.36))*(1-smooth(Math.abs(x),.105,.160));
  const cloth=.133+.016*bell(y,1.215,.10)-.038*(Math.abs(x)/.17)**2;
  z=mix(z,cloth,soft*.85);
  return new T.Vector3(x,y,z);
 }
 const side=i<=4||i>=8&&i<=10?-1:1;
 let sourceStart,sourceEnd,start,end,reach,radial=1,extension=false;
 if(i>=2&&i<=7){
  const j=side<0?2:5,sp=R.armSpread;
  const shoulder=new T.Vector3(side*R.shoulder,R.shoulderY,0),u=new T.Vector3(side*Math.sin(sp),-Math.cos(sp),0);
  const elbow=shoulder.clone().addScaledVector(u,R.upper),wrist=elbow.clone().addScaledVector(u,R.lower);
  if(i===j){sourceStart=OLD[j];sourceEnd=OLD[j+1];start=shoulder;end=elbow;radial=.91;}
  else if(i===j+1){sourceStart=OLD[j+1];sourceEnd=OLD[j+2];start=elbow;end=wrist;radial=.87;}
  else {sourceStart=OLD[j+2];sourceEnd=OLD[j+1];start=wrist;end=elbow;radial=.87;reach=.89;extension=true;}
 }else{
  const j=side<0?8:11,r=R.legSpread;
  const hip=new T.Vector3(side*R.hip,R.hipY,0),u=new T.Vector3(side*Math.sin(r),-Math.cos(r),0);
  const knee=hip.clone().addScaledVector(u,R.knee),ankle=knee.clone().addScaledVector(u,R.calf);
  if(i===j){sourceStart=OLD[j];sourceEnd=OLD[j+1];start=hip;end=knee;radial=.83;}
  else if(i===j+1){sourceStart=OLD[j+1];sourceEnd=OLD[j+2];start=knee;end=ankle;radial=.89;}
  else {return ankle.clone().add(new T.Vector3((p.x-OLD[i][0])*.84,(p.y-OLD[i][1])*.92,-p.z*.88));}
 }
 const A=new T.Vector3(...sourceStart),B=new T.Vector3(...sourceEnd),d=p.clone().sub(A),dir=B.clone().sub(A),length=dir.length();dir.normalize();
 const dest=end.clone().sub(start),targetLen=dest.length();dest.normalize();
 const h=d.dot(dir),offset=d.addScaledVector(dir,-h);offset.applyQuaternion(new T.Quaternion().setFromUnitVectors(dir,dest)).multiplyScalar(radial);offset.z*=-1;
 return start.clone().addScaledVector(dest,h*(reach??targetLen/length)).add(offset);
}
const boneMap=[0,0,2,3,12,4,5,13,6,7,8,9,10,11];
export function createJulieBody249(T){
 const p0=new Int16Array(bytes(BODY.p).buffer),j0=bytes(BODY.j),w0=bytes(BODY.w),N=p0.length/3;
 const pos=new Float32Array(p0.length),idx=new Uint16Array(bytes(BODY.i).buffer),j=new Uint16Array(j0.length),w=new Float32Array(w0.length),arm=new Float32Array(N);
 const p=new T.Vector3();
 for(let i=0;i<N;i++){
  p.fromArray(p0,i*3).multiplyScalar(.0001);const v=new T.Vector3();let total=0,sc=0;
  for(let k=0;k<4;k++){const n=j0[i*4+k],weight=w0[i*4+k]/255;j[i*4+k]=boneMap[n]??0;w[i*4+k]=weight;if(weight>0){v.addScaledVector(vertexByBone(T,p,n),weight);total+=weight;if(n>=2&&n<=7)sc+=weight;}}
  if(total){v.multiplyScalar(1/total);for(let k=0;k<4;k++)w[i*4+k]/=total;}
  if(v.y<.009)v.y=.009;
  pos.set(v.toArray(),i*3);arm[i]=sc;
 }
 // Reflect the CC0 body's forward axis to the original Julie bone orientation.
 for(let k=0;k<idx.length;k+=3){const a=idx[k+1];idx[k+1]=idx[k+2];idx[k+2]=a;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('skinIndex',new T.BufferAttribute(j,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));g.setAttribute('julieArmWeight',new T.BufferAttribute(arm,1));g.computeBoundingSphere();g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();g.computeBoundingBox();return g;
}
export function julieFacePoint249(x,y,z){
 const front=smooth(z,.025,.11),cheek=bell(Math.abs(x),.064,.035)*bell(y,-.015,.035),
 jaw=bell(y,-.080,.043),nose=bell(x,0,.023)*bell(y,-.014,.035),chin=bell(y,-.102,.033)*bell(x,0,.054);
 // Sculpt a distinct rounded jaw, straighter nasal bridge and fuller cheek.
 return [x*.866*(1+.026*cheek+.042*jaw),y*.885+.0065*chin,z*.870+.0026*cheek*front-.0038*nose*front];
}
export function createJulieFace249(T){
 const p=new Int16Array(bytes(HEAD.p).buffer),out=new Float32Array(p.length);
 for(let i=0;i<p.length;i+=3)out.set(julieFacePoint249(p[i]/10000,p[i+1]/10000,p[i+2]/10000),i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(out,3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(bytes(HEAD.uv).buffer),x=>x/65535),2));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(HEAD.i).buffer),1));g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();
 const lips=new Float32Array(out.length),brow=new Float32Array(out.length);
 for(let i=0;i<out.length;i+=3){const [x,y,z]=out.subarray(i,i+3),f=smooth(z,.027,.082);lips[i+1]=-.0032*bell(x,0,.025)*bell(y,-.056,.013)*f*smooth(-y,.048,.060);brow[i+1]=.0030*bell(Math.abs(x),.039,.021)*bell(y,.043,.018)*f;}
 g.morphAttributes.position=[new T.BufferAttribute(lips,3),new T.BufferAttribute(brow,3)];g.morphTargetsRelative=true;return g;
}
function compactWardrobe(T,full){
 const src=full.index.array,map=new Map(),ids=[],idx=new Uint16Array(src.length);
 for(let i=0;i<src.length;i++){const n=src[i];if(!map.has(n)){map.set(n,ids.length);ids.push(n);}idx[i]=map.get(n);}
 const g=new T.BufferGeometry();
 for(const [key,a] of Object.entries(full.attributes)){if(key==='normal')continue;const arr=new a.array.constructor(ids.length*a.itemSize);for(let n=0;n<ids.length;n++)arr.set(a.array.subarray(ids[n]*a.itemSize,(ids[n]+1)*a.itemSize),n*a.itemSize);g.setAttribute(key,new T.BufferAttribute(arr,a.itemSize,a.normalized));}
 g.setIndex(new T.BufferAttribute(idx,1));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function julieWardrobe249(T,source,kind){
 if(kind===4){
  const data=ORIGINAL.body,p0=new Int16Array(bytes(data.p).buffer),i0=new Uint16Array(bytes(data.i).buffer),j0=bytes(data.j),w0=bytes(data.w),pos=Float32Array.from(p0,v=>v/16000),N=pos.length/3,keep=[];
  const mask=new Float32Array(N),arm=new Float32Array(N);
  for(let i=0;i<N;i++){const y=pos[i*3+1];mask[i]=1-smooth(y,.115,.139);}
  for(let k=0;k<i0.length;k+=3)if(Math.max(mask[i0[k]],mask[i0[k+1]],mask[i0[k+2]])>.04)keep.push(i0[k],i0[k+1],i0[k+2]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('skinIndex',new T.BufferAttribute(Uint16Array.from(j0),4));g.setAttribute('skinWeight',new T.BufferAttribute(Float32Array.from(w0,v=>v/255),4));g.setAttribute('julieArmWeight',new T.BufferAttribute(arm,1));g.setAttribute('julieGarmentMask',new T.BufferAttribute(mask,1));g.setIndex(keep);return compactWardrobe(T,g);
 }
 const g=source.clone(),p=g.attributes.position,n=g.attributes.normal,a=g.attributes.julieArmWeight,idx=source.index.array,keep=[];
 // Actual trimmed shells, fitted to the articulated body. No rigid shape
 // overlays: the fabric vertices share the body's skinning weights.
 const value=i=>{const y=p.getY(i),x=Math.abs(p.getX(i)),arm=smooth(a.getX(i),.10,.70);
  const ay=(y-1.36)*.88233-(x-.184)*.47063;
  if(kind===1){const neck=1.468+.020*smooth(x,.050,.15);return mix(smooth(y,.930,.952)*(1-smooth(y,neck-.011,neck+.011)),smooth(ay,-.22,-.18),arm);}
  if(kind===2)return (1-arm)*(1-smooth(y,.940,.967))*smooth(y+.012*Math.sin(x*15),.686,.716);
  if(kind===3)return (1-arm)*(1-smooth(y,.223,.251))*smooth(y,.10,.118);
  return (1-arm)*(1-smooth(y,.095,.123));
 };
 const mask=new Float32Array(p.count);
 for(let i=0;i<p.count;i++)mask[i]=value(i);
 for(let k=0;k<idx.length;k+=3)if(Math.max(mask[idx[k]],mask[idx[k+1]],mask[idx[k+2]])>.04)keep.push(idx[k],idx[k+1],idx[k+2]);
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),arm=a.getX(i),v=mask[i];
  const fold=kind===1?.0045*bell(y,1.05,.20)*Math.sin(y*57+x*25+z*37):kind===2?.0028*Math.sin(y*68+x*42+z*24):.0014*Math.sin(y*115);
  const ease=kind===1?.0070+.006*bell(y,1.02,.14)*(1-arm):kind===2?.0090:kind===3?.0035:.0090;
  const delta=(ease+fold)*smooth(v,0,.70)+.001;
  p.setXYZ(i,x+n.getX(i)*delta,y+n.getY(i)*delta,z+n.getZ(i)*delta);
 }
 p.needsUpdate=true;g.setIndex(keep);g.setAttribute('julieGarmentMask',new T.BufferAttribute(mask,1));return compactWardrobe(T,g);
}
