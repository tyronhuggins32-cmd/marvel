import {inkJohnnyLight} from './johnny-performance203.js?v=203';
// Tailored classic Fantastic Four costume. Original 3D cloth patterning,
// separate sewn layers and rest-space stitch detail; no comic scan textures.
// The human-only trim follows the independent garment's actual deformed
// vertices and the same pose skeleton. It is never a second flame-aura source.
const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
const sat=v=>Math.min(1,Math.max(0,v));
function smooth(a,b,v){const t=sat((v-a)/(b-a||1));return t*t*(3-2*t);}
export function johnnyYokeEdge(x,y,z){return 1.490-.080*smooth(-.018,.125,z)+.023*smooth(.06,.238,Math.abs(x))+.015*smooth(.165,.211,Math.abs(x));}
export function shapeJohnnyWardrobe(T,geometry,{human230=false}={}){
 const p=geometry.attributes.position,n=geometry.attributes.normal;
 geometry.setAttribute('johnnyRestPosition',new T.BufferAttribute(p.array.slice(),3));
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),sx=Math.abs(x),arm=smooth(.205,.24,sx)*smooth(.68,.78,y)*(1-smooth(1.43,1.52,y)),torso=(1-arm)*smooth(.94,1.09,y)*(1-smooth(1.48,1.58,y));
  const upperLeg=(1-arm)*(1-smooth(.84,.94,y))*smooth(.31,.46,y),glove=arm*(1-smooth(.78,1.025,y)),boot=1-smooth(.29,.36,y),angle=Math.atan2(z,Math.max(.001,sx));
  const sleeve=arm*smooth(.98,1.10,y),waist=(1-arm)*bell(y,.98,.105);
  // Clearance gives cloth its own silhouette rather than painting the skin.
  // Broad upper-body ease, articulated fabric creases where the sleeve bends,
  // soft trouser folds and firmer leather-like white boot/glove panels.
  let gap=(human230?.0055:.007)+(human230?.0060:.008)*torso+(human230?.0040:.006)*sleeve+(human230?.0040:.005)*upperLeg;
  const shoulder=smooth(.11,.21,sx)*bell(y,1.405,.075),neck=bell(y,1.54,.055)*(1-smooth(.065,.12,sx));
  gap+=(human230?.0015:.003)*shoulder;gap*=1-.48*neck;
  gap+=(human230?.0035:.0055)*waist+(human230?.0020:.0030)*glove+.004*boot;
  gap+=torso*.0055*bell(y,1.30,.20)*(.5+.5*Math.sin(y*20+sx*10+z*7));
  gap+=sleeve*(human230?.0032:.0055)*bell(y,1.115,.11)*(.5+.5*Math.sin((y-1.05)*(human230?67:88)+z*(human230?47:22)+sx*(human230?38:11)));
  gap+=waist*(human230?.0022:.0045)*(.5+.5*Math.sin(y*(human230?73:96)+sx*34-z*30));
  gap+=upperLeg*(human230?.0035:.0055)*bell(y,.465,.11)*(.5+.5*Math.sin(y*91+z*(human230?35:20)+sx*16));
  gap+=boot*.0034*bell(y,.155,.10)*(.5+.5*Math.sin(y*86+z*28));
  gap+=.0014*Math.sin(angle*5+y*39)*smooth(.38,.51,y)*(1-smooth(1.4,1.56,y));
  const beltFit=bell(y,.907,.044)*(1-arm);gap=gap*(1-.78*beltFit)+(human230?.009:.013)*.78*beltFit;
  const fittedHand=glove*(1-smooth(.803,.854,y));
  gap=(gap*(1-fittedHand)+.0028*fittedHand);
  gap=Math.max(.0026,Math.min(.034,gap))*(1-smooth(1.552,1.584,y));
  p.setXYZ(i,x+n.getX(i)*gap,y+n.getY(i)*gap,z+n.getZ(i)*gap);
 }
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
}
function material(T,style){
 const dark=style==='sole',patch=style==='badge',m=new T.MeshStandardMaterial({color:0xffffff,roughness:dark?.92:patch?.85:.86,metalness:0});
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 johnnyTrimRest; varying vec3 trimRest;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntrimRest=johnnyTrimRest;');
  s.fragmentShader='varying vec3 trimRest;\nfloat trimSeg(vec2 p,vec2 a,vec2 b){vec2 v=b-a;return length(p-a-v*clamp(dot(p-a,v)/dot(v,v),0.,1.));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=trimRest;
    vec3 ivory=vec3(.89,.92,.88),shade=vec3(.69,.76,.76),ink=vec3(.003,.010,.027);
    float wear=.96+.04*sin(q.y*53.+q.z*19.+q.x*23.);
    float weave=.5+.5*sin(q.y*840.+q.x*83.)*sin(q.x*820.+q.z*820.);
    float visibleWeave=1.-smoothstep(1.5,3.0,fwidth(q.y*840.)+fwidth((q.x+q.z)*820.));
    vec3 c=mix(shade,ivory,.84+.16*smoothstep(-.05,.14,q.z));
    c*=wear*(.97+.03*weave*visibleWeave);
    ${dark?'c=mix(vec3(.33,.38,.38),vec3(.57,.61,.59),.5+.5*sin(q.z*18.));':patch?`vec2 p=vec2(q.x,q.y-1.238)/.077;float r=length(p);
    float four=min(trimSeg(p,vec2(.16,.70),vec2(-.46,-.12)),min(trimSeg(p,vec2(-.46,-.12),vec2(.53,-.12)),trimSeg(p,vec2(.16,.70),vec2(.16,-.69))));
    c=mix(c,ink,1.-smoothstep(.12,.147,four));
    float stitched=smoothstep(.86,.93,r)*(1.-smoothstep(.96,1.0,r));
    c=mix(c,vec3(.43,.50,.54),stitched*.66);
    `:''}
    // Engraved glove crease above individually shaped digits: restrained
    // rest-space contour, only on the visible white glove surface.
    float hand=smoothstep(.215,.242,abs(q.x))*smoothstep(.68,.73,q.y)*(1.-smoothstep(.91,.97,q.y));
    float knuckles=exp(-pow((q.y-(.775+.025*(abs(q.x)-.30)))/.0055,2.))*hand*smoothstep(-.009,.035,q.z);
    float wrist=exp(-pow((q.y-.847)/.0075,2.))*hand;
    c*=1.-.18*knuckles-.08*wrist;
    diffuseColor.rgb*=c;
  `);
  inkJohnnyLight(s,.45,'suit');
 };m.customProgramCacheKey=()=>('johnny-tailor-trim-203-'+style);return m;
}
// Clip each triangle in barycentric rest space against the garment pattern.
// Matching boundary vertices are welded; each piece has front, underside and
// true side-wall thickness rather than an unconnected plane or painted band.
function layeredPattern(T,garment,{name,fields,thickness,style='white'},shared){
 const source=garment.geometry,p=source.attributes.position,rest=source.attributes.johnnyRestPosition,n=source.attributes.normal,j=source.attributes.skinIndex,w=source.attributes.skinWeight,indices=source.index.array;
 const records=[],vertices=[],original=[],skIndex=[],skWeight=[],faces=[],sideFaces=[],boundary=new Map(),map=new Map();
 const add=(ids,b)=>{
  const q=[0,0,0],normal=[0,0,0],base=[0,0,0],weights=new Map();
  for(let k=0;k<3;k++){const i=ids[k],f=b[k];q[0]+=rest.getX(i)*f;q[1]+=rest.getY(i)*f;q[2]+=rest.getZ(i)*f;
   normal[0]+=n.getX(i)*f;normal[1]+=n.getY(i)*f;normal[2]+=n.getZ(i)*f;
   base[0]+=p.getX(i)*f;base[1]+=p.getY(i)*f;base[2]+=p.getZ(i)*f;
   for(let a=0;a<4;a++){let bone=j.array[i*4+a];weights.set(bone,(weights.get(bone)||0)+w.array[i*4+a]*f);}
  }
  const key=q.map(v=>Math.round(v*1e6)).join(':');if(map.has(key))return map.get(key);
  const id=records.length;map.set(key,id);
  const l=Math.hypot(...normal)||1;for(let a=0;a<3;a++)normal[a]/=l;
  const pairs=[...weights].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=pairs.reduce((a,b)=>a+b[1],0)||1;while(pairs.length<4)pairs.push([0,0]);
  records.push({ids:[...ids],b:[...b],normal,q,pairs,sum});
  return id;
 };
 const value=(values,b)=>values[0]*b[0]+values[1]*b[1]+values[2]*b[2];
 function addBoundary(a,b){if(a===b)return;const key=a<b?a+':'+b:b+':'+a,old=boundary.get(key);if(old)old.count++;else boundary.set(key,{a,b,count:1});}
 if(style==='badge'){
  // A projected disk sampled from actual front-facing cloth triangles. Its
  // circumference stays mathematically round in rest x/y instead of
  // inheriting polygonal clipping from the decimated torso.
  const nearby=[];
  for(let k=0;k<indices.length;k+=3){const ids=[indices[k],indices[k+1],indices[k+2]],q=ids.map(i=>[p.getX(i),p.getY(i),p.getZ(i)]);
   if(Math.min(...q.map(v=>v[0]))>.08||Math.max(...q.map(v=>v[0]))<-.08||Math.max(...q.map(v=>v[1]))<1.15||Math.min(...q.map(v=>v[1]))>1.33||Math.max(...q.map(v=>v[2]))<.075)continue;
   nearby.push({ids,q});
  }
  function sample(x,y){
   let hit=null,zbest=-Infinity;
   for(const {ids,q} of nearby){
    const [a,b,c]=q,den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(den)<1e-10)continue;
    const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den,w=1-u-v;
    if(Math.min(u,v,w)<-1e-6)continue;const z=a[2]*u+b[2]*v+c[2]*w;if(z>zbest){zbest=z;hit={ids,b:[u,v,w]};}
   }
   if(!hit||zbest<.075)return null;
   const id=add(hit.ids,hit.b);records[id].q[0]=x;records[id].q[1]=y;records[id].normal=[0,0,1];return id;
  }
  const N=56,R=8,center=sample(0,1.238),rings=[];
  if(center!==null){
   for(let r=1;r<=R;r++){const ring=[];for(let k=0;k<N;k++){const a=2*Math.PI*k/N,rad=.077*r/R;ring.push(sample(Math.cos(a)*rad,1.238+Math.sin(a)*rad));}rings.push(ring);}
   if(rings.every(r=>r.every(v=>v!==null))){
    for(let k=0;k<N;k++)faces.push(center,rings[0][k],rings[0][(k+1)%N]);
    for(let r=1;r<R;r++)for(let k=0;k<N;k++){const n=(k+1)%N,a=rings[r-1][k],b=rings[r][k],c=rings[r][n],d=rings[r-1][n];faces.push(a,b,c,a,c,d);}
    for(let k=0;k<N;k++)addBoundary(rings[R-1][k],rings[R-1][(k+1)%N]);
   }
  }
 }else{
 for(let i=0;i<indices.length;i+=3){
  const ids=[indices[i],indices[i+1],indices[i+2]],pos=ids.map(k=>[rest.getX(k),rest.getY(k),rest.getZ(k)]);
  let polygon=[[1,0,0],[0,1,0],[0,0,1]];
  for(const field of fields){
   const vals=pos.map(q=>field(...q));if(vals.every(v=>v<0)){polygon=[];break;}if(vals.every(v=>v>=0))continue;
   const out=[];
   for(let k=0;k<polygon.length;k++){
    const a=polygon[k],b=polygon[(k+1)%polygon.length],va=value(vals,a),vb=value(vals,b),ai=va>=0,bi=vb>=0;
    if(ai)out.push(a);if(ai!==bi){const t=va/(va-vb);out.push(a.map((v,j)=>v+(b[j]-v)*t));}
   }
   polygon=out;if(polygon.length<3){polygon=[];break;}
  }
  if(polygon.length<3)continue;
  const ids2=polygon.map(b=>add(ids,b)).filter((a,k,all)=>k===0||a!==all[k-1]);
  if(ids2.length>2&&ids2[0]===ids2.at(-1))ids2.pop();if(ids2.length<3)continue;
  for(let k=1;k+1<ids2.length;k++)if(new Set([ids2[0],ids2[k],ids2[k+1]]).size===3)faces.push(ids2[0],ids2[k],ids2[k+1]);
  for(let k=0;k<ids2.length;k++)addBoundary(ids2[k],ids2[(k+1)%ids2.length]);
 }
 }
 if(!faces.length)return null;
 const binding=[];
 function vert(r,offset){
  const id=vertices.length/3,rec=records[r],{ids,b,normal,q,pairs,sum}=rec;let x=0,y=0,z=0;
  for(let k=0;k<3;k++){x+=p.getX(ids[k])*b[k];y+=p.getY(ids[k])*b[k];z+=p.getZ(ids[k])*b[k];}
  vertices.push(x+normal[0]*offset,y+normal[1]*offset,z+normal[2]*offset);original.push(...q);for(const [id,w] of pairs){skIndex.push(id);skWeight.push(w/sum);}binding.push({ids,b,normal,offset});return id;
 }
 const count=records.length;for(let i=0;i<count;i++)vert(i,thickness);for(let i=0;i<count;i++)vert(i,.00035);
 const front=faces.slice(),inside=[];
 for(let i=0;i<faces.length;i+=3)inside.push(faces[i]+count,faces[i+2]+count,faces[i+1]+count);
 for(const q of boundary.values())if(q.count===1){const a=vert(q.a,thickness),b=vert(q.b,thickness),c=vert(q.b,.00035),d=vert(q.a,.00035);sideFaces.push(a,b,c,a,c,d);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setAttribute('johnnyTrimRest',new T.Float32BufferAttribute(original,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skIndex,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(skWeight,4));g.setIndex([...front,...inside,...sideFaces]);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 g.addGroup(0,front.length+inside.length,0);g.addGroup(front.length+inside.length,sideFaces.length,1);
 const m=shared[style]??=material(T,style),edge=style==='sole'?shared.soleEdge:name==='Johnny separately sewn white shoulder yoke'?(shared.collarEdge??=new T.MeshStandardMaterial({color:0xe7e9e0,roughness:.9})):shared.seam;
 const mesh=new T.SkinnedMesh(g,[m,edge]);mesh.name=name;mesh.userData.tailoredLayer=true;mesh.userData.sculptedSurface=true;mesh.userData.annualCharacter=true;mesh.userData.skinnedAsset=true;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=true;mesh.renderOrder=1;
 garment.parent.add(mesh);garment.parent.updateWorldMatrix(true,true);mesh.bind(garment.skeleton,garment.bindMatrix);mesh.normalizeSkinWeights();
 // Refit from actual cloth positions after the existing secondary spring
 // and before render. Matching barycentric points remain tethered; the
 // seam wall is independent geometry, not a floating accessory.
 let lastGeo=null,lastVersion=-1;
 const sync=()=>{
  const g0=garment.geometry,a=g0.attributes.position;if(g0===lastGeo&&a.version===lastVersion)return;
  lastGeo=g0;lastVersion=a.version;const out=g.attributes.position;
  for(let i=0;i<binding.length;i++){const {ids,b,normal,offset}=binding[i];let x=0,y=0,z=0;for(let k=0;k<3;k++){const f=b[k],id=ids[k];x+=a.getX(id)*f;y+=a.getY(id)*f;z+=a.getZ(id)*f;}out.setXYZ(i,x+normal[0]*offset,y+normal[1]*offset,z+normal[2]*offset);}
  out.needsUpdate=true;
 };
 mesh.onBeforeRender=sync;mesh.userData.layerThickness=thickness;
 return {mesh,sync,bindingCount:binding.length};
}
export function createJohnnyTailoring(T,garment){
 const shared={seam:new T.MeshStandardMaterial({color:0xabb5b9,roughness:.95}),soleEdge:new T.MeshStandardMaterial({color:0x8b9391,roughness:1})};
 const patterns=[
  {name:'Johnny separately sewn white shoulder yoke',fields:[(x,y,z)=>y-johnnyYokeEdge(x,y,z),(x,y)=>1.571-y,x=>.207-Math.abs(x)],thickness:.0020},
  {name:'Johnny separately fitted white waist belt',fields:[(x,y)=>y-.887,(x,y)=>.936-y,x=>.208-Math.abs(x)],thickness:.0048},
  {name:'Johnny left raised glove cuff',fields:[(x,y)=>y-.995,(x,y)=>1.026-y,x=>-x-.212],thickness:.0045},
  {name:'Johnny right raised glove cuff',fields:[(x,y)=>y-.995,(x,y)=>1.026-y,x=>x-.212],thickness:.0045},
  {name:'Johnny left separate boot collar',fields:[(x,y)=>y-.305,(x,y)=>.336-y,x=>-x],thickness:.0075},
  {name:'Johnny right separate boot collar',fields:[(x,y)=>y-.305,(x,y)=>.336-y,x=>x],thickness:.0075},
  {name:'Johnny left boot sole',fields:[(x,y)=>y-.015,(x,y)=>.049-y,x=>-x],thickness:.006,style:'sole'},
  {name:'Johnny right boot sole',fields:[(x,y)=>y-.015,(x,y)=>.049-y,x=>x],thickness:.006,style:'sole'},
  {name:'Johnny embroidered fitted numeral roundel',fields:[(x,y)=>.077-Math.hypot(x,y-1.238),(x,y,z)=>z-.09],thickness:.0035,style:'badge'},
 ];
 const pieces=patterns.map(p=>layeredPattern(T,garment,p,shared)).filter(Boolean);
 return {pieces:pieces.map(p=>p.mesh),sync(){pieces.forEach(p=>p.sync());},metrics(){return pieces.map(p=>({name:p.mesh.name,vertices:p.bindingCount,thickness:p.mesh.userData.layerThickness}));}};
}
