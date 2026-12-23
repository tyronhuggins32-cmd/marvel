"""Run with Blender 4.x: blender -b --python art/extract-sprint-reference215.py -- <FBX> <output JS>.
Only normalized motion descriptors are exported. No source skin, texture or FBX geometry.
"""
import bpy, sys, math, json, hashlib
import numpy as np
source,out=sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=source)
arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE')
act=arm.animation_data.action
start,end=map(int,act.frame_range)
names=['Hips','Spine2','Neck']+[s+b for s in ['Left','Right'] for b in ['Shoulder','Arm','ForeArm','Hand','UpLeg','Leg','Foot','ToeBase']]
scene=bpy.context.scene
frames=[]
for frame in range(start,end+1):
 scene.frame_set(frame); bpy.context.view_layer.update()
 frames.append([tuple(arm.pose.bones['mixamorig:'+n].head) for n in names])
arr=np.asarray(frames); ix={n:i for i,n in enumerate(names)}
def point(n):return arr[:,ix[n],:]
def contiguous(indices):
 return [a for a in np.split(indices,np.where(np.diff(indices)!=1)[0]+1) if len(a)]
cycles=[]
for side in ['Left','Right']:
 toe=point(side+'ToeBase'); vel=np.linalg.norm(np.diff(toe,axis=0),axis=1)
 contacts=contiguous(np.where((toe[:,1]<2.8)&(np.r_[vel,vel[-1]]<3.5))[0])
 for a,b in zip(contacts,contacts[1:]):
  if a[0]==0 or len(a)<4 or b[0]-a[0]<20 or b[0]-a[0]>45:continue
  cycles.append((side,int(a[0]),int(a[-1]+1),int(b[0])))
assert len(cycles)>=4,cycles
stance=float(np.mean([(j-i)/(k-i) for _,i,j,k in cycles]))
period=float(np.median([k-i for _,i,j,k in cycles])/scene.render.fps)
N=32; phase=np.linspace(0,1,N+1)
raw=[]
for side,i,j,k in cycles:
 other='Right' if side=='Left' else 'Left';sign=1 if side=='Left' else -1
 ts=np.where(phase<stance,i+(j-i)*phase/stance,j+(k-j)*(phase-stance)/(1-stance))
 def interp(v):return np.stack([np.interp(ts,np.arange(len(arr)),v[:,n]) for n in range(3)],axis=1)
 hip=interp(point('Hips'));foot=interp(point(side+'Foot'));toe=interp(point(side+'ToeBase'));sho=interp(point(side+'Arm'));el=interp(point(side+'ForeArm'));wrist=interp(point(side+'Hand'));neck=interp(point('Neck'))
 leg=foot-hip;back=leg[:,2];swing=np.interp(stance,phase,back);delta=back[-1]-swing
 z=np.clip(2*(back-swing)/max(delta,1e-4)-1,-1,1);y=foot[:,1];line=np.interp(phase,[stance,1],[np.interp(stance,phase,y),y[-1]])
 lift=np.where(phase<stance,0,np.maximum(0,y-line));lift/=max(lift.max(),1e-4)
 roll=np.arctan2(-(toe-foot)[:,1],(toe-foot)[:,2]);roll=np.clip(roll,-.9,1.5)
 upper=el-sho;lower=wrist-el
 armAngle=-np.arctan2(upper[:,2],-upper[:,1])
 elbow=np.arccos(np.clip((upper*lower).sum(1)/(np.linalg.norm(upper,axis=1)*np.linalg.norm(lower,axis=1)),-1,1))
 bob=hip[:,1];bob=(bob-bob.min())/max(bob.max()-bob.min(),1e-4)
 lean=np.arctan2((neck-hip)[:,2],(neck-hip)[:,1])
 shoulderLine=interp(point(side+'Arm'))-interp(point(other+'Arm'))
 twist=sign*np.arctan2(shoulderLine[:,2],abs(shoulderLine[:,0]));rollBody=sign*np.arctan2(shoulderLine[:,1],abs(shoulderLine[:,0]))
 raw.append(np.stack([z,lift,roll,armAngle,elbow,bob,lean,twist,rollBody],axis=1))
a=np.mean(raw,axis=0)
# Preserve transitions at contact boundaries; use cyclic averaging to close seam.
a[-1]=(a[0]+a[-1])/2;a[0]=a[-1]
for idx in [3,7,8]:a[:,idx]-=np.mean(a[:,idx])
for idx in [3,7,8]:
 a[:,idx]/=max(np.max(np.abs(a[:,idx])),1e-4)
# Keep actual reference elbow shape with bounded normalized swing variation.
for idx in [4,6]:
 lo,hi=a[:,idx].min(),a[:,idx].max();a[:,idx]=(a[:,idx]-lo)/max(hi-lo,1e-4)
result={'source':'Two Cycle Sprint.fbx','sha256':hashlib.sha256(open(source,'rb').read()).hexdigest(),'fps':scene.render.fps,'frames':end-start+1,'strides':len(cycles),'stance':round(stance,6),'period':round(period,6),'channels':['swingZ','lift','roll','arm','elbow','bob','lean','twist','bodyRoll'],'samples':np.round(a,5).tolist()}
open(out,'w').write('// Normalized original reference descriptors; generated with art/extract-sprint-reference215.py.\nexport const SPRINT_SOURCE215 = Object.freeze('+json.dumps(result,separators=(',',':'))+');\n')
print('EXTRACTED',result['strides'],result['period'],result['stance'],result['sha256'])
