// County female role 5: existing licensed CC0 human anatomy, refitted to the
// unchanged County 12-bone bind pose. Separate woven period costume shells.
// No face, controller, animation state, movement, AI or collision changes.
import {createJulieBody249,julieWardrobe249,JULIE_RIG249} from './julie-anatomy249.js?v=249';
import {detailHumanSurface249,fitDetailCoordinates249} from './human-surface249.js?v=249';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2)),smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
const R=Object.freeze({shoulder:.189,hip:.182*.57,upper:.266,shoulderY:1.36,spread:.49,hipY:.82,knee:.39,calf:.38,legSpread:.07});
const cache=new WeakMap();
function retarget(T,g){
 const p=g.attributes.position,j=g.attributes.skinIndex,w=g.attributes.skinWeight,orig=p.array.slice(),n=new T.Vector3(),d=new T.Vector3();
 function point(q,i){
  const v=q.clone();
  if(i===0||i===1){v.x*=1+.016*bell(v.y,1.32,.17)+.019*bell(v.y,.84,.18);return v;}
  if([2,3,4,5,12,13].includes(i)){
   const side=[2,3,12].includes(i)?-1:1,dir=new T.Vector3(side*Math.sin(R.spread),-Math.cos(R.spread),0);
   const a=new T.Vector3(side*JULIE_RIG249.shoulder,R.shoulderY,0),dst=new T.Vector3(side*R.shoulder,R.shoulderY,0);
   if(i===2||i===4){const al=q.clone().sub(a).dot(dir);v.addScaledVector(dir,al*(R.upper/JULIE_RIG249.upper-1));v.add(dst.sub(a));}
   else{v.add(dst.sub(a));v.addScaledVector(dir,R.upper-JULIE_RIG249.upper);}
   return v;
  }
  const side=i>=6&&i<=8?-1:1;v.x+=side*(R.hip-JULIE_RIG249.hip);return v;
 }
 for(let i=0;i<p.count;i++){
  n.fromArray(orig,i*3);d.set(0,0,0);let sum=0;const map=new Map();
  for(let k=0;k<4;k++){
   const id=j.array[i*4+k],wt=w.array[i*4+k];if(wt<=0)continue;
   d.addScaledVector(point(n,id),wt);sum+=wt;
   const mapped=id===12?3:id===13?5:id;map.set(mapped,(map.get(mapped)||0)+wt);
  }
  if(sum>0)d.multiplyScalar(1/sum);else d.copy(n);
  const pairs=[...map].sort((a,b)=>b[1]-a[1]);while(pairs.length<4)pairs.push([0,0]);
  const total=pairs.reduce((s,x)=>s+x[1],0)||1;p.setXYZ(i,d.x,d.y,d.z);j.setXYZW(i,...pairs.map(x=>x[0]));w.setXYZW(i,...pairs.map(x=>x[1]/total));
 }
 p.needsUpdate=j.needsUpdate=w.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
function compact(T,g,idx,mask,kind){
 const map=new Map(),ids=[],ii=new Uint16Array(idx.length);
 for(let i=0;i<idx.length;i++){const n=idx[i];if(!map.has(n)){map.set(n,ids.length);ids.push(n);}ii[i]=map.get(n);}
 const out=new T.BufferGeometry();
 for(const name of ['position','skinIndex','skinWeight','normal']){
  const a=g.attributes[name],arr=new a.array.constructor(ids.length*a.itemSize);for(let i=0;i<ids.length;i++)arr.set(a.array.subarray(ids[i]*a.itemSize,(ids[i]+1)*a.itemSize),i*a.itemSize);out.setAttribute(name,new T.BufferAttribute(arr,a.itemSize,a.normalized));
 }
 out.setAttribute('countyFemaleMask252',new T.Float32BufferAttribute(ids.map(i=>mask[i]),1));const arm=g.attributes.julieArmWeight;out.setAttribute('countyFemaleArm252',new T.Float32BufferAttribute(ids.map(i=>arm?.getX(i)||0),1));out.setIndex(new T.BufferAttribute(ii,1));out.computeBoundingBox();out.computeBoundingSphere();out.userData.kind=kind;out.userData.sourceVertex=ids;return out;
}
function masks(x,y,z,arm){
 const a=smooth(.14,.72,arm),ax=Math.abs(x),ay=(y-R.shoulderY)*Math.cos(R.spread)-(ax-R.shoulder)*Math.sin(R.spread);
 const collar=1.459+.021*smooth(.05,.15,ax),front=smooth(.033,.098,z);
 const neckline=front*(1-smooth(.029,.045,ax))*smooth(1.407,1.445,y);
 const blouse=mix(smooth(.900,.914,y)*(1-smooth(collar-.010,collar+.012,y))*(1-.80*neckline),smooth(-.335,-.308,ay),a);
 const trousers=(1-a)*(1-smooth(.952,.972,y))*smooth(.062,.085,y);
 const shoes=(1-a)*(1-smooth(.112,.146,y));
 // Exposed skin is expressly restricted to the collar and forearms/hands.
 // Overlap the cut edges beneath the larger fabric shell; never expose a
 // covered anatomical area if two clothing masks intersect.
 const skin=Math.max(a*(1-smooth(-.317,-.292,ay)),(1-a)*Math.max(smooth(collar-.022,collar+.001,y),neckline*.97));
 return {skin,blouse,trousers,shoes};
}
function ease(kind,x,y,z,arm){
 if(kind==='blouse'){
  const a=smooth(.14,.72,arm),drape=(.0032*Math.sin(y*42+x*27+z*25)*bell(y,1.03,.18)+.004*bell(y,.943,.055))*(1-a),sleeve=.002*Math.sin(y*86+Math.abs(x)*43+z*33)*a;
  return .0105+.005*bell(y,1.03,.18)*(1-a)+.003*bell(y,1.24,.11)*(1-a)+drape+sleeve;
 }
 if(kind==='trousers'){
  const drape=.0029*Math.sin(y*46+x*36+z*20)*bell(y,.42,.30)+.0016*Math.sin(y*79-z*36)*bell(y,.16,.09);
  // Soft full-cut period trousers rather than a skin-tight leg surface.
  return .0125+.006*bell(y,.48,.26)+.0064*bell(y,.15,.085)+drape;
 }
 return 0;
}
function fittedPoint(x,y,z,nx,ny,nz,arm,kind,mask){
 const e=.0016+ease(kind,x,y,z,arm)*smooth(0,.63,mask);
 let X=x+nx*e,Y=y+ny*e,Z=z+nz*e;
 if(kind==='blouse'){
  // The loose patterned blouse bridges the bust and waist, rather than
  // hugging individual anatomical depressions of the skin beneath it.
  const fit=(1-smooth(.14,.72,arm))*smooth(.055,.105,z)*smooth(1.05,1.14,y)*(1-smooth(1.29,1.36,y))*(1-smooth(.10,.17,Math.abs(x)));
  const drape=.151+.019*bell(y,1.215,.10)-.038*(Math.abs(x)/.18)**2;
  Z=mix(Z,Math.max(Z,drape),fit*.90);
 }else if(kind==='trousers'){
  // Fabric flares slightly over footwear then overlaps the shoe throat.
  const hem=bell(y,.11,.048)*smooth(.03,.10,Math.abs(x));Y-=.004*hem*mask;
 }
 return [X,Y,Z];
}
function select(T,source,mask,kind){
 const keep=[],idx=source.index.array,adjacent=new Set();
 for(let k=0;k<idx.length;k+=3)if(Math.max(mask[idx[k]],mask[idx[k+1]],mask[idx[k+2]])>.015)for(let j=0;j<3;j++)adjacent.add(idx[k+j]);
 // Keep one extra geometric ring below each analytically trimmed sleeve,
 // waist or ankle boundary; this avoids little missing triangle teeth at
 // the seam when the weighted cloth changes direction.
 for(let k=0;k<idx.length;k+=3)if(adjacent.has(idx[k])||adjacent.has(idx[k+1])||adjacent.has(idx[k+2]))keep.push(idx[k],idx[k+1],idx[k+2]);
 return compact(T,source,keep,mask,kind);
}
function fittedShoeThroat252(T,shoe){
 const p=Array.from(shoe.attributes.position.array),j=Array.from(shoe.attributes.skinIndex.array),w=Array.from(shoe.attributes.skinWeight.array),mask=Array.from(shoe.attributes.julieGarmentMask.array),idx=Array.from(shoe.index.array),N=24;
 // The sculpted existing shoe receives its own inset and fitted ankle lining.
 // Five connected cross-sections taper into the trouser cuff; the lower
 // ankle follows the shoe, and the concealed upper edge blends to the calf.
 const rings=[[.061,.065,.065,.018,0],[.085,.071,.063,.011,.02],[.112,.062,.057,.004,.10],[.143,.059,.052,.002,.31],[.171,.054,.048,0,.62]];
 for(const side of [-1,1]){
  const first=p.length/3,ankle=side<0?8:11,knee=side<0?7:10;
  for(const [y,rx,rz,zc,blend] of rings){const x=side*(R.hip+Math.tan(R.legSpread)*(R.hipY-y));for(let k=0;k<N;k++){
   const a=k/N*Math.PI*2;p.push(x+Math.cos(a)*rx,y,zc+Math.sin(a)*rz);mask.push(1);j.push(ankle,knee,0,0);w.push(1-blend,blend,0,0);
  }}
  for(let r=0;r<rings.length-1;r++)for(let k=0;k<N;k++){const a=first+r*N+k,b=first+r*N+(k+1)%N;idx.push(a,a+N,b,b,a+N,b+N);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(j,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(w,4));g.setAttribute('countyFemaleMask252',new T.Float32BufferAttribute(mask,1));g.setAttribute('countyFemaleArm252',new T.Float32BufferAttribute(new Float32Array(p.length/3),1));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();g.userData.kind='shoes';g.userData.shoeThroatRings=rings.length*2;return g;
}
function material(T,style,kind){
 const color=kind==='skin'?style[1]:kind==='blouse'?style[3]:kind==='trousers'?style[4]:style[5];
 const m=new T.MeshStandardMaterial({color,roughness:kind==='skin'?.68:kind==='shoes'?.57:.88,metalness:0});m.name='County role 5 independent '+kind;
 m.onBeforeCompile=s=>{
  const c=fitDetailCoordinates249(s,'countyFemale252');
  s.vertexShader='attribute float countyFemaleMask252; attribute float countyFemaleArm252; varying float countyFit252; varying float countyArm252;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncountyFit252=countyFemaleMask252;countyArm252=countyFemaleArm252;');
  const ls=['#include <color_fragment>','vec3 p252='+c+';float x252=abs(p252.x),y252=p252.y,z252=p252.z;float f252=smoothstep(.027,.094,z252),a252=smoothstep(.14,.72,countyArm252);',
   'float ay252=(y252-1.36)*.88233-(x252-.189)*.47063;float collar252=1.459+.021*smoothstep(.05,.15,x252);',
   kind==='blouse'?'float m252=mix(smoothstep(.900,.914,y252)*(1.-smoothstep(collar252-.010,collar252+.012,y252))*(1.-.80*smoothstep(.033,.098,z252)*(1.-smoothstep(.029,.045,x252))*smoothstep(1.407,1.445,y252)),smoothstep(-.335,-.308,ay252),a252);if(m252<.35)discard;':kind==='trousers'?'if((1.-a252)*(1.-smoothstep(.952,.972,y252))*smoothstep(.062,.085,y252)<.35)discard;':'if(countyFit252<'+(kind==='skin'?'0.19':'0.35')+')discard;'];
  if(kind==='blouse')ls.push(
   'float theta252=atan(p252.x,p252.z+.014);float dots252=1.-smoothstep(.075,.16,length(vec2(fract(p252.x*23.+theta252*.28)-.5,fract(y252*29.+theta252*.33)-.5)));',
   'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.76,.63),dots252*.37);',
   'float cuff252=(1.-smoothstep(.010,.018,abs(ay252+.321)))*smoothstep(.165,.23,x252);float seam252=(1.-smoothstep(.002,.005,x252))*f252*smoothstep(.99,1.04,y252)*(1.-smoothstep(1.39,1.43,y252));',
   'float neckEdge252=(1.-smoothstep(.003,.009,abs(y252-collar252+.011)))*(1.-a252);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.72,.58),cuff252*.82);diffuseColor.rgb*=1.-neckEdge252*.13;diffuseColor.rgb*=1.-seam252*.20;float belt252=(1.-smoothstep(.013,.017,abs(y252-.925)))*(1.-a252);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.045,.031),belt252*.98);',
   'float fold252=exp(-pow((y252-.970)/.083,2.))*sin(theta252*11.+y252*39.);diffuseColor.rgb*=1.+fold252*.045;');
  else if(kind==='trousers')ls.push(
   'float pleat252=exp(-pow((abs(p252.x)-.105)/.0055,2.))*smoothstep(.20,.31,y252)*(1.-smoothstep(.67,.83,y252))*f252;',
   'float side252=exp(-pow((abs(p252.x)-.166)/.0038,2.))*smoothstep(.16,.34,y252);',
   'float fold252=sin(y252*55.+z252*34.)*(exp(-pow((y252-.44)/.10,2.))+.7*exp(-pow((y252-.16)/.075,2.)));',
   'diffuseColor.rgb*=1.-pleat252*.11-side252*.12+fold252*.045;float waist252=(1.-smoothstep(.013,.017,abs(y252-.925)))*(1.-a252);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.065,.045,.031),waist252*.98);');
  else if(kind==='shoes')ls.push('float sole252=1.-smoothstep(.024,.042,y252);float toe252=smoothstep(.07,.13,z252)*(1.-smoothstep(.07,.11,y252));diffuseColor.rgb*=1.-.48*sole252+.11*toe252;');
  s.fragmentShader='varying float countyFit252; varying float countyArm252;\n'+s.fragmentShader.replace('#include <color_fragment>',ls.join('\n'));
  detailHumanSurface249(s,c,kind==='skin'?'face':'cloth');
 };
 m.customProgramCacheKey=()=> 'countyFemale252-'+kind+'-'+color;return m;
}
export function createCountyFemale252(T,style){
 let c=cache.get(T);if(!c)cache.set(T,c=new Map());const key=JSON.stringify(style);if(c.has(key))return c.get(key);
 const raw=retarget(T,createJulieBody249(T)),p=raw.attributes.position,n=raw.attributes.normal,a=raw.attributes.julieArmWeight,N=p.count;
 const masksByKind=Object.fromEntries(['skin','blouse','trousers','shoes'].map(k=>[k,new Float32Array(N)])),proxy=raw.clone(),pr=proxy.attributes.position;
 for(let i=0;i<N;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),arm=a.getX(i),v=masks(x,y,z,arm);
  for(const k in masksByKind)masksByKind[k][i]=v[k];
  const cloth=v.blouse>=v.trousers?'blouse':'trousers',outer=v[cloth];
  if(outer>.02)pr.setXYZ(i,...fittedPoint(x,y,z,n.getX(i),n.getY(i),n.getZ(i),arm,cloth,outer));
 }
 pr.needsUpdate=true;proxy.computeVertexNormals();proxy.computeBoundingBox();proxy.computeBoundingSphere();
 const pieces=[{kind:'skin',geometry:select(T,raw,masksByKind.skin,'skin'),material:material(T,style,'skin')}];
 for(const kind of ['blouse','trousers']){
  const inner=raw.clone(),pos=inner.attributes.position,mask=masksByKind[kind];
  for(let i=0;i<N;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   pos.setXYZ(i,...fittedPoint(x,y,z,n.getX(i),n.getY(i),n.getZ(i),a.getX(i),kind,mask[i]));
  }
  pos.needsUpdate=true;inner.computeVertexNormals();pieces.push({kind,geometry:select(T,inner,mask,kind),material:material(T,style,kind)});inner.dispose();
 }
 const shoeBase=retarget(T,julieWardrobe249(T,raw,4)),shoe=fittedShoeThroat252(T,shoeBase);shoeBase.dispose();
 pieces.push({kind:'shoes',geometry:shoe,material:material(T,style,'shoes')});
 // Proxy only supplies exact outer garment surface to existing raised collar,
 // scarf, buttons and belt artwork. Visible body comes only from 4 pieces.
 const result={body:proxy,pieces,triangles:pieces.reduce((n,p)=>n+p.geometry.index.count/3,0),anatomy:raw,sourceCount:N};c.set(key,result);return result;
}
