// Reference-led Julie Angel, Annual 17 pp. 19–21. Original continuous
// authored anatomy, fitted period clothing, curl sculpture and expressive eyes.
import {JULIE_SCULPT as DATA} from './julie-sculpt214.js?v=214';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function decode(T,d){
 const g=new T.BufferGeometry(),r=new Int16Array(bytes(d.p).buffer),p=Float32Array.from(r,x=>x/16000);
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.Uint16BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));
 if(d.j){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bytes(d.j),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from(bytes(d.w),x=>x/255),4));}g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function makeGeo(T,p,indices,col=null){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function ink(T,key){const m=new T.MeshBasicMaterial({color:0x221a23,side:T.BackSide});m.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += normalize(normal)*0.0018;');m.customProgramCacheKey=()=>key;return m;}
function commonFragment(s){
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
 'float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));',
 'float lux=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.007,lum);',
 'float tone=.61+.38*smoothstep(.40,.84,lux)+.16*smoothstep(1.17,1.43,lux);',
 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*tone,.38);','#include <opaque_fragment>'].join('\n'));
}
function bodyMaterial(T,d){
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.83});m.name='Julie Angel · tailored 1984 sportswear';
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 jp;varying float ja;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njp=position;vec4 a=step(vec4(1.5),skinIndex)*(1.-step(vec4(5.5),skinIndex));ja=dot(a,skinWeight);');
 s.fragmentShader='varying vec3 jp;varying float ja;float ln(float x,float w){return 1.-smoothstep(w*.4,w,abs(x));}\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>','vec3 p=jp;float y=p.y,x=abs(p.x),z=p.z,arm=smoothstep(.27,.73,ja);',
 'float ay=(y-1.36)*.88233-(x-'+d.shoulder.toFixed(5)+')*.47063;',
 'vec3 skin=vec3(.85,.48,.34),white=vec3(.91,.89,.82),red=vec3(.64,.042,.066),blue=vec3(.028,.19,.34),shoe=vec3(.037,.037,.055),trim=vec3(.86,.87,.82);',
 'float front=smoothstep(.015,.076,z);float shirt=smoothstep(.945,.963,y)*(1.-arm)+arm*smoothstep(-.19,-.172,ay);',
 'float collar=(1.-arm)*smoothstep(1.454,1.485,y);shirt*=1.-collar;',
 'float shortMask=(1.-arm)*(1.-smoothstep(.947,.956,y))*smoothstep(.686,.703,y+.022*sin(9.*x));',
 'float sock=(1.-arm)*(1.-smoothstep(.235,.25,y)) * smoothstep(.101,.115,y);',
 'float foot=(1.-arm)*(1.-smoothstep(.103,.115,y));',
 'vec3 col=skin;',
 'float grain=.012*sin(x*490.+y*215.)*sin(z*310.-y*330.);',
 'float shirtFold=.032*sin(y*75.+x*21.+sin(x*32.))*exp(-pow((y-1.02)/.17,2.));',
 'col=mix(col,white*(.97+grain+shirtFold),clamp(shirt,0.,1.));',
 'float band=ln(y-.928,.010)*(1.-arm)*shortMask,hem=ln(y-.714+.022*sin(9.*x),.008)*shortMask,stitched=ln(x-.147,.002)*shortMask;',
 'col=mix(col,red*(.91+grain+.06*sin(y*81.+x*52.)),shortMask);col=mix(col,red*.56,clamp((band+hem)*.70+stitched*.35,0.,1.));',
 'float draw=ln(x-.015-.035*(.915-y),.0035)*smoothstep(.872,.885,y)*(1.-smoothstep(.923,.928,y))*front*shortMask;',
 'col=mix(col,vec3(.96,.63,.50),draw*.94);',
 'float cuff=ln(ay+.172,.009)*arm*shirt,neck=ln(y-1.455,.011)*(1.-arm)*shirt;',
 'col=mix(col,white*.68,clamp(cuff+neck,0.,1.)*.74);',
 'col=mix(col,blue*(.87+.12*sin(y*160.+3.*sin(x*85.))+grain),sock);',
 'col=mix(col,shoe,foot);float sole=(1.-smoothstep(.025,.041,y))*foot;',
 'float toe=foot*smoothstep(.080,.115,z);float stripe=foot*ln(x-.12,.018)*smoothstep(.017,.043,y);',
 'float lace=foot*front*smoothstep(.023,.058,y)*ln(sin(z*180.),.22);',
 'col=mix(col,trim,clamp(max(sole,toe*.93)+stripe*.50+lace*.75,0.,1.));',
 'diffuseColor.rgb=col;'
 ].join('\n'));commonFragment(s);};
 m.customProgramCacheKey=()=> 'julieSportswear214';return m;
}
function faceMaterial(T,d){
 const m=new T.MeshStandardMaterial({color:0xedb499,roughness:.78});m.name='Julie’s individualized facial sculpt';
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 jp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\njp=position;');
 s.fragmentShader='varying vec3 jp;float G(float x,float m,float w){return exp(-pow((x-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>','vec3 p=jp;float x=abs(p.x),f=smoothstep(.022,.072,p.z),eye='+(.043*d.head/.103).toFixed(5)+';vec3 dark=vec3(.10,.04,.035),rose=vec3(.58,.20,.18),skin=diffuseColor.rgb;',
 'float brow=G(p.y,.047-.006*sin(clamp((x-eye)/.025,-1.,1.)*2.2),.0032)*G(x,eye,.024)*f;',
 'skin=mix(skin,vec3(.028,.021,.027),brow*.94);',
 'float nose=G(x,.019,.0035)*G(p.y,-.043,.0038)*f,noseSide=G(x,.013,.0028)*G(p.y,-.006,.028)*f*.23;',
 'skin=mix(skin,dark,clamp(nose*.65+noseSide,0.,.80));',
 'float mouthY=-.086-.002*pow(clamp(x/.038,0.,1.),2.);',
 'float lips=G(p.y,mouthY,.008)*G(x,0.,.035)*f,seam=G(p.y,mouthY,.0019)*G(x,0.,.036)*f;',
 'skin=mix(skin,rose,lips*.53);skin=mix(skin,dark,seam*.88);',
 'skin=mix(skin,rose,G(x,.067,.024)*G(p.y,-.018,.024)*f*.15);diffuseColor.rgb=skin;'
 ].join('\n'));commonFragment(s);};m.customProgramCacheKey=()=> 'julieFace214';return m;
}
// Connected volume of tightly curled short dark hair. Varying fringe
// length leaves the brows, eyes and swept little sideburns exposed.
// Broad overlapping curl relief is part of the surface, not a cap of beads.
function hairGeo(T,mobile){
 const n=mobile?96:144,rows=mobile?52:76,p=[],ix=[],cols=[];
 const dark=new T.Color(0x171727),gloss=new T.Color(0x343c55),deep=new T.Color(0x100e17);
 for(let j=0;j<=rows;j++){
  const t=j/rows;
  for(let k=0;k<n;k++){
   const a=k/n*Math.PI*2,front=Math.max(0,Math.cos(a)),rear=Math.max(0,-Math.cos(a)),side=Math.abs(Math.sin(a));
   const end=2.04-.43*front+.16*rear+.028*side+.028*Math.sin(a*11+.6)+.018*Math.sin(a*23);
   const phi=.008+(end-.008)*t,s=Math.sin(phi),co=Math.cos(phi);
   const curlA=Math.sin(a*38+phi*19+1.1*Math.sin(phi*21)),curlB=Math.sin(phi*43-a*18+1.3*Math.cos(a*14));
   const curl=Math.pow(Math.max(0,curlA*curlB),1.8);
   const ridge=.0038*curl+.0026*Math.cos(a*52-phi*22)*Math.cos(a*13+phi*48);
   const puff=.0045*Math.sin(a*7+phi*5)*Math.sin(phi)+.0025*Math.sin(phi*18+a*12);
   const r=1+(ridge+puff)*Math.min(1,s*3)/.14;
   const xx=.142*s*Math.sin(a)*r,yy=.065+.157*co+r*.0015*Math.sin(a*13+phi*32)*s,zz=-.013+.142*s*Math.cos(a)*r;
   p.push(xx,yy,zz);
   const v=.18+.21*curl+.09*Math.sin(a*46+phi*31)+.06*Math.sin(a*37-phi*42);
   const shade=dark.clone().lerp(gloss,Math.max(0,v)*(.8+.2*Math.sin(phi))).lerp(deep,Math.max(0,-ridge)*18);
   cols.push(shade.r,shade.g,shade.b);
  }
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
 return makeGeo(T,p,ix,cols);
}
function eyeGeo(T,headGeo,d,side){
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3(),arr=headGeo.attributes.position,idx=headGeo.index.array,subset=[];
 let cx=side*.043*d.head/.103,cy=.022,rx=.023*d.head/.103,ry=.0103;
 for(let k=0;k<idx.length;k+=3){
  let minX=Math.min(arr.getX(idx[k]),arr.getX(idx[k+1]),arr.getX(idx[k+2])),maxX=Math.max(arr.getX(idx[k]),arr.getX(idx[k+1]),arr.getX(idx[k+2]));
  let minY=Math.min(arr.getY(idx[k]),arr.getY(idx[k+1]),arr.getY(idx[k+2])),maxY=Math.max(arr.getY(idx[k]),arr.getY(idx[k+1]),arr.getY(idx[k+2]));
  if(maxX>=cx-rx-.006&&minX<=cx+rx+.006&&maxY>=cy-ry-.006&&minY<=cy+ry+.006)subset.push(k);
 }
 function front(x,y){ray.origin.set(x,y,.4);let z=-Infinity;for(const k of subset){a.fromBufferAttribute(arr,idx[k]);b.fromBufferAttribute(arr,idx[k+1]);c.fromBufferAttribute(arr,idx[k+2]);if(ray.intersectTriangle(a,b,c,false,hit))z=Math.max(z,hit.z);}return Number.isFinite(z)?z:d.depth*.92;}
 let p=[],ix=[],colors=[],n=24,rows=9,pivot=[cx,cy,front(cx,cy)],white=new T.Color(0xf0e5d8),iris=new T.Color(0x536a74),dark=new T.Color(0x21181c),highlight=new T.Color(0xfffff9);
 for(let j=0;j<=rows;j++)for(let k=0;k<=n;k++){
  let u=-1+2*k/n,v=-1+2*j/rows,x=cx+u*rx,y=cy+v*ry*Math.pow(Math.max(0,1-u*u),.65)+side*u*.0015,z=front(x,y)+.0026+.002*Math.max(0,1-u*u)*Math.max(0,1-v*v);
  p.push(x-pivot[0],y-pivot[1],z-pivot[2]);let r=Math.hypot((x-cx)/.008,(y-cy)/.0086),co=white.clone();
  if(r<1)co.copy(iris);if(r<.48)co.copy(dark);if(r>.82&&r<1.06)co.lerp(dark,.45);if(Math.hypot(x-cx+.0024,y-cy-.0027)<.0018)co.copy(highlight);
  if(j===rows||k===0||k===n)co.copy(dark);else if(j===0)co.lerp(dark,.55);colors.push(co.r,co.g,co.b);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){let a=j*(n+1)+k,b=a+1;ix.push(a,b,a+n+1,b,b+n+1,a+n+1);}
 return {geometry:makeGeo(T,p,ix,colors),pivot};
}
export function createJulieAngel214(T,parent,{mobile=false}={}){
 const d=DATA.shape,bodyGeo=decode(T,DATA.body),faceGeo=decode(T,DATA.head);
 const actor=new T.Group();actor.name='Julie Angel — reference sculpt';parent.add(actor);
 const body=new T.Group();body.name='Julie articulated pose';actor.add(body);
 const spine=new T.Bone();spine.name='Julie pelvis/spine';body.add(spine);
 const head=new T.Bone();head.name='Julie neck/head';head.position.set(0,1.61,0);spine.add(head);
 const arms=[],legs=[],bones=[spine,head];
 for(const s of [-1,1]){const arm=new T.Bone();arm.name='Julie upper arm';arm.position.set(s*d.shoulder,1.36,0);spine.add(arm);arm.rotation.z=s*.49;const fore=new T.Bone();fore.name='Julie elbow';fore.position.y=-.266;arm.add(fore);arms.push({arm,fore,s});bones.push(arm,fore);}
 for(const s of [-1,1]){const leg=new T.Bone();leg.name='Julie thigh';leg.position.set(s*d.hip*.57,.82,0);spine.add(leg);leg.rotation.z=s*.07;const knee=new T.Bone();knee.name='Julie knee';knee.position.y=-.39;leg.add(knee);const foot=new T.Bone();foot.name='Julie ankle';foot.position.y=-.38;knee.add(foot);legs.push({leg,knee,foot,s});bones.push(leg,knee,foot);}
 const mark=(o,n,shadow=true)=>{o.name=n;o.castShadow=shadow;o.receiveShadow=true;o.userData.sculptedSurface=true;return o;};
 const skin=mark(new T.SkinnedMesh(bodyGeo,bodyMaterial(T,d)),'Connected Julie Angel anatomy');
 skin.frustumCulled=false;body.add(skin);body.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones);skin.bind(skeleton);
 const outline=mark(new T.SkinnedMesh(bodyGeo,ink(T,'julieBodyInk214')),'Julie ink silhouette',false);outline.frustumCulled=false;body.add(outline);body.updateWorldMatrix(true,true);outline.bind(skeleton,skin.bindMatrix.clone());
 for(const a of arms)a.arm.rotation.z=0;for(const l of legs)l.leg.rotation.z=0;
 const face=mark(new T.Mesh(faceGeo,faceMaterial(T,d)),'Sculpted Julie face');head.add(face);
 const faceInk=mark(new T.Mesh(faceGeo,ink(T,'julieFaceInk214')),'Fine face contour',false);head.add(faceInk);
 const afro=hairGeo(T,mobile),hair=mark(new T.Mesh(afro,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.88,side:T.DoubleSide})),'Short black shaped curl volume');head.add(hair);
 const hairInk=mark(new T.Mesh(afro,ink(T,'julieHairInk214')),'Hair contour',false);head.add(hairInk);
 const eyes=[-1,1].map(side=>{const e=eyeGeo(T,faceGeo,d,side);const m=mark(new T.Mesh(e.geometry,new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,vertexColors:true,roughness:.7})),'Surface-fitted illustrated eye',false);m.position.set(...e.pivot);head.add(m);return m;});
 body.updateWorldMatrix(true,true);skeleton.update();
 let t=0,carryBlend=0,walkBlend=0,blinkAt=3.2;
 function poseJulie({dt=0,carry=false,walk=0,talking=false,playerPosition=null}={}){
  dt=Math.max(0,Math.min(.1,Number(dt)||0));t+=dt;
  carryBlend+=(Number(carry)-carryBlend)*(1-Math.exp(-dt*10));
  walkBlend+=(Math.min(1,Math.abs(walk))-walkBlend)*(1-Math.exp(-dt*9));
  const b=carryBlend;
  body.position.y=.012*Math.sin(t*2.1)*(1-b);
  // Torso settles across Johnny’s arms rather than dangling vertically.
  body.rotation.z=-1.02*b;
  body.rotation.x=.09*b;
  head.rotation.x=.055*Math.sin(t*1.15)*(1-b)-.12*b;
  head.rotation.z=.30*b+.025*Math.sin(t*1.4)*(1-b);
  head.rotation.y=.07*Math.sin(t*.9)*(1-b)+.21*b;
  for(const {arm,fore,s} of arms){
   const wave=talking&&s===1?-.45-.13*Math.sin(t*3.4):.06*Math.sin(t*1.7+s);
   arm.rotation.z=s*(.055+.15*b);
   arm.rotation.x=wave*(1-b)+(-.77-.12*s)*b+s*.22*Math.sin(t*7)*walkBlend;
   fore.rotation.x=-.13-1.16*b-(talking&&s===1?.4:.07)*(1-b);
  }
  for(const {leg,knee,foot,s} of legs){const phase=t*7+s*Math.PI/2;
   leg.rotation.z=s*(.028+.055*b);leg.rotation.x=(-1.1+.12*s)*b+.31*Math.sin(phase)*walkBlend*(1-b);
   knee.rotation.x=1.31*b+Math.max(0,-.36*Math.sin(phase))*walkBlend*(1-b);
   foot.rotation.x=-.12*b-.08*Math.sin(phase)*walkBlend*(1-b);
  }
  if(t>blinkAt+.2)blinkAt=t+3.6+.5*Math.sin(t*.6);
  const eyeF=1-.94*Math.max(0,1-Math.abs(t-blinkAt)/.105);for(const eye of eyes)eye.scale.y=eyeF;
 }
 poseJulie({dt:.03});
 return {actor,body,skin,head,hair,eyes,skeleton,bones,arms,legs,poseJulie,metrics:()=>({bodyVertices:bodyGeo.attributes.position.count,faceVertices:faceGeo.attributes.position.count,hairVertices:afro.attributes.position.count,bones:bones.length,carryBlend})};
}
