// Real weighted hierarchy, driven by the existing fourteen physics pose
// targets. Nothing in this module writes gameplay or collision transforms.
import {SHARON_SURFACE232 as Data} from './sharon-surface232.js?v=232';
export function createSharonRig232(T,bean,drivers,headDriver){
 const rest=Data.rest.map(p=>new T.Vector3(...p)),parents=Data.parents;
 const bones=Data.names.map(name=>{const b=new T.Bone();b.name='Sharon '+name;return b;});
 for(let i=0;i<bones.length;i++){const parent=parents[i];bones[i].position.copy(rest[i]);if(parent>=0){bones[i].position.sub(rest[parent]);bones[parent].add(bones[i]);}else bean.add(bones[i]);}
 bean.updateMatrixWorld(true);
 const skeleton=new T.Skeleton(bones);
 const pose=rest.map(p=>new T.Matrix4().makeTranslation(...p.toArray()));
 const local=new T.Matrix4(),inv=new T.Matrix4(),offset=new T.Vector3(),aP=new T.Vector3(),bP=new T.Vector3(),p=new T.Vector3(),aQ=new T.Quaternion(),bQ=new T.Quaternion(),q=new T.Quaternion(),aS=new T.Vector3(),bS=new T.Vector3(),s=new T.Vector3(),axisZ=new T.Vector3(0,0,1),axisX=new T.Vector3(1,0,0),one=new T.Vector3(1,1,1),relative=new T.Matrix4(),bendQ=new T.Quaternion();
 let age=0,grip=0;
 const apply=(i,k,out)=>out.copy(rest[i]).sub(rest[k]).applyMatrix4(pose[k]);
 function blended(i,a,b,t){
  apply(i,a,aP);apply(i,b,bP);pose[a].decompose(offset,aQ,aS);pose[b].decompose(offset,bQ,bS);
  p.copy(aP).lerp(bP,t);q.copy(aQ).slerp(bQ,t);s.copy(aS).lerp(bS,t);
  pose[i].compose(p,q,s);
 }
 function relativePose(i,angle=0,axis=axisZ){
  const parent=parents[i];offset.copy(rest[i]).sub(rest[parent]);bendQ.setFromAxisAngle(axis,angle);relative.compose(offset,bendQ,one);pose[i].copy(pose[parent]).multiply(relative);
 }
 function sync(dt,state={}){
  age+=Math.min(Math.max(dt||0,0),.05);const exertion=T.MathUtils.clamp(state.exertion||0,0,1),requested=T.MathUtils.clamp(state.grip||0,0,1);
  grip=T.MathUtils.damp(grip,requested,11,Math.max(0,dt||0));
  for(let i=0;i<14;i++){const d=drivers[i];pose[i].compose(d.position,d.quaternion,d.scale);}
  bean.updateWorldMatrix(true,false);headDriver.updateWorldMatrix(true,false);inv.copy(bean.matrixWorld).invert();pose[20].copy(inv).multiply(headDriver.matrixWorld);
  // Original root and chest are the only authoritative torso drivers.
  blended(14,0,1,.04);blended(15,0,1,.33);blended(16,0,1,.69);
  blended(17,1,2,.44);blended(18,1,5,.44);blended(19,1,20,.55);
  // Palm + three articulations on each of ten separate digits. The rest
  // fingers are modeled in a relaxed partly open shape; curled joints
  // receive modest contextual grip and locomotion/exertion only.
  for(let i=21;i<bones.length;i++){
   const name=Data.names[i],match=name.match(/(left|right) digit (\d) joint (\d)/);
   if(match){
    const side=match[1]==='left'?-1:1,digit=Number(match[2]),joint=Number(match[3]);
    const natural=.010+exertion*.055+grip*.34;
    const curl=natural*(joint===1?1.05:joint===2?.82:.60)*(digit===1?.48:.82+.046*digit);
    const incidental=exertion*.009*Math.sin(age*4.5+digit*.71+side*.9)*(.6+joint*.12);
    relativePose(i,-side*(curl+incidental));
   }else if(name.includes('toes')){
    // Small forefoot roll follows the existing ankle pose. The rigid leather
    // sole stays bound at the known grounded ankle anchor.
    const parent=parents[i],euler=new T.Euler().setFromQuaternion(drivers[parent].quaternion,'XYZ');relativePose(i,T.MathUtils.clamp(-euler.x*.13,-.08,.08),axisX);
   }else relativePose(i);
  }
  // All matrices above are authored in character space. Converting to
  // parent-local transforms preserves the full hierarchy while retaining
  // the exact endpoints supplied by the original movement system.
  for(let i=0;i<bones.length;i++){
   const parent=parents[i];local.copy(pose[i]);if(parent>=0)local.premultiply(inv.copy(pose[parent]).invert());
   local.decompose(bones[i].position,bones[i].quaternion,bones[i].scale);
  }
  bones[0].updateMatrixWorld(true);
 }
 return {bones,skeleton,rest,parents,sync,get grip(){return grip;}};
}
