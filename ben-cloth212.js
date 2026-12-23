// Separate fitted garment shell derived from the existing rest surface.
// It follows the exact same bone palette as the visible character, so the
// waistband and thigh openings stop looking like detached rigid bands.
export function buildBenCloth212(T,body,rig,material,oldOutfit){
 const source=rig.mesh.geometry,positions=source.attributes.position,normals=source.attributes.normal,ids=source.attributes.skinIndex,weights=source.attributes.skinWeight,idx=source.index.array;
 const bottom=.706,top=1.043,pos=[],normal=[],uv=[],skin=[],wts=[],colors=[];
 const atr=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)];
 const read=i=>({p:new T.Vector3().fromBufferAttribute(positions,i),n:new T.Vector3().fromBufferAttribute(normals,i),w:new Map(atr(ids,i).map((k,j)=>[k,atr(weights,i)[j]]).filter(([,v])=>v>.00001))});
 function join(a,b,t){const w=new Map();for(const [i,k] of a.w)w.set(i,k*(1-t));for(const [i,k] of b.w)w.set(i,(w.get(i)||0)+k*t);return {p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),w};}
 function clip(poly,y,above){const inside=v=>above?v.p.y>=y:v.p.y<=y,out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ia=inside(a),ib=inside(b);if(ia)out.push(a);if(ia!==ib)out.push(join(a,b,(y-a.p.y)/(b.p.y-a.p.y)));}return out;}
 function emit(v){
  const p=v.p,n=v.n,y=p.y,hem=Math.min(1,Math.abs(y-bottom)/.025),fold=.0035*Math.sin(y*85+p.x*21)*Math.sin(p.z*15+p.x*17),shell=.023+fold+.005*(1-hem);
  const out=p.clone().addScaledVector(n,shell);pos.push(out.x,out.y,out.z);normal.push(n.x,n.y,n.z);uv.push(p.x*1.8+.5,p.y*2.7);
  const shade=.66+.34*hem;colors.push(shade,shade,shade);
  const a=[...v.w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=a.reduce((s,z)=>s+z[1],0)||1;
  for(let i=0;i<4;i++){skin.push(a[i]?.[0]||0);wts.push((a[i]?.[1]||0)/sum);}
 }
 for(let k=0;k<idx.length;k+=3){
  const vi=[idx[k],idx[k+1],idx[k+2]];
  if(vi.some(i=>Math.abs(positions.getX(i))>.52)||vi.every(i=>positions.getY(i)<bottom)||vi.every(i=>positions.getY(i)>top))continue;
  const tri=vi.map(read);
  const poly=clip(clip(tri,bottom,true),top,false);for(let i=1;i<poly.length-1;i++){emit(poly[0]);emit(poly[i]);emit(poly[i+1]);}
 }
 const g=new T.BufferGeometry();for(const [key,array,size] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['skinWeight',wts,4],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(array,size));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));g.computeBoundingBox();g.computeBoundingSphere();
 const fabric=material.clone();fabric.vertexColors=true;fabric.name='Ben fitted blue cloth with inset bound hems';
 const m=new T.SkinnedMesh(g,fabric);m.name='Continuous fitted and skinned navy trunks';m.userData.benGarment=true;m.userData.sculptedSurface=true;m.userData.skinnedAsset=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 body.add(m);body.updateWorldMatrix(true,true);m.bind(rig.skeleton,rig.mesh.bindMatrix);m.normalizeSkinWeights();
 for(const item of oldOutfit){if(item.name.includes('Tailored navy trunks')||item.name.includes('tailored leg panel')||item.name.includes('bound cloth leg hem')||item.name.includes('Lower stitched waistband piping'))item.visible=false;}
 return m;
}
