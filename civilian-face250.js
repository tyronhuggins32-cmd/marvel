// Distinct later-arc civilian heads using the project's documented CC0
// MakeHuman-derived male/female anatomical topology and skin atlases.
// Every feature correction is visual, baked in rest space; no gameplay.
import {JOHNNY_ANATOMY229 as MALE} from './johnny-anatomy229-data.js?v=229';
import {SHARON_HEAD229 as FEMALE} from './sharon-head229.js?v=229';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const woman=i=>[2,4,6,8,10,13].includes(i);
// Role-specific original facial morphs: broad worker, narrower formal male,
// softer brunette, older olive-shirt male, narrow-jawed blonde.
const SHAPES=[
 {width:1.075,jaw:.11,cheek:.045,chin:.003,nose:.08,bridge:.0018,lip:.0010,brow:-.0016,temple:.025,tip:.0020},
 {width:.96,jaw:-.070,cheek:-.036,chin:.0045,nose:-.070,bridge:.0048,lip:-.0009,brow:.0010,temple:-.015,tip:.0010},
 {width:.98,jaw:.034,cheek:.052,chin:-.0005,nose:-.050,bridge:-.0020,lip:.0023,brow:.0018,temple:.008,tip:-.0012},
 {width:1.012,jaw:.038,cheek:-.047,chin:.0040,nose:.135,bridge:.0040,lip:-.0015,brow:-.0024,temple:-.035,tip:.0038},
 {width:.947,jaw:-.095,cheek:.028,chin:.0012,nose:-.032,bridge:.0029,lip:.0014,brow:.0024,temple:.013,tip:.0015},
 // Style ID 5 is unused by extended generic costumes.
 {width:1,jaw:0,cheek:0,chin:0,nose:0,bridge:0,lip:0,brow:0,temple:0,tip:0},
 {width:1.065,jaw:.088,cheek:.095,chin:.0011,nose:.065,bridge:-.0014,lip:.0029,brow:.0005,temple:.030,tip:.0024},
 {width:1.015,jaw:-.112,cheek:-.052,chin:.006,nose:.045,bridge:.0044,lip:.0011,brow:.0017,temple:-.013,tip:.0019},
 {width:.972,jaw:-.034,cheek:.075,chin:.0018,nose:-.085,bridge:-.0029,lip:.0036,brow:.0031,temple:.024,tip:-.0008},
 {width:1.082,jaw:.052,cheek:-.071,chin:.002,nose:.155,bridge:.0032,lip:-.0014,brow:-.0022,temple:-.041,tip:.0041},
 {width:1.04,jaw:.110,cheek:.031,chin:.0028,nose:.052,bridge:.0024,lip:.0026,brow:.0019,temple:.021,tip:.0028},
 {width:1.099,jaw:.134,cheek:.066,chin:.0041,nose:.091,bridge:.0012,lip:.0004,brow:-.0010,temple:.039,tip:.0027},
 {width:1.015,jaw:.041,cheek:.016,chin:.0065,nose:-.045,bridge:.0038,lip:.0008,brow:.0009,temple:.011,tip:.0006},
 {width:1.005,jaw:.020,cheek:.081,chin:.0015,nose:.067,bridge:-.0009,lip:.0032,brow:.0012,temple:.029,tip:.0022},
 {width:.952,jaw:-.061,cheek:-.048,chin:.0064,nose:.10,bridge:.0042,lip:-.0005,brow:.0025,temple:-.018,tip:.0024}
];
export function civilianFacePoint250(i,x,y,z){
 const m=SHAPES[i],f=smooth(.012,.085,z),abs=Math.abs(x),fem=woman(i),eyeY=fem?.022:.0196;
 const eye=bell(abs,fem?.0414:.0378,.026)*bell(y,eyeY,.022)*f,protect=1-.94*eye;
 const jaw=bell(y,-.100,.042)*smooth(.036,.069,abs)*protect,cheek=bell(abs,.064,.025)*bell(y,-.034,.035)*protect,
  chin=bell(x,0,.044)*bell(y,-.119,.024)*f,nose=bell(x,0,.022)*bell(y,-.005,.029)*f,bridge=bell(x,0,.013)*bell(y,.019,.039)*f,
  mouth=bell(x,0,.035)*bell(y,-.064,.013)*f,brow=bell(abs,.039,.021)*bell(y,.046,.012)*f,
  temple=bell(abs,.083,.024)*bell(y,.061,.047)*(1-.65*f),tip=bell(x,0,.014)*bell(y,-.025,.018)*f;
 let xx=x*(m.width*(1+m.jaw*jaw+m.cheek*cheek+m.temple*temple)+m.nose*nose*.30),yy=y+m.brow*brow,zz=z+(m.cheek*.045*cheek+m.chin*chin+m.bridge*bridge+m.lip*mouth+m.tip*tip)*protect;
 // Keep the new anatomical head seated on the old head joint, with the
 // same crown height and neck base as the existing skinned torso.
 if(fem){yy=yy*.99;if(yy>.074)yy=.074+(yy-.074)*1.048;const neck=1-smooth(-.139,-.106,y);xx*=1-neck*.025;zz*=1-neck*.025;yy-=neck*.021;}
 else{if(yy<-.128)yy=-.128+(yy+.128)*.56;else if(yy>.072)yy=.072+(yy-.072)*1.18;const neck=1-smooth(-.17,-.13,y),rear=(1-smooth(-.035,.040,z))*(1-smooth(-.172,-.106,y));xx*=1-neck*.055-rear*.075;zz*=1-neck*.065-rear*.24;}
 // Deepen the neck overlap beneath the collar; preserve the jaw and eyes.
 yy-=.008*(1-smooth(-.151,-.121,y));
 return [xx,yy,zz];
}
function normalsWeld(T,g){
 g.computeVertexNormals();const p=g.attributes.position,n=g.attributes.normal,sums=new Map(),keys=[];
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(q=>Math.round(q*1e6)).join(',');keys.push(k);let r=sums.get(k);if(!r)sums.set(k,r=new T.Vector3());r.x+=n.getX(i);r.y+=n.getY(i);r.z+=n.getZ(i);}
 for(const r of sums.values())r.normalize();for(let i=0;i<p.count;i++){const r=sums.get(keys[i]);n.setXYZ(i,r.x,r.y,r.z);}n.needsUpdate=true;
}
const geomCache=new WeakMap(),textureCache=new WeakMap();
export function createCivilianHeadGeometry250(T,i){
 let c=geomCache.get(T);if(!c)geomCache.set(T,c=new Map());if(c.has(i))return c.get(i);
 const fem=woman(i),data=fem?FEMALE:MALE.face,scale=fem?10000:16000,raw=new Int16Array(bytes(data.p).buffer),base=Float32Array.from(raw,v=>v/scale),p=new Float32Array(raw.length),blink=new Float32Array(raw.length),smile=new Float32Array(raw.length),brow=new Float32Array(raw.length);
 for(let j=0;j<raw.length;j+=3){const x=base[j],y=base[j+1],z=base[j+2],q=civilianFacePoint250(i,x,y,z),f=smooth(.020,.075,z),a=Math.abs(x),ey=fem?.022:.0196,ex=fem?.0414:.03781;p.set(q,j);
  const near=bell(a,ex,.025)*bell(y,ey,.017)*f,corner=bell(a,.027,.019)*bell(y,-.065,.024)*f,upper=bell(a,ex,.025)*bell(y,.046,.019)*f;
  const shifted=[civilianFacePoint250(i,x,y-.0103*near*clamp((y-ey)/.009,-1,1),z+.0017*near),civilianFacePoint250(i,x+Math.sign(x)*.0015*corner,y+.0038*corner,z+.0009*corner),civilianFacePoint250(i,x,y+.004*upper,z+.0005*upper)];
  for(const [k,arr] of [blink,smile,brow].entries())for(let a=0;a<3;a++)arr[j+a]=shifted[k][a]-q[a];
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('civilianFaceRest250',new T.BufferAttribute(base,3));g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(new Uint16Array(bytes(data.uv).buffer),v=>v/65535),2));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(data.i).buffer),1));normalsWeld(T,g);g.morphAttributes.position=[blink,smile,brow].map((a,k)=>{const z=new T.BufferAttribute(a,3);z.name=['blink','smile','brow'][k];return z});g.morphTargetsRelative=true;g.computeBoundingBox();g.computeBoundingSphere();c.set(i,g);return g;
}
function tex(T,fem){if(typeof document==='undefined')return {};let c=textureCache.get(T);if(!c)textureCache.set(T,c=new Map());if(c.has(fem))return c.get(fem);const path=fem?'sharon-face229':'johnny-head229',loader=new T.TextureLoader(),map=loader.load(new URL('./assets/'+path+'.webp?v=229',import.meta.url).href,t=>{t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;});map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;const bump=loader.load(new URL('./assets/'+path+'-bump.webp?v=229',import.meta.url).href);bump.anisotropy=4;const pair={map,bumpMap:bump};c.set(fem,pair);return pair;}
const rgb=(T,h)=>{const c=new T.Color(h);return `vec3(${c.r.toFixed(6)},${c.g.toFixed(6)},${c.b.toFixed(6)})`};
export function createCivilianSkin250(T,i,style){
 const fem=woman(i),pair=tex(T,fem),m=new T.MeshStandardMaterial({color:pair.map?0xffffff:style[1],...pair,roughness:.69,bumpScale:.00037,metalness:0});m.name='CC0 textured individualized civilian portrait';
 const ref=rgb(T,fem?0xdbb195:0xe1aa86),skin=rgb(T,style[1]),hair=rgb(T,style[2]);
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute vec3 civilianFaceRest250; varying vec3 cr;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncr=civilianFaceRest250;');
  const lines=['#include <color_fragment>','vec3 p=cr;float x=abs(p.x),front=smoothstep(.025,.080,p.z);vec3 base='+skin+';',pair.map?'vec3 c=diffuseColor.rgb*clamp(base/'+ref+',vec3(.55),vec3(1.50));':'vec3 c=diffuseColor.rgb;',
   'float browPos=.044+.0056*sin(clamp((x-.037)/.023,-1.,1.)*2.1);float brow=G(p.y,browPos,.0022)*G(x,.040,.022)*front;',
   'float strand=.82+.18*sin(x*1900.+p.y*390.);c=mix(c,'+hair+'*.58,brow*strand*.79);',
   'float cheek=G(x,.062,.026)*G(p.y,-.021,.025)*front;c*=vec3(1.+.032*cheek,1.-.048*cheek,1.-.052*cheek);',
   'float pore=sin(dot(p,vec3(1308.,2109.,1204.)))*sin(dot(p,vec3(801.,1562.,3117.)));float fade=1.-smoothstep(.5,2.6,length(fwidth(p*1400.)));c*=1.+.014*pore*fade;'];
  if([0,3,9,11].includes(i))lines.push('float stache=G(p.y,-.054-.075*x,.0065)*G(x,0.,.034)*front;float stubble=G(p.y,-.105,.020)*G(x,0.,.052)*front;float fibers=.70+.30*sin(x*1570.+p.y*441.);c=mix(c,'+hair+'*.6,stache*fibers*.72);c=mix(c,'+hair+'*.46,stubble*.12);');
  if(i===3||i===9)lines.push('float theta=atan(p.x,p.z),fr=max(0.,cos(theta)),rr=max(0.,-cos(theta)),side=abs(sin(theta));float upperHair=.072+.042*rr-.055*fr;float lowerHair=-.026-.025*rr+.022*fr+.061*pow(side,4.)*(1.-.35*fr);float band=smoothstep(lowerHair-.003,lowerHair+.004,p.y)*(1.-smoothstep(upperHair-.003,upperHair+.006,p.y))*(1.-smoothstep(.31,.70,fr));float earClear=1.-G(x,.104,.018)*G(p.y,.017,.026)*G(p.z,-.002,.038);float grain=sin(theta*750.+p.y*1630.)*sin(p.y*2200.+theta*192.);float sub=1.-smoothstep(.7,2.8,length(fwidth(p*1600.)));vec3 hairTone='+hair+'*(.56+.09*grain*sub);c=mix(c,hairTone,band*earClear*.82);','float forehead=(G(p.y,.077+.004*cos(x*42.),.0018)+G(p.y,.090+.004*cos(x*42.),.0020))*G(x,0.,.056)*front;float crow=G(x,.065,.010)*G(p.y,.016-.19*(x-.060),.0019)*front;float fold=G(x,.028+.30*(-p.y-.038),.0022)*G(p.y,-.046,.023)*front;c*=1.-.15*forehead-.12*crow-.13*fold;');
  if(woman(i))lines.push('float lip=G(p.y,-.063,.009)*G(x,0.,.032)*front;c=mix(c,c*vec3(1.07,.86,.89),lip*.34);');
  lines.push('float neck=(1.-smoothstep('+ (fem?'-.123,-.092':'-.151,-.108')+',p.y));float rearNeck=(1.-smoothstep(-.144,-.095,p.y))*(1.-smoothstep(.033,.077,p.z));diffuseColor.rgb=mix(c,base,max(neck,rearNeck)*.98);');
  s.fragmentShader='varying vec3 cr;\nfloat G(float v,float m,float w){return exp(-pow((v-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',lines.join('\n'));
 };
 m.customProgramCacheKey=()=>`civilian-face250-${i}-${style[1]}-${style[2]}`;return m;
}
const eyeCache=new WeakMap();
export function createCivilianEyeGeometry250(T,i,side){
 let c=eyeCache.get(T);if(!c)eyeCache.set(T,c=new Map());const k=`${i},${side}`;if(c.has(k))return c.get(k);
 const fem=woman(i),center=[side*(fem?.0414:.03781),fem?.022:.01959,fem?.0748:.0763],rad=fem?[.0209,.0202,.020]:[.0191,.0181,.0164],pivot=civilianFacePoint250(i,...center),g=new T.SphereGeometry(1,28,18),p=g.attributes.position,dir=p.array.slice();for(let j=0;j<p.count;j++){const q=civilianFacePoint250(i,center[0]+p.getX(j)*rad[0],center[1]+p.getY(j)*rad[1],center[2]+p.getZ(j)*rad[2]);p.setXYZ(j,q[0]-pivot[0],q[1]-pivot[1],q[2]-pivot[2]);}p.needsUpdate=true;g.setAttribute('civilianEyeDirection250',new T.BufferAttribute(dir,3));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();const value={geometry:g,pivot};c.set(k,value);return value;
}
export function createCivilianEyeMaterial250(T,i,style){
 const mat=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.26,clearcoat:.34,clearcoatRoughness:.15});
 mat.onBeforeCompile=s=>{s.vertexShader='attribute vec3 civilianEyeDirection250; varying vec3 ced;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nced=civilianEyeDirection250;');s.fragmentShader='varying vec3 ced;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec3 d=normalize(ced);vec2 uv=d.xy/.43;float r=length(uv);float mask=(1.-smoothstep(.94,1.03,r))*smoothstep(.22,.48,d.z);vec3 sclera=mix(vec3(.88,.83,.81),vec3(.70,.38,.31),smoothstep(.65,.98,abs(d.x))*.17);vec3 iris=${rgb(T,style[6])};float fibers=.82+.24*sin(atan(uv.y,uv.x)*38.+r*8.);iris*=fibers;iris=mix(iris,iris*.42,smoothstep(.78,.98,r));vec3 c=mix(sclera,iris,mask);c=mix(c,vec3(.005,.006,.008),(1.-smoothstep(.33,.41,r))*mask);diffuseColor.rgb=c;`);};mat.customProgramCacheKey=()=>`civilian-iris250-${style[6]}`;return mat;
}
