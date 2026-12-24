"""Read user-provided walking/sprint animation files into Johnny-only pose channels.
No source geometry or textures; joints normalized to game leg length.
blender -b --python art/extract-johnny-gait233.py -- WALK_FBX SPRINT_FBX OUT_JS
"""
import bpy,sys,math,json,hashlib,numpy as np
from pathlib import Path
walk,sprint,out=sys.argv[-3:]
names=['Hips','Neck','Head','Spine2']+[s+b for s in ['Left','Right'] for b in ['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase']]
ix={n:i for i,n in enumerate(names)}
def load(path):
 bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.import_scene.fbx(filepath=path)
 arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE');a,b=map(int,arm.animation_data.action.frame_range);scene=bpy.context.scene
 frames=[]
 for f in range(a,b+1):
  scene.frame_set(f);bpy.context.view_layer.update();frames.append([tuple(arm.pose.bones['mixamorig:'+n].head) for n in names])
 return np.array(frames),scene.render.fps
def normalize_channels(arr,side,ts,stance,wrap):
 n=len(arr)-1;p=np.linspace(0,1,65);other='Right' if side=='Left' else 'Left';sign=1 if side=='Left' else -1
 def get(name):
  s=arr[:,ix[name]];t=np.mod(ts,n) if wrap else ts
  return np.stack([np.interp(t,np.arange(len(s)),s[:,k]) for k in range(3)],1)
 hips=get('Hips');neck=get('Neck');head=get('Head');thigh=get(side+'UpLeg');knee=get(side+'Leg');ank=get(side+'Foot');toe=get(side+'ToeBase')
 up=get(side+'ForeArm')-get(side+'Arm');low=get(side+'Hand')-get(side+'ForeArm')
 femur=knee-thigh;shin=ank-knee;legLength=np.median(np.linalg.norm(femur,axis=1)+np.linalg.norm(shin,axis=1));scale=.820/legLength
 rel=(ank-thigh)*scale;footZ=rel[:,2];contactBack=np.interp(stance,p,footZ);contactFront=footZ[-1]
 rz=np.clip(2*(footZ-contactBack)/max(contactFront-contactBack,1e-4)-1,-1.25,1.25)
 # Height measured from the stance ankle, not the hips. Foot lift is
 # retargeted in metres, retaining the toe-off/swing/landing waveform.
 footY=ank[:,1];line=np.interp(p,[stance,1],[np.interp(stance,p,footY),footY[-1]])
 lift=np.where(p<stance,0,np.maximum(0,footY-line))*scale
 kneeAngle=np.arccos(np.clip((femur*shin).sum(1)/(np.linalg.norm(femur,axis=1)*np.linalg.norm(shin,axis=1)),-1,1))
 anklePitch=np.arctan2(-(toe-ank)[:,1],(toe-ank)[:,2])
 armPitch=-np.arctan2(up[:,2],-up[:,1]);armPitch-=np.mean(armPitch)
 elbow=np.arccos(np.clip((up*low).sum(1)/(np.linalg.norm(up,axis=1)*np.linalg.norm(low,axis=1)),-1,1))
 spread=np.arctan2(np.abs(up[:,0]),np.maximum(.0001,-up[:,1]));spread=np.clip(spread,0,1.4)
 bob=(hips[:,1]-np.mean(hips[:,1]))*scale
 lean=np.arctan2((neck-hips)[:,2],(neck-hips)[:,1])
 hipLine=get(side+'UpLeg')-get(other+'UpLeg');shoulderLine=get(side+'Arm')-get(other+'Arm')
 hipYaw=sign*np.arctan2(hipLine[:,2],np.abs(hipLine[:,0]));hipRoll=sign*np.arctan2(hipLine[:,1],np.abs(hipLine[:,0]))
 chestYaw=sign*np.arctan2(shoulderLine[:,2],np.abs(shoulderLine[:,0]));chestRoll=sign*np.arctan2(shoulderLine[:,1],np.abs(shoulderLine[:,0]))
 rows=np.stack([rz,lift,anklePitch,kneeAngle,armPitch,elbow,spread,bob,lean,hipYaw,hipRoll,chestYaw,chestRoll],1)
 rows[-1]=(rows[0]+rows[-1])*.5;rows[0]=rows[-1]
 # Body yaw/roll become relative, avoiding imported skeleton orientation offsets.
 for k in (9,10,11,12):rows[:,k]-=np.mean(rows[:,k])
 return rows
def read(path,sprinting):
 arr,fps=load(path);n=len(arr)-1;results=[];stances=[];periods=[]
 for side in ('Left','Right'):
  toe=arr[:,ix[side+'ToeBase']];cycles=[]
  if sprinting:
   vel=np.linalg.norm(np.diff(toe,axis=0),axis=1);q=np.flatnonzero((toe[:,1]<2.8)&(np.r_[vel,vel[-1]]<3.5));contacts=[a for a in np.split(q,np.where(np.diff(q)!=1)[0]+1) if len(a)]
   for a,b in zip(contacts,contacts[1:]):
    if a[0]==0 or len(a)<4 or not 20<=b[0]-a[0]<=45:continue
    cycles.append((int(a[0]),int(a[-1]+1),int(b[0])))
  else:
   low=toe[:n,1]<.55;starts=[i for i in range(n) if low[i] and not low[(i-1)%n]]
   def dur(i):
    j=0
    while j<n and low[(i+j)%n]:j+=1
    return j
   k=max(starts,key=dur);cycles=[(k,k+dur(k),k+n)]
  assert cycles,(path,side)
  rows=[]
  stance=np.mean([(j-i)/(k-i) for i,j,k in cycles]);p=np.linspace(0,1,65)
  for i,j,k in cycles:
   ts=np.where(p<stance,i+(j-i)*p/stance,j+(k-j)*(p-stance)/(1-stance))
   rows.append(normalize_channels(arr,side,ts,stance,not sprinting));periods.append((k-i)/fps)
  results.append(np.mean(rows,axis=0));stances.append(float(stance))
 # source side profiles remain separate, exact cyclic endpoints.
 data={'file':Path(path).name,'sha256':hashlib.sha256(Path(path).read_bytes()).hexdigest(),'fps':fps,'frames':len(arr),'period':float(np.median(periods)),'stance':stances,'samples':np.round(results,5).tolist()}
 print(data['file'],'period',data['period'],'stance',stances,'min/max’,',np.round(np.array(results).min((0,1)),3),np.round(np.array(results).max((0,1)),3),flush=True)
 return data
result={'walk':read(walk,False),'run':read(sprint,True),'channels':['swingZ','lift','anklePitch','knee','armPitch','elbow','spread','bob','lean','hipYaw','hipRoll','chestYaw','chestRoll']}
Path(out).write_text('// Johnny 2.33: motion-only channels from authorized user FBX references; no source models.\nexport const JOHNNY_GAIT_SOURCE233='+json.dumps(result,separators=(',',':'))+';\n')
