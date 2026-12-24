"""Body-only reference sculpt for Johnny, Annual 17 pp 19–21, 27 and 37; Annual 18 p40.
Run Blender headless: blender -b --factory-startup -t 4 -P art/sculpt-johnny-body203.py
Coordinates use Three convention Y up, face +Z. Output is quantized mesh data with
skin weights, one continuous manifold body mesh (not assembled primitive drawables).
The reference artwork is not distributed."""
import bpy, math, base64, struct, json, os
from mathutils import Vector
from pathlib import Path
OUT=Path.cwd()/'johnny-sculpt-data.js'
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
PI=math.pi
def g(v,m,s):return math.exp(-((v-m)/s)**2)
def clamp(x,a,b):return max(a,min(b,x))
def lerp(a,b,t):return a+(b-a)*t
def smooth(a,b,x):
 t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t)
def interp(rings,y):
 if y<=rings[0][0]:return rings[0][1:]
 if y>=rings[-1][0]:return rings[-1][1:]
 for i in range(len(rings)-1):
  a,b=rings[i],rings[i+1]
  if a[0]<=y<=b[0]:
   t=(y-a[0])/(b[0]-a[0]); return [lerp(a[k],b[k],t) for k in range(1,len(a))]
def obj(name,v,f):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def shell(name,rings,detail=48,relief=None,spacing=.012):
 # Y-axis anatomical cross sections with sculpted surface relief. Fine resampling
 # allows smooth contours before the volume union and topology rebuild.
 v=[];f=[];lo,hi=rings[0][0],rings[-1][0];steps=max(6,math.ceil((hi-lo)/spacing))
 for j in range(steps+1):
  y=lerp(lo,hi,j/steps);rx,rz,cx,cz=interp(rings,y)
  for i in range(detail):
   a=2*PI*i/detail;x=cx+rx*math.sin(a);z=cz+rz*math.cos(a)
   if relief:z+=relief(x,y,math.cos(a))
   v.append((x,y,z))
 for j in range(steps):
  for i in range(detail):
   a=j*detail+i;b=j*detail+(i+1)%detail;c=a+detail;d=b+detail
   f.append((a,b,d,c))
 f.append(tuple(reversed(range(detail))));f.append(tuple(steps*detail+i for i in range(detail)))
 o=obj(name,v,f)
 return o
def torso_relief(x,y,c):
 front=max(0,c)**2;rear=max(0,-c)**2
 # paired chest, serratus and scapula are sculpted into the silhouette
 pec=.026*g(abs(x),.107,.081)*g(y,1.34,.102)
 stern=-.009*g(x,0,.031)*g(y,1.335,.115)
 abs_=.006*g(abs(x),.058,.065)*sum(g(y,k,.034) for k in (1.09,1.17,1.24))
 scap=.015*g(abs(x),.11,.074)*g(y,1.32,.13)
 return front*(pec+stern+abs_)-rear*scap
body=[]
body.append(shell('athletic torso and pelvis',[(.80,.126,.094,0,-.003),(.87,.164,.113,0,-.004),(.95,.174,.117,0,-.006),(1.03,.153,.108,0,-.006),(1.12,.161,.111,0,0),(1.22,.185,.132,0,-.002),(1.31,.212,.147,0,-.004),(1.40,.224,.138,0,-.004),(1.465,.219,.119,0,-.003),(1.51,.157,.091,0,0),(1.55,.075,.071,0,0)],64,torso_relief))
body.append(shell('smooth neck',[(1.485,.086,.078,0,0),(1.56,.069,.061,0,0),(1.635,.056,.053,0,.002),(1.655,.056,.052,0,.005)],44))
for side in (-1,1):
 # Scapular transition + natural deltoid and arm muscle profile, in a near-rest pose.
 # Shoulder rolls from the trapezius across the collarbone, into a lean
 # rounded deltoid; not a sphere grafted to a trunk. The tapered shell
 # is biased toward the rear underarm as in the inked three-quarter art.
 def shoulder_relief(x,y,c):
  return max(0,c)**2*(.009*g(abs(x),.260,.054)*g(y,1.405,.074)-.004*g(abs(x),.211,.027)*g(y,1.36,.039))-max(0,-c)**2*.009*g(abs(x),.244,.044)*g(y,1.375,.083)
 body.append(shell('tapered shoulder and upper arm',[(1.095,.045,.047,side*.253,0),(1.14,.050,.052,side*.250,0),(1.205,.061,.063,side*.239,.002),(1.28,.068,.067,side*.233,.001),(1.355,.077,.075,side*.233,-.002),(1.417,.076,.065,side*.222,-.007),(1.464,.057,.048,side*.211,-.008),(1.489,.030,.031,side*.198,-.007)],56,shoulder_relief,.005))
 body.append(shell('sculpted forearm contour',[(.842,.032,.030,side*.296,.005),(.89,.039,.034,side*.288,.003),(.955,.050,.044,side*.278,.001),(1.025,.055,.047,side*.264,-.004),(1.080,.050,.048,side*.255,-.005),(1.122,.044,.046,side*.25,-.006)],48,spacing=.006))
 # Reference hands feature distinct long, bent glove fingers with a thumb
 # opening, slimmer wrist and natural knuckle contours rather than mittens.
 body.append(shell('tapered cupped glove palm',[(.766,.039,.025,side*.304,.016),(.784,.046,.030,side*.304,.014),(.810,.043,.034,side*.301,.010),(.835,.035,.030,side*.298,.008),(.860,.031,.029,side*.295,.005)],54,spacing=.0035))
 for i in range(4):
  base=[.271,.292,.314,.335][i];spread=[-.003,-.001,.003,.006][i]
  length=[.064,.076,.071,.056][i];tip=.770-length
  rz=[.008,.009,.0085,.0078][i];rx=[.0084,.0092,.0089,.0076][i];curl=[.014,.020,.016,.012][i]
  body.append(shell('individual tapered glove finger '+str(i),[
    (tip,.0035,.0045,side*(base+spread),.018+curl),
    (tip+.006,rx*.79,rz*.84,side*(base+spread),.019+curl),
    (tip+.015,rx*.93,rz,side*(base+spread*.93),.018+curl*.92),
    (.742,rx*.86,rz*.92,side*(base+spread*.65),.017+curl*.64),
    (.756,rx*1.04,rz*1.05,side*(base+spread*.35),.016+curl*.35),
    (.773,rx*1.08,rz*1.12,side*base,.014),
    (.794,rx*1.12,rz*1.12,side*base,.011)],34,spacing=.0022))
 body.append(shell('opposed anatomical glove thumb',[(.755,.0043,.0055,side*.246,.042),(.764,.0087,.0094,side*.241,.045),(.778,.0114,.0125,side*.239,.043),(.796,.0134,.0144,side*.247,.033),(.814,.0152,.016,side*.258,.022),(.838,.014,.0136,side*.270,.01)],40,spacing=.0028))
 # Correct handedness in the forward-facing open-hand bind. The radial
 # thumb is on the outside, so turning the palm inward gives a natural
 # thumb-forward arm swing. Preserve the forearm and glove wrist.
 for o in body:
  if o.name.startswith(('individual tapered glove finger','opposed anatomical glove thumb','tapered cupped glove palm')) and not o.get('handedness219'):
   if not o.data.vertices or math.copysign(1,o.data.vertices[0].co.x)!=side:continue
   for v in o.data.vertices:
    x,y,z=v.co
    if o.name.startswith('tapered cupped glove palm'):
     # Palm sections are symmetric, already fit the wrist.
     continue
    v.co.x=side*(.608-abs(x))
   # The full digit shell is reflected and therefore needs reversed winding
   # before voxel union (not a runtime mirror of the connected body).
   if not o.name.startswith('tapered cupped glove palm'):
    import bmesh
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.reverse_faces(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free()
   o['handedness219']=True
 # Long leg silhouette, sculpted quadriceps/knee, then sculpted calf and foot.
 body.append(shell('thigh',[(.426,.058,.066,side*.102,.001),(.49,.069,.078,side*.105,.005),(.59,.083,.089,side*.104,-.004),(.69,.098,.101,side*.103,-.004),(.79,.104,.105,side*.099,-.004),(.86,.098,.100,side*.097,-.012),(.915,.076,.084,side*.091,-.005)],48,
  lambda x,y,c:max(0,c)*.009*g(abs(x),.105,.057)*g(y,.69,.115)))
 body.append(shell('calf and shin',[(.085,.048,.056,side*.106,-.004),(.13,.046,.052,side*.104,-.005),(.22,.057,.064,side*.104,-.008),(.32,.073,.079,side*.102,-.018),(.409,.065,.071,side*.101,-.003),(.478,.057,.067,side*.101,.005)],44))
 body.append(shell('boot with long instep',[(.018,.060,.104,side*.107,.048),(.035,.068,.120,side*.107,.045),(.06,.065,.113,side*.106,.036),(.091,.052,.083,side*.106,.024),(.13,.047,.053,side*.105,.001)],44))
# Preserve the deltoid union but sculpt actual underarm space before remeshing.
# An A-pose offset tapers from the shoulder to the elbow and follows the forearm
# and fingers. This prevents voxels welding the arms onto the ribcage.
for o in body:
 if not any(k in o.name for k in ('shoulder and upper arm','forearm contour','glove palm','glove finger','glove thumb')):continue
 for v in o.data.vertices:
  x,y,z=v.co; v.co.x += math.copysign(.078*(1-smooth(1.21,1.46,y)),x)
# Real volumetric surface union, smooth topology and decimation; one continuous
# skin from soles to neck, with no separate limbs that slide off the torso.
bpy.ops.object.select_all(action='DESELECT')
for o in body:o.select_set(True)
bpy.context.view_layer.objects.active=body[0];bpy.ops.object.join();body=bpy.context.object
body.name='Johnny continuous sculpt - body';body.data.remesh_voxel_size=.0040
bpy.ops.object.voxel_remesh()
sm=body.modifiers.new('Sculpt relax','SMOOTH');sm.factor=.38;sm.iterations=3;bpy.ops.object.modifier_apply(modifier=sm.name)
tri=body.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
target=32000
if len(body.data.polygons)>target:
 dec=body.modifiers.new('Game topology','DECIMATE');dec.ratio=target/len(body.data.polygons);bpy.ops.object.modifier_apply(modifier=dec.name)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Blender's bone-heat bind solves weights on the actual connected remeshed
# anatomy. It replaces heuristic weights at shoulder/hip blends.
bone_names=['root','leftUpper','leftLower','rightUpper','rightLower','leftThigh','leftCalf','rightThigh','rightCalf']
rig_data=bpy.data.armatures.new('Johnny rig');rig=bpy.data.objects.new('Johnny bind rig',rig_data);bpy.context.collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
def bone(name,h,t,parent=None):
 b=rig_data.edit_bones.new(name);b.head=h;b.tail=t
 if parent:b.parent=rig_data.edit_bones[parent]
 return b
bone('root',(0,.84,0),(0,1.54,0))
for s,tag in [(-1,'left'),(1,'right')]:
 bone(tag+'Upper',(s*.222,1.414,0),(s*.331,1.110,0),'root')
 bone(tag+'Lower',(s*.331,1.110,0),(s*.379,.760,.013),tag+'Upper')
 bone(tag+'Thigh',(s*.103,.885,0),(s*.103,.445,0),'root')
 bone(tag+'Calf',(s*.103,.445,0),(s*.107,.065,.025),tag+'Thigh')
bpy.ops.object.mode_set(mode='OBJECT');body.select_set(True);bpy.context.view_layer.objects.active=rig
try:
 bpy.ops.object.parent_set(type='ARMATURE_AUTO')
except RuntimeError as err:
 print('Heat binding warning',err)
solved=[]
for v in body.data.vertices:
 weights={bone_names.index(body.vertex_groups[g.group].name):g.weight for g in v.groups if body.vertex_groups[g.group].name in bone_names and g.weight>.008}
 if weights:
  ordered=sorted(weights.items(),key=lambda p:p[1],reverse=True)[:4];total=sum(w for _,w in ordered);solved.append([(i,w/total) for i,w in ordered])
 else:solved.append(None)
print('Bone heat weighted vertices',sum(p is not None for p in solved),'/',len(solved))
# Mesh serialization. Quantized positions (1/16000 m), indexed triangles, sRGB
# vertex colors stored linear for WebGL. 2-weight arm/leg blending around joins.
def linear(x):return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
def colbytes(c):return [round(clamp(linear(z),0,1)*255) for z in c]
def mixcol(a,b,t):return tuple(lerp(x,y,t) for x,y in zip(a,b))
def body_color(v):
 x,y,z=v;s=abs(x);front=smooth(-.025,.12,z);future=0
 navy=(.055,.092,.15);blue=(.12,.34,.57)
 # highlight planes: solid deep blue/ink on front, brighter blue at side planes
 light=clamp(.14+.60*smooth(.035,.22,s)+.14*smooth(.06,.15,z),0,1)
 base=mixcol(navy,blue,light)
 white=(.94,.95,.91);skin=(.92,.72,.59)
 # one material surface; integrated wide scooped white collar and waist band.
 arm=s>.20 and y<1.43
 leg=y<.86
 collar_edge=1.449-.065*front
 is_collar=s<.235 and y>1.35 and y<1.61
 band=s<.205 and .864<y<.954
 glove=arm and y<1.03
 boot=leg and y<.34
 if is_collar:
  t=smooth(collar_edge-.009,collar_edge+.009,y);base=mixcol(base,white,t)
 if band:
  t=smooth(.864,.875,y)*(1-smooth(.943,.954,y));base=mixcol(base,white,t)
 if glove:base=mixcol(base,white,1-smooth(1.017,1.037,y))
 if boot:base=mixcol(base,white,1-smooth(.329,.348,y))
 if y>1.607:base=mixcol(white,skin,smooth(1.608,1.624,y))
 return base
# bones (root, left/right arm chain and legs). Continuous blend, oriented along
# actual animation pivots, so an elbow is never a floating mesh and knees bend.
def skin(v):
 x,y,z=v;s=abs(x);side=1 if x>=0 else 0;upper=1+side*2;lower=upper+1;thigh=5+side*2;calf=thigh+1
 # A continuous anatomical weight field (three-way blend at shoulder and
 # elbow, and between pelvis/thigh/calf). Across the arm/hip gap, use position
 # relative to the actual sculpted volumes, never an abrupt bone switch.
 blend=smooth(1.08,1.38,y)
 low=lerp(.205,.176,blend);high=lerp(.231,.270,blend)
 a=smooth(low,high,s)*smooth(.68,.705,y)*(1-smooth(1.485,1.545,y))
 # Forearm/hand have full elbow weight throughout the glove; the upper arm
 # transitions over the real elbow region without an unweighted fringe.
 e=1-smooth(1.065,1.158,y)
 leg=(1-a)*(1-smooth(.83,.945,y));k=1-smooth(.405,.493,y)
 weights={0:max(0,1-a-leg),upper:a*(1-e),lower:a*e,thigh:leg*(1-k),calf:leg*k}
 ordered=sorted(weights.items(),key=lambda item:item[1],reverse=True)[:4];total=sum(w for _,w in ordered)
 while len(ordered)<4:ordered.append((0,0))
 return [i for i,_ in ordered],[w/max(total,1e-9) for _,w in ordered]
def b64(fmt,data):return base64.b64encode(struct.pack('<'+fmt*len(data),*data)).decode()
def pack(o,colors,skin_fn=None,vertex_colors=None):
 me=o.data;me.calc_loop_triangles();coords=[tuple(v.co) for v in me.vertices];idx=[int(i) for t in me.loop_triangles for i in t.vertices]
 assert len(coords)<65536 and all(math.isfinite(c) for v in coords for c in v)
 positions=[int(round(c*16000)) for v in coords for c in v]
 cols=[];uv=[];joint=[];weight=[]
 for i,v in enumerate(coords):
  cs=vertex_colors[i] if vertex_colors is not None else colors(v)
  cols.extend(colbytes(cs));angle=(math.atan2(v[0],v[2])/(2*PI)+.5)%1
  uv.extend([round(angle*65535),round(clamp((v[1]+.16)/(2 if o==body else .34),0,1)*65535)])
  if skin_fn:
   if solved[i]:
    ow=solved[i]+[(0,0)]*(4-len(solved[i]));b=[j for j,_ in ow];w=[q for _,q in ow]
   else:b,w=skin_fn(v)
   joint.extend(b);q=[round(clamp(v,0,1)*255) for v in w];q[0]+=255-sum(q);weight.extend(q)
 data={'vertices':len(coords),'triangles':len(idx)//3,'p':b64('h',positions),'i':b64('H',idx),'c':b64('B',cols),'uv':b64('H',uv)}
 if skin_fn:data.update(j=b64('B',joint),w=b64('B',weight))
 print(o.name,len(coords),'vertices',len(idx)//3,'triangles')
 return data

model=pack(body,body_color,skin)
OUT.write_text('// Reference-led Johnny body 203; separate shoulder and glove anatomy sculpt, regenerated by art/sculpt-johnny-body203.py\nexport const JOHNNY_BODY='+json.dumps(model,separators=(',',':'))+';\n')
print('OUTPUT',OUT,OUT.stat().st_size)
