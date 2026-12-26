import {refineNpcSurfaces267,applyNpcMaterial267} from './npc-fidelity267.js?v=267';
import {createRoyalCouture254,ROYAL_COUTURE254} from './royal-couture254.js?v=254';
import {createBoltCouture255} from './bolt-couture255.js?v=255';
import {createMedusaCouture254} from './medusa-couture254.js?v=254';
import {createCrystalCouture253} from './crystal-couture253.js?v=253';
import {createCourtHead251} from './inhuman-head251.js?v=253';
// Original in-game anatomy, costumes and peaceful performances from Annual 18 (1984),
// pp.15–18, 21, 28, 33, 36 and 40. The printed artwork is not embedded.
// All actors share the actual Attilan scene. No pathfinding or scripted translation.
export const INHUMAN_CAST_ANCHORS=Object.freeze({
 crystal:Object.freeze([-6,26]),karnak:Object.freeze([6,26]),gorgon:Object.freeze([-8,38.5]),triton:Object.freeze([8,39])
});
export const INHUMAN_CAST_INFO=Object.freeze({
 crystal:Object.freeze({name:'Crystal',dialogue:'Welcome to Attilan! We have been preparing the celebrations all morning. The colors of the city are especially lovely today.',assistance:'Crystal arranges a shifting display of elemental colors for the ceremony.'}),
 karnak:Object.freeze({name:'Karnak',dialogue:'Our customs are often unfamiliar to visitors. Take a moment to observe the ornamental patterns; each one has a meaning.',assistance:'Karnak explains the repeating patterns of the ceremonial mosaics.'}),
 gorgon:Object.freeze({name:'Gorgon',dialogue:'You have arrived just in time. I am helping move the wedding decorations; there is no shortage of things to do!',assistance:'Gorgon helps carry ceremonial decorations and heavy display stands.'}),
 triton:Object.freeze({name:'Triton',dialogue:'The gardens are quiet today. The aquatic sculpture catches the palace light beautifully; you should see it before the festival ends.',assistance:'Triton explains the aquatic motifs and artwork of Attilan.'})
});
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
export function createInhumanCast(T,parent,{anchors=INHUMAN_CAST_ANCHORS,fits=null,mobile=false,ceremonial=false}={}){
 const group=new T.Group(); group.name=ceremonial?'Annual 18 • Royal couple and officiant':'Annual 18 • Inhuman royal guests';parent.add(group);
 const palette=new Map();
 const mat=(color,rough=.75,metal=.0)=>{const k=[color,rough,metal].join(':');if(!palette.has(k))palette.set(k,new T.MeshStandardMaterial({color,roughness:rough,metalness:metal}));return palette.get(k);};
 const materials={ink:mat(0x14222e),white:mat(0xf0e9de),silver:mat(0xb9c9da,.33,.4),blue:mat(0x1686af,.64),yellow:mat(0xfbd333,.67),green:mat(0x26774d),green2:mat(0x1d543c),purple:mat(0x83317f),lime:mat(0x92b856),limeDark:mat(0x597c37),skin:mat(0xd6a07d),pale:mat(0xe5b394),blush:mat(0xa45b5a),red:mat(0x822429),red2:mat(0xb13c36),olive:mat(0x7e8146),oliveShade:mat(0x565b35),black:mat(0x1e2430),hair:mat(0xc78730),hairShine:mat(0xeaa54c),hairDark:mat(0x9d5c25)};
 const M=materials,N=mobile?20:28;
 const court={violet:mat(0x88287b,.68),violetDark:mat(0x4f1b52,.66),redHair:mat(0xb42826,.71),redHighlight:mat(0xe34c30,.70),blueSuit:mat(0x173765,.76),blueDark:mat(0x102a49,.76),white:mat(0xf1eee1,.65),whiteShade:mat(0xb7cbda,.72),rose:mat(0xd69f87,.77)};
 const info=ceremonial?{medusa:{name:'Medusa',dialogue:'Welcome to our wedding.',assistance:''},bolt:{name:'Black Bolt',dialogue:'',assistance:''},celebrant:{name:'Officiant',dialogue:'',assistance:''}}:INHUMAN_CAST_INFO;

 const obj=(p,g,m,x=0,y=0,z=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.castShadow=!mobile;q.receiveShadow=true;p.add(q);return q;};
 const node=(p,x=0,y=0,z=0)=>{const q=new T.Group();q.position.set(x,y,z);p.add(q);return q;};
 // Sculpted anatomical section profile: [height, half-width, half-depth, front offset].
 // Nonuniform rings form a continuous surface with interpolated shape variation.
 // Closed, interpolated sculpture surface with a true shared normal seam.
 function ringsGeometry(sections,n=N,sculpt=null){
  const rings=[],positions=[],ix=[];
  const smooth=(p0,p1,p2,p3,t)=>.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);
  for(let j=0;j<sections.length-1;j++){
   const a=sections[Math.max(j-1,0)],b=sections[j],c=sections[j+1],d=sections[Math.min(j+2,sections.length-1)];
   const steps=mobile?2:3;
   for(let k=0;k<steps;k++){const t=k/steps;const row=[b[0]+(c[0]-b[0])*t];for(let q=1;q<=4;q++)row.push(smooth(a[q]||0,b[q]||0,c[q]||0,d[q]||0,t));row[1]=Math.max(.001,row[1]);row[2]=Math.max(.001,row[2]);rings.push(row);}
  }
  rings.push(sections.at(-1));
  for(const [y,rx,rz,c=0,bump=0] of rings)for(let k=0;k<n;k++){
   const a=k/n*Math.PI*2,x=Math.sin(a)*rx,z=Math.cos(a),relief=bump*Math.max(0,z)*Math.exp(-Math.pow((Math.abs(x)-rx*.35)/(rx*.29+.001),2));
   positions.push(x,y,c+z*rz+relief+(sculpt?.(x,y,z)??0));
  }
  for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){let a=j*n+k,b=j*n+(k+1)%n,c=a+n,d=b+n;ix.push(a,b,c,b,d,c);}
  const bottom=positions.length/3;positions.push(0,rings[0][0],rings[0][3]||0);const top=positions.length/3;positions.push(0,rings.at(-1)[0],rings.at(-1)[3]||0);
  for(let k=0;k<n;k++){ix.push(bottom,(k+1)%n,k);const a=(rings.length-1)*n+k,b=(rings.length-1)*n+(k+1)%n;ix.push(top,a,b);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
  return g;
 }
 function loft(p,sections,m,n=N){return obj(p,ringsGeometry(sections,n),m);}
 // Seamless continuous arm/leg surface across existing articulation, with
 // bounded smooth joint weights. Render-only; the same pose nodes are driven
 // by the existing idle/walk/conversation animator.
 function skinLimb(p,joint,sections,m,cut=null){
   const n=mobile?20:32,g=ringsGeometry(sections,n);
   const pos=g.attributes.position,jy=joint.position.y,skinIndex=[],skinWeight=[];
   for(let i=0;i<pos.count;i++){const t=clamp((jy+.065-pos.getY(i))/.13,0,1),w=t*t*(3-2*t);skinIndex.push(0,1,0,0);skinWeight.push(1-w,w,0,0);}
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(skinWeight,4));
   if(cut!==null){const a=g.index.array,parts=[[],[]];for(let i=0;i<a.length;i+=3){const choice=(pos.getY(a[i])+pos.getY(a[i+1])+pos.getY(a[i+2]))/3<cut?1:0;parts[choice].push(a[i],a[i+1],a[i+2]);}g.setIndex(parts[0].concat(parts[1]));g.addGroup(0,parts[0].length,0);g.addGroup(parts[0].length,parts[1].length,1);}

   const sk=new T.SkinnedMesh(g,m);sk.name='Continuous weighted anatomical surface';sk.castShadow=!mobile;sk.receiveShadow=true;p.add(sk);p.updateWorldMatrix(true,true);sk.bind(new T.Skeleton([p,joint]));sk.frustumCulled=false;
   return sk;
 }
 const ellipsoid=(p,m,x,y,z,sx,sy,sz)=>{const q=obj(p,new T.SphereGeometry(1,mobile?12:20,mobile?8:14),m,x,y,z);q.scale.set(sx,sy,sz);return q;};
 function tube(p,pts,r,m,n=12){return obj(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),n,r,7,false),m);}
 function patch(p,points,m){const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.computeVertexNormals();const mm=m.clone();mm.side=T.DoubleSide;return obj(p,g,mm);}
 function ring(p,y,rx,rz,r,m,center=0){let pts=[];for(let k=0;k<=32;k++){let a=k/32*Math.PI*2;pts.push([rx*Math.sin(a),y,rz*Math.cos(a)+center]);}return tube(p,pts,r,m,32);}
 // Restrained cloth fiber relief on only woven costume surfaces; lighting
 // remains the engine's existing PBR response.
 for(const material of new Set([M.yellow,M.blue,M.green,M.green2,M.red,M.red2,M.olive,M.oliveShade,M.purple,M.white,court.violet,court.violetDark,court.white,court.whiteShade,court.blueSuit])){
  material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 vCourtCloth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvCourtCloth=position;');
   shader.fragmentShader='varying vec3 vCourtCloth;\n'+shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat yarn=sin(vCourtCloth.y*530.+vCourtCloth.z*270.)*sin(vCourtCloth.x*440.+vCourtCloth.z*340.);diffuseColor.rgb*=1.+yarn*.030;');
  };material.customProgramCacheKey=()=> 'courtWoven250';
 }
 const specs=ceremonial?{medusa:{h:1.82,w:1,top:court.violet,bottom:court.violetDark,arm:court.violet,glove:court.violet,boot:court.violetDark,skin:M.pale,female:true},bolt:{h:1.93,w:1.12,top:court.blueSuit,bottom:court.blueSuit,arm:court.blueSuit,glove:court.blueSuit,boot:court.blueDark,skin:M.skin},celebrant:{h:1.77,w:1.05,top:court.white,bottom:court.white,arm:court.white,glove:court.rose,boot:court.whiteShade,skin:court.rose}}:{
  crystal:{h:1.73,w:.90,top:M.yellow,bottom:M.yellow,arm:M.yellow,glove:M.blue,boot:M.blue,skin:M.pale,female:true},
  karnak:{h:1.61,w:.83,top:M.green,bottom:M.white,arm:M.white,glove:M.white,boot:M.white,skin:M.skin},
  gorgon:{h:2.14,w:1.39,top:M.red,bottom:M.olive,arm:M.skin,glove:M.skin,boot:M.oliveShade,skin:M.skin,heavy:true},
  triton:{h:1.81,w:1.04,top:M.lime,bottom:M.lime,arm:M.lime,glove:M.lime,boot:M.purple,skin:M.lime,aquatic:true}
 };
 function face(p,id,s){
  if(['crystal','gorgon','karnak','triton','medusa','bolt','celebrant'].includes(id))return createCourtHead251(T,p,id,{mobile});
  // Authored individual cranial silhouettes; nose bridge, cheekbones,
  // orbital recess and mouth/chin relief all belong to this single head.
  const config={crystal:{width:.96,jaw:.83,eye:.043,eyeH:.0105,nose:.026,chin:.006,cheek:.010,iris:0x47768c},
   karnak:{width:1.015,jaw:.92,eye:.045,eyeH:.009,nose:.025,chin:.009,cheek:.010,iris:0x38251b},
   gorgon:{width:1.15,jaw:1.17,eye:.052,eyeH:.009,nose:.036,chin:.019,cheek:.014,iris:0x55412d},
   triton:{width:.99,jaw:.85,eye:.046,eyeH:.011,nose:.013,chin:.007,cheek:.011,iris:0x9d79cd},
   medusa:{width:1.01,jaw:.89,eye:.047,eyeH:.012,nose:.025,chin:.008,cheek:.012,iris:0x497b6b},
   bolt:{width:1.09,jaw:1.13,eye:.049,eyeH:.010,nose:.030,chin:.016,cheek:.012,iris:0x38617a},
   celebrant:{width:1.04,jaw:1.04,eye:.046,eyeH:.008,nose:.028,chin:.011,cheek:.011,iris:0x77513b}}[id];
  const faceGroup=node(p),G=(x,y,cx,cy,sx,sy)=>Math.exp(-(((x-cx)/sx)**2+((y-cy)/sy)**2));
  const outline=[[0,.022,.023,.023],[.017,.057*config.jaw,.056,.023],[.045,.081*config.jaw,.074,.018],[.075,.103*config.width,.080,.012],[.111,.112*config.width,.090,.011],[.147,.111*config.width,.094,.008],[.185,.102*config.width,.097,.004],[.217,.078*config.width,.079,0],[.238,.025,.033,-.003],[.240,.002,.002,0]];
  function relief(x,y,front){
   if(front<0)return 0;
   return Math.pow(front,.65)*(config.nose*G(x,y,0,.098,.022,.028)+config.nose*.53*G(x,y,0,.132,.012,.039)+config.chin*G(x,y,0,.028,.048,.02)
    +config.cheek*G(Math.abs(x),y,.072,.10,.025,.022)-.010*G(Math.abs(x),y,config.eye,.128,.028,.020)+.008*G(Math.abs(x),y,config.eye,.154,.034,.017)
    +.007*G(x,y,0,.062,.038,.010)-.004*G(x,y,0,.055,.043,.003));
  }
  const geo=ringsGeometry(outline,mobile?40:56,relief);const pos=geo.attributes.position,col=[],cSkin=new T.Color(s.skin.color),rim=new T.Color(id==='triton'?0x516f39:0xa06b52),lip=new T.Color(id==='crystal'?0xac5260:id==='triton'?0x526c39:0x9c544a);
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i),t=cSkin.clone(),fz=clamp((z-.035)/.055,0,1);t.lerp(rim,.09*fz*G(Math.abs(x),y,config.eye,.126,.033,.021));t.lerp(lip,.33*fz*G(x,y,0,.058,.035,.006));t.lerp(rim,.11*fz*G(Math.abs(x),y,.075,.096,.029,.032));col.push(t.r,t.g,t.b);}
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));const fm=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.78});const sculpt=obj(faceGroup,geo,fm);sculpt.name=id+' contiguous facial sculpt';
  // Sample the actual visible front surface for conforming eyes/lips, not
  // spheres pasted onto a face. A subtle asymmetric gaze and real lids.
  const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),hit=new T.Vector3(),ix=geo.index.array;
  const frontTriangles=[];for(let k=0;k<ix.length;k+=3)if(Math.max(pos.getZ(ix[k]),pos.getZ(ix[k+1]),pos.getZ(ix[k+2]))>.035)frontTriangles.push(k);
  function front(x,y){ray.origin.set(x,y,.4);let z=-Infinity;for(const k of frontTriangles){v1.fromBufferAttribute(pos,ix[k]);v2.fromBufferAttribute(pos,ix[k+1]);v3.fromBufferAttribute(pos,ix[k+2]);if(ray.intersectTriangle(v1,v2,v3,false,hit))z=Math.max(z,hit.z);}return Number.isFinite(z)?z:.085;}
  function skinPath(pts,thick,material){return tube(faceGroup,pts.map(([x,y])=>[x,y,front(x,y)+.002]),thick,material,16);}
  const eyes=[];
  const eyeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.48,side:T.DoubleSide});
  const mask=id==='karnak'||id==='gorgon'||id==='medusa'||id==='bolt';
  for(const side of [-1,1]){
   const cx=side*config.eye,cy=.126,rx=mask?.027:.029,ry=config.eyeH,points=[],colors=[],indices=[],n=24,m=8;
   if(mask){const verts=[],tri=[];for(let j=0;j<=6;j++)for(let k=0;k<=30;k++){const u=-1+2*k/30,v=-1+2*j/6,x=cx+u*.053,y=cy+v*.029*Math.sqrt(Math.max(0,1-u*u))+side*u*.009;verts.push(x,y,front(x,y)+.003);}for(let j=0;j<6;j++)for(let k=0;k<30;k++){let a=j*31+k;tri.push(a,a+1,a+31,a+1,a+32,a+31);}const maskGeo=new T.BufferGeometry();maskGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));maskGeo.setIndex(tri);maskGeo.computeVertexNormals();const mm=(id==='medusa'?court.violet:id==='bolt'?court.blueDark:M.ink).clone();mm.side=T.DoubleSide;obj(faceGroup,maskGeo,mm);}
   const pivot=node(faceGroup,cx,cy,front(cx,cy));
   for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
    const u=2*k/n-1,v=2*j/m-1,curve=Math.pow(Math.max(0,1-u*u),.70),x=cx+u*rx,y=cy+v*ry*curve+side*u*.002,z=front(x,y)+(mask?.006:.002)+.003*curve*(1-v*v),c=new T.Color(0xeae3d6);
    const r=Math.hypot((x-cx+.001)/.010,(y-cy)/.011);if(r<1)c.setHex(config.iris);if(r<.47)c.setHex(0x17171c);if(r>.82&&r<1.03)c.multiplyScalar(.65);if(Math.hypot(x-cx+.004,y-cy-.003)<.0017)c.setHex(0xfff8ed);
    if(j===m||j===0)c.setHex(j===m?0x35252a:0x9c6c5c);points.push(x-cx,y-cy,z-pivot.position.z);colors.push(c.r,c.g,c.b);
   }
   for(let j=0;j<m;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;indices.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
   const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(points,3));eg.setAttribute('color',new T.Float32BufferAttribute(colors,3));eg.setIndex(indices);eg.computeVertexNormals();obj(pivot,eg,eyeMat);eyes.push(pivot);
   if(!mask)skinPath([[side*.015,.150],[side*.038,.158],[side*.061,.155],[side*.081,.146]],.004,id==='crystal'?M.hairDark:id==='triton'?M.limeDark:M.ink);
   if(id!=='triton'){
    const ear=node(faceGroup,side*.105*config.width,.106,.004);ear.rotation.z=-side*.16;
    loft(ear,[[-.035,.007,.008,0],[-.026,.015,.013,0],[.003,.019,.016,0],[.026,.015,.012,0],[.035,.005,.004,0]],s.skin,20);
    const fold=ellipsoid(ear,M.blush,side*.008,-.002,.013,.007,.019,.003);fold.material=M.blush;
   }
  }
  const cheerful=id==='crystal'||id==='medusa',stern=id==='gorgon';
  skinPath([[-.038,.056+(cheerful?.008:stern?-.003:0)],[-.019,.060],[0,.057],[.019,.060],[.038,.056+(cheerful?.008:stern?-.003:0)]],.0017,id==='triton'?M.limeDark:M.blush);
  for(const side of [-1,1])skinPath([[side*.009,.082],[side*.016,.081],[side*.020,.084]],.0018,id==='triton'?M.limeDark:M.blush);
  if(id==='crystal'){
   // Page 15: apricot-gold swept fringe and the thick black temple circlet.
   // One sculpted scalp with a swept, irregular hairline and flowing
   // locks shaped as flattened connected ribbons, not separate hair balls.
   const hairP=[],hairIx=[],nh=mobile?40:72,rh=18;
   const hairC=[];
   for(let j=0;j<=rh;j++)for(let k=0;k<nh;k++){
    const a=k/nh*2*Math.PI,v=j/rh,c=Math.cos(a),x=Math.sin(a);
    const edge=.15+.016*Math.max(0,c)+.020*Math.sin(a*2-.8)*Math.max(0,c)-.040*Math.max(0,-c);
    const y=edge+( .275-edge)*v,rad=Math.sqrt(Math.max(0,1-v*v)),strand=Math.sin(a*21+v*8)*.0020;
    hairP.push((.128*rad+strand)*x,y,-.004+(.119*rad+strand)*c);
    const co=M.hair.color.clone().lerp(M.hairShine.color,clamp(.22+.18*Math.sin(a*5+v*4)+.06*Math.sin(a*21+v*8),0,1));hairC.push(co.r,co.g,co.b);
   }
   for(let j=0;j<rh;j++)for(let k=0;k<nh;k++){const a=j*nh+k,b=j*nh+(k+1)%nh;hairIx.push(a,b,a+nh,b,b+nh,a+nh);}
   const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(hairP,3));hg.setAttribute('color',new T.Float32BufferAttribute(hairC,3));hg.setIndex(hairIx);hg.computeVertexNormals();const hm=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide});obj(faceGroup,hg,hm);
   const hair=node(p);
   const curtain=[],curtainC=[],curtainI=[],nc=mobile?32:48,rc=22;
   for(let j=0;j<=rc;j++)for(let k=0;k<=nc;k++){
    const v=j/rc,a=Math.PI*.36+Math.PI*1.28*k/nc,wave=Math.sin(a*9-v*5),curv=Math.sin(v*Math.PI);
    const r=.114+.021*Math.sin(v*Math.PI*.85)+.007*wave*curv, y=.166-v*(.316+.017*Math.cos(a*6)),x=Math.sin(a)*r,z=Math.cos(a)*(.099+.02*curv)-.018-.02*v;
    curtain.push(x,y,z+.006*wave*curv);
    const co=M.hair.color.clone().lerp(M.hairShine.color,clamp(.26+.18*Math.sin(a*11-v*5)+.08*Math.sin(a*31+v*8),0,1));curtainC.push(co.r,co.g,co.b);
   }
   for(let j=0;j<rc;j++)for(let k=0;k<nc;k++){const a=j*(nc+1)+k,b=a+1;curtainI.push(a,a+nc+1,b,b,a+nc+1,b+nc+1);}
   const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(curtain,3));cg.setAttribute('color',new T.Float32BufferAttribute(curtainC,3));cg.setIndex(curtainI);cg.computeVertexNormals();obj(hair,cg,hm);
   for(const side of [-1,1])for(let i=0;i<2;i++){
    const q=node(hair,side*(.09+i*.019),.168,-.025-i*.025);q.rotation.z=side*.055;q.rotation.x=.12;
    loft(q,[[-.302+i*.026,.002,.002,.023],[-.265,.029,.016,.021],[-.18,.031,.023,.002],[-.090,.031,.028,-.018],[.008,.024,.024,-.005],[.028,.005,.006,0]],i?M.hair:M.hairShine,20);
   }
   for(const a of [-1,1]){
    tube(faceGroup,[[a*.108,.153,.045],[a*.126,.154,-.035],[a*.097,.154,-.096],[a*.035,.154,-.11]],.016,M.ink,12);
    ellipsoid(faceGroup,M.ink,a*.124,.154,.010,.017,.033,.040);
   }
   p.userData.hair=hair;
  }else if(id==='karnak'){
   // Page 16 and 40: prominent green hemispherical helmet with dark eye mask.
   loft(faceGroup,[[.129,.120,.110,-.002],[.186,.133,.119,-.005],[.254,.134,.113,-.008],[.304,.104,.088,-.006],[.337,.058,.050,-.004],[.350,.001,.001,0]],M.green);
   ring(faceGroup,.142,.123,.112,.007,M.ink,-.002);

  }else if(id==='gorgon'){
   loft(faceGroup,[[.14,.123,.092,-.006],[.19,.129,.106,-.008],[.23,.115,.091,0],[.265,.06,.050,0],[.275,.002,.002,0]],M.blue);
   // Angular beard/sideburns and polished, upward-sweeping head ornament (p.21).
   loft(faceGroup,[[-.034,.002,.002,.045],[-.012,.043,.043,.048],[.035,.072,.065,.035],[.057,.087,.064,.012]],M.ink);
   for(const a of [-1,1]){
    tube(faceGroup,[[a*.104,.181,.042],[a*.098,.101,.07],[a*.078,.058,.082]],.019,M.ink);
    const horn=loft(faceGroup,[[.155,.020,.027,.10],[.18,.049,.022,.116],[.218,.047,.017,.117],[.246,.025,.014,.108],[.288,.001,.001,.086]],M.silver,18);horn.position.x=a*.055;horn.rotation.z=a*-.25;

   }
  }else if(id==='triton'){
   // Finned green cranial silhouette; purple neck band and suit as in pp.16,18,40.
   for(const a of [-1,1]){
    patch(faceGroup,[[a*.095,.07,.01],[a*.17,.18,-.027],[a*.12,.18,.032],[a*.10,.19,.01],[a*.17,.18,-.027],[a*.12,.18,.032]],M.limeDark);
    tube(faceGroup,[[a*.10,.07,.015],[a*.14,.13,.01],[a*.17,.18,-.027]],.006,M.lime);
    for(let k=0;k<3;k++)tube(faceGroup,[[a*.084,.088+k*.014,.083],[a*.102,.086+k*.014,.060],[a*.108,.095+k*.014,.025]],.0028,M.limeDark,6);
   }
   for(let i=0;i<7;i++){
    const z=-.074+i*.024,y=.229+.027*Math.sin(i*Math.PI/6);
    patch(faceGroup,[[-.018,y-.018,z],[0,y+.033,z-.012],[.018,y-.018,z]],M.limeDark);
   }
  }
  if(id==='medusa'){
   // Annual 18 pp.19/21: prominent red mane and silver ceremonial mask.
   loft(faceGroup,[[.145,.11,.10,-.015],[.185,.124,.105,-.012],[.224,.119,.095,-.008],[.262,.078,.07,-.010],[.285,.001,.001,-.015]],court.redHair,48);
   for(const side of [-1,1]){
    skinPath([[side*.028,.149],[side*.068,.180],[side*.103,.150],[side*.099,.103]],.008,M.silver);
    tube(faceGroup,[[side*.093,.142,.069],[side*.111,.220,.035],[side*.083,.284,.022]],.007,M.silver,14);
   }
   const mane=node(p),verts=[],cv=[],idx=[],n=mobile?42:64,m=28;
   for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){const u=j/m,a=Math.PI*.33+Math.PI*1.34*k/n,twist=.016*Math.sin(a*10-u*7),r=.115+.17*Math.sin(u*Math.PI*.68),x=Math.sin(a)*(r+twist),z=Math.cos(a)*(r*.67+twist)-.039-.08*u,y=.183-1.01*u+.045*Math.sin(a*6)*u;verts.push(x,y,z);const c=court.redHair.color.clone().lerp(court.redHighlight.color,clamp(.23+.20*Math.sin(a*11-u*7)+.10*Math.sin(a*27-u*17),0,1));cv.push(c.r,c.g,c.b);}
   for(let j=0;j<m;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+1;idx.push(a,a+n+1,b,b,a+n+1,b+n+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cv,3));g.setIndex(idx);g.computeVertexNormals();obj(mane,g,new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}));p.userData.hair=mane;
  }else if(id==='bolt'){
   // Contoured cowl and silver fork motif from the wedding pages, with
   // a visible integrated lower face and fitted upper mask.
   loft(faceGroup,[[.148,.119,.102,-.003],[.185,.121,.107,-.005],[.218,.106,.093,-.004],[.249,.058,.055,-.003],[.263,.001,.001,0]],court.blueDark,48);
   const cp=[],ci=[],cn=48,cr=15;
   for(let j=0;j<=cr;j++)for(let k=0;k<=cn;k++){
    const v=j/cr,a=Math.PI*.33+Math.PI*1.34*k/cn,y=.028+v*.142,x=Math.sin(a)*(.076+.041*Math.sin(v*Math.PI*.5)),z=Math.cos(a)*(.068+.045*Math.sin(v*Math.PI*.5))-.001;cp.push(x,y,z);
   }for(let j=0;j<cr;j++)for(let k=0;k<cn;k++){const a=j*(cn+1)+k,b=a+1;ci.push(a,b,a+cn+1,b,b+cn+1,a+cn+1);}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(cp,3));cg.setIndex(ci);cg.computeVertexNormals();const cm=court.blueDark.clone();cm.side=T.DoubleSide;obj(faceGroup,cg,cm);
   for(const side of [-1,1]){
    skinPath([[side*.107,.150],[side*.095,.113],[side*.082,.084],[side*.065,.071]],.013,court.blueSuit);
    tube(faceGroup,[[side*.004,.149,.112],[side*.026,.209,.108],[side*.053,.255,.069]],.008,M.silver,20);
   }
   skinPath([[0,.125],[0,.153],[0,.181]],.009,M.silver);
  }else if(id==='celebrant'){
   // Red-brown cropped temples; an individualized mature face, not the
   // repeated town civilian hairstyle.
   for(const side of [-1,1]){
    const q=node(faceGroup,side*.094,.151,-.031);q.rotation.z=-side*.19;
    loft(q,[[-.063,.006,.015,.015],[-.026,.021,.035,-.005],[.026,.023,.040,-.016],[.057,.007,.014,-.020]],court.redHair,20);
    skinPath([[side*.021,.152],[side*.044,.157],[side*.074,.148]],.0035,court.redHair);
   }
  }
  return {eyes,hair:p.userData.hair};
 }
 function suit(id,p,s,overlayOnly=false){
  const w=s.w;
  if(!overlayOnly){
  loft(p,[[-.114,.13*w,.092,0],[-.091,.185*w,.111,0],[.023,.175*w,.111,0],[.075,(s.female?.137:.176)*w,.103,0],[.13,.171*w,.111,0],[.20,.203*w,.143,.008,s.female?.021:0],[.245,.222*w,.137,.007,s.female?.039:s.heavy?.022:0],[.29,.241*w,.134,.007,s.female?.018:s.heavy?.016:0],[.35,.223*w,.113,-.003],[.386,.145*w,.091,0],[.397,.076*w,.069,0],[.405,.052,.054,0]],s.top);
  // Tailored garment seam detail follows each chest and shoulder profile.
  for(const a of [-1,1]) {
    const thread=id==='crystal'?M.hairShine:id==='karnak'?M.green2:id==='gorgon'?M.red2:M.limeDark;
    tube(p,[[a*.15*w,.325,.099],[a*.186*w,.245,.137],[a*.152*w,.15,.127],[a*.132*w,.092,.108]],.0026,thread,22);
    tube(p,[[a*.14*w,.325,-.094],[a*.17*w,.24,-.128],[a*.138*w,.12,-.104]],.0026,thread,20);
  }
  // True volume neck, connected to torso.
  if(id==='gorgon'){const neck=s.skin.clone();neck.color.setHex(0xca9976);neck.roughness=.72;loft(p,[[.385,.064,.058,0],[.412,.059,.054,-.002],[.437,.059,.053,-.002],[.450,.047,.043,-.002]],neck,40);}else if(!['crystal','medusa','karnak','triton','bolt','celebrant'].includes(id))loft(p,[[.385,.064,.058,0],[.445,.058,.055,0],[.465,.053,.047,0]],s.skin);
  }
  if(id==='crystal'){
   tube(p,[[-.076,.395,.057],[0,.350,.117],[.076,.395,.057]],.016,M.blue);

   for(const a of [-1,1])tube(p,[[a*.172,.012,.054],[a*.103,-.035,.116],[0,-.047,.119]],.016,M.blue);
   ring(p,.071,.158*w,.116,.013,M.blue);for(const a of [-1,1]){const buckle=ellipsoid(p,M.blue,a*.030,.071,.128,.030,.018,.013);buckle.rotation.z=-a*.48;}
  }else if(id==='karnak'){
   if(!overlayOnly)ring(p,.085,.202*w,.115,.013,M.ink);
   tube(p,[[-.075,.392,.06],[0,.338,.122],[.075,.392,.06]],.011,M.green2);
   const tunic=overlayOnly?M.green.clone():M.green;
   if(overlayOnly){tunic.onBeforeCompile=shader=>{M.green.onBeforeCompile(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float y=vCourtCloth.y,x=abs(vCourtCloth.x);float belt=smoothstep(.007,.016,y)*(1.-smoothstep(.048,.055,y));float welt=1.-smoothstep(.002,.005,abs(mod(x+.016,.055)-.0275));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.027,.030),belt);diffuseColor.rgb*=1.-.15*welt*(1.-belt);`);
   };tunic.customProgramCacheKey=()=> 'courtTunic254';}
   loft(p,overlayOnly?[[-.34,.160,.116,-.002],[-.314,.174,.127,0],[-.15,.169,.130,0],[-.025,.165,.134,0],[.055,.171,.139,0]]:[[-.39,.174,.115,-.002],[-.36,.182,.12,0],[-.10,.175,.122,0],[.055,.158,.117,0]],tunic,32);
   // Separate raised seams follow the straight hanging green tunic.
   if(!overlayOnly)for(let i=0;i<4;i++){let x=(i-1.5)*.055;tube(p,overlayOnly?[[x,.02,.106],[x*.9,-.13,.114],[x*.85,-.30,.110]]:[[x,.02,.11],[x*.9,-.13,.124],[x*.85,-.36,.119]],.0025,M.green2,12);}
  }else if(id==='gorgon'){
   // Folded olive mantle, red fitted vest, tall red collar and silver belt.
   // Raised red collar is visibly distinct behind the head (Annual 18 p.21).
   const collarP=[],collarI=[],n=mobile?28:44;for(let j=0;j<=9;j++)for(let k=0;k<=n;k++){const v=j/9,a=Math.PI*.29+Math.PI*1.42*k/n,r=.075+.047*v;collarP.push(Math.sin(a)*r,.39+.125*v,Math.cos(a)*r-.006);}
   for(let j=0;j<9;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;collarI.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}const cg=new T.BufferGeometry();cg.setAttribute('position',new T.Float32BufferAttribute(collarP,3));cg.setIndex(collarI);cg.computeVertexNormals();const cm=M.red2.clone();cm.side=T.DoubleSide;obj(p,cg,cm);

   if(overlayOnly){
    // Separate folded mantle; broaden across the shoulders but fall naturally
    // toward the sternum. Continuous drape rather than straight rigid bars.
    const pos=[],idx=[],cols=[],n=64,m=20;
    for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
      const u=j/m,a=k/n*Math.PI*2,front=Math.max(0,Math.cos(a)),back=Math.max(0,-Math.cos(a));
      const fold=.009*Math.sin(u*5*Math.PI+a*.6)*Math.sin(Math.PI*u);
      const r=.076+(.327+.010*Math.sin(a*2))*Math.sin(u*Math.PI*.5);
      const dep=.080+(.172+front*.024)*Math.sin(u*Math.PI*.5);
      const yy=.425-u*(.088+.104*front+.029*back)+.059*Math.abs(Math.sin(a))*u+fold;
      pos.push(Math.sin(a)*(r+fold),yy,Math.cos(a)*(dep+fold)-.004);
      const co=M.olive.color.clone().lerp(M.oliveShade.color,.08+.37*(1-Math.sin(u*5*Math.PI+a*.6))*.5);cols.push(co.r,co.g,co.b);
    }for(let j=0;j<m;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k;idx.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}
    const mg=new T.BufferGeometry();mg.setAttribute('position',new T.Float32BufferAttribute(pos,3));mg.setAttribute('color',new T.Float32BufferAttribute(cols,3));mg.setIndex(idx);mg.computeVertexNormals();
    obj(p,mg,new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide}));
    ellipsoid(p,M.silver,0,.053,.187,.046,.025,.014);
   }else{
   loft(p,[[.31,.25*w,.14,-.005],[.345,.262*w,.18,-.017],[.39,.218*w,.16,-.008],[.433,.145*w,.132,0],[.47,.073,.074,0]],M.olive);
   for(let i=0;i<5;i++){
    const y=.35+i*.014;
    tube(p,[[-.27*w,y+.04,.019],[-.17*w,y,.103],[0,y-.028,.159],[.17*w,y,.10],[.27*w,y+.04,.019]],.011,i%2?M.olive:M.oliveShade,18);
   }
   ring(p,.071,.193*w,.116,.023,M.silver);ellipsoid(p,M.silver,0,.072,.143,.062,.034,.009);
   }

   if(!overlayOnly)for(let i=0;i<3;i++)tube(p,[[-.115,.15+i*.044,.112],[0,.153+i*.044,.135],[.115,.15+i*.044,.112]],.008,M.red2);
  }else if(id==='triton'){
   if(overlayOnly)loft(p,[[.383,.070,.069,0],[.390,.073,.071,0],[.412,.067,.069,0]],M.purple,32);
   if(!overlayOnly){ring(p,.405,.082,.078,.019,M.purple);
   for(const a of [-1,1])tube(p,[[a*.066,.409,.055],[a*.194,.323,.106],[a*.18,.17,.11],[a*.145,.06,.09]],.018,M.purple);
   ring(p,.055,.17*w,.116,.024,M.purple);
   loft(p,[[-.17,.145*w,.104,0],[-.127,.198*w,.117,0],[-.085,.203*w,.122,0],[.018,.19*w,.115,0]],M.purple);
   }
   if(!overlayOnly)for(let j=0;j<7;j++){const y=.13+j*.032;for(let k=0;k<7;k++){const x=(k-3)*.035+(j%2)*.012;if(Math.abs(x)<.115){const z=.135-.70*x*x;tube(p,[[x-.012,y,z],[x,y-.009,z+.002],[x+.012,y,z]],.0028,M.limeDark,4);}}}
  }
 }
 // Merge same-material static surface fragments within each articulation. Each
 // moving shoulder, elbow, knee, hand, head and hair node stays independent.
 function batchStatic(p){
  for(const child of [...p.children])if(child.isGroup||child.isBone)batchStatic(child);
  const buckets=new Map();
  for(const child of p.children){if(!child.isMesh||child.isSkinnedMesh||child.geometry?.attributes?.color||!child.geometry?.attributes?.normal)continue;const key=child.material.uuid;if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(child);}
  for(const list of buckets.values()){
   if(list.length<2)continue;
   const positions=[],normals=[],indices=[];
   for(const q of list){
    q.updateMatrix();const a=q.geometry.attributes.position,b=q.geometry.attributes.normal;
    const normalMatrix=new T.Matrix3().getNormalMatrix(q.matrix),offset=positions.length/3;
    const v=new T.Vector3(),n=new T.Vector3();
    for(let j=0;j<a.count;j++){v.fromBufferAttribute(a,j).applyMatrix4(q.matrix);n.fromBufferAttribute(b,j).applyMatrix3(normalMatrix).normalize();positions.push(v.x,v.y,v.z);normals.push(n.x,n.y,n.z);}
    const ix=q.geometry.index;
    for(let j=0;j<(ix?ix.count:a.count);j++)indices.push(offset+(ix?ix.getX(j):j));
    p.remove(q);q.geometry.dispose();
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setIndex(indices);geo.computeBoundingSphere();obj(p,geo,list[0].material);
  }
 }
 // Garments cut to character silhouette: layered cloth surfaces with
 // authored folds and metal edging rather than a box/cone costume.
 function clothDrape(parent,{top,bottom,high,low,back=false,material,depth=.68,shift=0,taper=0}){
   const p=[],ix=[],n=mobile?40:64,m=mobile?16:24;for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){const v=j/m,a=back?Math.PI*.29+Math.PI*1.42*k/n:Math.PI*2*k/n;
     const fold=(.012+.028*v)*Math.sin(a*(back?8:11)+v*1.2),r=top+(bottom-top)*v*v+fold-taper*Math.exp(-(((v-.43)/.24)**2)),y=high+(low-high)*v+.020*Math.sin(a*8)*v*v,z=Math.cos(a)*r*depth+(back?-.075*v:shift*v);
     p.push(Math.sin(a)*r,y,z);}
   for(let j=0;j<m;j++)for(let k=0;k<n;k++){const a=j*(n+1)+k,b=a+1;ix.push(a,b,a+n+1,b,b+n+1,a+n+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();const mat=material.clone();mat.onBeforeCompile=material.onBeforeCompile;mat.customProgramCacheKey=material.customProgramCacheKey;mat.side=T.DoubleSide;return obj(parent,g,mat);
 }
 function ceremonyClothing(id,body){
   const cape=node(body);
   if(id==='medusa'){
    clothDrape(cape,{top:.242,bottom:.51,high:.36,low:-.72,back:true,material:court.white,depth:.88});

   }else if(id==='bolt'){
    clothDrape(cape,{top:.251,bottom:.44,high:.365,low:-.74,back:true,material:court.white,depth:.90});

   }else if(id==='celebrant'){
    const robe=clothDrape(body,{top:.249,bottom:.37,high:.365,low:-.80,material:court.white,depth:.96,taper:.065});
    const rm=robe.material;rm.onBeforeCompile=shader=>{court.white.onBeforeCompile(shader);shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float x=abs(vCourtCloth.x),y=vCourtCloth.y,z=vCourtCloth.z;float front=smoothstep(.07,.19,z);float piping=1.-smoothstep(.004,.008,abs(x-(.065+.115*(.365-y))));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.52,.65),piping*front*.72);`);};rm.customProgramCacheKey=()=> 'courtRobe254';
   }
   return cape;
 }
 function createActor(id,index){
  const s=specs[id],root=node(group);root.name=info[id].name;root.userData.inhuman=id;
  const q=anchors[id]||INHUMAN_CAST_ANCHORS[id],x=Array.isArray(q)?q[0]:q.x,z=Array.isArray(q)?q[1]:q.z;
  root.position.set(x,0,z);root.rotation.y=ceremonial&&index===2?Math.PI:index%2===0?1.1:-1.1;
  const upgradedRoyal=Boolean(ROYAL_COUTURE254[id]);
  const connected=id==='crystal'||id==='medusa'||id==='bolt'||upgradedRoyal;
  const body=connected?new T.Bone():node(root,0,.805,0);if(connected){body.position.set(0,.805,0);root.add(body);}else suit(id,body,s);
  if(upgradedRoyal)suit(id,body,s,true);
  const head=connected?new T.Bone():node(body,0,.455,0);if(connected){head.position.set(0,.455,0);body.add(head);}const features=face(head,id,s);const cape=ceremonial?ceremonyClothing(id,body):null;
  const arms=[],legs=[];
  for(const a of [-1,1]){
   const shoulder=new T.Bone();shoulder.position.set(a*.205*s.w,.315,0);body.add(shoulder);
   const elbow=new T.Bone();elbow.position.set(0,-.256,0);shoulder.add(elbow);
   if(!connected)skinLimb(shoulder,elbow,[[-.478,.028*s.w,.031,0],[-.450,.038*s.w,.043,0],[-.382,.048*s.w,.053,.002],[-.317,.059*s.w,.054,-.001],[-.267,.053*s.w,.054,.007],[-.226,.061*s.w,.061,.007],[-.156,.071*s.w,.076,.007],[-.090,.078*s.w,.077,0],[-.028,.086*s.w,.081,-.002],[.027,.072*s.w,.071,-.001],[.053,.022*s.w,.029,0]],id==='crystal'?[s.arm,s.glove]:s.arm,id==='crystal'?-.249:null);
   const hand=connected?new T.Bone():node(elbow,0,-.205,0);if(connected){hand.position.y=-.205;elbow.add(hand);}if(!connected){
   // Contoured palm and five individuated tapered digits (four fingers and
   // thumb); wrist is flush with the weighted forearm.
   loft(hand,[[-.075,.039*s.w,.021,.004],[-.052,.045*s.w,.031,0],[-.015,.038*s.w,.030,0],[.012,.029*s.w,.028,0]],s.glove);
   for(let k=0;k<4;k++){
    const x=(k-1.5)*.021*s.w,len=[.059,.071,.067,.051][k],base=node(hand,x,-.059,.003+Math.abs(k-1.5)*.001);base.rotation.z=(k-1.5)*.035;base.rotation.x=-.10-k*.018;
    loft(base,[[-len,.002,.003,.010],[-len*.87,.0081*s.w,.008,.008],[-len*.58,.010*s.w,.009,.006],[-len*.28,.0104*s.w,.010,0],[.005,.0105*s.w,.011,0]],s.glove,14);
    if(id==='gorgon')ellipsoid(base,M.pale,0,-len*.70,.016,.007*s.w,.013,.0025);
   }
   const thumb=node(hand,-a*.034*s.w,-.016,.006);thumb.rotation.z=-a*.47;thumb.rotation.x=-.32;loft(thumb,[[-.061,.003,.005,.009],[-.046,.012*s.w,.013,.005],[-.019,.017*s.w,.016,0],[.012,.015*s.w,.015,0]],s.glove,16);
   }
   if(id==='gorgon'&&!upgradedRoyal)ring(elbow,-.18,.052*s.w,.05,.012,M.silver);
   if(id==='karnak'&&!upgradedRoyal)ring(elbow,-.18,.05,.05,.012,M.green2);
   if(id==='triton'&&!upgradedRoyal)for(let j=0;j<4;j++)tube(shoulder,[[-.04,-.05-j*.045,.055],[0,-.06-j*.045,.073],[.04,-.05-j*.045,.055]],.003,M.limeDark,6);
   arms.push({side:a,shoulder,elbow,hand});
   const hip=new T.Bone();hip.position.set(a*.094*s.w,-.086,0);body.add(hip);
   const knee=new T.Bone();knee.position.y=-.378;hip.add(knee);
   const thighR=(s.heavy?.100:.082)*s.w,booted=['crystal','triton','gorgon'].includes(id);
   if(!connected)skinLimb(hip,knee,[[-.679,.045*s.w,.048,0],[-.630,.051*s.w,.057,.003],[-.550,.068*s.w,.076,-.013],[-.463,.070*s.w,.068,-.010],[-.402,.060*s.w,.062,0],[-.356,.058*s.w,.063,.008],[-.287,.070*s.w,.070,.002],[-.183,thighR,.087,.004],[-.075,thighR,.081,-.003],[.018,.078*s.w,.067,-.002],[.05,.041*s.w,.043,0]],booted?[s.bottom,s.boot]:s.bottom,booted?-.375:null);
   const toe=connected?new T.Bone():node(knee,0,-.273,0);if(connected){toe.position.y=-.273;knee.add(toe);}
   if(!connected)loft(toe,[[-.064,.071*s.w,.11,.047],[-.045,.076*s.w,.126,.043],[.01,.060*s.w,.072,.019],[.04,.046*s.w,.049,0]],s.boot);
   if(id==='gorgon'&&!upgradedRoyal){
    for(let k=0;k<4;k++)tube(hip,[[-.056,-.11-k*.056,.074],[0,-.109-k*.056,.088],[.055,-.11-k*.056,.074]],.006,M.oliveShade);
    for(const side of [-1,1]){
     const cloven=node(toe,side*.038*s.w,-.009,.044);
     loft(cloven,[[-.055,.035*s.w,.074,.016],[-.044,.041*s.w,.078,.015],[-.014,.034*s.w,.063,0],[.009,.018*s.w,.035,-.004]],M.oliveShade,22);
    }
    tube(toe,[[0,-.062,.156],[0,-.019,.151],[0,.007,.124]],.005,M.ink,8);
   }
   if(id==='triton'&&!upgradedRoyal)ring(knee,-.02,.064*s.w,.064,.016,M.purple);
   legs.push({hip,knee,toe});
  }
  const couture=id==='crystal'?createCrystalCouture253(T,body,head,arms,legs):id==='medusa'?createMedusaCouture254(T,body,head,arms,legs):id==='bolt'?createBoltCouture255(T,body,head,arms,legs):createRoyalCouture254(T,id,body,head,arms,legs);
  // Normalize the standalone sculpt to distinct comic character proportions.
  const heightFactor=s.h/1.52;root.scale.set(1,heightFactor,1);batchStatic(root);refineNpcSurfaces267(root,'surface');
  return {id,name:info[id].name,dialogue:info[id].dialogue,assistance:info[id].assistance,root,x,z,anchor:{x,z},v:{x:0,z:0},body,head,arms,legs,features,cape,couture,index,age:index*.91,step:0,focusWeight:0,radius:s.heavy?.61:.41};
 }
 const actors=Object.keys(specs).map(createActor);
 const length=(x,z)=>Math.hypot(x,z);
 function update(dt,{playerPosition=null,phase='welcome',focused=null}={}){
  dt=clamp(Number(dt)||0,0,.08);
  for(const actor of actors){
   const a=actor,id=a.id;a.age+=dt;
   if(ceremonial){
    const sway=Math.sin(a.age*1.4),i=a.index;a.body.rotation.z=.008*Math.sin(a.age*1.7+i);a.head.rotation.y=.06*Math.sin(a.age*.8+i);
    const blinkClock=(a.age+i*.43)%4.8,blink=1-.94*Math.max(0,1-Math.abs(blinkClock-4.0)/.12);for(const eye of a.features.eyes)eye.scale.y=blink;
    for(let j=0;j<2;j++){const arm=a.arms[j];arm.shoulder.rotation.x=phase==='welcome'&&i<2?-.50+(j===i?-.35:0):-.05;arm.shoulder.rotation.z=(j?1:-1)*(.12+(phase==='crisis'?.06:0));arm.elbow.rotation.x=-.18-.03*sway;}
    if(a.cape)a.cape.rotation.x=.025*Math.sin(a.age*1.2+i);if(a.features.hair){a.features.hair.rotation.x=.015*Math.sin(a.age*1.1);a.features.hair.rotation.z=.011*sway;}continue;
   }

   const p=playerPosition,px=p&&Number(p.x),pz=p&&Number(p.z);
   const near=p&&Number.isFinite(px)&&Number.isFinite(pz)&&length(px-a.x,pz-a.z)<3.0;
   const requested=focused===a.id||focused===a.name||focused===a;
   const talk=Boolean(requested||near);
   const peaceful=!['crisis','siege','conflict'].includes(phase);
   a.focusWeight+=(Number(talk)-a.focusWeight)*(1-Math.exp(-7*dt));
   // Slow, force-integrated local repositioning; no navigation/path following.
   const roam=peaceful&&!talk;
   const targetX=a.anchor.x+(roam?Math.sin(a.age*.38)*.33:0);
   const targetZ=a.anchor.z+(roam?(Math.cos(a.age*.31)-1)*.24:0);
   let vx=clamp((targetX-a.x)*1.9,-.46,.46),vz=clamp((targetZ-a.z)*1.9,-.46,.46);
   if(near&&length(px-a.x,pz-a.z)<1){vx=0;vz=0;}
   const inertia=1-Math.exp(-5*dt);
   a.v.x+=(vx-a.v.x)*inertia;a.v.z+=(vz-a.v.z)*inertia;
   let nx=a.x+a.v.x*dt,nz=a.z+a.v.z*dt;
   if((!fits||fits(nx,nz,a.radius))&&length(nx-a.anchor.x,nz-a.anchor.z)<.65){a.x=nx;a.z=nz;}else{a.v.x*=.4;a.v.z*=.4;}
   a.root.position.x=a.x;a.root.position.z=a.z;
   const speed=length(a.v.x,a.v.z);
   let facing=near?Math.atan2(px-a.x,pz-a.z):speed>.08?Math.atan2(a.v.x,a.v.z):(a.index%2===0?1.1:-1.1);
   let turn=Math.atan2(Math.sin(facing-a.root.rotation.y),Math.cos(facing-a.root.rotation.y));
   a.root.rotation.y+=turn*(1-Math.exp(-4*dt));
   a.step+=dt*(2.8+speed*5.2);
   const stride=clamp(speed/.46,0,1);
   const pulse=Math.sin(a.age*(id==='gorgon'?1.18:1.55)),talkPulse=(.5+.5*Math.sin(a.age*2.4))*a.focusWeight;
   a.body.position.y=.805+.007*pulse+.013*stride*Math.abs(Math.cos(a.step*2));
   a.body.rotation.z=.011*pulse+(id==='gorgon'?.008:0)*Math.cos(a.age*.7);
   a.head.rotation.y=.095*Math.sin(a.age*.78)*(1-a.focusWeight);
   a.head.rotation.x=-.028*Math.sin(a.age*2.2)*a.focusWeight;
   const blinkClock=(a.age+a.index*.43)%4.8,blink=1-.94*Math.max(0,1-Math.abs(blinkClock-4.0)/.12);for(const eye of a.features.eyes)eye.scale.y=blink;
   if(a.features.hair){a.features.hair.rotation.z=.032*Math.sin(a.age*2.1);a.features.hair.rotation.x=.02*Math.sin(a.age*1.7);}
   for(let j=0;j<2;j++){
    const arm=a.arms[j],leg=a.legs[j],side=arm.side,step=Math.sin(a.step+j*Math.PI);
    arm.shoulder.rotation.z=side*(.08+(id==='gorgon'?.04:.015)+talkPulse*(j===a.index%2?.19:.045));
    arm.shoulder.rotation.x=-stride*.25*step-talkPulse*(j===a.index%2?.39:.05);
    arm.elbow.rotation.x=-.12-talkPulse*(id==='karnak'?.67:.43);
    arm.hand.rotation.y=.09*side*Math.sin(a.age*2)*a.focusWeight;
    leg.hip.rotation.x=stride*.27*step;
    leg.knee.rotation.x=stride*.28*Math.max(0,-step);
    leg.toe.rotation.x=-stride*.16*step;
   }
  }
 }
 return {group,actors,update};
}
