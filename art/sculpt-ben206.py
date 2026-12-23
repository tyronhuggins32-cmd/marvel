"""One-volume original Ben Grimm body sculpt for build 2.06.
Reference proportions: Annual 17 pp. 21,22,25,32-33. No reference images
distributed. Blender headless: blender -b --factory-startup -t 4 -P art/sculpt-ben206.py
The A-pose rest coordinates are synchronized with ben-skeleton206.js.
"""
import bpy, math, struct, base64, json
from pathlib import Path
PI=math.pi
ARMS=.39
HIPS=.055
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def bell(v,m,s):return math.exp(-((v-m)/s)**2)
def clamp(v,a=0,b=1):return min(b,max(a,v))
def mix(a,b,t):return a+(b-a)*t
def smooth(a,b,v):
 t=clamp((v-a)/(b-a));return t*t*(3-2*t)
def interp(rings,y):
 if y<=rings[0][0]:return rings[0][1:]
 if y>=rings[-1][0]:return rings[-1][1:]
 for i,(a,b) in enumerate(zip(rings,rings[1:])):
  if a[0]<=y<=b[0]:
   t=(y-a[0])/(b[0]-a[0]);h=b[0]-a[0];prev=rings[max(0,i-1)];nxt=rings[min(len(rings)-1,i+2)];out=[]
   for k in range(1,len(a)):
    p,q=a[k],b[k];slope=(q-p)/h;sm=(q-prev[k])/(b[0]-prev[0]);sn=(nxt[k]-p)/(nxt[0]-a[0])
    m=0 if slope==0 or sm*slope<=0 else math.copysign(min(abs(sm),3*abs(slope)),slope)
    n=0 if slope==0 or sn*slope<=0 else math.copysign(min(abs(sn),3*abs(slope)),slope)
    out.append((2*t**3-3*t*t+1)*p+(t**3-2*t*t+t)*m*h+(-2*t**3+3*t*t)*q+(t**3-t*t)*n*h)
   return out
def obj(name,v,f):
 me=bpy.data.meshes.new(name);me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def pose(s,angle,x0,y0):
 c=math.cos(angle);sn=math.sin(angle)*s
 return lambda x,y,z:(x0+x*c-y*sn,y0+x*sn+y*c,z)
def shell(name,rings,n=56,relief=None,spacing=.008,transform=None,power=.86):
 v=[];f=[];lo,hi=rings[0][0],rings[-1][0];steps=max(4,math.ceil((hi-lo)/spacing))
 for j in range(steps+1):
  y=mix(lo,hi,j/steps);rx,rz,cx,cz=interp(rings,y)
  for i in range(n):
   a=2*PI*i/n;sv=math.sin(a);cv=math.cos(a);x=cx+rx*math.copysign(abs(sv)**power,sv);z=cz+rz*math.copysign(abs(cv)**power,cv)
   if relief:z+=relief(x,y,cv)
   v.append(transform(x,y,z) if transform else (x,y,z))
 for j in range(steps):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 f.append(tuple(reversed(range(n))));f.append(tuple(steps*n+i for i in range(n)))
 return obj(name,v,f)
def chest(x,y,c):
 a=abs(x);front=max(0,c)**1.4;rear=max(0,-c)**1.4
 return front*(.064*bell(a,.23,.22)*bell(y,1.48,.15)-.025*bell(x,0,.045)*bell(y,1.46,.16)) +rear*(-.027*bell(a,.25,.17)*bell(y,1.48,.17)+.025*bell(x,0,.08)*bell(y,1.35,.23))
# Classic low-neck, broad shoulder, V-shaped waist. The pelvis is present
# beneath the clothing, not independently floating hips.
parts=[shell('continuous chest waist and pelvis',[
 (.755,.247,.173,0,.025),(.80,.297,.198,0,.025),(.87,.334,.235,0,.026),(.92,.30,.19,0,.035),
 (1,.34,.22,0,.035),(1.12,.37,.24,0,.04),(1.25,.437,.283,0,.035),
 (1.39,.542,.322,0,.025),(1.52,.563,.326,0,.02),(1.63,.47,.27,0,0),
 (1.69,.375,.232,0,-.012),(1.735,.284,.185,0,-.016),(1.772,.203,.155,0,.002),
 (1.817,.162,.14,0,.022),(1.858,.158,.134,0,.024),(1.889,.147,.127,0,.034)],80,chest)]
for s in (-1,1):
 # One sweep across shoulder, upper arm, elbow, forearm and wrist.
 # The elbow sits at the actual pose joint, with no ball or stacked cap.
 trans=pose(s,ARMS,s*.49,1.56)
 def armrel(x,y,c):
  return max(0,c)**2*(.015*bell(abs(x),.07,.12)*bell(y,-.19,.105)+.006*bell(abs(x),.09,.105)*bell(y,-.53,.08))-max(0,-c)**2*.011*bell(abs(x),.11,.11)*bell(y,-.18,.12)
 parts.append(shell('seamless shoulder elbow and wrist',[
  (-.736,.142,.145,s*.100,0),(-.694,.147,.147,s*.100,0),
  (-.645,.167,.164,s*.100,0),(-.585,.176,.178,s*.102,-.004),
  (-.526,.185,.186,s*.105,-.004),(-.467,.178,.178,s*.104,-.003),
  (-.415,.169,.169,s*.103,0),(-.374,.168,.168,s*.100,0),
  (-.322,.176,.181,s*.090,0),(-.270,.190,.200,s*.077,.003),
  (-.184,.213,.222,s*.058,.003),(-.097,.227,.230,s*.024,0),
  (0,.234,.228,0,0),(.075,.207,.197,-s*.025,0),
  (.142,.123,.133,-s*.045,0),(.178,.044,.048,-s*.059,0)],72,armrel,.006,trans))
 # Long unbroken calf/shin sweep, naturally narrowed behind the knee.
 legtrans=pose(s,HIPS,s*.19,.85)
 def legrel(x,y,c):
  return max(0,c)**2*(.012*bell(x,0,.11)*bell(y,-.185,.11)+.012*bell(x,0,.09)*bell(y,-.394,.055))-max(0,-c)**2*.008*bell(x,0,.12)*bell(y,-.55,.11)
 parts.append(shell('seamless quadriceps knees and calves',[
  (-.77,.139,.144,0,0),(-.735,.140,.145,0,0),(-.678,.148,.155,0,-.002),
  (-.613,.158,.163,0,-.005),(-.552,.166,.174,0,-.013),
  (-.494,.165,.172,0,-.009),(-.438,.159,.163,0,-.001),
  (-.393,.155,.158,0,.003),(-.346,.157,.160,0,.002),
  (-.288,.177,.180,0,0),(-.200,.196,.207,0,0),
  (-.106,.207,.216,0,0),(-.02,.211,.219,0,0),
  (.045,.202,.210,0,0),(.118,.16,.171,0,0),(.158,.117,.125,0,0)],68,legrel,.007,legtrans))
 # Broad flat sole and sculpted toes, with the same sole ground anchor
 # used by the current foot placement. Foot volume merges into ankle.
 def footrel(x,y,c):
  if c<=0:return 0
  lobe=sum(bell(x,k,.060) for k in [-.106,0,.106])*.014
  cleft=sum(bell(x,k,.012) for k in [-.054,.054])*.012
  return max(0,c)**4*bell(y,-.795,.055)*(lobe-cleft)
 parts.append(shell('integrated flat stone foot',[
  (-.845,.175,.242,0,.095),(-.832,.187,.263,0,.10),
  (-.811,.194,.277,0,.101),(-.783,.196,.270,0,.10),
  (-.752,.189,.250,0,.089),(-.715,.173,.221,0,.060),
  (-.685,.157,.185,0,.033),(-.645,.138,.150,0,.006),
  (-.617,.132,.143,0,.001)],60,footrel,.005,legtrans,power=.77))
# Fuse the original sculpt volumes before weighting. No objectized joint
# pieces survive this step: one continuous stone surface, shoes included.
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object
o.name='Ben206 one-volume connected body'
o.data.remesh_voxel_size=.0074;bpy.ops.object.voxel_remesh()
sm=o.modifiers.new('Blend sculpt joins','SMOOTH');sm.factor=.50;sm.iterations=5;bpy.ops.object.modifier_apply(modifier=sm.name)
tri=o.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
target=28000
if len(o.data.polygons)>target:
 d=o.modifiers.new('Runtime topology','DECIMATE');d.ratio=target/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=d.name)
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
# Keep the connected largest component, guarding against tiny disconnected
# remnants created by a voxel at a tip.
remain=set(range(len(o.data.vertices)));adj=[set() for _ in remain]
for e in o.data.edges:
 a,b=e.vertices;adj[a].add(b);adj[b].add(a)
comps=[]
while remain:
 seen=set();todo=[next(iter(remain))]
 while todo:
  k=todo.pop()
  if k in seen:continue
  seen.add(k);todo.extend(adj[k]-seen)
 remain-=seen;comps.append(seen)
keep=max(comps,key=len)
print('Body components',[(len(c)) for c in comps])
assert len(keep) >= len(o.data.vertices)*.99
# A continuous weight field with three-way blends on the torso-to-shoulder,
# upper/lower leg and neck interfaces. Distances measured in the actual
# local bind frames used in JS. No vertex is attached to the opposite limb.
def skin(v):
 x,y,z=v;s=1 if x>=0 else -1;a=abs(x)
 # inverse rigid A pose
 u=x-s*.49;v=y-1.56;arm_y=v*math.cos(ARMS)-u*math.sin(ARMS)*s
 # The arm/torso separation in bind pose opens below the armpit.
 # Blend across the visible shoulder band only, pin front/back chest
 # to torso and give distal forearm vertices entirely to their own limb.
 cut=mix(.49,.57,smooth(1.16,1.46,y))
 arm=smooth(cut-.115,cut+.085,a)*(1-smooth(1.66,1.76,y))*smooth(.52,.72,y)
 arm*=1-.45*smooth(.245,.35,abs(z))*smooth(1.30,1.52,y)
 arm=max(arm,smooth(.44,.60,a)*(1-smooth(1.13,1.26,y))*smooth(.56,.70,y))
 fore=1-smooth(-.49,-.28,arm_y)
 # Leg root blend is hidden partly by the tailored trunks; the visible
 # knees and ankles get broader anatomical blend bands.
 qx=x-s*.19;qy=y-.85;leg_y=qy*math.cos(HIPS)-qx*math.sin(HIPS)*s
 leg=(1-arm)*(1-smooth(.67,.92,y))
 knee=1-smooth(-.465,-.292,leg_y)
 ankle=1-smooth(-.77,-.665,leg_y)
 neck=(1-arm-leg)*smooth(1.766,1.887,y)
 side=0 if s<0 else 1;up=2+side*2;lo=up+1;th=6+side*3;ca=th+1;ft=th+2
 w=[(0,max(0,1-arm-leg-neck)),(1,neck),(up,arm*(1-fore)),(lo,arm*fore),(th,leg*(1-knee)),(ca,leg*knee*(1-ankle)),(ft,leg*knee*ankle)]
 vals=sorted([q for q in w if q[1]>1e-6],key=lambda q:q[1],reverse=True)[:4];total=sum(z for _,z in vals)
 return [(k,w/total) for k,w in vals]
def encode(fmt,vals):return base64.b64encode(struct.pack('<'+fmt*len(vals),*vals)).decode()
indices={old:new for new,old in enumerate(sorted(keep))}
p=[];ix=[];jo=[];weights=[]
for i in sorted(keep):
 v=o.data.vertices[i].co;p.extend(round(q*16000) for q in v)
 pairs=skin(v);ws=[round(w*255) for _,w in pairs];ws[0]+=255-sum(ws)
 jo.extend([k for k,_ in pairs]+[0]*(4-len(pairs)));weights.extend(ws+[0]*(4-len(ws)))
for f in o.data.polygons:
 if not all(k in keep for k in f.vertices):continue
 v=[indices[k] for k in f.vertices]
 for i in range(1,len(v)-1):ix.extend([v[0],v[i],v[i+1]])
data={'vertices':len(p)//3,'triangles':len(ix)//3,'armBind':ARMS,'hipBind':HIPS,'p':encode('h',p),'i':encode('H',ix),'j':encode('B',jo),'w':encode('B',weights)}
Path('ben-skeleton-data206.js').write_text('// Original Ben Grimm continuous sculpt and bone weights; see art/sculpt-ben206.py.\nexport const BEN_SKELETON206='+json.dumps(data,separators=(',',':'))+';\n')
print('Ben206 exported',data['vertices'],data['triangles'])
