"""Original Johnny Storm 205 facial anatomy sculpt, Annual 17 pp19,21,22,27,37. Head and eyes only. Preserves 202 hair. Run in Blender headless. No comic scans distributed."""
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
# Independently redrawn portrait landmarks from Annual 17 panels:
# squared, not ball-like forehead; sloping zygomatic/temple planes;
# a broad chin ledge, triangular jaw silhouette and straighter nose.
# At each horizontal elevation we draw explicit front-to-side cross sections
# instead of inflating a round ellipsoid. Values are artist-selected world
# coordinates, not copied or projected comic textures.
FACE=[(-.155,.028,.035,0,.005),(-.146,.041,.045,0,.012),(-.133,.051,.060,0,.014),(-.116,.059,.070,0,.009),(-.097,.069,.080,0,.002),(-.077,.079,.086,0,-.001),(-.052,.086,.090,0,-.004),(-.026,.098,.091,0,-.005),(-.003,.101,.092,0,-.006),(.021,.098,.094,0,-.006),(.043,.096,.092,0,-.007),(.065,.100,.093,0,-.008),(.090,.097,.090,0,-.010),(.116,.086,.080,0,-.010),(.139,.064,.068,0,-.010),(.155,.026,.033,0,-.010),(.161,.004,.004,0,-.010)]
# Front planes and profile intentionally designed separately. The reference's
# flatter cheek surface and pronounced lower jaw remain legible at gameplay scale.
def depth_plane(u):
 # normalized x, normalized forward z
 keys=[(0,1),(.21,.993),(.41,.948),(.60,.861),(.76,.720),(.89,.485),(1,0)]
 for (x,z),(x1,z1) in zip(keys,keys[1:]):
  if x<=u<=x1:return interp([(k,v) for k,v in keys],u)[0]
 return 0
def portrait_surface():
 n=128;steps=148;v=[];f=[]
 for j in range(steps+1):
  y=mix(FACE[0][0],FACE[-1][0],j/steps);rx,rz,cx,cz=interp(FACE,y)
  for i in range(n):
   a=2*PI*i/n;u=math.sin(a);co=math.cos(a);x=rx*u
   z=cz+rz*(depth_plane(abs(u)) if co>=0 else co)
   weight=max(0,co)**1.3
   # Chiseled bridge drops from brow, prominent pointed tip with defined alar
   # wings, steep columella and philtrum, no balloon-like spherical nose.
   width=.012+.005*bell(y,-.026,.025)
   nosebase=.024*math.exp(-(abs(x)/width)**1.8)*bell(y,.001,.048)
   nosepeak=.019*bell(x,0,.0132)*bell(y,-.029,.0132)
   # Broad alar cartilage merges into the cheek; a genuine pair of
   # depressed nostril openings and columella define the underside.
   noseala=.014*bell(abs(x),.0148,.0078)*bell(y,-.039,.0092)
   nostrils=-.0096*bell(abs(x),.0127,.0048)*bell(y,-.0445,.0045)
   columella=.006*bell(x,0,.0048)*bell(y,-.045,.006)
   nosecut=-.0042*bell(x,0,.017)*bell(y,-.054,.007)
   ridge=.010*bell(abs(x),.066,.024)*bell(y,-.006,.023)
   hollow=-.010*bell(abs(x),.060,.022)*bell(y,-.060,.030)
   sockets=-.019*bell(abs(x),.043,.024)*bell(y,.020,.016)
   # Real curved lid rim surfaces flank an almond aperture. The relief is
   # heaviest on the upper lid, where a pulp-era comic uses a dark ink edge.
   side=1 if x>=0 else -1
   tx=clamp((x-side*.042)/.0216,-1,1)
   mid=.019+.0024*side*tx
   lid_gap=.0074*max(0,1-tx*tx)**.84
   lid_weight=bell(abs(x),.042,.022)*(1-abs(tx)**5)
   lids=lid_weight*(.0040*bell(y,mid+lid_gap+.0019,.0028)+.0028*bell(y,mid-lid_gap-.0019,.0027))
   brows=.014*bell(abs(x),.042,.028)*bell(y,.044,.013)
   tipchin=.011*bell(x,0,.045)*bell(y,-.121,.022)
   jaw=.007*bell(abs(x),.053,.018)*bell(y,-.098,.024)
   lip1=.0065*bell(x,0,.035)*bell(y,-.071,.006)
   lip2=.006*bell(x,0,.033)*bell(y,-.085,.008)
   lipline=-.0018*bell(x,0,.037)*bell(y,-.078,.0035)
   chincrease=-.0035*bell(x,0,.030)*bell(y,-.100,.0065)
   philtrum=-.004*bell(x,0,.006)*bell(y,-.057,.008)
   z+=weight*(nosebase+nosepeak+noseala+nostrils+columella+nosecut+ridge+hollow+sockets+lids+brows+tipchin+jaw+lip1+lip2+lipline+chincrease+philtrum)
   v.append((x,y,z))
 for j in range(steps):
  for i in range(n):
   k=j*n+i;l=j*n+(i+1)%n;f.append((k,l,l+n,k+n))
 f.extend([tuple(reversed(range(n))),tuple(steps*n+i for i in range(n))])
 return obj('Hand-landmarked portrait surface',v,f)
face_parts=[portrait_surface()]
# A side-facing anatomical pinna. The x direction is the outer ear plane;
# previous geometry incorrectly recessed the front-facing edge of a lump.
# Oval helix, inner antihelix, conchal bowl and the projecting tragus are
# actually sculpted in one closed surface. A small ear root fuses to skull.
def sculpt_ear(side):
 n=96;steps=42;verts=[];faces=[]
 cy=-.010;cz=-.008;ry=.041;rz=.0168
 def coords(r,a,outer):
  sn,co=math.sin(a),math.cos(a)
  # top of ear sweeps backward while its lobe meets the jaw below.
  y=cy+r*ry*co+.004*max(0,-co)**2*r
  z=cz+r*rz*(1+.12*max(0,-co))*sn-.15*(y-cy)+.0025*bell(y,-.031,.013)
  # Smoothly rounded lateral edge: a true lenticular pinna profile rather
  # than a thin vertical slab. Both sides approach the same rounded rim
  # tangentially and the lower shell roots inside the jaw near the lobe.
  arc=math.sqrt(max(0,1-r*r))
  vertical=math.sqrt(max(0,1-((y-cy)/ry)**2))
  edge=.0915+.006*vertical-.0045*bell(y,-.047,.011)
  # Narrow the lower outer envelope toward the cheek in the FRONT/REAR
  # projection. This is independent of the lateral conchal relief.
  end_t=clamp((-.007-y)/.036,0,1)
  taper=1-.80*end_t*end_t*(3-2*end_t)
  anchor=.086+.012*bell(y,-.004,.040)
  def lateral(x):return side*(anchor+(x-anchor)*taper)
  if not outer:return (lateral(edge-.018*arc-.0001),y,z)
  helix=.0110*bell(r,.70,.13)
  inner=.0060*bell(r,.47,.105)*bell(sn,-.30,.95)
  tragus=.0065*bell(r,.46,.18)*bell(sn,.85,.24)*bell(y,-.017,.014)
  concha=-.0072*bell(r,.24,.20)*bell(y,-.014,.021)
  lobe=.0055*bell(y,-.037,.011)*bell(r,.65,.40)
  root=edge+.0105*arc
  return (lateral(root+arc*(helix+inner+tragus+concha+lobe)+.0001),y,z)
 # Both caps meet at a common ring then voxel-fuse to the head.
 for outer in (True,False):
  start=len(verts)
  for j in range(steps+1):
   r=.001+.999*j/steps
   for i in range(n):verts.append(coords(r,2*PI*i/n,outer))
  for j in range(steps):
   for i in range(n):
    a=start+j*n+i;b=start+j*n+(i+1)%n
    faces.append((a,b,b+n,a+n) if outer else (a+n,b+n,b,a))
  faces.append(tuple(start+i for i in range(n)) if outer else tuple(start+i for i in reversed(range(n))))
 m=(steps+1)*n
 for i in range(n):
  a=steps*n+i;b=steps*n+(i+1)%n
  faces.append((a,m+a,m+b,b))
 return obj('Side-facing sculpted helix and concha',verts,faces)
for side in (-1,1):face_parts.append(sculpt_ear(side))
face=remesh(face_parts,'Johnny 205 anatomical nose ears and eyelids',.0015,20400,3)
from mathutils.bvhtree import BVHTree
tree=BVHTree.FromObject(face,bpy.context.evaluated_depsgraph_get())
def front(x,y):
 loc,normal,index,d=tree.ray_cast(Vector((x,y,.42)),Vector((0,0,-1)),1)
 return loc.z if loc else .07
# Fitted almond eye patches with recessed eyelid edge and painted iris.
ev=[];ef=[];ec=[]
for side in (-1,1):
 cx=side*.042;cy=.019;N=64;R=20
 def eye_vert(t,v):
  x=cx+t*.0216
  half=.0074*max(0,1-t*t)**.84
  y=cy+(2*v-1)*half+.0024*side*t
  # Surface hugging rim with a modest corneal bulge; no projecting eyeball
  # or detached white pieces, and the inner/outer tips have a shared vertex.
  z=front(x,y)+.00125+.00165*max(0,1-t*t)*math.sin(PI*v)
  rad=math.hypot((x-cx)/.0088,(y-cy)/.0100)
  if rad<.47:col=(.035,.042,.064)
  elif rad<.86:col=(.22,.36,.45)
  elif rad<1.06:col=(.10,.19,.27)
  else:col=(.94,.90,.81)
  if v>.86 and abs(t)<.99:col=(.16,.080,.047)
  if v<.052 and abs(t)<.99:col=(.43,.23,.16)
  if (x-cx+.0023)**2+(y-cy-.003)**2<.00165**2:col=(1,1,1)
  k=len(ev);ev.append((x,y,z));ec.append(col);return k
 l=eye_vert(-1,.5)
 columns=[]
 for i in range(1,N):
  t=2*i/N-1;columns.append([eye_vert(t,j/R) for j in range(R+1)])
 r=eye_vert(1,.5)
 for j in range(R):ef.append((l,columns[0][j],columns[0][j+1]))
 for c,d in zip(columns,columns[1:]):
  for j in range(R):ef.append((c[j],d[j],d[j+1],c[j+1]))
 for j in range(R):ef.append((columns[-1][j],r,columns[-1][j+1]))
eyes=obj('surface fitted anatomical almond eyes',ev,ef)
# Serialize using Johnny original format; no comic refs embedded, no body regeneration.
def linear(c):return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
def colorbytes(c):return [round(clamp(linear(q),0,1)*255) for q in c]
def blend(a,b,t):return [mix(x,y,t) for x,y in zip(a,b)]
def face_color(v):
 x,y,z=v;a=abs(x);f=clamp((z-.018)/.070,0,1)
 base=(.965,.783,.660)
 warmth=.19*bell(a,.064,.035)*bell(y,-.020,.040)*f
 cheekshade=.12*bell(a,.074,.026)*bell(y,-.069,.034)*f
 eye=.13*bell(a,.045,.030)*bell(y,.016,.026)*f
 ear=.30*bell(a,.105,.010)*bell(y,-.016,.022)*bell(z,-.005,.024)
 result=blend(base,(.83,.49,.34),warmth+cheekshade+eye+ear)
 return result
def b64(fmt,data):return base64.b64encode(struct.pack('<'+fmt*len(data),*data)).decode()
def export(o,color=None,eye=False,largest=False):
 me=o.data;me.calc_loop_triangles();keep=set(range(len(me.vertices)))
 if largest:
  adj=[set() for _ in me.vertices]
  for e in me.edges:a,b=e.vertices;adj[a].add(b);adj[b].add(a)
  remaining=keep.copy();best=set()
  while remaining:
   todo=[next(iter(remaining))];seen=set()
   while todo:
    k=todo.pop()
    if k in seen:continue
    seen.add(k);todo.extend(adj[k]-seen)
   remaining-=seen
   if len(seen)>len(best):best=seen
  keep=best
 indexes={old:new for new,old in enumerate(sorted(keep))};p=[];idx=[];uv=[];c=[]
 for i in sorted(keep):
  x,y,z=me.vertices[i].co;p.extend(round(q*16000) for q in (x,y,z))
  c.extend(colorbytes(ec[i] if eye else color((x,y,z))))
  angle=(math.atan2(x,z)/(2*PI)+.5)%1;uv.extend([round(angle*65535),round(clamp((y+.17)/.39,0,1)*65535)])
 for tri in me.loop_triangles:
  a=list(tri.vertices)
  if any(i not in keep for i in a):continue
  idx.extend(indexes[i] for i in a)
 return {'vertices':len(p)//3,'triangles':len(idx)//3,'p':b64('h',p),'i':b64('H',idx),'c':b64('B',c),'uv':b64('H',uv)}
path=Path('johnny-head-data.js')
old=json.loads(path.read_text().split('export const JOHNNY_HEAD=',1)[1].strip().rstrip(';'))
data={'face':export(face,face_color,largest=True),'hair':old['hair'],'eyes':export(eyes,eye=True)}
path.write_text('// Original 205 anatomic head and fitted eye geometry; 202 golden groom retained. Generated from art/sculpt-johnny-head205.py.\nexport const JOHNNY_HEAD='+json.dumps(data,separators=(',',':'))+';\n')
print({k:(v['vertices'],v['triangles']) for k,v in data.items()})
