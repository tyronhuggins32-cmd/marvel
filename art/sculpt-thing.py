"""Original Ben Grimm sculpt, reference Annual 17 pages 21, 22, 25, 32, 33, 36. Run in Blender headless. No comic scans distributed."""
import bpy, math, struct, base64, json
from pathlib import Path
from mathutils import Vector
PI=math.pi
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
def bell(v,m,s):return math.exp(-((v-m)/s)**2)
def clamp(v,a,b):return min(b,max(a,v))
def mix(a,b,t):return a+(b-a)*t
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
def shell(name,rings,n=48,relief=None,spacing=.011):
 v=[];f=[];lo,hi=rings[0][0],rings[-1][0];steps=max(4,math.ceil((hi-lo)/spacing))
 for j in range(steps+1):
  y=mix(lo,hi,j/steps);rx,rz,cx,cz=interp(rings,y)
  for i in range(n):
   a=2*PI*i/n;x=cx+rx*math.sin(a);c=math.cos(a);z=cz+rz*c
   if relief:z+=relief(x,y,c)
   v.append((x,y,z))
 for j in range(steps):
  for i in range(n):
   a=j*n+i;b=j*n+(i+1)%n;f.append((a,b,b+n,a+n))
 f.append(tuple(reversed(range(n))));f.append(tuple(steps*n+i for i in range(n)))
 return obj(name,v,f)
def remesh(parts,name,voxel,target,relax=4):
 bpy.ops.object.select_all(action='DESELECT')
 for o in parts:o.select_set(True)
 bpy.context.view_layer.objects.active=parts[0];bpy.ops.object.join();o=bpy.context.object;o.name=name
 o.data.remesh_voxel_size=voxel;bpy.ops.object.voxel_remesh()
 sm=o.modifiers.new('Surface relax','SMOOTH');sm.factor=.58;sm.iterations=relax;bpy.ops.object.modifier_apply(modifier=sm.name)
 tri=o.modifiers.new('Triangulate','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
 if len(o.data.polygons)>target:
  d=o.modifiers.new('Runtime topology','DECIMATE');d.ratio=target/len(o.data.polygons);bpy.ops.object.modifier_apply(modifier=d.name)
 bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.mesh.normals_make_consistent(inside=False);bpy.ops.object.mode_set(mode='OBJECT')
 return o

# The low, wide, powerful Byrne silhouette, with connected shoulder/trapezius
# and pectoral mass, recognizable rocky knuckles and powerful calves.
def chest(x,y,c):
 f=max(0,c)**1.5;r=max(0,-c)**1.5;a=abs(x)
 return f*(.066*bell(a,.25,.22)*bell(y,1.44,.19)-.022*bell(x,0,.057)*bell(y,1.44,.18)+.023*bell(a,.18,.17)*bell(y,1.21,.11)) +r*(.041*bell(a,.23,.20)*bell(y,1.45,.19)-.016*bell(x,0,.06)*bell(y,1.47,.21))
parts=[shell('broad torso with collar and back',[
 (.792,.185,.16,0,0),(.844,.321,.246,0,.012),(.945,.374,.276,0,.012),
 (1.035,.367,.243,0,.028),(1.13,.387,.255,0,.034),(1.28,.45,.292,0,.028),
 (1.42,.544,.318,0,.014),(1.53,.562,.315,0,.001),(1.64,.495,.285,0,-.014),
 (1.72,.363,.233,0,-.01),(1.80,.213,.166,0,.016),(1.83,.157,.143,0,.019)],72,chest,.012)]
parts.append(shell('short thick neck',[(1.7,.22,.166,0,.019),(1.76,.211,.165,0,.025),(1.82,.18,.145,0,.031),(1.87,.153,.132,0,.039),(1.91,.12,.11,0,.041)],48,spacing=.008))
for s in (-1,1):
 parts.append(shell('deltoid and biceps',[(1.085,.143,.147,s*.615,0),(1.146,.158,.163,s*.620,-.014),(1.23,.176,.196,s*.612,-.008),(1.35,.211,.221,s*.576,0),(1.46,.242,.244,s*.505,.001),(1.54,.234,.232,s*.477,-.003),(1.64,.202,.207,s*.474,-.009),(1.70,.136,.145,s*.451,-.011),(1.742,.068,.071,s*.43,-.012)],56,lambda x,y,c:max(0,c)*.026*bell(abs(x),.61,.10)*bell(y,1.28,.12)))
 parts.append(shell('large forearm',[(.814,.142,.153,s*.633,.014),(.881,.167,.182,s*.624,.010),(.965,.199,.206,s*.613,-.003),(1.045,.201,.213,s*.637,-.016),(1.125,.177,.187,s*.625,-.009),(1.203,.151,.157,s*.619,-.003),(1.233,.103,.11,s*.615,0)],56,lambda x,y,c:max(0,c)*.014*bell(abs(x),.655,.08)*bell(y,1.035,.14)))
 parts.append(shell('massive palm and knuckle base',[(.605,.105,.101,s*.641,.066),(.648,.173,.153,s*.641,.063),(.719,.197,.186,s*.636,.045),(.774,.187,.18,s*.634,.021),(.84,.156,.153,s*.629,.006),(.88,.136,.128,s*.626,.007)],56))
 # Three block-like knuckles plus thumb are fused into the hand and not separate balls.
 for i in range(3):
  x=s*(.525+i*.113);y=.675+abs(i-1)*.015
  parts.append(shell('rolled knuckle',[(y-.07,.040,.040,x,.10),(y-.035,.061,.068,x,.146),(y+.035,.066,.075,x,.16),(y+.08,.052,.052,x,.136),(y+.10,.026,.024,x,.10)],36,spacing=.009))
 parts.append(shell('curled thumb',[(.66,.033,.032,s*.557,.111),(.70,.060,.056,s*.540,.115),(.77,.077,.075,s*.531,.11),(.825,.068,.061,s*.544,.065),(.86,.041,.043,s*.569,.032)],40,spacing=.008))
 parts.append(shell('thick upper leg',[(.414,.143,.143,s*.207,.008),(.48,.159,.165,s*.214,-.004),(.56,.178,.198,s*.217,-.013),(.65,.191,.218,s*.216,-.008),(.746,.210,.23,s*.199,-.014),(.831,.212,.225,s*.19,-.005),(.938,.167,.181,s*.169,-.004)],56,lambda x,y,c:max(0,c)*.016*bell(abs(x),.23,.106)*bell(y,.64,.13)))
 parts.append(shell('powerful calf',[(.085,.129,.145,s*.205,.006),(.14,.145,.156,s*.206,-.003),(.235,.170,.178,s*.209,-.017),(.31,.184,.195,s*.209,-.028),(.398,.173,.173,s*.207,-.014),(.46,.15,.154,s*.205,.004),(.515,.129,.136,s*.205,.011)],56,lambda x,y,c:max(0,c)*.017*bell(abs(x),.205,.14)*bell(y,.43,.046)))
 parts.append(shell('flattened broad rocky foot',[(.008,.154,.202,s*.204,.079),(.028,.176,.238,s*.205,.090),(.075,.185,.246,s*.205,.084),(.121,.174,.229,s*.205,.074),(.164,.144,.170,s*.205,.038),(.21,.123,.137,s*.206,.005)],52,lambda x,y,c:max(0,c)*.018*math.cos((x-s*.205)*46)*bell(y,.075,.067),.009))
body=remesh(parts,'Ben fused rock anatomy',.008,28000,4)
# Skeleton exactly matches the original spatial joints (one body root plus
# shoulders, elbows, hips, knees and ankles), preserving the gameplay pose API.
bn=['body','left shoulder','left elbow','right shoulder','right elbow','left hip','left knee','left ankle','right hip','right knee','right ankle']
rg=bpy.data.armatures.new('thing rig');rig=bpy.data.objects.new('thing rig',rg);bpy.context.collection.objects.link(rig)
bpy.ops.object.select_all(action='DESELECT');rig.select_set(True);bpy.context.view_layer.objects.active=rig;bpy.ops.object.mode_set(mode='EDIT')
def bone(name,h,t,parent=None):
 b=rg.edit_bones.new(name);b.head=h;b.tail=t
 if parent:b.parent=rg.edit_bones[parent]
bone('body',(0,.85,0),(0,1.86,.02))
for s,tag in [(-1,'left'),(1,'right')]:
 bone(tag+' shoulder',(s*.49,1.56,0),(s*.59,1.18,0),'body')
 bone(tag+' elbow',(s*.59,1.18,0),(s*.64,.65,.075),tag+' shoulder')
 bone(tag+' hip',(s*.19,.85,0),(s*.19,.47,0),'body')
 bone(tag+' knee',(s*.19,.47,0),(s*.19,.11,0),tag+' hip')
 bone(tag+' ankle',(s*.19,.11,0),(s*.19,.06,.25),tag+' knee')
bpy.ops.object.mode_set(mode='OBJECT');body.select_set(True);bpy.context.view_layer.objects.active=rig
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
weights=[]
for v in body.data.vertices:
 vals=[(bn.index(body.vertex_groups[g.group].name),g.weight) for g in v.groups if body.vertex_groups[g.group].name in bn and g.weight>.004]
 vals=sorted(vals,key=lambda q:q[1],reverse=True)[:4];total=sum(q[1] for q in vals)
 if not total:raise Exception('unweighted Thing vertex')
 weights.append([(i,w/total) for i,w in vals])
# Sculpt the famous low forehead, brow ledge, rocky broad-cheek silhouette,
# small deep blue eyes, heavy underbite and short chin. Eye patches fit the
# actual surface, not spheres stuck on its face.
faceR=[(-.235,.10,.105,0,.030),(-.22,.163,.160,0,.039),(-.18,.216,.191,0,.036),(-.126,.237,.203,0,.018),(-.065,.235,.195,0,.008),(-.012,.231,.183,0,0),(.045,.255,.208,0,-.001),(.091,.262,.205,0,-.012),(.139,.224,.178,0,-.014),(.177,.192,.147,0,-.015),(.201,.109,.1,0,-.014),(.211,.006,.006,0,-.014)]
def face_relief(x,y,c):
 a=abs(x);f=max(0,c)**2
 brow=.079*bell(a,.123,.107)*bell(y,.033+.025*bell(a,.155,.105),.030)
 sockets=-.049*bell(a,.118,.063)*bell(y,-.014,.034)
 cheeks=.042*bell(a,.174,.082)*bell(y,-.097,.051)
 nose=.052*math.exp(-((x/.046)**4+((y+.04)/.051)**4))+.016*bell(a,.040,.021)*bell(y,-.076,.025)
 mouth=-.037*bell(x,0,.155)*bell(y,-.132,.009)
 chin=.041*bell(x,0,.14)*bell(y,-.183,.035)
 return f*(brow+sockets+cheeks+nose+mouth+chin)
face=remesh([shell('sculpted brow and heavy jaw',faceR,112,face_relief,.0028)],'Thing angular sculpted head',.003,12500,3)
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromObject(face,bpy.context.evaluated_depsgraph_get())
def front(x,y):
 loc,normal,index,d=tree.ray_cast(Vector((x,y,.56)),Vector((0,0,-1)),1)
 return loc.z if loc else .18
# A fitted eye patch in each recessed eye socket; dark angular lids, tiny iris.
ev=[];ef=[];ec=[]
for s in (-1,1):
 cx=s*.116;cy=-.016
 def patch(rx,ry,col,offset):
  a=len(ev);ev.append((cx,cy,front(cx,cy)+offset));ec.append(col)
  N=40;R=5
  for j in range(1,R+1):
   for k in range(N):
    z=2*PI*k/N;x=cx+rx*j/R*math.cos(z);y=cy+ry*j/R*math.sin(z)-s*.12*(x-cx)
    ev.append((x,y,front(x,y)+offset));ec.append(col)
  for k in range(N):ef.append((a,a+k+1,a+(k+1)%N+1))
  for j in range(R-1):
   for k in range(N):
    p=a+1+j*N+k;q=a+1+j*N+(k+1)%N
    ef.extend([(p,p+N,q),(q,p+N,q+N)])
 patch(.060,.025,(.055,.021,.010),.004)
 patch(.049,.013,(.88,.83,.68),.007)
 patch(.013,.012,(.08,.30,.47),.010)
 patch(.006,.008,(.012,.019,.024),.013)
eyes=obj('actual surface fitted eyes',ev,ef)
# Quantized original geometry and bone heat weights (~.1mm precision).
def b64(v):return base64.b64encode(v).decode()
def export(o,color=None,eye=False,weights=None,largest=False):
 p=[];ix=[];c=[];jo=[];w=[]
 keep=set(range(len(o.data.vertices)))
 if largest:
  adj=[set() for _ in o.data.vertices]
  for e in o.data.edges:
   a,b=e.vertices;adj[a].add(b);adj[b].add(a)
  remaining=keep.copy();comps=[]
  while remaining:
   todo=[next(iter(remaining))];seen=set()
   while todo:
    k=todo.pop()
    if k in seen:continue
    seen.add(k);todo.extend(adj[k]-seen)
   remaining-=seen;comps.append(seen)
  keep=max(comps,key=len)
 indexes={old:new for new,old in enumerate(sorted(keep))}
 for i,v in enumerate(o.data.vertices):
  if i not in keep:continue
  x,y,z=v.co;p.extend([round(x*10000),round(y*10000),round(z*10000)])
  if color or eye:c.extend(round(clamp(q,0,1)*255) for q in (ec[i] if eye else color(x,y,z)))
  if weights:
   pairs=weights[i];js=[a for a,b in pairs];ws=[round(b*255) for a,b in pairs];ws[0]+=255-sum(ws);jo.extend(js+[0]*(4-len(js)));w.extend(ws+[0]*(4-len(ws)))
 for f in o.data.polygons:
  a=list(f.vertices)
  if any(n not in keep for n in a):continue
  a=[indexes[n] for n in a]
  for k in range(1,len(a)-1):ix.extend([a[0],a[k],a[k+1]])
 q={'vertices':len(p)//3,'triangles':len(ix)//3,'p':b64(struct.pack('<'+'h'*len(p),*p)),'i':b64(struct.pack('<'+'H'*len(ix),*ix))}
 if c:q['c']=b64(bytes(c))
 if jo:q['j']=b64(bytes(jo));q['w']=b64(bytes(w))
 return q

data={'body':export(body,weights=weights),'face':export(face),'eyes':export(eyes,eye=True)}
Path('thing-sculpt-data.js').write_text('// Original Blender sculpt and baked heat weights; see art/sculpt-thing.py.\nexport const THING_SCULPT='+json.dumps(data,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in data.items()})
