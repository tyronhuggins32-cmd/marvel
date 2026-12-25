// Black Bolt ceremonial costume: retarget the existing licensed CC0 male
// County garment/hand geometry to the unchanged royal 14-joint pose contract.
// No gameplay or movement changes; head, cowl and cape remain existing assets.
import {createCountyBody251} from './county-body251.js?v=253';
import {COUNTY_PEOPLE_DATA} from './county-people-data207.js?v=214';
const S=COUNTY_PEOPLE_DATA[2].shape, B=.805, W=1.12, H=.094*W, A=.205*W;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(x,a,b)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
function torsoY(y){const k=[[0,.006],[.055,.068],[.43,.341],[.82,.719],[.965,.849],[1.15,.989],[1.36,1.120],[1.49,1.205],[1.58,1.247]];for(let i=1;i<k.length;i++)if(y<=k[i][0]){const a=k[i-1],b=k[i];return mix(a[1],b[1],clamp((y-a[0])/(b[0]-a[0])));}return 1.247;}
function rigMaps(T){
 const v=(x,y,z=0)=>new T.Vector3(x,y,z),maps=new Map();
 for(const s of [-1,1]){
  const arm=s<0?2:4,hip=s<0?6:9,ang=s*.49,leg=s*.07,u=v(Math.sin(ang),-Math.cos(ang)),q=v(Math.sin(leg),-Math.cos(leg));
  const shoulder=v(s*S.shoulder,1.36),elbow=shoulder.clone().addScaledVector(u,.266),wrist=elbow.clone().addScaledVector(u,.248);
  const ta=v(s*A,1.12),te=v(s*A,.864),tw=v(s*A,.659);
  const thigh=v(s*S.hip*.57,.82),knee=thigh.clone().addScaledVector(q,.39),toe=knee.clone().addScaledVector(q,.38);
  const th=v(s*H,.719),tk=v(s*H,.341),tt=v(s*H,.068);
  maps.set(arm,{p:shoulder,q:ta,ang,scale:[1.02,.256/.266,1.03]});
  maps.set(arm+1,{p:elbow,q:te,ang,scale:[.98,.205/.248,.98],wrist,tw,hand:s<0?12:13,u});
  maps.set(hip,{p:thigh,q:th,ang:leg,scale:[.92,.378/.39,.90]});
  maps.set(hip+1,{p:knee,q:tk,ang:leg,scale:[.84,.273/.38,.88]});
  maps.set(hip+2,{p:toe,q:tt,ang:leg,scale:[.91,.90,.93]});
 }
 return maps;
}
function transform(T,p,b,maps){
 const s=maps.get(b);if(!s){const x=p.x*(1.01-.12*Math.exp(-(((p.y-1.02)/.17)**2))),z=p.z*(1.02-.055*Math.exp(-(((p.y-1.02)/.15)**2)));return {v:new T.Vector3(x,torsoY(p.y)-B,z),hand:0};}
 let f=s.hand?smooth(p.clone().sub(s.wrist).dot(s.u),-.030,.024):0;
 const q=p.clone().sub(s.p).applyAxisAngle(new T.Vector3(0,0,1),-s.ang);q.set(q.x*s.scale[0],q.y*s.scale[1],q.z*s.scale[2]);q.add(s.q);
 if(f>0){const h=p.clone().sub(s.wrist).applyAxisAngle(new T.Vector3(0,0,1),-s.ang);h.multiplyScalar(.94).add(s.tw);q.lerp(h,f);}
 q.y=Math.max(.006,q.y)-B;return {v:q,hand:f*s.hand||0,f};
}
function fitted(T,source,maps,kind){
 const g=source.clone(),p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight,old=p.array.slice();
 for(let i=0;i<p.count;i++){
  const a=new T.Vector3(old[i*3],old[i*3+1],old[i*3+2]),out=new T.Vector3(),weights=new Map();let mass=0;
  for(let k=0;k<4;k++){let b=j.array[i*4+k],f=w.array[i*4+k];if(f<=0)continue;const t=transform(T,a,b,maps);out.addScaledVector(t.v,f);mass+=f;const s=maps.get(b);if(s?.hand){weights.set(s.hand,(weights.get(s.hand)||0)+f*t.f);f*=1-t.f;}weights.set(b,(weights.get(b)||0)+f);}
  out.multiplyScalar(1/(mass||1));p.setXYZ(i,out.x,out.y,out.z);const pairs=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);while(pairs.length<4)pairs.push([0,0]);const sum=pairs.reduce((s,q)=>s+q[1],0)||1;j.setXYZW(i,...pairs.map(q=>q[0]));w.setXYZW(i,...pairs.map(q=>q[1]/sum));
 }
 p.needsUpdate=j.needsUpdate=w.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();g.userData.kind=kind;return g;
}
function material(T,kind){
 const m=new T.MeshStandardMaterial({color:kind==='shirt'||kind==='pants'?0x152f54:0x102a49,roughness:kind==='shirt'||kind==='pants'?.73:.58,side:T.DoubleSide});m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vBolt255;\nvarying float vBoltArm255;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBolt255=position;vBoltArm255=dot(step(vec4(1.5),skinIndex)*(1.-step(vec4(5.5),skinIndex)),skinWeight);');
  s.fragmentShader='varying vec3 vBolt255; varying float vBoltArm255;\nfloat edge255(float x,float w){return 1.-smoothstep(w,w+.003,abs(x));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=vBolt255;float x=abs(p.x),y=p.y,z=p.z,front=smoothstep(.025,.075,z),torso=1.-smoothstep(.16,.72,vBoltArm255);
    diffuseColor.rgb*=1.+.036*sin(p.x*550.+p.z*260.)*sin(p.y*580.+p.z*300.);
    ${kind==='shirt'?`float emblem=edge255(x-(.06+.35*(.385-y)),.008)*smoothstep(.244,.266,y)*(1.-smoothstep(.375,.402,y));float emblemLow=edge255(x-(.06+.43*(y-.128)),.008)*smoothstep(.111,.132,y)*(1.-smoothstep(.251,.269,y));float stripe=max(emblem,emblemLow)*front*torso;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.51,.58,.65),stripe);float belt=edge255(y-.066,.009)*torso;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.08,.13,.22),belt*.6);`:kind==='boots'?'float sole=1.-smoothstep(.009,.030,y+.805);diffuseColor.rgb*=1.-.42*sole;':''}
  `);
 };m.customProgramCacheKey=()=> 'boltCouture255-'+kind;return m;
}
const cache=new WeakMap();
export function createBoltCouture255(T,body,head,arms,legs){
 let geometry=cache.get(T);
 if(!geometry){const source=createCountyBody251(T,2,['Black Bolt',0x102a49,0,0x152f54,0x152f54,0x102a49]),maps=rigMaps(T);geometry=source.pieces.map(({kind,geometry})=>fitted(T,geometry,maps,kind));cache.set(T,geometry);}
 const bones=[body,head,arms[0].shoulder,arms[0].elbow,arms[1].shoulder,arms[1].elbow,legs[0].hip,legs[0].knee,legs[0].toe,legs[1].hip,legs[1].knee,legs[1].toe,arms[0].hand,arms[1].hand];
 body.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones),meshes=geometry.map(g=>{const kind=g.userData.kind,m=new T.SkinnedMesh(g,material(T,kind));m.name={shirt:'Fitted royal suit chest',pants:'Fitted royal suit trousers',boots:'Continuous royal boot sculpt',skin:'Anatomical cowl trim and gloves'}[kind];m.frustumCulled=false;m.castShadow=m.receiveShadow=true;body.add(m);body.updateWorldMatrix(true,true);m.bind(skeleton);return m;});
 return {skeleton,meshes};
}
