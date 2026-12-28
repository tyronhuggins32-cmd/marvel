// Original vertex IDs on verified regular sphere topology, no relocated
// vertices/UVs. Bound geometric deviation by sampling the original grid.
export function sphereLod275(g){
 if(g?.type!=='SphereGeometry'||!g.index||g.attributes.skinWeight||g.morphAttributes.position)return [];
 const p=g.parameters,w=Math.floor(p.widthSegments),h=Math.floor(p.heightSegments),a=g.attributes.position;
 if(w<12||h<8||a.count!==(w+1)*(h+1)||Math.abs(p.phiLength-2*Math.PI)>1e-5||Math.abs(p.thetaStart)>1e-5||Math.abs(p.thetaLength-Math.PI)>1e-5)return [];
 if(!g.boundingSphere)g.computeBoundingSphere();const scale=2*g.boundingSphere.radius||1,outputs=[];
 for(const [nw,nh] of [[12,8],[8,5],[6,4]]){if(nw>=w||nh>=h)continue;const X=Array.from({length:nw+1},(_,i)=>Math.round(i*w/nw)),Y=Array.from({length:nh+1},(_,i)=>Math.round(i*h/nh));
  const ix=[];let max=0;const id=(i,j)=>j*(w+1)+i;
  for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){
   const aa=id(X[x+1],Y[y]),bb=id(X[x],Y[y]),cc=id(X[x],Y[y+1]),dd=id(X[x+1],Y[y+1]);
   if(y>0)ix.push(aa,bb,dd);if(y<nh-1)ix.push(bb,cc,dd);
   // Compare all omitted source points to the generated triangle patch.
   for(let j=Y[y];j<=Y[y+1];j++)for(let i=X[x];i<=X[x+1];i++){
    const u=(i-X[x])/(X[x+1]-X[x]),v=(j-Y[y])/(Y[y+1]-Y[y]),q=id(i,j);
    const ids=u>=v?[bb,aa,dd]:[bb,cc,dd],ws=u>=v?[1-u,u-v,v]:[1-v,v-u,u];
    let dx=a.getX(q),dy=a.getY(q),dz=a.getZ(q);
    for(let k=0;k<3;k++){dx-=a.getX(ids[k])*ws[k];dy-=a.getY(ids[k])*ws[k];dz-=a.getZ(ids[k])*ws[k];}
    max=Math.max(max,Math.hypot(dx,dy,dz)/scale);
   }
  }
  if(ix.length<g.index.count*.9)outputs.push({index:Uint32Array.from(ix),error:max});
 }
 return outputs.reverse();
}
