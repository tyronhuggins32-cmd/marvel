// Medusa full-body costume pilot, original retarget of licensed CC0
// MakeHuman female anatomy through the existing Julie skeleton. Annual 18
// pp.19–21 influences the fitted yellow and blue clothing, not copied textures.
// Invisible anatomy proxy is used only for geometry; every visible surface
// belongs to the independently fitted suit/gloves/boots/collar.
import {createJulieBody249,JULIE_RIG249 as SRC} from './julie-anatomy249.js?v=249';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t,bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
const SHOULDER=.205,HIP=.094,BODY_Y=.805;
export const CRYSTAL_ANCHORS254=Object.freeze({bodyY:BODY_Y,shoulder:SHOULDER,shoulderY:1.120,elbow:.256,wrist:.205,hip:HIP,hipY:.719,knee:.378,toe:.273,headY:1.260});
function torsoY(y){
 const k=[[0,.005],[.053,.068],[.43,.341],[.82,.719],[.965,.850],[1.15,.992],[1.36,1.12],[1.49,1.193],[1.566,1.214]];
 for(let i=1;i<k.length;i++)if(y<=k[i][0]){const a=k[i-1],b=k[i];return mix(a[1],b[1],clamp((y-a[0])/(b[0]-a[0])));}return 1.214;
}
function boneMaps(T){
 const v=(x,y,z=0)=>new T.Vector3(x,y,z),maps=new Map();
 function segment(index,src,dest,ang,length,radial,depth=radial){maps.set(index,{src,dest,ang,length,radial,depth});}
 for(const s of [-1,1]){
  const ai=s<0?2:4,hi=s<0?6:9,wi=s<0?12:13,a=SRC.armSpread*s,l=SRC.legSpread*s;
  const u=v(Math.sin(a),-Math.cos(a)),ud=v(Math.sin(l),-Math.cos(l));
  const shoulder=v(s*SRC.shoulder,SRC.shoulderY),elbow=shoulder.clone().addScaledVector(u,SRC.upper),wrist=elbow.clone().addScaledVector(u,SRC.lower);
  const targetShoulder=v(s*SHOULDER,1.120),targetElbow=v(s*SHOULDER,.864),targetWrist=v(s*SHOULDER,.659);
  segment(ai,shoulder,targetShoulder,a,.256/SRC.upper,.96,.96);
  segment(ai+1,elbow,targetElbow,a,.205/SRC.lower,.90,.91);
  segment(wi,wrist,targetWrist,a,.93,.91,.94);
  const hip=v(s*SRC.hip,SRC.hipY),knee=hip.clone().addScaledVector(ud,SRC.knee),toe=knee.clone().addScaledVector(ud,SRC.calf);
  const targetHip=v(s*HIP,.719),targetKnee=v(s*HIP,.341),targetToe=v(s*HIP,.068);
  segment(hi,hip,targetHip,l,.378/SRC.knee,.94,.94);
  segment(hi+1,knee,targetKnee,l,.273/SRC.calf,.89,.91);
  segment(hi+2,toe,targetToe,l,.83,.88,.96);
 }
 return maps;
}
function transform(p,index,maps,T){
 const s=maps.get(index);if(!s){
  // Slightly broader shoulder, smooth actual ribcage, narrower distinct
  // Medusa waist and athletic hip versus the Julie reference shape.
  const y=torsoY(p.y),x=p.x*(.97-.050*bell(p.y,.99,.18)+.035*bell(p.y,.84,.12)),z=p.z*(.95+.020*bell(p.y,1.22,.13));
  return new T.Vector3(x,y-BODY_Y,z);
 }
 const q=p.clone().sub(s.src);q.applyAxisAngle(new T.Vector3(0,0,1),-s.ang);q.x*=s.radial;q.y*=s.length;q.z*=s.depth;q.add(s.dest);q.y-=BODY_Y;return q;
}
function retarget(T,source){
 const g=source.clone(),old=source.attributes.position,p=g.attributes.position,j=source.attributes.skinIndex,w=source.attributes.skinWeight,maps=boneMaps(T),v=new T.Vector3();
 for(let i=0;i<old.count;i++){
  const a=new T.Vector3(old.getX(i),old.getY(i),old.getZ(i));v.set(0,0,0);let mass=0;
  for(let k=0;k<4;k++){const b=j.array[i*4+k],f=w.array[i*4+k];if(f>0){v.addScaledVector(transform(a,b,maps,T),f);mass+=f;}}
  if(mass>0)v.multiplyScalar(1/mass);if(v.y+BODY_Y<.006)v.y=.006-BODY_Y;p.setXYZ(i,v.x,v.y,v.z);
 }
 // Smooth only the distal foot envelope to make an actual fitted soft boot
 // rather than fabric telegraphing separate toe shapes.
 const edges=Array.from({length:p.count},()=>new Set()),ix=g.index.array;
 for(let k=0;k<ix.length;k+=3){const a=ix[k],b=ix[k+1],c=ix[k+2];edges[a].add(b).add(c);edges[b].add(a).add(c);edges[c].add(a).add(b);}
 for(let pass=0;pass<4;pass++){const next=p.array.slice();for(let i=0;i<p.count;i++){const y=p.getY(i)+BODY_Y,z=p.getZ(i);if(y>.115||z<.045||edges[i].size<1)continue;let s=[0,0,0];for(const a of edges[i]){s[0]+=p.getX(a);s[1]+=p.getY(a);s[2]+=p.getZ(a);}const q=.51*(1-smooth(y,.045,.115))*smooth(z,.045,.088),n=edges[i].size;next[i*3]=mix(p.getX(i),s[0]/n,q);next[i*3+1]=Math.max(.006-BODY_Y,mix(p.getY(i),s[1]/n,q));next[i*3+2]=mix(p.getZ(i),s[2]/n,q);}p.array.set(next);}
 p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();return g;
}
function compact(T,geo,index){
 const list=[],m=new Map(),ix=new Uint16Array(index.length);for(let i=0;i<index.length;i++){const k=index[i];if(!m.has(k)){m.set(k,list.length);list.push(k);}ix[i]=m.get(k);}
 const g=new T.BufferGeometry();for(const [key,a] of Object.entries(geo.attributes)){const out=new a.array.constructor(list.length*a.itemSize);for(let i=0;i<list.length;i++)out.set(a.array.subarray(list[i]*a.itemSize,(list[i]+1)*a.itemSize),i*a.itemSize);g.setAttribute(key,new T.BufferAttribute(out,a.itemSize,a.normalized));}g.setIndex(new T.BufferAttribute(ix,1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function garmentMasks(src,dst,i){
 const x=Math.abs(src.getX(i)),y=src.getY(i),z=src.getZ(i),X=Math.abs(dst.getX(i)),Y=dst.getY(i),Z=dst.getZ(i);
 const armDistance=(x-SRC.shoulder)*Math.sin(SRC.armSpread)+(SRC.shoulderY-y)*Math.cos(SRC.armSpread);
 // Arms/hands are strongly distinguished by source weights elsewhere; this
 // geometric approximation is only used for the fitted neckline overlay.
 const collarLine=.357+.20*X;
 const collar=(1-smooth(Math.abs(Y-collarLine),.010,.021))*(1-smooth(X,.104,.133))*(1-smooth(Y,.400,.413));
 return {armDistance,collar};
}
// A continuous shaped boot forefoot overlays the anatomical toes. Its broad
// closed toe and thick sole are animated with the existing ankle/toe bone.
function bootForefoot(T,base){
 const rings=[[.025,.031,.051,.083],[.049,.040,.045,.073],[.078,.047,.038,.068],[.110,.049,.037,.063],[.141,.046,.036,.057],[.162,.035,.035,.052],[.179,.009,.037,.047],[.181,.001,.041,.043]],N=24;
 const attrs=Object.fromEntries(Object.entries(base.attributes).map(([k,a])=>[k,Array.from(a.array)])),index=Array.from(base.index.array);
 for(const side of [-1,1]){
  const offset=attrs.position.length/3,bone=side<0?8:11;
  for(const [z,w,floor,top] of rings)for(let j=0;j<N;j++){
   const a=j/N*Math.PI*2,x=side*.099+w*Math.cos(a),y=floor+(top-floor)*Math.pow((Math.sin(a)+1)*.5,.78)-BODY_Y;
   for(const [key,attr] of Object.entries(base.attributes)){
    let v=Array(attr.itemSize).fill(0);if(key==='position'||key==='clothReference254')v=[x,y,z];else if(key==='normal')v=[Math.cos(a),Math.sin(a),0];else if(key==='skinIndex')v=[bone,0,0,0];else if(key==='skinWeight')v=[1,0,0,0];else if(key==='garmentMask254')v=[1];else if(key==='clothSourceY254')v=[.045];attrs[key].push(...v);
   }
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){const a=offset+i*N+j,b=offset+i*N+(j+1)%N,c=a+N,d=b+N;index.push(a,c,b,b,c,d);}
 }
 const g=new T.BufferGeometry();for(const [key,a] of Object.entries(base.attributes))g.setAttribute(key,new T.BufferAttribute(new a.array.constructor(attrs[key]),a.itemSize,a.normalized));g.setIndex(index);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function buildShells(T){
 const src=createJulieBody249(T),body=retarget(T,src),p=body.attributes.position,n=body.attributes.normal,old=src.attributes.position,arm=src.attributes.julieArmWeight,idx=body.index.array;
 const layers=[];
 for(let k=0;k<4;k++){
  const g=body.clone(),q=g.attributes.position,mask=new Float32Array(p.count),colors=[],keep=[];
  for(let i=0;i<p.count;i++){
   const a=arm.getX(i),y=old.getY(i),x=Math.abs(p.getX(i)),Y=p.getY(i),z=p.getZ(i),d=garmentMasks(old,p,i),glove=smooth(a,.32,.75)*smooth(d.armDistance,.245,.271),boot=(1-smooth(a,.15,.50))*(1-smooth(y,.437,.468));
   const neck=1-smooth(Y,.399,.417),suit=(1-glove)*(1-boot)*neck*smooth(Y,-.007,.035);
   const footFade=1-smooth(z,.069,.084)*(1-smooth(Y+BODY_Y,.086,.111));const v=k===0?suit:k===1?glove:k===2?boot*footFade*(1-smooth(Y,-.42,-.39)):d.collar*neck;
   mask[i]=v;const ease=k===0?.0041+.0011*Math.sin(Y*66+x*31+z*18):k===1?.007:k===2?.009+.0008*Math.sin(Y*125):.0085;
   const amount=ease*smooth(v,0,.55)+.001;
   q.setXYZ(i,p.getX(i)+n.getX(i)*amount,p.getY(i)+n.getY(i)*amount,p.getZ(i)+n.getZ(i)*amount);
   colors.push(k,k,k);
  }
  for(let i=0;i<idx.length;i+=3)if(Math.max(mask[idx[i]],mask[idx[i+1]],mask[idx[i+2]])>.025)keep.push(idx[i],idx[i+1],idx[i+2]);
  q.needsUpdate=true;g.setAttribute('garmentMask254',new T.BufferAttribute(mask,1));g.setAttribute('clothReference254',p.clone());g.setAttribute('clothArm254',arm.clone());g.setAttribute('clothSourceY254',new T.BufferAttribute(Float32Array.from({length:p.count},(_,i)=>old.getY(i)),1));g.computeVertexNormals();
  let compacted=compact(T,g,keep);if(k===2){const toe=bootForefoot(T,compacted);compacted.dispose();compacted=toe;}compacted.userData.layer=['Fitted violet ceremonial bodice','Independent violet gloves','Independent violet boots','Separate silver neckline trim'][k];layers.push(compacted);g.dispose();
 }
 src.dispose();body.dispose();return layers;
}
function material(T,k){
 const m=new T.MeshStandardMaterial({color:k===0?0x88287b:k===1?0x792572:k===2?0x4f1b52:0xb7cbda,roughness:k===0?.80:k===2?.64:.72,metalness:0,side:T.DoubleSide});m.name=['Fine woven violet gown bodice','Tailored violet gloves','Flexible violet leather shoes','Raised ceremonial collar'][k];
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float garmentMask254;attribute vec3 clothReference254;attribute float clothArm254;attribute float clothSourceY254;varying float vMask254,vArm254,vSourceY254;varying vec3 vCloth254;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMask254=garmentMask254;vCloth254=clothReference254;vArm254=clothArm254;vSourceY254=clothSourceY254;');
  s.fragmentShader='varying float vMask254,vArm254,vSourceY254;varying vec3 vCloth254;float ce(float x,float w){return 1.-smoothstep(w,w+.003,abs(x));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    if(vMask254<${k===3?'.50':'.478'})discard;
    vec3 p=vCloth254;float x=abs(p.x),y=p.y,z=p.z,front=smoothstep(.035,.093,z),arm=smoothstep(.14,.62,vArm254),grain=sin(p.x*580.+p.z*460.)*sin(p.y*630.-p.z*340.),fade=1.-smoothstep(.8,2.6,length(fwidth(p*580.)));vec3 col=diffuseColor.rgb*(1.+.035*grain*fade);
    ${k===0?`
    // Comic-reference blue chevron, belt and two smooth diamond clasps are
    // applied onto the actual fitted material, not floating geometry.
    float belt=ce(y-.071,.010)*(1.-arm);
    float vline=ce(y-(-.051+.48*x),.007)*front*(1.-arm)*smoothstep(.032,.061,x)*(1.-smoothstep(.147,.164,x));
    float backV=ce(y-(-.012+.23*x),.005)*(1.-front)*(1.-arm)*smoothstep(.026,.044,x)*(1.-smoothstep(.14,.16,x));
    float diamond=1.-smoothstep(.94,1.08,abs(x-.022)/.024+abs(y-.074)/.017);diamond*=front*(1.-arm);
    vec3 silver=vec3(.46,.52,.54);col=mix(col,silver,belt);
    float seam=ce(x-.118-.016*sin(y*5.),.0015)*front*(1.-arm)*smoothstep(-.36,-.26,y)*(1.-smoothstep(.22,.34,y));
    float fold=sin(y*88.+x*27.+z*46.)*exp(-pow((y-.02)/.11,2.));
    col*=1.-.09*seam+.028*fold;
    `:k===1?`
    float seam=ce(z+.025,.002)*arm;col*=1.-.10*seam;
    `:k===2?`
    float welt=ce(vSourceY254-.445,.006);col*=1.-.16*welt;
    float sole=1.-smoothstep(.009,.030,y+.805);col=mix(col,col*.48,sole);float fold=sin(y*114.)*exp(-pow((vSourceY254-.115)/.06,2.));col*=1.+.045*fold;
    `:`col*=1.+.06*sin(y*230.+x*145.);`}
    diffuseColor.rgb=col;
  `);
 };m.customProgramCacheKey=()=> 'medusaCouture254-'+k;return m;
}
const cache=new WeakMap();
export function createMedusaCouture254(T,body,head,arms,legs){
 let geometries=cache.get(T);if(!geometries){geometries=buildShells(T);cache.set(T,geometries);}
 // Source Julie bone indices retain dedicated wrists and ankles; current
 // Inhuman handles occupy the exact same functional contract.
 const bones=[body,head,arms[0].shoulder,arms[0].elbow,arms[1].shoulder,arms[1].elbow,legs[0].hip,legs[0].knee,legs[0].toe,legs[1].hip,legs[1].knee,legs[1].toe,arms[0].hand,arms[1].hand];
 body.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones);
 const meshes=geometries.map((g,k)=>{const mesh=new T.SkinnedMesh(g,material(T,k));mesh.name=g.userData.layer;mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;body.add(mesh);body.updateWorldMatrix(true,true);mesh.bind(skeleton);return mesh;});
 // A separate continuous floor-length skirt is carried by pelvis and hip
 // anchors. No rigid hip rings or skirt panels intersect the fitted bodice.
 const gp=[],gi=[],gw=[],gix=[],R=48,N=22;
 for(let j=0;j<=N;j++)for(let k=0;k<=R;k++){
  const t=j/N,a=k/R*Math.PI*2,fold=Math.sin(a*9+.60*t)*(.002+.017*t),r=.157+.133*t*t+fold,depth=.115+.085*t*t+fold*.75;
  const x=Math.sin(a)*r,y=.091-.879*t+.009*Math.sin(a*9)*t*t,z=Math.cos(a)*depth;
  gp.push(x,y,z);const hip=x<0?6:9,blend=.08*smooth(t,.06,.44)*(1-smooth(t,.79,1));gi.push(0,hip,0,0);gw.push(1-blend,blend,0,0);
 }
 for(let j=0;j<N;j++)for(let k=0;k<R;k++){const a=j*(R+1)+k,b=a+1,c=a+R+1,d=c+1;gix.push(a,b,c,b,d,c);}
 const skirtG=new T.BufferGeometry();skirtG.setAttribute('position',new T.Float32BufferAttribute(gp,3));skirtG.setAttribute('skinIndex',new T.Uint16BufferAttribute(gi,4));skirtG.setAttribute('skinWeight',new T.Float32BufferAttribute(gw,4));skirtG.setIndex(gix);skirtG.computeVertexNormals();skirtG.computeBoundingSphere();const skirtM=new T.MeshStandardMaterial({color:0x4f1b52,roughness:.72,side:T.DoubleSide});skirtM.onBeforeCompile=s=>{s.vertexShader='varying vec3 vMedSilk;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMedSilk=position;');s.fragmentShader='varying vec3 vMedSilk;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat yarn=sin(vMedSilk.y*510.+vMedSilk.z*120.)*sin(vMedSilk.x*500.);diffuseColor.rgb*=1.+.025*yarn;');};skirtM.customProgramCacheKey=()=> 'medusaSilk254';const skirt=new T.SkinnedMesh(skirtG,skirtM);skirt.name='Continuous folded royal wedding skirt';skirt.frustumCulled=false;skirt.castShadow=skirt.receiveShadow=true;body.add(skirt);body.updateWorldMatrix(true,true);skirt.bind(skeleton);meshes.push(skirt);
 return {skeleton,meshes};
}
