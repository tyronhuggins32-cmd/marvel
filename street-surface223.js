// A single, world-mapped period road kit for the original town and streamed
// county. These are only render surfaces: no colliders or traffic routes.
export const STREET_LEVEL223=.065;
export const STREET_COLOR223=Object.freeze({road:0xffffff,concrete:0xffffff,curb:0xffffff,paint:0xffffff,edge:0xffffff,joint:0x8c8980,drain:0x50585a});
const palettes={road:[88,92,94],concrete:[175,171,157],curb:[192,187,169],paint:[220,185,99],edge:[211,207,187]};
const wrap=(x,n)=>((x%n)+n)%n;
const hash=(x,y,seed)=>{let a=Math.imul(x+125,374761393)^Math.imul(y+511,668265263)^seed;a=Math.imul(a^(a>>>13),1274126177);return ((a^(a>>>16))>>>0)/4294967295;};
const mix=(a,b,t)=>a+(b-a)*t;
function field(u,v,n,seed){const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),tx=x-i,tz=y-j;
 const f=t=>t*t*(3-2*t),a=hash(wrap(i,n),wrap(j,n),seed),b=hash(wrap(i+1,n),wrap(j,n),seed),c=hash(wrap(i,n),wrap(j+1,n),seed),d=hash(wrap(i+1,n),wrap(j+1,n),seed);
 return mix(mix(a,b,f(tx)),mix(c,d,f(tx)),f(tz))-.5;
}
export function streetTexture223(T,key){
 const size=256,base=palettes[key]||palettes.road,rgba=new Uint8Array(size*size*4),seed=key.length*1807;
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=i/size,v=j/size,fine=hash(i,j,seed)-.5;
  let delta=key==='road'?field(u,v,5,seed)*12+field(u,v,17,seed+8)*10+fine*28:field(u,v,7,seed)*9+field(u,v,24,seed+17)*8+fine*17;
  if(key==='paint'||key==='edge'){delta=field(u,v,10,seed)*14+fine*14;if(hash(i,j,seed+90)>.972)delta-=26;}
  const k=(j*size+i)*4;for(let n=0;n<3;n++)rgba[k+n]=Math.max(0,Math.min(255,Math.round(base[n]+delta)));rgba[k+3]=255;
 }
 const map=new T.DataTexture(rgba,size,size);map.name='County 223 '+key+' seamless finish';map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;return map;
}
const registry=new WeakMap();
export function streetMaterial223(T,key){
 let cache=registry.get(T);if(!cache){cache=new Map();registry.set(T,cache);}
 if(cache.has(key))return cache.get(key);
 const scale=key==='road'?5.5:key==='paint'||key==='edge'?2:3.0;
 const map=palettes[key]?streetTexture223(T,key):null;
 const m=new T.MeshStandardMaterial({color:map?0xffffff:STREET_COLOR223[key],map,roughness:.97,metalness:0});
 m.name='County period street · '+key;
 if(map){
  // Both ordinary meshes and streamed box instances sample identical world
  // coordinates, so seams neither stretch nor repeat from local box origins.
  m.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   #ifdef USE_MAP
    vec4 streetPoint223=vec4(position,1.0);
    #ifdef USE_INSTANCING
     streetPoint223=instanceMatrix*streetPoint223;
    #endif
    vMapUv=(modelMatrix*streetPoint223).xz/${scale.toFixed(2)};
   #endif
  `);};
  m.customProgramCacheKey=()=> 'street-world223-'+key;
 }
 cache.set(key,m);return m;
}
const near=(a,b)=>Math.abs(a-b)<.0001;
const range=(r,axis)=>axis==='x'?[r.x-r.w*.5,r.x+r.w*.5]:[r.z-r.d*.5,r.z+r.d*.5];
const crossAxis=axis=>axis==='x'?'z':'x';
const perpendicular=(r,a)=>r[a==='x'?'d':'w'];
const inside=(r,x,z,margin=0)=>Math.abs(r.x-x)<r.w/2+margin&&Math.abs(r.z-z)<r.d/2+margin;
export function streetAxis223(r){return r.axis||(r.w>r.d?'x':'z');}
// Rectangle list remains in the original game coordinates. This explicit
// reference is also shared by the streaming finish generator near the seam.
// Shared authored road atlas. The former inner 3×3-cell cutout left
// eight open road ends on the grass; a town collector now closes that gap.
// x/z are world-space game metres, not new map or gameplay coordinates.
export const CORE_ROADS223=Object.freeze([
 {x:0,z:23,w:10,d:82},{x:0,z:-57,w:8,d:18},{x:0,z:70,w:8,d:12},
 {x:0,z:-18,w:76,d:7},{x:0,z:15,w:76,d:6},
 {x:-23,z:-1.5,w:6,d:33},{x:23,z:-1.5,w:6,d:33},
 {x:-38,z:-16.5,w:5,d:63},{x:38,z:-16.5,w:5,d:63},
 {x:49,z:-18,w:42,d:7},{x:-49,z:-18,w:42,d:7},{x:50,z:15,w:44,d:6},{x:-50,z:15,w:44,d:6},
 {x:47,z:3.5,w:6,d:103},{x:-47,z:3.5,w:6,d:103},
 {x:0,z:-48,w:140,d:6},{x:0,z:55,w:140,d:6},
 // East/west collector joins all four incoming ±44 roads to the core
 // through streets. North/south feeders meet the existing cross-town avenues.
 {x:-70,z:3.5,w:6,d:103,kind:'collector'},{x:70,z:3.5,w:6,d:103,kind:'collector'},
 {x:-44,z:-57,w:6,d:18,kind:'feeder'},{x:44,z:-57,w:6,d:18,kind:'feeder'},
 {x:-44,z:60.5,w:6,d:11,kind:'feeder'},{x:44,z:60.5,w:6,d:11,kind:'feeder'}
]);
export const COUNTY_RING264=151.5;
const RING_WIDTH264=4.5;
const axisRect264=(axis,c,a,b,width,extra={})=>axis==='x'?{x:(a+b)/2,z:c,w:b-a,d:width,axis,...extra}:{x:c,z:(a+b)/2,w:width,d:b-a,axis,...extra};
function chunkRoadSpan264(n){const c=n*44;return [Math.max(-COUNTY_RING264,c-22),Math.min(COUNTY_RING264,c+22)]}
export function countyStreetRects223(ix,iz){
 const x=44*ix,z=44*iz,[xa,xb]=chunkRoadSpan264(ix),[za,zb]=chunkRoadSpan264(iz);
 let ha=xa,hb=xb,va=za,vb=zb;
 // Real piece boundaries meet the actual connecting centre line. The deck
 // at intersections is covered by the perpendicular road, never bare grass.
 if(iz===0&&Math.abs(ix)===2){if(ix>0)ha=72;else hb=-72;}
 if(Math.abs(iz)===1&&Math.abs(ix)===2){if(ix>0)ha=70;else hb=-70;}
 if(ix===0&&iz===2)va=76;
 const primary=[axisRect264('x',z===0?15:z,ha,hb,z===0?6:7.4),axisRect264('z',x,va,vb,x===0?8:7.4)];
 // The former outer road stubs ended at invisible fences. They now turn
 // into one narrow county scenic loop, batched with their owning chunk.
 if(Math.abs(ix)===3)primary.push(axisRect264('z',Math.sign(ix)*COUNTY_RING264,za,zb,RING_WIDTH264,{kind:'perimeter',outerSide:Math.sign(ix)}));
 if(Math.abs(iz)===3)primary.push(axisRect264('x',Math.sign(iz)*COUNTY_RING264,xa,xb,RING_WIDTH264,{kind:'perimeter',outerSide:Math.sign(iz)}));
 return primary;
}
export const OUTER_ROADS223=Object.freeze(Array.from({length:49},(_,i)=>[Math.floor(i/7)-3,i%7-3]).filter(([ix,iz])=>Math.abs(ix)>1||Math.abs(iz)>1).flatMap(([ix,iz])=>countyStreetRects223(ix,iz)));
const intersects=(a,b,eps=.025)=>Math.abs(a.x-b.x)<(a.w+b.w)/2-eps&&Math.abs(a.z-b.z)<(a.d+b.d)/2-eps;
function mergeCollinear(roads){
 const sorted=roads.map(r=>({...r,axis:streetAxis223(r)}));
 const out=[];
 for(const r of sorted){const a=r.axis,k=crossAxis(a),span=range(r,a);let q=out.find(o=>o.axis===a&&near(o[k],r[k])&&near(perpendicular(o,a),perpendicular(r,a))&&range(o,a)[0]<=span[1]+.05&&range(o,a)[1]>=span[0]-.05);if(!q){out.push(r);continue;}
  const [lo,hi]=range(q,a),l=Math.min(lo,span[0]),h=Math.max(hi,span[1]);q[a]=(l+h)/2;q[a==='x'?'w':'d']=h-l;
 }
 // Merge transitive results from arbitrary ordering.
 if(out.length<sorted.length){let again=out.some((r,i)=>out.slice(i+1).some(q=>r.axis===q.axis&&near(r[crossAxis(r.axis)],q[crossAxis(r.axis)])&&near(perpendicular(r,r.axis),perpendicular(q,r.axis))&&range(r,r.axis)[0]<=range(q,r.axis)[1]+.05&&range(r,r.axis)[1]>=range(q,r.axis)[0]-.05));if(again)return mergeCollinear(out);}
 return out;
}
function makeRect(axis,t,k,length,width){return axis==='x'?{x:t,z:k,w:length,d:width}:{x:k,z:t,w:width,d:length};}
const rend=(r,surface,y,h)=>({...r,type:'box',y,h,color:STREET_COLOR223[surface],surface:'street-'+surface,rotation:0});
function trimSegments(lo,hi,subtract){
 let result=[[lo,hi]];
 for(const [a,b] of subtract){result=result.flatMap(([l,h])=>b<=l||a>=h?[[l,h]]:[[l,Math.min(h,a)],[Math.max(l,b),h]].filter(([x,y])=>y-x>.09));}
 return result;
}
export function planStreetDetails223(roads,neighbors=roads,{core=false,obstacles=[]}={}){
 const pieces=[],merged=mergeCollinear(roads),neighborMerged=mergeCollinear(neighbors);
 for(const r of merged){
  const a=r.axis,k=crossAxis(a),[lo,hi]=range(r,a),width=perpendicular(r,a),center=r[k];
  // Exact clipping at other road surfaces and occupied solids; no sidewalk
  // slabs above intersections or across access lanes.
  const blocked=(pos,span)=>neighborMerged.filter(n=>n.axis!==a||!near(n[k],center)).flatMap(n=>{const [wl,wh]=range(n,k);return pos+span/2>wl-.06&&pos-span/2<wh+.06?[range(n,a).map((v,i)=>v+(i?.10:-.10))]:[]});
  for(const side of [-1,1]){
   const offset=center+side*(width*.5-.18);
   const edgeSpan=trimSegments(lo+.04,hi-.04,blocked(offset,.065));
   for(const [l,h] of edgeSpan)if(h-l>1.0)pieces.push(rend(makeRect(a,(l+h)/2,offset,h-l,.055),'edge',STREET_LEVEL223+.006,.006));
   if(r.kind==='perimeter'&&side===r.outerSide)continue;
   const sidewalkW=core&&a==='z'&&near(center,0)&&width>9?2.05:1.15,curbPos=center+side*(width*.5+.075),pathPos=center+side*(width*.5+.17+sidewalkW*.5);
   let cut=blocked(pathPos,sidewalkW+.25);
   for(const ob of obstacles){if(ob.h<.6)continue;const q=makeRect(a,(lo+hi)/2,pathPos,hi-lo,sidewalkW+.25);if(intersects(q,ob,.05))cut.push(range(ob,a).map((v,i)=>v+(i?.2:-.2)));}
   for(const [l,h] of trimSegments(lo+.04,hi-.04,cut)){
    if(h-l<.55)continue;
    pieces.push(rend(makeRect(a,(l+h)/2,pathPos,h-l,sidewalkW),'concrete',.075,.08));
    pieces.push(rend(makeRect(a,(l+h)/2,curbPos,h-l,.15),'curb',.090,.10));
    // Joint lines are regular concrete segments, with a dark bevel hint.
    for(let t=Math.ceil((l+.18)/2.5)*2.5;t<h-.18;t+=2.5){
      pieces.push(rend(makeRect(a,t,pathPos,.018,sidewalkW*.98),'joint',.117,.005));
      pieces.push(rend(makeRect(a,t,curbPos,.022,.15),'joint',.142,.005));
    }
    for(let t=Math.ceil((l+1.2)/22)*22;t<h-1.2;t+=22){
      pieces.push(rend(makeRect(a,t,center+side*(width*.5-.34),.58,.22),'drain',.075,.009));
      for(let j=-2;j<=2;j++)pieces.push(rend(makeRect(a,t+j*.10,center+side*(width*.5-.34),.025,.18),'joint',.082,.004));
    }
   }
  }
  // Dash phase is global and constant along adjoining chunks; avoid the
  // intersection square and the immediate approach to a lane crossing.
  for(let t=Math.ceil(lo/5)*5;t+1.10<=hi;t+=5){if(t-1.1<lo)continue;
   const stripe=makeRect(a,t,center,2.20,.10);
   if(neighborMerged.some(n=>n.axis!==a&&intersects(stripe,{...n,w:n.w+.8,d:n.d+.8},0)))continue;
   if(width>=5)pieces.push(rend(stripe,'paint',STREET_LEVEL223+.008,.008));
  }
 }
 return pieces;
}
export function appendStreetGeometry223(T,root,pieces){
 // One batch per finish, never thousands of dedicated draw calls. Every
 // piece is public scenery and excluded from residence ownership.
 const map=new Map(),dummy=new T.Object3D(),g=new T.BoxGeometry(1,1,1);
 for(const p of pieces){const key=p.surface.slice(7);if(!map.has(key))map.set(key,[]);map.get(key).push(p);}
 for(const [key,list] of map){const mesh=new T.InstancedMesh(g,streetMaterial223(T,key),list.length);mesh.name='County street '+key+' detail';mesh.userData.publicInfrastructure=true;mesh.castShadow=false;mesh.receiveShadow=true;
  list.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.scale.set(p.w,p.h,p.d);dummy.rotation.set(0,0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)});mesh.computeBoundingSphere();root.add(mesh);
 }
 return [...map.keys()];
}
