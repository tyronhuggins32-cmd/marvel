// Shared render-only NPC fidelity layer. The original source meshes, joint
// weights, collision capsules and character identities are preserved. Fit
// corrections operate in the bind pose; clothing relief is not a physics or
// attack system. All shared geometry/material instances are cached.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
export function garmentRelief267(x,y,z,kind,arm=0){
 // Soft broad folds toward the waist/elbow/knee, and a fine raised welt.
 // Outward-only (max 7mm), so a layered garment never sinks into skin.
 const phase=x*35+z*21;
 if(kind==='shirt'){
  const waist=bell(y,1.018,.121)*(1-arm),chest=bell(y,1.24,.10)*(1-arm);
  const sleeve=bell(y,1.18,.12)*arm;
  return clamp(.0042*waist*(.5+.5*Math.sin(y*63+phase))**2+.0026*chest*(.5+.5*Math.sin(phase+y*26))**2+.0031*sleeve*(.5+.5*Math.sin(y*92+phase))**2,0,.007);
 }
 if(kind==='pants'){
  const knee=bell(y,.45,.095),hem=bell(y,.155,.072),hip=bell(y,.80,.10);
  return clamp(.0046*knee*(.5+.5*Math.sin(y*72+phase))**2+.004*hem*(.5+.5*Math.sin(y*91+z*24))**2+.0021*hip*(.5+.5*Math.sin(y*49+phase))**2,0,.007);
 }
 return 0;
}
const geometries=new WeakMap();
function armWeight(g,i){const a=g.attributes.skinIndex,w=g.attributes.skinWeight;if(!a||!w)return 0;let sum=0;for(let n=0;n<4;n++){const id=a.array[i*4+n];if(id>=2&&id<=5)sum+=w.array[i*4+n];}return clamp(sum);}
export function refineNpcGeometry267(T,source,{kind='body',shoulder=.20,fit=.0}={}){
 if(!source?.attributes?.position||!source.attributes.skinIndex)return source;
 let map=geometries.get(source);if(!map)geometries.set(source,map=new Map());
 const key=kind+':'+shoulder.toFixed(4)+':'+fit.toFixed(4);if(map.has(key))return map.get(key);
 const out=source.clone(),p=out.attributes.position,n=source.attributes.normal;
 const index=source.index?.array,boundary=new Set();
 // Detect open garment edges so fit stays continuous at exposed wrists,
 // neckline, waist and shoe collars. Every source triangle is retained.
 if(index&&(kind==='shirt'||kind==='pants')){
  const edges=new Map();for(let k=0;k<index.length;k+=3)for(let j=0;j<3;j++){const a=index[k+j],b=index[k+(j+1)%3],lo=Math.min(a,b),hi=Math.max(a,b),k2=lo*p.count+hi;edges.set(k2,(edges.get(k2)||0)+1);}
  for(const [k,c] of edges)if(c===1){boundary.add(Math.floor(k/p.count));boundary.add(k%p.count);}
 }
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),w=armWeight(source,i);
  // Matched rig shoulder shift (fit metres) and continuous transition into
  // the chest; arms retain their original length and rest skin weights.
  const side=x<0?-1:1,torso=bell(y,1.35,.17)*(1-w),edge=smooth(.035,shoulder,Math.abs(x));
  x-=side*fit*(w+torso*edge);
  y-=npcShoulderDrop267(fit)*w+fit*.78*torso*edge*bell(y,1.405,.11);
  if(kind==='shoe'){const toe=smooth(.092,.205,z);z-=.016*toe;}
  if(n&&!boundary.has(i)&&(kind==='shirt'||kind==='pants')){
   const h=garmentRelief267(x,y,z,kind,w);
   x+=n.getX(i)*h;y+=n.getY(i)*h;z+=n.getZ(i)*h;
  }
  p.setXYZ(i,x,y,z);
 }
 p.needsUpdate=true;out.computeVertexNormals();out.computeBoundingBox();out.computeBoundingSphere();out.userData={...source.userData,npcFidelity267:{kind,shoulder,fit}};
 map.set(key,out);return out;
}
export const npcShoulderFit267=(shoulder,isFemale=false)=>clamp((shoulder-(isFemale?.181:.183))*.67,0,isFemale?.011:.038);
export const npcShoulderDrop267=fit=>fit*.48;
const fitMat=new WeakMap();
const shader267=`
float ffB267(float x,float c,float w){float t=(x-c)/w;return exp(-t*t);}
float ffAA267(float x){return 1.-smoothstep(.3,2.4,fwidth(x));}
float ffNoise267(vec3 p){return sin(dot(p,vec3(23.7,18.3,31.9))+sin(dot(p,vec3(15.3,29.7,9.1))))*.6+cos(dot(p,vec3(39.4,49.6,13.2)))*.4;}
float ffTwill267(vec3 p){float u=(p.x+p.z*.36)*850.,v=(p.y-p.z*.23)*910.;return sin(u+v*.28)*sin(v)*ffAA267(u)*ffAA267(v);}
vec3 ffNorm267(vec3 N,vec3 P,float h){
 vec3 X=dFdx(P),Y=dFdy(P),r1=cross(Y,N),r2=cross(N,X);
 float d=dot(X,r1);if(abs(d)<1e-8)return N;
 return normalize(abs(d)*N-sign(d)*(dFdx(h)*r1+dFdy(h)*r2));
}
`;
export function applyNpcMaterial267(mat,kind='cloth'){
 if(!mat||!mat.isMeshStandardMaterial&&!mat.isMeshPhysicalMaterial||mat.transparent||mat.side===1&&!mat.color)return mat;
 if(fitMat.has(mat))return mat;
 fitMat.set(mat,kind);
 const prev=mat.onBeforeCompile?.bind(mat),prevKey=mat.customProgramCacheKey?.bind(mat);
 const oldKey=prevKey?.()||mat.type;
 mat.onBeforeCompile=s=>{
  prev?.(s);
  const v='ffRest267';
  s.vertexShader='varying vec3 '+v+';\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+v+'=position;');
  let color='',height='0.',rough='';
  if(kind==='hair'){
   color=`float a267=atan(ffRest267.x,ffRest267.z+.014);float f267=a267*44.+ffRest267.y*126.+3.1*sin(a267*2.+ffRest267.y*17.);float strand267=sin(f267*4.7+.55*sin(f267*.7))*ffAA267(f267*4.7);float locks267=sin(f267)*ffAA267(f267);diffuseColor.rgb*=.96+.12*locks267+.10*strand267;`;
   height='(strand267*.00006+locks267*.00022)';rough='roughnessFactor=clamp(.68+locks267*.10-strand267*.075,.47,.85);';
  }else if(kind==='skin'){
   color=`float broad267=ffNoise267(ffRest267);float pore267=ffTwill267(ffRest267);float warm267=ffB267(ffRest267.y,-.030,.047)*ffB267(abs(ffRest267.x),.064,.035);diffuseColor.rgb*=1.+.025*broad267+.024*pore267;diffuseColor.rgb*=mix(vec3(1.),vec3(1.025,.955,.94),warm267*.38);`;
   height='pore267*.000027';rough='roughnessFactor=clamp(roughnessFactor-.08+.044*broad267,.43,.78);';
  }else if(kind==='shoe'){
   color=`float grain267=ffTwill267(ffRest267);float wear267=ffNoise267(ffRest267*1.7);diffuseColor.rgb*=1.+.041*grain267+.055*wear267;`;
   height='grain267*.000045';rough='roughnessFactor=clamp(.62+.12*wear267,.48,.81);';
  }else if(kind==='cloth'){
   color=`float weave267=ffTwill267(ffRest267);float dye267=ffNoise267(ffRest267);float fold267=sin(ffRest267.y*57.+ffRest267.x*35.+ffRest267.z*19.);float patch267=ffB267(ffRest267.y,1.05,.18)+ffB267(ffRest267.y,.43,.12);diffuseColor.rgb*=1.+.065*weave267+.060*dye267+.04*fold267*patch267;`;
   height='weave267*.00010+fold267*patch267*.00032';rough='roughnessFactor=clamp(.84+.09*dye267+.04*weave267,.67,.98);';
  }else { // keratin, leather, creature scales and environmental costume detail
   color=`float grain267=ffTwill267(ffRest267);float tone267=ffNoise267(ffRest267);diffuseColor.rgb*=1.+.042*grain267+.035*tone267;`;height='grain267*.00008';rough='roughnessFactor=clamp(roughnessFactor+.035*tone267,.45,.98);';
  }
  // Detail uses rest-space coordinates, antialiased above the pixel scale.
  // It is layered after the existing palette and shading program.
  s.fragmentShader='varying vec3 '+v+';\n'+shader267+s.fragmentShader
   .replace('#include <roughnessmap_fragment>',color+'\n#include <roughnessmap_fragment>\n'+rough)
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=ffNorm267(normal,-vViewPosition,'+height+');');
 };
 mat.customProgramCacheKey=()=>oldKey+':npc-fidelity267:'+kind;mat.needsUpdate=true;
 return mat;
}
// Named custom cast use their existing individual mesh geometry; only the
// material layer is applied. Accessory metals, eyes and emissive parts keep
// their original finish. Explicit mesh/material labels take precedence.
export function surfaceKind267(mesh){
 const m=mesh.material;if(Array.isArray(m)||!m||m.transparent||m.isMeshBasicMaterial||m.isShaderMaterial)return null;
 const name=(mesh.name+' '+m.name).toLowerCase();
 if(/eye|iris|lens|spectacle|earring|metal|gold|jewel|emissi|glow/.test(name))return null;
 if(/hair|groom|afro|bun|mane|fur/.test(name))return 'hair';
 if(/portrait|face|skin|anatomical hands|exposed skin|neck|ear /.test(name))return 'skin';
 if(/shoe|boot|sole/.test(name))return 'shoe';
 if(/shirt|cloth|garment|trouser|wardrobe|suit|cape|uniform|sash|tunic|collar|sleeve|jacket|pants|woven|blouse|costume|skinned/.test(name))return 'cloth';
 return null;
}
export function refineNpcSurfaces267(root,defaultKind=null){
 let count=0;root?.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.material||o.material.transparent||o.material.isMeshBasicMaterial||o.material.isShaderMaterial)return;
  let kind=surfaceKind267(o);if(!kind&&!/(eye|iris|lens|metal|gold|glow|jewel|emissi|spectacle|earring)/i.test(o.name+' '+o.material.name))kind=defaultKind;
  if(kind){applyNpcMaterial267(o.material,kind);count++;}
 });if(root)root.userData.npcFidelity267={renderSurfaces:count};return count;
}
