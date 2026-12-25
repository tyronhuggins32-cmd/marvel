// Reference-led Annual 18 royal wardrobe, using the existing licensed CC0
// County garment shells and anatomical hands. Retargeted to the original royal
// 14-joint hierarchy. This is a render-only layer, not a new movement system.
import {createCountyBody251} from './county-body251.js?v=253';
import {COUNTY_PEOPLE_DATA} from './county-people-data207.js?v=214';

export const ROYAL_COUTURE254=Object.freeze({
 karnak:{role:3,w:.83,body:0x26774d,legs:0x266e49,boots:0xecebdd,skin:0xd6a07d,arm:0xeeeade,trim:0x133d33,kind:'tunic'},
 gorgon:{role:0,w:1.39,body:0x8d302c,legs:0x86804b,boots:0x50422f,skin:0xca9976,arm:0xca9976,trim:0x503d39,kind:'mantle'},
 triton:{role:4,w:1.04,body:0x92b856,legs:0x92b856,boots:0x83317f,skin:0x92b856,arm:0x92b856,trim:0x597c37,kind:'aquatic'},
 celebrant:{role:0,w:1.05,body:0xf1eee1,legs:0xf1eee1,boots:0xb7cbda,skin:0xd69f87,arm:0xd69f87,trim:0x7bafcf,kind:'robe'}
});
const B=.805,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
function smooth(x,a,b){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
function torsoY(y){const k=[[0,.006],[.055,.068],[.43,.341],[.82,.719],[.965,.849],[1.15,.989],[1.36,1.120],[1.49,1.205],[1.58,1.247]];for(let i=1;i<k.length;i++)if(y<=k[i][0]){const a=k[i-1],b=k[i];return mix(a[1],b[1],clamp((y-a[0])/(b[0]-a[0])));}return 1.247;}
function rigMaps(T,c){
 const S=COUNTY_PEOPLE_DATA[c.role].shape,W=c.w,A=.205*W,H=.094*W,v=(x,y,z=0)=>new T.Vector3(x,y,z),maps=new Map(),armWidth=W/(c.role===0?1.15:c.role===4?1.04:.88);
 for(const s of [-1,1]){
  const arm=s<0?2:4,hip=s<0?6:9,ang=s*.49,leg=s*.07,u=v(Math.sin(ang),-Math.cos(ang)),q=v(Math.sin(leg),-Math.cos(leg));
  const shoulder=v(s*S.shoulder,1.36),elbow=shoulder.clone().addScaledVector(u,.266),wrist=elbow.clone().addScaledVector(u,.248);
  const ta=v(s*A,1.12),te=v(s*A,.864),tw=v(s*A,.659);
  const thigh=v(s*S.hip*.57,.82),knee=thigh.clone().addScaledVector(q,.39),toe=knee.clone().addScaledVector(q,.38);
  maps.set(arm,{p:shoulder,q:ta,ang,scale:[armWidth,.256/.266,armWidth]});
  maps.set(arm+1,{p:elbow,q:te,ang,scale:[armWidth*.97,.205/.248,armWidth*.98],wrist,tw,hand:s<0?12:13,u,handScale:c.kind==='mantle'?1.12:c.kind==='tunic'?.90:.94});
  const thighWidth=W/(c.role===0?1.17:c.role===4?1.02:.85);
  maps.set(hip,{p:thigh,q:v(s*H,.719),ang:leg,scale:[thighWidth,.378/.39,thighWidth*.91]});
  maps.set(hip+1,{p:knee,q:v(s*H,.341),ang:leg,scale:[thighWidth*.86,.273/.38,thighWidth*.91]});
  maps.set(hip+2,{p:toe,q:v(s*H,.068),ang:leg,scale:[thighWidth*.94,.90,thighWidth*.96]});
 }
 return maps;
}
function transform(T,p,b,maps,c){
 const s=maps.get(b);
 if(!s){
  const S=COUNTY_PEOPLE_DATA[c.role].shape,width=.205*c.w/S.shoulder;
  const upper=smooth(p.y,1.39,1.54),x=p.x*mix(width*1.08,.063/S.neck,upper),z=p.z*mix(width*1.04,.075/(S.neck||.07),upper);
  return {v:new T.Vector3(x,torsoY(p.y)-B,z),f:0};
 }
 let f=s.hand?smooth(p.clone().sub(s.wrist).dot(s.u),-.030,.024):0;
 const axis=new T.Vector3(0,0,1),q=p.clone().sub(s.p).applyAxisAngle(axis,-s.ang);
 q.set(q.x*s.scale[0],q.y*s.scale[1],q.z*s.scale[2]).add(s.q);
 if(f>0){const h=p.clone().sub(s.wrist).applyAxisAngle(axis,-s.ang).multiplyScalar(s.handScale).add(s.tw);q.lerp(h,f);}
 q.y=Math.max(.006,q.y)-B;return {v:q,f};
}
function fitted(T,source,maps,kind,c){
 const g=source.clone(),p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight,old=p.array.slice();
 for(let i=0;i<p.count;i++){
  const a=new T.Vector3(old[i*3],old[i*3+1],old[i*3+2]),out=new T.Vector3(),weights=new Map();let mass=0;
  for(let k=0;k<4;k++){let b=j.array[i*4+k],f=w.array[i*4+k];if(f<=0)continue;const t=transform(T,a,b,maps,c);out.addScaledVector(t.v,f);mass+=f;const s=maps.get(b);if(s?.hand){weights.set(s.hand,(weights.get(s.hand)||0)+f*t.f);f*=1-t.f;}weights.set(b,(weights.get(b)||0)+f);}
  out.multiplyScalar(1/(mass||1));
  if(c.kind==='mantle'&&kind==='shirt'&&out.y<.16&&Math.abs(out.x)>.255){const sgn=Math.sign(out.x),t=smooth(.16-out.y,0,.12);out.x-=sgn*.013*t;}
  if(c.kind==='mantle'&&kind==='boots'){
   // The comic's hooves have broader toe boxes and a shallow cloven relief.
   const side=Math.sign(out.x)||1,center=side*.094*c.w,local=out.x-center,nose=smooth(out.z,.045,.132);
   out.x=center+local*(1+.14*nose);out.z*=1+.08*nose;
   out.z-=.018*nose*Math.exp(-((local/.012)**2));
  }
  p.setXYZ(i,out.x,out.y,out.z);const pairs=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4);while(pairs.length<4)pairs.push([0,0]);const sum=pairs.reduce((s,q)=>s+q[1],0)||1;j.setXYZW(i,...pairs.map(q=>q[0]));w.setXYZW(i,...pairs.map(q=>q[1]/sum));
 }
 p.needsUpdate=j.needsUpdate=w.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere();g.computeBoundingBox();g.userData.kind=kind;return g;
}
const rgb=(T,hex)=>{const c=new T.Color(hex);return 'vec3('+[c.r,c.g,c.b].map(v=>v.toFixed(5)).join(',')+')'};
function material(T,id,c,kind){
 const color=kind==='skin'?c.skin:kind==='shirt'?c.body:kind==='pants'?c.legs:c.boots;
 const m=new T.MeshStandardMaterial({color,roughness:kind==='skin'?.62:kind==='boots'?.76:.79,side:T.DoubleSide});
 m.name=id+' '+kind+' fitted surface';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 vRoyal254;\nvarying float vRoyalArm254;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoyal254=position;vRoyalArm254=dot(step(vec4(1.5),skinIndex)*(1.-step(vec4(5.5),skinIndex)),skinWeight);');
  s.fragmentShader='varying vec3 vRoyal254; varying float vRoyalArm254;\nfloat seam254(float x,float w){return 1.-smoothstep(w,w+.003,abs(x));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=vRoyal254; float x=abs(p.x),y=p.y,z=p.z,front=smoothstep(.018,.10,z),arm=smoothstep(.47,.77,vRoyalArm254),torso=1.-arm;
    ${kind==='skin'||c.kind==='aquatic'&&kind!=='boots'?`float grain=sin(p.x*720.+p.z*390.)*sin(p.y*670.+p.z*430.);diffuseColor.rgb*=1.+grain*.025;`:`diffuseColor.rgb*=1.+.041*sin(p.x*550.+p.z*260.)*sin(p.y*580.+p.z*300.);`}
    ${kind==='shirt'?`
      diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,c.arm)},arm);
      ${c.kind==='tunic'?`float piping=seam254(x-(.07+.285*(.36-y)),.007)*front*torso*smoothstep(.10,.18,y);float neckline=seam254(y-(.368+.21*x),.010)*torso*front;float cuff=seam254(y+.109,.012)*arm;diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,c.trim)},max(max(piping,neckline),cuff)*.9);`:''}
      ${c.kind==='mantle'?`float welt=seam254(x-(.10+.06*sin(y*7.)),.006)*front*torso;diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,c.trim)},welt*.8);`:''}
    `:''}
    ${c.kind==='aquatic'&&(kind==='skin'||kind==='shirt'||kind==='pants')?`float u=fract((p.x+p.z*.21)*35.+.5*floor(y*48.))-.5,v=fract(y*48.)-.5;float scaleRelief=smoothstep(.28,.34,length(vec2(u,v*.8)))*(1.-smoothstep(.40,.46,length(vec2(u,v*.8))));diffuseColor.rgb*=1.-.19*scaleRelief;`:''}
    ${kind==='pants'&&c.kind==='aquatic'?`float briefs=smoothstep(-.145,-.128,y+.14*min(x,.18));float highBoot=1.-smoothstep(-.40,-.388,y);diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,0x83317f)},max(briefs,highBoot));`:''}
    ${c.kind==='mantle'&&kind==='pants'?`float belt=smoothstep(.035,.042,y)*(1.-smoothstep(.067,.078,y));diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,0xb9c9da)},belt);`:''}
    ${c.kind==='mantle'&&kind==='skin'?`float cuff=seam254(y+.119,.012);diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,0xb9c9da)},cuff);`:''}
    ${c.kind==='aquatic'&&kind==='shirt'?`float strap=seam254(x-(.12+.045*sin((y-.10)*8.)-.09*smoothstep(.28,.39,y)),.015)*torso*smoothstep(.065,.077,y)*(1.-smoothstep(.35,.38,y));float neck=seam254(y-.383,.010)*torso*(1.-smoothstep(.055,.085,x));float band=seam254(y-.064,.016)*torso;diffuseColor.rgb=mix(diffuseColor.rgb,${rgb(T,0x83317f)},max(max(strap,neck),band));`:''}
    ${kind==='boots'?`float sole=1.-smoothstep(.009,.030,y+.805);diffuseColor.rgb*=1.-.36*sole;${c.kind==='mantle'?`float split=seam254(x-${(.094*c.w).toFixed(4)},.006)*smoothstep(.07,.14,z);diffuseColor.rgb*=1.-.74*split;`:''}`:''}
  `);
 };
 m.customProgramCacheKey=()=> 'royalCouture254-'+id+'-'+kind;
 return m;
}
const cache=new WeakMap();
export function createRoyalCouture254(T,id,body,head,arms,legs){
 const c=ROYAL_COUTURE254[id];if(!c)return null;
 let byId=cache.get(T);if(!byId){byId=new Map();cache.set(T,byId);}
 let geometry=byId.get(id);
 if(!geometry){const source=createCountyBody251(T,c.role,[id,c.skin,0,c.body,c.legs,c.boots]),maps=rigMaps(T,c);geometry=source.pieces.map(({kind,geometry:g})=>fitted(T,g,maps,kind,c));byId.set(id,geometry);}
 const bones=[body,head,arms[0].shoulder,arms[0].elbow,arms[1].shoulder,arms[1].elbow,legs[0].hip,legs[0].knee,legs[0].toe,legs[1].hip,legs[1].knee,legs[1].toe,arms[0].hand,arms[1].hand];
 body.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones),meshes=geometry.map(g=>{const kind=g.userData.kind,m=new T.SkinnedMesh(g,material(T,id,c,kind));m.name=id+' fitted '+kind;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;body.add(m);body.updateWorldMatrix(true,true);m.bind(skeleton);return m;});
 return {skeleton,meshes,design:id};
}
