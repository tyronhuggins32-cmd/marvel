import {appendCivilianWrists268,fitCivilianWrists268,createCivilianWristSpring268} from './npc-skeleton268.js?v=268';
// V214 reference-led King County cast: closed anatomy, true local garment relief, distinct hair and eyes.
import {COUNTY_PEOPLE_DATA as DATA} from './county-people-data207.js?v=214';
import {createCountyBody251} from './county-body251.js?v=253';
import {createCountyFemale252} from './county-female252.js?v=252';
import {createCountyPortrait250} from './county-anatomy250.js?v=267';
import {detailHumanSurface249,fitDetailCoordinates249} from './human-surface249.js?v=249';
import {createCountyWardrobe214} from './county-wardrobe214.js?v=214';
import {createCivilian249} from './civilian-cast249.js?v=268';
import {refineNpcGeometry267,npcShoulderFit267,npcShoulderDrop267,applyNpcMaterial267,refineNpcSurfaces267} from './npc-fidelity267.js?v=267';
import {extraCivilianDesign266,COUNTY_CAST266_ROLES} from './civilian-designs266.js?v=266';
const STYLES=[
 ['Emmett · farm foreman',0xd3a17c,0x222330,0x696d36,0x77718b,0x633f25,0x514039,[1.075,1.025,1.075]],
 ['Older farmer',0xd6af87,0xaa9988,0xc18437,0x365d82,0x49392a,0x70604b,[.97,1.008,.98]],
 ['Chief Rollins · town official',0xe1ac86,0x94745e,0x3283af,0x2d4b64,0x25252a,0x5c6b70,[1.04,1.045,1.04]],
 ['Barney · hotel clerk',0xe1b297,0x302c37,0xeae5dc,0x4d4c57,0x342c2b,0x574333,[.97,1.025,.985]],
 ['Garage mechanic',0xc89472,0x30272a,0x586143,0x41492f,0x332e27,0x544530,[1.02,.998,1.02]],
 ['County resident · blouse',0xe5b597,0x594034,0x4d7d70,0x776a83,0x533c36,0x5f7878,[.97,.963,.98]]
];
export const COUNTY_PEOPLE207_ROLES=Object.freeze([...STYLES.map(s=>s[0]),...COUNTY_CAST266_ROLES]);
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function rgb(T,x){const c=new T.Color(x);return 'vec3('+[c.r,c.g,c.b].map(q=>q.toFixed(6)).join(',')+')';}
function decode(T,d){
 const g=new T.BufferGeometry(),r=new Int16Array(bytes(d.p).buffer),p=Float32Array.from(r,x=>x/16000);
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setIndex(new T.Uint16BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));
 if(d.j){g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bytes(d.j),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from(bytes(d.w),x=>x/255),4));}g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
// A strictly bounded smoothing pass removes remeshing chatter and uneven
// specular facets. It preserves original feature positions and silhouette,
// never modifies the body skin weights/skeleton, and is cached per identity.
function refineHead249(g){
 const a=g.attributes.position,original=Float32Array.from(a.array),adj=Array.from({length:a.count},()=>new Set()),ix=g.index.array;
 for(let i=0;i<ix.length;i+=3){const q=ix[i],r=ix[i+1],s=ix[i+2];adj[q].add(r).add(s);adj[r].add(q).add(s);adj[s].add(q).add(r);}
 let current=Float32Array.from(original);
 for(const factor of [.32,-.17,.26,-.145]){
  const next=Float32Array.from(current);
  for(let i=0;i<a.count;i++){const n=adj[i];if(!n.size)continue;const j=i*3,x=original[j],y=original[j+1],z=original[j+2];
   // Nose, mouth, ear edges, and delicate eyelid landmarks get half weight.
   const face=z>.057&&Math.abs(x)<.073,landmark=face&&(Math.abs(y-.022)<.016||Math.abs(y+.086)<.016||(Math.abs(x)<.028&&y>-.055&&y<.043));
   const limit=landmark?.00075:.00155,weight=landmark?.42:1;
   let mx=0,my=0,mz=0;for(const k of n){mx+=current[k*3];my+=current[k*3+1];mz+=current[k*3+2];}
   const v=[current[j]+factor*weight*(mx/n.size-current[j]),current[j+1]+factor*weight*(my/n.size-current[j+1]),current[j+2]+factor*weight*(mz/n.size-current[j+2])];
   const dx=v[0]-x,dy=v[1]-y,dz=v[2]-z,ratio=Math.min(1,limit/Math.max(1e-10,Math.hypot(dx,dy,dz)));
   next[j]=x+dx*ratio;next[j+1]=y+dy*ratio;next[j+2]=z+dz*ratio;
  }current=next;
 }
 a.array.set(current);a.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function makeGeo(T,p,indices,col=null){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);
 if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();g.computeBoundingBox();return g;
}
function ink(T,skinned=false){
 const m=new T.MeshBasicMaterial({color:0x201923,side:T.BackSide});
 m.onBeforeCompile=s=>s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed += normalize(normal) * 0.00145;');
 m.customProgramCacheKey=()=>skinned?'countySkinInk207':'countySurfaceInk207';return m;
}
function commonFragment(s){
 s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',[
 'float lum=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));',
 'float lux=dot(outgoingLight,vec3(.2126,.7152,.0722))/max(.007,lum);',
 'float tone=.64+.32*smoothstep(.45,.78,lux)+.18*smoothstep(1.19,1.47,lux);',
 'outgoingLight=mix(outgoingLight,diffuseColor.rgb*tone,.23);','#include <opaque_fragment>'].join('\n'));
}
function bodyMaterial(T,i,d){
 const style=STYLES[i],m=new T.MeshStandardMaterial({color:0xffffff,roughness:.86,metalness:0});m.name=style[0]+' fitted period clothing';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp; varying float ca;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;vec4 a=step(vec4(1.5),skinIndex)*(1.-step(vec4(5.5),skinIndex))+step(vec4(11.5),skinIndex);ca=dot(a,skinWeight);');
  const source=[
   '#include <color_fragment>',
   'vec3 p=cp; float x=abs(p.x),y=p.y,z=p.z; float front=smoothstep(.025,.104,z),arm=smoothstep(.22,.72,ca);',
   'float ax=x-'+d.shoulder.toFixed(4)+',ay=(y-1.36)*.88233-ax*.47063;',
   'vec3 skin='+rgb(T,style[1])+',shirt='+rgb(T,style[3])+',pants='+rgb(T,style[4])+',boot='+rgb(T,style[5])+';',
   'vec3 cream=vec3(.83,.78,.68),metal=vec3(.73,.57,.25);',
   'float weave=sin(p.x*370.+p.z*280.)*sin(p.y*420.+p.z*180.);float clothGrain=weave*.013;',
   'float trouserCrease=ln(x-'+(d.hip*.57).toFixed(5)+',.006)*smoothstep(.17,.33,y)*(1.-smoothstep(.62,.77,y))*front*(1.-arm);',
   'float folds=sin(y*34.+x*29.)*.014*(1.-arm)+sin(ay*61.+z*44.)*.022*arm;',
   'float beltDrape=exp(-pow((y-.955)/.09,2.))*sin(10.*atan(p.x,p.z+.015)+y*39.)*(1.-arm);',
   'float elbowDrape=exp(-pow((ay+.27)/.074,2.))*sin(ay*94.+z*26.)*arm;',
   'folds+=beltDrape*.035+elbowDrape*.034;',
   'vec3 col=pants*(.98+clothGrain+folds)*(1.-.18*trouserCrease);',
   'float upper=clamp(smoothstep(.91,.938,y)*(1.-arm)+arm,0.,1.); col=mix(col,shirt*(.97+clothGrain+folds),upper);',
   'float sleeveEnd='+[-.20,-.34,-.435,-.25,-.43,-.32][i].toFixed(3)+';',
   'float forearm=(1.-smoothstep(sleeveEnd-.004,sleeveEnd+.004,ay))*arm;',
   'float neckMask=smoothstep(1.455,1.49,y)*(1.-arm);',
   'float collarHole=front*(1.-smoothstep(.029+.11*max(0.,y-1.35),.042+.11*max(0.,y-1.35),x))*smoothstep(1.37,1.42,y)*(1.-arm);',
   'float collar=ln(y-(1.435-.23*x),.008)*front*smoothstep(.022,.037,x)*(1.-smoothstep(.10,.14,x))*(1.-arm);',
   'float cuff=ln(ay-sleeveEnd-.013,.010)*arm;',
   'float buttonLine=ln(x,.0035)*front*smoothstep(.98,1.04,y)*(1.-smoothstep(1.39,1.42,y))*(1.-arm);',
   'float button=front*(1.-smoothstep(.005,.009,x))*(1.-smoothstep(.024,.060,abs(fract((y-1.01)*9.)-.5)))*smoothstep(1.00,1.045,y)*(1.-smoothstep(1.37,1.40,y))*(1.-arm);',
   'float pockets=boxMask(vec2(abs(p.x)-.111,y-1.238),vec2(.051,.044))*front*(1.-arm);',
   'float pocketSeam=max(ln(abs(y-1.238)-.042,.0022),ln(abs(abs(p.x)-.111)-.049,.0021))*pockets;',
  ];
  if(i===1)source.push(
   'float plaidX=abs(fract((x+.22*z)*17.)-.5),plaidY=abs(fract((y+.18*z)*16.)-.5);',
   'float darkPlaid=max(1.-smoothstep(.10,.15,plaidX),1.-smoothstep(.10,.15,plaidY));',
   'float finePlaid=max(ln(plaidX-.27,.02),ln(plaidY-.25,.02));',
   'col=mix(col,col*vec3(.43,.38,.32),darkPlaid*upper*.75);col=mix(col,vec3(.66,.38,.13),finePlaid*upper*.29);');
  if(i===0||i===1)source.push(
   'float bib=(1.-smoothstep('+(d.chest*.58).toFixed(4)+','+(d.chest*.64).toFixed(4)+',x))*front*(1.-smoothstep(1.263,1.279,y))*smoothstep(.90,.944,y)*(1.-arm);',
   'float bibback=(1.-front)*(1.-smoothstep(1.17,1.21,y))*smoothstep(.90,.94,y)*(1.-arm);',
   'float strapCenter='+(d.chest*.53).toFixed(4)+'+.035*smoothstep(1.24,1.4,y);',
   'float strap=ln(x-strapCenter,.021)*smoothstep(1.21,1.24,y)*(1.-smoothstep(1.43,1.45,y))*(1.-arm);',
   'col=mix(col,pants*(.95+clothGrain+folds),clamp(max(max(bib,bibback),strap),0.,1.));',
   'float strapEdge=ln(abs(x-strapCenter)-.020,.002)*strap;',
   'float buckle=boxMask(vec2(x-strapCenter,y-1.287),vec2(.022,.015))*front*(1.-arm);',
   'float hole=boxMask(vec2(x-strapCenter,y-1.287),vec2(.014,.009));',
   'float pouch=boxMask(vec2(p.x,y-1.117),vec2('+(d.chest*.42).toFixed(4)+',.053))*bib;',
   'float pouchSeam=max(ln(abs(y-1.117)-.050,.0025),ln(abs(p.x)-'+(d.chest*.416).toFixed(4)+',.0023))*pouch;',
   'col=mix(col,col*vec3(.60,.66,.75),max(strapEdge,pouchSeam)*.74);col=mix(col,cream,buckle*(1.-hole)*.98);',
   'buttonLine*=1.-bib;button*=1.-bib;collar*=.56;');
  if(i===2)source.push(
   'float tie=(1.-smoothstep(.022,.030,abs(p.x)))*front*smoothstep(1.025,1.05,y)*(1.-smoothstep(1.43,1.44,y))*(1.-arm);',
   'col=mix(col,vec3(.046,.093,.125),tie);col=mix(col,col*.69,pocketSeam*.72);',
   'float flap=ln(y-1.268,.007)*pockets;col=mix(col,col*.78,flap);',
   'float badge=(1.-smoothstep(.018,.029,length(vec2(p.x+.119,y-1.315))))*front*(1.-arm);col=mix(col,metal,badge);',
   'float ep=ln(y-1.375,.012)*smoothstep(.13,.19,x)*(1.-smoothstep(.27,.30,x));col=mix(col,col*.66,ep*.80);');
  if(i===3)source.push(
   'float vCut=.026+.34*max(0.,y-1.21);float vest=front*smoothstep(vCut-.008,vCut+.005,x)*smoothstep(.93,.96,y)*(1.-smoothstep(1.41,1.44,y))*(1.-arm);',
   'float vback=(1.-front)*smoothstep(.93,.96,y)*(1.-smoothstep(1.41,1.44,y))*(1.-arm);',
   'col=mix(col,vec3(.32,.30,.38)*(.94+clothGrain+folds),max(vest,vback));',
   'float vEdge=ln(x-vCut,.0048)*vest;col=mix(col,vec3(.14,.12,.17),vEdge*.7);',
   'float bow=boxMask(vec2(abs(p.x)-.024,y-1.398),vec2(.026,.010))*front*(1.-arm);col=mix(col,vec3(.10,.075,.095),bow);');
  if(i===4)source.push(
   'float zip=ln(x,.0032)*front*smoothstep(.97,1.01,y)*(1.-smoothstep(1.40,1.42,y))*(1.-arm);',
   'float tag=boxMask(vec2(p.x+.112,y-1.30),vec2(.044,.013))*front*(1.-arm);',
   'col=mix(col,cream,tag*.93);col=mix(col,vec3(.13,.15,.10),zip*.9);col=mix(col,col*.63,pocketSeam*.72);buttonLine=0.;button=0.;');
  if(i===5)source.push(
   'float printMask=(1.-smoothstep(.065,.17,length(vec2(fract(x*23.)-.5,fract(y*29.+x*8.)-.5))))*upper;',
   'col=mix(col,cream,printMask*.36);col=mix(col,cream,collar*.8+cuff*.45);');
  if(i!==0&&i!==1)source.push('float belt=ln(y-.923,.016)*(1.-arm);col=mix(col,vec3(.085,.064,.050),belt*.9);float buckle=boxMask(vec2(p.x,y-.924),vec2(.024,.013))*front*(1.-arm);col=mix(col,metal,buckle*.9);');
  source.push(
   'col=mix(col,col*.54,clamp(buttonLine*.64+collar*.52+cuff*.46,0.,.75));col=mix(col,vec3(.15,.12,.085),button*.82);',
   'col=mix(col,skin,max(max(forearm,neckMask),collarHole));',
   'float bootMask=(1.-smoothstep(.122,.137,y))*(1.-arm),sole=(1.-smoothstep(.020,.031,y))*bootMask;',
   'col=mix(col,boot,bootMask);col=mix(col,boot*.45,sole);col=mix(col,col*.60,ln(y-.122,.003)*bootMask*.6);float lace=ln(abs(z-.14)-.012,.002)*ln(fract(y*68.)-.5,.04)*bootMask;col=mix(col,cream,lace*.18);diffuseColor.rgb*=col;');
  s.fragmentShader='varying vec3 cp; varying float ca;\nfloat ln(float t,float w){return 1.-smoothstep(w,w+.003,abs(t));}\nfloat boxMask(vec2 p,vec2 b){vec2 q=abs(p)-b;return 1.-smoothstep(0.,.004,max(q.x,q.y));}\n'+s.fragmentShader.replace('#include <color_fragment>',source.join('\n'));detailHumanSurface249(s,'cp','body','max(max(forearm,neckMask),collarHole)');commonFragment(s);
 };
 m.customProgramCacheKey=()=> 'county-clothing249-'+i;return m;
}
function faceMaterial(T,i,d){
 const style=STYLES[i],m=new T.MeshStandardMaterial({color:style[1],roughness:.78,metalness:0});m.name=style[0]+' sculpted face';
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;');
  const ls=[
   '#include <color_fragment>','vec3 p=cp;float x=abs(p.x),f=smoothstep(.022,.072,p.z),eye='+(.043*d.head/.103).toFixed(4)+';',
   'vec3 dark=vec3(.16,.085,.062),rose=vec3(.57,.29,.21),skin=diffuseColor.rgb;',
   'float browY=.046+.0065*(1.-pow(clamp((x-eye)/.026,-1.,1.),2.))+.0025*clamp((x-eye)/.026,-1.,1.);float brow=G(p.y,browY,'+(i===0?.0046:.0033)+')*G(x,eye,.023)*f;brow=smoothstep(.10,.67,brow);',
   'skin=mix(skin,'+rgb(T,i===1?0x7a6254:i===2?0x744a31:style[2])+',brow*.84);',
   'float nose=G(x,.0185,.0031)*G(p.y,-.043,.0029)*f,noseSide=G(x,.017,.0044)*G(p.y,-.006,.027)*f*.14;',
   'skin=mix(skin,dark,clamp(nose*.42+noseSide*.68,0.,.63));',
   'float mouthY=-.086+'+[.006,-.003,.002,-.002,.004,.008][i].toFixed(4)+'*pow(clamp(x/.040,0.,1.),2.);',
   'float lips=G(p.y,mouthY,.006)*G(x,0.,.032)*f,seam=G(p.y,mouthY,.0019)*G(x,0.,.036)*f;',
   'skin=mix(skin,rose,lips*'+(i===5?.48:.25)+');skin=mix(skin,dark,seam*.49);',
   'skin=mix(skin,rose,G(p.y,-.105,.0028)*G(x,0.,.025)*f*.18);',
   'float warmCheek=G(x,eye+.020,.025)*G(p.y,-.012,.021)*f;skin=mix(skin,rose,warmCheek*.105);',
   'float socketX=clamp((x-eye)/.023,-1.,1.);float socketTop=.022+.012*sqrt(max(0.,1.-socketX*socketX));',
   'float upperCrease=G(x,eye,.023)*G(p.y,socketTop+.0055,.0018)*f;float browPocket=G(x,eye,.025)*G(p.y,.039,.010)*f;',
   'float lowerCrease=G(x,eye,.021)*G(p.y,.022-.012*sqrt(max(0.,1.-socketX*socketX))-.0028,.0026)*f;',
   'skin=mix(skin,dark,browPocket*.055+upperCrease*.18+lowerCrease*.095);',
   'float underEye=G(x,eye,.022)*G(p.y,.006,.0055)*f;skin=mix(skin,dark,underEye*.09);',
   'float phil=G(x,0.,.008)*G(p.y,-.062,.011)*f;skin=mix(skin,dark,phil*.12);',
   'float ear=G(x,'+(d.head*1.04).toFixed(4)+',.014)*G(p.y,-.006,.022)*G(p.z,-.005,.020);skin=mix(skin,rose,ear*.35);float earR=G(x,'+(d.head*1.03).toFixed(4)+',.0055)*G(p.y,-.006,.013)*G(p.z,.009,.015);skin=mix(skin,dark,earR*.23);'
  ];
  if([1,2,3].includes(i))ls.push('float crease=G(x,eye+.032,.005)*G(p.y,.008-.55*(x-eye-.028),.002)*f;',
   'float forehead=(G(p.y,.081+.009*cos(x*45.),.0019)+.72*G(p.y,.099+.007*cos(x*40.),.0016))*G(x,0.,.061)*f;',
   'float fold=G(x,.028+.31*(-p.y-.045),.0023)*G(p.y,-.058,.021)*f;',
   'skin=mix(skin,dark,clamp(crease*.20+forehead*.14+fold*.21,0.,.43));');
  if(i===1)ls.push('float moustache=G(p.y,-.069+.075*x,.008)*G(x,0.,.038)*f;skin=mix(skin,'+rgb(T,0xa39585)+',moustache*.68);');
  if(i===3)ls.push('float hollow=G(x,.071,.018)*G(p.y,-.064,.028)*f;skin=mix(skin,rose,hollow*.16);');
  ls.push('diffuseColor.rgb=skin;');
  s.fragmentShader='varying vec3 cp;\nfloat G(float v,float m,float w){return exp(-pow((v-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',ls.join('\n'));detailHumanSurface249(s,'cp','face');commonFragment(s);
 };m.customProgramCacheKey=()=> 'county-face249-'+i;return m;
}
function hairMaterial(T,i){
 const m=new T.MeshStandardMaterial({color:STYLES[i][2],roughness:.9});
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 cp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncp=position;');
  s.fragmentShader='varying vec3 cp;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat theta=atan(cp.x,cp.z+.018);float flow=theta*28.+cp.y*82.+sin(theta*2.+cp.y*18.)*3.;float wave=sin(flow);float fine=sin(flow*2.9+.7);float inkLine=smoothstep(.70,.96,wave);diffuseColor.rgb*=.91+.085*wave+.025*fine-.14*inkLine;');detailHumanSurface249(s,'cp','hair');commonFragment(s);
 };m.customProgramCacheKey=()=> 'county-hair249-'+i;return m;
}
// Surface-fitted hair cap. Ray samples place the strands beyond the
// actual remeshed skull instead of assuming an ellipsoidal cranium.
function scalpGeo(T,i,d,g){
 const n=84,rows=42,p=[],ix=[],arr=g.attributes.position,idx=g.index.array;
 const bins=Array.from({length:90},()=>[]),bin=y=>Math.max(0,Math.min(89,Math.floor((y+.18)*220)));
 for(let j=0;j<idx.length;j+=3){
  const lo=Math.min(arr.getY(idx[j]),arr.getY(idx[j+1]),arr.getY(idx[j+2])),hi=Math.max(arr.getY(idx[j]),arr.getY(idx[j+1]),arr.getY(idx[j+2]));
  for(let k=bin(lo);k<=bin(hi);k++)bins[k].push(j);
 }
 const ray=new T.Ray(new T.Vector3(),new T.Vector3()),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3();
 function radius(y,x,z){ray.origin.set(x*.36,y,z*.36);ray.direction.set(-x,0,-z);let out=-Infinity;for(const k of bins[bin(y)]){a.fromBufferAttribute(arr,idx[k]);b.fromBufferAttribute(arr,idx[k+1]);c.fromBufferAttribute(arr,idx[k+2]);if(ray.intersectTriangle(a,b,c,false,hit))out=Math.max(out,hit.x*x+hit.z*z);}return Number.isFinite(out)?Math.max(0,out):0;}
 for(let j=0;j<=rows;j++)for(let k=0;k<n;k++){
  const t=k/n*Math.PI*2,co=Math.cos(t),si=Math.sin(t),front=Math.max(0,co),rear=Math.max(0,-co),side=Math.abs(si);
  let top=.180+(i===0?.007:i===5?.005:0),bottom=.022+.073*front-.068*rear;
  if(i===0)bottom+=front*(.018*Math.sin(t*3+.9)-.011)-.023*front*Math.exp(-Math.pow((t-.36)/.42,2));
  if(i===1)bottom=.025+.048*front-.058*rear;
  if(i===2){top=.063+.035*rear-.022*front;bottom=.006-.043*rear+.012*front;}
  if(i===3)bottom+=.037*front+.013*front*Math.sin(t*3-.4);
  if(i===4)bottom=.022+.070*front-.062*rear;
  if(i===5)bottom=.012+.082*front-.171*rear-.092*side*(1-front*.75);
  if(i!==5&&i!==2){let e=clamp01((side-.72)/.26);e=e*e*(3-2*e);bottom=Math.max(bottom,.051*e+bottom*(1-e));}
  if(i!==2)bottom+=front*(.0034*Math.sin(t*13+.72)+.0025*Math.sin(t*21-1.10))+side*.0018*Math.cos(t*17);
  const f=j/rows,y=top+(bottom-top)*f;
  let r=radius(Math.min(.173,y),si,co);
  let rise=i===0?.016:i===5?.016:i===3?.012:.007;
  if(i!==2&&y>.165){const tTop=clamp01((top-y)/(top-.165));r=radius(.165,si,co)*Math.sqrt(tTop*(2-tTop));}
  let r2=r+rise*(.35+.65*Math.sin(Math.PI*clamp01(f*.96+.02)));if(i!==2&&y>.165){const cap=clamp01((top-y)/(top-.165));r2=r+rise*.52*Math.sqrt(cap);}
  if(i===2){r2=r+.002+.003*Math.sin(Math.PI*f);if(front>.38)r2=r-.008;} // shaved crown and cropped sides
  if(i===5&&y<-.065){r2=Math.max(r2,.091+side*.017-.018*rear);}
  if(i!==5&&side>.80&&y>-.041&&y<.046)r2=Math.max(r+.002,Math.min(r2,d.head*(1.12+.02*rear)));
  if(i!==2&&f===0)r2=.001;
  const wave=Math.sin(t*(i===0?6:i===5?10:12)+f*6+1.9*Math.sin(t*2+f*4));
  const waveWeight=Math.sin(Math.PI*clamp01(f*.96+.02));r2+=(i===0?.0082:i===5?.0069:.0041)*wave*waveWeight+.0014*Math.sin(t*28+f*18)*waveWeight;
  if(i!==2&&y<=.164&&f>0)r2=Math.max(r+.0025,r2);
  let yy=y;if(i===0)yy+=.009*waveWeight*front*Math.cos(t-.4);if(i===5)yy+=.004*wave*waveWeight;
  p.push(si*r2,yy,co*r2);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){if(i===2&&Math.cos((k+.5)/n*Math.PI*2)>.38)continue;const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,a+n,b,b,a+n,b+n);}
 return makeGeo(T,p,ix);
}
function clamp01(v){return Math.max(0,Math.min(1,v));}
function hatGeo(T,i){
 const p=[],ix=[],n=64;let rings;
 if(i===1)rings=[[-.012,.105,.100,0],[-.007,.173,.157,.006],[.001,.187,.175,.010],[.010,.173,.158,.007],[.013,.111,.107,-.005],[.048,.114,.104,-.006],[.101,.102,.089,-.009],[.118,.072,.063,-.009],[.124,.012,.013,-.012]];
 else rings=[[-.008,.111,.111,.005],[0,.118,.125,.013],[.018,.113,.117,.006],[.061,.109,.111,-.007],[.114,.080,.079,-.011],[.136,.026,.029,-.012],[.139,.001,.001,-.012]];
 for(const [dy,xr,zr,zc] of rings)for(let k=0;k<n;k++){const a=k/n*Math.PI*2,c=Math.cos(a),s=Math.sin(a),brim=i===1&&dy<=.013;p.push(s*xr,.083+dy+(brim?.014*Math.cos(a*2):0),zc+zr*c);}
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const a=j*n+k,b=j*n+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
 const last=(rings.length-1)*n;p.push(0,.083+rings.at(-1)[0],rings.at(-1)[3]);for(let k=0;k<n;k++)ix.push(p.length/3-1,last+k,last+(k+1)%n);return makeGeo(T,p,ix);
}
function visorGeo(T){
 const p=[],ix=[],n=32;for(let j=0;j<=5;j++)for(let i=0;i<=n;i++){let t=(i/n-.5)*Math.PI*.86,c=Math.cos(t),s=Math.sin(t),r=.10+j*.014;p.push(s*r,.083+.011*Math.cos(t*2)-.018*j/5,c*r+.012);}
 for(let j=0;j<5;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i,b=a+1;ix.push(a,b,a+n+1,b,b+n+1,a+n+1);}return makeGeo(T,p,ix);
}
// Continuous analytic iris pigment, tear corners and lid rim; no jagged
// vertex-color pupil. The existing surface-conforming eye shell stays intact.
function eyeMaterial249(T,i,shape){
 const m=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.46,metalness:0});
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec2 ee249;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nee249=uv;');
 s.fragmentShader='varying vec2 ee249;\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>',
 'vec2 ep=ee249*2.-1.;float r=length(ep*vec2(2.38,1.22));float a=atan(ep.y*1.22,ep.x*2.38+1e-7);',
 'vec3 sclera=vec3(.73,.70,.64),iris='+rgb(T,STYLES[i][6])+',lid='+rgb(T,STYLES[i][1])+',rim=vec3(.028,.019,.022);',
 'float veins=.015*sin(ep.x*42.+ep.y*6.)*pow(abs(ep.x),3.);',
 'sclera*=.95+.07*max(0.,1.-abs(ep.y))+.015*veins;',
 'sclera=mix(sclera,vec3(.55,.27,.21),pow(abs(ep.x),5.)*.28);',
 'float brush=sin(a*31.+r*11.)*.15+sin(a*17.-r*5.)*.09;',
 'iris*=.84+brush+.27*exp(-pow((r-.60)/.20,2.));',
 'iris=mix(iris,rim,smoothstep(.78,1.,r)*.50);',
 'vec3 pigment=mix(iris,sclera,smoothstep(.98,1.03,r));',
 'pigment=mix(rim,pigment,smoothstep(.44,.49,r));',
 'float glint=1.-smoothstep(.09,.15,length(ep*vec2(2.38,1.22)-vec2(-.28,.33)));pigment=mix(pigment,vec3(.95,.97,1.),glint*.92);',
 'float top=smoothstep(.73,.91,ep.y),bottom=smoothstep(.73,.96,-ep.y),corner=smoothstep(.82,1.,abs(ep.x));',
 'float crease=(1.-smoothstep(.014,.07,abs(ep.y-.88)))*top*(1.-corner);',
 'pigment=mix(pigment,lid*.93,max(max(bottom,top),corner));pigment=mix(pigment,rim,crease*.35);',
 'float edge=smoothstep(.99,1.21,abs(ep.y));pigment=mix(pigment,lid,edge);',
 'diffuseColor.rgb*=pigment;'
 ].join('\n'));s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.43,.66,smoothstep(.73,1.12,abs(ep.y)));');commonFragment(s);
 };m.customProgramCacheKey=()=> 'county-analytic-eye249-'+i;return m;
}
function eyeGeo(T,headGeo,d,i,side){
 const ray=new T.Ray(new T.Vector3(),new T.Vector3(0,0,-1)),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),hit=new T.Vector3(),arr=headGeo.attributes.position,idx=headGeo.index.array,subset=[];
 let cx=side*.043*d.head/.103,cy=.022,rx=.0205*d.head/.103,ry=i===2?.0068:i===5?.0101:.0084;
 for(let k=0;k<idx.length;k+=3){
  let minX=Math.min(arr.getX(idx[k]),arr.getX(idx[k+1]),arr.getX(idx[k+2])),maxX=Math.max(arr.getX(idx[k]),arr.getX(idx[k+1]),arr.getX(idx[k+2]));
  let minY=Math.min(arr.getY(idx[k]),arr.getY(idx[k+1]),arr.getY(idx[k+2])),maxY=Math.max(arr.getY(idx[k]),arr.getY(idx[k+1]),arr.getY(idx[k+2]));
  if(maxX>=cx-rx-.006&&minX<=cx+rx+.006&&maxY>=cy-ry-.006&&minY<=cy+ry+.006)subset.push(k);
 }
 function front(x,y){ray.origin.set(x,y,.4);let z=-Infinity;for(const k of subset){a.fromBufferAttribute(arr,idx[k]);b.fromBufferAttribute(arr,idx[k+1]);c.fromBufferAttribute(arr,idx[k+2]);if(ray.intersectTriangle(a,b,c,false,hit))z=Math.max(z,hit.z);}return Number.isFinite(z)?z:d.depth*.92;}
 let p=[],ix=[],colors=[],uv=[],n=32,rows=14,pivot=[cx,cy,front(cx,cy)],white=new T.Color(0xe5e0d5),iris=new T.Color(STYLES[i][6]),dark=new T.Color(0x292029),highlight=new T.Color(0xfffff9),lid=new T.Color(STYLES[i][1]).multiplyScalar(.65);
 for(let j=0;j<=rows;j++)for(let k=0;k<=n;k++){
  let u=-1+2*k/n,v=-1.24+2.48*j/rows,x=cx+u*rx,y=cy+v*ry*Math.pow(Math.max(0,1-u*u),.65)+side*u*.0015,z=front(x,y)+.00038+.00255*Math.max(0,1-u*u)*Math.max(0,1-v*v)+.00075*Math.exp(-Math.pow((Math.abs(v)-.88)/.19,2))*Math.max(0,1-u*u);
  p.push(x-pivot[0],y-pivot[1],z-pivot[2]);uv.push((u+1)*.5,(v+1)*.5);let r=Math.hypot((x-cx)/.008,(y-cy)/.0086),co=white.clone();
  if(r<1){co.copy(iris).multiplyScalar(.76+.32*Math.sin(Math.atan2(y-cy,x-cx)*7.1+r*8.)+.28*(1-r));}if(r<.48)co.copy(dark);if(r>.82&&r<1.06)co.lerp(dark,.45);if(Math.hypot(x-cx+.0024,y-cy-.0027)<.0018)co.copy(highlight);
  if(j===rows)co.copy(dark);else if(k===0||k===n)co.copy(lid);else if(j===0)co.lerp(lid,.85);colors.push(co.r,co.g,co.b);
 }
 for(let j=0;j<rows;j++)for(let k=0;k<n;k++){let a=j*(n+1)+k,b=a+1;ix.push(a,b,a+n+1,b,b+n+1,a+n+1);}
 const geometry=makeGeo(T,p,ix,colors);geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return {geometry,pivot};
}
const caches=new WeakMap();
function template(T,i){
 let c=caches.get(T);if(!c)caches.set(T,c=new Map());if(c.has(i))return c.get(i);
 const d=DATA[i],style=STYLES[i],shape=d.shape,tailored=i===5?createCountyFemale252(T,style):createCountyBody251(T,i,style),body=tailored?.body||decode(T,d.body),portrait=createCountyPortrait250(T,i,shape,style),head=portrait.head;
 const bpos=body.attributes.position;for(let k=0;k<bpos.count;k++){const y=bpos.getY(k);if(!tailored&&y>1.49){const f=clamp01((y-1.49)/.055);bpos.setXYZ(k,bpos.getX(k)*(1-.23*f),1.49+(y-1.49)*.32,bpos.getZ(k)*(1-.23*f));}}bpos.needsUpdate=true;body.computeVertexNormals();body.computeBoundingBox();body.computeBoundingSphere();
 const wardrobe=createCountyWardrobe214(T,body,i,shape,style),wardrobeMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});wardrobeMat.onBeforeCompile=s=>{detailHumanSurface249(s,fitDetailCoordinates249(s),'cloth');commonFragment(s);};wardrobeMat.customProgramCacheKey=()=> 'countyWardrobe249';
 const out={shape,style,body,tailored,head,wardrobe,wardrobeMat,bodyMat:bodyMaterial(T,i,shape),faceMat:portrait.mat,hair:scalpGeo(T,i,shape,head),hairMat:hairMaterial(T,i),skinInk:ink(T,true),headInk:ink(T,false),eyeMat:eyeMaterial249(T,i,shape),eyes:portrait.eyes};
 if(i===1){out.hat=hatGeo(T,i);out.hatMat=new T.MeshStandardMaterial({color:i===1?0x9b6d32:0x4a5135,side:T.DoubleSide,roughness:.95});if(i===4)out.visor=visorGeo(T);}
 c.set(i,out);return out;
}
function mark(o,name){o.name=name;o.userData.sculptedSurface=true;o.userData.annualCharacter=true;o.castShadow=true;o.receiveShadow=true;return o;}
export function createCountyPerson207(T,parent,index=0){
 // 0–5 remain the named Annual 17 story actors. 6–11 are additional
 // ordinary residents; 12–14 are three separately styled comic characters.
 const alternate=extraCivilianDesign266(index);if(alternate){
  const rig=createCivilian249(T,parent,alternate,false);rig.root.userData.countyDesign=alternate.style;return rig;
 }
 const i=((Math.floor(Number(index)||0)%DATA.length)+DATA.length)%DATA.length,t=template(T,i),style=t.style,fit=npcShoulderFit267(t.shape.shoulder,i===5),d={...t.shape,shoulder:t.shape.shoulder-fit};
 const corrected=(g,kind='body')=>refineNpcGeometry267(T,g,{kind,shoulder:t.shape.shoulder,fit});const bodyGeometry=corrected(t.body);
 const root=new T.Group();root.name=style[0];parent.add(root);root.scale.set(...style[7]);
 const pivot=new T.Bone();pivot.name='County torso';root.add(pivot);
 const head=new T.Bone();head.name='County head';head.position.set(0,1.61,0);pivot.add(head);
 const arms=[],legs=[],bones=[pivot,head];
 for(let s of [-1,1]){const arm=new T.Bone();arm.position.set(s*d.shoulder,1.36-npcShoulderDrop267(fit),0);pivot.add(arm);arm.rotation.z=s*.49;const elbow=new T.Bone();elbow.position.y=-.266;arm.add(elbow);arms.push({arm,elbow});bones.push(arm,elbow);}
 for(let s of [-1,1]){const leg=new T.Bone();leg.position.set(s*d.hip*.57,.82,0);pivot.add(leg);leg.rotation.z=s*.07;const knee=new T.Bone();knee.position.y=-.39;leg.add(knee);const foot=new T.Bone();foot.position.y=-.38;knee.add(foot);legs.push({leg,knee,foot});bones.push(leg,knee,foot);}
 appendCivilianWrists268(T,arms,bones);
 const mesh=mark(new T.SkinnedMesh(bodyGeometry,applyNpcMaterial267(t.bodyMat,'surface')),'Connected period body');mesh.frustumCulled=true;mesh.boundingSphere=new T.Sphere(new T.Vector3(0,.89,0),1.35);root.add(mesh);root.updateWorldMatrix(true,true);const skeleton=new T.Skeleton(bones);mesh.bind(skeleton);
 const outline=mark(new T.SkinnedMesh(bodyGeometry,t.skinInk),'Articulated ink silhouette');outline.frustumCulled=true;outline.boundingSphere=new T.Sphere(new T.Vector3(0,.89,0),1.35);outline.castShadow=outline.receiveShadow=false;root.add(outline);root.updateWorldMatrix(true,true);outline.bind(skeleton,mesh.bindMatrix);
 const wardrobe=mark(new T.SkinnedMesh(corrected(t.wardrobe),applyNpcMaterial267(t.wardrobeMat,'cloth')),'Fitted relief collar, tunic and pocket layers');wardrobe.boundingSphere=new T.Sphere(new T.Vector3(0,.89,0),1.35);wardrobe.castShadow=false;root.add(wardrobe);root.updateWorldMatrix(true,true);wardrobe.bind(skeleton,mesh.bindMatrix);
 const garments=[];if(t.tailored){mesh.visible=false;mesh.castShadow=false;outline.visible=false;for(const item of t.tailored.pieces){const g=mark(new T.SkinnedMesh(corrected(item.geometry,item.kind==='blouse'?'shirt':item.kind==='trousers'?'pants':/shoe|boot/.test(item.kind)?'shoe':item.kind),applyNpcMaterial267(item.material,item.kind==='skin'?'skin':/shoe|boot/.test(item.kind)?'shoe':'cloth')),'County 251 '+item.kind);g.boundingSphere=new T.Sphere(new T.Vector3(0,.89,0),1.38);root.add(g);root.updateWorldMatrix(true,true);g.bind(skeleton,mesh.bindMatrix);garments.push(g);}}
 fitCivilianWrists268(T,[mesh,outline,wardrobe,...garments],skeleton,arms);const wristSpring268=createCivilianWristSpring268(arms,root);
 for(const a of arms)a.arm.rotation.z=0;for(const l of legs)l.leg.rotation.z=0;
 head.scale.set(i===0?.96:.93,.94,i===0?.97:.94);
 const face=mark(new T.Mesh(t.head,applyNpcMaterial267(t.faceMat,'skin')),'Individual face sculpt');head.add(face);
 // True anatomical shading: no amplified ink shell across eye sockets.
 const hair=mark(new T.Mesh(t.hair,applyNpcMaterial267(t.hairMat,'hair')),'Sculpted period hair');head.add(hair);if(i===2){hair.visible=false;hair.castShadow=false;}
 const hairInk=mark(new T.Mesh(t.hair,t.headInk),'Hair contour');hairInk.castShadow=hairInk.receiveShadow=false;head.add(hairInk);if(i===2)hairInk.visible=false;
 const eyes=t.eyes.map(({geometry,pivot,material})=>{const eye=mark(new T.Mesh(geometry,material),'Inset anatomical eye');eye.position.set(...pivot);head.add(eye);eye.castShadow=false;return eye;});
 if(t.hat){const hat=mark(new T.Mesh(t.hat,t.hatMat),'Period work hat');head.add(hat);if(i===1)hat.scale.set(1.10,1,1.10);if(t.visor)head.add(mark(new T.Mesh(t.visor,t.hatMat),'Curved cap visor'));}
 refineNpcSurfaces267(root,null);root.userData.fittedShoulder267=fit;root.updateWorldMatrix(true,true);skeleton.update();
 let phase=(i+1)*.27,until=2.8+i*.21;
 function updateArt(dt=0){wristSpring268(dt);phase+=Math.min(.10,Math.max(0,dt));let q=Math.abs(phase-until);if(phase>until+.20)until=phase+3.5+.8*Math.sin(phase*1.17);let f=1-.91*Math.max(0,1-q/.115);for(const eye of eyes)eye.scale.y=f;face.morphTargetInfluences[0]=1-f;}
 return {root,head,arms,legs,mesh,wardrobe,garments,skeleton,face,hair,eyes,index:i,role:style[0],updateArt,metrics:()=>({role:style[0],bodyVertices:t.body.attributes.position.count,faceVertices:t.head.attributes.position.count,wardrobeVertices:t.wardrobe.attributes.position.count,bones:bones.length,garments:garments.length,shoulderFit267:fit,fidelity267:root.userData.npcFidelity267,connected:true,cached:true})};
}
