// Court portrait quality pass: CC0 MakeHuman head topology and licensed
// head-only skin texture already bundled by this game. Shapes and costume
// trims are distinct original interpretations of Annual 18 pp.15/21.
import {JOHNNY_ANATOMY229 as MALE} from './johnny-anatomy229-data.js?v=229';
import {SHARON_HEAD229 as FEMALE} from './sharon-head229.js?v=229';
import {attachNpcHeadLod252} from './npc-head-lod252.js?v=252';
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
 if(id==='crystal'||id==='medusa'){
  const jaw=bell(y,-.084,.046),chin=bell(y,-.106,.022)*bell(x,0,.050),nose=bell(x,0,.021)*bell(y,-.018,.030)*f,smile=bell(u,.023,.018)*bell(y,-.057,.018)*f;
  // Extend only the actual posterior/under-jaw neck vertices beneath
  // the suit collar, leaving the textured anatomical jaw entirely intact.
  // There is no separate peach cylinder and no visible cut between them.
  const neck=smooth(-y,.087,.136)*(1-smooth(z,.044,.074));
  if(id==='crystal')return [x*.925*(1-.055*jaw+.025*cx)*(1-.035*neck),.106+y*.875+.0075*smile+.0015*chin+.0024*bell(y,-.072,.010)*bell(x,0,.021)*f-.064*neck,z*.92+.004*cx*f-.0042*nose];
  // Medusa: regal longer jaw, high cheekbones, controlled lip expression,
  // broader bridge and reduced cheek softness. Same continuous neck blend.
  return [x*.96*(1+.025*jaw+.055*cx)*(1-.035*neck),.109+y*.89+.0035*smile-.0038*chin-.064*neck,z*.95+.006*cx*f+.0025*nose+.002*chin*f];
 }
 const jaw=bell(y,-.073,.047),chin=bell(y,-.103,.028)*bell(x,0,.059),bridge=bell(x,0,.031)*bell(y,-.009,.042)*f,brow=bell(u,.040,.024)*bell(y,.040,.027)*f;
 if(id==='karnak')return [x*.91*(1-.105*jaw-.02*cx),.111+y*.84-.0015*chin-.004*brow,z*.89-.003*bridge+.0015*brow-.003*cx*f];
 if(id==='triton'){
  // Finned amphibian anatomy: reduce external ear size, compress nasal
  // projection, lengthen the lower jaw and widen orbital cheek region.
  const ear=smooth(u,.073,.112)*bell(y,-.012,.050),n=bell(x,0,.034)*bell(y,-.016,.047)*f;
  return [x*.93*(1-.10*jaw+.075*cx-.25*ear),.111+y*.88-.004*chin,z*.91-.015*n+.003*cx*f];
 }
 if(id==='bolt')return [x*1.045*(1+.10*jaw+.025*cx),.109+y*.875-.004*chin+.002*brow,z*1.01+.003*bridge+.005*brow];
 if(id==='celebrant'){
  const temple=bell(u,.077,.025)*bell(y,.013,.055),sag=bell(u,.060,.035)*bell(y,-.049,.036)*f,hook=bell(x,0,.020)*bell(y,-.008,.041)*f,lid=bell(u,.046,.024)*bell(y,.015,.016)*f;
  return [x*.995*(1+.085*jaw-.09*temple+.06*sag),.107+y*.873-.011*sag-.004*chin-.0024*lid,z*.99+.013*hook+.006*chin*f-.004*temple*f];
 }
 return [x*1.12*(1+.13*jaw+.035*cx),.109+y*.865-.0065*chin+.0014*brow,z*1.055+.004*bridge+.006*brow+.005*chin*f];
}
function geo(T,data,scale,id){
 const raw=new Int16Array(b64(data.p).buffer),p=new Float32Array(raw.length);
 for(let i=0;i<raw.length;i+=3){const x=raw[i]/scale,y=raw[i+1]/scale,z=raw[i+2]/scale,q=courtPoint251(id,x,y,z);
  if(['karnak','triton','bolt','celebrant'].includes(id)){const neck=smooth(-y,.115,.174)*(1-smooth(z,.044,.074));q[0]*=1-.105*neck;q[2]*=1-.11*neck;}p.set(q,i);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.BufferAttribute(new Uint16Array(b64(data.i).buffer),1));if(data.uv)g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(b64(data.uv).buffer),x=>x/65535),2));if(data.c)g.setAttribute('color',new T.BufferAttribute(b64(data.c),3,true));g.computeVertexNormals();
 // UV seam duplicates share anatomical normals, including lips and ears.
 const n=g.attributes.normal,v=g.attributes.position,map=new Map();for(let i=0;i<v.count;i++){const key=v.getX(i)+','+v.getY(i)+','+v.getZ(i);let q=map.get(key);if(!q)map.set(key,q=new T.Vector3());q.x+=n.getX(i);q.y+=n.getY(i);q.z+=n.getZ(i);}
 for(let i=0;i<v.count;i++){const key=v.getX(i)+','+v.getY(i)+','+v.getZ(i),q=map.get(key).normalize();n.setXYZ(i,q.x,q.y,q.z);}
 g.computeBoundingSphere();g.computeBoundingBox();return g;
}
function mesh(T,p,g,m,name){const o=new T.Mesh(g,m);o.name=name;p.add(o);o.castShadow=o.receiveShadow=true;return o;}
function tube(T,p,points,r,m){return mesh(T,p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q))),28,r,9,false),m,'Tailored curved trim');}
function skinMaterial(T,id,a){
 const female=id==='crystal'||id==='medusa',m=new T.MeshStandardMaterial({color:female?0xfff1e4:id==='triton'?0xffffff:id==='celebrant'?0xf5d3bf:0xf2ddd0,roughness:.67,map:a.map,bumpMap:a.bumpMap,bumpScale:female?.00040:.00055});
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
    col=mix(col,${id==='medusa'?'vec3(.30,.025,.018)':'vec3(.27,.101,.032)'},brow*.82);col=mix(col,col*vec3(.93,.58,.51),lips*.58);
    ${id==='medusa'?`float vr=length(vec2((x-.044)/.052,(p.y-.130-.15*(x-.04))/.025));float visor=(1.-smoothstep(.98,1.035,vr))*f;vec3 purple=mix(vec3(.14,.014,.13),vec3(.35,.035,.29),1.-smoothstep(.86,.98,vr));col=mix(col,purple,visor*.99);`:''}
    float neckMask=(1.-smoothstep(.019,.041,p.y))*(1.-smoothstep(.045,.072,p.z));col=mix(col,vec3(.63,.40,.26),neckMask);
    `:`
    ${id==='gorgon'?`
    float jawLine=smoothstep(.065,.083,x)*smoothstep(.030,.055,p.y)*(1.-smoothstep(.124,.148,p.y))*smoothstep(-.025,.056,p.z);
    float chin=(1.-smoothstep(.025,.046,p.y))*smoothstep(-.034,-.008,p.y)*smoothstep(.052,.076,p.z);
    float beard=clamp(max(jawLine,chin),0.,1.);float hairs=.97+.03*sin(x*1900.+p.y*400.);
    col=mix(col,vec3(.025,.068,.100)*hairs,beard*.96);
    `:id==='karnak'?`
    float mask=(1.-smoothstep(.97,1.03,length(vec2((x-.038)/.049,(p.y-.126-.14*(x-.039))/.024))))*f;
    float bridge=(1.-smoothstep(.018,.027,x))*smoothstep(.122,.129,p.y)*(1.-smoothstep(.147,.155,p.y))*f;col=mix(col,vec3(.012,.022,.024),max(mask,bridge)*.99);
    `:id==='triton'?`
    float lightness=dot(col,vec3(.299,.587,.114));vec3 lime=vec3(.31,.52,.113);
    col=lime*clamp(lightness/.38,.55,1.38);float scalePattern=.018*sin(p.y*195.+sin(x*260.))*cos(p.z*225.+x*220.);col*=1.+scalePattern;
    `:id==='bolt'?`
    // Cowl follows the skin surface, exposing only the mouth, chin and
    // central nose. No separate rigid mask can clip through the eye sockets.
    float opening=(1.-smoothstep(.85,1.02,length(vec2(p.x/.069,(p.y-.064)/.065))))*f;
    vec3 navy=vec3(.012,.038,.089);col=mix(navy,col,opening);
    `:`
    float curl=cg(p.y,.155,.013)*cg(x,.047,.043)*f;float crow=cg(x,.068,.023)*cg(p.y,.12+.15*(x-.055),.007)*f;
    float naso=cg(x,.044+.22*(p.y-.055),.005)*cg(p.y,.060,.024)*f;
    float forehead=cg(p.y,.178,.004)*cg(x,0.,.057)*f+cg(p.y,.188,.004)*cg(x,0.,.047)*f;float under=cg(p.y,.108-.09*(x-.04),.004)*cg(x,.044,.022)*f;col*=1.-.13*curl-.15*crow-.13*naso-.08*forehead-.12*under;
    float brow=cg(p.y,.149+.004*sin(clamp((x-.035)/.032,0.,1.)*2.8),.0028)*cg(x,.045,.025)*f;col=mix(col,vec3(.25,.048,.020),brow*.65);
    `}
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
// A fitted curved cap is built as a continuous ring surface, with a scalloped
// front edge where the character's reference costume calls for exposed face.
function fittedCap(T,p,{material,rx=.12,rz=.11,center=.12,height=.13,front=1.37,back=1.88,n=48,rows=24,phase=0,name='Fitted cranial garment'}){
 const v=[],ix=[],uv=[];for(let j=0;j<=rows;j++)for(let k=0;k<=n;k++){
  const t=j/rows,a=2*Math.PI*k/n,c=Math.cos(a),end=1.68+(front-1.68)*Math.max(0,c)+(back-1.68)*Math.max(0,-c),phi=.005+t*end,r=Math.sin(phi),detail=.001*Math.sin(24*a+phase+13*t)*r;
  v.push(Math.sin(a)*(rx*r+detail),center+height*Math.cos(phi),-.006+c*(rz*r+detail));uv.push(k/n,t);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+1;ix.push(a,a+n+1,b,b,a+n+1,b+n+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return mesh(T,p,g,material,name);
}
function matte(T,color,roughness=.73,metalness=0){return new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide});}
function wovenFinish(T,base){
 if(typeof document==='undefined')return base;
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');ctx.fillStyle='#888';ctx.fillRect(0,0,256,256);
 for(let x=0;x<256;x++){const v=145+38*Math.sin(x*.79)+15*Math.sin(x*2.42);ctx.strokeStyle='rgb('+[Math.round(v),Math.round(v),Math.round(v)].join(',')+')';ctx.lineWidth=.7+.18*Math.sin(x*.6);ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+3,85,x-2,171,x,256);ctx.stroke();}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2,1);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;base.map=t;base.bumpMap=t;base.bumpScale=.0003;return base;
}
function karnakCowl(T,p,mobile){
 const green=matte(T,0x246d48,.77),dark=matte(T,0x142a26,.68);
 fittedCap(T,p,{material:green,rx:.128,rz:.117,center:.145,height:.192,front:1.585,back:1.88,n:mobile?36:60,rows:mobile?20:32,name:'Karnak high fitted green helm'});
 // Black narrow band across the forehead, continuous around the rear seam.
 const points=[];for(let k=0;k<=64;k++){const a=k/64*2*Math.PI,c=Math.cos(a),y=.145-.024*Math.max(0,-c);points.push([Math.sin(a)*.129,y,-.006+c*.119]);}
 tube(T,p,points,.0045,dark);

}
function tritonFins(T,p,mobile){
 const fin=matte(T,0x8ab24b,.67),deep=matte(T,0x547733,.66),rib=matte(T,0xb1cd70,.68);
 // Curved webbed ear fins conceal reduced human ear silhouette. The raised
 // ribs run along each actual membrane rather than floating rods.
 for(const side of [-1,1]){
  const vertices=[],idx=[],rows=20,n=18;
  const edge=[new T.Vector3(side*.087,.092,.011),new T.Vector3(side*.119,.132,-.009),new T.Vector3(side*.165,.186,-.036),new T.Vector3(side*.119,.182,.012),new T.Vector3(side*.092,.184,.027)];
  const border=new T.CatmullRomCurve3(edge,false,'catmullrom',.32);
  const base=new T.Vector3(side*.092,.132,.013);
  for(let j=0;j<=rows;j++)for(let k=0;k<=n;k++){const u=j/rows,t=k/n,target=border.getPointAt(t),q=base.clone().lerp(target,u);q.z+=.008*Math.sin(u*Math.PI)*Math.sin(t*Math.PI);vertices.push(...q.toArray());}
  for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);g.computeVertexNormals();mesh(T,p,g,fin,'Curved aquatic ear membrane');
  for(const k of [.18,.40,.63,.84]){const tip=border.getPointAt(k),q=base.clone().lerp(tip,.52);q.z+=.010;const b=base.clone();b.z+=.003;tube(T,p,[b.toArray(),q.toArray(),tip.toArray()],.0018,rib);}
  tube(T,p,edge.map(q=>q.toArray()),.0032,deep);
  // Gills inset to lateral cheeks, following individual head morphology.
  for(let j=0;j<3;j++){const y=.077+j*.013;tube(T,p,[[side*.070,y,.070],[side*.085,y-.004,.048],[side*.089,y+.006,.027]],.0018,deep);}
 }
 // One continuous dorsal crest. The top ridge tapers down the back of the skull.
 const P=[],I=[],n=32,m=10;for(let j=0;j<=n;j++){const t=j/n,z=.073-.151*t,base=.180+.047*Math.sin(Math.PI*t),height=.012+.050*Math.pow(Math.sin(Math.PI*t),.65);for(let k=0;k<=m;k++){const v=k/m,x=(2*v-1)*(.013*Math.sin(Math.PI*t)+.003),y=base+height*Math.pow(1-Math.abs(2*v-1),.93);P.push(x,y,z);}}
 for(let j=0;j<n;j++)for(let k=0;k<m;k++){const a=j*(m+1)+k;I.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();mesh(T,p,g,deep,'Continuous tapered dorsal cranial crest');
}
function boltFork(T,p){
 const navy=matte(T,0x183c72,.77),light=matte(T,0xc6d4de,.40,.35);
 // Actual comic white tuning fork is a narrow raised forehead piece, not
 // a generic helmet crest. Its lower stem follows the cowl and remains
 // away from the exposed nose and eye apertures.
 tube(T,p,[[0,.138,.108],[0,.181,.107],[0,.223,.091]],.0068,light);
 for(const side of [-1,1])tube(T,p,[[0,.205,.101],[side*.020,.230,.091],[side*.033,.267,.063],[side*.040,.287,.043]],.0054,light);

}
function medusaMane(T,p,mobile){
 const crimson=matte(T,0xbd342b,.60),silver=matte(T,0xcdd4d9,.37,.40),inner=matte(T,0x5e174b,.72);
 const hairMat=wovenFinish(T,crimson);
 fittedCap(T,p,{material:hairMat,rx:.133,rz:.128,center:.136,height:.164,front:1.18,back:2.0,n:mobile?54:90,rows:mobile?28:44,name:'Medusa swept auburn crown'});
 const mane=new T.Group();p.add(mane);
 // Volumetric combed red mane from the bridal silhouette. The broad back
 // curtain carries a continuous wave pattern and cascades below shoulders;
 // tapered front and side strands remain distinct.
 const P=[],uv=[],I=[],C=[],n=mobile?52:88,m=mobile?36:54;
 for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
  const v=j/m,a=Math.PI*.36+Math.PI*1.28*k/n,c=Math.cos(a),side=Math.abs(Math.sin(a)),wave=Math.sin(a*10-v*15),broad=Math.sin(v*Math.PI*.87),r=.129+.165*broad+.019*wave*broad+.004*Math.sin(a*30-v*18),y=.188-v*(.92+.035*Math.sin(a*5)),x=Math.sin(a)*r,z=c*(r*.73)-.026-.077*v+.016*wave*broad;
  P.push(x,y,z);uv.push(k/n,v);const tint=.87+.11*Math.sin(a*10-v*15)+.035*Math.sin(a*28-v*27);C.push(tint,tint,tint);
 }
 for(let j=0;j<m;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;I.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();const maneMat=hairMat.clone();maneMat.vertexColors=true;mesh(T,mane,g,maneMat,'Continuous flowing red bridal mane');
 for(const side of [-1,1]){
  const curve=new T.CatmullRomCurve3([[side*.098,.211,.012],[side*.136,.141,.017],[side*.162,.055,.025],[side*.183,-.060,.019],[side*.218,-.192,-.027],[side*.221,-.297,-.060]].map(q=>new T.Vector3(...q)));
  mesh(T,mane,new T.TubeGeometry(curve,36,.021,14,false),hairMat,'Sculpted swept side lock');
  // Fitted silver bridal ornament. Restrained bevels over the forehead
  // and temple, preserving visible anatomical cheek and eye detail.
  tube(T,p,[[side*.021,.148,.114],[side*.054,.164,.110],[side*.096,.195,.079],[side*.092,.236,.048],[side*.060,.274,.031]],.0055,silver);
  tube(T,p,[[side*.095,.151,.087],[side*.111,.139,.061],[side*.106,.108,.065]],.0035,inner);
 }
 tube(T,p,[[0,.154,.119],[0,.204,.108],[0,.251,.078],[0,.293,.047]],.0062,silver);
 return mane;
}
function officiantHair(T,p,mobile){
 const red=wovenFinish(T,matte(T,0xa1422a,.73)),hair=new T.Group();p.add(hair);
 // Short older red-brown hairstyle wraps the skull; no floating strip at
 // the temples. The broad forehead and raised hairline remain visible.
 fittedCap(T,hair,{material:red,rx:.110,rz:.106,center:.125,height:.134,front:1.03,back:1.91,n:mobile?44:68,rows:mobile?20:32,name:'Fitted short swept red-brown hair'});return hair;
}
function anatomicalEyeMaterial(T,id){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.25,side:T.FrontSide});
 const tint=id==='triton'?'vec3(.34,.20,.035)':id==='karnak'?'vec3(.20,.095,.035)':id==='celebrant'?'vec3(.23,.105,.045)':id==='bolt'?'vec3(.14,.29,.46)':'vec3(.18,.10,.035)';
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 anatomicalEyeSpace;varying vec3 aEye;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\naEye=anatomicalEyeSpace;');
  s.fragmentShader='varying vec3 aEye;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 c=vec3(sign(aEye.x)*.03781,.01959,.0763);
    vec3 d=normalize((aEye-c)/vec3(.0191,.0181,.0164));
    vec2 q=d.xy/.44;float r=length(q),f=smoothstep(.20,.52,d.z);
    vec3 sclera=mix(vec3(.89,.86,.76),vec3(.62,.28,.22),smoothstep(.64,.99,abs(d.x))*.16);
    vec3 iris=${tint};iris*=.70+.30*sin(atan(q.y,q.x)*33.+r*11.);
    iris=mix(iris,iris*.36,smoothstep(.77,1.,r));
    vec3 col=mix(sclera,iris,(1.-smoothstep(.90,1.04,r))*f);
    col=mix(col,vec3(.009,.007,.004),(1.-smoothstep(.35,.46,r))*f);
    diffuseColor.rgb=col;
  `);
 };m.customProgramCacheKey=()=> 'courtIris252-'+id;return m;
}
export function createCourtHead251(T,p,id,{mobile=false}={}){
 const female=id==='crystal'||id==='medusa',a=atlas(T,female),g=geo(T,female?FEMALE:MALE.face,female?10000:16000,id),face=mesh(T,p,g,skinMaterial(T,id,a),id+' individual licensed anatomical sculpture');
 if(!female)attachNpcHeadLod252(T,p,face,{mobile});
 const eyes=[];
 if(female){for(const side of [-1,1]){
  const eg=new T.SphereGeometry(1,mobile?24:32,mobile?14:20),pos=eg.attributes.position,uv=eg.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,.704+pos.getX(i)*.289,.704+pos.getY(i)*.289);
  const pivot=new T.Group();pivot.position.set(...courtPoint251(id,side*.0414,.022,.0738));p.add(pivot);
  const eye=mesh(T,pivot,eg,new T.MeshPhysicalMaterial({color:0xffffff,map:a.iris,roughness:.28,clearcoat:.42,clearcoatRoughness:.17}),'Natural inset eye');
  eye.scale.set(.0207*.925,.020*.875,.0191*.92);eye.castShadow=false;eyes.push(pivot);
 }}else {
  const eg=geo(T,MALE.eyes,16000,id),pos=eg.attributes.position,raw=new Int16Array(b64(MALE.eyes.p).buffer);eg.setAttribute('anatomicalEyeSpace',new T.BufferAttribute(Float32Array.from(raw,x=>x/16000),3));for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)-.125);pos.needsUpdate=true;eg.computeBoundingSphere();const pivot=new T.Group();pivot.position.y=.125;p.add(pivot);
  const eye=mesh(T,pivot,eg,anatomicalEyeMaterial(T,id),'Fitted colored iris and pupil surfaces');eye.castShadow=false;eyes.push(pivot);
 }
 const hair=id==='crystal'?crystalHair(T,p,mobile):id==='medusa'?medusaMane(T,p,mobile):id==='gorgon'?(gorgonCrown(T,p),null):id==='karnak'?(karnakCowl(T,p,mobile),null):id==='triton'?(tritonFins(T,p,mobile),null):id==='bolt'?(boltFork(T,p),null):officiantHair(T,p,mobile);
 return {eyes,hair,face};
}
