// Draw-only clearance for Ben's ordinary grounded hand swing. The fitted
// torso/hip and articulated stone hands are sampled directly from the current
// skinned surface; shoulder relief is bounded and never changes simulation.
const CELL=.075,NEAR=.105,MARGIN=.035,MAX=.48;
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const cell=(v)=>Math.floor(v/CELL);
const hash=(y,z)=>(y+80)*256+z+80;
function compact(map,key,record,score){const old=map.get(key);if(!old||score>old.score)map.set(key,{...record,score});}
export function createBenHandClearance247(T,rig){
 const mesh=rig.mesh,g=mesh.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;
 const torsoMaps=[new Map(),new Map()],handMaps=[new Map(),new Map()];
 const ids=[0,12,13,14,15,6,9];
 // Bin the bind-space surface once: outermost torso points and the full
 // hand silhouette, including all fingers. This is not a replacement mesh.
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=x<0?0:1,s=side?1:-1,ix=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],w=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];
  let torso=0,hand=[0,0];for(let j=0;j<4;j++){
   const id=ix[j];if(ids.includes(id))torso+=w[j];
   if(id===16||id>=18&&id<31)hand[0]+=w[j];if(id===17||id>=31&&id<44)hand[1]+=w[j];
  }
  if(torso>.72&&y>.38&&y<1.76){compact(torsoMaps[side],`${Math.floor(y/.05)}:${Math.floor(z/.045)}`,{i},Math.abs(x));}
  for(let k=0;k<2;k++)if(hand[k]>.68){
   const ksign=k?1:-1;compact(handMaps[k],`${Math.floor(x/.055)}:${Math.floor(y/.06)}:${Math.floor(z/.055)}`,{i},-ksign*x);
  }
 }
 const torso=torsoMaps.map(m=>Array.from(m.values(),r=>r.i)),hands=handMaps.map(m=>Array.from(m.values(),r=>r.i));
 // Same four weighted bone transforms as Three's applyBoneTransform,
 // computed once per pose instead of once per sampled vertex.
 const v=new T.Vector3(),base=new T.Vector3(),temp=new T.Vector3();
 const matrices=mesh.skeleton.bones.map(()=>new T.Matrix4()),n=32768;
 const bins=[0,1].map(()=>({stamp:new Uint32Array(n),x:new Float64Array(n),y:new Float64Array(n),z:new Float64Array(n),outside:new Map(),epoch:0}));
 const samples=new Map();for(const i of [...torso[0],...torso[1],...hands[0],...hands[1]])if(!samples.has(i)){
  samples.set(i,{base:new T.Vector3().fromBufferAttribute(p,i),ids:[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],weights:[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)]});
 }
 function palette(){const sk=mesh.skeleton;for(let i=0;i<matrices.length;i++)matrices[i].multiplyMatrices(sk.bones[i].matrixWorld,sk.boneInverses[i]);}
 const posed=i=>{const q=samples.get(i);base.copy(q.base).applyMatrix4(mesh.bindMatrix);v.set(0,0,0);for(let k=0;k<4;k++)if(q.weights[k]!==0)v.addScaledVector(temp.copy(base).applyMatrix4(matrices[q.ids[k]]),q.weights[k]);return v.applyMatrix4(mesh.bindMatrixInverse);};
 function prepare(){mesh.parent.updateMatrixWorld(true);mesh.updateMatrixWorld(true);palette();for(let side=0;side<2;side++){
  const map=bins[side];if(++map.epoch===0xffffffff){map.stamp.fill(0);map.epoch=1;}map.outside.clear();const s=side?1:-1;
  for(const i of torso[side]){posed(i);const x=s*v.x,y=v.y,z=v.z,h=hash(cell(y),cell(z));
   if(h<0||h>=n){const old=map.outside.get(h);if(!old||x>old.x)map.outside.set(h,{x,y,z});}
   else if(map.stamp[h]!==map.epoch||x>map.x[h]){map.stamp[h]=map.epoch;map.x[h]=x;map.y[h]=y;map.z[h]=z;}
  }
 }}
 function gap(side){let minimum=Infinity,comparisons=0;const s=side?1:-1,map=bins[side];for(const i of hands[side]){
  posed(i);const y=v.y,z=v.z,x=s*v.x,cy=cell(y),cz=cell(z);
  for(let by=-2;by<=2;by++)for(let bz=-2;bz<=2;bz++){
   const h=hash(cy+by,cz+bz);let qx,qy,qz;
   if(h>=0&&h<n){if(map.stamp[h]!==map.epoch)continue;qx=map.x[h];qy=map.y[h];qz=map.z[h];}
   else{const q=map.outside.get(h);if(!q)continue;qx=q.x;qy=q.y;qz=q.z;}
   const dy=qy-y,dz=qz-z,d2=dy*dy+dz*dz;if(d2>NEAR*NEAR)continue;
   const pad=MARGIN*(1-.45*Math.sqrt(d2)/NEAR);minimum=Math.min(minimum,x-qx-pad);comparisons++;
  }
 }return {gap:Number.isFinite(minimum)?minimum:null,comparisons};}
 function measure(){prepare();return [gap(0),gap(1)];}
 function solve({arms,enabled=true}={}){
  if(!enabled||!arms||!hands.every(x=>x.length>0))return {enabled:false,sides:[]};
  prepare();const sides=[];for(let i=0;i<2;i++){
   const arm=arms[i],s=i?1:-1,before=gap(i),original=s*arm.rotation.z;let result=before;
   if(before.gap!==null&&before.gap<0){
    // Rotating about the pose handle, not moving bones or shrinking hands,
    // ensures the shoulder seam and elbow length stay intact. Use two
    // small passes rather than a fixed exaggerated spread in all poses.
    for(let pass=0;pass<3&&result.gap!==null&&result.gap<-.001;pass++){
     const amount=clamp(-result.gap/.56+.012,.012,.18),next=Math.min(MAX,s*arm.rotation.z+amount);if(next<=s*arm.rotation.z+.0001)break;
     arm.rotation.z=s*next;arm.updateWorldMatrix(true,true);palette();result=gap(i);
    }
   }
   sides.push({before:before.gap,after:result.gap,comparisons:result.comparisons,correction:s*arm.rotation.z-original});
  }
  return {enabled:true,sides,sampledHands:hands.map(v=>v.length),sampledTorso:torso.map(v=>v.length)};
 }
 return {solve,measure,samples:{hands:hands.map(v=>v.length),torso:torso.map(v=>v.length)}};
}
