// Reference-studied County portraits using the existing licensed CC0
// MakeHuman-derived face, orbital topology and skin atlases. See
// JOHNNY-ANATOMY229.md and SHARON-ART229.md for original sources and terms.
import {JOHNNY_ANATOMY229 as HUMAN} from './johnny-anatomy229-data.js?v=229';
import {SHARON_HEAD229 as FEMALE} from './sharon-head229.js?v=229';
import {detailHumanSurface249,fitDetailCoordinates249} from './human-surface249.js?v=249';
const bytes=s=>Uint8Array.from(atob(s),v=>v.charCodeAt(0));
const bell=(x,m,w)=>Math.exp(-(((x-m)/w)**2));
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const mix=(a,b,t)=>a+(b-a)*t;
function smooth(x,a,b){let f=clamp((x-a)/(b-a),0,1);return f*f*(3-2*f);}
// Width, depth, jaw mass, bridge, brow, cheek, chin, age. Annual17 p7–11.
// The localized fields retain distinct role-specific morphology and neck fit.
const profiles=[
 [1.135,1.04,.16,-.004,.006,.009,.003,.38], // broad Emmett
 [.955,1.02,-.12,.012,.003,-.008,-.002,.91], // elderly farmer
 [1.10,1.06,.10,.006,.009,.001,.004,.82], // Chief Rollins
 [.936,.97,-.15,.013,.006,-.009,-.003,.77], // narrow Barney
 [1.025,1.00,.06,.001,.003,.005,.001,.24], // mechanic
 [.875,.94,.07,.003,.003,.007,0,.67] // resident
];
export const COUNTY_ANATOMY_PROFILES250=profiles;
function morph(i,d,x,y,z){
 const [width,depth,jawMass,nose,browDepth,cheekMass,chinMass,age]=profiles[i],female=i===5,top=female?.1694:.156875,base=female?-.1397:-.2086875;
 const front=smooth(z,.025,.102),cheek=bell(Math.abs(x),.062,.039)*bell(y,-.023,.043),jaw=bell(y,-.087,.060),temple=bell(Math.abs(x),.079,.034)*bell(y,.050,.071);
 const bridge=bell(x,0,.018)*bell(y,-.021,.039)*front,brow=bell(Math.abs(x),.038,.024)*bell(y,.046,.015)*front,chin=bell(x,0,.051)*bell(y,-.104,.026)*front;
 const socket=bell(Math.abs(x),female?.0414:.0378,.024)*bell(y,.020,.020)*front,neck=smooth(-y,.133,.193);let yy;
 if(y<-.102)yy=mix(-.111,-.174,clamp((-.102-y)/(-.102-base),0,1));
 else if(y<.020)yy=mix(-.111,.022,(y+.102)/.122);else yy=mix(.022,.174,(y-.020)/(top-.020));
 const sag=bell(Math.abs(x),.056,.029)*bell(y,-.065,.040)*front;
 const posterior=(1-smooth(z,-.014,.042))*smooth(-y,.061,.152),nape=bell(y,-.126,.065);
 return [x*mix(width*(1+jawMass*jaw+.035*temple+.025*age*sag),d.neck/.061*.88,neck)*(1-.125*posterior*nape),yy-age*.006*sag-.007*smooth(-y,.125,.174),mix(z*depth,(z+.012)*1.18,neck)+bridge*nose+brow*browDepth+cheek*cheekMass*front+chin*chinMass-socket*.0015*age+age*.0035*sag+.016*posterior*nape];
}
function weldNormals(T,g){
 const p=g.attributes.position,n=g.attributes.normal,groups=new Map();
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].join(',');let v=groups.get(k);if(!v){v=new T.Vector3();groups.set(k,v);}v.x+=n.getX(i);v.y+=n.getY(i);v.z+=n.getZ(i);}
 for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].join(',');const v=groups.get(k).normalize();n.setXYZ(i,v.x,v.y,v.z);}n.needsUpdate=true;
}
function sourceData(data,scale){return {pos:new Int16Array(bytes(data.p).buffer),uv:new Uint16Array(bytes(data.uv).buffer),idx:new Uint16Array(bytes(data.i).buffer),scale,color:data.c?bytes(data.c):null};}
const male=sourceData(HUMAN.face,16000),female=sourceData(FEMALE,10000),orbital=sourceData(HUMAN.eyes,16000);
// Recover validated source quad corners: 8,748 triangles vs 34,992 on
// the subdivided male mesh, retaining separate texture islands.
function maleReduced(){
 const out=[],ix=male.idx;
 for(let k=0;k<ix.length;k+=24){const a=ix[k],ab=ix[k+1],mid=ix[k+2],da=ix[k+5],b=ix[k+6],bc=ix[k+7],c=ix[k+12],cd=ix[k+13],d=ix[k+18];
 const expected=[a,ab,mid,a,mid,da,b,bc,mid,b,mid,ab,c,cd,mid,c,mid,bc,d,da,mid,d,mid,cd];if(expected.some((v,j)=>v!==ix[k+j]))return Array.from(ix);out.push(a,b,c,a,c,d);}
 return out;
}
const maleIndices=maleReduced();
function geometry(T,data,indices,role,d,center=null){
 const ids=[],remap=new Map(),ix=new Uint16Array(indices.length);
 for(let k=0;k<indices.length;k++){const id=indices[k];if(!remap.has(id)){remap.set(id,ids.length);ids.push(id);}ix[k]=remap.get(id);}
 const pos=[],uv=[],blink=[];
 for(const id of ids){const p=data.pos,x=p[id*3]/data.scale,y=p[id*3+1]/data.scale,z=p[id*3+2]/data.scale,q=morph(role,d,x,y,z);
 pos.push(q[0]-(center?.[0]??0),q[1]-(center?.[1]??0),q[2]-(center?.[2]??0));uv.push(data.uv[id*2]/65535,data.uv[id*2+1]/65535);
 const ex=Math.abs(x)-(role===5?.0414:.0378),ey=y-.020,eye=bell(ex,0,.022)*bell(ey,0,.013)*smooth(z,.049,.081);blink.push(0,-ey*eye*.94,0);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(ix,1));g.computeVertexNormals();weldNormals(T,g);g.computeBoundingSphere();g.computeBoundingBox();if(!center){g.morphAttributes.position=[new T.Float32BufferAttribute(blink,3)];g.morphTargetsRelative=true;}return g;
}
const textures=new WeakMap();
function atlas(T){
 if(textures.has(T))return textures.get(T);let t={};
 if(typeof document!=='undefined'){const l=new T.TextureLoader();for(const [key,file] of Object.entries({male:'johnny-head229.webp',maleBump:'johnny-head229-bump.webp',female:'sharon-face229.webp',femaleBump:'sharon-face229-bump.webp',iris:'sharon-iris229.webp'})){const tex=l.load(new URL('./assets/'+file,import.meta.url).href);tex.anisotropy=2;if(!key.endsWith('Bump'))tex.colorSpace=T.SRGBColorSpace;t[key]=tex;}}
 textures.set(T,t);return t;
}
function skinMat(T,role,style){
 const tx=atlas(T),female=role===5,age=profiles[role][7],m=new T.MeshStandardMaterial({map:female?tx.female:tx.male,bumpMap:female?tx.femaleBump:tx.maleBump,bumpScale:.0005,roughness:.64,color:0xffffff,metalness:0});
 const color=new T.Color(style[1]),neckColor=[color.r,color.g,color.b].map(v=>v.toFixed(5)).join(','),base=new T.Color(0xdba585),tint=[color.r/base.r,color.g/base.g,color.b/base.b].map(v=>clamp(v,.62,1.20).toFixed(5)).join(',');
 const browColor=new T.Color(role===1?0x777179:role===2?0x806450:role===3?0x31303b:style[2]);const bc=[browColor.r,browColor.g,browColor.b].map(v=>v.toFixed(5)).join(',');
 m.onBeforeCompile=s=>{
 const c=fitDetailCoordinates249(s,'countyFace250');
 s.fragmentShader='float cb250(float x,float m,float w){return exp(-pow((x-m)/w,2.));}\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>','vec3 cp250='+c+';float cx250=abs(cp250.x),f250=smoothstep(.036,.087,cp250.z);',
 'diffuseColor.rgb*=vec3('+tint+');',
 'float u250=clamp((cx250-.019)/.062,0.,1.);float by250=.050+.008*sin(u250*2.60)-.004*u250;float bw250=mix(.0032,.0009,u250);',
 'float brow250=(1.-smoothstep(bw250*.72,bw250+.0009,abs(cp250.y-by250)))*smoothstep(.015,.020,cx250)*(1.-smoothstep(.073,.082,cx250))*f250;',
 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3('+bc+'),brow250*(.88+.035*sin(cx250*1520.+cp250.y*420.)));',
 'float wrinkle250=cb250(cp250.y,.091+.006*cos(cx250*39.),.0015)*cb250(cx250,0.,.051)*f250;',
 'wrinkle250+=.62*cb250(cp250.y,.111+.004*cos(cx250*38.),.0013)*cb250(cx250,0.,.051)*f250;',
 'wrinkle250+=cb250(cp250.y,.018-.42*(cx250-.073),.00105)*cb250(cx250,.073,.009)*f250;',
 'wrinkle250+=cb250(cx250,.031+.35*(-cp250.y-.038),.0018)*cb250(cp250.y,-.056,.023)*f250;',
 'diffuseColor.rgb*=1.-min(.30,wrinkle250*.30*'+age.toFixed(3)+');',
 'float stubble250=cb250(cp250.y,-.083,.038)*smoothstep(.015,.055,cx250)*f250;',
 'diffuseColor.rgb*=1.-stubble250*'+(female?'0.':(.035+age*.07).toFixed(3))+';',
 'diffuseColor.rgb=mix(diffuseColor.rgb,vec3('+neckColor+'),mix(smoothstep(.111,.152,-cp250.y),smoothstep(.071,.133,-cp250.y),1.-smoothstep(-.015,.045,cp250.z))*.96);',
 (role===2?'float rear250=1.-smoothstep(-.065,.028,cp250.z);float lower250=.031-.046*rear250,upper250=.071+.038*rear250;float sideHair250=smoothstep(.047,.081,cx250)*(1.-smoothstep(.018,.052,cp250.z));float hairBand250=smoothstep(lower250,lower250+.009,cp250.y)*(1.-smoothstep(upper250-.005,upper250+.009,cp250.y))*max(sideHair250,rear250*.95);float strands250=.90+.06*sin(cx250*690.+cp250.y*440.+cp250.z*320.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.206,.125)*strands250,hairBand250*.65);':'')
 ].join('\n')); detailHumanSurface249(s,c,'face');
 };m.customProgramCacheKey=()=> 'county-anatomical-skin250-'+role;return m;
}
function eyeMat(T,role,style,femaleEye=false){
 const iris=new T.Color(style[6]),col=[iris.r,iris.g,iris.b].map(v=>v.toFixed(5)).join(','),m=new T.MeshStandardMaterial({color:0xffffff,roughness:.27,metalness:0,side:T.FrontSide});
 if(femaleEye){m.map=atlas(T).iris||null;return m;}
 m.onBeforeCompile=s=>{s.vertexShader='varying vec3 ev250;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nev250=position;');
 s.fragmentShader='varying vec3 ev250;\n'+s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>','vec3 e250=ev250;vec2 r250=e250.xy/vec2(.0088,.0090);float rr250=length(r250),a250=atan(r250.y,r250.x+1e-7);',
 'vec3 sclera250=vec3(.83,.80,.72);vec3 iris250=vec3('+col+')*(.69+.29*sin(a250*32.+rr250*9.)+.16*sin(a250*13.));',
 'iris250=mix(iris250,vec3(.023,.018,.014),smoothstep(.77,1.01,rr250)*.65);',
 'vec3 rgb250=mix(iris250,sclera250,smoothstep(.94,1.04,rr250));rgb250=mix(vec3(.008,.007,.006),rgb250,smoothstep(.39,.46,rr250));diffuseColor.rgb*=rgb250;'
 ].join('\n'));};m.customProgramCacheKey=()=> 'county-orbital-eye250-'+role;return m;
}
export function createCountyPortrait250(T,role,d,style){
 const isFemale=role===5,source=isFemale?female:male,head=geometry(T,source,isFemale?Array.from(source.idx):maleIndices,role,d),mat=skinMat(T,role,style),eyes=[];
 if(!isFemale){for(const side of [-1,1]){const indices=[];for(let k=0;k<orbital.idx.length;k+=3){const a=orbital.idx[k],b=orbital.idx[k+1],c=orbital.idx[k+2];if(Math.sign(orbital.pos[a*3])===side&&Math.sign(orbital.pos[b*3])===side&&Math.sign(orbital.pos[c*3])===side)indices.push(a,b,c);}
 const pivot=morph(role,d,side*.03781,.01959,.0763),geo=geometry(T,orbital,indices,role,d,pivot);eyes.push({geometry:geo,pivot,material:eyeMat(T,role,style)});}}
 else{for(const side of [-1,1]){const pivot=morph(role,d,side*.0414,.022,.0738),geo=new T.SphereGeometry(1,24,16),p=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);uv.setXY(i,.704+x*.289,.704+y*.289);}geo.scale(.0209*profiles[role][0],.0202,.020*profiles[role][1]);eyes.push({geometry:geo,pivot,material:eyeMat(T,role,style,true)});}}
 return {head,mat,eyes,topology:isFemale?'female CC0 anatomical':'male CC0 quad topology'};
}
