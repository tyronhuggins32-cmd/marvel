"""Extract only normalized pose descriptors from two validated FBX cycles.
Usage: blender -b --python art/extract-walk-reference217.py -- walk.fbx strafe.fbx output.js
No source meshes, FBX or texture data are written.
"""
import bpy,sys,numpy as np,hashlib,json
def extract(path,axis):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=path)
 a=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE');scene=bpy.context.scene;start,end=map(int,a.animation_data.action.frame_range)
 names=['Hips','Neck']+[s+b for s in ['Left','Right'] for b in ['Arm','ForeArm','Hand','Foot','ToeBase']]
 rows=[]
 for t in range(start,end+1):
  scene.frame_set(t);bpy.context.view_layer.update();rows.append([tuple(a.pose.bones['mixamorig:'+n].head) for n in names])
 arr=np.array(rows);n=len(arr)-1;lookup={k:i for i,k in enumerate(names)}
 def pos(k):return arr[:,lookup[k]]
 def cyclic(vals,at):
  at=np.mod(at,n);return np.stack([np.interp(at,np.arange(n+1),vals[:,j]) for j in range(vals.shape[1])],axis=1)
 samples=[];stances=[]
 for side in ['Left','Right']:
  toe=pos(side+'ToeBase');low=toe[:n,1]<.55
  starts=[i for i in range(n) if low[i] and not low[(i-1)%n]]
  def duration(i):
   j=0
   while j<n and low[(i+j)%n]:j+=1
   return j
  k=max(starts,key=duration);stance=duration(k)/n;stances.append(stance)
  ts=k+np.linspace(0,n,33)
  hip=cyclic(pos('Hips'),ts);foot=cyclic(pos(side+'Foot')-pos('Hips'),ts);toeRel=cyclic(pos(side+'ToeBase')-pos(side+'Foot'),ts)
  upper=cyclic(pos(side+'ForeArm')-pos(side+'Arm'),ts);lower=cyclic(pos(side+'Hand')-pos(side+'ForeArm'),ts)
  # foot swing path in local coordinates, normalized without actor root translation
  travel=foot[:,axis];travel=(travel-np.mean(travel))/max(np.max(abs(travel-np.mean(travel))),1e-6)
  height=cyclic(pos(side+'Foot'),ts)[:,1];q=np.linspace(0,1,33);groundline=np.interp(q,[stance,1],[np.interp(stance,q,height),height[-1]])
  lift=np.where(q<=stance,0,np.maximum(0,height-groundline));lift/=max(lift.max(),1e-6)
  # Relative ankle angle and independently articulated shoulder/elbow.
  angle=-np.arctan2(upper[:,2],-upper[:,1]);elbow=np.arccos(np.clip(np.sum(upper*lower,axis=1)/(np.linalg.norm(upper,axis=1)*np.linalg.norm(lower,axis=1)),-1,1))
  footRoll=np.arctan2(-toeRel[:,1],np.maximum(.01,toeRel[:,2]))
  armSpread=np.arctan2(np.abs(upper[:,0]),np.maximum(.01,-upper[:,1]))
  out=np.stack([travel,lift,angle,elbow,footRoll,armSpread],axis=1);out[-1]=(out[-1]+out[0])*.5;out[0]=out[-1]
  samples.append(np.round(out,5).tolist())
 return {'source':path.rsplit('/',1)[-1],'sha256':hashlib.sha256(open(path,'rb').read()).hexdigest(),'fps':scene.render.fps,'frames':len(arr),'period':n/scene.render.fps,'stance':stances,'samples':samples}
walk,strafe,out=sys.argv[-3:];result={'walk':extract(walk,2),'strafe':extract(strafe,0)}
open(out,'w').write('// Normalized motion descriptors extracted from valid user references.\nexport const WALK_SOURCE217=Object.freeze('+json.dumps(result,separators=(',',':'))+');\n')
for k,v in result.items():print(k,v['frames'],v['fps'],v['period'],v['stance'])
