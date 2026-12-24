// Tailored separate navy shorts, sampled from Ben's refitted continuous surface.
// Waist, fabric and bound openings share the same skinning as the anatomy:
// no rigid belt or separate leg rings can slip away when the hips bend.
export function buildBenCloth242(T,body,rig,material,oldOutfit,beltMaterial,trimMaterial,inspectVertex){
 const source=rig.mesh.geometry,positions=source.attributes.position,normals=source.attributes.normal,ids=source.attributes.skinIndex,weights=source.attributes.skinWeight,idx=source.index.array;
 const bottom=.585,top=1.035,waist=.979;
 const pos=[],normal=[],uv=[],skin=[],wts=[],colors=[],groups=[];
 const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
 const atr=(a,i)=>[a.getX(i),a.getY(i),a.getZ(i),a.getW(i)];
 const read=i=>({p:new T.Vector3().fromBufferAttribute(positions,i),n:new T.Vector3().fromBufferAttribute(normals,i),w:new Map(atr(ids,i).map((k,j)=>[k,atr(weights,i)[j]]).filter(([,v])=>v>.00001))});
 function join(a,b,t){const w=new Map();for(const [i,k] of a.w)w.set(i,k*(1-t));for(const [i,k] of b.w)w.set(i,(w.get(i)||0)+k*t);const result={p:a.p.clone().lerp(b.p,t),n:a.n.clone().lerp(b.n,t).normalize(),w};if(inspectVertex){result.source=a.source;result.bary=a.bary.clone().lerp(b.bary,t);}return result;}
 function clip(poly,dist){const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],da=dist(a.p),db=dist(b.p),ia=da>=0,ib=db>=0;if(ia)out.push(a);if(ia!==ib)out.push(join(a,b,da/(da-db)));}return out;}
 // Leg openings sit slightly higher near the outer thigh, with no abrupt
 // ring at the hips. A smooth continuous hem follows the skinned leg.
 const hemY=p=>bottom+.018*smooth(.02,.20,Math.abs(p.x))-.013*smooth(-.10,.16,p.z);
 const bandDist=[p=>p.y-hemY(p),p=>p.y-hemY(p)-.010,p=>p.y-(waist-.006),p=>p.y-waist,p=>p.y-top];
 const byMaterial=[[],[],[]];
 function emit(v){
  const p=v.p,n=v.n,y=p.y,legEnd=hemY(p),t=smooth(legEnd,waist,y);
  const band=smooth(waist-.006,waist+.013,y),hem=1-smooth(legEnd,legEnd+.021,y);
  // Flat, continuous hems and restrained tailored folds. Keep the center
  // seat fitted; extra clearance is concentrated only over moving hips.
  const flex=Math.exp(-Math.pow((y-.775)/.095,2)),flank=smooth(.18,.35,Math.abs(p.x));
  const seamRail=Math.exp(-Math.pow(p.z/.018,2))*smooth(.23,.37,Math.abs(p.x));
  const wrinkle=(.0027*Math.sin((y-.62)*63+p.z*13)+.0020*Math.cos(p.x*24+p.z*20-y*25))*Math.sin(Math.PI*t)*(1-band);
  const shell=.017+.010*flex+.002*flank*(1-band)+wrinkle+.0025*hem-.0015*band+.0018*seamRail*(1-band);
  const out=p.clone().addScaledVector(n,shell);
  // Treat fabric as fabric rather than tracing every recess of the rocky
  // pelvis. Interior panels may bridge tiny stone contours, while the
  // visible waistband and hem stay locked to the anatomy beneath.
  const inside=smooth(legEnd+.023,legEnd+.105,y)*(1-smooth(waist-.052,waist-.012,y));
  const lateral=inside*smooth(.23,.39,Math.abs(p.x))*.040;
  out.x-=Math.sign(out.x)*lateral;
  const front=inside*smooth(.09,.19,p.z)*(1-smooth(.25,.37,Math.abs(p.x)))*smooth(.72,.80,y);
  const frontDepth=.234-.048*Math.pow(Math.min(1,Math.abs(p.x)/.37),2);
  out.z+=(frontDepth-out.z)*front*.87;
  // Blend the seam-free draped front normal, preventing hard rock facets
  // showing as an artificial triangular ridge on a soft textile.
  const rear=inside*smooth(.08,.17,-p.z)*(1-smooth(.27,.39,Math.abs(p.x)))*smooth(.72,.80,y);
  const seatDepth=-.178+.021*Math.pow(Math.min(1,Math.abs(p.x)/.38),2);
  out.z+=(seatDepth-out.z)*rear*.76;
  const nn=n.clone(),fn=new T.Vector3(.70*p.x,0,1).normalize(),rn=new T.Vector3(.72*p.x,0,-1).normalize();
  nn.lerp(fn,front*.82).lerp(rn,rear*.76).normalize();
  if(inspectVertex)inspectVertex(pos.length/3,v);
  pos.push(out.x,out.y,out.z);normal.push(nn.x,nn.y,nn.z);
  // Fine weave plus subtle seam shading, without the old deep bunched
  // bands or protruding rings. The waist material shares the textile mesh.
  uv.push(.5+Math.atan2(p.x,p.z)/6.28318530718,y*3.2);
  const sideSeam=seamRail;
  const crease=Math.sin((y-.59)*40+p.x*16+p.z*12)*Math.sin(Math.PI*t);
  const shade=1-(1-band)*(.090*sideSeam+.025*crease+.020*hem);
  colors.push(shade,shade,shade);
  const a=[...v.w].sort((a,b)=>b[1]-a[1]).slice(0,4),sum=a.reduce((s,z)=>s+z[1],0)||1;
  for(let i=0;i<4;i++){skin.push(a[i]?.[0]||0);wts.push((a[i]?.[1]||0)/sum);}
 }
 for(let k=0;k<idx.length;k+=3){
  const vi=[idx[k],idx[k+1],idx[k+2]];
  if(vi.some(i=>Math.abs(positions.getX(i))>.52)||vi.every(i=>positions.getY(i)<bottom-.016)||vi.every(i=>positions.getY(i)>top))continue;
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
 const fabric=material.clone();fabric.color.setHex(0x28579f);fabric.vertexColors=true;fabric.roughness=.94;fabric.bumpScale=.0025;fabric.name='Ben fitted navy woven fabric';
 const belt=beltMaterial?beltMaterial.clone():material.clone();belt.color.setHex(0xeee8d9);belt.name='Integrated ivory woven waistband';belt.map=null;belt.bumpMap=null;belt.roughness=.82;belt.vertexColors=true;
 const trim=trimMaterial?trimMaterial.clone():material.clone();trim.color.setHex(0x122e65);trim.name='Integrated dark bound hems';trim.map=null;trim.bumpMap=null;trim.roughness=.78;trim.vertexColors=true;
 const m=new T.SkinnedMesh(g,[fabric,belt,trim]);m.name='Ben242 fitted separate navy shorts with sewn waistband';m.userData.waist242=true;m.userData.benGarment=true;m.userData.sculptedSurface=true;m.userData.skinnedAsset=true;m.frustumCulled=false;m.castShadow=m.receiveShadow=true;
 body.add(m);body.updateWorldMatrix(true,true);m.bind(rig.skeleton,rig.mesh.bindMatrix);m.normalizeSkinWeights();
 for(const item of oldOutfit)item.visible=false;
 return m;
}
