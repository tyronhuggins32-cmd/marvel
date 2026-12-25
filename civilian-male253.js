// Generic male civilians use the already validated, project-licensed County
// anatomical retarget and independent garment geometry. Only the visual
// material identity is different; no duplicated raw CC0 mesh or game logic.
import {createCountyBody251} from './county-body251.js?v=253';
import {detailHumanSurface249,fitDetailCoordinates249} from './human-surface249.js?v=249';
const MAP={0:0,1:3,3:1};
const cache=new WeakMap();
function rgb(T,h){const c=new T.Color(h);return `vec3(${c.r.toFixed(6)},${c.g.toFixed(6)},${c.b.toFixed(6)})`;}
function genericMaterial(T,i,style,kind,attilan){
 const color=kind==='skin'?style[1]:kind==='shirt'?style[3]:kind==='pants'?style[4]:style[5],m=new T.MeshStandardMaterial({color,roughness:kind==='skin'?.67:kind==='boots'?.71:.84,metalness:0});
 m.name=kind==='skin'?'Individual anatomical hands and exposed skin':kind==='shirt'?'Separate tailored '+(attilan?'ceremonial':'period')+' shirt':kind==='pants'?'Separate full tailored trousers':'Separate fitted shoes';
 m.onBeforeCompile=s=>{
  const c=fitDetailCoordinates249(s,'genericMale253');const trim=rgb(T,style[8]),dark=rgb(T,style[9]);
  if(kind==='shirt'){
   const ls=['#include <color_fragment>',`vec3 p253=${c};float x253=abs(p253.x),y253=p253.y,z253=p253.z,front253=smoothstep(.025,.10,z253);`,
    'float fold253=sin(y253*44.+x253*26.+z253*24.)*exp(-pow((y253-1.03)/.15,2.));diffuseColor.rgb*=1.+.037*fold253;',
    `float collar253=(1.-smoothstep(.005,.010,abs(y253-(1.438-.22*x253))))*front253*smoothstep(.022,.040,x253)*(1.-smoothstep(.108,.142,x253));diffuseColor.rgb=mix(diffuseColor.rgb,${trim},collar253*.65);`,
    `float placket253=(1.-smoothstep(.003,.005,x253))*front253*smoothstep(1.0,1.04,y253)*(1.-smoothstep(1.36,1.42,y253));diffuseColor.rgb=mix(diffuseColor.rgb,${dark},placket253*.52);`];
   if(attilan)ls.push(`float band253=(1.-smoothstep(.009,.015,abs(y253-(1.26+.29*x253))))*smoothstep(.047,.083,x253)*(1.-smoothstep(.18,.23,x253));diffuseColor.rgb=mix(diffuseColor.rgb,${trim},band253*.65);`);
   if(i===1||i===3)ls.push(`float seam253=(1.-smoothstep(.002,.005,abs(x253-(.040+.20*max(0.,y253-1.21)))))*front253*smoothstep(1.02,1.07,y253)*(1.-smoothstep(1.35,1.40,y253));diffuseColor.rgb=mix(diffuseColor.rgb,${dark},seam253*.43);`);
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',ls.join('\n'));
  }else if(kind==='pants'){
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nvec3 p253=${c};float crease253=exp(-pow((abs(p253.x)-.110)/.005,2.))*smoothstep(.20,.33,p253.y)*(1.-smoothstep(.63,.78,p253.y))*smoothstep(.024,.10,p253.z);float cuff253=(1.-smoothstep(.005,.010,abs(p253.y-.107)));diffuseColor.rgb*=1.-crease253*.18-cuff253*.15;`);
  }else if(kind==='boots'){
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>\nvec3 p253=${c};float sole253=1.-smoothstep(.020,.045,p253.y);float toe253=smoothstep(.08,.15,p253.z)*(1.-smoothstep(.07,.11,p253.y));diffuseColor.rgb*=1.-sole253*.49+toe253*.08;`);
  }
  detailHumanSurface249(s,c,kind==='skin'?'face':'cloth');
 };
 // Material palette is stable per generic role and ceremony context; source
 // County overalls/vest material programs are never used here.
 m.customProgramCacheKey=()=>`generic-male253-${i}-${kind}-${attilan}-${color}-${style[8]}-${style[9]}`;return m;
}
export function createGenericMale253(T,i,style,attilan=false){
 const role=MAP[i];if(role===undefined)return null;let c=cache.get(T);if(!c)cache.set(T,c=new Map());if(!c.has(role)){
  // The utility owns decoding and skin weight normalization. Keep its
  // verified geometry and union surface, discard unused County-specific
  // materials before rendering a generic role.
  const raw=createCountyBody251(T,role,style);for(const p of raw.pieces)p.material.dispose();c.set(role,{body:raw.body,pieces:raw.pieces.map(({kind,geometry})=>({kind,geometry}))});
 }
 const a=c.get(role),pieces=a.pieces.map(({kind,geometry:g})=>({g,mat:genericMaterial(T,i,style,kind,attilan),kind}));return {body:a.body,proxy:a.body,pieces,sourceRole:role};
}
