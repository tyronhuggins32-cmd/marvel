// Five reference-specific County men's garments and actual exposed anatomical
// hands retargeted to the existing 12-bone skeleton. Render assets only.
import {COUNTY_BODY251 as DATA} from './county-body251-data.js?v=253';
import {detailHumanSurface249,fitDetailCoordinates249} from './human-surface249.js?v=249';
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function decode(T,d){
 const g=new T.BufferGeometry(),p=Float32Array.from(new Int16Array(bytes(d.p).buffer),v=>v/16000);
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bytes(d.j),4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(Float32Array.from(bytes(d.w),v=>v/255),4));g.setIndex(new T.BufferAttribute(new Uint16Array(bytes(d.i).buffer),1));g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function union(T,geos){
 const position=[],ji=[],w=[],indices=[];let base=0;
 for(const g of geos){position.push(...g.attributes.position.array);ji.push(...g.attributes.skinIndex.array);w.push(...g.attributes.skinWeight.array);for(const i of g.index.array)indices.push(i+base);base+=g.attributes.position.count;}
 const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(position,3));q.setAttribute('skinIndex',new T.Uint16BufferAttribute(ji,4));q.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));q.setIndex(indices);q.computeVertexNormals();q.computeBoundingBox();q.computeBoundingSphere();return q;
}
function material(T,role,style,kind){
 const color=kind==='skin'?style[1]:kind==='shirt'?style[3]:kind==='pants'?style[4]:style[5],m=new T.MeshStandardMaterial({color,roughness:kind==='skin'?.63:kind==='boots'?.76:.88,metalness:0});
 m.name=kind+' separately skinned material';
 m.onBeforeCompile=s=>{
 const c=fitDetailCoordinates249(s,'countyGarment251');
 if(kind==='pants'||kind==='boots'){
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',[
 '#include <color_fragment>','vec3 cg251='+c+';',
 kind==='pants'?'float pleat251=exp(-pow((abs(cg251.x)-.120)/.007,2.))*smoothstep(.20,.40,cg251.y)*(1.-smoothstep(.6,.78,cg251.y))*smoothstep(.025,.11,cg251.z);diffuseColor.rgb*=1.-pleat251*.15;':'float sole251=1.-smoothstep(.022,.045,cg251.y);float toe251=smoothstep(.08,.15,cg251.z)*(1.-smoothstep(.07,.11,cg251.y));diffuseColor.rgb*=1.-.53*sole251+.095*toe251;'
 ].join('\n'));}
 if(kind==='shirt'&&(role===1||role===3)){
  const tone=new T.Color(role===1?style[4]:0x48434b),rgb=`vec3(${tone.r.toFixed(5)},${tone.g.toFixed(5)},${tone.b.toFixed(5)})`;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',['#include <color_fragment>',`vec3 cg252=${c};`,
   role===1?`float back252=(1.-smoothstep(-.045,.005,cg252.z))*smoothstep(.96,.985,cg252.y)*(1.-smoothstep(1.40,1.43,cg252.y));float strap252=1.-smoothstep(.019,.026,abs(abs(cg252.x)-mix(.035,.135,smoothstep(1.01,1.42,cg252.y))));float bib252=(1.-smoothstep(.14,.157,abs(cg252.x)))*(1.-smoothstep(1.10,1.13,cg252.y));diffuseColor.rgb=mix(diffuseColor.rgb,${rgb},back252*max(strap252,bib252));`:`float back252=(1.-smoothstep(-.018,.018,cg252.z))*smoothstep(.955,.982,cg252.y)*(1.-smoothstep(1.395,1.429,cg252.y));float vest252=1.-smoothstep(.137,.174,abs(cg252.x));diffuseColor.rgb=mix(diffuseColor.rgb,${rgb},back252*vest252);`
  ].join('\n'));
 }
 if(kind==='shirt'&&(role===0||role===2)){
  const tone=new T.Color(style[4]),rgb=`vec3(${tone.r.toFixed(5)},${tone.g.toFixed(5)},${tone.b.toFixed(5)})`;
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',['#include <color_fragment>',`vec3 cg253=${c};`,
   role===0?`float rear253=(1.-smoothstep(-.045,.005,cg253.z))*smoothstep(.96,.985,cg253.y)*(1.-smoothstep(1.40,1.43,cg253.y));float dx253=abs(abs(cg253.x)-mix(.05,.153,smoothstep(1.01,1.42,cg253.y)));float strap253=1.-smoothstep(.022,.028,dx253);float bib253=(1.-smoothstep(.177,.186,abs(cg253.x)))*(1.-smoothstep(1.11,1.133,cg253.y));diffuseColor.rgb=mix(diffuseColor.rgb,${rgb},rear253*max(strap253,bib253));diffuseColor.rgb*=1.-.14*rear253*exp(-pow((dx253-.019)/.003,2.));`:`float rear253=1.-smoothstep(-.04,.0,cg253.z);float yoke253=exp(-pow((cg253.y-(1.303+.08*abs(cg253.x)))/.0045,2.))*rear253;float side253=exp(-pow((cg253.z+.012)/.005,2.))*smoothstep(.17,.205,abs(cg253.x))*smoothstep(.98,1.07,cg253.y)*(1.-smoothstep(1.29,1.35,cg253.y));diffuseColor.rgb*=1.-.19*yoke253-.10*side253;`,
   `float neckSeam253=exp(-pow((cg253.y-1.464)/.0038,2.))*(1.-smoothstep(.057,.080,abs(cg253.x)));diffuseColor.rgb*=1.-.15*neckSeam253;`
  ].join('\n'));
 }
 detailHumanSurface249(s,c,kind==='skin'?'face':'cloth');
 };m.customProgramCacheKey=()=> 'county-body251-'+role+'-'+kind;return m;
}
export function createCountyBody251(T,role,style){
 const d=DATA[role];if(!d)return null;
 const pieces=Object.entries(d).map(([kind,data])=>({kind,geometry:decode(T,data),material:material(T,role,style,kind)}));
 return {body:union(T,pieces.map(p=>p.geometry)),pieces,triangles:pieces.reduce((n,p)=>n+p.geometry.index.count/3,0)};
}
