// Choose old ribbon samples at distance, retain recent curvature and every
// disconnected segment boundary. Original trail history is never discarded.
export function ribbonSampleIndices263(points,budget=1400,recent=180){
 const size=points.length;if(size<=budget)return Array.from({length:size},(_,i)=>i);
 const tail=Math.max(0,size-recent),step=Math.max(1,Math.ceil(tail/Math.max(1,budget-recent)));
 const indices=[];
 for(let i=0;i<size;i++)if(i===0||i>=tail||i%step===0||points[i].start||points[i+1]?.start)indices.push(i);
 return indices;
}
// One shared basis per point; layers reuse the same tangent and radii.
// No per-vertex Vector3 allocation or geometry/material creation.
export function paintNovaRibbon263(T,layers,points,indices,time,life,scratch){
 const {tangent,side,up,worldX,worldY}=scratch;
 const count=indices.length,arrays=layers.map(m=>m.geometry.attributes.position.array),ids=layers.map(m=>m.geometry.index.array);let n=0;
 for(let j=0;j<count;j++){
  const id=indices[j],q=points[id],c=q.p,prev=j>0&&!q.start?points[indices[j-1]].p:c,next=j+1<count&&!points[indices[j+1]].start?points[indices[j+1]].p:c;
  tangent.subVectors(next,prev);if(tangent.lengthSq()<.0001)tangent.set(0,0,1);tangent.normalize();
  side.crossVectors(tangent,Math.abs(tangent.y)>.95?worldX:worldY).normalize();up.crossVectors(tangent,side).normalize();
  const fade=Math.min(1,Math.max(0,(life-q.age)/8)),width=fade*(.30+.12*Math.sin(id*.78-time*7)+.06*Math.sin(id*2.1+time*4))*Math.min(1,.18+Math.min(j,count-1-j)*.32);
  const offX=Math.sin(id*.54-time*3)*.055*fade,offY=Math.cos(id*.81-time*4)*.045*fade;
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6,cos=Math.cos(a),sin=Math.sin(a),rad=width*(.85+.22*Math.sin(a*3+id*.64-time*5)),at=(j*12+k)*3;
   for(let l=0;l<layers.length;l++){
    const r=rad*[1,.81,.52][l],x=cos*r+offX,y=sin*r+offY,arr=arrays[l];
    arr[at]=c.x+side.x*x+up.x*y;arr[at+1]=c.y+side.y*x+up.y*y;arr[at+2]=c.z+side.z*x+up.z*y;
   }
   if(j+1<count&&!points[indices[j+1]].start){
    const a=j*12+k,b=j*12+(k+1)%12;
    for(const idx of ids){idx[n]=a;idx[n+1]=b;idx[n+2]=a+12;idx[n+3]=b;idx[n+4]=b+12;idx[n+5]=a+12;}n+=6;
   }
  }
 }
 for(const mesh of layers){
  const attr=mesh.geometry.attributes.position,idx=mesh.geometry.index;
  attr.clearUpdateRanges?.();attr.addUpdateRange?.(0,count*36);attr.needsUpdate=true;
  idx.clearUpdateRanges?.();idx.addUpdateRange?.(0,n);idx.needsUpdate=true;mesh.geometry.setDrawRange(0,n);
 }
 return {samples:count,triangles:n/3*layers.length};
}
