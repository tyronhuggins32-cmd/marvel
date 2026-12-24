// One continuous tailored garment sampled from Ben's own rest surface.
// Waist, fabric and bound openings share the same skinning as the anatomy:
// no rigid belt or separate leg rings can slip away when the hips bend.
export function buildBenCloth212(T,body,rig,material,oldOutfit,beltMaterial,trimMaterial,inspectVertex){
 const source=rig.mesh.geometry,positions=source.attributes.position,normals=source.attributes.normal,ids=source.attributes.skinIndex,weights=source.attributes.skinWeight,idx=source.index.array;
 const bottom=.667,top=1.044,waist=.961;
 const pos=[],normal=[],uv=[],skin=[],wts=[],colors=[],groups=[];
 const atr=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)];
 const read=i=>({p:new T.Vector3().fromBufferAttribute(positions,i),n:new T.Vector3().fromBufferAttribute(normals,i),w:new Map(atr(ids,i).map((k,j)=>[k,atr(weights,i)[j]]).filter(([,v])=>v>.00001))});
 function join(a,b,t){const w=new Map();for(const [i,k] of a.w)w.set(i,k*(1-t));for(const [i,k] of b.w)w.set(i,(w.get(i)||0)+k*t);const result={p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),w};if(inspectVertex){result.source=a.source;result.bary=a.bary.clone().lerp(b.bary,t);}return result;}
 function clip(poly,dist){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=dist(a.p),db=dist(b.p),ia=da>=0,ib=db>=0;if(ia)out.push(a);if(ia!==ib)out.push(join(a,b,da/(da-db)));}return out;}
 // Leg openings sit slightly higher near the inner thigh, with no abrupt
 // ring at the hips. A smooth continuous hem follows the skinned leg.
 const hemY=p=>bottom+.012*Math.max(0,1-Math.abs(p.x)/.25);
 const bandDist=[p=>p.y-hemY(p),p=>p.y-hemY(p)-.015,p=>p.y-(waist-.009),p=>p.y-waist,p=>p.y-top];
 const byMaterial=[[],[],[]];
 function emit(v){
  const p=v.p,n=v.n,y=p.y,hem=Math.max(0,Math.min(1,(y-hemY(p))/.022));
  const band=Math.max(0,Math.min(1,(y-waist)/.012));
  const fold=.008*Math.sin((y-.72)*29+p.x*14)*Math.sin(p.z*17+p.x*13)*(1-band)*hem;
  const drape=.012*Math.sin(Math.PI*Math.max(0,Math.min(1,(y-hemY(p))/(waist-hemY(p)))))*(1-band);
  const binding=.012*Math.exp(-Math.pow((y-hemY(p)-.008)/.009,2));
  // Narrow binding is slightly raised, but the clearance stays close to
  // the stone surface. The same calculation runs at every material edge.
  const shell=.026+fold+drape+binding+.007*band;
  const out=p.clone().addScaledVector(n,shell);if(inspectVertex)inspectVertex(pos.length/3,v);pos.push(out.x,out.y,out.z);normal.push(n.x,n.y,n.z);
  uv.push(.5+Math.atan2(p.x,p.z)/6.28318530718,y*2.7);
  const seam=.89+.11*Math.cos((y-hemY(p))/.045);
  const shade=1-(1-seam)*(1-band);colors.push(shade,shade,shade);
  const a=[...v.w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=a.reduce((s,z)=>s+z[1],0)||1;
  for(let i=0;i<4;i++){skin.push(a[i]?.[0]||0);wts.push((a[i]?.[1]||0)/sum);}
 }
 for(let k=0;k<idx.length;k+=3){
  const vi=[idx[k],idx[k+1],idx[k+2]];
  if(vi.some(i=>Math.abs(positions.getX(i))>.52)||vi.every(i=>positions.getY(i)<bottom)||vi.every(i=>positions.getY(i)>top))continue;
  const tri=vi.map(read);if(inspectVertex)tri.forEach((v,i)=>{v.source=vi;v.bary=new T.Vector3(i===0?1:0,i===1?1:0,i===2?1:0);});
  for(let layer=0;layer<4;layer++){
   const poly=clip(clip(tri,bandDist[layer]),p=>-bandDist[layer+1](p));
   const materialIndex=[2,0,2,1][layer];
   for(let i=1;i<poly.length-1;i++)byMaterial[materialIndex].push(poly[0],poly[i],poly[i+1]);
  }
 }
 for(let i=0;i<byMaterial.length;i++){
  const start=pos.length/3;byMaterial[i].forEach(emit);groups.push({start,count:pos.length/3-start,materialIndex:i});
 }
 const g=new T.BufferGeometry();for(const [key,array,size] of [['position',pos,3],['normal',normal,3],['uv',uv,2],['skinWeight',wts,4],['color',colors,3]])g.setAttribute(key,new T.Float32BufferAttribute(array,size));
 g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));for(const group of groups)g.addGroup(group.start,group.count,group.materialIndex);g.computeBoundingBox();g.computeBoundingSphere();
 const fabric=material.clone();fabric.vertexColors=true;fabric.roughness=.94;fabric.bumpScale=.0025;fabric.name='Ben tailored navy woven fabric';
 const belt=beltMaterial?beltMaterial.clone():material.clone();belt.color.setHex(0xf6efdc);belt.name='Integrated ivory woven waistband';belt.map=null;belt.bumpMap=null;belt.roughness=.82;belt.vertexColors=true;
 const trim=trimMaterial?trimMaterial.clone():material.clone();trim.color.setHex(0x122e65);trim.name='Integrated dark bound hems';trim.map=null;trim.bumpMap=null;trim.roughness=.78;trim.vertexColors=true;
 const m=new T.SkinnedMesh(g,[fabric,belt,trim]);m.name='Separate draped navy trunks and ivory waistband';m.userData.benGarment=true;m.userData.sculptedSurface=true;m.userData.skinnedAsset=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 body.add(m);body.updateWorldMatrix(true,true);m.bind(rig.skeleton,rig.mesh.bindMatrix);m.normalizeSkinWeights();
 for(const item of oldOutfit)item.visible=false;
 return m;
}
