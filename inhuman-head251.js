// Court portrait quality pass: CC0 MakeHuman head topology and licensed
// head-only skin texture already bundled by this game. Shapes and costume
// trims are distinct original interpretations of Annual 18 pp.15/21.
import {JOHNNY_ANATOMY229 as MALE} from './johnny-anatomy229-data.js?v=229';
import {SHARON_HEAD229 as FEMALE} from './sharon-head229.js?v=229';
const b64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2)),smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const textures=new WeakMap();
function atlas(T,female){
 let map=textures.get(T);if(!map)textures.set(T,map=new Map());
 const k=female?'female':'male';if(map.has(k))return map.get(k);
 let d={};if(typeof document!=='undefined'){
  const load=new T.TextureLoader(),base=female?'sharon-face229':'johnny-head229';
  d.map=load.load(new URL('./assets/'+base+'.webp',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;});
  d.bumpMap=load.load(new URL('./assets/'+base+'-bump.webp',import.meta.url).href,t=>t.anisotropy=2);
  if(female){d.iris=load.load(new URL('./assets/sharon-iris229.webp',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;});}
 }
 map.set(k,d);return d;
}
// Distinct face sculpture in anatomical space: Crystal's soft jaw, slightly
// uplifted cheek, narrow nose and lifted corners; Gorgon's heavier square
// mandibular angles, broad bridge, stronger brow, and aged jaw.
export function courtPoint251(id,x,y,z){
 const f=smooth(z,.025,.09),u=Math.abs(x),cx=bell(u,.063,.033)*bell(y,-.018,.032);
 if(id==='crystal'){
  const jaw=bell(y,-.084,.046),chin=bell(y,-.106,.022)*bell(x,0,.050),nose=bell(x,0,.021)*bell(y,-.018,.030)*f,smile=bell(u,.023,.018)*bell(y,-.057,.018)*f;
  // Extend only the actual posterior/under-jaw neck vertices beneath
  // the suit collar, leaving the textured anatomical jaw entirely intact.
  // There is no separate peach cylinder and no visible cut between them.
  const neck=smooth(-y,.087,.136)*(1-smooth(z,.044,.074));
  return [x*.925*(1-.055*jaw+.025*cx)*(1-.035*neck),.106+y*.875+.0075*smile+.0015*chin+.0024*bell(y,-.072,.010)*bell(x,0,.021)*f-.064*neck,z*.92+.004*cx*f-.0042*nose];
 }
 const jaw=bell(y,-.073,.047),chin=bell(y,-.103,.028)*bell(x,0,.059),bridge=bell(x,0,.031)*bell(y,-.009,.042)*f,brow=bell(u,.040,.024)*bell(y,.040,.027)*f;
 return [x*1.12*(1+.13*jaw+.035*cx),.109+y*.865-.0065*chin+.0014*brow,z*1.055+.004*bridge+.006*brow+.005*chin*f];
}
function geo(T,data,scale,id){
 const raw=new Int16Array(b64(data.p).buffer),p=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i+=3)p.set(courtPoint251(id,raw[i]/scale,raw[i+1]/scale,raw[i+2]/scale),i);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b64(data.i).buffer),1));if(data.uv)g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(b64(data.uv).buffer),x=>x/65535),2));if(data.c)g.setAttribute('color',new T.BufferAttribute(b64(data.c),3,true));g.computeVertexNormals();
 // UV seam duplicates share anatomical normals, including lips and ears.
 const n=g.attributes.normal,v=g.attributes.position,map=new Map();for(let i=0;i<v.count;i++){const key=v.getX(i)+','+v.getY(i)+','+v.getZ(i);let q=map.get(key);if(!q)map.set(key,q=new T.Vector3());q.x+=n.getX(i);q.y+=n.getY(i);q.z+=n.getZ(i);}
 for(let i=0;i<v.count;i++){const key=v.getX(i)+','+v.getY(i)+','+v.getZ(i),q=map.get(key).normalize();n.setXYZ(i,q.x,q.y,q.z);}
 g.computeBoundingSphere();g.computeBoundingBox();return g;
}
function mesh(T,p,g,m,name){const o=new T.Mesh(g,m);o.name=name;p.add(o);o.castShadow=o.receiveShadow=true;return o;}
function tube(T,p,points,r,m){return mesh(T,p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),28,r,9,false),m,'Tailored curved trim');}
function skinMaterial(T,id,a){
 const female=id==='crystal',m=new T.MeshStandardMaterial({color:female?0xfff1e4:0xf2ddd0,roughness:.67,map:a.map,bumpMap:a.bumpMap,bumpScale:female?.00040:.00055});
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 courtSkin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncourtSkin=position;');
  s.fragmentShader='varying vec3 courtSkin;float cg(float x,float a,float w){return exp(-pow((x-a)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=courtSkin;float x=abs(p.x),f=smoothstep(.025,.075,p.z),cheek=cg(x,.063,.026)*cg(p.y,.090,.030)*f;
   vec3 col=diffuseColor.rgb;col=mix(col,col*vec3(1.06,.90,.86),cheek*.30);
   float gr=.020*sin(dot(p,vec3(1121.,1321.,763.)))*sin(dot(p,vec3(239.,987.,1543.)));
   col*=1.+gr*(1.-smoothstep(.7,2.4,fwidth(p.y*1400.)));
   ${female?`
    float brow=cg(p.y,.148+.006*sin(clamp((x-.035)/.032,0.,1.)*2.8),.0026)*cg(x,.045,.026)*f;
    float lips=cg(x,0.,.026)*cg(p.y,.060,.008)*f;
    col=mix(col,vec3(.27,.101,.032),brow*.82);col=mix(col,col*vec3(.93,.58,.51),lips*.58);
    float neckMask=(1.-smoothstep(.019,.041,p.y))*(1.-smoothstep(.045,.072,p.z));col=mix(col,vec3(.63,.40,.26),neckMask);
    `:`
    float jawLine=smoothstep(.065,.083,x)*smoothstep(.030,.055,p.y)*(1.-smoothstep(.124,.148,p.y))*smoothstep(-.025,.056,p.z);
    float chin=(1.-smoothstep(.025,.046,p.y))*smoothstep(-.034,-.008,p.y)*smoothstep(.052,.076,p.z);
    float beard=clamp(max(jawLine,chin),0.,1.);float hairs=.97+.03*sin(x*1900.+p.y*400.);
    col=mix(col,vec3(.025,.068,.100)*hairs,beard*.96);
    `}
   diffuseColor.rgb=col;
  `);
  if(female)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replace('dHdxy_fwd()', 'dHdxy_fwd() * (1. - (1.-smoothstep(.019,.041,courtSkin.y))*(1.-smoothstep(.045,.072,courtSkin.z)))'));
 };m.customProgramCacheKey=()=> 'courtNaturalSkin251-'+id;return m;
}
// One overlapping swept scalp, tapered geometric hair strands grouped into
// coherent curls, and a crown band from Annual 18 p.15.
function crystalHair(T,p,mobile){
 const gold=new T.Color(0xd08b32),light=new T.Color(0xe6a958),dark=new T.Color(0x8c4c1e),P=[],C=[],I=[],U=[],n=mobile?68:112,rows=mobile?28:40;
 function color(a,v){return gold.clone().lerp(light,clamp(.22+.22*Math.sin(a*17+v*15)+.15*Math.sin(a*36+v*26))).lerp(dark,clamp(.12-.14*Math.sin(a*44+v*20)));}
 for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){
  const v=j/rows,a=k/n*Math.PI*2,c=Math.cos(a),x=Math.sin(a),front=Math.max(0,c),rear=Math.max(0,-c);
  const end=1.77-.52*front+.45*rear+.065*Math.sin(a*2-.8)*front+.021*Math.sin(a*7);
  const phi=.003+v*end,rad=Math.sin(phi),h=Math.cos(phi),strand=.0013*Math.sin(a*44-v*21+.8*Math.sin(a*7))*rad+.0008*Math.sin(a*73-v*30)*rad;
  P.push(x*(.117*rad+strand),.128+.143*h,-.005+c*(.115*rad+strand));
  const co=color(a,v);C.push(co.r,co.g,co.b);U.push(k/n,v);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;I.push(a,a+n,b,b,a+n,b+n);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.59,side:T.DoubleSide});
 if(typeof document!=='undefined'){const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#b8ab93';ctx.fillRect(0,0,256,256);for(let x=0;x<256;x++){const v=198+38*Math.sin(x*.87)+12*Math.sin(x*2.13),w=.78+.16*Math.sin(x*.53);ctx.strokeStyle='rgb('+Math.round(v)+','+Math.round(v*.96)+','+Math.round(v*.83)+')';ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+2,85,x-2,171,x,256);ctx.stroke();}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3,1);t.anisotropy=4;mat.map=t;mat.bumpMap=t;mat.bumpScale=.00029;}
 mesh(T,p,g,mat,'Continuous sculpted auburn scalp');
 const hair=new T.Group();p.add(hair);
 // Broad hair curls have tapered width, textured longitudinal relief and
 // distinct silhouette along front and rear. Geometry follows the curl path.
 for(const side of [-1,1]){
  for(let k=0;k<3;k++){
   const curl=new T.CatmullRomCurve3([new T.Vector3(side*(.096+k*.010),.177,-.014-k*.018),new T.Vector3(side*(.110+k*.009),.100,-.035-k*.012),new T.Vector3(side*(.128+k*.008),.018,-.006-k*.020),new T.Vector3(side*(.129+k*.007),-.077,.018-k*.027),new T.Vector3(side*(.117+k*.012),-.132,.039-k*.022),new T.Vector3(side*(.140+k*.007),-.121,.049-k*.027)]);
   const rp=[],rc=[],ri=[],ru=[],steps=mobile?24:40,sides=18;
   const frames=curl.computeFrenetFrames(steps,false);for(let j=0;j<=steps;j++){const v=j/steps,center=frames.tangents[j]?curl.getPointAt(v):curl.getPoint(v),s=Math.sin(Math.PI*clamp(v,.015,.985)),w=(.010+.013*s)*Math.pow(1-v,.4)+.002;
    for(let q=0;q<sides;q++){const th=q/sides*Math.PI*2,str=.0010*Math.sin(th*9+v*13),a=Math.cos(th)*(w+str),b=Math.sin(th)*(w*.64+str*.5),point=center.clone().addScaledVector(frames.normals[j],a).addScaledVector(frames.binormals[j],b);rp.push(...point.toArray());const co=color(th,v);rc.push(co.r,co.g,co.b);ru.push(q/sides,v);}}
   for(let j=0;j<steps;j++)for(let q=0;q<sides;q++){const a=j*sides+q,b=j*sides+(q+1)%sides;ri.push(a,b,a+sides,b,b+sides,a+sides);}
   const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(rp,3));rg.setAttribute('color',new T.Float32BufferAttribute(rc,3));rg.setAttribute('uv',new T.Float32BufferAttribute(ru,2));rg.setIndex(ri);rg.computeVertexNormals();mesh(T,hair,rg,mat,'Tapered combed outward curl');
  }
 }
 const band=new T.MeshStandardMaterial({color:0x141922,roughness:.66});
 for(const side of [-1,1]){tube(T,p,[[side*.110,.158,.039],[side*.125,.158,-.021],[side*.097,.157,-.092],[side*.030,.154,-.105]],.010,band);const temple=mesh(T,p,new T.SphereGeometry(1,24,16),band,'Dark temple circlet');temple.position.set(side*.119,.158,.014);temple.scale.set(.012,.024,.028);}
 return hair;
}
function gorgonCrown(T,p){
 const blue=new T.MeshStandardMaterial({color:0x135b87,roughness:.63}),dark=new T.MeshStandardMaterial({color:0x16202b,roughness:.38}),silver=new T.MeshStandardMaterial({color:0xd5dce1,metalness:.58,roughness:.26});
 // Fitted low blue cranial helmet with silver swept goggles, not horns.
 const P=[],I=[],rows=22,n=48;
 for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){const v=j/rows,a=k/n*Math.PI*2,c=Math.cos(a),phi=.005+v*(1.70-.56*Math.max(0,c)+.16*Math.max(0,-c)),r=Math.sin(phi),y=.128+.145*Math.cos(phi);P.push(Math.sin(a)*.133*r,y,-.006+c*.122*r);}
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;I.push(a,a+n,b,b,a+n,b+n);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(T,p,g,blue,'Low fitted cobalt headpiece');
 // Two shallow sculpted angular lens surrounds; their silver brows sweep up
 // and out like the printed costume and their dark recessed lenses stay fitted.
 for(const side of [-1,1]){
  let coords=[[.006,.174,.117],[.043,.160,.116],[.075,.179,.102],[.117,.205,.056],[.105,.162,.082],[.077,.133,.105],[.030,.138,.123],[.010,.151,.124]];
  const vertices=coords.map(([x,y,z])=>[side*x,y-.027,z+.004]);const center=vertices.reduce((r,x)=>r.map((v,i)=>v+x[i]/vertices.length),[0,0,0]),a=[],ix=[];
  for(const v of vertices)a.push(...v);a.push(...center);for(let k=0;k<vertices.length;k++)ix.push(k,(k+1)%vertices.length,vertices.length);
  const gg=new T.BufferGeometry();gg.setAttribute('position',new T.Float32BufferAttribute(a,3));gg.setIndex(ix);gg.computeVertexNormals();const dm=dark.clone();dm.side=T.DoubleSide;mesh(T,p,gg,dm,'Recessed graphite goggle lens');
  tube(T,p,[[side*.009,.134,.130],[side*.039,.124,.129],[side*.073,.151,.117],[side*.117,.178,.065]],.0065,silver);
  tube(T,p,[[side*.010,.124,.132],[side*.031,.111,.131],[side*.076,.106,.113],[side*.107,.133,.091]],.004,silver);
 }
 // The blue beard stays a pigment/detail layer on the anatomical mesh.
 // No extra geometry overlaps the lips, jaw or moving face.

}
export function createCourtHead251(T,p,id,{mobile=false}={}){
 const female=id==='crystal',a=atlas(T,female),g=geo(T,female?FEMALE:MALE.face,female?10000:16000,id),face=mesh(T,p,g,skinMaterial(T,id,a),id+' individual licensed anatomical sculpture');
 const eyes=[];
 if(female){for(const side of [-1,1]){
  const eg=new T.SphereGeometry(1,mobile?24:32,mobile?14:20),pos=eg.attributes.position,uv=eg.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,.704+pos.getX(i)*.289,.704+pos.getY(i)*.289);
  const pivot=new T.Group();pivot.position.set(...courtPoint251(id,side*.0414,.022,.0738));p.add(pivot);
  const eye=mesh(T,pivot,eg,new T.MeshPhysicalMaterial({color:0xffffff,map:a.iris,roughness:.28,clearcoat:.42,clearcoatRoughness:.17}),'Natural inset eye');
  eye.scale.set(.0207*.925,.020*.875,.0191*.92);eye.castShadow=false;eyes.push(pivot);
 }}else {
  const eg=geo(T,MALE.eyes,16000,id),pos=eg.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-.125);pos.needsUpdate=true;eg.computeBoundingSphere();const pivot=new T.Group();pivot.position.y=.125;p.add(pivot);
  const eye=mesh(T,pivot,eg,new T.MeshStandardMaterial({color:0xf3ede0,vertexColors:true,roughness:.28}),'Fitted eye surface');eye.castShadow=false;eyes.push(pivot);
 }
 const hair=female?crystalHair(T,p,mobile):(gorgonCrown(T,p),null);
 return {eyes,hair,face};
}
